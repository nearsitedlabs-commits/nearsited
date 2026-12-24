"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { OLD_ENQUIRIES } from "./content";
import s from "./old.module.css";

gsap.registerPlugin(Flip);

const CALLS = OLD_ENQUIRIES.filter((p) => p.group === "call").length;
/** Hand-placed: left %, top %, tilt. Reads as a pile, but every name can be read. */
const PILE: [number, number, number][] = [
  [1, 1, -4], [35, 4, 3], [66, 0, -2], [6, 24, 3], [40, 27, -3], [65, 23, 4],
  [0, 48, -2], [31, 51, 4], [64, 47, -4], [5, 73, 3], [37, 75, -2], [66, 71, 3],
];
const LABELS = [
  { group: "call", title: "Call today", text: "" },
  { group: "later", title: "Still deciding", text: "One more message, then it stops." },
  { group: "leave", title: "Said no, or didn’t answer", text: "Left alone." },
] as const;
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const all = (root: HTMLElement, selector: string) => gsap.utils.toArray<HTMLElement>(selector, root);

/** Home hero: a pile of people who never joined. Each is asked again, then the pile sorts itself. */
export function OldEnquiries() {
  const pad = useRef<HTMLDivElement>(null);
  const run = useRef<gsap.core.Timeline | null>(null);
  const [status, setStatus] = useState("never joined");
  const [count, setCount] = useState(OLD_ENQUIRIES.length);
  const [after, setAfter] = useState(false);

  const ask = (root: HTMLElement, value: boolean) => all(root, "[data-slip]").forEach((el) => { el.dataset.asked = String(value); });

  const arrange = (sorted: boolean, duration: number) => {
    const root = pad.current;
    if (!root) return;
    const slips = all(root, "[data-slip]");
    Flip.killFlipsOf(slips);
    const state = Flip.getState(slips);
    root.dataset.sorted = String(sorted);
    if (duration) Flip.from(state, { duration, ease: "power2.inOut", absolute: true, stagger: 0.05 });
    if (sorted) gsap.fromTo(all(root, "[data-label]"), { opacity: 0 }, { opacity: 1, duration: duration ? 0.5 : 0, delay: duration });
  };

  const done = () => { setStatus("to call today"); setCount(CALLS); };

  const finish = (duration: number) => {
    const root = pad.current;
    if (!root) return;
    run.current?.kill();
    ask(root, true);
    setAfter(true);
    done();
    if (root.dataset.sorted !== "true") arrange(true, duration);
    gsap.set(all(root, "[data-quote]"), { clipPath: "none" });
  };

  const play = (hold: number) => {
    const root = pad.current;
    if (!root) return;
    const quotes = all(root, "[data-quote]");
    const tl = gsap.timeline({ delay: hold });
    gsap.set(quotes, { clipPath: "inset(-20% 100% -20% 0%)" });
    tl.call(() => { setAfter(true); setStatus("asked again"); setCount(0); });
    all(root, "[data-slip]").forEach((el, i) => {
      tl.call(() => { el.dataset.asked = "true"; setCount(i + 1); }, undefined, 0.5 + i * 0.26);
    });
    tl.call(() => { arrange(true, 1.3); done(); }, undefined, "+=1.1")
      .to(quotes, { clipPath: "inset(-20% -5% -20% 0%)", duration: 0.7, stagger: 0.55, ease: "none" }, "+=2");
    run.current = tl;
  };

  const reset = () => {
    const root = pad.current;
    if (!root) return;
    run.current?.kill();
    ask(root, false);
    setStatus("never joined");
    setCount(OLD_ENQUIRIES.length);
    setAfter(false);
    if (root.dataset.sorted === "true") arrange(false, still() ? 0 : 0.9);
  };

  // Plays once, when the pile is properly in view.
  useEffect(() => {
    const root = pad.current;
    if (!root) return;
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watch.disconnect();
      if (still()) finish(0);
      else play(1.8);
    }, { threshold: 0.4 });
    watch.observe(root);
    return () => { watch.disconnect(); run.current?.kill(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only touches refs, and must run once
  }, []);

  return (
    <section className={s.wrap} aria-label="A pile of old enquiries, before and after they are asked again">
      <div className={s.pad} ref={pad} data-sorted="false">
        <div className={s.head}>
          <h2>Old enquiries</h2>
          <p><b>{count}</b> {status}</p>
        </div>
        <ul className={s.list}>
          {LABELS.map((l, i) => (
            <li key={l.group} className={s.label} data-label style={{ order: i * 2 + 1 }}><b>{l.title}.</b> {l.text}</li>
          ))}
          {OLD_ENQUIRIES.map((p, i) => (
            <li
              key={p.name}
              className={s.item}
              data-slip
              data-asked="false"
              data-group={p.group}
              style={{ "--x": `${PILE[i][0]}%`, "--y": `${PILE[i][1]}%`, "--r": `${PILE[i][2]}deg` } as React.CSSProperties}
            >
              <div className={s.slip}>
                <b>{p.name}</b>
                <span className={s.asked}>{p.asked}</span>
                {p.quote && <span className={s.quote} data-quote>“{p.quote}”</span>}
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className={s.switch} role="group" aria-label="Compare the pile">
        <button type="button" aria-pressed={!after} onClick={reset}>Now</button>
        <button type="button" aria-pressed={after} onClick={() => (still() ? finish(0) : after ? finish(0.9) : play(0.2))}>After we ask again</button>
      </div>
      <p className={s.note}>Made-up names and replies.</p>
    </section>
  );
}
