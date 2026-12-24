"use client";

import { useState } from "react";
import { nameOf, week } from "@/lib/desk/engine";
import { clockText, dateText, money } from "@/lib/desk/institute";
import type { Desk } from "@/lib/desk/types";
import { ReportPage } from "../Report";
import { Chat } from "./Chat";
import { Setup } from "./Setup";
import { Team } from "./Team";
import { useDesk, type Details } from "./useDesk";
import s from "./demo.module.css";

const TABS = [["student", "Student"], ["team", "Team"], ["monday", "Monday page"]] as const;
const people = (n: number) => `${n} ${n === 1 ? "person" : "people"}`;
const names = (list: string[]) => (list.length > 3 ? `${list.slice(0, 3).join(", ")} and ${list.length - 3} more` : list.join(", ").replace(/, (?=[^,]*$)/, " and "));

function Monday({ desk }: { desk: Desk }) {
  const seen = { ...desk, students: desk.students.filter((x) => x.messages.length) };
  const w = week(seen);
  const why = [[w.reasons.fee, "because of the fee"], [w.reasons.timing, "because of the timing"], [w.reasons.elsewhere, "went elsewhere"], [w.reasons.other, "didn’t say why"]].filter(([n]) => n).map(([n, t]) => `${n} ${t}`).join(", ");
  return (
    <ReportPage
      heading="Everyone so far"
      total={w.asked}
      totalLabel="people asked about a course"
      groups={[
        { key: "joined", count: w.joined, label: "joined", text: w.back ? `${w.back} of them came back after a follow-up.` : "" },
        { key: "deciding", count: w.deciding, label: "still deciding", text: "Each one has a next message and a date." },
        { key: "no", count: w.gone + w.quiet, label: "said no or went quiet", text: [why, w.quiet ? `${w.quiet} never answered` : ""].filter(Boolean).join(", ") + "." },
      ]}
      notes={[
        { title: "Waiting for a person", lines: [w.call.length ? names(w.call) : "Nobody"] },
        { title: "Fees", lines: [`${money(w.paid)} came in. ${w.late.length ? `${names(w.late.map((x) => x.name))} ${w.late.length === 1 ? "is" : "are"} late.` : "Nobody is late."}`] },
        { title: "First classes", lines: [`${people(w.came)} came, ${w.missed} missed it`] },
        { title: "To sign", lines: [names(seen.students.filter((x) => x.needs.some((n) => n.what.includes("certificate"))).map(nameOf)) || "No certificates waiting"] },
      ]}
      sample="Counted from the same list your team sees. The people are made up."
    />
  );
}

export function Demo({ start }: { start: Details }) {
  const [details, setDetails] = useState(start);
  const [setup, setSetup] = useState(false);
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("student");
  const d = useDesk(details);
  const { desk } = d;
  const waiting = desk?.students.filter((x) => x.needs.length).length ?? 0;
  return (
    <section className={s.demo} aria-label="The demo">
      <div className={s.bar}>
        <p>{desk ? <>It’s <b>{dateText(desk.now)}, {clockText(desk.now)}</b> at {desk.institute.name}.</> : "Opening the desk…"}</p>
        <div>
          <button type="button" aria-expanded={setup} onClick={() => setSetup(!setup)}>Use your own prices</button>
          <button type="button" onClick={() => d.restart(details)}>Start again</button>
        </div>
      </div>
      {setup && <Setup details={details} onUse={(next) => { setDetails(next); setSetup(false); setTab("student"); }} />}
      <div className={s.tabs} role="group" aria-label="Whose view">
        {TABS.map(([id, label]) => <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}>{label}{id === "team" && waiting > 0 && <span aria-label={`, ${waiting} waiting`}>{waiting}</span>}</button>)}
      </div>
      {!desk && <div className={s.wait} />}
      {desk && (
        <div className={s.board} data-tab={tab}>
          <div className={s.pane} data-pane="student"><Chat desk={desk} typing={d.typing} write={d.write} pay={d.pay} skip={d.skip} /></div>
          <div className={s.pane} data-pane="team"><Team desk={desk} reply={d.reply} done={d.done} hand={d.hand} mark={d.mark} /></div>
          <div className={s.pane} data-pane="monday">
            <h2 className={s.big}>And on Monday, one page</h2>
            <Monday desk={desk} />
          </div>
        </div>
      )}
      <p className={s.note}>No real messages are sent, and closing the page clears the demo. Google’s AI helps read what you type, so please don’t use real people’s details. Every fee and date comes from the price list, never from the AI.</p>
      {d.owner && d.by && <p className={s.note}><b>Only you see this line:</b> {d.by === "ai" ? "the AI is reading the messages." : "the AI didn’t answer, so the simple word rules are reading. English still works, other languages go to the team."}</p>}
    </section>
  );
}
