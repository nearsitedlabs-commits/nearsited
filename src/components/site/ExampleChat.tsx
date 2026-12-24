"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { askAgain, type Copy, script } from "./example";
import shared from "./site.module.css";
import s from "./example.module.css";

type Line = { from: "student" | "assistant"; text: string };

/** The visitor plays the student. The yellow and pink copies fill in as they tap. */
type Props = { name: string; course: string; copy: Copy; setCopy: React.Dispatch<React.SetStateAction<Copy>> };

export function ExampleChat({ name, course, copy, setCopy }: Props) {
  const steps = useMemo(() => script(course), [course]);
  const opening: Line[] = [
    { from: "assistant", text: askAgain(name, course) },
    { from: "student", text: "Yes, still interested!" },
    { from: "assistant", text: steps.start.say },
  ];
  const [lines, setLines] = useState<Line[]>(opening);
  const [step, setStep] = useState("start");
  const [typing, setTyping] = useState(false);
  const log = useRef<HTMLOListElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  useEffect(() => {
    if (lines.length > 3) log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [lines, typing]);

  const tap = (text: string, to: string) => {
    if (typing) return;
    setLines((l) => [...l, { from: "student", text }]);
    setTyping(true);
    const wait = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 900;
    timer.current = setTimeout(() => {
      setTyping(false);
      setLines((l) => [...l, { from: "assistant", text: steps[to].say }]);
      setCopy((c) => ({ ...c, ...steps[to].copy }));
      setStep(to);
    }, wait);
  };

  const again = () => {
    if (timer.current) clearTimeout(timer.current);
    setTyping(false);
    setLines(opening);
    setCopy({});
    setStep("start");
  };

  const done = steps[step].tap.length === 0;
  const fields: [string, string | undefined][] = [["Name", "Priya"], ["Course", course[0].toUpperCase() + course.slice(1)], ["Goal", copy.goal], ["Class", copy.time], ["To do", copy.todo]];

  return (
    <div className={s.board}>
      <div className={s.chat}>
        <h3 className={s.sheetTitle}>You’re Priya</h3>
        <ol className={s.log} ref={log} aria-live="polite" tabIndex={0} aria-label="Conversation">
          {lines.map((l, i) => (
            <li key={i} className={l.from === "student" ? s.student : s.assistant}>
              <span className={s.who}>{l.from === "student" ? "Priya: " : "Assistant: "}</span>{l.text}
            </li>
          ))}
          {typing && <li className={s.typing} aria-hidden="true"><i /><i /><i /></li>}
        </ol>
        <div className={s.taps}>
          <p>{done ? "That’s the whole chat. Try another answer?" : "Tap what Priya says next"}</p>
          <div>
            {done
              ? <button type="button" onClick={again}>Start again</button>
              : steps[step].tap.map((t) => <button key={t.text} type="button" aria-disabled={typing} onClick={() => tap(t.text, t.to)}>{t.text}</button>)}
          </div>
        </div>
      </div>

      <div className={s.copies}>
        <article className={`${shared.copy} ${s.flat}`} data-sheet="yellow">
          <h3 className={s.sheetTitle}>What your counsellor sees</h3>
          <dl className={shared.fields}>
            {fields.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd className={shared.hand} key={value}>{value && <span className={s.ink}>{value}</span>}</dd></div>
            ))}
          </dl>
        </article>
        <article className={`${shared.copy} ${s.flat}`} data-sheet="pink">
          <h3 className={s.sheetTitle}>What happens next, by itself</h3>
          {copy.next
            ? <dl className={shared.later}>{copy.next.map(([when, what]) => <div key={when + what}><dt>{when}</dt><dd className={`${shared.hand} ${s.ink}`}>{what}</dd></div>)}</dl>
            : <p className={s.empty}>Finish the chat to see this.</p>}
        </article>
      </div>
    </div>
  );
}
