import { atTime, clockText, DAY, dateText, dayName, midnight, money, nextStart, shortDate, SLOTS } from "./institute";
import type { Course, Desk, Institute, JobKind, Meaning, Message, Reason, Student } from "./types";
import { understand } from "./understand";

const ASKING: JobKind[] = ["ask-again", "last-ask", "form-left"];
const join = (list: string[]) => (list.length < 2 ? list.join("") : `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}`);
const first = (s: Student) => s.name?.split(" ")[0];
const hi = (s: Student) => (first(s) ? `Hi ${first(s)}` : "Hi");
const thank = (s: Student) => (first(s) ? `Thank you, ${first(s)}.` : "Thank you.");
const courseOf = (desk: Desk, s: Student): Course | undefined => desk.institute.courses.find((c) => c.id === s.course);
export const unpaid = (s: Student) => s.payments.find((p) => !p.paid);

/** When a person will realistically answer. The office is closed on Sundays and after 5pm. */
export function soon(now: number) {
  const hour = Math.floor((now - atTime(now, 0, 0)) / 3_600_000);
  const today = dayName(now);
  if (today !== "Sunday" && hour < 17) return "today";
  return dayName(atTime(now, 1, 12)) === "Sunday" ? "on Monday morning" : "tomorrow morning";
}

const say = (desk: Desk, s: Student, text: string, more: Partial<Message> = {}) => s.messages.push({ at: desk.now, from: "system", text, ...more });
const need = (desk: Desk, s: Student, what: string) => { if (!s.needs.some((n) => n.what === what)) s.needs.push({ what, since: desk.now }); };
const drop = (s: Student, kinds: JobKind[]) => { s.jobs = s.jobs.filter((j) => !kinds.includes(j.kind)); };
const plan = (s: Student, kind: JobKind, at: number) => { drop(s, [kind]); s.jobs.push({ kind, at }); s.jobs.sort((a, b) => a.at - b.at); };

export const newStudent = (id: string, since: number, name?: string): Student => ({ id, name, since, stage: "asking", asks: 0, payments: [], needs: [], jobs: [], messages: [] });

function feeText(institute: Institute, course?: Course) {
  if (course) return `${course.name} is ${money(course.fee)} for ${course.weeks} weeks.`;
  return `${join(institute.courses.map((c) => `${c.name} is ${money(c.fee)}`))}.`;
}
function dateLine(desk: Desk, s: Student) {
  const line = (slot: "weekend" | "evening") => dateText(nextStart(desk.now, slot));
  if (s.slot) return `The next ${s.slot === "weekend" ? "Saturday" : "evening"} class starts on ${line(s.slot)}. It’s on ${SLOTS[s.slot].days}.`;
  return `Saturday classes run from 10am to 1pm, and the next one starts on ${line("weekend")}. Evening classes are on Mondays and Wednesdays, 6:30pm to 8pm, and the next one starts on ${line("evening")}.`;
}
const half = (fee: number) => [Math.ceil(fee / 2), Math.floor(fee / 2)] as const;
const HALVES = "You can pay in two parts: half to hold your seat and half two weeks after the first class.";
const partsText = (c: Course) => `You can pay in two parts: ${money(half(c.fee)[0])} to hold your seat and ${money(half(c.fee)[1])} two weeks after the first class.`;

/** One step towards a seat: course, then class, then name and email, then the first payment. */
function towardsSeat(desk: Desk, s: Student): { text: string; pay?: number } {
  const c = courseOf(desk, s);
  if (!c) { s.asked = "course"; return { text: `Great! Which course would you like: ${join(desk.institute.courses.map((x) => x.name)).replace(/ and (?=[^ ]*[^,]*$)/, " or ")}?` }; }
  if (!s.slot) { s.asked = "slot"; return { text: "Great! Which suits you better, Saturday mornings or weekday evenings?" }; }
  if (!s.name || !s.email) {
    if (s.asked === "details" && s.name && !s.email) return { text: `${thank(s)} I also need your email address.` };
    if (s.asked === "details" && s.email && !s.name) return { text: "Thank you. I also need your full name." };
    s.asked = "details";
    const missing = !s.name && !s.email ? "your full name and email" : !s.name ? "your full name" : "your email address";
    return { text: `To hold a seat, I need ${missing}.` };
  }
  s.stage = "joining";
  s.asked = undefined;
  s.start = nextStart(desk.now, s.slot);
  const [now, later] = half(c.fee);
  s.payments = [{ amount: now, due: desk.now + 3 * DAY }, { amount: later, due: atTime(s.start, 14, 12) }];
  return { text: `${thank(s)} I’m holding a seat for you in the ${c.name} class that starts on ${dateText(s.start)}. The first payment is ${money(now)}. Here’s the link.`, pay: now };
}

