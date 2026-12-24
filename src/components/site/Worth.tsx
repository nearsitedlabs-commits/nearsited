"use client";

import { useState } from "react";
import s from "./worth.module.css";

const FIELDS = [
  { key: "people", label: "People who asked and never joined", min: 20, max: 2000, step: 20, start: 300 },
  { key: "fee", label: "Your usual course fee, in AED", min: 200, max: 10000, step: 100, start: 1400 },
  { key: "back", label: "Your guess: how many of every 100 would join?", min: 0, max: 10, step: 1, start: 2 },
] as const;

const show = (n: number) => n.toLocaleString("en-GB");

/** A sum on the visitor's own numbers. It's their guess, so it never reads as our promise. */
export function Worth({ name }: { name?: string }) {
  const [v, setV] = useState({ people: 300, fee: 1400, back: 2 });
  const students = Math.round((v.people * v.back) / 100);
  return (
    <section className={s.worth} aria-labelledby="worth-title">
      <div>
        <h2 id="worth-title">{name ? `What could old enquiries be worth to ${name}?` : "What could your old enquiries be worth?"}</h2>
        <div className={s.fields}>
          {FIELDS.map((f) => (
            <label key={f.key}>
              <span>{f.label}</span>
              <output>{show(v[f.key])}</output>
              <input type="range" min={f.min} max={f.max} step={f.step} value={v[f.key]} onChange={(e) => setV({ ...v, [f.key]: Number(e.target.value) })} />
            </label>
          ))}
        </div>
      </div>
      <div className={s.answer}>
        <p aria-live="polite"><b>{show(students)} {students === 1 ? "student" : "students"}</b><b>AED {show(students * v.fee)}</b><span>in course fees</span></p>
        <p>This is your guess, not our promise. The first job is counting how many really come back.</p>
      </div>
    </section>
  );
}
