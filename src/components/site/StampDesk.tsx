"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { DESK_JOBS } from "./content";
import s from "./stamp.module.css";

/** Resting angles, so the piles look handled. */
const LEAN = [-3, 2.5, -1.5, 4, 1.5, -4, 3, -2];
/** Seconds given to each job. Slow enough to read the slip and the result. */
const BEAT = 5.1;
const START = "Five jobs came in. See where they go.";
const END = "Three are done. Two need you.";

/** Hero: each job slides under the stamp, then lands in Done or Needs you. */
export function StampDesk() {
  const stage = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const [caption, setCaption] = useState(START);
  const [outcome, setOutcome] = useState("");
  const [landed, setLanded] = useState(0);
  const [status, setStatus] = useState<"playing" | "paused" | "ended">("paused");

  useEffect(() => {
    const root = stage.current;
    if (!root) return;
    const cell = (name: string) => root.querySelector<HTMLElement>(`[data-cell="${name}"]`)!;
    const slips = gsap.utils.toArray<HTMLElement>("[data-slip]", root);
    const stamp = root.querySelector<HTMLElement>("[data-stamp]")!;
    // At rest the stamp sits just above the slip, so it never covers the words.
    const rest = () => -(slips[0].offsetHeight + 4);
    gsap.set(stamp, { y: rest(), rotation: -5 });
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const build = (progress: number, play: boolean) => {
      timeline.current?.kill();
      const from = cell("in");
      const to = (name: string) => ({ x: cell(name).offsetLeft - from.offsetLeft, y: cell(name).offsetTop - from.offsetTop });
      const desk = to("desk");
      const piles = { done: 0, you: 0 };
      gsap.set(slips, { clearProps: "transform,zIndex" });
      gsap.set(stamp, { y: rest(), rotation: -5 });
      const tl = gsap.timeline({ paused: true, onComplete: () => { setCaption(END); setStatus("ended"); } });
      tl.call(() => { setCaption(START); setOutcome(""); setLanded(0); }, undefined, 0);

      DESK_JOBS.forEach((job, i) => {
        const slip = slips[i];
        const mark = slip.querySelector("[data-mark]");
        const pile = job.needsYou ? "you" : "done";
        const depth = piles[pile]++;
        const tray = to(pile);
        const at = 0.8 + i * BEAT;
        gsap.set(slip, { x: 0, y: -i * 3, rotation: LEAN[i], zIndex: DESK_JOBS.length - i });
        gsap.set(mark, { opacity: 0 });
        slip.dataset.stamped = "false";
        // Slide over, leave time to read it, stamp, leave time to read the result, file it.
        tl.set(slip, { zIndex: 40 }, at)
          .to(slip, { x: desk.x, duration: 0.8, ease: "power2.inOut" }, at)
          .to(slip, { y: desk.y, rotation: 0, duration: 0.8, ease: "power2.inOut" }, at)
          .to(stamp, { y: rest() - 14, duration: 0.3, ease: "power2.out" }, at + 1.65)
          .to(stamp, { y: 0, rotation: 0, duration: 0.2, ease: "power3.in" }, at + 1.95)
          .set(mark, { opacity: 1 }, at + 2.15)
          .call(() => { slip.dataset.stamped = "true"; setOutcome(job.outcome); }, undefined, at + 2.15)
          .to(slip, { y: desk.y + 5, scale: 0.975, duration: 0.06 }, at + 2.15)
          .to(slip, { y: desk.y, scale: 1, duration: 0.4, ease: "elastic.out(1, 0.5)" }, at + 2.21)
          .to(stamp, { y: rest(), rotation: -5, duration: 0.6, ease: "power2.out" }, at + 2.45)
          .call(() => setOutcome(""), undefined, at + 4.35)
          .to(slip, { x: tray.x, duration: 0.85, ease: "power2.inOut" }, at + 4.4)
          .to(slip, { y: tray.y + depth * 9, rotation: LEAN[(i + 3) % 8], duration: 0.85, ease: "power2.inOut" }, at + 4.4)
          .set(slip, { zIndex: 10 + i }, at + 5.25)
          .call(() => setLanded(i + 1), undefined, at + 5.15);
      });
      tl.to({}, { duration: 0.6 });
      timeline.current = tl;
      if (progress > 0) tl.progress(progress, false);
      if (play) { tl.play(); setStatus("playing"); }
    };

    let width = root.offsetWidth;
    let started = false;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || started) return;
      started = true;
      seen.disconnect();
      build(still ? 1 : 0, !still);
    }, { threshold: 0.3 });
    seen.observe(root);
    const sized = new ResizeObserver(() => {
      if (!started || root.offsetWidth === width) return;
      width = root.offsetWidth;
      build(timeline.current?.progress() ?? 0, timeline.current?.isActive() ?? false);
    });
    sized.observe(root);
    return () => { seen.disconnect(); sized.disconnect(); timeline.current?.kill(); };
  }, []);

  const toggle = () => {
    const tl = timeline.current;
    if (!tl) return;
    if (status === "playing") { tl.pause(); setStatus("paused"); return; }
    if (status === "ended") {
      gsap.utils.toArray<HTMLElement>("[data-slip]", stage.current).forEach((el) => { el.dataset.stamped = "false"; });
      tl.restart();
    } else tl.play();
    setStatus("playing");
  };

  const waiting = DESK_JOBS.slice(0, landed).filter((j) => j.needsYou).length;

  return (
    <section className={s.wrap} aria-label="How jobs are handled">
      <div className={s.bar}>
        <p className={s.caption}>{caption}</p>
        <button type="button" onClick={toggle}>{status === "playing" ? "Pause" : status === "ended" ? "Run it again" : "Play"}</button>
      </div>
      <div className={s.stage} ref={stage}>
        <div className={s.cell} data-cell="in"><p>Came in</p></div>
        <div className={s.cell} data-cell="desk"><p>We handle it</p><span className={s.outcome}>{outcome}</span></div>
        <div className={s.cell} data-cell="done"><p>Done <b>{landed - waiting}</b></p></div>
        <div className={s.cell} data-cell="you"><p>Needs you <b>{waiting}</b></p></div>
        <div className={s.layer} aria-hidden="true">
          {DESK_JOBS.map((job, i) => (
            <div
              key={job.kind}
              className={s.slip}
              data-slip
              data-you={job.needsYou ?? false}
              style={{ zIndex: DESK_JOBS.length - i, transform: `translateY(${-i * 3}px) rotate(${LEAN[i]}deg)` }}
            >
              <p className={s.kind}>{job.kind}</p>
              <p className={s.text}>{job.text}</p>
              <span className={s.mark} data-mark>{job.needsYou ? "Needs you" : "Done"}</span>
            </div>
          ))}
        </div>
        <div className={s.stampSlot} aria-hidden="true">
          <svg data-stamp className={s.stamp} viewBox="0 0 120 120">
            <path d="M60 4c15 0 24 10 24 23 0 14-11 18-11 36v11H47V63c0-18-11-22-11-36C36 14 45 4 60 4Z" />
            <path d="M22 74h76a8 8 0 0 1 8 8v18H14V82a8 8 0 0 1 8-8Z" />
            <path className={s.pad} d="M18 104h84v10H18z" />
          </svg>
        </div>
      </div>
      <ul className={s.spoken}>
        {DESK_JOBS.map((job) => <li key={job.kind}>{job.kind}: {job.text}. {job.outcome}</li>)}
      </ul>
    </section>
  );
}