const askTeam = (text: string) => `Answer: “${text.length > 90 ? `${text.slice(0, 90).trimEnd()}…` : text}”`;

/** What the system says back. Every fee, date and fact comes from the institute's own list. */
function answer(desk: Desk, s: Student, m: Meaning, text: string): { text: string; pay?: number } | undefined {
  const is = (i: Meaning["intents"][number]) => m.intents.includes(i);
  const asked = s.asked;
  const c = courseOf(desk, s);
  const when = soon(desk.now);
  const review = asked === "how-was-it" ? " You can also leave us a review here: sample-review-link" : "";

  if (is("stop")) {
    Object.assign(s, { stage: s.stage === "enrolled" ? s.stage : "stopped", asked: undefined, jobs: [] });
    if (s.stage === "enrolled") need(desk, s, "Asked for no more messages, but has a class. Call them.");
    return { text: "That’s fine. I won’t message you again. If you ever need us, just write here." };
  }
  if (is("complaint") || is("refund") || is("person")) {
    s.asked = undefined;
    s.handed = true;
    if (is("refund")) { need(desk, s, "Decide on a refund"); return { text: `I can’t decide on refunds, so I’ve passed this to the manager. Someone will contact you ${when}.${review}` }; }
    if (is("complaint")) { need(desk, s, "Call about a complaint"); return { text: `I’m sorry to hear that. I’ve told the manager, and someone will contact you ${when}.${review}` }; }
    const time = /\b(tomorrow|tonight|monday|tuesday|wednesday|thursday|friday|saturday|sunday|after|before|at)\b.*\d|\d ?(am|pm)\b|\btomorrow\b/i.test(text);
    need(desk, s, time ? `Call them: “${text.slice(0, 80)}”` : "Call them");
    return { text: time ? "Of course. I’ve passed that on, with the time you asked for. They’ll have this chat in front of them." : `Of course. Someone will call you ${when}, and they’ll have this chat in front of them.` };
  }
  if (is("absent")) {
    s.asked = undefined;
    s.came = "no";
    return { text: "Thanks for telling me. I’ve told your trainer, and I’ll send you the notes after class." };
  }
  if (is("coming")) {
    s.asked = undefined;
    s.came = "yes";
    return { text: s.start ? `Great. See you on ${dayName(s.start)} at ${clockText(s.start)}.` : "Great. See you in class." };
  }
  if (is("change")) {
    need(desk, s, `Wants to change something: “${text.slice(0, 80)}”`);
    if (s.stage === "enrolled" || s.stage === "joining") return { text: `I’ve asked the team to look at that. Someone will write to you ${when}. Your seat stays as it is until then.` };
    return { text: `I’ve asked the team, and someone will write to you ${when}.` };
  }
  if (is("which")) {
    s.asked = "goal";
    need(desk, s, "Call with course advice");
    return { text: "That’s worth a proper answer from a person, so I’ve asked our team. What do you need the course for: work, study or something else?" };
  }
  if (asked === "goal" && (s.goal || is("yes") || is("unknown")) && !is("fee") && !is("dates") && !is("fact")) {
    s.asked = undefined;
    return { text: `Thank you. I’ve added that to your notes, and someone will call you ${when}.` };
  }

  if (is("no")) {
    if (s.stage === "enrolled" || s.stage === "joining") {
      s.handed = true; s.asked = undefined;
      need(desk, s, "Wants to change or cancel. Call them.");
      return { text: `I’ve told the team, and someone will call you ${when}.` };
    }
    if (asked === "next" || s.stage === "finished") { s.asked = undefined; return { text: "No problem. All the best!" }; }
    if (m.reason === "fee" && s.reason !== "fee" && asked !== "why-no") {
      s.reason = "fee"; s.asked = "join";
      return { text: `I understand. ${c ? partsText(c) : HALVES} Would that help?` };
    }
    s.stage = "no";
    if (!m.reason && !s.reason) { s.asked = "why-no"; return { text: "No problem, and thank you for telling me. Was it the fee, the timing or something else?" }; }
    s.reason = m.reason ?? s.reason;
    s.asked = undefined;
    return { text: "Thank you, that helps us. I won’t keep messaging you. If anything changes, just write here." };
  }

  const out: string[] = [];
  let info = false;
  if (is("who")) out.push(`I’m the AI assistant at ${desk.institute.name}, so I’m software, not a person. If you’d like a person, just ask.`);
  if (is("discount")) { need(desk, s, "Decide on a discount"); out.push(`I can’t change the fee myself, so I’ve asked the team. Someone will tell you ${when}.`); if (c && s.stage === "asking") out.push(partsText(c)); }
  if (is("delay")) { if (s.jobs.some((j) => j.kind === "fee-late" || j.kind === "fee-due")) { drop(s, ["fee-due"]); plan(s, "fee-late", atTime(desk.now, 8, 10)); } need(desk, s, "Say yes or no to paying later"); out.push(`I can’t move the date myself, so I’ve asked the team. Someone will tell you ${when}.`); }
  if (is("courses")) { out.push(`We have ${join(desk.institute.courses.map((x) => `${x.name} (${money(x.fee)})`))}.`); if (!m.course && s.stage === "asking") { s.asked = "course"; return { text: [...out, "Which one would you like to know about?"].join(" ") }; } }
  if (is("fee")) { out.push(feeText(desk.institute, c)); info = true; }
  if (is("length") && !is("fee")) { out.push(c ? `${c.name} is ${c.weeks} weeks long${s.slot ? `, on ${SLOTS[s.slot].days}` : ""}.` : `${join(desk.institute.courses.map((x) => `${x.name} is ${x.weeks} weeks`))}.`); info = true; }
  if (is("dates") && !(is("join") && c && s.slot)) { out.push(s.stage === "enrolled" && s.start ? `Your first class is on ${dateText(s.start)} at ${clockText(s.start)}.` : dateLine(desk, s)); info = true; }
  if (is("instalments") && !is("discount")) { out.push(c ? partsText(c) : HALVES); info = true; }
  if (is("fact")) for (const f of desk.institute.facts) if (m.facts?.includes(f.id)) { out.push(f.answer); info = true; }
  if (is("trial") || (asked === "trial" && is("yes"))) {
    need(desk, s, "Pick a day for a free trial class");
    s.asked = undefined;
    out.push(`You can sit in on a class for free. I’ve asked the team to pick a day, and someone will write to you ${when}.`);
    return { text: out.join(" ") };
  }
  if (is("happy")) { s.asked = undefined; return { text: "I’m so glad! Would you leave us a short review? Here’s the link: sample-review-link" }; }

  if (s.stage === "enrolled" || s.stage === "joining" || s.stage === "finished") {
    const due = unpaid(s);
    if (is("join") && m.course && m.course !== s.course) {
      const more = desk.institute.courses.find((x) => x.id === m.course);
      need(desk, s, `Wants another course: ${more?.name}`);
      return { text: `Great! I’ve told the team you’d like ${more?.name} too. Someone will write to you ${when}.` };
    }
    if (is("pay") && due) return { text: `Your next payment is ${money(due.amount)}, due on ${dateText(due.due)}. Here’s the link. If you’ve already paid another way, tell me and the team will check.`, pay: due.amount };
    if (is("pay") && !due) return { text: "You’ve paid everything, thank you. If something looks wrong, tell me and the team will check." };
    if (asked === "next" && (is("yes") || is("join") || is("hello") || info)) {
      s.stage = "asking"; Object.assign(s, { course: m.course, slot: m.slot, start: undefined, payments: [], came: undefined });
      return towardsSeat(desk, s);
    }
    if (out.length) return { text: out.join(" ") };
    if (asked === "how-was-it") { s.asked = undefined; return { text: "Thank you for telling me. Would you leave us a short review? Here’s the link: sample-review-link" }; }
    if (is("thanks") || is("yes") || is("coming") || is("think")) return { text: "You’re welcome. I’m here if you need anything." };
    if (is("hello")) return { text: `${hi(s)}! How can I help?` };
    if (is("join") || is("details")) return { text: due ? `Your seat is held. The next step is the payment of ${money(due.amount)}.` : "You already have a seat, so there’s nothing else to do.", pay: due?.amount };
  } else {
    if (is("join") || is("details") || is("pay") || (asked === "join" && is("yes")) || (asked === "details" && is("hello"))) {
      const step = towardsSeat(desk, s);
      return { ...step, text: [...out, step.text].join(" ") };
    }
    if (is("think")) { s.asked = undefined; out.push("Of course, take your time. I’ll check with you once in a few days, in case you have questions."); return { text: out.join(" ") }; }
    if (is("thanks") && !out.length) return { text: "You’re welcome! I’m here if you have any questions." };
    if (is("hello") || is("yes")) {
      if (c && m.slot && !m.course) { out.push(`${m.slot === "weekend" ? "Saturday mornings" : "Weekday evenings"}, good choice. ${dateLine(desk, s)}`); info = true; }
      else if (c && !out.length && (m.course || asked === "course")) { out.push(feeText(desk.institute, c), dateLine(desk, s)); info = true; }
      else if (c && !out.length) { const next = s.slot ? "join" : "slot"; s.asked = next; return { text: next === "join" ? "Would you like me to hold a seat for you?" : "Which suits you better, Saturday mornings or weekday evenings?" }; }
      else if (!out.length) { s.asked = "course"; return { text: `We have ${join(desk.institute.courses.map((x) => x.name))}. Which one would you like to know about?` }; }
    }
    if (info) {
      const next = !c ? "course" : !s.slot ? "slot" : "join";
      if (next !== asked || is("yes")) out.push({ course: "Which course are you thinking about?", slot: "Which suits you better, Saturday mornings or weekday evenings?", join: "Would you like me to hold a seat for you?" }[next]);
      s.asked = next;
    }
    if (out.length) return { text: out.join(" ") };
  }
  need(desk, s, askTeam(text));
  return { text: `I’m not sure about that one, so I’ve asked the team instead of guessing. Someone will reply here ${when}.` };
}

