"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { handOver, mark, needDone, newStudent, nextFor, pay, receive, skipTo, startDesk, teamSay } from "@/lib/desk/engine";
import { setPlace, withDetails } from "@/lib/desk/institute";
import type { Desk, Meaning, Student } from "@/lib/desk/types";
import type { Region } from "../region";
import { understand } from "@/lib/desk/understand";

export type Details = { name: string; courses: { name: string; fee: number }[]; region: Region };
export const YOU = "you";

const open = (details: Details): Desk => {
  const now = Date.now();
  setPlace(details.region === "uk", now);
  const desk = startDesk(now, withDetails(details.name, details.courses, details.region === "uk"));
  return { ...desk, students: [newStudent(YOU, now), ...desk.students] };
};
export const find = (desk: Desk, id: string) => desk.students.find((s) => s.id === id) as Student;

async function post(body: object, key: string | null) {
  const response = await fetch("/api/desk", { method: "POST", headers: { "Content-Type": "application/json", ...(key ? { "x-demo-key": key } : {}) }, body: JSON.stringify(body), signal: AbortSignal.timeout(9000) });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

/** The demo's memory. It lives in this browser tab and goes nowhere else. */
export function useDesk(details: Details) {
  const [desk, setDesk] = useState<Desk | null>(null);
  const [typing, setTyping] = useState(false);
  const [by, setBy] = useState<"ai" | "rules" | null>(null);
  const latest = useRef<Desk | null>(null);
  const key = useRef<string | null>(null);
  const run = useRef(0);
  const [owner, setOwner] = useState(false);
  const put = useCallback((next: Desk) => { latest.current = next; setDesk(next); }, []);
  const restart = useCallback((d: Details) => { run.current++; setTyping(false); put(open(d)); }, [put]);

  useEffect(() => {
    const url = new URL(window.location.href);
    const given = url.searchParams.get("k");
    try { if (given) localStorage.setItem("labs-demo-key", given); key.current = given ?? localStorage.getItem("labs-demo-key"); } catch { key.current = given; }
    const t = setTimeout(() => setOwner(Boolean(key.current)));
    if (given) { url.searchParams.delete("k"); window.history.replaceState(null, "", url); }
    return () => clearTimeout(t);
  }, []);
  // After the first paint, because the server doesn't know what time it is for the visitor.
  useEffect(() => { const t = setTimeout(() => restart(details)); return () => clearTimeout(t); }, [details, restart]);

  const change = useCallback((f: (d: Desk) => Desk) => { if (latest.current) put(f(latest.current)); }, [put]);

  const write = useCallback(async (raw: string) => {
    const text = raw.trim().slice(0, 600);
    const before = latest.current;
    if (!text || !before || typing) return;
    const turn = ++run.current;
    const me = find(before, YOU);
    const rules = understand(text, before.institute, me);
    // Show what the student wrote at once; the answer follows.
    const waiting = structuredClone(before);
    find(waiting, YOU).messages.push({ at: before.now, from: "student", text });
    setDesk(waiting);
    if (me.handed) { put(receive(before, YOU, text, rules)); return; }
    setTyping(true);
    const pause = new Promise((r) => setTimeout(r, 900));
    let meaning: Meaning = rules;
    try {
      const last = [...me.messages].reverse().find((m) => m.from !== "student")?.text ?? "";
      const { name, courses } = before.institute;
      const got = await post({ do: "read", text, asked: me.asked, stage: me.stage, last, name, courses: courses.map((c) => ({ name: c.name, fee: c.fee })) }, key.current);
      meaning = got.meaning;
      setBy(got.by);
    } catch { setBy("rules"); }
    const next = receive(before, YOU, text, meaning);
    const mine = find(next, YOU);
    const answer = mine.messages[mine.messages.length - 1];
    if (mine.language && answer.from === "system") {
      try { const got = await post({ do: "translate", text: answer.text, language: mine.language }, key.current); if (got.text) Object.assign(answer, { text: got.text, english: answer.text }); } catch { /* the English stays */ }
    }
    await pause;
    if (turn !== run.current) return;
    setTyping(false);
    put(next);
  }, [put, typing]);

  return {
    desk, typing, by, owner, write, restart,
    pay: () => change((d) => pay(d, YOU)),
    skip: () => change((d) => { const j = nextFor(d, YOU); return j ? skipTo(d, j.at, YOU) : d; }),
    reply: (id: string, text: string) => change((d) => teamSay(d, id, text)),
    done: (id: string, what: string) => change((d) => needDone(d, id, what)),
    hand: (id: string, person: boolean) => change((d) => handOver(d, id, person)),
    mark: (id: string, came: "yes" | "no") => change((d) => mark(d, id, came)),
  };
}
export type DeskActions = ReturnType<typeof useDesk>;
