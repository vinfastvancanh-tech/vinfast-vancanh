import { getRedisConnection, getRedisUrl } from "@/server/queue/connection";

export function isRedisCacheEnabled(): boolean {
  if (process.env.REDIS_CACHE_ENABLED === "false") return false;
  return Boolean(getRedisUrl()?.trim());
}

export async function redisCacheGet<T>(key: string): Promise<T | null> {
  if (!isRedisCacheEnabled()) return null;
  try {
    const raw = await getRedisConnection().get(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function redisCacheSet(
  key: string,
  value: unknown,
  ttlSeconds: number,
): Promise<void> {
  if (!isRedisCacheEnabled() || ttlSeconds <= 0) return;
  try {
    const payload = JSON.stringify(value);
    await getRedisConnection().set(key, payload, "EX", ttlSeconds);
  } catch (err) {
    console.warn("[redis-cache] set failed", key, err);
  }
}