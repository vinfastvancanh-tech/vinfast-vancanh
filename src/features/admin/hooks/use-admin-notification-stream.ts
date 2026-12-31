"use client";

import { useEffect } from "react";

const MAX_BACKOFF_MS = 60_000;
const BASE_BACKOFF_MS = 1_000;

function nextBackoffMs(attempt: number): number {
  const exp = Math.min(MAX_BACKOFF_MS, BASE_BACKOFF_MS * 2 ** attempt);
  const jitter = Math.floor(Math.random() * 400);
  return exp + jitter;
}

export function useAdminNotificationStream(
  onContact: (data: string) => void,
): void {
  useEffect(() => {
    let es: EventSource | null = null;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;
    let attempt = 0;

    function scheduleReconnect() {
      if (cancelled) return;
      const delay = nextBackoffMs(attempt);
      attempt += 1;
      retryTimer = setTimeout(connect, delay);
    }

    function connect() {
      if (cancelled) return;
      es = new EventSource("/api/admin/notifications/stream", {
        withCredentials: true,
      });

      es.addEventListener("open", () => {
        attempt = 0;
      });

      es.addEventListener("contact", (ev) => {
        onContact((ev as MessageEvent).data);
      });

      es.onerror = () => {
        es?.close();
        es = null;
        scheduleReconnect();
      };
    }

    connect();

    return () => {
      cancelled = true;
      if (retryTimer) clearTimeout(retryTimer);
      es?.close();
    };
  }, [onContact]);
}