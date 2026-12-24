import { describe, expect, it } from "vitest";
import { moveTo, newStudent, nextFor, pay, receive, startDesk, week, handOver, skipTo, teamSay, soon } from "../engine";
import { atTime, DAY, dayName, nextStart, SAMPLE, withDetails } from "../institute";
import type { Desk, Intent } from "../types";
import { understand } from "../understand";

const NOW = Date.UTC(2026, 11, 28, 6); // Monday 28 Dec 2026, 10am in Dubai
const fresh = (): Desk => ({ now: NOW, institute: SAMPLE, students: [newStudent("you", NOW)] });
const you = (d: Desk) => d.students.find((s) => s.id === "you")!;
const last = (d: Desk) => you(d).messages[you(d).messages.length - 1];
const tell = (d: Desk, ...texts: string[]) => texts.reduce((x, t) => receive(x, "you", t, understand(t, x.institute, you(x))), d);

describe("understanding", () => {
  const cases: [string, Intent[]][] = [
    ["How much is IELTS?", ["fee"]], ["whats the fess for autocad", ["fee"]], ["price?", ["fee"]],
    ["When does it start and how much is it?", ["fee", "dates"]], ["I'll think about it", ["think"]],
    ["Can I speak to a person", ["person"]], ["can someone call me", ["person"]], ["I want a refund", ["refund"]],
    ["any discount?", ["discount"]], ["Not interested, I joined another institute", ["no"]], ["no thanks", ["no"]],
    ["where are you located", ["fact"]], ["Do you have parking?", ["fact"]], ["is the certificate KHDA approved?", ["fact"]],
    ["I want to join", ["join"]], ["stop messaging me", ["stop"]], ["Stop", ["stop"]], ["ok", ["yes"]], ["ok thanks", ["thanks"]], ["I need to ask my husband", ["think"]], ["What courses do you have?", ["courses"]], ["how long is it", ["length"]], ["can you do 1000?", ["discount"]], ["do i need any english level to join?", ["fact"]], ["thank you", ["thanks"]],
    ["can I pay in installments", ["instalments"]], ["which course is good for me", ["which"]], ["the trainer was rude", ["complaint"]],
    ["do you teach underwater basket weaving", ["unknown"]], ["hi", ["hello"]], ["Can I get a trial class?", ["trial"]],
  ];
  it.each(cases)("%s", (text, intents) => { expect(understand(text, SAMPLE).intents.sort()).toEqual([...intents].sort()); });
  it("asks a person about anything it only half understands", () => {
    for (const t of ["whats the difference between autocad 2d and 3d", "what do i learn in autocad", "ielts academic or general?", "I want to book for 3 people", "can my wife also join with me", "I am a trainer looking for job", "can i bring a friend"]) expect([t, understand(t, SAMPLE).intents]).toEqual([t, ["unknown"]]);
    for (const t of ["IELTS", "hi, I'm interested in the IELTS course", "ielts evening"]) expect([t, understand(t, SAMPLE).intents]).toEqual([t, ["hello"]]);
    expect(understand("can i change to evening", SAMPLE)).toMatchObject({ intents: ["change"], slot: undefined });
  });
  it("reads everyday phrasing", () => {
    const inSlot = tell(fresh(), "ielts fee").students[0];
    const cases: [string, Intent][] = [["good evening sir what is course fee", "fee"], ["evening is better for me", "hello"], ["no weekend", "hello"], ["Do u have class on weekend", "dates"], ["ur price is very high", "no"], ["pls share details", "fee"], ["what should i bring", "fact"], ["when next batch start and what is the timing", "dates"]];
    for (const [t, want] of cases) expect([t, understand(t, SAMPLE, inSlot).intents[0]]).toEqual([t, want]);
    expect(last(tell(fresh(), "call me tomorrow at 4pm please")).text).toContain("the time you asked for");
  });
  it("introduces itself once", () => { expect(last(tell(fresh(), "are you a robot?")).text.match(/AI assistant/g)?.length).toBe(1); });
  it("says it's an AI when asked", () => { expect(last(tell(fresh(), "how much is ielts", "are you a robot?")).text).toContain("software, not a person"); });
  it("reads names and emails", () => {
    const s = { ...newStudent("x", NOW), asked: "details" as const };
    expect(understand("Sara Khan, sara.k@example.com", SAMPLE, s)).toMatchObject({ name: "Sara Khan", email: "sara.k@example.com" });
    expect(understand("my name is priya and my email is p@x.co", SAMPLE, s)).toMatchObject({ name: "Priya", email: "p@x.co" });
    expect(understand("ok wait", SAMPLE, s).name).toBeUndefined();
    expect(understand("I'm not sure", SAMPLE).name).toBeUndefined();
  });
});

