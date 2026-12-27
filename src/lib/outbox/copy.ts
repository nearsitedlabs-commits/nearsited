import { createHash } from "node:crypto";
import type { Store } from "./store";
import { dayOf } from "./rules";

export type Arrived = {
  id: string; from: string; name: string; subject: string; at: number; text: string; files: string[];
  /** Message ids it answers, and where it wants the answer. */
  about: string[]; replyTo: string; automatic: boolean;
  /** The raw text of a delivery failure. */
  failure?: string;
};
export type CopyTools = {
  store: Store; to: string; self: string; now: () => number;
  read: (since: number) => Promise<Arrived[]>;
  send: (l: { to: string; subject: string; text: string }) => Promise<{ ok: boolean }>;
  /** Called once for each email that was copied. */
  arrived?: (m: Arrived) => Promise<void>;
};

/** A run at most every 100 seconds, and never more than this many copies in a run or a day. */
const PAUSE = 100, PER_RUN = 15, PER_DAY = 60, REMEMBER = 90 * 86_400, FIRST_LOOK = 86_400_000;

const mark = (m: Arrived) => `copied:${createHash("sha256").update(m.id || `${m.from}|${m.at}|${m.subject}`).digest("hex").slice(0, 32)}`;
const when = (at: number) => new Date(at).toLocaleString("en-GB", { timeZone: "Asia/Dubai", weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

const TAG = "[Maya's inbox]";
/** Our own mail, answers to a copy, and failures of the copies themselves would go round in a circle. */
export const loops = (m: Arrived, to: string, self: string) =>
  m.from.toLowerCase() === self || m.subject.includes(TAG) || Boolean(m.failure?.toLowerCase().includes(to));

export function asCopy(m: Arrived, to: string) {
  const subject = `${TAG} ${m.subject || "(no subject)"}`.replace(/[\r\n]+/g, " ").slice(0, 200);
  const text = [
    `From: ${m.name ? `${m.name} ` : ""}${m.from}`, `Arrived: ${when(m.at)}, Dubai time`, `Subject: ${m.subject || "(none)"}`,
    ...(m.files.length ? [`Attachments, only in Lark: ${m.files.join(", ")}`] : []),
    "", m.text.trim().slice(0, 20_000) || "(no text)", "", "----", "This is a copy. Don't answer from here: it would come from your own address.",
  ].join("\n");
  return { to, subject, text };
}

/** Copy what's new in Maya's inbox to the owner's own mailbox. Null when another run was just now. */
export async function copyNew(t: CopyTools): Promise<{ copied: number; failed: number; left: number } | null> {
  if (!(await t.store.claim("copy-pause", "1", PAUSE))) return null;
  const began = (await t.store.get<number>("copy-since")) ?? t.now() - FIRST_LOOK;
  await t.store.set("copy-since", began);
  // Old marks run out after 90 days, so never look further back than that.
  const since = Math.max(began, t.now() - 30 * 86_400_000);
  const fresh: Arrived[] = [];
  for (const m of (await t.read(since)).sort((a, b) => a.at - b.at)) {
    if (m.at < since || loops(m, t.to, t.self) || (await t.store.get(mark(m)))) continue;
    fresh.push(m);
  }
  let copied = 0, failed = 0;
  for (const m of fresh.slice(0, PER_RUN)) {
    if ((await t.store.add(`copies:${dayOf(t.now())}`, 172_800)) > PER_DAY) break;
    if (!(await t.store.claim(mark(m), "1", REMEMBER))) continue;
    // Two copies do no harm, a missed reply does. So anything short of a clear yes is tried again next time.
    if ((await t.send(asCopy(m, t.to))).ok) { copied++; await t.arrived?.(m); }
    else { failed++; await t.store.del(mark(m)); break; }
  }
  return { copied, failed, left: fresh.length - copied };
}
