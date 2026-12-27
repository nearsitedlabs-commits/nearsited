"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import type { DeskMessage } from "./content";
import s from "./desk.module.css";

gsap.registerPlugin(Flip);

/** Hand-placed tilts, so the slips look dropped on a desk. */
const TILT = [-2.5, 2, 1.5, -2, -1.5, 2.5, 2, -2.5];
/** Long enough to read each message and what happened to it. */
const STEP = 1.15;
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const all = (root: HTMLElement, selector: string) => gsap.utils.toArray<HTMLElement>(selector, root);

/** Home hero: a morning's messages are handled one by one, then sorted into what's done and what needs a person. */
export function FrontDesk({ messages: DESK }: { messages: DeskMessage[] }) {
  const TOTAL = DESK.length, PEOPLE = DESK.filter((m) => !m.part).length;
  const pad = useRef<HTMLDivElement>(null);
  const run = useRef<gsap.core.Timeline | null>(null);
  const [left, setLeft] = useState(TOTAL);
  const [status, setStatus] = useState("waiting");
  const [after, setAfter] = useState(false);

  const mark = (root: HTMLElement, value: boolean) => all(root, "[data-slip]").forEach((el) => { el.dataset.done = String(value); });

  const arrange = (sorted: boolean, duration: number) => {
    const root = pad.current;
    if (!root) return;
    const slips = all(root, "[data-slip]");
    Flip.killFlipsOf(slips);
    const state = Flip.getState(slips);
    root.dataset.sorted = String(sorted);
    if (duration) Flip.from(state, { duration, ease: "power2.inOut", absolute: true, stagger: 0.06 });
    if (sorted) gsap.fromTo(all(root, "[data-label]"), { opacity: 0 }, { opacity: 1, duration: duration ? 0.5 : 0, delay: duration });
  };

  const settle = () => { setLeft(PEOPLE); setStatus("need you"); setAfter(true); };

  const finish = (duration: number) => {
    const root = pad.current;
    if (!root) return;
    run.current?.kill();
    mark(root, true);
    settle();
    if (root.dataset.sorted !== "true") arrange(true, duration);
  };

  const play = (hold: number) => {
    const root = pad.current;
    if (!root) return;
    const tl = gsap.timeline({ delay: hold });
    tl.call(() => setAfter(true));
    let waiting = TOTAL;
    all(root, "[data-slip]").forEach((el, i) => {
      if (DESK[i].part) waiting -= 1;
      const now = waiting;
      tl.call(() => { el.dataset.done = "true"; setLeft(now); }, undefined, 0.3 + i * STEP);
    });
    tl.call(() => { settle(); arrange(true, 1.4); }, undefined, "+=1.8");
    run.current = tl;
  };

  const reset = () => {
    const root = pad.current;
    if (!root) return;
    run.current?.kill();
    mark(root, false);
    setLeft(TOTAL);
    setStatus("waiting");
    setAfter(false);
    if (root.dataset.sorted === "true") arrange(false, still() ? 0 : 0.9);
  };

  // Plays once, when the desk is properly in view.
  useEffect(() => {
    const root = pad.current;
    if (!root) return;
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watch.disconnect();
      if (still()) finish(0);
      else play(2);
    }, { threshold: 0.4 });
    watch.observe(root);
    return () => { watch.disconnect(); run.current?.kill(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only touches refs, and must run once
  }, []);

  return (
    <section className={s.wrap} aria-label="One morning’s messages at an institute, before and after the system">
      <div className={s.pad} ref={pad} data-sorted="false">
        <div className={s.head}>
          <h2>Monday, 9am</h2>
          <p><b>{left}</b> {status}</p>
        </div>
        <ul className={s.list}>
          <li className={s.label} data-label style={{ order: 1 }}>Needs your team</li>
          <li className={s.label} data-label style={{ order: 3 }}>Done for you</li>
          {DESK.map((m, i) => (
            <li
              key={m.name}
              className={s.slip}
              data-slip
              data-done="false"
              data-tone={!m.part ? "team" : m.later ? "later" : "done"}
              style={{ "--i": i, "--r": `${TILT[i]}deg`, order: m.part ? 4 : 2 } as React.CSSProperties}
            >
              <span className={s.name}>{m.part ? <><b className={s.who}>{m.name}</b><b className={s.part}>{m.part}</b></> : <b>{m.name}</b>}</span>
              <span className={s.text}>{m.text}</span>
              <span className={s.result}>{m.result}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className={s.switch} role="group" aria-label="Compare the desk">
        <button type="button" aria-pressed={!after} onClick={reset}>Your desk now</button>
        <button type="button" aria-pressed={after} onClick={() => (still() ? finish(0) : after ? finish(0.9) : play(0.2))}>With the system</button>
      </div>
      <p className={s.note}>Made-up names and messages.</p>
    </section>
  );
}