describe("a whole course", () => {
  it("goes from first question to the next course", () => {
    let d = tell(fresh(), "Hi, how much is IELTS?");
    expect(last(d).text).toContain("AI assistant at The Sample Institute");
    expect(last(d).text).toContain("AED 1,400");
    d = tell(d, "Saturday mornings", "yes");
    expect(last(d).text).toContain("full name and email");
    d = tell(d, "Priya Menon priya@example.com");
    expect(last(d).pay).toBe(700);
    expect(you(d).stage).toBe("joining");
    d = pay(d, "you");
    expect(you(d).stage).toBe("enrolled");
    expect(dayName(you(d).start!)).toBe("Saturday");
    const kinds: string[] = [];
    for (let i = 0; i < 10 && nextFor(d, "you"); i++) { const j = nextFor(d, "you")!; kinds.push(j.kind); d = moveTo(d, j.at); }
    expect(kinds).toEqual(["class", "fee-due", "fee-late", "fee-team", "finish", "next-course"]);
    expect(you(d).needs.map((n) => n.what)).toEqual(["AED 700 payment is a week late", "Sign the certificate"]);
  });
  it("stops the fee reminders once it's paid", () => {
    let d = pay(tell(fresh(), "autocad evening", "join", "Omar Ali omar@example.com"), "you");
    d = moveTo(d, nextFor(d, "you")!.at);
    d = moveTo(d, nextFor(d, "you")!.at);
    expect(last(d).pay).toBe(900);
    d = pay(d, "you");
    expect(last(d).text).toContain("everything paid");
    expect(nextFor(d, "you")!.kind).toBe("finish");
  });
});

describe("manners", () => {
  it("asks twice, then stops", () => {
    let d = tell(fresh(), "price of autocad?", "I'll think about it");
    const before = you(d).messages.length;
    d = moveTo(d, NOW + 90 * DAY);
    expect(you(d).messages.length - before).toBe(2);
    expect(you(d).stage).toBe("quiet");
  });
  it("never writes again after a stop", () => {
    const d = tell(fresh(), "price of autocad?", "please stop messaging me");
    expect(moveTo(d, NOW + 200 * DAY).students[0].messages.length).toBe(you(d).messages.length);
  });
  it("steps back for a person, then comes back when told", () => {
    let d = tell(fresh(), "fee for ielts", "I have a complaint");
    const n = you(d).messages.length;
    d = tell(d, "hello?");
    expect(you(d).messages.length).toBe(n + 1);
    d = handOver(teamSay(d, "you", "Hi, this is Sam."), "you", false);
    d = tell(d, "how much is autocad?");
    expect(last(d).text).toContain("AED 1,800");
  });
  it("doesn't guess, and doesn't give discounts", () => {
    expect(last(tell(fresh(), "do you teach underwater basket weaving")).text).toContain("instead of guessing");
    const d = tell(fresh(), "ielts fee", "any discount?");
    expect(last(d).text).toContain("I can’t change the fee myself");
    expect(you(d).needs[0].what).toBe("Decide on a discount");
  });
  it("offers two parts once when it's too expensive, then takes no for an answer", () => {
    let d = tell(fresh(), "ielts fee", "too expensive");
    expect(last(d).text).toContain("two parts");
    d = tell(d, "no");
    expect(you(d)).toMatchObject({ stage: "no", reason: "fee" });
    expect(nextFor(d, "you")).toBeUndefined();
  });
  it("only sends its own messages between 10am and 8pm", () => {
    const d = moveTo(startDesk(NOW, SAMPLE), NOW + 120 * DAY);
    for (const s of d.students) for (const m of s.messages) if (m.auto) {
      const hour = (m.at - atTime(m.at, 0, 0)) / 3_600_000;
      expect(hour).toBeGreaterThanOrEqual(10);
      expect(hour).toBeLessThanOrEqual(20);
    }
  });
  it("says when someone will really answer", () => {
    expect(soon(NOW)).toBe("today");
    expect(soon(atTime(NOW, 0, 21))).toBe("tomorrow morning");
    expect(soon(atTime(NOW, 5, 19))).toBe("on Monday morning"); // Saturday evening
    expect(soon(atTime(NOW, 6, 11))).toBe("tomorrow morning"); // Sunday
  });
});

