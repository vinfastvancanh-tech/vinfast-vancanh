import { getRedisConnection } from "@/server/queue/connection";
import { isRedisCacheEnabled } from "@/server/shared/redis-cache";

const VERSION_KEY = "public:vehicles:cache-version";

export function vehiclePublicCacheTtlSeconds(): number {
  return Number(process.env.VEHICLE_PUBLIC_CACHE_TTL_SECONDS ?? "600");
}

export async function getVehiclePublicCacheVersion(): Promise<string> {
  if (!isRedisCacheEnabled()) return "off";
  try {
    const current = await getRedisConnection().get(VERSION_KEY);
    if (!current) {
      await getRedisConnection().set(VERSION_KEY, "1", "NX");
      return (await getRedisConnection().get(VERSION_KEY)) ?? "1";
    }
    return current;
  } catch {
    return "off";
  }
}

export async function bumpVehiclePublicCacheVersion(): Promise<void> {
  if (!isRedisCacheEnabled()) return;
  try {
    await getRedisConnection().incr(VERSION_KEY);
  } catch (err) {
    console.warn("[vehicle-cache] bump failed", err);
  }
}

export function vehicleListCacheKey(
  version: string,
  params: { category?: string; search?: string; budget?: number },
): string {
  const category = params.category ?? "";
  const search = params.search ?? "";
  const budget = params.budget ?? "";
  return `public:vehicles:v${version}:list:${category}:${search}:${budget}`;
}

export function vehicleSlugCacheKey(version: string, slug: string): string {
  return `public:vehicles:v${version}:slug:${slug}`;
}