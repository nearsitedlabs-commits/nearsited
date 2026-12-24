import type { Institute, Intent, Meaning, Reason, Student } from "./types";

const has = (text: string, ...patterns: RegExp[]) => patterns.some((p) => p.test(text));
const word = (w: string) => new RegExp(`(^|[^\\p{L}\\p{N}])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "iu");

export const EMAIL = /[^\s@<>,;:()]+@[^\s@<>,;:()]+\.[a-z]{2,}/i;
const NOT_NAMES = /\b(yes|yeah|ok|okay|sure|no|not|thanks|thank|please|hello|hi|hey|here|done|interested|looking|asking|going|sorry|busy|late|sick|fine|good|ready|new|student|working|from|coming|trying|free|unable|sure|still|email|mail|name|join|course|class|wait|sec|minute|later|tomorrow|today|what|why|how|when|where|who|can|do|is|it|the|you|your)\b/i;

const title = (v: string) => v.trim().replace(/\s+/g, " ").replace(/(^|[\s'’-])(\p{Ll})/gu, (_, a, b) => a + b.toUpperCase());
function readName(text: string, waiting: boolean): string | undefined {
  const said = /(?:my name(?:'s|’s| is)|name\s*[:=-]|this is|i am|i['’]?m)\s+(\p{L}[\p{L}'’-]*(?:\s+\p{L}[\p{L}'’-]*){0,3})/iu.exec(text)?.[1];
  const tidy = (v: string) => v.replace(/\s+(and|my|email|mail|here|from|is|i)\b.*$/i, "").trim();
  if (said && tidy(said) && !NOT_NAMES.test(tidy(said))) return title(tidy(said));
  if (!waiting) return;
  const rest = tidy(text.replace(EMAIL, " ").replace(/\b(my\s+)?(name|e-?mail)(\s+(is|address))?\b|\band\b|[,:;\n.!-]/gi, " ").replace(/\s+/g, " ").trim());
  return /^\p{L}[\p{L}\p{M}'’ ]{1,48}$/u.test(rest) && rest.split(" ").length <= 4 && !NOT_NAMES.test(rest) ? title(rest) : undefined;
}

/** Word rules. They need no AI, cost nothing, and take over whenever the AI is slow, busy or switched off. */
export function understand(raw: string, institute: Institute, student?: Student): Meaning {
  const text = raw.replace(/[’‘]/g, "'").trim();
  const t = text.toLowerCase();
  const asked = student?.asked;
  const found = new Set<Intent>();
  const m: Meaning = { intents: [] };

  m.course = institute.courses.find((c) => c.words.some((w) => word(w).test(t)))?.id;
  if (has(t, /\b(weekend|saturday|sunday|sat|morning)s?\b/)) m.slot = "weekend";
  else if (has(t, /\b(evening|weekday|night|monday|wednesday)s?\b/, /after (my )?work/)) m.slot = "evening";
  m.email = EMAIL.exec(text)?.[0].replace(/[.,]+$/, "").toLowerCase();
  m.name = readName(text, asked === "details");
  if (m.email || (asked === "details" && m.name)) found.add("details");

  // Always a person's decision. These win over everything else.
  if (has(t, /\b(stop|unsubscribe|remove me)\b(?!.*\b(class|course)\b)/, /(don'?t|do not|no more) (message|text|contact|whatsapp)/, /leave me alone/)) return { ...m, intents: ["stop"] };
  if (has(t, /\brefund/, /money back/)) found.add("refund");
  if (has(t, /\bcomplain/, /\b(terrible|awful|worst|horrible|disappointed|unacceptable|rude|useless|scam|cheated|angry|not happy|unhappy|could be better|too fast|didn'?t like)\b/)) found.add("complaint");
  if (has(t, /\b(speak|talk|chat) (to|with) (a |an |the |some)?(person|human|someone|somebody|manager|agent|real|staff|one|counsell?or|adviser|advisor)/, /\b(real person|human|call me|phone me|give me a call|ring me|can (someone|somebody|you) call)\b/, /\bmanager\b/)) found.add("person");
  if (has(t, /\bdiscount/, /\b(offer|promo|promotion|cheaper|best price|reduce|lower the (fee|price)|negotiat)/, /less (price|fee|money)/, /\b(can|could|will) you do (aed |dhs? )?\d/, /\b(aed|dhs?)? ?\d{3,} (only|final|last)\b/)) found.add("discount");
  if (has(t, /pay (it )?(next|later|after)/, /\b(more time|extend|extension|delay)\b/, /can'?t pay/)) found.add("delay");

  if (student?.stage === "enrolled" || asked === "class") {
    if (has(t, /(can'?t|cannot|can not|won'?t|not able to|unable to|not) (be |make|come|attend|coming|join)/, /\b(sick|travelling|traveling|absent|miss (the |my )?class)\b/)) found.add("absent");
    else if (asked === "class" && has(t, /\b(yes|yeah|yep|ok|okay|sure|coming|be there|see you|will come|i can)\b/)) found.add("coming");
  }

  if (has(t, /\b(which|what|best|right|suitable|recommend)\b.*\b(course|class|suits?|for me|should i)\b/, /\b(suggest|recommend|advise|not sure which|confused)\b/) && !m.course && !has(t, /what courses?\b/)) found.add("which");
  if (has(t, /\b(fees?|fess|price|prices|cost|costs|charge|charges|rate|how much|kitna|amount)\b/) && !found.has("delay")) found.add("fee");
  if (has(t, /\b(instal?lments?|two parts|part payment|monthly|split|half now)\b/)) found.add("instalments");
  if (has(t, /\b(how long|duration|how many (weeks|months|hours|classes|days))\b/)) found.add("length");
  if (has(t, /\b(what|which|list|all|other|any other) (are the |are your |other )?(courses?|classes|programs?|programmes?)\b(?!.*\b(best|good|right|suit|should)\b)/, /courses? (do you|you) (have|offer|teach)/)) found.add("courses");
  if (has(t, /\b(when|start|starts|starting|dates?|schedule|timings?|next batch|batch)\b/) && !found.has("delay") && !found.has("absent")) found.add("dates");
  if (has(t, /\b(trial|demo class|try (a|one|it)|sit in|sample class)\b/)) found.add("trial");
  const facts = institute.facts.filter((f) => f.words.some((w) => word(w).test(t))).map((f) => f.id);
  if (facts.length) { found.add("fact"); m.facts = facts; }

  if (has(t, /\b(think about it|let me think|will think|thinking|let you know|get back to you|not sure|maybe|decide later|later)\b/, /\b(ask|check with|speak to|talk to) my \w+/) && !found.has("delay") && !found.has("which")) found.add("think");
  if (has(t, /\b(not interested|no longer|changed my mind|joined (another|somewhere|a different)|found (another|a cheaper|somewhere)|won'?t join|don'?t want)\b/, /too (expensive|costly|far|much)/, /\bexpensive\b/) || (asked !== "class" && asked !== "goal" && /^(no|nope|nah|no thanks?|no,? thank you)\b/.test(t) && !found.size)) found.add("no");
  if (asked === "why-no" || found.has("no")) {
    const why: [RegExp, Reason][] = [[/\b(fees?|price|expensive|costly|cost|money|budget|afford|cheaper)\b|too much/, "fee"], [/\b(tim(e|es|ing|ings)|busy|schedule|days?|hours|work|late|early)\b/, "timing"], [/\b(another|elsewhere|somewhere|different|other) ?(institute|place|cent(re|er))?\b|found|joined/, "elsewhere"]];
    m.reason = why.find(([p]) => p.test(t))?.[1] ?? (asked === "why-no" ? "other" : undefined);
    if (asked === "why-no" && !found.size) found.add("no");
  }

  if (!found.has("no") && !found.has("think") && !found.has("absent")) {
    if (!has(t, /\bdo i need|is it (necessary|required)|\bcan i join (online|late)/) && has(t, /\b(join|enrol|enroll|register|sign (me )?up|book|reserve|hold (a|my|me a)? ?seat|admission|start the course|i'?m in)\b/)) found.add("join");
    if (has(t, /\b(paid|pay|payment|link|transfer)\b/) && !found.has("delay") && !found.has("instalments") && !found.has("fee")) found.add("pay");
  }
  if (asked === "how-was-it" && has(t, /\b(good|great|loved?|excellent|amazing|happy|nice|enjoyed|perfect|best|helpful|wonderful)\b/) && !found.has("complaint")) found.add("happy");
  if (asked === "goal" && !found.size) m.goal = text.slice(0, 80);
  if (!m.goal) m.goal = /\bfor (?:my )?(work|study|studying|a job|job|university|uni|visa|immigration|canada|the uk|uk|australia|business|migration)\b/.exec(t)?.[1];

  if (!found.size) {
    if (/^(ok|okay|alright|great|perfect|fine)?[ ,.!]*(thanks|thank you|thx|shukran)\b/.test(t)) found.add("thanks");
    else if (/^(yes|yeah|yep|yup|ok|okay|sure|please|yes please|sounds good|alright|great|perfect|fine)\b/.test(t)) found.add("yes");
    else if (has(t, /\b(thanks|thank you|thx|shukran)\b/)) found.add("thanks");
    else if (/^(hi+|hello|hey|salam|assalam\w*|good (morning|evening|afternoon))\b/.test(t) || m.course || m.slot) found.add("hello");
    else if (m.goal) found.add("yes");
  }
  m.intents = found.size ? [...found] : ["unknown"];
  return m;
}
