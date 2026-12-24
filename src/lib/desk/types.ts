/** The front desk system: who the student is, what they said, and what happens next. No screen, network or database code in here. */
export type Slot = "weekend" | "evening";
export type Course = { id: string; name: string; words: string[]; fee: number; weeks: number };
export type Fact = { id: string; words: string[]; answer: string };
export type Institute = { name: string; area: string; courses: Course[]; facts: Fact[] };

export const INTENTS = [
  "hello", "courses", "fee", "dates", "length", "which", "fact", "instalments", "join", "think", "no", "details", "pay",
  "absent", "coming", "trial", "person", "complaint", "discount", "refund", "delay", "stop", "who", "change", "thanks", "yes", "happy", "unknown",
] as const;
export type Intent = (typeof INTENTS)[number];
export type Reason = "fee" | "timing" | "elsewhere" | "other";

/** What a message means. The AI or the word rules fill this in; neither of them writes the answer. */
export type Meaning = {
  intents: Intent[];
  course?: string;
  slot?: Slot;
  /** Ids from the institute's fact list. */
  facts?: string[];
  name?: string;
  email?: string;
  goal?: string;
  reason?: Reason;
  /** English name of the language, when it isn't English. */
  language?: string;
};

export type Stage = "asking" | "joining" | "enrolled" | "finished" | "quiet" | "no" | "stopped";
export type From = "student" | "system" | "team";
export type Message = { at: number; from: From; text: string; /** Sent by the clock, not as an answer. */ auto?: boolean; pay?: number; /** The original, when the answer was translated. */ english?: string };
export type JobKind = "ask-again" | "last-ask" | "form-left" | "class" | "fee-due" | "fee-late" | "fee-team" | "finish" | "next-course";
export type Job = { at: number; kind: JobKind };
export type Payment = { amount: number; due: number; paid?: number };
export type Need = { what: string; since: number };

export type Student = {
  id: string;
  name?: string;
  email?: string;
  since: number;
  stage: Stage;
  course?: string;
  slot?: Slot;
  /** First class. Fixed when the seat is held. */
  start?: number;
  goal?: string;
  reason?: Reason;
  language?: string;
  /** The question we are waiting on. */
  asked?: "course" | "slot" | "join" | "details" | "goal" | "why-no" | "trial" | "class" | "how-was-it" | "next";
  /** How often the clock has written without an answer. */
  asks: number;
  came?: "yes" | "no";
  cameBack?: boolean;
  payments: Payment[];
  needs: Need[];
  /** A person has taken over, so the system stays quiet. */
  handed?: boolean;
  jobs: Job[];
  messages: Message[];
};

export type Desk = { now: number; institute: Institute; students: Student[] };
