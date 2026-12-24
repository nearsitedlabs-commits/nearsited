/** All words, contact details and sample data for the NearSited Labs site. */
export const CONTACT = {
  whatsapp: "971527966126",
  /** Switch to an @nearsited.io address once that mailbox exists. */
  email: "nearsitedlabs@gmail.com",
} as const;

export const WHATSAPP_URL = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(
  "Hi, I saw nearsited.io. We run a training institute and want help with the admin around our students.",
)}`;

/** The parts of the system. An institute can take all of them or only some. */
export const PARTS = [
  { name: "Enquiries", text: "WhatsApp, Instagram, email and missed calls in one list, all answered" },
  { name: "Follow-ups", text: "People who went quiet are asked again, politely, until they say yes or no" },
  { name: "Enrolment", text: "Forms, documents, seat booking and the payment link" },
  { name: "Fees", text: "Instalment reminders, receipts and a list of who owes what" },
  { name: "Classes", text: "Reminders, timetable changes, attendance and recordings" },
  { name: "After the course", text: "Certificates, reviews and the next course" },
  { name: "Monday page", text: "Enquiries, sign-ups, fees and attendance on one page" },
] as const;

/** Hero: one morning's messages at an institute. `part` is the job that handles it; without one, it needs a person. */
export type DeskMessage = { name: string; text: string; part?: string; result: string; later?: boolean };

export const DESK: DeskMessage[] = [
  { name: "Arjun", text: "How much is IELTS?", part: "Enquiries", result: "Fee and dates sent" },
  { name: "Joseph", text: "Which course suits me?", result: "Needs your advice" },
  { name: "Meera", text: "Can I pay the rest?", part: "Fees", result: "Payment link sent" },
  { name: "Hassan", text: "I’ll think about it", part: "Follow-ups", result: "Asks again on day 3", later: true },
  { name: "Sara", text: "I’ve filled in the form", part: "Enrolment", result: "Seat held for her" },
  { name: "Nadia", text: "Please call me", result: "Wants a person" },
  { name: "Lin", text: "I can’t come on Saturday", part: "Classes", result: "Recording sent after", later: true },
  { name: "Omar", text: "Is my certificate ready?", part: "After the course", result: "Yes, ready to collect" },
];

/** The timeline: the same student at an institute doing it by hand and with the system. `kind` picks the paper colour. */
export type Moment = { text: string; kind: "student" | "follow" | "team" };

export const TWO_WAYS: { when: string; hand: string; system: Moment }[] = [
  { when: "First message", hand: "Answered the next morning.", system: { text: "Fee and dates sent in a minute.", kind: "student" } },
  { when: "Day 3", hand: "Nobody remembers to ask again.", system: { text: "“Any questions I can answer?”", kind: "follow" } },
  { when: "Day 8", hand: "Forms, ID and payment, one by one.", system: { text: "Form filled, seat held, payment link sent.", kind: "student" } },
  { when: "Night before class", hand: "Someone messages 14 people.", system: { text: "“See you tomorrow at 6pm. Here’s the map.”", kind: "follow" } },
  { when: "Week 3", hand: "The second payment is forgotten.", system: { text: "“Your second payment is due on Friday.”", kind: "follow" } },
  { when: "Last day", hand: "The certificate comes later.", system: { text: "Certificate ready for you to sign.", kind: "team" } },
  { when: "A month later", hand: "He never hears from you again.", system: { text: "“The next level starts soon. Want a seat?”", kind: "follow" } },
];

/** The owner's Monday page. The three groups add up to `asked`. */
export const REPORT = {
  asked: 46,
  groups: [
    { key: "joined", count: 8, label: "joined", text: "3 of them came back after a follow-up." },
    { key: "deciding", count: 23, label: "still deciding", text: "Each one has a next message and a date." },
    { key: "no", count: 15, label: "said no", text: "6 because of the fee, 5 because of the timing, 4 went elsewhere." },
  ],
  notes: [
    { title: "Call today", lines: ["Joseph and Nadia"] },
    { title: "Fees", lines: ["AED 9,800 came in. 4 people are late."] },
    { title: "Classes", lines: ["Saturday: 12 of 14 came"] },
    { title: "Worth knowing", lines: ["5 people wanted a weekend class"] },
  ],
};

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
    name: "Enquiries",
    ask: "What’s the fee for the IELTS course?",
    whiteTitle: "The student gets a reply",
    reply: "Hi! The 6-week IELTS course is AED 1,400. Is this for study, work or moving abroad?",
    team: [["Name", "Arjun"], ["Course", "IELTS"], ["Goal", "Study in Canada"], ["To do", "Call today"]],
    next: [["If he goes quiet", "One polite message in 3 days"], ["Before the next class starts", "New start date"]],
  },
  {
    name: "Follow-ups",
    ask: "I’ll think about it",
    whiteTitle: "The student isn’t forgotten",
    reply: "Hi Hassan, you asked about the evening course last week. Would a free trial class help you decide?",
    team: [["Name", "Hassan"], ["Course", "Digital marketing"], ["Last spoke", "7 days ago"], ["To do", "Call if he says yes"]],
    next: [["In 10 days", "One last message"], ["If he says no", "It stops"]],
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
    name: "Classes",
    ask: "Saturday class, 10am",
    whiteTitle: "The student turns up",
    reply: "Reminder: your class is tomorrow at 10am in Room 3. Can’t make it? Reply here and we’ll send the recording.",
    team: [["Class", "Saturday"], ["Reminded", "14 students"], ["Can’t come", "Lin"], ["To do", "Nothing"]],
    next: [["After class", "Recording for Lin"], ["If a class moves", "Everyone is told and asked"]],
  },
  {
    name: "After the course",
    ask: "Omar’s last class was today",
    whiteTitle: "The student hears from you again",
    reply: "Well done, Omar! Your certificate is ready to collect. How was the course? You can leave us a review here.",
    team: [["Name", "Omar"], ["Course", "AutoCAD"], ["Certificate", "Ready to sign"], ["To do", "Sign it"]],
    next: [["In a month", "The next level and its dates"], ["If he’s unhappy", "Your manager is told"]],
  },
];

export const DUTIES: { moment: string; system: string; team: string }[] = [
  { moment: "“What’s the fee?” for the tenth time", system: "Answers with your real fees and dates", team: "Nothing to do" },
  { moment: "A student who can’t choose a course", system: "Asks what they need, then books a call", team: "Gives the advice" },
  { moment: "Someone who went quiet", system: "Follows up politely, then stops", team: "Calls the ones worth calling" },
  { moment: "A payment that’s late", system: "Reminds the student twice", team: "Decides what happens next" },
  { moment: "A class that moves to another day", system: "Tells everyone and asks who can come", team: "Picks the new time" },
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
  { title: "Pick what takes the most time", text: "On a short call, you show us how a student goes from first message to certificate. We tell you honestly which parts aren’t worth automating." },
  { title: "Try to break it", text: "We build it with your courses, fees and way of speaking. Your team tests it before it talks to a real student." },
  { title: "Add more when you’re ready", text: "Most institutes should start with two or three parts. Once those work well, we switch on the next one." },
];

export const QUESTIONS = [
  { q: "Do we have to take the whole system?", a: "No. Each part works alone. If you add more later, they share the same student list, so nobody types a name twice." },
  { q: "Is this just a chatbot?", a: "No. The chat is one part. The system also follows up, enrols students, chases fees, reminds people about classes, prepares certificates and tells you how the week went." },
  { q: "Can you follow up our old enquiries too?", a: "Yes, as an extra. With your permission, we can usually go back through the last six months of WhatsApp chats and ask the people who went quiet, once. Your team checks the list first." },
  { q: "Will this replace my counsellors?", a: "No. Students still want a person’s advice before they pay. This takes the repeated typing, chasing and reminding off your counsellors’ hands." },
  { q: "We already have a CRM. Do we have to change it?", a: "Usually not. We try to work with the WhatsApp, email, spreadsheets and CRM you have. Some tools don’t allow it, so we check yours before you pay anything." },
  { q: "What if it gets something wrong?", a: "It doesn’t guess fees, offer discounts or promise exam results. When it isn’t sure, it stops and passes the student to your team with everything it knows." },
  { q: "Will students know it’s automated?", a: "Yes. It says so, and anyone can ask for a person at any time." },
  { q: "Do we need a new WhatsApp number?", a: "Usually not. We check your current WhatsApp setup first and tell you if anything has to change." },
  { q: "Which languages can it use?", a: "English first, then the languages your students write in. A native speaker checks the messages before they go live." },
];
