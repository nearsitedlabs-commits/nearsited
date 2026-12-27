import { randomBytes } from "node:crypto";
import { z } from "zod";
import type { Arrived } from "./copy";
import type { Outcome, Post } from "./mailbox";
import { closed, dayOf, hasGap, matchReplies, type People } from "./rules";
import type { Store } from "./store";

/** Someone's email waiting for an answer. The address always comes from here, never from the drafted answer. */
export type Waiting = { id: string; to: string; name: string; institute: string; place?: string; subject: string; text: string; at: number; messageId: string; about: string[]; mine: boolean };
type Queue = { id: string; tries: number }[];

const KEEP = 60 * 86_400, PER_DAY = 20, TRIES = 5;
export const answerSchema = z.object({ id: z.string().regex(/^[\w-]{10,40}$/), text: z.string().trim().min(10).max(5000) });

/** Real mail from a person. Newsletters, automatic replies and failures only get the copy. */
export const needsAnswer = (m: Arrived) => !m.automatic && m.failure === undefined && /^[^\s@]+@[^\s@]+$/.test(m.from) && !/^(no-?reply|donotreply|notifications?)@/i.test(m.from);

/** Remember it, and put it in line for a draft. */
export async function queue(m: Arrived, store: Store, owner: string): Promise<void> {
  if (!needsAnswer(m)) return;
  const people = (await store.get<People>("people")) ?? {};
  const hit = Object.keys(matchReplies(people, {}, [{ from: m.from, subject: m.subject, at: m.at, about: m.about, automatic: false }]))[0];
  const id = randomBytes(15).toString("base64url");
  const w: Waiting = { id, to: (m.replyTo || m.from).toLowerCase(), name: m.name, institute: hit ? people[hit].name : "", ...(hit && people[hit].place ? { place: people[hit].place } : {}), subject: m.subject, text: m.text.slice(0, 20_000), at: m.at, messageId: m.id, about: m.about, mine: m.from.toLowerCase() === owner };
  await store.set(`waiting:${id}`, w, KEEP);
  if (hit) await store.set(`wrote:${id}`, (await store.get<string>(`letter:${hit}`)) ?? "", KEEP);
  await store.set("wake", [...((await store.get<Queue>("wake")) ?? []), { id, tries: 0 }]);
}

export const brief = (w: Waiting, wrote: string) => [
  `ANSWER ID: ${w.id}`, `INSTITUTE: ${w.institute || "(not on our list)"}${w.place ? ` (in ${w.place}, so Adin offers a video call, not a phone call)` : ""}`, `FROM: ${w.name} ${w.to}`, `SUBJECT: ${w.subject}`,
  "", "THEIR EMAIL:", w.text.trim() || "(no text)", "", "OUR LAST EMAIL TO THEM:", wrote || "(not stored, look at what they quoted)",
].join("\n");

/** Ask for a draft of each waiting email. In working hours only, except for the owner's own tests. */
export async function wakeAll(t: { store: Store; now: () => number; wake: (text: string) => Promise<boolean> }): Promise<{ woken: number; stuck: number }> {
  const line = (await t.store.get<Queue>("wake")) ?? [], rest: Queue = [];
  let woken = 0;
  for (const q of line) {
    const w = await t.store.get<Waiting>(`waiting:${q.id}`);
    if (!w) continue;
    if (q.tries >= TRIES || (!w.mine && closed(t.now()))) { rest.push(q); continue; }
    if ((await t.store.add(`wakes:${dayOf(t.now())}`, 172_800)) <= PER_DAY && (await t.wake(brief(w, (await t.store.get<string>(`wrote:${q.id}`)) ?? "")))) woken++;
    else rest.push({ ...q, tries: q.tries + 1 });
  }
  if (line.length) await t.store.set("wake", rest, KEEP);
  return { woken, stuck: rest.filter((q) => q.tries >= TRIES).length };
}

/** For the backup check: how many never got a draft. */
export const stuckNow = async (store: Store) => ((await store.get<Queue>("wake")) ?? []).filter((q) => q.tries >= TRIES).length;

const quoted = (w: Waiting) => `On ${new Date(w.at).toLocaleString("en-GB", { timeZone: "Asia/Dubai", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}, ${w.name || w.to} wrote:\n${w.text.trim().slice(0, 4000).split("\n").map((l) => `> ${l}`).join("\n")}`;

export type AnswerLook = { to: string; name: string; subject: string; text: string; at: number; closed: string | null; answered: boolean };
export async function lookAt(id: string, store: Store, now: number): Promise<AnswerLook | null> {
  const w = await store.get<Waiting>(`waiting:${id}`);
  if (!w) return null;
  return { to: w.to, name: w.institute || w.name || w.to, subject: w.subject, text: w.text, at: w.at, closed: w.mine ? null : closed(now)?.replace("Emails go out", "Answers go out").replace("these wait", "this waits") ?? null, answered: Boolean(await store.get(`answered:${id}`)) };
}

/** Send one approved answer. Returns why not, or null when it went. */
export async function answer(a: z.infer<typeof answerSchema>, t: { store: Store; now: () => number; send: (l: Post) => Promise<Outcome> }): Promise<string | null> {
  const w = await t.store.get<Waiting>(`waiting:${a.id}`), look = await lookAt(a.id, t.store, t.now());
  if (!w || !look) return "This email isn’t stored any more. Answer it in Lark.";
  if (look.closed) return look.closed;
  if (hasGap({ subject: "", text: a.text })) return "There’s still a [gap] to fill in.";
  if (!(await t.store.claim(`answered:${a.id}`, "1", KEEP))) return "An answer already went out, or was tried. Look in Maya’s Sent folder.";
  const subject = (/^re:/i.test(w.subject) ? w.subject : `Re: ${w.subject}`).replace(/[\r\n]+/g, " ").slice(0, 200);
  const done = await t.send({ to: w.to, subject, text: `${a.text}\n\n${quoted(w)}`, answers: { id: w.messageId, about: w.about } });
  if (done.ok) return null;
  // Only when it surely didn't go may it be tried again.
  if (done.kind !== "unsure") await t.store.del(`answered:${a.id}`);
  return done.reason;
}