/** A student writes. Returns a new desk; the old one is left alone. */
export function receive(before: Desk, id: string, text: string, m: Meaning): Desk {
  const desk = structuredClone(before);
  let s = desk.students.find((x) => x.id === id);
  if (!s) desk.students.push((s = newStudent(id, desk.now)));
  const hello = !s.messages.some((x) => x.from === "system");
  s.messages.push({ at: desk.now, from: "student", text });
  const settled = s.stage === "enrolled" || s.stage === "joining";
  if (m.course && !settled) s.course = m.course;
  if (m.slot && !settled) s.slot = m.slot;
  if (m.name && !(s.name && s.email)) s.name = m.name;
  if (m.email) s.email = m.email;
  if (m.goal) s.goal = m.goal;
  s.language = m.language;
  if (s.asks > 0 && (s.stage === "asking" || s.stage === "quiet") && !m.intents.includes("no") && !m.intents.includes("stop")) s.cameBack = true;
  if ((s.stage === "quiet" || s.stage === "stopped" || s.stage === "no") && !m.intents.includes("stop") && s.asked !== "why-no" && !m.intents.includes("thanks")) s.stage = "asking";
  s.asks = 0;
  drop(s, ASKING);
  if (s.handed) { need(desk, s, "Reply to a new message"); return desk; }

  const out = answer(desk, s, m, text);
  // Two questions, one understood: answer that one and pass the other on.
  if (out && !s.handed && m.intents.includes("unknown") && !s.needs.some((n) => n.what === askTeam(text))) { need(desk, s, askTeam(text)); out.text += " I wasn’t sure about the rest, so I’ve asked the team."; }
  const introduced = out?.text.startsWith("I’m the AI assistant");
  if (out) say(desk, s, hello && introduced ? `${hi(s)}! ${out.text}` : hello ? `${hi(s)}! I’m the AI assistant at ${desk.institute.name}. ${out.text.replace(/^(Great! )/, "")}` : out.text, out.pay ? { pay: out.pay } : {});
  planAsk(desk, s);
  return desk;
}

