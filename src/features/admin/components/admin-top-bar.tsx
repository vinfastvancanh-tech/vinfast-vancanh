"use client";

import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { useEffect, useState } from "react";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { AdminNotificationsBell } from "@/features/admin/components/admin-notifications-bell";

function useNow(tickMs = 60_000) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), tickMs);
    return () => window.clearInterval(id);
  }, [tickMs]);
  return now;
}

export function AdminTopBar() {
  const now = useNow();

  return (
    <header className="relative z-20 flex h-12 shrink-0 items-center justify-between border-b border-[#e8edf3] bg-white px-3 md:px-4">
      <div className="flex min-w-0 items-center gap-2">
        <SidebarTrigger className="-ml-1 text-muted-foreground hover:text-foreground" />
        <Separator orientation="vertical" className="hidden h-5 sm:block" />
        <p className="hidden truncate text-sm font-medium text-foreground sm:block">
          Quản trị VinFast Vân Canh
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        <p className="text-xs text-muted-foreground sm:text-sm">
          <span className="hidden sm:inline">Thời gian cập nhật: </span>
          {now ? (
            <time dateTime={now.toISOString()}>
              {format(now, "HH:mm · dd/MM/yyyy", { locale: vi })}
            </time>
          ) : (
            <span className="inline-block min-w-[9rem]">—</span>
          )}
        </p>
        <AdminNotificationsBell />
      </div>
    </header>
  );
}