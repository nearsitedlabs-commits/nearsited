"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { type Reply, stages } from "./example";
import type { Region } from "./region";
import { ReportPage } from "./Report";
import shared from "./site.module.css";
import s from "./example.module.css";

/** The visitor plays one student through every stage. What the team sees fills in beside it. */
export function Example({ name, course, region }: { name: string; course: string; region: Region }) {
  const list = useMemo(() => stages(name, course, region), [name, course, region]);
  const [stage, setStage] = useState(0);
  const [answers, setAnswers] = useState<(Reply | undefined)[]>([]);
  const [typing, setTyping] = useState(false);
  const log = useRef<HTMLOListElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stop = () => { if (timer.current) clearTimeout(timer.current); };
  useEffect(() => stop, []);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [answers, typing, stage]);

  const now = list[stage];
  const answer = answers[stage];
  const last = stage === list.length - 1;
  const finished = last && Boolean(answer) && !typing;

  const tap = (reply: Reply) => {
    if (typing || answer) return;
    setAnswers((a) => { const next = [...a]; next[stage] = reply; return next; });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setTyping(true);
    timer.current = setTimeout(() => setTyping(false), 1000);
  };
  const onward = () => { if (!typing) setStage(stage + 1); };
  /** Going back to a stage keeps the answers before it and clears the ones after. */
  const go = (to: number) => { stop(); setTyping(false); setStage(to); setAnswers((a) => a.slice(0, to)); };

  const shown = answer && !typing ? answer : undefined;
  const fees = answers.find((a) => a?.monday)?.monday;

  return (
    <>
      <section className={s.journey} aria-label="One student, from first message to next course">
        <ol className={s.stages}>
          {list.map((x, i) => (
            <li key={x.part}><button type="button" aria-current={i === stage ? "step" : undefined} data-done={i < stage} disabled={i > stage} onClick={() => go(i)}>{x.part}</button></li>
          ))}
        </ol>
        <div className={s.board}>
          <div className={s.chat}>
            <h2 className={s.sheetTitle}>You’re Priya, the student</h2>
            <ol className={s.log} ref={log} aria-live="polite" tabIndex={0} aria-label="Conversation">
              {list.slice(0, stage + 1).flatMap((x, i) => [
                <li key={`${i}w`} className={s.when}>{x.when}</li>,
                x.open && <li key={`${i}o`} className={s.student}><span className={s.who}>Priya: </span>{x.open}</li>,
                <li key={`${i}s`} className={s.assistant}><span className={s.who}>Assistant: </span>{x.say}</li>,
                answers[i] && <li key={`${i}t`} className={s.student}><span className={s.who}>Priya: </span>{answers[i].tap}</li>,
                answers[i] && !(i === stage && typing) && <li key={`${i}r`} className={s.assistant}><span className={s.who}>Assistant: </span>{answers[i].say}</li>,
              ])}
              {typing && <li className={s.typing} aria-hidden="true"><i /><i /><i /></li>}
            </ol>
            <div className={s.taps}>
              <p>{finished ? "That’s the whole course." : answer ? "What happens next?" : "Tap what Priya says"}</p>
              <div>
                {!answer && now.replies.map((r) => <button key={r.tap} type="button" onClick={() => tap(r)}>{r.tap}</button>)}
                {answer && !last && <button type="button" className={s.onward} aria-disabled={typing} onClick={onward}>{list[stage + 1].when}</button>}
                {finished && <button type="button" onClick={() => go(0)}>Start again</button>}
              </div>
            </div>
          </div>
          <div className={s.copies}>
            <article className={`${shared.copy} ${s.flat}`} data-sheet="yellow">
              <h2 className={s.sheetTitle}>What your team sees</h2>
              {shown
                ? <dl className={shared.fields}>{shown.team.map(([k, v]) => <div key={k}><dt>{k}</dt><dd className={shared.hand}><span className={s.ink}>{v}</span></dd></div>)}</dl>
                : <p className={s.empty}>This fills in when Priya answers.</p>}
            </article>
            <article className={`${shared.copy} ${s.flat}`} data-sheet="pink">
              <h2 className={s.sheetTitle}>What happens by itself</h2>
              {shown ? <p className={`${shared.hand} ${s.auto}`}><span className={s.ink}>{shown.next}</span></p> : <p className={s.empty}>Nobody has to remember the next step.</p>}
            </article>
          </div>
        </div>
      </section>

      <section className={s.part} aria-labelledby="monday-title">
        <h2 id="monday-title">On Monday, you get one page</h2>
        <p>Everything above, for every student, in one place.</p>
        <ReportPage
          heading="Last week"
          total={18}
          totalLabel={`people asked about ${course}`}
          groups={[
            { key: "joined", count: 4, label: "joined", text: "1 of them came back after a follow-up." },
            { key: "deciding", count: 9, label: "still deciding", text: "Each one has a next message and a date." },
            { key: "no", count: 5, label: "said no", text: "3 because of the fee, 2 because of the timing." },
          ]}
          notes={[
            { title: "Fees", lines: [fees ?? "Priya: second payment due Friday", "2 other people are late"] },
            { title: "Classes", lines: ["Saturday: 12 of 14 came"] },
          ]}
          sample="Made-up people and numbers."
        />
      </section>
    </>
  );
}
