/** All words, contact details and sample data for the NearSited Labs site. */
export const CONTACT = {
  whatsapp: "971527966126",
  /** Switch to an @nearsited.io address once that mailbox exists. */
  email: "nearsitedlabs@gmail.com",
} as const;

export const WHATSAPP_URL = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(
  "Hi, I saw nearsited.io. We run a training institute and want help following up enquiries.",
)}`;

/** The night runs from 6pm to 9am. Times are minutes after 6pm. */
export const NIGHT_LENGTH = 900;

export type NightMessage = {
  at: number;
  name: string;
  text: string;
  /** What the front desk finds next to it in the morning. */
  result: string;
  /** Needs a person before anything else. */
  first?: boolean;
};

export const NIGHT: NightMessage[] = [
  { at: 25, name: "Arjun", text: "Fee for the IELTS course?", result: "Fee sent. Call him today." },
  { at: 100, name: "Fatima", text: "When is the next batch?", result: "Wants the weekend batch." },
  { at: 165, name: "Joseph", text: "Which course is right for me?", result: "Needs advice. Call him first.", first: true },
  { at: 240, name: "Meera", text: "Can I pay in two parts?", result: "Payment plan sent." },
  { at: 330, name: "Hassan", text: "Is the class online?", result: "Answered. Wants a trial." },
  { at: 420, name: "Lin", text: "I missed today’s class", result: "Recording link sent." },
  { at: 765, name: "Nadia", text: "Can a person call me?", result: "Wants a call, not a chat.", first: true },
  { at: 850, name: "Ravi", text: "Where are you located?", result: "Map sent. Nothing to do." },
];

/** Hero: one Monday's list at an institute. `person` marks the jobs that stay with the team. */
export const MONDAY: { text: string; person?: boolean }[] = [
  { text: "Send Arjun the IELTS fee" },
  { text: "Tell Fatima the new dates" },
  { text: "Ask Hassan if he’s joining" },
  { text: "Help Joseph choose", person: true },
  { text: "Remind Meera: fee due" },
  { text: "Send Arjun the fee again" },
  { text: "Send Lin the recording" },
  { text: "Call Nadia, she’s upset", person: true },
  { text: "Remind Saturday’s batch" },
  { text: "Count this week’s sign-ups" },
];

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
    next: [["If he goes quiet", "One polite message in 3 days"], ["Before the next batch", "New start date"]],
  },
  {
    name: "Enrolment",
    ask: "I want to join the weekend batch",
    whiteTitle: "The student gets the next step",
    reply: "Great! The weekend batch starts on 16 January. Please send your full name and email, and I’ll hold a seat.",
    team: [["Name", "Fatima"], ["Course", "Accounting"], ["Batch", "Weekend"], ["To do", "Confirm the seat"]],
    next: [["After she pays", "Joining details"], ["The day before", "Class reminder"]],
  },
  {
    name: "Fees",
    ask: "Second payment, due 1 January",
    whiteTitle: "The student gets a nudge",
    reply: "Hi Meera, your second payment of AED 700 is due on 1 January. Would you like the payment link?",
    team: [["Name", "Meera"], ["Owes", "AED 700"], ["Due", "1 January"], ["To do", "Nothing yet"]],
    next: [["3 days late", "A second reminder"], ["A week late", "Handed to your team"]],
  },
  {
    name: "Gone quiet",
    ask: "I’ll think about it",
    whiteTitle: "The student isn’t forgotten",
    reply: "Hi Hassan, you asked about the evening course last week. Would a free trial class help you decide?",
    team: [["Name", "Hassan"], ["Course", "Digital marketing"], ["Last spoke", "7 days ago"], ["To do", "Call if he says yes"]],
    next: [["In 10 days", "One last message"], ["If he says no", "It stops"]],
  },
  {
    name: "Class reminders",
    ask: "Saturday batch, 10am",
    whiteTitle: "The student turns up",
    reply: "Reminder: your class is tomorrow at 10am in Room 3. Can’t make it? Reply here and we’ll send the recording.",
    team: [["Batch", "Saturday"], ["Reminded", "14 students"], ["Can’t come", "Lin"], ["To do", "Nothing"]],
    next: [["After class", "Recording for Lin"], ["Course ends", "Certificate and next course"]],
  },
  {
    name: "Reports",
    ask: "How did this week go?",
    whiteTitle: "You get the numbers",
    reply: "This week: 46 enquiries, 11 trial classes booked and 6 students joined. 9 people are still deciding.",
    team: [["Enquiries", "From WhatsApp"], ["Trials", "From your calendar"], ["Joined", "From your sheet"], ["To do", "Just read it"]],
    next: [["Every morning", "Who to call today"], ["Every Sunday", "The week on one page"]],
  },
];

export const DUTIES: { moment: string; system: string; team: string }[] = [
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
  { title: "Show us one enquiry", text: "On a short call, you show us what happens from the first message to a paid seat. We tell you honestly if automating it isn’t worth it." },
  { title: "Try to break it", text: "We build it with your courses, fees and way of speaking. Your counsellors test it before it talks to a real student." },
  { title: "Switch it on in stages", text: "Enquiries usually go first. We add fees and class reminders once that works well." },
];

export const QUESTIONS = [
  { q: "Will this replace my counsellors?", a: "No. Students still want a person’s advice before they pay. This takes the repeated typing, chasing and reminding off your counsellors’ hands." },
  { q: "We already have a CRM. Do we have to change it?", a: "Usually not. We try to work with the WhatsApp, email, spreadsheets and CRM you have. Some tools don’t allow it, so we check yours before you pay anything." },
  { q: "What if it gets something wrong?", a: "It doesn’t guess fees, offer discounts or promise exam results. When it isn’t sure, it stops and passes the student to your team with everything it knows." },
  { q: "Will students know it’s automated?", a: "Yes. It says so, and anyone can ask for a person at any time." },
  { q: "Do we need a new WhatsApp number?", a: "Usually not. We check your current WhatsApp setup first and tell you if anything has to change." },
  { q: "Which languages can it use?", a: "English first, then the languages your students write in. A native speaker checks the messages before they go live." },
];
