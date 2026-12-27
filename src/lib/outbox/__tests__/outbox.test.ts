import { describe, expect, it } from "vitest";
import type { MailSettings, Outcome } from "../mailbox";
import { blocked, closed, hasGap, hasOutboxKey, letterSchema, matchReplies, type Incoming, type Letter, type People } from "../rules";
import { checkInbox, people, replies, run, start, type Tools } from "../run";
import type { Store } from "../store";

const MON10 = Date.UTC(2026, 11, 28, 6); // Monday 28 December 2026, 10am in Dubai
const letter = (n: number, over: Partial<Letter> = {}): Letter => ({ id: `l${n}`, name: `School ${n}`, to: `info@school${n}.ae`, subject: "Courses and fees", text: "Hello, this is a long enough message.", step: 0, ...over });
const mail = (over: Partial<Incoming> = {}): Incoming => ({ from: "info@school1.ae", subject: "Re: Courses", at: MON10 + 5000, about: [], automatic: false, ...over });

function memory(): Store {
  const m = new Map<string, unknown>();
  const copy = <T,>(v: T): T => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
  return { get: async (k) => copy((m.get(k) as never) ?? null), set: async (k, v) => { m.set(k, copy(v)); }, claim: async (k, v) => (m.has(k) ? false : (m.set(k, v), true)), del: async (k) => { m.delete(k); }, add: async (k) => { const n = Number(m.get(k) ?? 0) + 1; m.set(k, n); return n; } };
}
function kit(over: { inbox?: Incoming[] | Error; outcome?: (l: Letter) => Outcome; at?: number } = {}) {
  let clock = over.at ?? MON10;
  const went: Letter[] = [], waits: number[] = [];
  const t: Tools = {
    store: memory(), set: {} as MailSettings, now: () => clock,
    wait: async (ms) => { waits.push(ms); clock += ms; },
    read: async () => { if (over.inbox instanceof Error) throw over.inbox; return over.inbox ?? []; },
    send: async (l) => { const o = over.outcome?.(l) ?? { ok: true, messageId: `<${l.id}-${l.step}@nearsited.io>` }; if (o.ok) went.push(l); clock += 1000; return o; },
  };
  const go = async (letters: Letter[]) => { const b = await start(letters, t); if ("error" in b) return b; return run(b.batch, b.token, t); };
  return { t, went, waits, go, later: (ms: number) => { clock += ms; } };
}

describe("rules", () => {
  it("only the right key opens it", () => { expect(hasOutboxKey("wrong")).toBe(false); expect(hasOutboxKey(undefined)).toBe(false); expect(hasOutboxKey("")).toBe(false); });
  it("sends Monday to Friday, 9am to 6pm in Dubai", () => {
    const at = (day: number, hour: number, minute = 0) => closed(Date.UTC(2026, 11, day, hour - 4, minute));
    expect(at(28, 8, 59)).toMatch(/9am/); expect(at(28, 9)).toBeNull(); expect(at(28, 17, 59)).toBeNull(); expect(at(28, 18)).toMatch(/tomorrow/);
    expect(closed(Date.UTC(2027, 0, 1, 15))).toMatch(/Monday/); expect(at(27, 12)).toMatch(/Monday/); expect(closed(Date.UTC(2027, 0, 2, 8))).toMatch(/Monday/);
  });
  it("refuses line breaks in a subject and bad addresses", () => {
    expect(letterSchema.safeParse(letter(1, { subject: "Hi\r\nBcc: x@y.com" })).success).toBe(false);
    expect(letterSchema.safeParse(letter(1, { to: "info@school1.ae, other@x.com" })).success).toBe(false);
  });
  it("notices an unfilled gap", () => { expect(hasGap(letter(1, { text: "I saw [one specific thing about their business]." }))).toBe(true); expect(hasGap(letter(1))).toBe(false); });
});