function planAsk(desk: Desk, s: Student) {
  if (s.handed) return;
  if (s.stage === "asking") plan(s, "ask-again", atTime(desk.now, 3, 10));
  if (s.stage === "joining") plan(s, "form-left", atTime(desk.now, 2, 10));
}

/** The next payment arrives. In real life the payment company tells the system. */
export function pay(before: Desk, id: string): Desk {
  const desk = structuredClone(before);
  const s = desk.students.find((x) => x.id === id);
  const due = s && unpaid(s);
  if (!s || !due) return before;
  due.paid = desk.now;
  drop(s, ["form-left", "fee-due", "fee-late", "fee-team"]);
  s.needs = s.needs.filter((n) => !/pay/i.test(n.what));
  const c = courseOf(desk, s);
  if (s.stage === "joining" && s.start && c) {
    s.stage = "enrolled";
    say(desk, s, `${thank(s)} We’ve received ${money(due.amount)}, and your seat is booked. Your first class is on ${dateText(s.start)} at ${clockText(s.start)}. ${desk.institute.facts.find((f) => f.id === "bring")?.answer ?? ""}`.trim());
    plan(s, "class", Math.max(atTime(s.start, -1, 18), desk.now + 3_600_000));
    const second = unpaid(s);
    if (second) plan(s, "fee-due", atTime(second.due, -3, 10));
    plan(s, "finish", atTime(s.start, (c.weeks - 1) * 7, 20));
  } else say(desk, s, `${thank(s)} We’ve received ${money(due.amount)}. That’s everything paid.`);
  return desk;
}

