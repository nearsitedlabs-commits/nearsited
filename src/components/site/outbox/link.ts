import type { Letter } from "@/lib/outbox/rules";

export type Opened = { key: string; letters: Letter[] };

async function unpack(text: string): Promise<string> {
  const bytes = Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
}

/** #k=<key>&z=<squeezed list>, or &j=<plain list> from browsers that can't squeeze. */
export async function openLink(hash: string): Promise<Opened | null> {
  const p = new URLSearchParams(hash.replace(/^#/, "")), key = p.get("k"), z = p.get("z"), j = p.get("j");
  if (!key) return null;
  try {
    const list: unknown = JSON.parse(z ? await unpack(z) : (j ?? "[]"));
    if (!Array.isArray(list)) return null;
    return { key, letters: list.map((l) => ({ id: String(l.id), name: String(l.name), to: String(l.to).toLowerCase(), subject: String(l.subject), text: String(l.text), step: Number(l.step) || 0 })) };
  } catch { return null; }
}

const KEPT = "outbox-key";
/** Kept on this device after the control app's link worked once, so links to a drafted answer needn't carry the key. */
export const keepKey = (key: string) => { try { localStorage.setItem(KEPT, key); } catch { /* private window */ } };
export const keptKey = () => { try { return localStorage.getItem(KEPT); } catch { return null; } };

export type Draft = { id: string; text: string };
/** #r=<answer id>&t=<the draft, base64> */
export function openDraft(hash: string): Draft | null {
  const p = new URLSearchParams(hash.replace(/^#/, "")), id = p.get("r"), t = p.get("t");
  if (!id) return null;
  try {
    const bytes = Uint8Array.from(atob((t ?? "").replace(/-/g, "+").replace(/_/g, "/").replace(/ /g, "+")), (c) => c.charCodeAt(0));
    return { id, text: new TextDecoder().decode(bytes).trim() };
  } catch { return { id, text: "" }; }
}

/** Every call to the outbox. The error text is meant for the person using it. */
export async function askOutbox(key: string, body: object): Promise<Record<string, unknown>> {
  let r: Response;
  try { r = await fetch("/api/outbox", { method: "POST", headers: { "Content-Type": "application/json", "x-outbox-key": key }, body: JSON.stringify(body) }); }
  catch { throw new Error("Couldn’t reach the site. Check your connection, then try again."); }
  if (r.status === 404) throw new Error("This link isn’t valid. Open it again from the control app.");
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error ?? "Something went wrong. Reload the page before you try again.");
  return data;
}
