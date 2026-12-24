"use client";

import { useEffect, useRef, useState } from "react";
import { askAgain, type Copy, OLD_LIST } from "./example";
import { ExampleChat } from "./ExampleChat";
import { ReportPage } from "./Report";
import shared from "./site.module.css";
import s from "./example.module.css";

const TOTAL = OLD_LIST.length;
const count = (group: string) => OLD_LIST.filter((p) => p.group === group).length;

/** /example: ask the old list again, play the student who replies, then read the owner's Monday page. */
export function Example({ name, course }: { name: string; course: string }) {
  const [back, setBack] = useState(0);
  const [copy, setCopy] = useState<Copy>({});
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const stop = () => { if (timer.current) clearInterval(timer.current); };
  useEffect(() => stop, []);

  const ask = () => {
    if (back) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setBack(TOTAL); return; }
    setBack(1);
    timer.current = setInterval(() => setBack((n) => { if (n + 1 >= TOTAL) stop(); return n + 1; }), 1100);
  };

  const priya = !copy.todo ? "Priya: finish her chat above" : copy.todo === "Nothing yet" ? "Priya: not yet, ask in 3 days" : `Priya: ${copy.todo[0].toLowerCase()}${copy.todo.slice(1)}`;

  return (
    <>
      <section className={s.part} data-tone="first" aria-labelledby="old-title">
        <h2 id="old-title">First, ask them again</h2>
        <p>{TOTAL} people asked about a {course} course this year and never joined.</p>
        <div className={s.sent}><b>The message Priya gets</b><p>{askAgain(name, course)}</p></div>
        <div className={s.act} aria-live="polite">
          {back < TOTAL
            ? <button type="button" className={shared.button} onClick={ask} aria-disabled={back > 0}>{back ? "Replies are coming in" : `Ask all ${TOTAL} again`}</button>
            : <p>All {TOTAL} asked. {count("call")} want to talk.</p>}
        </div>
        <ul className={s.old}>
          {OLD_LIST.map((p, i) => (
            <li key={p.name} data-on={i < back} data-group={p.group}>
              <div className={s.who2}><b>{p.name}</b><span>Asked in {p.asked}. {p.why}.</span></div>
              <div className={s.back}><div><p><b>{p.reply}</b>{p.next}</p></div></div>
            </li>
          ))}
        </ul>
        {back === TOTAL && <p className={s.act}><a href="#priya">See how Priya’s chat goes</a></p>}
      </section>

      <section className={s.part} data-tone="white" id="priya" aria-labelledby="priya-title">
        <h2 id="priya-title">Then answer the ones who reply</h2>
        <p>Tap what Priya says. Your counsellor’s copy fills in as you go.</p>
        <ExampleChat name={name} course={course} copy={copy} setCopy={setCopy} />
      </section>

      <section className={s.part} aria-labelledby="monday-title">
        <h2 id="monday-title">On Monday, you get one page</h2>
        <p>It tells you who to call, who’s still deciding and who said no.</p>
        <ReportPage
          heading="Old enquiries"
          total={TOTAL}
          totalLabel="people asked again"
          groups={[
            { key: "joined", count: count("call"), label: "want to talk", text: "Your counsellors call them today." },
            { key: "deciding", count: count("later"), label: "not yet", text: "Grace said March. Dev gets one reminder." },
            { key: "no", count: count("no"), label: "said no", text: "Hana isn’t messaged again." },
          ]}
          notes={[
            { title: "Call list", lines: [priya, "Omar: wants to pay in two parts", "Sam: wants an evening class"] },
            { title: "Worth knowing", lines: ["If all 3 join, that’s AED 4,200 in fees at AED 1,400 each."] },
          ]}
          sample="Made-up people and numbers."
        />
      </section>
    </>
  );
}
