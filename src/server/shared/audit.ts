import { db } from "@/server/db/client";
import { adminAuditLog } from "@/server/db/schema";

export async function logAdminAction(params: {
  userId: string;
  action: string;
  entity: string;
  entityId?: string;
  meta?: Record<string, unknown>;
}) {
  await db.insert(adminAuditLog).values({
    userId: params.userId,
    action: params.action,
    entity: params.entity,
    entityId: params.entityId,
    meta: params.meta,
  });
}