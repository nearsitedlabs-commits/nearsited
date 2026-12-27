import { NextResponse } from "next/server";
import { copyNew } from "@/lib/outbox/copy";
import { mailSettings, readFull, sendLetter } from "@/lib/outbox/mailbox";
import { openStore } from "@/lib/outbox/store";

export const maxDuration = 120;
export const dynamic = "force-dynamic";

const give = (data: object, status = 200) => NextResponse.json(data, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });

/**
 * Copies new mail in Maya's inbox to the owner's own mailbox, so replies are seen in one place.
 * It needs no key: the address comes only from the hosting settings, each email is copied once, and the answer holds nothing but counts.
 */
export async function GET() {
  const to = process.env.MAYA_COPY_TO?.trim().toLowerCase(), set = mailSettings(), store = openStore();
  if (!to || !set || !store) return new NextResponse(null, { status: 404 });
  try {
    const done = await copyNew({ store, to, self: set.user.toLowerCase(), now: Date.now, read: (since) => readFull(since, set), send: (l) => sendLetter(l, set) });
    return give(done ? { ok: done.failed === 0, ...done } : { ok: true, justRan: true });
  } catch (error) {
    console.error("[OUTBOX-COPY] Failed:", error instanceof Error ? error.message : error);
    return give({ ok: false }, 502);
  }
}
