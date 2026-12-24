/** All words, contact details and sample data for the NearSited Labs site. */
export const CONTACT = {
  whatsapp: "971527966126",
  /** Switch to an @nearsited.io address once that mailbox exists. */
  email: "nearsitedlabs@gmail.com",
} as const;

export const WHATSAPP_URL = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(
  "Hi Adin, I saw nearsited.io. Can you show me how this would work for my business?",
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
  { at: 40, name: "Omar", text: "Any slot tomorrow morning?", result: "Wants 10am. Confirm it." },
  { at: 115, name: "Priya", text: "How much is whitening?", result: "Price sent. Wants Saturday." },
  { at: 150, name: "Layla", text: "Can I move my Thursday visit?", result: "Asked for Monday instead." },
  { at: 222, name: "Rahul", text: "Can I pay for braces monthly?", result: "Plan sent. Follow up Friday." },
  { at: 342, name: "Sara", text: "My tooth really hurts", result: "In pain. Call her first.", first: true },
  { at: 435, name: "Daniel", text: "Open on Saturdays?", result: "Hours sent. Wants a cleaning." },
  { at: 770, name: "Mariam", text: "Can someone call me?", result: "Wants a call, not a chat.", first: true },
  { at: 860, name: "Yusuf", text: "Is parking free?", result: "Answered. Nothing to do." },
];

export type Business = "clinic" | "institute";

export type Copies = {
  ask: string;
  reply: string;
  team: [label: string, value: string][];
  next: [when: string, what: string][];
};

export const BUSINESS_LABEL: Record<Business, string> = {
  clinic: "Clinic",
  institute: "Training institute",
};

export const COPIES: Record<Business, Copies[]> = {
  clinic: [
    {
      ask: "How much is whitening?",
      reply: "Hi! Whitening is AED 600 and takes about an hour. Would a weekday or Saturday suit you better?",
      team: [["Name", "Priya"], ["Wants", "Whitening"], ["When", "Saturday"], ["To do", "Confirm a time"]],
      next: [["The day before", "Reminder with your address"], ["If she goes quiet", "One polite message in 3 days"], ["In 6 months", "Check-up reminder"]],
    },
    {
      ask: "Can I move my appointment?",
      reply: "Of course. You're booked for Thursday at 4pm. Which day would work better?",
      team: [["Name", "Layla"], ["Booked", "Thursday, 4pm"], ["Wants", "Monday"], ["To do", "Move the booking"]],
      next: [["Once it's moved", "New time sent to her"], ["The day before", "Reminder with your address"]],
    },
    {
      ask: "My tooth really hurts",
      reply: "I'm sorry you're in pain. I've told the clinic it's urgent, and they'll call you first. If it's an emergency, please go to a hospital now.",
      team: [["Name", "Sara"], ["Problem", "Tooth pain"], ["Priority", "Urgent"], ["To do", "Call her first"]],
      next: [["Right now", "Alert to the person on duty"], ["After that", "Nothing. Your team takes over"]],
    },
    {
      ask: "Can someone call me?",
      reply: "Yes. Someone from the front desk will call you after we open at 9am. Is this the best number?",
      team: [["Name", "Mariam"], ["Wants", "A phone call"], ["When", "After 9am"], ["To do", "Call back"]],
      next: [["At 9am", "Call reminder to your front desk"], ["After that", "Nothing. Your team takes over"]],
    },
  ],
  institute: [
    {
      ask: "What's the fee for the IELTS course?",
      reply: "Hi! The 6-week IELTS course is AED 1,400. Is this for study, work or moving abroad?",
      team: [["Name", "Arjun"], ["Course", "IELTS"], ["Goal", "Study in Canada"], ["To do", "Call today"]],
      next: [["Tomorrow", "Course outline"], ["If he goes quiet", "One polite message in 3 days"], ["Before the next batch", "New start date"]],
    },
    {
      ask: "When does the next batch start?",
      reply: "The next evening batch starts on 11 January and the weekend one on 16 January. Which suits you?",
      team: [["Name", "Fatima"], ["Course", "Accounting"], ["Batch", "Weekend"], ["To do", "Hold a seat"]],
      next: [["After she enrolls", "Payment and joining details"], ["The day before", "Class reminder"]],
    },
    {
      ask: "Not sure which course to take",
      reply: "Happy to help. What do you do now, and what would you like to be doing a year from now?",
      team: [["Name", "Joseph"], ["Works in", "Retail"], ["Goal", "An office job"], ["To do", "Advise him"]],
      next: [["After the call", "The course you recommended"], ["If he goes quiet", "One polite message in a week"]],
    },
    {
      ask: "Can I talk to a person?",
      reply: "Of course. A counselor will call you after 10am. Is this the best number?",
      team: [["Name", "Nadia"], ["Wants", "A counselor"], ["When", "After 10am"], ["To do", "Call back"]],
      next: [["At 10am", "Call reminder to the counselor"], ["After that", "Nothing. Your team takes over"]],
    },
  ],
};

export const DUTIES: { moment: string; system: string; team: string }[] = [
  { moment: "A first message", system: "Replies at any hour, using your real prices and hours", team: "Nothing to do" },
  { moment: "Someone wants to book or enroll", system: "Takes the name, what they want and when", team: "Confirms it" },
  { moment: "The day before", system: "Sends the reminder", team: "Sees who can't make it" },
  { moment: "Someone goes quiet", system: "Follows up politely, then stops", team: "Calls the ones worth calling" },
  { moment: "Pain, a complaint, or “a person, please”", system: "Alerts you and steps back", team: "Takes over" },
];

export const STEPS = [
  { title: "Show us your messages", text: "On a short call, we look at what people ask, what gets missed and what your team types again and again." },
  { title: "Try to break it", text: "We build it with your services, prices and way of speaking. Your team tests it before any customer sees it." },
  { title: "Switch it on in stages", text: "Replies and follow-ups come first. Reminders and the rest come once those work well." },
];

export const QUESTIONS = [
  { q: "Will this replace my receptionist?", a: "No. You still need someone to welcome people, take payments and handle problems. This takes the repeated typing and chasing off their hands." },
  { q: "Do I need a new WhatsApp number?", a: "Usually not. We set it up on your business number. We check your current WhatsApp setup first and tell you if anything has to change." },
  { q: "What if it doesn’t know the answer?", a: "It says so, tells the customer when your team will reply, and hands over the whole conversation. It doesn’t make up prices or give medical advice." },
  { q: "Which languages can it use?", a: "English first, then the languages your customers write in. A native speaker checks the messages before they go live." },
  { q: "Will it work with our booking software?", a: "Often, but not always. Tell us what you use, and we’ll check before you pay anything." },
];
