import type { Context } from "hono";
import { streamSSE } from "hono/streaming";
import type { AuthVariables } from "@/server/api/middleware/session";
import { jsonBody } from "@/server/api/validated-request";
import { notificationsAdminService } from "../services/notifications.admin.service";

type MarkReadBody = { notificationId?: string; all?: boolean };

type AdminCtx = Context<{ Variables: AuthVariables }>;

export const notificationsAdminController = {
  async recent(c: AdminCtx) {
    const userId = c.get("user").id;
    return c.json(await notificationsAdminService.recent(userId));
  },

  async markRead(c: AdminCtx) {
    const userId = c.get("user").id;
    const body = jsonBody<MarkReadBody>(c);
    return c.json(await notificationsAdminService.markRead(userId, body));
  },

  stream(c: AdminCtx) {
    return streamSSE(c, async (stream) => {
      const sub = notificationsAdminService.createAdminNotifySubscriber();
      let closed = false;

      const cleanup = async () => {
        if (closed) return;
        closed = true;
        sub.removeAllListeners("message");
        try {
          await sub.unsubscribe(notificationsAdminService.ADMIN_NOTIFY_CHANNEL);
          await sub.quit();
        } catch {
          /* ignore */
        }
      };

      stream.onAbort(() => {
        void cleanup();
      });

      try {
        await sub.subscribe(notificationsAdminService.ADMIN_NOTIFY_CHANNEL);
      } catch (err) {
        console.error("[admin-notify] subscribe failed", err);
        await stream.writeSSE({
          event: "error",
          data: JSON.stringify({ message: "Redis unavailable" }),
        });
        return;
      }

      sub.on("message", (_channel, message) => {
        void stream.writeSSE({ event: "contact", data: message });
      });

      const heartbeat = setInterval(() => {
        void stream.writeSSE({ event: "ping", data: "" });
      }, 25_000);

      stream.onAbort(() => {
        clearInterval(heartbeat);
      });

      await new Promise<void>((resolve) => {
        stream.onAbort(() => resolve());
      });

      clearInterval(heartbeat);
      await cleanup();
    });
  },
};