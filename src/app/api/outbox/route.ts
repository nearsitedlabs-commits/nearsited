import { after, NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { answer, answerSchema, lookAt } from "@/lib/outbox/answer";
import { mailSettings, readInbox, sendLetter, wrongPassword } from "@/lib/outbox/mailbox";
import { blocked, closed, DAILY, dayOf, hasOutboxKey, lettersSchema, letterSchema, sentToday, TESTS } from "@/lib/outbox/rules";
import { batch, checkInbox, people, replies, run, running, start, type Tools } from "@/lib/outbox/run";
import { openStore } from "@/lib/outbox/store";

export const maxDuration = 300;

const bodySchema = z.discriminatedUnion("do", [
  z.object({ do: z.literal("look"), letters: z.array(letterSchema).max(40) }),
  z.object({ do: z.literal("status") }),
  z.object({ do: z.literal("send"), letters: lettersSchema }),
  z.object({ do: z.literal("stop") }),
  z.object({ do: z.literal("read"), id: answerSchema.shape.id }),
  z.object({ do: z.literal("answer"), ...answerSchema.shape }),
  z.object({ do: z.literal("test"), to: z.email().max(200), letter: letterSchema }),
]);
const say = (error: string, status = 400) => NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
const give = (data: object) => NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });

/** Maya's outbox. Private: every call needs the owner's key, and nothing goes out without an approval. */
export async function POST(request: NextRequest) {
  if (!hasOutboxKey(request.headers.get("x-outbox-key"))) return new NextResponse(null, { status: 404 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return say("Something in these emails isn't right. Check the addresses and the words in the control app.");
  const body = parsed.data;
  const store = openStore();
  if (!store) return say("The site's storage isn't set up, so nothing can be sent.", 503);
  const set = mailSettings();
  try {
    if (body.do === "status") return give({ batch: await batch(store), running: await running(store) });
    if (body.do === "stop") { await store.set("stop", 1, 600); return give({ ok: true }); }
    if (body.do === "read") { const found = await lookAt(body.id, store, Date.now()); return found ? give(found) : say("This email isn’t stored any more. Answer it in Lark.", 410); }
    const t: Tools | null = set && { store, set, send: sendLetter, read: readInbox, now: Date.now, wait: (ms) => new Promise((r) => setTimeout(r, ms)) };

    if (body.do === "look") {
      let mailbox: "ready" | "no-password" | "wrong-password" | "unreadable" = t ? "ready" : "no-password", answered = await replies(store);
      if (t) try { answered = await checkInbox(t, body.letters); } catch (error) {
        console.error("[OUTBOX] Inbox check failed:", error instanceof Error ? error.message : error);
        mailbox = wrongPassword(error) ? "wrong-password" : "unreadable";
      }
      const all = await people(store), now = Date.now();
      return give({
        mailbox, closed: closed(now), left: Math.max(0, DAILY - sentToday(all, now)),
        blocked: Object.fromEntries(body.letters.map((l) => [l.id, blocked(l, all, answered)]).filter(([, why]) => why)),
        answers: Object.entries(answered).map(([to, r]) => ({ ...r, to })).sort((a, b) => b.at - a.at),
        written: Object.keys(all).length, batch: await batch(store), running: await running(store),
      });
    }
    if (!t) return say("Maya's mailbox password isn't saved on the site yet.", 503);

    if (body.do === "answer") { const no = await answer(body, { store, now: Date.now, send: (l) => sendLetter(l, t.set) }); return no ? say(no, 409) : give({ ok: true }); }
    if (body.do === "test") {
      if ((await store.add(`tests:${dayOf(Date.now())}`, 172_800)) > TESTS) return say(`That's ${TESTS} tests today. Try again tomorrow.`, 429);
      const done = await sendLetter({ ...body.letter, to: body.to }, t.set);
      return done.ok ? give({ ok: true }) : say(done.reason, 502);
    }
    const begun = await start(body.letters, t);
    if ("error" in begun) return say(begun.error, 409);
    after(async () => {
      try { await run(begun.batch, begun.token, t); }
      catch (error) { console.error("[OUTBOX] Run failed:", error instanceof Error ? error.message : error); }
    });
    return give({ batch: begun.batch, running: true });
  } catch (error) {
    const cause = (error as { cause?: { code?: string } } | null)?.cause?.code;
    console.error("[OUTBOX] Request failed:", error instanceof Error ? error.message : error, cause ?? "");
    return say(cause === "ENOTFOUND" ? "The site's storage no longer exists, so nothing can be sent. Create a new one in Vercel, under Storage." : "The site's storage didn't answer. Nothing new was sent. Try again in a minute.", 502);
  }
}