function run(desk: Desk, s: Student, kind: JobKind) {
  if (s.stage === "stopped") return;
  if (s.handed) { if (!ASKING.includes(kind) && kind !== "next-course") need(desk, s, `Paused while you’re talking to them: ${JOB_LABELS[kind].toLowerCase()}`); return; }
  const c = courseOf(desk, s);
  const due = unpaid(s);
  const auto = { auto: true };
  switch (kind) {
    case "ask-again":
      s.asks = 1;
      say(desk, s, c ? `${hi(s)}, are you still thinking about the ${c.name} course? I’m happy to answer any questions.` : `${hi(s)}, are you still looking for a course? I’m happy to answer any questions.`, auto);
      s.asked = c && s.slot ? "join" : c ? "slot" : "course";
      plan(s, "last-ask", atTime(desk.now, 7, 10));
      return;
    case "last-ask":
      s.asks = 2;
      s.asked = "trial";
      s.stage = "quiet";
      say(desk, s, `${hi(s)}, would it help to sit in on a class first? It’s free. If now isn’t the right time, that’s fine, and I won’t ask again.`, auto);
      return;
    case "form-left":
      if (!due) return;
      if (s.asks) { need(desk, s, "Seat held but not paid. Call them."); return; }
      s.asks = 1;
      say(desk, s, `${hi(s)}, your seat is still held. The first payment of ${money(due.amount)} is the last step.`, { ...auto, pay: due.amount });
      plan(s, "form-left", atTime(desk.now, 3, 10));
      return;
    case "class":
      s.asked = "class";
      say(desk, s, `${hi(s)}, your first class is ${s.start && midnight(s.start) === midnight(desk.now, 1) ? "tomorrow" : `on ${dateText(s.start ?? desk.now)}`} at ${clockText(s.start ?? desk.now)}. Can you make it?`, auto);
      return;
    case "fee-due":
      if (!due) return;
      say(desk, s, `${hi(s)}, your second payment of ${money(due.amount)} is due on ${dateText(due.due)}. Here’s the link.`, { ...auto, pay: due.amount });
      plan(s, "fee-late", atTime(due.due, 3, 10));
      return;
    case "fee-late":
      if (!due) return;
      say(desk, s, `${hi(s)}, a small reminder: the second payment of ${money(due.amount)} was due on ${dateText(due.due)}. Here’s the link again.`, { ...auto, pay: due.amount });
      plan(s, "fee-team", atTime(due.due, 7, 10));
      return;
    case "fee-team":
      if (due) need(desk, s, `${money(due.amount)} payment is a week late`);
      return;
    case "finish":
      s.stage = "finished";
      s.asked = "how-was-it";
      need(desk, s, "Sign the certificate");
      say(desk, s, `Well done${first(s) ? `, ${first(s)}` : ""}! Your certificate is being prepared, and we’ll tell you when you can collect it. How was the course?`, auto);
      plan(s, "next-course", atTime(desk.now, 30, 10));
      return;
    case "next-course":
      s.asked = "next";
      say(desk, s, `${hi(s)}, our next classes start on ${dateText(nextStart(desk.now, "weekend"))}. Would you like a seat in another course?`, auto);
  }
}

export const JOB_LABELS: Record<JobKind, string> = {
  "ask-again": "A polite follow-up",
  "last-ask": "One last follow-up",
  "form-left": "First payment reminder",
  class: "Class reminder",
  "fee-due": "Payment reminder",
  "fee-late": "Second payment reminder",
  "fee-team": "Late payment goes to your team",
  finish: "Certificate and feedback",
  "next-course": "Next course offered",
};

