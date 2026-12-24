import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { combine, readWithAI, translate } from "./ai";
import { newStudent, pay, receive, unpaid } from "./engine";
import { SAMPLE } from "./institute";
import type { Desk, Institute } from "./types";
import { understand } from "./understand";

export type Settings = { token: string; phoneId: string; secret: string; verify: string; ai?: string; graph: string };
/** All four are needed. Until they're set, the WhatsApp address answers 404. */
export function settings(env: NodeJS.ProcessEnv = process.env): Settings | undefined {
  const { WHATSAPP_TOKEN: token, WHATSAPP_PHONE_NUMBER_ID: phoneId, WHATSAPP_APP_SECRET: secret, WHATSAPP_VERIFY_TOKEN: verify } = env;
  if (!token || !phoneId || !secret || !verify) return;
  return { token, phoneId, secret, verify, ai: env.GEMINI_API_KEY, graph: env.WHATSAPP_GRAPH_URL ?? "https://graph.facebook.com/v27.0" };
}

export const same = (a: string, b: string) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };
/** Meta signs the exact bytes it sends. */
export const signed = (raw: string, header: string | null, secret: string) => Boolean(header) && same(header!, `sha256=${createHmac("sha256", secret).update(raw, "utf8").digest("hex")}`);

const Incoming = z.object({ entry: z.array(z.object({ changes: z.array(z.object({ field: z.string(), value: z.object({
  metadata: z.object({ phone_number_id: z.string() }).optional(),
  contacts: z.array(z.object({ wa_id: z.string().optional(), profile: z.object({ name: z.string() }).partial().optional() })).optional(),
  messages: z.array(z.object({ id: z.string(), from: z.string().optional(), timestamp: z.string().optional(), type: z.string(), text: z.object({ body: z.string() }).optional() })).optional(),
}).loose() })) })) });

export type Letter = { id: string; from: string; name?: string; text?: string; type: string; at: number };
export function letters(body: unknown, phoneId: string): Letter[] {
  const parsed = Incoming.safeParse(body);
  if (!parsed.success) return [];
  return parsed.data.entry.flatMap((e) => e.changes).filter((c) => c.field === "messages" && c.value.metadata?.phone_number_id === phoneId)
    .flatMap(({ value }) => (value.messages ?? []).filter((m) => m.from).map((m) => ({
      id: m.id, from: m.from!, type: m.type, text: m.text?.body.slice(0, 600), at: Number(m.timestamp ?? 0) * 1000,
      name: value.contacts?.find((c) => c.wa_id === m.from)?.profile?.name?.slice(0, 40),
    })));
}

export type Store = { get(key: string): Promise<Desk | null>; set(key: string, desk: Desk): Promise<void>; once(id: string): Promise<boolean> };

/** One WhatsApp message in, the answers out. The same rules as the demo page. */
export async function handle(letter: Letter, store: Store, set: Settings, institute: Institute = SAMPLE, now = Date.now()): Promise<string[]> {
  if (!(await store.once(letter.id))) return []; // Meta sends some messages twice
  const key = `desk:wa:${letter.from}`;
  const id = letter.from;
  const text = letter.text?.trim();
  if (!text) return ["I can only read text messages for now. Could you type it, please?"];
  if (/^(start again|restart)$/i.test(text)) { await store.set(key, { now, institute, students: [newStudent(id, now)] }); return ["Done. You’re a new student again. Try: How much is IELTS?"]; }

  let desk: Desk = { ...((await store.get(key)) ?? { students: [newStudent(id, now)] }), now, institute };
  const student = desk.students[0];
  student.jobs = student.jobs.filter((j) => j.at > now);
  const before = student.messages.length;
  if (/^paid$/i.test(text) && unpaid(student)) desk = pay(desk, id);
  else {
    const last = [...student.messages].reverse().find((m) => m.from !== "student")?.text ?? "";
    let meaning = understand(text, institute, student);
    if (set.ai) try { meaning = combine(meaning, await readWithAI(set.ai, text, institute, student, last)); } catch (error) { console.error("[WHATSAPP] AI reading failed, word rules used:", error instanceof Error ? error.message : error); }
    desk = receive(desk, id, text, meaning);
  }
  const me = desk.students[0];
  const out: string[] = [];
  for (const m of me.messages.slice(before)) if (m.from === "system") {
    const line = m.pay ? `${m.text}\n\n(This is a demo, so there’s no real link. Reply PAID to carry on.)` : m.text;
    let send = line;
    if (me.language && set.ai) try { send = (await translate(set.ai, line, me.language)) ?? line; } catch { /* the English goes out */ }
    out.push(send);
  }
  me.messages = me.messages.slice(-60);
  await store.set(key, desk);
  return out;
}

export async function send(to: string, body: string, set: Settings) {
  const response = await fetch(`${set.graph}/${set.phoneId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${set.token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", recipient_type: "individual", to, type: "text", text: { preview_url: false, body } }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) console.error("[WHATSAPP] Send failed:", response.status, (await response.text()).slice(0, 300));
  return response.ok;
}
