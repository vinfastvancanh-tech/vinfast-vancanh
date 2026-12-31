"use client";

import { formatDistanceToNow } from "date-fns";
import { vi } from "date-fns/locale";
import { Bell } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAdminNotificationStream } from "@/features/admin/hooks/use-admin-notification-stream";
import { adminApi } from "@/features/admin/lib/admin-api";

type InboxItem = {
  type: "contact";
  notificationId: string;
  id: string;
  fullName: string;
  phone: string;
  interestedModelName: string | null;
  createdAt: string;
  read: boolean;
};

type RecentResponse = {
  items: InboxItem[];
  unreadCount: number;
};

export function AdminNotificationsBell() {
  const router = useRouter();
  const [items, setItems] = useState<InboxItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [marking, setMarking] = useState(false);

  const refreshRecent = useCallback(async () => {
    try {
      const data = await adminApi
        .get("notifications/recent")
        .json<RecentResponse>();
      setItems(data.items);
      setUnreadCount(data.unreadCount);
    } catch {
      /* ignore when logged out */
    }
  }, []);

  const applyContactEvent = useCallback((raw: string) => {
    try {
      const payload = JSON.parse(raw) as InboxItem;
      const item: InboxItem = {
        ...payload,
        read: false,
      };
      setItems((prev) => {
        const next = [
          item,
          ...prev.filter((p) => p.notificationId !== item.notificationId),
        ];
        return next.slice(0, 20);
      });
      setUnreadCount((n) => n + 1);
    } catch {
      /* ignore */
    }
  }, []);

  useAdminNotificationStream(applyContactEvent);

  useEffect(() => {
    void refreshRecent();
  }, [refreshRecent]);

  useEffect(() => {
    if (open) void refreshRecent();
  }, [open, refreshRecent]);

  async function openContactNotification(item: InboxItem) {
    setOpen(false);
    if (!item.read) {
      setItems((prev) =>
        prev.map((i) =>
          i.notificationId === item.notificationId ? { ...i, read: true } : i,
        ),
      );
      setUnreadCount((n) => Math.max(0, n - 1));
      try {
        await adminApi.post("notifications/read", {
          json: { notificationId: item.notificationId },
        });
      } catch {
        void refreshRecent();
      }
    }
    router.push(`/admin/contacts?open=${encodeURIComponent(item.id)}`);
  }

  async function markAllRead() {
    setMarking(true);
    try {
      await adminApi.post("notifications/read", {
        json: { all: true },
      });
      setItems((prev) => prev.map((i) => ({ ...i, read: true })));
      setUnreadCount(0);
    } catch {
      /* ignore */
    } finally {
      setMarking(false);
    }
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="relative size-9 text-muted-foreground hover:bg-[#eaf2fc] hover:text-primary"
          aria-label="Thông báo"
        >
          <Bell className="size-4" />
          {unreadCount > 0 ? (
            <span className="absolute right-1 top-1 flex size-4 min-w-4 items-center justify-center rounded-full bg-destructive px-0.5 text-[10px] font-semibold leading-none text-white">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          ) : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="z-[9999] w-80 border border-[#e8edf3] bg-white p-0 text-sm shadow-xl"
      >
        <div className="flex items-center justify-between gap-2 border-b border-[#e8edf3] bg-white px-3 py-2">
          <p className="font-medium text-foreground">Thông báo</p>
          <div className="flex items-center gap-1">
            {unreadCount > 0 ? (
              <Button
                variant="link"
                className="h-auto p-0 text-xs"
                disabled={marking}
                onClick={() => void markAllRead()}
              >
                Đã đọc tất cả
              </Button>
            ) : null}
            <Button variant="link" className="h-auto p-0 text-xs" asChild>
              <Link href="/admin/contacts" onClick={() => setOpen(false)}>
                Liên hệ
              </Link>
            </Button>
          </div>
        </div>
        {items.length === 0 ? (
          <p className="px-3 py-4 text-muted-foreground">
            Chưa có thông báo.
          </p>
        ) : (
          <ul className="max-h-80 overflow-y-auto bg-white">
            {items.map((item) => (
              <li key={item.notificationId} className="border-b border-[#e8edf3] last:border-0">
                <button
                  type="button"
                  className={`w-full px-3 py-2 text-left transition-colors hover:bg-[#eaf2fc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 ${
                    item.read ? "opacity-75" : "bg-[#f4f9ff]"
                  }`}
                  onClick={() => void openContactNotification(item)}
                >
                  <p className="font-medium text-foreground">{item.fullName}</p>
                  <p className="text-xs text-muted-foreground">
                    Yêu cầu tư vấn · {item.phone}
                    {item.interestedModelName
                      ? ` · ${item.interestedModelName}`
                      : ""}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(item.createdAt), {
                      addSuffix: true,
                      locale: vi,
                    })}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}