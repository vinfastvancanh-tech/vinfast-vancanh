import IORedis from "ioredis";
import { getRedisConnection, getRedisUrl } from "@/server/queue/connection";

export const ADMIN_NOTIFY_CHANNEL = "admin:notify";

export type AdminContactNotification = {
  type: "contact";
  notificationId: string;
  id: string;
  fullName: string;
  phone: string;
  interestedModelName: string | null;
  createdAt: string;
};

export async function publishAdminNotification(
  payload: AdminContactNotification,
): Promise<void> {
  if (!getRedisUrl()?.trim()) return;
  try {
    await getRedisConnection().publish(
      ADMIN_NOTIFY_CHANNEL,
      JSON.stringify(payload),
    );
  } catch (err) {
    console.warn("[admin-notify] publish failed", err);
  }
}

export function createAdminNotifySubscriber(): IORedis {
  return new IORedis(getRedisUrl(), { maxRetriesPerRequest: null });
}