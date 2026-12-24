/** The old enquiries on /example. All made up. `group` decides where each one lands on the Monday page. */
export const OLD_LIST = [
  { name: "Priya", asked: "September", why: "Wanted to think about it", reply: "“Yes, still interested!”", next: "Answered in the chat below", group: "call" },
  { name: "Omar", asked: "June", why: "The fee was too high", reply: "“Can I pay in two parts?”", next: "On your call list", group: "call" },
  { name: "Grace", asked: "August", why: "Wanted weekends", reply: "“Ask me again in March”", next: "Saved for March", group: "later" },
  { name: "Dev", asked: "July", why: "Stopped replying", reply: "No answer yet", next: "One reminder, then it stops", group: "later" },
  { name: "Hana", asked: "May", why: "Chose another place", reply: "“No thanks”", next: "Never messaged again", group: "no" },
  { name: "Sam", asked: "October", why: "Was travelling", reply: "“Is there an evening class?”", next: "On your call list", group: "call" },
] as const;

export const askAgain = (name: string, course: string) =>
  `Hi Priya, I’m the AI assistant at ${name}. You asked about our ${course} course in September. A new class starts soon. Are you still interested? If not, just say so and I won’t ask again.`;

/** The scripted enquiry on /example. Each step is what the assistant says, what gets written down and what the student can tap next. */
export type Copy = { goal?: string; time?: string; todo?: string; next?: [string, string][] };
export type Step = { say: string; copy?: Copy; tap: { text: string; to: string }[] };

const PERSON = { text: "Can I talk to a person?", to: "person" };

/** Letters, numbers and simple punctuation only, because these come from the link. */
const tidy = (value: string | undefined, fallback: string, max: number) =>
  (value ?? "").normalize("NFC").replace(/[^\p{L}\p{N} &'’.,()+-]/gu, "").replace(/\s+/g, " ").trim().slice(0, max) || fallback;

export function readLink(params: Record<string, string | string[] | undefined>) {
  const one = (key: string) => (typeof params[key] === "string" ? (params[key] as string) : undefined);
  return { name: tidy(one("for"), "your institute", 48), course: tidy(one("course"), "English", 32), named: Boolean(one("for")) };
}

export function script(course: string): Record<string, Step> {
  const goalNote = (goal: string): Copy => ({ goal });
  return {
    start: {
      say: "Great! I can help with fees, dates and booking a class. What would you like to know?",
      tap: [{ text: "How much is it?", to: "fee" }, { text: "When does it start?", to: "dates" }, { text: "Is it right for me?", to: "advice" }, PERSON],
    },
    fee: {
      say: `The ${course} course is AED 1,400 for 6 weeks. You can pay in two parts. Is it for work, for study or just for you?`,
      tap: [{ text: "For work", to: "work" }, { text: "For study", to: "study" }, { text: "Just for me", to: "me" }, PERSON],
    },
    dates: {
      say: "There are two classes, Saturday mornings and Monday evenings. Both start in two weeks. Which suits you better?",
      tap: [{ text: "Saturday mornings", to: "saturday" }, { text: "Monday evenings", to: "monday" }, { text: "How much is it?", to: "fee" }, PERSON],
    },
    work: { say: "Good to know, I’ve noted that. Which class time suits you better?", copy: goalNote("For work"), tap: times() },
    study: { say: "Good to know, I’ve noted that. Which class time suits you better?", copy: goalNote("For study"), tap: times() },
    me: { say: "Lovely. Which class time suits you better?", copy: goalNote("For herself"), tap: times() },
    saturday: { say: "Saturday mornings start in two weeks, at AED 1,400. Shall I hold a seat for you until tomorrow evening?", copy: { time: "Saturday mornings" }, tap: hold() },
    monday: { say: "Monday evenings start in two weeks, at AED 1,400. Shall I hold a seat for you until tomorrow evening?", copy: { time: "Monday evenings" }, tap: hold() },
    held: {
      say: "Done! A counsellor will call you tomorrow to confirm it. I’ll also remind you the day before class.",
      copy: { todo: "Call her tomorrow, confirm the seat", next: [["The day before class", "“See you tomorrow! Here’s the map.”"], ["If she hasn’t paid", "One polite reminder"]] },
      tap: [],
    },
    quiet: {
      say: "Of course, take your time. I’ll check in once in 3 days. If you’d rather I didn’t, just say so.",
      copy: { todo: "Nothing yet", next: [["In 3 days", "“Any questions I can answer?”"], ["In 10 days", "One last message, then it stops"]] },
      tap: [],
    },
    advice: {
      say: "A person can answer that better than I can. I’ve asked a counsellor to call you. When suits you?",
      copy: { goal: "Wants advice" },
      tap: [{ text: "Today", to: "callToday" }, { text: "Tomorrow morning", to: "callTomorrow" }],
    },
    person: {
      say: "Of course. I’ve told the team. When should they call you?",
      copy: { goal: "Wants a person" },
      tap: [{ text: "Today", to: "callToday" }, { text: "Tomorrow morning", to: "callTomorrow" }],
    },
    callToday: called("today", "Call her today"),
    callTomorrow: called("tomorrow morning", "Call her tomorrow morning"),
  };
}

function times() {
  return [{ text: "Saturday mornings", to: "saturday" }, { text: "Monday evenings", to: "monday" }, PERSON];
}
function hold() {
  return [{ text: "Yes please", to: "held" }, { text: "I’ll think about it", to: "quiet" }, PERSON];
}
function called(when: string, todo: string): Step {
  return {
    say: `Thanks, Priya. Someone will call you ${when}. They’ll have this chat, so you won’t need to repeat yourself.`,
    copy: { todo, next: [["If nobody has called", "Reminder to your team"], ["After the call", "Follows up only if you ask it to"]] },
    tap: [],
  };
}
