import { createHash, timingSafeEqual } from "node:crypto";
import { z } from "zod";

/** Only the fingerprint of the key is in the code. The key itself is in the owner's private link. */
const FINGERPRINT = "3dc04d70eaa44e0bf5eb5630940f44ff4eb18df9b2edb211e79d4920ede82ceb";
export function hasOutboxKey(value: unknown): boolean {
  if (typeof value !== "string" || !value || value.length > 100) return false;
  return timingSafeEqual(createHash("sha256").update(value).digest(), Buffer.from(FINGERPRINT, "hex"));
}

/** The most first and follow-up emails in one day, whoever asks. The address is new, so it starts slowly. */
export const DAILY = 12;
export const TESTS = 5;

export const letterSchema = z.object({
  id: z.string().min(1).max(80),
  name: z.string().trim().min(1).max(120),
  to: z.email().max(200).transform((v) => v.toLowerCase()),
  subject: z.string().trim().min(1).max(200).regex(/^[^\r\n]+$/),
  text: z.string().trim().min(20).max(5000),
  /** 0 = first email, 1 = second, 2 = last. */
  step: z.number().int().min(0).max(2),
  /** Outside the UAE: a video call, not a phone call. */
  place: z.string().trim().max(40).optional(),
});
export type Letter = z.infer<typeof letterSchema>;
export const lettersSchema = z.array(letterSchema).min(1).max(DAILY);

/** Text in [square brackets] is a gap somebody still has to fill in. */
export const hasGap = (l: Pick<Letter, "subject" | "text">) => /\[[^\]\n]{2,}\]/.test(`${l.subject}\n${l.text}`);

export type Reply = { name: string; at: number; from: string; subject: string; kind: "reply" | "automatic" | "bounced" };
export type Sent = { step: number; at: number; messageId: string; subject: string };
export type Person = { id: string; name: string; sent: Sent[]; place?: string };
/** Keyed by email address. */
export type People = Record<string, Person>;
export type Replies = Record<string, Reply>;

/** Dubai has no clock changes, so it's always UTC+4. */
const dubai = (at: number) => new Date(at + 4 * 3_600_000);
export const dayOf = (at: number) => dubai(at).toISOString().slice(0, 10);

/** Monday to Friday, 9am to 6pm in Dubai. Returns why not, or null when it's fine to send. */
export function closed(at: number): string | null {
  const d = dubai(at), day = d.getUTCDay(), hour = d.getUTCHours();
  if (day === 0 || day === 6) return "Emails go out Monday to Friday. Come back on Monday from 9am.";
  if (hour < 9) return "Emails go out from 9am Dubai time.";
  if (hour >= 18) return day === 5 ? "It's after 6pm, so these wait until Monday, 9am." : "It's after 6pm, so these wait until tomorrow, 9am.";
  return null;
}

export const sentToday = (people: People, at: number) =>
  Object.values(people).flatMap((p) => p.sent).filter((s) => dayOf(s.at) === dayOf(at)).length;

/** Why this letter must not go, or null when it can. */
export function blocked(l: Letter, people: People, replies: Replies): string | null {
  const r = replies[l.to], sent = people[l.to]?.sent ?? [];
  if (r?.kind === "reply") return "They replied";
  if (r?.kind === "bounced") return "This address doesn't work";
  if (sent.some((s) => s.step === l.step)) return "Already sent";
  if (hasGap(l)) return "Has a gap to fill in";
  return null;
}

export type Incoming = {
  from: string; subject: string; at: number;
  /** Message ids from In-Reply-To and References. */
  about: string[];
  automatic: boolean;
  /** The raw text of a delivery failure, to find whose address failed. */
  failure?: string;
};

const SHARED = /^(gmail|googlemail|yahoo|hotmail|outlook|live|icloud|me|aol|proton|protonmail|gmx|mail)\./;
const domain = (address: string) => address.split("@")[1] ?? "";

/** Match what arrived in the inbox to the people we wrote to. A real reply always wins over an automatic one. */
export function matchReplies(people: People, before: Replies, inbox: Incoming[]): Replies {
  const out: Replies = { ...before };
  const rank = { automatic: 0, bounced: 1, reply: 2 } as const;
  for (const m of inbox) {
    if (!m.from) continue;
    const from = m.from.toLowerCase();
    const hits = Object.entries(people).filter(([to, p]) => {
      if (!p.sent.length || m.at < Math.min(...p.sent.map((s) => s.at)) - 60_000) return false;
      if (m.failure !== undefined) return m.failure.toLowerCase().includes(to) || p.sent.some((s) => m.failure!.includes(s.messageId));
      return from === to || p.sent.some((s) => m.about.includes(s.messageId)) || (domain(from) === domain(to) && !SHARED.test(domain(to)));
    });
    for (const [to, person] of hits) {
      const kind: Reply["kind"] = m.failure !== undefined ? "bounced" : m.automatic ? "automatic" : "reply";
      const old = out[to];
      if (!old || rank[kind] > rank[old.kind]) out[to] = { name: person.name, at: m.at, from: m.from, subject: m.subject.slice(0, 200), kind };
    }
  }
  return out;
}

export type State = "waiting" | "sending" | "sent" | "failed" | "unsure" | "skipped";
export type Row = Letter & { state: State; note?: string; at?: number };
export type Batch = { id: string; startedAt: number; rows: Row[]; stopped?: string };