/** Moves the clock and does everything that falls due on the way, in order. */
export function moveTo(before: Desk, to: number): Desk {
  const desk = structuredClone(before);
  for (let guard = 0; guard < 2000; guard++) {
    let next: { s: Student; at: number; kind: JobKind } | undefined;
    for (const s of desk.students) if (s.jobs[0] && s.jobs[0].at <= to && (!next || s.jobs[0].at < next.at)) next = { s, ...s.jobs[0] };
    if (!next) break;
    next.s.jobs.shift();
    desk.now = Math.max(desk.now, next.at);
    run(desk, next.s, next.kind);
  }
  desk.now = Math.max(desk.now, to);
  return desk;
}

export const nextFor = (desk: Desk, id: string) => desk.students.find((s) => s.id === id)?.jobs[0];

/** For the demo: skips ahead, and the made-up students answer their reminders like real people mostly do. */
export function skipTo(before: Desk, to: number, you: string): Desk {
  let desk = before;
  for (let guard = 0; guard < 500; guard++) {
    const next = desk.students.flatMap((s) => (s.jobs[0] ? [{ id: s.id, ...s.jobs[0] }] : [])).sort((a, b) => a.at - b.at)[0];
    if (!next || next.at > to) break;
    desk = moveTo(desk, next.at);
    if (next.id === you) continue;
    const talk = (text: string) => { desk = receive(desk, next.id, text, understand(text, desk.institute, desk.students.find((s) => s.id === next.id))); };
    if (next.kind === "fee-due") desk = pay(desk, next.id);
    if (next.kind === "class") talk("Yes, see you there");
    if (next.kind === "ask-again" && next.id === "yusuf") { talk("Yes, I’d like to join"); talk("yusuf@example.com"); desk = pay(desk, next.id); }
  }
  return moveTo(desk, to);
}

/** What a person on the team can do. */
export function teamSay(before: Desk, id: string, text: string): Desk {
  const desk = structuredClone(before);
  const s = desk.students.find((x) => x.id === id);
  if (!s || !text.trim()) return before;
  s.messages.push({ at: desk.now, from: "team", text: text.trim().slice(0, 600) });
  s.needs = s.needs.filter((n) => /certificate|late/i.test(n.what));
  return desk;
}
export function needDone(before: Desk, id: string, what: string): Desk {
  const desk = structuredClone(before);
  const s = desk.students.find((x) => x.id === id);
  if (!s) return before;
  s.needs = s.needs.filter((n) => n.what !== what);
  if (what === "Sign the certificate") say(desk, s, `${hi(s)}, your certificate is ready to collect.`);
  return desk;
}
export function handOver(before: Desk, id: string, toPerson: boolean): Desk {
  const desk = structuredClone(before);
  const s = desk.students.find((x) => x.id === id);
  if (!s) return before;
  s.handed = toPerson || undefined;
  if (toPerson) drop(s, ASKING); else planAsk(desk, s);
  return desk;
}
/** The trainer ticks who came. */
export function mark(before: Desk, id: string, came: "yes" | "no"): Desk {
  const desk = structuredClone(before);
  const s = desk.students.find((x) => x.id === id);
  if (s) s.came = s.came === came ? undefined : came;
  return desk;
}

export type Week = { asked: number; joined: number; back: number; deciding: number; gone: number; quiet: number; reasons: Record<Reason, number>; call: string[]; paid: number; late: { name: string; amount: number }[]; came: number; missed: number; classes: number };
export const nameOf = (s: Student) => s.name ?? (s.id === "you" ? "You" : "New student");

