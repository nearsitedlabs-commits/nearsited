import { Redis } from "@upstash/redis";

export type Store = {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown, seconds?: number): Promise<void>;
  /** True only for the first caller. This is what stops a second copy of an email. */
  claim(key: string, value: string, seconds?: number): Promise<boolean>;
  del(key: string): Promise<void>;
  add(key: string, seconds: number): Promise<number>;
};

/** Without storage nothing is sent: we couldn't tell who has already had an email. */
export function openStore(): Store | null {
  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) return null;
  const redis = Redis.fromEnv();
  const k = (key: string) => `outbox:${key}`;
  return {
    get: (key) => redis.get(k(key)),
    set: async (key, value, seconds) => { await (seconds ? redis.set(k(key), value, { ex: seconds }) : redis.set(k(key), value)); },
    claim: async (key, value, seconds) => (await (seconds ? redis.set(k(key), value, { nx: true, ex: seconds }) : redis.set(k(key), value, { nx: true }))) === "OK",
    del: async (key) => { await redis.del(k(key)); },
    add: async (key, seconds) => { const n = await redis.incr(k(key)); if (n === 1) await redis.expire(k(key), seconds); return n; },
  };
}
