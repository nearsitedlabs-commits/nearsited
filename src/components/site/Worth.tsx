"use client";

import { useState } from "react";
import type { Region } from "./region";
import s from "./worth.module.css";

const fields = (uk: boolean) => [
  { key: "people" as const, label: "People who ask about a course each month", min: 10, max: 1000, step: 10 },
  { key: "fee" as const, label: `Your usual course fee, in ${uk ? "pounds" : "AED"}`, min: uk ? 50 : 200, max: uk ? 5000 : 10000, step: uk ? 50 : 100 },
  { key: "back" as const, label: "Your guess: how many more of every 100 would join?", min: 0, max: 10, step: 1 },
];

const show = (n: number) => n.toLocaleString("en-GB");

/** A sum on the visitor's own numbers. It's their guess, so it never reads as our promise. */
export function Worth({ region }: { region: Region }) {
  const uk = region === "uk";
  const [v, setV] = useState({ people: 100, fee: uk ? 350 : 1400, back: 3 });
  const students = Math.round((v.people * v.back) / 100);
  return (
    <section className={s.worth} aria-labelledby="worth-title">
      <div>
        <h2 id="worth-title">What’s it worth if nobody is forgotten?</h2>
        <div className={s.fields}>
          {fields(uk).map((f) => (
            <label key={f.key}>
              <span>{f.label}</span>
              <output>{show(v[f.key])}</output>
              <input type="range" min={f.min} max={f.max} step={f.step} value={v[f.key]} onChange={(e) => setV({ ...v, [f.key]: Number(e.target.value) })} />
            </label>
          ))}
        </div>
      </div>
      <div className={s.answer}>
        <p aria-live="polite"><b>{show(students)} more {students === 1 ? "student" : "students"}</b><b>{uk ? "£" : "AED "}{show(students * v.fee)}</b><span>in course fees, each month</span></p>
        <p>This is your guess, not our promise. Your Monday page shows the real number.</p>
      </div>
    </section>
  );
}
