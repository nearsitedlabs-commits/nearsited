"use client";

import { useState } from "react";
import { CONTACT, PARTS } from "./content";
import shared from "./site.module.css";
import s from "./parts.module.css";

/** Tick the parts you need. The WhatsApp message is written from the ticks. */
export function Parts({ title, intro }: { title: string; intro: string }) {
  const [picked, setPicked] = useState<string[]>([]);
  const whole = picked.length === 0 || picked.length === PARTS.length;
  const names = PARTS.filter((p) => picked.includes(p.name)).map((p) => p.name);
  const message = `${intro} ${whole ? "We’d like to talk about the full system." : `We’d like to talk about: ${names.join(", ")}.`}`;
  const toggle = (name: string) => setPicked((p) => (p.includes(name) ? p.filter((n) => n !== name) : [...p, name]));
  return (
    <section className={s.section} id="parts" aria-labelledby="parts-title">
      <div className={s.top}>
        <h2 id="parts-title">{title}</h2>
        <p>Tick the ones that take up your team’s day. You can add the others later.</p>
      </div>
      <div>
        <div className={s.list} role="group" aria-label="Parts of the system">
          {PARTS.map((p) => (
            <label key={p.name} data-on={picked.includes(p.name)}>
              <input type="checkbox" checked={picked.includes(p.name)} onChange={() => toggle(p.name)} />
              <span><b>{p.name}</b>{p.text}</span>
            </label>
          ))}
        </div>
        <a className={shared.button} href={`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">
          {whole ? "Ask about the full system" : `Ask about ${picked.length === 1 ? "this part" : `these ${picked.length} parts`}`}
        </a>
        <p className={s.note}>Opens WhatsApp with your list written out.</p>
      </div>
    </section>
  );
}
