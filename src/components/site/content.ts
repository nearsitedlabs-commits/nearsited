/** All words, contact details and sample data for the NearSited Labs site. */
export const CONTACT = {
  whatsapp: "971527966126",
  /** Switch to an @nearsited.io address once that mailbox exists. */
  email: "nearsitedlabs@gmail.com",
} as const;

export const WHATSAPP_URL = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(
  "Hi, I saw nearsited.io. We run a training institute and want to try this with our old enquiries.",
)}`;

/** Hero: people who asked and never joined. `group` is where each one ends up after a polite message. */
export type OldEnquiry = { name: string; asked: string; group: "call" | "later" | "leave"; quote?: string };

export const OLD_ENQUIRIES: OldEnquiry[] = [
  { name: "Arjun", asked: "IELTS, June", group: "later" },
  { name: "Fatima", asked: "Accounting, August", group: "call", quote: "Is there a weekend class now?" },
  { name: "Yusuf", asked: "Excel, May", group: "leave" },
  { name: "Lin", asked: "English, October", group: "later" },
  { name: "Omar", asked: "AutoCAD, July", group: "leave" },
  { name: "Joseph", asked: "IELTS, October", group: "call", quote: "Can I pay in two parts?" },
  { name: "Nadia", asked: "Barista, April", group: "leave" },
  { name: "Sara", asked: "Arabic, August", group: "later" },
  { name: "Tom", asked: "PMP, June", group: "leave" },
  { name: "Meera", asked: "Excel, November", group: "call", quote: "Can someone call me?" },
  { name: "Ravi", asked: "Revit, October", group: "later" },
  { name: "Aisha", asked: "Makeup, May", group: "leave" },
];

/** The timeline: the same student at a busy front desk and with the system. `kind` picks the paper colour. */
export type Moment = { text: string; kind: "student" | "follow" | "team" | "gap" };

export const TWO_WAYS: { when: string; busy: Moment | null; system: Moment }[] = [
  { when: "Thursday, 9:40pm", busy: { text: "“How much is the evening course?”", kind: "student" }, system: { text: "“How much is the evening course?” Fee and dates sent in a minute.", kind: "student" } },
  { when: "Friday", busy: { text: "Gets the fee at 11am. “I’ll think about it.”", kind: "student" }, system: { text: "“I’ll think about it.”", kind: "student" } },
  { when: "Day 3", busy: { text: "Everyone’s busy. Nobody asks again.", kind: "gap" }, system: { text: "“Any questions I can answer?”", kind: "follow" } },
  { when: "Day 7", busy: null, system: { text: "“Would you like to try a class?” He says yes.", kind: "follow" } },
  { when: "Day 8", busy: null, system: { text: "Your counsellor calls him. He’s ready to talk.", kind: "team" } },
  { when: "Day 10", busy: null, system: { text: "He pays. Joining details sent.", kind: "student" } },
  { when: "Day 20", busy: { text: "Nobody knows why he didn’t join.", kind: "gap" }, system: { text: "“See you tomorrow at 6pm. Here’s the map.”", kind: "follow" } },
];

/** The owner's Monday page. The three groups add up to `asked`. */
export const REPORT = {
  asked: 46,
  groups: [
    { key: "joined", count: 8, label: "joined", text: "3 of them first asked last summer." },
    { key: "deciding", count: 23, label: "still deciding", text: "Each one has a next message and a date." },
    { key: "no", count: 15, label: "said no", text: "6 because of the fee, 5 because of the timing, 4 went elsewhere." },
  ],
  call: "Joseph, Meera and Fatima",
  idea: "5 people wanted a weekend class. You don’t have one yet.",
} as const;

/** The job picker. White = what the other person gets, yellow = your team, pink = later. */
export type Task = {
  name: string;
  ask: string;
  whiteTitle: string;
  reply: string;
  team: [label: string, value: string][];
  next: [when: string, what: string][];
};

export const TASKS: Task[] = [
  {
    name: "Old enquiries",
    ask: "“I’ll think about it”, last August",
    whiteTitle: "The student is asked again",
    reply: "Hi Fatima, you asked about our accounting course in August. We’ve added a weekend class. Would that suit you better?",
    team: [["Name", "Fatima"], ["Course", "Accounting"], ["Left because", "Timing"], ["To do", "Call today"]],
    next: [["No answer", "One more message, then it stops"], ["If she says no", "She’s never messaged again"]],
  },
  {
    name: "New enquiries",
    ask: "What’s the fee for the IELTS course?",
    whiteTitle: "The student gets a reply",
    reply: "Hi! The 6-week IELTS course is AED 1,400. Is this for study, work or moving abroad?",
    team: [["Name", "Arjun"], ["Course", "IELTS"], ["Goal", "Study in Canada"], ["To do", "Call today"]],
    next: [["If he goes quiet", "One polite message in 3 days"], ["Before the next class starts", "New start date"]],
  },
  {
    name: "Enrolment",
    ask: "I want to join the weekend class",
    whiteTitle: "The student gets the next step",
    reply: "Great! The next weekend class starts in two weeks. Please send your full name and email, and I’ll hold a seat.",
    team: [["Name", "Sara"], ["Course", "Arabic"], ["Class", "Weekend"], ["To do", "Confirm the seat"]],
    next: [["After she pays", "Joining details"], ["The day before", "Class reminder"]],
  },
  {
    name: "Fees",
    ask: "Second payment, due on the 1st",
    whiteTitle: "The student gets a nudge",
    reply: "Hi Meera, your second payment of AED 700 is due on the 1st. Would you like the payment link?",
    team: [["Name", "Meera"], ["Owes", "AED 700"], ["Due", "The 1st"], ["To do", "Nothing yet"]],
    next: [["3 days late", "A second reminder"], ["A week late", "Handed to your team"]],
  },
  {
    name: "Class reminders",
    ask: "Saturday class, 10am",
    whiteTitle: "The student turns up",
    reply: "Reminder: your class is tomorrow at 10am in Room 3. Can’t make it? Reply here and we’ll send the recording.",
    team: [["Class", "Saturday"], ["Reminded", "14 students"], ["Can’t come", "Lin"], ["To do", "Nothing"]],
    next: [["After class", "Recording for Lin"], ["Course ends", "Certificate and next course"]],
  },
];

export const DUTIES: { moment: string; system: string; team: string }[] = [
  { moment: "A list of people who never joined", system: "Asks each one again, politely", team: "Calls the ones who reply" },
  { moment: "“What’s the fee?” for the tenth time", system: "Answers with your real fees and dates", team: "Nothing to do" },
  { moment: "A student who can’t choose a course", system: "Asks what they need, then books a call", team: "Gives the advice" },
  { moment: "Someone who went quiet", system: "Follows up politely, then stops", team: "Calls the ones worth calling" },
  { moment: "A discount or a refund", system: "Collects the details and waits", team: "Decides" },
  { moment: "A complaint, or “a person, please”", system: "Alerts you and steps back", team: "Takes over" },
];

export const TEAM = [
  {
    name: "Maya",
    role: "AI assistant",
    text: "Writes our emails and follow-ups. She’s software, not a person, and she’s an example of what we build.",
    note: "Got an email from us? I probably wrote it, and Adin checked it first.",
  },
  { name: "Adin", role: "Manager", text: "Takes the calls, visits your institute and builds your system." },
];

export const BUILT = [
  { name: "Rental Desk", text: "Answers car rental enquiries on WhatsApp. It works out the price from the firm’s own rate card, then hands the booking to staff. A course enquiry works the same way." },
  { name: "NearSited", text: "Finds local businesses, checks how well their websites work and drafts a pitch for each one." },
];

export const STEPS = [
  { title: "Start with the old enquiries", text: "You show us the people who asked and never joined. They can be in WhatsApp, a spreadsheet or a notebook. We write the messages with you, and you approve every word." },
  { title: "Count who comes back", text: "Your counsellors call the people who reply. We track replies, calls and sign-ups together, so you can see whether it was worth it." },
  { title: "Switch on the rest", text: "If it works, the same system answers new enquiries, sends fee and class reminders, and gives you one page every Monday." },
];

export const QUESTIONS = [
  { q: "Won’t old enquiries be annoyed?", a: "We only message people who asked you first. They get one polite message and one reminder at most. Anyone who says no is never messaged again." },
  { q: "Is this just a chatbot?", a: "No. The chat is one part. The system also goes back to old enquiries, chases the quiet ones, reminds people about fees and classes, and tells you who joined and who didn’t." },
  { q: "Will this replace my counsellors?", a: "No. Students still want a person’s advice before they pay. This takes the repeated typing, chasing and reminding off your counsellors’ hands." },
  { q: "We already have a CRM. Do we have to change it?", a: "Usually not. We try to work with the WhatsApp, email, spreadsheets and CRM you have. Some tools don’t allow it, so we check yours before you pay anything." },
  { q: "What if it gets something wrong?", a: "It doesn’t guess fees, offer discounts or promise exam results. When it isn’t sure, it stops and passes the student to your team with everything it knows." },
  { q: "Will students know it’s automated?", a: "Yes. It says so, and anyone can ask for a person at any time." },
  { q: "Do we need a new WhatsApp number?", a: "Usually not. We check your current WhatsApp setup first and tell you if anything has to change." },
  { q: "Which languages can it use?", a: "English first, then the languages your students write in. A native speaker checks the messages before they go live." },
];