describe("replies", () => {
  const all: People = { "info@school1.ae": { id: "l1", name: "School 1", sent: [{ step: 0, at: MON10, messageId: "<a@nearsited.io>", subject: "x" }] }, "someone@gmail.com": { id: "l2", name: "School 2", sent: [{ step: 0, at: MON10, messageId: "<b@nearsited.io>", subject: "x" }] } };
  it("matches the address, a colleague and a reply to our message", () => {
    expect(matchReplies(all, {}, [mail()])["info@school1.ae"].kind).toBe("reply");
    expect(matchReplies(all, {}, [mail({ from: "Owner@School1.ae" })])["info@school1.ae"].kind).toBe("reply");
    expect(matchReplies(all, {}, [mail({ from: "owner@private.com", about: ["<a@nearsited.io>"] })])["info@school1.ae"].kind).toBe("reply");
  });
  it("doesn't match strangers on Gmail or mail from before we wrote", () => {
    expect(matchReplies(all, {}, [mail({ from: "stranger@gmail.com" })])).toEqual({});
    expect(matchReplies(all, {}, [mail({ at: MON10 - 3_600_000 })])).toEqual({});
  });
  it("tells automatic replies and dead addresses apart, and a real reply wins", () => {
    const auto = matchReplies(all, {}, [mail({ automatic: true })]);
    expect(auto["info@school1.ae"].kind).toBe("automatic");
    expect(blocked(letter(1, { step: 1 }), all, auto)).toBeNull();
    const dead = matchReplies(all, auto, [mail({ from: "mailer-daemon@larksuite.com", failure: "Final-Recipient: rfc822; info@school1.ae" })]);
    expect(blocked(letter(1, { step: 1 }), all, dead)).toMatch(/doesn't work/);
    expect(matchReplies(all, dead, [mail(), mail({ automatic: true })])["info@school1.ae"].kind).toBe("reply");
  });
});

describe("sending", () => {
  it("sends ten, spaced out, inside one run", async () => {
    const k = kit(), b = await k.go(Array.from({ length: 10 }, (_, i) => letter(i + 1)));
    expect("rows" in b && b.rows.every((r) => r.state === "sent")).toBe(true);
    expect(k.went).toHaveLength(10); expect(k.waits).toHaveLength(9); expect(Math.min(...k.waits)).toBeGreaterThanOrEqual(14_000);
    expect(await k.t.store.get("lock")).toBeNull();
  });
  it("never sends the same email twice, even when two approvals race", async () => {
    const k = kit(), two = await Promise.all([start([letter(1)], k.t), start([letter(1)], k.t)]);
    expect(two.filter((x) => "error" in x)).toHaveLength(1);
    const ok = two.find((x) => "batch" in x) as { batch: never; token: string };
    await run(ok.batch, ok.token, k.t);
    const again = await k.go([letter(1)]);
    expect(k.went).toHaveLength(1); expect("rows" in again && again.rows[0].state).toBe("skipped");
  });
  it("keeps to twelve a day", async () => {
    const k = kit(); await k.go(Array.from({ length: 10 }, (_, i) => letter(i + 1)));
    expect(await k.go([letter(11), letter(12), letter(13)])).toEqual({ error: "Only 2 more can go today. Untick some." });
    expect(await k.go([letter(11), letter(12)])).toHaveProperty("rows");
    expect(await k.go([letter(13)])).toHaveProperty("error");
    k.later(86_400_000); expect(await k.go([letter(13)])).toHaveProperty("rows");
  });
  it("doesn't start in the evening, and stops at 6pm", async () => {
    expect(await kit({ at: Date.UTC(2026, 11, 28, 14) }).go([letter(1)])).toHaveProperty("error");
    const k = kit({ at: Date.UTC(2026, 11, 28, 13, 59, 30) }), b = await k.go([letter(1), letter(2), letter(3), letter(4), letter(5)]);
    expect(k.went.length).toBeLessThan(5); expect("rows" in b && b.stopped).toMatch(/6pm/);
  });
  it("doesn't follow up someone who replied, and won't guess when the inbox can't be read", async () => {
    const inbox: Incoming[] = [], k = kit({ inbox }); await k.go([letter(1), letter(2)]);
    inbox.push(mail({ at: MON10 + 60_000 })); k.later(4 * 86_400_000 - 100_000);
    const b = await k.go([letter(1, { step: 1 }), letter(2, { step: 1 })]);
    expect("rows" in b && b.rows.map((r) => r.state)).toEqual(["skipped", "sent"]);
    const blind = kit({ inbox: new Error("down") }), c = await blind.go([letter(1), letter(2, { step: 1 })]);
    expect("rows" in c && c.rows.map((r) => r.state)).toEqual(["sent", "skipped"]);
  });
  it("carries on past one bad address, and it can be tried again", async () => {
    let bad = true; const k = kit({ outcome: (l) => (bad && l.id === "l1" ? { ok: false, kind: "refused", reason: "No" } : { ok: true, messageId: `<${l.id}@x>` }) });
    const b = await k.go([letter(1), letter(2)]); expect("rows" in b && b.rows.map((r) => r.state)).toEqual(["failed", "sent"]);
    bad = false; await k.go([letter(1)]); expect(k.went.map((l) => l.id)).toEqual(["l2", "l1"]);
  });
  it("stops everything when the mailbox is down", async () => {
    let n = 0; const k = kit({ outcome: () => { n++; return { ok: false, kind: "down", reason: "Password" }; } });
    const b = await k.go([letter(1), letter(2), letter(3)]); expect(n).toBe(1); expect("rows" in b && b.stopped).toBe("Password");
    expect("rows" in b && b.rows[1].state).toBe("waiting");
  });
  it("never repeats an email that may have gone", async () => {
    let n = 0; const k = kit({ outcome: () => { n++; return { ok: false, kind: "unsure", reason: "Dropped" }; } });
    await k.go([letter(1)]); await k.go([letter(1)]); expect(n).toBe(1);
  });
  it("stops when asked", async () => {
    const k = kit(), b = await start([letter(1), letter(2)], k.t); if ("error" in b) throw new Error(b.error);
    const wait = k.t.wait; k.t.wait = async (ms) => { await k.t.store.set("stop", 1); return wait(ms); };
    expect((await run(b.batch, b.token, k.t)).stopped).toBe("You stopped it."); expect(k.went).toHaveLength(1);
  });
  it("sees a reply to an email that was sent by hand", async () => {
    const k = kit({ inbox: [mail({ at: MON10 - 3_600_000 })] }), b = await k.go([letter(1, { step: 1 }), letter(2, { step: 1 })]);
    expect("rows" in b && b.rows.map((r) => r.state)).toEqual(["skipped", "sent"]);
  });
  it("remembers who answered", async () => {
    const inbox: Incoming[] = [], k = kit({ inbox }); await k.go([letter(1)]); inbox.push(mail({ at: MON10 + 60_000 }));
    await checkInbox(k.t); expect((await replies(k.t.store))["info@school1.ae"].kind).toBe("reply"); expect(Object.keys(await people(k.t.store))).toEqual(["info@school1.ae"]);
  });
});
