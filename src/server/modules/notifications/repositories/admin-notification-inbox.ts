import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "@/server/db/client";
import {
  adminNotificationReads,
  adminNotifications,
} from "@/server/db/schema";
import type { AdminContactNotification } from "@/server/modules/notifications/lib/admin-notifications";

export type InboxNotificationItem = AdminContactNotification & {
  read: boolean;
};

export async function createContactAdminNotification(input: {
  id: string;
  fullName: string;
  phone: string;
  interestedModelName: string | null;
  createdAt: Date;
}): Promise<AdminContactNotification> {
  const body = `${input.phone}${input.interestedModelName ? ` · ${input.interestedModelName}` : ""}`;
  const createdAt = input.createdAt.toISOString();

  const existing = await db.query.adminNotifications.findFirst({
    where: and(
      eq(adminNotifications.kind, "contact"),
      eq(adminNotifications.entityId, input.id),
    ),
  });
  if (existing) {
    return payloadFromRow(existing.id, existing.payload, input);
  }

  const [row] = await db
    .insert(adminNotifications)
    .values({
      kind: "contact",
      entityId: input.id,
      title: input.fullName,
      body,
      payload: {},
    })
    .returning({ id: adminNotifications.id });

  if (!row?.id) {
    throw new Error("admin_notification_insert_failed");
  }

  const payload: AdminContactNotification = {
    type: "contact",
    notificationId: row.id,
    id: input.id,
    fullName: input.fullName,
    phone: input.phone,
    interestedModelName: input.interestedModelName,
    createdAt,
  };
  await db
    .update(adminNotifications)
    .set({ payload })
    .where(eq(adminNotifications.id, row.id));

  return payload;
}

function payloadFromRow(
  notificationId: string,
  raw: Record<string, unknown> | null | undefined,
  fallback: {
    id: string;
    fullName: string;
    phone: string;
    interestedModelName: string | null;
    createdAt: Date;
  },
): AdminContactNotification {
  if (raw && raw.type === "contact") {
    const p = raw as AdminContactNotification;
    return { ...p, notificationId };
  }
  return {
    type: "contact",
    notificationId,
    id: fallback.id,
    fullName: fallback.fullName,
    phone: fallback.phone,
    interestedModelName: fallback.interestedModelName,
    createdAt: fallback.createdAt.toISOString(),
  };
}

export async function listAdminNotificationsForUser(
  userId: string,
  limit = 20,
): Promise<InboxNotificationItem[]> {
  const rows = await db
    .select({
      id: adminNotifications.id,
      payload: adminNotifications.payload,
      createdAt: adminNotifications.createdAt,
      readAt: adminNotificationReads.readAt,
    })
    .from(adminNotifications)
    .leftJoin(
      adminNotificationReads,
      and(
        eq(adminNotificationReads.notificationId, adminNotifications.id),
        eq(adminNotificationReads.userId, userId),
      ),
    )
    .orderBy(desc(adminNotifications.createdAt))
    .limit(limit);

  return rows.map((row) => {
    const base = row.payload as AdminContactNotification;
    return {
      ...base,
      notificationId: row.id,
      read: Boolean(row.readAt),
    };
  });
}

export async function countUnreadAdminNotifications(
  userId: string,
): Promise<number> {
  const rows = await db
    .select({ id: adminNotifications.id })
    .from(adminNotifications)
    .leftJoin(
      adminNotificationReads,
      and(
        eq(adminNotificationReads.notificationId, adminNotifications.id),
        eq(adminNotificationReads.userId, userId),
      ),
    )
    .where(isNull(adminNotificationReads.userId));
  return rows.length;
}

export async function markAdminNotificationRead(
  userId: string,
  notificationId: string,
): Promise<void> {
  await db
    .insert(adminNotificationReads)
    .values({
      notificationId,
      userId,
      readAt: new Date(),
    })
    .onConflictDoNothing();
}

export async function markAllAdminNotificationsRead(
  userId: string,
): Promise<number> {
  const unread = await db
    .select({ id: adminNotifications.id })
    .from(adminNotifications)
    .leftJoin(
      adminNotificationReads,
      and(
        eq(adminNotificationReads.notificationId, adminNotifications.id),
        eq(adminNotificationReads.userId, userId),
      ),
    )
    .where(isNull(adminNotificationReads.userId));

  if (unread.length === 0) return 0;

  const now = new Date();
  await db
    .insert(adminNotificationReads)
    .values(unread.map((u) => ({ notificationId: u.id, userId, readAt: now })))
    .onConflictDoNothing();

  return unread.length;
}

export async function markAdminNotificationReadByContactId(
  userId: string,
  contactId: string,
): Promise<void> {
  const row = await db.query.adminNotifications.findFirst({
    where: and(
      eq(adminNotifications.kind, "contact"),
      eq(adminNotifications.entityId, contactId),
    ),
  });
  if (!row) return;
  await markAdminNotificationRead(userId, row.id);
}