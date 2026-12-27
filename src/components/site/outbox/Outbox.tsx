"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Batch, Letter, Reply, State } from "@/lib/outbox/rules";
import { openLink, type Opened } from "./link";
import s from "./outbox.module.css";

type Look = {
  mailbox: "ready" | "no-password" | "wrong-password" | "unreadable"; closed: string | null; left: number; blocked: Record<string, string>;
  answers: (Reply & { to: string })[]; written: number; batch: Batch | null; running: boolean;
};
const STEP = ["First email", "Second email", "Last email"];
const WORD: Record<State, string> = { waiting: "Waiting", sending: "Sending now", sent: "Sent", failed: "Didn’t go", unsure: "Not sure it went", skipped: "Skipped" };
const time = (at: number) => new Date(at).toLocaleString("en-GB", { timeZone: "Asia/Dubai", weekday: "short", hour: "2-digit", minute: "2-digit" });
const emails = (n: number) => `${n} ${n === 1 ? "email" : "emails"}`;

export function Outbox() {
  const [opened, setOpened] = useState<Opened | null | undefined>(undefined);
  const [look, setLook] = useState<Look | null>(null);
  const [off, setOff] = useState<Record<string, boolean>>({});
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const [mine, setMine] = useState(false);
  const [test, setTest] = useState({ to: "", said: "" });
  const top = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const read = () => void openLink(window.location.hash).then(setOpened);
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  const key = opened?.key;
  const ask = useCallback(async (body: object): Promise<Record<string, unknown>> => {
    let r: Response;
    try { r = await fetch("/api/outbox", { method: "POST", headers: { "Content-Type": "application/json", "x-outbox-key": key ?? "" }, body: JSON.stringify(body) }); }
    catch { throw new Error("Couldn’t reach the site. Check your connection, then try again."); }
    if (r.status === 404) throw new Error("This link isn’t valid. Open it again from the control app.");
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error ?? "Something went wrong. Reload the page before you try again.");
    return data;
  }, [key]);

  const refresh = useCallback(async (letters: Letter[]) => {
    setProblem("");
    try { setLook((await ask({ do: "look", letters })) as unknown as Look); }
    catch (e) { setProblem((e as Error).message); }
  }, [ask]);

  const letters = opened?.letters;
  useEffect(() => { if (letters) void refresh(letters); }, [letters, refresh]);

  // While emails are going out, look every four seconds. The sending itself doesn't need this page.
  const live = Boolean(look?.running);
  useEffect(() => {
    if (!live || !letters) return;
    const timer = setInterval(async () => {
      try {
        const now = (await ask({ do: "status" })) as unknown as Pick<Look, "batch" | "running">;
        if (now.running) setLook((l) => l && { ...l, ...now }); else { setMine(true); await refresh(letters); top.current?.focus(); }
      } catch { /* the next look may work */ }
    }, 4000);
    return () => clearInterval(timer);
  }, [live, letters, ask, refresh]);

  if (opened === undefined) return <main className={s.main}><p>Opening…</p></main>;
  if (!opened) return <main className={s.main}><h1>Open this from the control app</h1><p>This page needs the link behind “Review and send” on the Today tab.</p></main>;
  if (!look) return <main className={s.main}><h1>{problem ? "Couldn’t open the outbox" : "Checking for replies…"}</h1>{problem && <><p role="alert">{problem}</p><button className={s.plain} onClick={() => void refresh(opened.letters)}>Try again</button></>}</main>;

  const rows = look.running || mine ? look.batch?.rows ?? [] : [];
  const free = opened.letters.filter((l) => !look.blocked[l.id]);
  const picked = free.filter((l) => !off[l.id]);
  const over = picked.length - look.left;
  const shown = rows.length ? opened.letters.filter((l) => look.blocked[l.id] !== "Already sent") : opened.letters;
  const no = look.mailbox === "no-password" ? "Maya’s mailbox password isn’t saved on the site yet, so nothing can go out." : look.mailbox === "wrong-password" ? "Lark didn’t accept the password saved on the site, so nothing can go out. Copy it again from Lark into Vercel, then redeploy." : look.closed ?? (over > 0 ? (look.left ? `Only ${look.left} more can go today. Untick ${over}.` : "Today’s limit is reached. The rest wait until tomorrow.") : null);
  const went = rows.filter((r) => r.state === "sent").length, missed = rows.filter((r) => r.state !== "sent" && r.state !== "waiting");

  const send = async () => {
    setBusy(true); setProblem("");
    try { const begun = (await ask({ do: "send", letters: picked })) as unknown as Pick<Look, "batch" | "running">; setLook({ ...look, ...begun }); setMine(true); top.current?.focus(); window.scrollTo(0, 0); }
    catch (e) { setProblem((e as Error).message); }
    setBusy(false);
  };
  const stop = async () => { setBusy(true); try { await ask({ do: "stop" }); } catch (e) { setProblem((e as Error).message); } setBusy(false); };
  const tryOut = async (e: React.FormEvent) => {
    e.preventDefault(); setTest((t) => ({ ...t, said: "Sending…" }));
    try { await ask({ do: "test", to: test.to.trim(), letter: opened.letters[0] }); setTest((t) => ({ ...t, said: "Sent. Check that inbox, and the spam folder." })); }
    catch (err) { setTest((t) => ({ ...t, said: (err as Error).message })); }
  };

  return (
    <main className={s.main}>
      <h1 ref={top} tabIndex={-1}>{look.running ? `Sending: ${went} of ${rows.length}` : mine ? `${went} of ${rows.length} sent` : free.length ? `${emails(free.length)} to approve` : "Nothing to send"}</h1>

      {look.running && <><p>One goes out about every 20 seconds. You can close this page, they keep going.</p><button className={s.plain} disabled={busy} onClick={stop}>Stop sending</button></>}
      {!look.running && mine && look.batch?.stopped && <p>{look.batch.stopped}</p>}
      {!look.running && mine && went > 0 && <p>{missed.length || look.batch?.stopped ? "In the control app, mark only the ones that say Sent." : "Now go back to the control app and tap “Mark as sent”."}</p>}
      {problem && <p role="alert" className={s.alert}>{problem}</p>}
      {look.mailbox === "unreadable" && <p className={s.alert}>Couldn’t read Maya’s inbox. First emails can still go. Second and last emails won’t, because someone may have replied.</p>}

      {rows.length > 0 && <ul className={s.rows} aria-live="polite">{rows.map((r) => <li key={r.id} data-state={r.state}><span>{r.name}</span><b>{WORD[r.state]}{r.note ? `: ${r.note}` : ""}</b></li>)}</ul>}

      {look.answers.length > 0 && !look.running && (
        <section className={s.replies}>
          <h2>What came back</h2>
          <ul>{look.answers.map((a) => <li key={a.to}><b>{a.name}</b> {a.kind === "reply" ? "replied" : a.kind === "bounced" ? "didn’t get it: the address doesn’t work" : "sent an automatic reply"}<br /><span>{time(a.at)}{a.kind === "reply" ? `, ${a.subject || "no subject"}` : ""}</span></li>)}</ul>
          <p>Read and answer them in Maya’s mailbox in Lark.</p>
        </section>
      )}

      {!look.running && shown.length > 0 && (
        <>
          <ul className={s.letters}>
            {shown.map((l) => {
              const why = look.blocked[l.id];
              return (
                <li key={l.id} data-off={why || off[l.id] ? "" : undefined}>
                  <label><input type="checkbox" checked={!why && !off[l.id]} disabled={Boolean(why)} onChange={(e) => { const on = e.target.checked; setOff((o) => ({ ...o, [l.id]: !on })); }} /><span><b>{l.name}</b><span>{why ?? l.to}</span></span></label>
                  <details><summary>{l.subject}</summary><p className={s.kind}>{STEP[l.step]}</p><p className={s.text}>{l.text}</p></details>
                </li>
              );
            })}
          </ul>
          {free.length > 0 && <p>To change the words, edit the message in the control app and open this page again.</p>}
          <details className={s.test}><summary>Send yourself a test first</summary>
            <form onSubmit={tryOut}><label htmlFor="test-to">Your email address</label><input id="test-to" type="email" required autoComplete="email" value={test.to} onChange={(e) => { const to = e.target.value; setTest({ to, said: "" }); }} /><button className={s.plain}>Send test</button><p role="status">{test.said}</p></form>
          </details>
          {free.length > 0 && <div className={s.bar}>{no && <p>{no}</p>}<button className={s.go} disabled={Boolean(no) || !picked.length || busy} onClick={send}>{busy ? "Starting…" : picked.length ? `Approve and send ${picked.length}` : "Tick at least one"}</button></div>}
        </>
      )}
    </main>
  );
}
