/** Starts the owner's scheduled task, which drafts an answer. The address and token are only in the hosting settings. */
export async function wake(text: string, env: NodeJS.ProcessEnv = process.env): Promise<boolean> {
  const url = env.MAYA_WAKE_URL?.trim(), token = env.MAYA_WAKE_TOKEN?.trim();
  if (!url || !token) { console.error("[OUTBOX-WAKE] Address or token missing"); return false; }
  if (!url.startsWith("https://api.anthropic.com/") && env.VERCEL) { console.error("[OUTBOX-WAKE] Unexpected address"); return false; }
  try {
    const r = await fetch(url, {
      method: "POST", signal: AbortSignal.timeout(15_000), body: JSON.stringify({ text: text.slice(0, 60_000) }),
      headers: { Authorization: `Bearer ${token}`, "anthropic-version": "2023-06-01", "anthropic-beta": "experimental-cc-routine-2026-04-01", "Content-Type": "application/json" },
    });
    if (!r.ok) console.error("[OUTBOX-WAKE] Refused:", r.status, (await r.text()).slice(0, 300));
    return r.ok;
  } catch (error) { console.error("[OUTBOX-WAKE] Failed:", error instanceof Error ? error.message : error); return false; }
}
