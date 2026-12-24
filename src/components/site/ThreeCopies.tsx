"use client";

import { useEffect, useRef, useState } from "react";
import { BUSINESS_LABEL, COPIES, type Business } from "./content";
import s from "./site.module.css";

const BUSINESSES = Object.keys(COPIES) as Business[];

export function ThreeCopies() {
  const [business, setBusiness] = useState<Business>("clinic");
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState({ business, index });
  const [apart, setApart] = useState(false);
  const padRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copy = COPIES[business][index];

  useEffect(() => {
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        setApart(true);
      },
      { threshold: 0.35 },
    );
    if (padRef.current) seen.observe(padRef.current);
    return () => {
      seen.disconnect();
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  // Stack the sheets, write the new message on the pad, then tear the copies apart again.
  const write = (nextBusiness: Business, nextIndex: number) => {
    if (timer.current) clearTimeout(timer.current);
    setApart(false);
    timer.current = setTimeout(() => {
      setBusiness(nextBusiness);
      setIndex(nextIndex);
      timer.current = setTimeout(() => setApart(true), 380);
    }, 320);
    setPicked({ business: nextBusiness, index: nextIndex });
  };

  return (
    <section className={s.copies} id="how-it-works" aria-labelledby="copies-title">
      <div className={s.copiesHead}>
        <h2 id="copies-title">One message in. Three copies out.</h2>
        <p>Pick a business and a message to see who gets what.</p>
      </div>

      <div className={s.pick}>
        <div className={s.switch} role="group" aria-label="Business">
          {BUSINESSES.map((b) => (
            <button key={b} type="button" aria-pressed={picked.business === b} onClick={() => write(b, 0)}>
              {BUSINESS_LABEL[b]}
            </button>
          ))}
        </div>
        <div className={s.asks} role="group" aria-label="Customer’s message">
          {COPIES[picked.business].map((c, i) => (
            <button key={c.ask} type="button" aria-pressed={picked.index === i} onClick={() => write(picked.business, i)}>
              {c.ask}
            </button>
          ))}
        </div>
      </div>

      <div className={s.pad} data-apart={apart} ref={padRef} aria-live="polite">
        <article className={s.copy} data-sheet="white">
          <h3>Your customer gets a reply</h3>
          <div className={s.lines}>
            <p className={s.asked}>{copy.ask}</p>
            <p className={s.hand}>{copy.reply}</p>
          </div>
          <p className={s.foot}>White copy, sent at any hour</p>
        </article>
        <article className={s.copy} data-sheet="yellow">
          <h3>Your team gets the details</h3>
          <dl className={s.fields}>
            {copy.team.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd className={s.hand}>{value}</dd></div>
            ))}
          </dl>
          <p className={s.foot}>Yellow copy, ready when you open</p>
        </article>
        <article className={s.copy} data-sheet="pink">
          <h3>Nobody has to remember</h3>
          <dl className={s.later}>
            {copy.next.map(([when, what]) => (
              <div key={when}><dt>{when}</dt><dd className={s.hand}>{what}</dd></div>
            ))}
          </dl>
          <p className={s.foot}>Pink copy, sent on the right day</p>
        </article>
      </div>
      <p className={s.note}>Sample names, prices and dates. Yours would use your own.</p>
    </section>
  );
}
