import {
  ADMIN_NOTIFY_CHANNEL,
  createAdminNotifySubscriber,
} from "../lib/admin-notifications";
import {
  countUnreadAdminNotifications,
  listAdminNotificationsForUser,
  markAdminNotificationRead,
  markAllAdminNotificationsRead,
} from "../repositories/admin-notification-inbox";

export const notificationsAdminService = {
  async recent(userId: string) {
    const [items, unreadCount] = await Promise.all([
      listAdminNotificationsForUser(userId, 20),
      countUnreadAdminNotifications(userId),
    ]);
    return { items, unreadCount };
  },

  async markRead(
    userId: string,
    input: { notificationId?: string; all?: boolean },
  ) {
    if (input.all || !input.notificationId) {
      const marked = await markAllAdminNotificationsRead(userId);
      return { ok: true as const, marked };
    }
    await markAdminNotificationRead(userId, input.notificationId);
    const unreadCount = await countUnreadAdminNotifications(userId);
    return { ok: true as const, unreadCount };
  },

  ADMIN_NOTIFY_CHANNEL,
  createAdminNotifySubscriber,
};