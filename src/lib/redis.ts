import { Redis } from "@upstash/redis";

/**
 * The site's small storage. Vercel's own Storage tab adds KV_REST_API_URL and KV_REST_API_TOKEN, and those win.
 * The older UPSTASH_ pair, typed in by hand in June 2026, is only used when they aren't there.
 */
export function redisSettings(env: NodeJS.ProcessEnv = process.env): { url: string; token: string } | null {
  if (env.KV_REST_API_URL && env.KV_REST_API_TOKEN) return { url: env.KV_REST_API_URL, token: env.KV_REST_API_TOKEN };
  if (env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN) return { url: env.UPSTASH_REDIS_REST_URL, token: env.UPSTASH_REDIS_REST_TOKEN };
  return null;
}
export function openRedis(): Redis | null {
  const set = redisSettings();
  return set && new Redis(set);
}
