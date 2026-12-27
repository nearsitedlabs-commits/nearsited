"use client";

import { useCallback, useEffect, useState } from "react";
import type { AnswerLook } from "@/lib/outbox/answer";
import { askOutbox, keptKey, type Draft } from "./link";
import s from "./outbox.module.css";

/** One drafted answer: read it, change it, approve it. */
export function Answer({ draft }: { draft: Draft }) {
  const [text, setText] = useState(draft.text);
  const [look, setLook] = useState<AnswerLook | null>(null);
  const [problem, setProblem] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle");
  const [copied, setCopied] = useState(false);
  const key = keptKey();

  const read = useCallback(async () => {
    if (!key) return;
    try { const found = (await askOutbox(key, { do: "read", id: draft.id })) as unknown as AnswerLook; setProblem(""); setLook(found); }
    catch (e) { setProblem((e as Error).message); }
  }, [key, draft.id]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- the state is set after the request, not during the effect
  useEffect(() => { void read(); }, [read]);

  const send = async () => {
    setState("busy"); setProblem("");
    try { await askOutbox(key ?? "", { do: "answer", id: draft.id, text }); setState("sent"); window.scrollTo(0, 0); }
    catch (e) { setProblem((e as Error).message); setState("idle"); }
  };
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied(true); } catch { setCopied(false); } };

  if (state === "sent") return <main className={s.main}><h1>Answer sent</h1><p>It went to {look?.to} from Maya’s mailbox. Log it in the control app when you have a moment.</p></main>;
  const no = !key ? "To send from here, open “Review and send” in the control app once in this browser. Or copy the answer into Lark." : look?.answered ? "This one has already been answered." : look?.closed ?? null;
  return (
    <main className={s.main}>
      <h1>{look ? `Answer ${look.name}` : "Answer to approve"}</h1>
      {problem && <p role="alert" className={s.alert}>{problem}</p>}
      {problem && !look && key && <button className={s.plain} onClick={() => void read()}>Try again</button>}
      {look && <section className={s.replies}><h2>They wrote</h2><p className={s.theirs}>{look.text.trim() || "(no text)"}</p><p className={s.small}>{look.to}</p></section>}
      <div className={s.draft}><label htmlFor="answer">Your answer. You can change it.</label><textarea id="answer" rows={14} value={text} onChange={(e) => { setText(e.target.value); setCopied(false); }} /></div>
      <button className={s.plain} onClick={copy}>{copied ? "Copied" : "Copy answer"}</button>
      <div className={s.bar}>{no && <p>{no}</p>}<button className={s.go} disabled={Boolean(no) || !look || text.trim().length < 10 || state === "busy"} onClick={send}>{state === "busy" ? "Sending…" : "Approve and send"}</button></div>
    </main>
  );
}
