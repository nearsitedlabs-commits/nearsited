import { describe, expect, it } from "vitest";
import { asCopy, copyNew, type Arrived, type CopyTools } from "../copy";

const NOW = Date.UTC(2026, 11, 28, 6), ME = "me@example.com", MAYA = "maya@nearsited.io";
const mail = (n: number, over: Partial<Arrived> = {}): Arrived => ({ id: `<${n}@x>`, from: `info@school${n}.ae`, name: "School", subject: "Re: Courses", at: NOW - 1000 + n, text: "2 please", files: [], about: [], replyTo: "", automatic: false, ...over });
function kit(inbox: Arrived[], ok: (n: number) => boolean = () => true) {
  const m = new Map<string, unknown>(), went: { to: string; subject: string; text: string }[] = []; let tries = 0;
  const t: CopyTools = {
    to: ME, self: MAYA, now: () => NOW, read: async () => [...inbox], send: async (l) => { const yes = ok(++tries); if (yes) went.push(l); return { ok: yes }; },
    store: { get: async (k) => (m.get(k) as never) ?? null, set: async (k, v) => { m.set(k, v); }, claim: async (k, v) => (m.has(k) ? false : (m.set(k, v), true)), del: async (k) => { m.delete(k); }, add: async (k) => { const n = Number(m.get(k) ?? 0) + 1; m.set(k, n); return n; } },
  };
  return { t, went, inbox, rest: () => m.delete("copy-pause") };
}

describe("copies of Maya's inbox", () => {
  it("copies each email once, only to the owner", async () => {
    const k = kit([mail(1), mail(2)]);
    expect(await copyNew(k.t)).toEqual({ copied: 2, failed: 0, left: 0 });
    expect(await copyNew(k.t)).toBeNull();
    k.rest(); k.inbox.push(mail(3));
    expect((await copyNew(k.t))?.copied).toBe(1);
    expect(k.went.map((l) => l.to)).toEqual([ME, ME, ME]);
  });
  it("never goes round in a circle", async () => {
    const k = kit([mail(1, { from: ME, subject: "Out of office: [Maya's inbox] Re: Courses" }), mail(2, { from: MAYA }), mail(3, { from: "mailer-daemon@larksuite.com", failure: `Final-Recipient: rfc822; ${ME}` }), mail(4, { from: "mailer-daemon@larksuite.com", failure: "Final-Recipient: rfc822; info@school9.ae" })]);
    expect((await copyNew(k.t))?.copied).toBe(1);
  });
  it("copies a test the owner sends himself", async () => { expect((await copyNew(kit([mail(1, { from: ME })]).t))?.copied).toBe(1); });
  it("tries again after a failure, and leaves old mail alone", async () => {
    const k = kit([mail(1), mail(2), mail(3, { at: NOW - 3 * 86_400_000 })], (n) => n !== 1);
    expect(await copyNew(k.t)).toEqual({ copied: 0, failed: 1, left: 2 });
    k.rest(); expect(await copyNew(k.t)).toEqual({ copied: 2, failed: 0, left: 0 });
  });
  it("keeps to a few at a time", async () => {
    const k = kit(Array.from({ length: 40 }, (_, i) => mail(i)));
    expect(await copyNew(k.t)).toEqual({ copied: 15, failed: 0, left: 25 });
  });
  it("keeps the subject on one line and names attachments", () => {
    const c = asCopy(mail(1, { subject: "Hi\r\nBcc: x@y.com", files: ["fees.pdf"] }), ME);
    expect(c.subject).toBe("[Maya's inbox] Hi Bcc: x@y.com"); expect(c.text).toContain("fees.pdf"); expect(c.text).toContain("info@school1.ae");
  });
});
