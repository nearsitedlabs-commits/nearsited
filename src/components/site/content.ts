/** All words, contact details and sample data for the NearSited Labs site. */
export const CONTACT = {
  whatsapp: "971527966126",
  /** Switch to an @nearsited.io address once that mailbox exists. */
  email: "nearsitedlabs@gmail.com",
} as const;

export const WHATSAPP_URL = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(
  "Hi, I saw nearsited.io. There is a job my team keeps repeating. Can you take a look?",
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

const CLINIC_NIGHT: NightMessage[] = [
  { at: 40, name: "Omar", text: "Any slot tomorrow morning?", result: "Wants 10am. Confirm it." },
  { at: 115, name: "Priya", text: "How much is whitening?", result: "Price sent. Wants Saturday." },
  { at: 150, name: "Layla", text: "Can I move my Thursday visit?", result: "Asked for Monday instead." },
  { at: 222, name: "Rahul", text: "Can I pay for braces monthly?", result: "Plan sent. Follow up Friday." },
  { at: 342, name: "Sara", text: "My tooth really hurts", result: "In pain. Call her first.", first: true },
  { at: 435, name: "Daniel", text: "Open on Saturdays?", result: "Hours sent. Wants a cleaning." },
  { at: 770, name: "Mariam", text: "Can someone call me?", result: "Wants a call, not a chat.", first: true },
  { at: 860, name: "Yusuf", text: "Is parking free?", result: "Answered. Nothing to do." },
];

const INSTITUTE_NIGHT: NightMessage[] = [
  { at: 25, name: "Arjun", text: "Fee for the IELTS course?", result: "Fee sent. Call him today." },
  { at: 100, name: "Fatima", text: "When is the next batch?", result: "Wants the weekend batch." },
  { at: 165, name: "Joseph", text: "Which course is right for me?", result: "Needs advice. Call him first.", first: true },
  { at: 240, name: "Meera", text: "Can I pay in two parts?", result: "Payment plan sent." },
  { at: 330, name: "Hassan", text: "Is the class online?", result: "Answered. Wants a trial." },
  { at: 420, name: "Lin", text: "I missed today’s class", result: "Recording link sent." },
  { at: 765, name: "Nadia", text: "Can a person call me?", result: "Wants a call, not a chat.", first: true },
  { at: 850, name: "Ravi", text: "Where are you located?", result: "Map sent. Nothing to do." },
];

/** Hero: mixed office jobs that go under the stamp, one by one. */
export type DeskJob = { kind: string; text: string; outcome: string; needsYou?: boolean };

export const DESK_JOBS: DeskJob[] = [
  { kind: "WhatsApp", text: "How much is whitening?", outcome: "Price sent, Saturday slot offered." },
  { kind: "Supplier invoice", text: "No. 2291, AED 3,150", outcome: "Entered and matched to the order." },
  { kind: "Complaint", text: "It arrived broken", outcome: "Photos collected. Your turn to reply.", needsYou: true },
  { kind: "Unpaid fee", text: "Due 1 January", outcome: "Polite reminder sent." },
  { kind: "Quote request", text: "40 staff uniforms", outcome: "Drafted. Waiting for your OK.", needsYou: true },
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

const QUOTES: Task = {
  name: "Quotes",
  ask: "Price for 40 staff uniforms?",
  whiteTitle: "The buyer gets a quote",
  reply: "Hi! For 40 uniforms with your logo, it’s AED 85 each. The full quote is attached. Shall we send a sample?",
  team: [["From", "Marina Café"], ["Total", "AED 3,400"], ["Prices", "From your list"], ["To do", "Approve it"]],
  next: [["In 2 days", "Did you get the quote?"], ["In a week", "One last follow-up"]],
};
const INVOICES: Task = {
  name: "Invoices",
  ask: "Invoice 2291 for November",
  whiteTitle: "The supplier gets an answer",
  reply: "Thanks, we have invoice 2291. It matches the order, and payment is due on 15 January.",
  team: [["Supplier", "Al Noor Foods"], ["Amount", "AED 3,150"], ["Order", "Matches"], ["To do", "Approve payment"]],
  next: [["12 January", "Payment reminder to you"], ["Month end", "Listed for your accountant"]],
};
const HIRING: Task = {
  name: "Hiring",
  ask: "Applying for the receptionist job",
  whiteTitle: "The applicant hears back",
  reply: "Thanks for applying, Grace. Are you in Dubai now, and when could you start?",
  team: [["Name", "Grace"], ["Experience", "4 years"], ["Can start", "In 2 weeks"], ["To do", "Decide yourself"]],
  next: [["Once you pick", "Interview time and map"], ["After you hire", "A kind no to the others"]],
};
const REPORTS: Task = {
  name: "Reports",
  ask: "How did Tuesday go?",
  whiteTitle: "You get the numbers",
  reply: "Tuesday: AED 8,240 from 31 sales. 4 enquiries are still open, and 2 invoices are due this week.",
  team: [["Sales", "From your till"], ["Enquiries", "From WhatsApp"], ["Invoices", "From accounts"], ["To do", "Just read it"]],
  next: [["Every morning", "Yesterday’s numbers"], ["Every Sunday", "The week on one page"]],
};

const CLINIC_TASKS: Task[] = [
  {
    name: "Enquiries",
    ask: "How much is whitening?",
    whiteTitle: "The patient gets a reply",
    reply: "Hi! Whitening is AED 600 and takes about an hour. Would a weekday or Saturday suit you better?",
    team: [["Name", "Priya"], ["Wants", "Whitening"], ["When", "Saturday"], ["To do", "Confirm a time"]],
    next: [["If she goes quiet", "One polite message in 3 days"], ["In 6 months", "Check-up reminder"]],
  },
  {
    name: "Bookings",
    ask: "Can I move my appointment?",
    whiteTitle: "The patient gets options",
    reply: "Of course. You’re booked for Thursday at 4pm. Which day would work better?",
    team: [["Name", "Layla"], ["Booked", "Thursday, 4pm"], ["Wants", "Monday"], ["To do", "Move the booking"]],
    next: [["Once it’s moved", "New time sent to her"], ["The day before", "Reminder with your address"]],
  },
  {
    name: "Urgent messages",
    ask: "My tooth really hurts",
    whiteTitle: "The patient is not left waiting",
    reply: "I’m sorry you’re in pain. I’ve told the clinic it’s urgent. If it’s an emergency, please go to a hospital now.",
    team: [["Name", "Sara"], ["Problem", "Tooth pain"], ["Priority", "Urgent"], ["To do", "Call her first"]],
    next: [["Right now", "Alert to the person on duty"], ["After that", "Nothing. Your team takes over"]],
  },
  HIRING,
  REPORTS,
];

const INSTITUTE_TASKS: Task[] = [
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
  HIRING,
  REPORTS,
];

export const HOME_TASKS: Task[] = [CLINIC_TASKS[0], CLINIC_TASKS[1], QUOTES, INVOICES, HIRING, REPORTS];

export type Niche = {
  slug: string;
  name: string;
  door: string;
  title: [string, string];
  intro: string;
  deskLabel: string;
  sample: string;
  messages: NightMessage[];
  tasks: Task[];
  meta: { title: string; description: string };
};

export const CLINICS: Niche = {
  slug: "clinics",
  name: "Clinics",
  door: "Enquiries, bookings, reminders and check-up recalls. Pain always goes to a person.",
  title: ["Your front desk goes home at six.", "Your patients keep messaging."],
  intro: "We automate the messages, reminders and follow-ups around your clinic. Your front desk stays, with less to type.",
  deskLabel: "One night at a clinic’s front desk",
  sample: "A made-up night at a made-up clinic.",
  messages: CLINIC_NIGHT,
  tasks: CLINIC_TASKS,
  meta: {
    title: "Automation for clinics in Dubai | NearSited Labs",
    description: "Enquiries, bookings, reminders and check-up recalls set up for clinics in Dubai. Works alongside your front desk. Urgent messages go to a person.",
  },
};

export const INSTITUTES: Niche = {
  slug: "training-institutes",
  name: "Training institutes",
  door: "Course questions, enrolment, fee reminders and class updates. Counsellors do the counselling.",
  title: ["Your counsellors go home at six.", "Your students keep asking."],
  intro: "We automate the course questions, fee reminders and follow-ups around your institute. Your counsellors get people who are ready to talk.",
  deskLabel: "One night at a training institute’s front desk",
  sample: "A made-up night at a made-up institute.",
  messages: INSTITUTE_NIGHT,
  tasks: INSTITUTE_TASKS,
  meta: {
    title: "Automation for training institutes in Dubai | NearSited Labs",
    description: "Course enquiries, enrolment, fee reminders and class updates set up for training institutes in Dubai. Counsellors get people who are ready to talk.",
  },
};

export const DUTIES: { moment: string; system: string; team: string }[] = [
  { moment: "The same question again", system: "Answers it, using your real prices and hours", team: "Nothing to do" },
  { moment: "Something to copy or enter", system: "Fills it in and checks it matches", team: "Approves it" },
  { moment: "Someone to chase", system: "Follows up politely, then stops", team: "Calls the ones worth calling" },
  { moment: "Money, a price change or a hire", system: "Prepares it and waits", team: "Decides" },
  { moment: "A complaint, or “a person, please”", system: "Alerts you and steps back", team: "Takes over" },
];

export const TEAM = [
  {
    name: "Maya",
    role: "AI assistant",
    text: "Writes our emails and follow-ups. She’s software, not a person, and she’s an example of what we build.",
    note: "Got an email from us? I probably wrote it, and Adin checked it first.",
  },
  { name: "Adin", role: "Manager", text: "Takes the calls, visits your business and builds your system." },
];

export const BUILT = [
  { name: "Rental Desk", text: "Answers car rental enquiries on WhatsApp. It works out the price from the firm’s own rate card, then hands the booking to staff." },
  { name: "NearSited", text: "Finds local businesses, checks how well their websites work and drafts a pitch for each one." },
];

export const STEPS = [
  { title: "Show us the job", text: "On a short call, you show us the work your team repeats. We tell you honestly if it isn’t worth automating." },
  { title: "Try to break it", text: "We build it with your services, prices and way of speaking. Your team tests it before it touches a real customer." },
  { title: "Switch it on in stages", text: "One job goes live first. We add the next one once it works well." },
];

export const QUESTIONS = [
  { q: "Will this replace my staff?", a: "No. You still need people to welcome customers, make decisions and handle problems. This takes the repeated typing, copying and chasing off their hands." },
  { q: "Do we have to change our software?", a: "Usually not. We try to work with the WhatsApp, email, spreadsheets and booking tools you have. Some tools don’t allow it, so we check yours before you pay anything." },
  { q: "What if it gets something wrong?", a: "It doesn’t guess prices, give medical advice or send payments. When it isn’t sure, it stops and passes the job to your team with everything it knows." },
  { q: "Do we need a new WhatsApp number?", a: "Usually not. We check your current WhatsApp setup first and tell you if anything has to change." },
  { q: "Which languages can it use?", a: "English first, then the languages your customers write in. A native speaker checks the messages before they go live." },
  { q: "My business isn’t a clinic or an institute. Can you help?", a: "Probably. If someone on your team does the same thing every day on a phone or computer, show us. If we can’t do it well, we’ll say so." },
];
