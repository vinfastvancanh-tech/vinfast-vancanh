import IORedis from "ioredis";

let shared: IORedis | null = null;

export function getRedisUrl(): string {
  return (
    process.env.REDIS_URL?.trim() ||
    process.env.QUEUE_REDIS_URL?.trim() ||
    "redis://127.0.0.1:6379"
  );
}

export function getRedisConnection(): IORedis {
  if (!shared) {
    shared = new IORedis(getRedisUrl(), {
      maxRetriesPerRequest: null,
    });
  }
  return shared;
}

export async function closeRedisConnection(): Promise<void> {
  if (shared) {
    await shared.quit();
    shared = null;
  }
}