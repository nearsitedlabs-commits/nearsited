"use client";

import { useEffect, useRef, useState } from "react";
import { NIGHT_LENGTH, type NightMessage } from "./content";
import s from "./site.module.css";

const PLAY_MS = 20000;
const TICKS = ["6pm", "9pm", "12am", "3am", "6am", "9am"];
/** Hand-placed so the slips look dropped on a desk, not dealt from a machine. */
const TILT = [-3, 2, -1.5, 3.5, 2.5, -2.5, 1.5, -3.5];

function clock(minutes: number) {
  const total = (18 * 60 + Math.round(minutes)) % 1440;
  const hour = Math.floor(total / 60);
  return `${hour % 12 || 12}:${String(total % 60).padStart(2, "0")} ${hour < 12 ? "am" : "pm"}`;
}

function summary(night: NightMessage[], count: number, minutes: number, helped: boolean) {
  if (count === 0) return "The front desk has just gone home.";
  if (helped) {
    const urgent = night.slice(0, count).filter((m) => m.first).length;
    const all = count === 1 ? "1 message, answered." : `${count} messages, all answered.`;
    if (!urgent) return `${all} Nothing urgent so far.`;
    return `${all} ${urgent === 1 ? "1 person needs" : `${urgent} people need`} your team first.`;
  }
  const hours = Math.floor((minutes - night[0].at) / 60);
  const wait = hours < 1 ? "less than an hour" : hours === 1 ? "an hour" : `${hours} hours`;
  return `${count} ${count === 1 ? "person is" : "people are"} waiting. ${night[0].name} has waited ${wait}.`;
}

/** Time races through the quiet hours and slows down as each message lands. */
function pace(night: NightMessage[], minutes: number) {
  const near = night.some((m) => minutes >= m.at - 4 && minutes < m.at + 16);
  return near ? 0.3 : 1.9;
}

type NightDeskProps = { title: string; messages: NightMessage[]; label: string; sample: string };

export function NightDesk({ title, messages, label, sample }: NightDeskProps) {
  const [minutes, setMinutes] = useState(0);
  const [helped, setHelped] = useState(false);
  const [playing, setPlaying] = useState(false);
  const minutesRef = useRef(0);
  const slipsRef = useRef<HTMLUListElement>(null);
  const touched = useRef(false);

  const move = (value: number) => {
    minutesRef.current = value;
    setMinutes(value);
  };

  // The night plays once, when the slips first come into view.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = requestAnimationFrame(() => move(NIGHT_LENGTH));
      return () => cancelAnimationFrame(id);
    }
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        if (!touched.current) setPlaying(true);
      },
      { threshold: 0.12 },
    );
    if (slipsRef.current) seen.observe(slipsRef.current);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const next = Math.min(NIGHT_LENGTH, minutesRef.current + ((now - last) / PLAY_MS) * NIGHT_LENGTH * pace(messages, minutesRef.current));
      last = now;
      move(next);
      if (next >= NIGHT_LENGTH) setPlaying(false);
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, messages]);

  const toggle = () => {
    touched.current = true;
    if (!playing && minutesRef.current >= NIGHT_LENGTH) move(0);
    setPlaying(!playing);
  };

  const choose = (value: boolean) => {
    touched.current = true;
    setHelped(value);
    // Asking for the difference before the night is over jumps to the morning.
    if (minutesRef.current < messages[0].at) move(NIGHT_LENGTH);
  };

  const arrived = messages.filter((m) => m.at <= minutes).length;
  const dark = minutes > 60 && minutes < 745;
  const text = summary(messages, arrived, minutes, helped);

  return (
    <div className={s.night} data-dark={dark} data-helped={helped}>
      <section className={s.desk} id="night" aria-label={label}>
        <h2>{title}</h2>
        <div className={s.time}>
          <p className={s.clock} aria-hidden="true">{clock(Math.floor(minutes / 5) * 5)}</p>
          <div className={s.status}>
            <p className={s.summary}>{text}</p>
            <div className={s.switch} role="group" aria-label="Compare the night">
              <button type="button" aria-pressed={!helped} onClick={() => choose(false)}>Nobody replying</button>
              <button type="button" aria-pressed={helped} onClick={() => choose(true)}>With NearSited Labs</button>
            </div>
          </div>
        </div>

        <div className={s.scrub}>
          <button type="button" className={s.play} onClick={toggle}>
            {playing ? "Pause" : minutes >= NIGHT_LENGTH ? "Replay" : "Play"}
          </button>
          <div className={s.track}>
            <input
              type="range"
              min={0}
              max={NIGHT_LENGTH}
              step={5}
              value={Math.round(minutes)}
              aria-label="Time of night"
              aria-valuetext={`${clock(minutes)}. ${text}`}
              onChange={(e) => {
                touched.current = true;
                setPlaying(false);
                move(Number(e.target.value));
              }}
            />
            <div className={s.ticks} aria-hidden="true">{TICKS.map((t) => <span key={t}>{t}</span>)}</div>
          </div>
        </div>

        <ul className={s.slips} ref={slipsRef}>
          {messages.map((m, i) => {
            const here = m.at <= minutes;
            return (
              <li
                key={m.name}
                className={s.slip}
                data-here={here}
                data-first={m.first ?? false}
                aria-hidden={!here}
                style={{ "--tilt": `${TILT[i]}deg`, "--i": i } as React.CSSProperties}
              >
                <p className={s.under} aria-hidden={!helped}>{m.result}</p>
                <div className={s.sheet}>
                  <p className={s.slipHead}><span>{m.name}</span><span>{clock(m.at)}</span></p>
                  <p className={s.hand}>{m.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
        <p className={s.note}>{sample}</p>
      </section>
    </div>
  );
}