describe("smaller things", () => {
  it("answers two questions at once", () => {
    const text = last(tell(fresh(), "ielts", "do you have parking and is there a certificate?")).text;
    expect(text).toContain("parking"); expect(text).toContain("certificate");
  });
  it("passes on the half it didn't understand", () => {
    const d = receive(tell(fresh(), "ielts"), "you", "how much is it and is the trainer from the UK?", { intents: ["fee", "unknown"] });
    expect(last(d).text).toContain("AED 1,400"); expect(last(d).text).toContain("I’ve asked the team");
    expect(you(d).needs.length).toBe(1);
  });
  it("waits for the team before chasing someone who asked to pay later", () => {
    let d = pay(tell(fresh(), "ielts evening", "join", "Rahul Dev r@x.com"), "you");
    d = moveTo(d, nextFor(d, "you")!.at); d = moveTo(d, nextFor(d, "you")!.at);
    const asked = d.now;
    d = tell(d, "can i pay next week");
    expect(nextFor(d, "you")!.at - asked).toBeGreaterThan(7 * DAY);
  });
  it("says tomorrow for an evening class too", () => {
    let d = pay(tell(fresh(), "ielts evening", "join", "Rahul Dev r@x.com"), "you");
    d = moveTo(d, nextFor(d, "you")!.at);
    expect(last(d).text).toContain("tomorrow at 6:30pm");
  });
  it("keeps going after a bare yes", () => {
    expect(last(tell(fresh(), "autocad", "can i pay monthly", "yes")).text).toContain("Which suits you better");
  });
});

describe("the numbers", () => {
  it("adds up on every start day", () => {
    for (let i = 0; i < 14; i++) for (const h of [1, 9, 15, 23]) {
      const w = week(startDesk(atTime(NOW, i, h), SAMPLE));
      expect(w.joined + w.deciding + w.gone + w.quiet).toBe(w.asked);
      expect(w.asked).toBe(11);
      expect(w.back).toBeGreaterThanOrEqual(1);
      expect(w.reasons).toMatchObject({ fee: 1, elsewhere: 1 });
      expect(w.call).toEqual(expect.arrayContaining(["Joseph", "Nadia"]));
      expect(w.late.length).toBeGreaterThanOrEqual(1);
    }
  });
  it("every fee in a message comes from the list", () => {
    const d = moveTo(startDesk(NOW, SAMPLE), NOW + 60 * DAY);
    const allowed = new Set(SAMPLE.courses.flatMap((c) => [c.fee, c.fee / 2].map((n) => n.toLocaleString("en-GB"))));
    for (const s of d.students) for (const m of s.messages) for (const [, n] of m.text.matchAll(/AED (\d+(?:,\d{3})*)/g)) expect(allowed.has(n)).toBe(true);
  });
  it("next start is at least ten days away on the right day", () => {
    for (let i = 0; i < 7; i++) { const at = atTime(NOW, i, 12); expect(dayName(nextStart(at, "weekend"))).toBe("Saturday"); expect(nextStart(at, "evening") - at).toBeGreaterThan(9 * DAY); }
  });
});

describe("skipping ahead", () => {
  it("keeps the made-up students believable", () => {
    const d = skipTo({ ...startDesk(NOW, SAMPLE) }, NOW + 45 * DAY, "you");
    const w = week(d);
    expect(w.late.map((x) => x.name)).toEqual(["Meera"]);
    expect(w.joined).toBe(5);
    expect(w.joined + w.deciding + w.gone + w.quiet).toBe(11);
  });
});

describe("your own details", () => {
  it("uses the visitor's course and fee", () => {
    const inst = withDetails("Bright <b>Institute</b>", [{ name: "Nail technician course", fee: 2500 }, { name: "", fee: 3 }]);
    expect(inst.name).not.toContain("<");
    let d: Desk = { now: NOW, institute: inst, students: [newStudent("you", NOW)] };
    d = tell(d, "how much is the nail course");
    expect(last(d).text).toContain("AED 2,500");
  });
  it("works with any number of courses", () => { for (const n of [1, 2, 3]) expect(startDesk(NOW, withDetails("X", SAMPLE.courses.slice(0, n))).students.length).toBe(11); });
});

describe("names and reasons", () => {
  it("doesn't mistake a feeling for a name", () => {
    for (const t of ["I want a refund this is terrible", "i am sick", "this is urgent"]) expect(you(tell(fresh(), t)).name, t).toBeUndefined();
    expect(you(tell(fresh(), "Hi, this is Sara")).name).toBe("Sara");
  });
  it("keeps the reason when it's given in one word", () => {
    expect(you(tell(fresh(), "ielts", "no thanks", "the timing"))).toMatchObject({ stage: "no", reason: "timing" });
  });
});

describe("waiting for a name", () => {
  it("doesn't take 'cancel' or 'i will pay cash' as a name", () => {
    for (const t of ["cancel", "i will pay cash"]) expect(you(tell(fresh(), "ielts", "saturday", "yes", t)).name, t).toBeUndefined();
  });
  it("answers 'what time'", () => expect(understand("what time", SAMPLE).intents).toContain("dates"));
});
