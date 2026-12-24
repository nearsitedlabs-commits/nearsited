"use client";

import { useEffect, useRef, useState } from "react";
import { type Moment, TWO_WAYS } from "./content";
import s from "./ways.module.css";

/** Long enough to read both notes before the next day arrives. */
const STEP_MS = 2100;

function Note({ moment }: { moment: Moment | null }) {
  if (!moment) return null;
  return <p className={s.paper} data-kind={moment.kind}>{moment.text}</p>;
}

/** One student, followed for 20 days: on the left (or top) nobody chases him, on the right (or below) the system does. */
export function TwoWays() {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const list = useRef<HTMLOListElement>(null);
  const last = TWO_WAYS.length;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = requestAnimationFrame(() => setStep(last));
      return () => cancelAnimationFrame(id);
    }
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watch.disconnect();
      setPlaying(true);
    }, { rootMargin: "0px 0px -25% 0px" });
    if (list.current) watch.observe(list.current);
    return () => watch.disconnect();
  }, [last]);

  // A day only arrives once it is on screen, so nobody on a phone misses the end.
  useEffect(() => {
    if (!playing || step >= last) return;
    let shown = 0;
    const id = setInterval(() => {
      const next = list.current?.children[step];
      if (!next || next.getBoundingClientRect().top > window.innerHeight * 0.85) return;
      shown += 100;
      if (shown >= (step === 0 ? 400 : STEP_MS)) setStep((n) => n + 1);
    }, 100);
    return () => clearInterval(id);
  }, [playing, step, last]);

  const jump = (to: number) => { setPlaying(false); setStep(to); };
  const replay = () => { setStep(0); setPlaying(true); };

  return (
    <section className={s.ways} id="story" aria-labelledby="story-title">
      <h2 id="story-title">Same student. Two ways it can go.</h2>
      <div className={s.board}>
        <div className={s.lanes}><p>When everyone’s busy</p><p>With the system</p></div>
        <ol className={s.days} ref={list}>
          {TWO_WAYS.map((d, i) => (
            <li key={d.when} data-on={i < step} data-now={i === step - 1}>
              <button type="button" className={s.when} onClick={() => jump(i + 1)}><span>{d.when}</span></button>
              <div className={s.cell} data-lane="busy" data-gone={i > 1}><Note moment={d.busy} /></div>
              <div className={s.cell} data-lane="system"><Note moment={d.system} /></div>
            </li>
          ))}
        </ol>
      </div>
      <div className={s.foot}>
        <button type="button" onClick={replay}>Play again</button>
        <p>A made-up student. Some people still say no. Then the messages stop, and you know why.</p>
      </div>
    </section>
  );
}
