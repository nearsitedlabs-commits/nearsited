"use client";

import { useState } from "react";
import { nameOf, nextStep } from "@/lib/desk/engine";
import { clockText, money, shortDate, SLOTS } from "@/lib/desk/institute";
import type { Desk, Stage, Student } from "@/lib/desk/types";
import type { DeskActions } from "./useDesk";
import s from "./demo.module.css";

const STAGES: Record<Stage, string> = { asking: "Deciding", joining: "Seat held, not paid", enrolled: "Joined", finished: "Finished", quiet: "Went quiet", no: "Said no", stopped: "Asked us to stop" };
const REASONS = { fee: "The fee", timing: "The timing", elsewhere: "Went elsewhere", other: "Didn’t say" };
type Props = { desk: Desk } & Pick<DeskActions, "reply" | "done" | "hand" | "mark">;

function Card({ student: x, desk, reply, done, hand, mark }: Props & { student: Student }) {
  const [draft, setDraft] = useState("");
  const course = desk.institute.courses.find((c) => c.id === x.course)?.name;
  const paid = x.payments.reduce((sum, p) => sum + (p.paid ? p.amount : 0), 0);
  const total = x.payments.reduce((sum, p) => sum + p.amount, 0);
  const rows: [string, string | undefined | false][] = [
    ["Course", course],
    ["Class", x.slot && SLOTS[x.slot].label[0].toUpperCase() + SLOTS[x.slot].label.slice(1)],
    ["Starts", x.start ? shortDate(x.start) : undefined],
    ["Email", x.email],
    ["Goal", x.goal],
    ["Paid", total > 0 && `${money(paid)} of ${total.toLocaleString("en-GB")}`],
    ["Why not", x.stage === "no" && REASONS[x.reason ?? "other"]],
    ["What’s next", nextStep(desk, x)],
  ];
  return (
    <div className={s.card}>
      <dl>{rows.map(([k, v]) => v && <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      {x.needs.length > 0 && <ul className={s.needs}>{x.needs.map((n) => <li key={n.what}><span>{n.what}</span><button type="button" onClick={() => done(x.id, n.what)}>Done</button></li>)}</ul>}
      {x.stage === "enrolled" && x.start && x.start < desk.now && (
        <p className={s.came}><span>First class</span>
          <button type="button" aria-pressed={x.came === "yes"} onClick={() => mark(x.id, "yes")}>Came</button>
          <button type="button" aria-pressed={x.came === "no"} onClick={() => mark(x.id, "no")}>Missed it</button>
        </p>
      )}
      <details className={s.past}>
        <summary>Read the chat</summary>
        <ol>{x.messages.map((m, i) => <li key={i} data-from={m.from}><b>{m.from === "student" ? nameOf(x) : m.from === "team" ? "Your team" : "System"}</b> <time>{shortDate(m.at)}, {clockText(m.at)}</time><span dir="auto">{m.english ?? m.text}</span></li>)}</ol>
      </details>
      <form className={s.write} onSubmit={(e) => { e.preventDefault(); if (draft.trim()) { reply(x.id, draft); setDraft(""); } }}>
        <label className={s.hidden} htmlFor={`reply-${x.id}`}>Answer {nameOf(x)} as the team</label>
        <input id={`reply-${x.id}`} value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={600} placeholder="Answer as the team" autoComplete="off" enterKeyHint="send" />
        <button type="submit" aria-disabled={!draft.trim()}>Send</button>
      </form>
      <button type="button" className={s.hand} onClick={() => hand(x.id, !x.handed)}>{x.handed ? "Hand back to the system" : "Take over this chat"}</button>
    </div>
  );
}

/** What the team sees: who needs a person first, then everyone else. */
export function Team(props: Props) {
  const { desk } = props;
  const [open, setOpen] = useState<string | null>(null);
  const talked = desk.students.filter((x) => x.messages.length);
  const waiting = talked.filter((x) => x.needs.length).sort((a, b) => b.needs[0].since - a.needs[0].since);
  const rest = talked.filter((x) => !x.needs.length).sort((a, b) => b.messages[b.messages.length - 1].at - a.messages[a.messages.length - 1].at);
  const row = (x: Student) => (
    <li key={x.id} data-you={x.id === "you" || undefined}>
      <button type="button" className={s.row} aria-expanded={open === x.id} onClick={() => setOpen(open === x.id ? null : x.id)}>
        <b>{nameOf(x)}{x.id === "you" && x.name ? " (you)" : ""}</b>
        <span>{x.needs[0]?.what ?? STAGES[x.stage]}{x.needs.length > 1 ? `, and ${x.needs.length - 1} more` : ""}</span>
      </button>
      {open === x.id && <Card student={x} {...props} />}
    </li>
  );
  return (
    <div className={s.team}>
      <h2 className={s.title}>What your team sees</h2>
      <h3>Needs a person <span>{waiting.length}</span></h3>
      {waiting.length ? <ul className={s.list}>{waiting.map(row)}</ul> : <p className={s.none}>Nobody is waiting for you.</p>}
      <h3>The system has these <span>{rest.length}</span></h3>
      <ul className={s.list}>{rest.map(row)}</ul>
    </div>
  );
}
