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
