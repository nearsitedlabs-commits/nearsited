import { createHash, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { deskDailyLimiter, deskLimiter } from "@/lib/rate-limit";

/** Only the fingerprint of the demo key is in the code. The key itself is in the owner's link. */
const FINGERPRINT = "f7c28b96e4a9131e0ee5780779e2124d867031479f146e0bced1fc24aae82eff";
export function hasKey(value: string | null | undefined) {
  if (!value || value.length > 100) return false;
  return timingSafeEqual(createHash("sha256").update(value).digest(), Buffer.from(FINGERPRINT, "hex"));
}

/** Visitors without the key may use the AI only while the limits really work. If the counter is down, they get the word rules. */
export async function mayUseAI(request: NextRequest, key: string | null | undefined): Promise<boolean> {
  if (hasKey(key)) return true;
  try {
    const visitor = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
    const [one, all] = await Promise.all([deskLimiter.limit(visitor), deskDailyLimiter.limit("everyone")]);
    return Number.isFinite(one.limit) && Number.isFinite(all.limit) && one.success && all.success;
  } catch (error) {
    console.warn("[DESK] Limit check failed, so the word rules are used:", error instanceof Error ? error.message : error);
    return false;
  }
}
