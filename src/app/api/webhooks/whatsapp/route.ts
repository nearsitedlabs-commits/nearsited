import { after, NextRequest, NextResponse } from "next/server";
import type { Desk } from "@/lib/desk/types";
import { aiPass } from "@/lib/desk/ai";
import { openRedis } from "@/lib/redis";
import { handle, letters, same, send, settings, signed, type Store } from "@/lib/desk/whatsapp";

export const maxDuration = 60;

const WEEK = 7 * 24 * 3600;
/** Chats are kept for a week. Without Redis (on a laptop) they live in memory. */
const memory = new Map<string, unknown>();
function store(): Store {
  const redis = openRedis();
  if (!redis)
    return { get: async (k) => (memory.get(k) as Desk) ?? null, set: async (k, d) => { memory.set(k, d); }, once: async (id) => !memory.has(id) && Boolean(memory.set(id, 1)) };
  return {
    get: (k) => redis.get<Desk>(k),
    set: async (k, d) => { await redis.set(k, d, { ex: WEEK }); },
    once: async (id) => (await redis.set(`desk:seen:${id}`, 1, { nx: true, ex: 86_400 })) === "OK",
  };
}

/** Meta checks the address once, when it's saved. */
export function GET(request: NextRequest) {
  const set = settings();
  if (!set) return new NextResponse(null, { status: 404 });
  const q = request.nextUrl.searchParams;
  if (q.get("hub.mode") !== "subscribe" || !same(q.get("hub.verify_token") ?? "", set.verify)) return new NextResponse(null, { status: 403 });
  return new NextResponse(q.get("hub.challenge") ?? "", { headers: { "Content-Type": "text/plain" } });
}

export async function POST(request: NextRequest) {
  const found = settings();
  if (!found) return new NextResponse(null, { status: 404 });
  const set = { ...found, ai: aiPass(request.headers) };
  const raw = await request.text();
  if (!signed(raw, request.headers.get("x-hub-signature-256"), set.secret)) return new NextResponse(null, { status: 401 });
  let body: unknown;
  try { body = JSON.parse(raw); } catch { return new NextResponse(null, { status: 400 }); }
  // Answer Meta straight away, then do the work, so it doesn't send the same message again.
  after(async () => {
    for (const letter of letters(body, set.phoneId)) {
      try { for (const text of await handle(letter, store(), set)) await send(letter.from, text, set); }
      catch (error) { console.error("[WHATSAPP] Message failed:", error instanceof Error ? error.message : error); }
    }
  });
  return NextResponse.json({ received: true });
}
