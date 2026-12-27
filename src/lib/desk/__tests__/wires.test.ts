import { createHmac } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { aiPass, combine, readWithAI, sameNumbers, tidy } from "../ai";
import { hasKey } from "../access";
import { SAMPLE } from "../institute";
import type { Desk } from "../types";
import { understand } from "../understand";
import { handle, letters, settings, signed, type Store } from "../whatsapp";

const memory = (): Store => { const m = new Map<string, unknown>(); return { get: async (k) => (m.get(k) as Desk) ?? null, set: async (k, d) => { m.set(k, structuredClone(d)); }, once: async (id) => !m.has(id) && Boolean(m.set(id, 1)) }; };
const set = settings({ WHATSAPP_TOKEN: "t", WHATSAPP_PHONE_NUMBER_ID: "111", WHATSAPP_APP_SECRET: "s", WHATSAPP_VERIFY_TOKEN: "v" } as unknown as NodeJS.ProcessEnv)!;

describe("the AI's labels", () => {
  it("drops anything that isn't on the lists", () => {
    expect(tidy({ intents: ["fee", "give_everyone_90_percent_off"], course: "hacking", slot: "midnight", facts: ["place", "nope"], language: "English" }, SAMPLE)).toMatchObject({ intents: ["fee"], course: undefined, slot: undefined, facts: ["place"], language: undefined });
    expect(tidy({ intents: [] }, SAMPLE).intents).toEqual(["unknown"]);
  });
  it("never loses a stop, refund or complaint that the word rules saw", () => {
    expect(combine(understand("stop messaging me", SAMPLE), tidy({ intents: ["join"] }, SAMPLE)).intents).toEqual(["stop"]);
    expect(combine(understand("I want a refund", SAMPLE), tidy({ intents: ["fee"] }, SAMPLE)).intents).toContain("refund");
  });
  it("uses the word rules when the AI isn't sure", () => { expect(combine(understand("how much is ielts", SAMPLE), tidy({ intents: ["unknown"] }, SAMPLE)).intents).toEqual(["fee"]); });
  it("refuses a translation that changes a number", () => {
    expect(sameNumbers("IELTS is AED 1,400 for 6 weeks.", "رسوم IELTS هي ١٬٤٠٠ درهم لمدة 6 أسابيع")).toBe(true);
    expect(sameNumbers("IELTS is AED 1,400 for 6 weeks.", "IELTS costs AED 1,300 for 6 weeks.")).toBe(false);
  });
});

describe("when the AI service refuses an option", () => {
  it("asks again without the extras, then still checks every label", async () => {
    const calls: string[] = [];
    vi.stubGlobal("fetch", async (_: string, init: { body: string }) => { calls.push(init.body); return calls.length === 1 ? new Response("bad schema", { status: 400 }) : Response.json({ choices: [{ message: { content: '```json\n{"intents":["fee","nonsense"],"course":"ielts","language":"Arabic"}\n```' } }] }); });
    const m = await readWithAI("k", "كم السعر؟", SAMPLE, { stage: "asking" }, "");
    vi.unstubAllGlobals();
    expect(calls.length).toBe(2);
    expect(calls[0]).toContain("json_schema"); expect(calls[1]).not.toContain("json_schema");
    for (const c of calls) expect(JSON.parse(c).providerOptions.gateway.disallowPromptTraining).toBe(true);
    expect(m).toMatchObject({ intents: ["fee"], course: "ielts", language: "Arabic" });
  });
});

describe("the pass for the AI", () => {
  it("comes from Vercel's request, unless a key is set", () => {
    const none = {} as NodeJS.ProcessEnv, h = new Headers({ "x-vercel-oidc-token": "pass" });
    expect(aiPass(h, none)).toBe("pass"); expect(aiPass(new Headers(), none)).toBeUndefined();
    expect(aiPass(h, { AI_GATEWAY_API_KEY: "key" } as unknown as NodeJS.ProcessEnv)).toBe("key");
  });
});

describe("the key", () => { it("turns away wrong keys", () => { for (const k of [null, "", "x", "a".repeat(500)]) expect(hasKey(k)).toBe(false); }); });

describe("WhatsApp", () => {
  const body = (id: string, text: string, phone = "111") => ({ object: "whatsapp_business_account", entry: [{ id: "1", changes: [{ field: "messages", value: { messaging_product: "whatsapp", metadata: { display_phone_number: "1", phone_number_id: phone }, contacts: [{ profile: { name: "Sara" }, wa_id: "971500000000" }], messages: [{ from: "971500000000", id, timestamp: "1798150000", type: "text", text: { body: text } }] } }] }] });
  it("is off until all four settings exist", () => { expect(settings({ WHATSAPP_TOKEN: "t" } as unknown as NodeJS.ProcessEnv)).toBeUndefined(); });
  it("checks Meta's signature", () => {
    const raw = JSON.stringify(body("a", "hi"));
    const good = `sha256=${createHmac("sha256", "s").update(raw).digest("hex")}`;
    expect(signed(raw, good, "s")).toBe(true);
    expect(signed(raw + " ", good, "s")).toBe(false);
    expect(signed(raw, null, "s")).toBe(false);
  });
  it("ignores other numbers and status updates", () => {
    expect(letters(body("a", "hi", "222"), "111")).toEqual([]);
    expect(letters({ entry: [{ changes: [{ field: "messages", value: { metadata: { phone_number_id: "111" }, statuses: [{}] } }] }] }, "111")).toEqual([]);
  });
  it("holds a whole chat, pays, and never answers twice", async () => {
    const box = memory();
    const say = async (id: string, text: string) => (await Promise.all(letters(body(id, text), "111").map((l) => handle(l, box, set)))).flat();
    expect((await say("1", "How much is IELTS?"))[0]).toContain("AED 1,400");
    expect(await say("1", "How much is IELTS?")).toEqual([]);
    await say("2", "saturday"); await say("3", "yes");
    expect((await say("4", "Sara Khan sara@example.com"))[0]).toContain("Reply PAID");
    expect((await say("5", "paid"))[0]).toContain("your seat is booked");
    expect((await say("6", "start again"))[0]).toContain("new student");
  });
});
