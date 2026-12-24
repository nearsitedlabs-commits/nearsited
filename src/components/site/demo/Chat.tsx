"use client";

import { useEffect, useRef, useState } from "react";
import { JOB_LABELS, nextFor, unpaid } from "@/lib/desk/engine";
import { clockText, money, shortDate } from "@/lib/desk/institute";
import type { Desk, Student } from "@/lib/desk/types";
import { find, YOU, type DeskActions } from "./useDesk";
import s from "./demo.module.css";

/** Things worth saying next, so nobody has to think of a message. */
function ideas(me: Student, desk: Desk): string[] {
  const [a, b] = desk.institute.courses.map((c) => c.name);
  if (me.handed) return [];
  switch (me.asked) {
    case "course": return [a, b, "Which one is best for me?"].filter(Boolean);
    case "slot": return ["Saturday mornings", "Weekday evenings", "Can I pay in two parts?"];
    case "join": return ["Yes, please", "I’ll think about it", "Can I get a discount?"];
    case "details": return [me.name ? "sara@example.com" : "Sara Khan, sara@example.com"];
    case "goal": return ["For work", "To study in Canada"];
    case "why-no": return ["The fee", "The timing"];
    case "trial": return ["Yes, please", "No, thank you"];
    case "class": return ["Yes, see you there", "I can’t come"];
    case "how-was-it": return ["It was great", "It was too fast for me"];
    case "next": return b ? [`Yes, ${b}`, "No, thank you"] : ["No, thank you"];
  }
  if (me.stage === "enrolled") return unpaid(me) ? ["Can I pay next week?", "Is there parking?", "I want a refund"] : ["Is there parking?", "Can someone call me?"];
  if (me.stage === "joining") return ["Is there parking?", "Can someone call me?"];
  if (me.stage === "no" || me.stage === "stopped") return [`How much is ${a}?`];
  return me.messages.length ? ["I want to join", "Is there a certificate?", "Can someone call me?"] : [`How much is ${a}?`, "Which course is best for me?", "Can I get a discount?"];
}

export function Chat({ desk, typing, write, pay, skip }: { desk: Desk } & Pick<DeskActions, "typing" | "write" | "pay" | "skip">) {
  const [draft, setDraft] = useState("");
  const log = useRef<HTMLOListElement>(null);
  const me = find(desk, YOU);
  const next = nextFor(desk, YOU);
  const count = me.messages.length;
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [count, typing]);
  const send = (text: string) => { write(text); setDraft(""); };
  const lastPay = me.messages.findLastIndex((m) => m.pay);

  return (
    <div className={s.chat}>
      <h2 className={s.title}>You’re the student</h2>
      <ol className={s.log} data-empty={!count || undefined} ref={log} aria-live="polite" aria-label="Conversation" tabIndex={0}>
        {!count && <li className={s.hint}>Ask anything a student would ask. Tap an idea below, or type your own.</li>}
        {me.messages.map((m, i) => {
          const day = shortDate(m.at);
          const newDay = i === 0 || shortDate(me.messages[i - 1].at) !== day;
          return [
            newDay && <li key={`${i}d`} className={s.day}>{day}</li>,
            <li key={i} className={s[m.from]} data-auto={m.auto || undefined}>
              <span className={s.who}>{m.from === "student" ? "You" : m.from === "team" ? "The team" : m.auto ? "Sent by itself" : "Assistant"} <time>{clockText(m.at)}</time></span>
              <p dir="auto">{m.text}</p>
              {m.english && <p className={s.english}>In English: {m.english}</p>}
              {m.pay && i === lastPay && unpaid(me)?.amount === m.pay && <button type="button" onClick={pay}>Pay {money(m.pay)} (pretend)</button>}
            </li>,
          ];
        })}
        {typing && <li className={s.typing}><i /><i /><i /><span className={s.hidden}>The assistant is typing</span></li>}
      </ol>
      <div className={s.ideas}>
        {ideas(me, desk).map((t) => <button key={t} type="button" aria-disabled={typing} onClick={() => !typing && send(t)}>{t}</button>)}
        {me.handed && <p>A person has taken over, so the assistant stays quiet. Answer from the team’s side.</p>}
      </div>
      <form className={s.write} onSubmit={(e) => { e.preventDefault(); if (!typing) send(draft); }}>
        <label className={s.hidden} htmlFor="demo-text">Your message</label>
        <input id="demo-text" value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={600} placeholder="Write as a student" autoComplete="off" enterKeyHint="send" />
        <button type="submit" aria-disabled={typing || !draft.trim()}>Send</button>
      </form>
      {next && !typing && (
        <button type="button" className={s.skip} onClick={skip}>
          <span>Say nothing, and skip to {shortDate(next.at)}</span>
          <b>{JOB_LABELS[next.kind]}</b>
        </button>
      )}
    </div>
  );
}
