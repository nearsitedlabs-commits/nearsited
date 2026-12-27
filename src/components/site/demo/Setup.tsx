"use client";

import { useState } from "react";
import { LIMITS } from "@/lib/desk/institute";
import type { Details } from "./useDesk";
import s from "./demo.module.css";

/** Put in the institute's own name and prices, and the whole demo uses them. */
export function Setup({ details, onUse }: { details: Details; onUse: (d: Details) => void }) {
  const [name, setName] = useState(details.name);
  const [rows, setRows] = useState(() => Array.from({ length: LIMITS.courses }, (_, i) => ({ name: details.courses[i]?.name ?? "", fee: details.courses[i] ? String(details.courses[i].fee) : "" })));
  const set = (i: number, part: Partial<{ name: string; fee: string }>) => setRows((r) => r.map((x, n) => (n === i ? { ...x, ...part } : x)));
  const good = rows.map((r) => ({ name: r.name.trim(), fee: Number(r.fee.replace(/[^\d.]/g, "")) })).filter((r) => r.name && r.fee > 0);
  return (
    <form className={s.setup} onSubmit={(e) => { e.preventDefault(); if (good.length) onUse({ name: name.trim(), courses: good, region: details.region }); }}>
      <label className={s.wide}>{details.region === "uk" ? "Centre" : "Institute"}’s name<input value={name} maxLength={LIMITS.name} onChange={(e) => setName(e.target.value)} autoComplete="off" /></label>
      {rows.map((r, i) => (
        <fieldset key={i}>
          <legend className={s.hidden}>Course {i + 1}</legend>
          <label>Course {i + 1}<input value={r.name} maxLength={LIMITS.course} onChange={(e) => set(i, { name: e.target.value })} autoComplete="off" /></label>
          <label>Fee in {details.region === "uk" ? "pounds" : "AED"}<input value={r.fee} inputMode="numeric" maxLength={7} onChange={(e) => set(i, { fee: e.target.value })} autoComplete="off" /></label>
        </fieldset>
      ))}
      <button type="submit" aria-disabled={!good.length}>Use these</button>
      <p>This starts the demo again. Dates, class times and answers about parking stay made up.</p>
    </form>
  );
}
