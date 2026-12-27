import { inRegion, type Region } from "./region";

/** /example: one made-up student, from first message to next course. Each stage has one message and two or three answers to tap. */
export type Reply = { tap: string; say: string; team: [label: string, value: string][]; next: string; monday?: string };
export type Stage = { part: string; when: string; open?: string; say: string; replies: Reply[] };

/** Letters, numbers and simple punctuation only, because these come from the link. */
const tidy = (value: string | undefined, fallback: string, max: number) =>
  (value ?? "").normalize("NFC").replace(/[^\p{L}\p{N} &'’.,()+-]/gu, "").replace(/\s+/g, " ").trim().slice(0, max) || fallback;

export function readLink(params: Record<string, string | string[] | undefined>) {
  const one = (key: string) => (typeof params[key] === "string" ? (params[key] as string) : undefined);
  return { name: tidy(one("for"), "your institute", 48), course: tidy(one("course"), "English", 32), named: Boolean(one("for")) };
}

export function stages(name: string, course: string, region: Region = "ae"): Stage[] {
  const title = course[0].toUpperCase() + course.slice(1);
  const money = (text: string) => inRegion(text, region);
  return [
    {
      part: "Enquiries",
      when: "Monday, 9:40pm",
      open: `Hi, how much is your ${course} course?`,
      say: money(`Hi Priya! I’m the AI assistant at ${name}. It’s AED 1,400 for 6 weeks, and you can pay in two parts. Which suits you better, Saturday mornings or weekday evenings?`),
      replies: [
        { tap: "Saturday mornings", say: "Good choice. The next one starts in two weeks. Would you like me to send the course details?", team: [["Name", "Priya"], ["Course", title], ["Class", "Saturday mornings"]], next: "If she goes quiet, she’s asked again in 3 days" },
        { tap: "Weekday evenings", say: "Good choice. The next one starts in two weeks. Would you like me to send the course details?", team: [["Name", "Priya"], ["Course", title], ["Class", "Weekday evenings"]], next: "If she goes quiet, she’s asked again in 3 days" },
        { tap: "Can I talk to a person?", say: "Of course. Someone will call you tomorrow morning, and they’ll have this chat in front of them.", team: [["Name", "Priya"], ["Course", title], ["To do", "Call her tomorrow morning"]], next: "If nobody has called by noon, your team is reminded" },
      ],
    },
    {
      part: "Follow-ups",
      when: "Three days later",
      say: `Hi Priya, are you still thinking about the ${course} course? I’m happy to answer any questions.`,
      replies: [
        { tap: "Yes, I’d like to join", say: "Great! I’ll send you the form now.", team: [["Status", "Ready to join"], ["To do", "Nothing"]], next: "The enrolment form is sent" },
        { tap: "I’m still not sure", say: "No problem. A lot of people like to see a class first. Would you like to sit in on one, free?", team: [["Status", "Wants a trial class"], ["To do", "Meet her on Saturday"]], next: "A reminder the day before the trial" },
      ],
    },
    {
      part: "Enrolment",
      when: "The next week",
      say: money("To hold your seat, I need your full name, your email and the first payment of AED 700. Here’s the form and the payment link."),
      replies: [
        { tap: "Done, I’ve paid", say: "Thank you, Priya. Your seat is held and your receipt is in your email. See you in class!", team: [["Form", "Complete"], ["Paid", money("AED 700 of 1,400")], ["Seat", "Held"]], next: "Joining details, a map and what to bring" },
        { tap: "Can I get a discount?", say: "I can’t change the fee myself, so I’ve asked the manager. Someone will tell you today.", team: [["Form", "Complete"], ["To do", "Decide on a discount"]], next: "Your answer goes to her as soon as you give it" },
      ],
    },
    {
      part: "Classes",
      when: "The day before class",
      say: "Hi Priya, your class is tomorrow at 10am in Room 3. Can you make it?",
      replies: [
        { tap: "Yes, see you there", say: "Great. Here’s the map, and parking is behind the building.", team: [["Tomorrow", "13 coming"], ["Not coming", "Lin"]], next: "The trainer ticks who came, and the list updates" },
        { tap: "I can’t come", say: "Thanks for telling me. I’ve told your trainer, and I’ll send you the notes after class.", team: [["Tomorrow", "12 coming"], ["Not coming", "Priya, Lin"]], next: "The trainer’s notes go to both of them" },
      ],
    },
    {
      part: "Fees",
      when: "Week 3",
      say: money("Hi Priya, your second payment of AED 700 is due on Friday. Here’s the link."),
      replies: [
        { tap: "Paid", say: "Thank you! Your receipt is in your email.", team: [["Paid", money("AED 1,400 of 1,400")], ["To do", "Nothing"]], next: "Her name comes off the fees list", monday: "Priya: paid in full" },
        { tap: "Can I pay next week?", say: "I’ve asked the team, because I can’t move the date myself. Someone will tell you today.", team: [["Paid", money("AED 700 of 1,400")], ["To do", "Say yes or no to next week"]], next: "A reminder on the new date, if you agree", monday: "Priya: wants to pay next week" },
      ],
    },
    {
      part: "After the course",
      when: "The last day",
      say: "Well done, Priya! Your certificate is ready to collect. How was the course?",
      replies: [
        { tap: "I loved it", say: "I’m so glad. Would you leave us a Google review? Here’s the link. The next level starts in a month, if you’d like a seat.", team: [["Certificate", "Ready to sign"], ["Said", "Loved it"]], next: "The next level, a week before it starts" },
        { tap: "It could be better", say: "Thank you for being honest. I’ve told the manager, and they’ll call you. You can also leave a review here.", team: [["Certificate", "Ready to sign"], ["To do", "Manager calls her"]], next: "Nothing until the manager has called" },
      ],
    },
  ];
}
