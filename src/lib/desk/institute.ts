import type { Course, Institute, Slot } from "./types";

const HOUR = 3_600_000;
export const DAY = 24 * HOUR;
/** Dubai has no clock changes, so its time is always UTC+4. */
const DUBAI = 4 * HOUR;
/** Where the made-up institute is. Only the browser demo changes this. The server never does, so requests can't mix. */
let place = { offset: DUBAI, currency: "AED " };
export function setPlace(uk: boolean, now: number) {
  if (!uk) { place = { offset: DUBAI, currency: "AED " }; return; }
  const summer = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", timeZoneName: "longOffset" }).format(now).includes("+01");
  place = { offset: summer ? HOUR : 0, currency: "£" };
}

/** Midnight there on the day of `at`, moved by `days`. */
export const midnight = (at: number, days = 0) => Math.floor((at + place.offset) / DAY) * DAY - place.offset + days * DAY;
export const atTime = (at: number, days: number, hour: number, minute = 0) => midnight(at, days) + hour * HOUR + minute * 60_000;
const weekday = (at: number) => new Date(at + place.offset).getUTCDay();

/** Made once each: building a date formatter is slow, and the demo writes hundreds of dates. */
const format = (options: Intl.DateTimeFormatOptions) => { const f = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...options }); return (at: number) => f.format(at + place.offset); };
const weekdayOnly = format({ weekday: "long" }), long = format({ weekday: "long", day: "numeric", month: "long" }), short = format({ weekday: "short", day: "numeric", month: "short" }), clock = format({ hour: "numeric", minute: "2-digit", hour12: true });
export const dayName = (at: number) => weekdayOnly(at);
export const dateText = (at: number) => long(at).replace(",", "");
export const shortDate = (at: number) => short(at).replace(",", "");
export const clockText = (at: number) => clock(at).replace(":00", "").replace(/\s/g, "").toLowerCase();
export const money = (amount: number) => `${place.currency}${amount.toLocaleString("en-GB")}`;

export const SLOTS: Record<Slot, { label: string; days: string; hour: number; minute: number; first: number }> = {
  weekend: { label: "Saturday mornings", days: "Saturdays, 10am to 1pm", hour: 10, minute: 0, first: 6 },
  evening: { label: "weekday evenings", days: "Mondays and Wednesdays, 6:30pm to 8pm", hour: 18, minute: 30, first: 1 },
};

/** The first class at least ten days after `now`. */
export function nextStart(now: number, slot: Slot) {
  const s = SLOTS[slot];
  for (let d = 10; ; d++) if (weekday(atTime(now, d, 12)) === s.first) return atTime(now, d, s.hour, s.minute);
}

const course = (id: string, name: string, words: string[], fee: number, weeks: number): Course => ({ id, name, words, fee, weeks });

/** Clearly made up, so it can't be mistaken for a real institute. */
export const SAMPLE: Institute = {
  name: "The Sample Institute",
  area: "Deira",
  courses: [
    course("ielts", "IELTS", ["ielts", "ilets", "ielt"], 1400, 6),
    course("autocad", "AutoCAD", ["autocad", "auto cad", "cad"], 1800, 8),
    course("marketing", "Digital Marketing", ["digital marketing", "marketing", "social media"], 2200, 8),
  ],
  facts: [
    { id: "place", words: ["where", "location", "address", "map", "directions", "metro", "come to you", "find you"], answer: "We’re in Deira, five minutes’ walk from Al Rigga metro station." },
    { id: "parking", words: ["parking", "park my car", "park the car"], answer: "There’s paid parking on the street and a car park behind the building." },
    { id: "certificate", words: ["certificate", "certification", "khda", "attest", "attested", "recognised", "recognized"], answer: "You get our certificate when you finish the course. If you need it attested, the team can explain how that works." },
    { id: "online", words: ["online", "zoom", "from home", "remote", "virtual"], answer: "All our classes are in person at the moment." },
    { id: "hours", words: ["opening hours", "open today", "are you open", "open now", "what time do you open", "what time do you close", "timing of office"], answer: "The office is open Monday to Saturday, 9am to 7pm." },
    { id: "size", words: ["how many students", "class size", "group size", "how many people"], answer: "There are up to 14 students in a class." },
    { id: "paying", words: ["card", "cash", "tabby", "tamara", "bank transfer", "apple pay"], answer: "You can pay by card with a payment link, by bank transfer, or in cash at the office." },
    { id: "exam", words: ["exam", "exam fee", "test fee"], answer: "The fee covers the classes. An official exam is booked and paid for separately." },
    { id: "level", words: ["level", "requirement", "requirements", "qualification", "experience", "beginner", "beginners", "basics", "do i need"], answer: "You don’t need any experience. We do a short level check before the first class." },
    { id: "bring", words: ["what should i bring", "what do i bring", "to bring", "need to bring", "laptop", "books", "materials"], answer: "Bring a notebook and a pen. We give you everything else." },
  ],
};

const UK_ANSWERS: Record<string, string> = {
  place: "We’re on Sample Street in London, five minutes’ walk from the station.",
  certificate: "You get our certificate when you finish the course. The team can tell you who else recognises it.",
  paying: "You can pay by card with a payment link, or by bank transfer.",
};
export const UK_SAMPLE: Institute = {
  ...SAMPLE,
  name: "The Sample Training Centre",
  area: "London",
  courses: [
    course("excel", "Excel", ["excel", "spreadsheet"], 350, 6),
    course("autocad", "AutoCAD", ["autocad", "auto cad", "cad"], 450, 8),
    course("marketing", "Digital Marketing", ["digital marketing", "marketing", "social media"], 550, 8),
  ],
  facts: SAMPLE.facts.map((f) => (UK_ANSWERS[f.id] ? { ...f, answer: UK_ANSWERS[f.id] } : f)),
};

export const LIMITS = { name: 48, courses: 3, course: 32, fee: 50_000 } as const;

/** The visitor's own name and prices. Only plain letters, numbers and punctuation get through. */
export function withDetails(name: string, courses: { name: string; fee: number }[], uk = false): Institute {
  const base = uk ? UK_SAMPLE : SAMPLE;
  const tidy = (v: string, max: number) => v.normalize("NFC").replace(/[^\p{L}\p{M}\p{N} &'’.,()+/-]/gu, "").replace(/\s+/g, " ").trim().slice(0, max).trim();
  const list = courses
    .map((c) => ({ name: tidy(c.name, LIMITS.course), fee: Math.round(Math.min(Math.max(Number(c.fee) || 0, 0), LIMITS.fee)) }))
    .filter((c) => c.name && c.fee > 0)
    .slice(0, LIMITS.courses)
    .map((c, i) => {
      const known = base.courses.find((k) => k.name.toLowerCase() === c.name.toLowerCase());
      const low = c.name.toLowerCase();
      const parts = low.split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 3 && !["course", "training", "class", "diploma", "certificate", "with", "professional", "advanced"].includes(w));
      return course(known?.id ?? `c${i + 1}`, c.name, [...new Set([low, ...parts, ...(known?.words ?? [])])], c.fee, known?.weeks ?? 6);
    });
  return { ...base, name: tidy(name, LIMITS.name) || base.name, courses: list.length ? list : base.courses };
}