/** The Monday page. Counted from the same list the team sees, never typed in. */
export function week(desk: Desk): Week {
  const by = (f: (s: Student) => boolean) => desk.students.filter(f);
  const joined = by((s) => s.stage === "enrolled" || s.stage === "finished");
  const no = by((s) => s.stage === "no" || s.stage === "stopped");
  const quiet = by((s) => s.stage === "quiet");
  const reasons: Record<Reason, number> = { fee: 0, timing: 0, elsewhere: 0, other: 0 };
  for (const s of no) reasons[s.reason ?? "other"]++;
  return {
    asked: desk.students.length,
    joined: joined.length,
    back: joined.filter((s) => s.cameBack).length,
    deciding: by((s) => s.stage === "asking" || s.stage === "joining").length,
    gone: no.length,
    quiet: quiet.length,
    reasons,
    call: by((s) => s.needs.some((n) => /call|answer|decide|reply|say yes|pick/i.test(n.what))).map(nameOf),
    paid: desk.students.reduce((sum, s) => sum + s.payments.reduce((a, p) => a + (p.paid ? p.amount : 0), 0), 0),
    late: by((s) => s.stage !== "joining" && Boolean(unpaid(s)) && (unpaid(s)?.due ?? Infinity) < desk.now).map((s) => ({ name: nameOf(s), amount: unpaid(s)?.amount ?? 0 })),
    came: by((s) => s.came === "yes").length,
    missed: by((s) => s.came === "no").length,
    classes: joined.length,
  };
}

/** What happens next to this student, in words. */
export function nextStep(desk: Desk, s: Student): string {
  if (s.stage === "stopped") return "Nothing. They asked for no more messages.";
  if (s.handed) return "The system stays quiet until you hand them back.";
  const j = s.jobs[0];
  if (!j) return s.stage === "quiet" ? "Asked twice, so it has stopped." : s.stage === "no" ? "Nothing. They said no." : "Nothing planned.";
  return `${JOB_LABELS[j.kind]}, ${shortDate(j.at)}`;
}

type Step = string | "pay";
type After = "class" | "fee" | "finish" | number;

/** Eleven made-up students, put through the same rules as everyone else, so the lists and totals are never typed in by hand. */
export function startDesk(now: number, institute: Institute): Desk {
  const [a, b = a, c = a] = institute.courses.map((x) => x.name);
  const people: [name: string, daysAgo: number, steps: Step[], later?: [after: After, steps: Step[]][]][] = [
    ["Omar", 82, [`How much is ${b}?`, "Weekday evenings", "Yes please", "omar@example.com", "pay"], [["class", ["Yes, see you there"]], ["fee", ["pay"]], ["finish", ["It was great, thank you"]]]],
    ["Meera", 48, [`Fee for ${a}?`, "Saturday", "Yes", "meera@example.com", "pay"], [["class", ["Yes, I’ll be there"]]]],
    ["Grace", 16, [`What’s the price of ${c}?`]],
    ["Ana", 12, [`How much is ${a}?`, "Weekend please", "I’ll think about it"], [[4, ["Yes, I’d like to join", "ana@example.com", "pay"]]]],
    ["Daniel", 11, [`When does ${b} start?`, "Not interested, I joined another institute"]],
    ["Lin", 18, [`Price of ${c} please`, "Evening", "Yes", "lin@example.com", "pay"], [["class", ["Sorry, I can’t come, I’m travelling"]]]],
    ["Fatima", 8, [`How much is ${c}?`, "Too expensive for me", "No, thank you"]],
    ["Hassan", 5, [`What’s the fee for ${b}?`, "I’ll think about it"]],
    ["Yusuf", 2, [`Is there an evening class for ${a}?`]],
    ["Joseph", 0, ["Which course is best for me?", "For work"]],
    ["Nadia", 0, ["Hi, can someone call me please?"]],
  ];
  const students = people.map(([name, ago, steps, later = []], n) => {
    const id = name.toLowerCase();
    const since = ago ? atTime(now, -ago, 10 + (n % 5), (n * 17) % 60) : now - (n === 9 ? 95 : 40) * 60_000;
    let desk: Desk = { now: since, institute, students: [newStudent(id, since, name)] };
    const me = () => desk.students[0];
    const act = (list: Step[]) => list.forEach((step, i) => {
      if (i) desk = { ...desk, now: desk.now + 90_000 };
      desk = step === "pay" ? pay(desk, id) : receive(desk, id, step, understand(step, institute, me()));
    });
    act(steps);
    for (const [after, more] of later) {
      const weeks = institute.courses.find((x) => x.id === me().course)?.weeks ?? 6;
      const start = me().start ?? 0;
      const at = typeof after === "number" ? atTime(since, after, 11) : after === "class" ? atTime(start, -1, 19) : after === "fee" ? atTime(start, 11, 12) : atTime(start, (weeks - 1) * 7, 21);
      if (at > now) break;
      desk = moveTo(desk, at);
      act(more);
    }
    return moveTo(desk, now).students[0];
  });
  return { now, institute, students };
}
