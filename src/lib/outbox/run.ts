import { randomUUID } from "node:crypto";
import type { MailSettings, Outcome } from "./mailbox";
import { blocked, closed, DAILY, matchReplies, sentToday, type Batch, type Incoming, type Letter, type People, type Replies } from "./rules";
import type { Store } from "./store";

export type Tools = {
  store: Store; set: MailSettings;
  send: (l: Letter, set: MailSettings) => Promise<Outcome>;
  read: (since: number, set: MailSettings) => Promise<Incoming[]>;
  now: () => number; wait: (ms: number) => Promise<void>;
};

const LOCK = 320;
/** Vercel ends a run after five minutes, so stop in good time. The rest stay waiting and can be carried on. */
const ROOM = 255_000;
const gap = () => 14_000 + Math.floor(Math.random() * 7_000);

export const people = async (s: Store) => (await s.get<People>("people")) ?? {};
export const replies = async (s: Store) => (await s.get<Replies>("replies")) ?? {};
export const batch = (s: Store) => s.get<Batch>("batch");
export const running = async (s: Store) => Boolean(await s.get("lock"));

const LONG_AGO = 45 * 86_400_000;

/** Look in the inbox and remember who answered. Throws when the mailbox can't be read. */
export async function checkInbox(t: Tools, letters: Letter[] = []): Promise<Replies> {
  const all = await people(t.store);
  // A follow-up to someone whose earlier email was sent by hand: we have no record of it, but they may still have replied.
  for (const l of letters) if (l.step > 0 && !all[l.to]) all[l.to] = { id: l.id, name: l.name, sent: [{ step: -1, at: t.now() - LONG_AGO, messageId: "(by hand)", subject: "" }] };
  const first = Object.values(all).flatMap((p) => p.sent.map((s) => s.at));
  if (!first.length) { await t.read(t.now(), t.set); return {}; }
  const next = matchReplies(all, await replies(t.store), await t.read(Math.min(...first), t.set));
  await t.store.set("replies", next);
  return next;
}

/** Take an approval. Returns the batch to run, or why it can't start. */
export async function start(letters: Letter[], t: Tools): Promise<{ batch: Batch; token: string } | { error: string }> {
  const no = closed(t.now());
  if (no) return { error: no };
  if (new Set(letters.map((l) => l.to)).size !== letters.length) return { error: "The same address is in the list twice." };
  const token = randomUUID();
  if (!(await t.store.claim("lock", token, LOCK))) return { error: "Emails are already going out." };
  try {
    const left = DAILY - sentToday(await people(t.store), t.now());
    if (letters.length > left) { await t.store.del("lock"); return { error: left > 0 ? `Only ${left} more can go today. Untick some.` : `That's ${DAILY} today, which is the limit. The rest wait until tomorrow.` }; }
    const b: Batch = { id: token, startedAt: t.now(), rows: letters.map((l) => ({ ...l, state: "waiting" })) };
    await t.store.del("stop");
    await t.store.set("batch", b);
    return { batch: b, token };
  } catch (error) { await t.store.del("lock"); throw error; }
}

export async function run(b: Batch, token: string, t: Tools): Promise<Batch> {
  const began = t.now();
  const keep = () => t.store.set("batch", b);
  try {
    let answered: Replies, read = true;
    try { answered = await checkInbox(t, b.rows); } catch (error) {
      console.error("[OUTBOX] Inbox check failed:", error instanceof Error ? error.message : error);
      answered = await replies(t.store); read = false;
    }
    let sent = 0;
    for (const row of b.rows) {
      if (await t.store.get("stop")) { b.stopped = "You stopped it."; break; }
      const no = closed(t.now());
      if (no) { b.stopped = no; break; }
      if (sent) {
        if (t.now() - began > ROOM) { b.stopped = "This run reached its time limit. Carry on with the rest."; break; }
        await t.wait(gap());
        if (await t.store.get("stop")) { b.stopped = "You stopped it."; break; }
      }
      const all = await people(t.store);
      const why = blocked(row, all, answered) ?? (!read && row.step > 0 ? "Couldn't check for a reply first" : null);
      if (why) { row.state = "skipped"; row.note = why; await keep(); continue; }
      const mark = `claim:${row.to}:${row.step}`;
      if (!(await t.store.claim(mark, token))) { row.state = "skipped"; row.note = "Already tried. Look in Maya's Sent folder"; await keep(); continue; }
      row.state = "sending"; await keep();
      const done = await t.send(row, t.set);
      if (done.ok) {
        const at = t.now();
        all[row.to] = { id: row.id, name: row.name, ...(row.place ? { place: row.place } : {}), sent: [...(all[row.to]?.sent ?? []), { step: row.step, at, messageId: done.messageId, subject: row.subject }] };
        await t.store.set("people", all);
        await t.store.set(`letter:${row.to}`, row.text, 90 * 86_400);
        row.state = "sent"; row.at = at; sent++;
      } else {
        row.state = done.kind === "unsure" ? "unsure" : "failed"; row.note = done.reason;
        // It surely didn't go, so it may be tried again. When unsure, the mark stays.
        if (done.kind !== "unsure") await t.store.del(mark);
        if (done.kind !== "refused") { b.stopped = done.reason; await keep(); break; }
        sent++;
      }
      await keep();
    }
    await keep();
    return b;
  } finally {
    if ((await t.store.get<string>("lock")) === token) await t.store.del("lock");
  }
}
