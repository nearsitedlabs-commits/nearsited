"use client";

import { useState } from "react";
import { CONTACT } from "./content";
import { contentFor, type Region } from "./region";
import shared from "./site.module.css";
import s from "./parts.module.css";

/** Tick the parts you need. The WhatsApp message is written from the ticks. */
export function Parts({ title, intro, region }: { title: string; intro: string; region: Region }) {
  const { PARTS, EXTRAS } = contentFor(region);
  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (name: string) => setPicked((p) => (p.includes(name) ? p.filter((n) => n !== name) : [...p, name]));
  const names = PARTS.filter((p) => picked.includes(p.name)).map((p) => p.name);
  const extra = EXTRAS.filter((p) => picked.includes(p.name)).map((p) => p.name);
  const whole = picked.length === 0 || names.length === PARTS.length;
  const wanted = whole ? `the full system${extra.length ? `, plus ${extra.join(", ")}` : ""}` : [...names, ...extra].join(", ");
  const message = `${intro} We’d like to talk about ${wanted}.`;
  const href = region === "uk" ? `mailto:${CONTACT.email}?subject=${encodeURIComponent("Help with our admin")}&body=${encodeURIComponent(message)}` : `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`;
  const row = (p: { name: string; text: string }) => (
    <label key={p.name} data-on={picked.includes(p.name)}>
      <input type="checkbox" checked={picked.includes(p.name)} onChange={() => toggle(p.name)} />
      <span><b>{p.name}</b>{p.text}</span>
    </label>
  );
  return (
    <section className={s.section} id="parts" aria-labelledby="parts-title">
      <div className={s.top}>
        <h2 id="parts-title">{title}</h2>
        <p>Tick the ones that take up your team’s day. You can add the others later.</p>
      </div>
      <div>
        <div className={s.list} role="group" aria-label="Parts of the system">
          {PARTS.map(row)}
        </div>
        <h3 className={s.more}>Built for you, if you need it</h3>
        <p className={s.moreText}>These aren’t ready-made. We agree what each one does, how long it takes and the price before you decide.</p>
        <div className={s.list} role="group" aria-label="Extra work we can build">
          {EXTRAS.map(row)}
        </div>
        <a className={shared.button} href={href} {...(region === "uk" ? {} : { target: "_blank", rel: "noopener noreferrer" })}>
          {whole ? "Ask about the full system" : `Ask about ${picked.length === 1 ? "this" : `these ${picked.length}`}`}
        </a>
        <p className={s.note}>Opens {region === "uk" ? "your email" : "WhatsApp"} with your list written out.</p>
      </div>
    </section>
  );
}
