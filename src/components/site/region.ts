import { DUTIES, DESK, EXTRAS, PARTS, QUESTIONS, REPORT, STEPS, TASKS, TWO_WAYS } from "./content";

export type Region = "ae" | "uk";
export const HOME: Record<Region, string> = { ae: "/", uk: "/uk" };

/** Sample words that change for the UK. Longer ones first, because they run in order. */
const UK_WORDS: [RegExp, string][] = [
  [/AED 1,400 of 1,400/g, "£350 of 350"], [/AED 700 of 1,400/g, "£175 of 350"],
  [/AED 1,400/g, "£350"], [/AED 700/g, "£175"], [/AED 9,800/g, "£2,450"],
  [/How much is IELTS\?/g, "How much is the Excel course?"], [/IELTS/g, "Excel"],
  [/Is this for study, work or moving abroad\?/g, "Is this for your job or for a new one?"], [/Study in Canada/g, "A new job"],
  [/"Course","Arabic"/g, '"Course","Nail technician"'],
  [/\b([Aa])n institute/g, "$1 training centre"], [/training institute/g, "training centre"], [/([Ii])nstitute/g, "training centre"],
];
/** The same content in the words of the region. Works on plain data only. */
export function inRegion<T>(data: T, region: Region): T {
  if (region === "ae") return data;
  return JSON.parse(UK_WORDS.reduce((text, [from, to]) => text.replace(from, to), JSON.stringify(data)));
}

export const contentFor = (region: Region) => ({
  ...inRegion({ PARTS, DESK, TWO_WAYS, REPORT, TASKS, DUTIES, STEPS }, region),
  EXTRAS: EXTRAS[region],
  QUESTIONS: inRegion([...QUESTIONS.both, ...QUESTIONS[region]], region),
});

/** ?in=uk or ?in=uae wins, for links we send. Otherwise Vercel tells us the visitor's country. */
export function regionFrom(asked: unknown, country: string | null | undefined): Region {
  if (asked === "uk") return "uk";
  if (asked === "uae") return "ae";
  return country === "GB" ? "uk" : "ae";
}
