"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { MONDAY } from "./content";
import s from "./monday.module.css";

gsap.registerPlugin(Flip);

const TEAM = MONDAY.filter((t) => t.person).length;
const SHOWN = "inset(-20% -2% -20% -2%)";
const HIDDEN = "inset(-20% 102% -20% -2%)";
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const find = (root: HTMLElement, name: string) => gsap.utils.toArray<HTMLElement>(`[data-${name}]`, root);

/** Home hero: the repeated jobs are crossed off in pen until only the ones that need a person are left. */
export function MondayList() {
  const pad = useRef<HTMLDivElement>(null);
  const run = useRef<gsap.core.Timeline | null>(null);
  const [left, setLeft] = useState(MONDAY.length);
  const [after, setAfter] = useState(false);

  /** Move between the full list and the sorted one. */
  const arrange = (sorted: boolean, duration: number) => {
    const root = pad.current;
    if (!root) return;
    const state = Flip.getState(find(root, "text"));
    root.dataset.sorted = String(sorted);
    if (duration) Flip.from(state, { duration, ease: "power2.inOut", scale: true, stagger: 0.03 });
    gsap.fromTo(find(root, "label"), { opacity: 0 }, { opacity: 1, duration: 0.5, delay: duration * 0.8 });
  };

  /** Skip straight to the finished list. */
  const finish = (duration: number) => {
    const root = pad.current;
    if (!root) return;
    run.current?.kill();
    gsap.set(find(root, "strike"), { clipPath: SHOWN });
    gsap.set(find(root, "marker"), { scaleX: 1 });
    gsap.set(find(root, "pen"), { opacity: 0 });
    setLeft(TEAM);
    setAfter(true);
    if (root.dataset.sorted !== "true") arrange(true, duration);
  };

  const play = (hold: number) => {
    const root = pad.current;
    if (!root) return;
    const pen = find(root, "pen")[0];
    const rows = find(root, "text");
    const list = root.querySelector("ol")!;
    const spot = (el: HTMLElement) => {
      const a = el.getBoundingClientRect();
      const b = list.getBoundingClientRect();
      return { x: a.left - b.left, y: a.top - b.top + a.height * 0.56, width: a.width };
    };
    setAfter(true);
    let count = MONDAY.length;
    const tl = gsap.timeline({ delay: hold });
    tl.set(pen, { ...pick(spot(rows[0])), opacity: 0 }).to(pen, { opacity: 1, duration: 0.3 });
    MONDAY.forEach((task, i) => {
      if (task.person) return;
      const at = spot(rows[i]);
      // The first two are slow, so the idea lands. The rest pick up speed.
      const slow = MONDAY.length - count < 2;
      const stroke = slow ? 0.75 : 0.45;
      tl.to(pen, { x: at.x, y: at.y, duration: slow ? 0.4 : 0.28, ease: "power2.inOut" }, slow ? "+=0.35" : "+=0.08")
        .to(pen, { x: at.x + at.width, duration: stroke, ease: "power1.inOut" })
        .fromTo(rows[i].querySelector("[data-strike]"), { clipPath: HIDDEN }, { clipPath: SHOWN, duration: stroke, ease: "power1.inOut" }, "<");
      count -= 1;
      const now = count;
      tl.call(() => setLeft(now), undefined, "<60%");
    });
    tl.to(pen, { opacity: 0, x: "+=40", y: "-=30", duration: 0.4 }, "+=0.2")
      .to(find(root, "marker"), { scaleX: 1, duration: 0.55, stagger: 0.45, ease: "power2.out" }, "<0.1")
      .call(() => arrange(true, 1.2), undefined, "+=0.7");
    run.current = tl;
  };

  const reset = () => {
    const root = pad.current;
    if (!root) return;
    run.current?.kill();
    gsap.set(find(root, "pen"), { opacity: 0 });
    gsap.to(find(root, "marker"), { scaleX: 0, duration: 0.25 });
    gsap.to(find(root, "strike"), { clipPath: HIDDEN, duration: 0.25 });
    setLeft(MONDAY.length);
    setAfter(false);
    if (root.dataset.sorted === "true") arrange(false, still() ? 0 : 0.8);
  };

  // Plays once, when the list is properly in view.
  useEffect(() => {
    const root = pad.current;
    if (!root) return;
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watch.disconnect();
      if (still()) finish(0);
      else play(1.6);
    }, { threshold: 0.45 });
    watch.observe(root);
    return () => { watch.disconnect(); run.current?.kill(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only touches refs, and must run once
  }, []);

  return (
    <section className={s.wrap} aria-label="A Monday to-do list, before and after automation">
      <div className={s.pad} ref={pad} data-sorted="false">
        <div className={s.head}>
          <h2>Monday’s list</h2>
          <p><b>{left}</b> left</p>
        </div>
        <ol className={s.rows}>
          <li className={s.label} data-label style={{ order: 1 }}>Left for your team</li>
          <li className={s.label} data-label style={{ order: 3 }}>Done for you</li>
          {MONDAY.map((t) => (
            <li key={t.text} className={t.person ? s.person : s.job}>
              <span className={s.text} data-text>
                {t.person && <i data-marker />}
                <span>{t.text}</span>
                {!t.person && (
                  <svg data-strike viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M1 7C34 3 62 9 98 5s70 4 101 1" />
                  </svg>
                )}
              </span>
            </li>
          ))}
          <li className={s.pen} data-pen aria-hidden="true">
            <svg viewBox="0 0 90 90"><path d="M3 87 9 67 68 8c4-4 10-4 14 0s4 10 0 14L23 81Z" /><path d="M9 67l14 14L3 87Z" /></svg>
          </li>
        </ol>
      </div>
      <div className={s.switch} role="group" aria-label="Compare the list">
        <button type="button" aria-pressed={!after} onClick={reset}>Your list now</button>
        <button type="button" aria-pressed={after} onClick={() => (still() ? finish(0) : after ? finish(0.8) : play(0.2))}>With NearSited Labs</button>
      </div>
    </section>
  );
}

const pick = ({ x, y }: { x: number; y: number }) => ({ x, y });
