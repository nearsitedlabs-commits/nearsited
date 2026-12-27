import { describe, expect, it } from "vitest";
import { answer, lookAt, queue, wakeAll, type Waiting } from "../answer";
import type { Arrived } from "../copy";
import type { Outcome, Post } from "../mailbox";
import type { Store } from "../store";

const MON10 = Date.UTC(2026, 11, 28, 6), SUN = Date.UTC(2026, 11, 27, 15), ME = "me@example.com";
const mail = (over: Partial<Arrived> = {}): Arrived => ({ id: "<their@x>", from: "info@school1.ae", name: "Sara", subject: "Re: Courses", at: MON10, text: "2 please", files: [], about: ["<ours@nearsited.io>"], replyTo: "", automatic: false, ...over });
function kit(at = MON10) {
  const m = new Map<string, unknown>(), woke: string[] = [], went: Post[] = []; let clock = at, up = true, outcome: Outcome = { ok: true, messageId: "<a>" };
  m.set("people", { "info@school1.ae": { id: "l1", name: "School 1", sent: [{ step: 0, at: MON10 - 5000, messageId: "<ours@nearsited.io>", subject: "Courses" }] } }); m.set("letter:info@school1.ae", "1. Enquiries 2. Fees");
  const store: Store = { get: async (k) => (m.get(k) as never) ?? null, set: async (k, v) => { m.set(k, v); }, claim: async (k, v) => (m.has(k) ? false : (m.set(k, v), true)), del: async (k) => { m.delete(k); }, add: async (k) => { const n = Number(m.get(k) ?? 0) + 1; m.set(k, n); return n; } };
  const t = { store, now: () => clock, wake: async (x: string) => { if (up) woke.push(x); return up; }, send: async (l: Post) => { if (outcome.ok) went.push(l); return outcome; } };
  return { t, woke, went, id: () => ([...m].find(([k]) => k.startsWith("waiting:"))![1] as Waiting).id, at: (n: number) => { clock = n; }, up: (b: boolean) => { up = b; }, will: (o: Outcome) => { outcome = o; } };
}

describe("drafting an answer", () => {
  it("asks once, with the institute and what we wrote", async () => {
    const k = kit(); await queue(mail(), k.t.store, ME);
    expect(await wakeAll(k.t)).toEqual({ woken: 1, stuck: 0 }); expect(await wakeAll(k.t)).toEqual({ woken: 0, stuck: 0 });
    expect(k.woke[0]).toContain("School 1"); expect(k.woke[0]).toContain("2. Fees"); expect(k.woke[0]).toContain(k.id());
  });
  it("says when someone needs a video call", async () => {
    const k = kit(); await k.t.store.set("people", { "info@school1.ae": { id: "l1", name: "School 1", place: "London", sent: [{ step: 0, at: MON10 - 5000, messageId: "<ours@nearsited.io>", subject: "Courses" }] } });
    await queue(mail(), k.t.store, ME); await wakeAll(k.t); expect(k.woke[0]).toContain("in London, so Adin offers a video call");
  });
  it("leaves newsletters, automatic replies and failures alone", async () => {
    const k = kit(); for (const m of [mail({ automatic: true }), mail({ failure: "x" }), mail({ from: "no-reply@x.com" }), mail({ from: "" })]) await queue(m, k.t.store, ME);
    expect((await wakeAll(k.t)).woken).toBe(0);
  });
  it("waits for working hours, except for the owner's test", async () => {
    const k = kit(SUN); await queue(mail(), k.t.store, ME); expect((await wakeAll(k.t)).woken).toBe(0);
    await queue(mail({ from: ME }), k.t.store, ME); expect((await wakeAll(k.t)).woken).toBe(1);
    k.at(MON10); expect((await wakeAll(k.t)).woken).toBe(1);
  });
  it("tries five times, then says it's stuck", async () => {
    const k = kit(); k.up(false); await queue(mail(), k.t.store, ME);
    for (let i = 0; i < 4; i++) await wakeAll(k.t); expect((await wakeAll(k.t)).stuck).toBe(1); k.up(true); expect(await wakeAll(k.t)).toEqual({ woken: 0, stuck: 1 });
  });
});
describe("sending an approved answer", () => {
  const text = "Hello Sara,\n\nThank you.\n\nMaya";
  it("goes once, to the person who wrote, in the same conversation", async () => {
    const k = kit(); await queue(mail(), k.t.store, ME); const id = k.id();
    expect(await answer({ id, text }, k.t)).toBeNull(); expect(await answer({ id, text }, k.t)).toMatch(/already/);
    expect(k.went).toHaveLength(1); expect(k.went[0]).toMatchObject({ to: "info@school1.ae", subject: "Re: Courses", answers: { id: "<their@x>" } }); expect(k.went[0].text).toContain("> 2 please");
    expect((await lookAt(id, k.t.store, MON10))?.answered).toBe(true);
  });
  it("won't go with a gap, after hours or for an unknown id", async () => {
    const k = kit(); await queue(mail(), k.t.store, ME); const id = k.id();
    expect(await answer({ id, text: "Hello [their name], thanks" }, k.t)).toMatch(/gap/);
    k.at(SUN); expect(await answer({ id, text }, k.t)).toMatch(/Monday/); expect(await answer({ id: "nothing-here", text }, k.t)).toMatch(/stored/); expect(k.went).toHaveLength(0);
  });
  it("can be tried again only when it surely didn't go", async () => {
    const k = kit(); await queue(mail(), k.t.store, ME); const id = k.id();
    k.will({ ok: false, kind: "down", reason: "x" }); expect(await answer({ id, text }, k.t)).toBe("x");
    k.will({ ok: false, kind: "unsure", reason: "y" }); expect(await answer({ id, text }, k.t)).toBe("y"); expect(await answer({ id, text }, k.t)).toMatch(/already/);
  });
});
