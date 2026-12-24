"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import type { Task } from "./content";
import s from "./site.module.css";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Offset that puts a sheet back under the white one, whatever the layout. */
function stack(pad: HTMLElement) {
  const [white, yellow, pink] = Array.from(pad.children) as HTMLElement[];
  const under = (el: HTMLElement, by: number) => ({
    x: white.offsetLeft - el.offsetLeft + by,
    y: white.offsetTop - el.offsetTop + by,
  });
  return { white, yellow, pink, yellowAt: under(yellow, 8), pinkAt: under(pink, 16) };
}

export function JobPicker({ tasks, title, note }: { tasks: Task[]; title: string; note: string }) {
  const [picked, setPicked] = useState(0);
  const [shown, setShown] = useState(0);
  const [seen, setSeen] = useState(false);
  const pad = useRef<HTMLDivElement>(null);
  const running = useRef<gsap.core.Timeline | null>(null);
  const task = tasks[shown];

  // Wait, stacked, until the visitor gets here.
  useEffect(() => {
    if (!pad.current) return;
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watch.disconnect();
      setSeen(true);
    }, { threshold: 0.3 });
    watch.observe(pad.current);
    return () => watch.disconnect();
  }, []);

  // The white sheet is written first, then the copies are torn off underneath it.
  useLayoutEffect(() => {
    const root = pad.current;
    if (!root || calm()) return;
    const { white, yellow, pink, yellowAt, pinkAt } = stack(root);
    gsap.set(yellow, { ...yellowAt, rotation: 0 });
    gsap.set(pink, { ...pinkAt, rotation: 0 });
    if (!seen) return;
    const ink = (el: HTMLElement) => el.querySelectorAll("[data-ink]");
    const hidden = { clipPath: "inset(-10% 100% -20% 0%)" };
    const written = { clipPath: "inset(-10% -5% -20% 0%)", ease: "none" };
    const tl = gsap.timeline();
    tl.fromTo(ink(white), hidden, { ...written, duration: 0.09, stagger: 0.035 }, 0)
      .fromTo(ink(yellow), hidden, { ...written, duration: 0.28, stagger: 0.09 }, 0.75)
      .fromTo(ink(pink), hidden, { ...written, duration: 0.3, stagger: 0.12 }, 0.95)
      .to(pink, { rotation: 5, duration: 0.16, ease: "power2.in" }, 0.32)
      .to(yellow, { rotation: 4, duration: 0.16, ease: "power2.in" }, 0.42)
      .to(pink, { x: 0, y: 0, duration: 0.6, ease: "power3.out" }, 0.48)
      .to(pink, { rotation: 0, duration: 0.8, ease: "back.out(2.2)" }, 0.52)
      .to(yellow, { x: 0, y: 0, duration: 0.55, ease: "power3.out" }, 0.58)
      .to(yellow, { rotation: 0, duration: 0.8, ease: "back.out(2.2)" }, 0.6);
    running.current = tl;
    return () => { tl.kill(); };
  }, [shown, seen]);

  // Resizing mid-way would leave the sheets in the wrong place, so finish the move.
  useEffect(() => {
    const finish = () => running.current?.progress(1);
    window.addEventListener("resize", finish);
    return () => window.removeEventListener("resize", finish);
  }, []);

  const pick = (i: number) => {
    if (i === picked) return;
    setPicked(i);
    const root = pad.current;
    if (!root || calm()) { setShown(i); return; }
    running.current?.kill();
    const { yellow, pink, yellowAt, pinkAt } = stack(root);
    running.current = gsap
      .timeline({ onComplete: () => setShown(i) })
      .to(pink, { ...pinkAt, rotation: 0, duration: 0.3, ease: "power2.inOut" }, 0)
      .to(yellow, { ...yellowAt, rotation: 0, duration: 0.26, ease: "power2.inOut" }, 0.04);
  };

  return (
    <section className={s.copies} id="jobs" aria-labelledby="jobs-title">
      <h2 id="jobs-title">{title}</h2>
      <div className={s.asks} role="group" aria-label="Jobs">
        {tasks.map((t, i) => (
          <button key={t.name} type="button" aria-pressed={picked === i} onClick={() => pick(i)}>{t.name}</button>
        ))}
      </div>
      <div className={s.pad} ref={pad} aria-live="polite">
        <article className={s.copy} data-sheet="white">
          <h3>{task.whiteTitle}</h3>
          <div className={s.lines}>
            <p className={s.asked}><b>In:</b> {task.ask}</p>
            <p className={s.hand}>{task.reply.split(" ").map((word, i) => <span key={i} data-ink>{word} </span>)}</p>
          </div>
        </article>
        <article className={s.copy} data-sheet="yellow">
          <h3>Your team gets the details</h3>
          <dl className={s.fields}>
            {task.team.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd className={s.hand} data-ink>{value}</dd></div>
            ))}
          </dl>
        </article>
        <article className={s.copy} data-sheet="pink">
          <h3>Nobody has to remember</h3>
          <dl className={s.later}>
            {task.next.map(([when, what]) => (
              <div key={when}><dt>{when}</dt><dd className={s.hand} data-ink>{what}</dd></div>
            ))}
          </dl>
        </article>
      </div>
      <p className={s.note}>{note}</p>
    </section>
  );
}
