"use client";

import { useEffect, useRef } from "react";
import {
  BLOG_VIEW_COOLDOWN_MS,
  BLOG_VIEW_DWELL_MS,
  BLOG_VIEW_LS_PREFIX,
} from "@/features/blog/lib/blog-view-policy";
import { recordBlogView } from "@/features/blog/lib/actions/blog-view";

function getViewerId() {
  const key = "vf_viewer_id";
  let id = localStorage.getItem(key);
  if (!id) {
    id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `v-${Date.now()}`;
    localStorage.setItem(key, id);
  }
  return id;
}

function cooldownKey(slug: string) {
  return `${BLOG_VIEW_LS_PREFIX}${slug}`;
}

function inClientCooldown(slug: string) {
  const raw = localStorage.getItem(cooldownKey(slug));
  if (!raw) return false;
  const ts = Number(raw);
  return Number.isFinite(ts) && Date.now() - ts < BLOG_VIEW_COOLDOWN_MS;
}

function markClientCooldown(slug: string) {
  localStorage.setItem(cooldownKey(slug), String(Date.now()));
}

export function BlogPostViewTracker({ slug }: { slug: string }) {
  const sentRef = useRef(false);

  useEffect(() => {
    if (sentRef.current || inClientCooldown(slug)) return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const schedule = () => {
      clearTimeout(timer);
      if (document.visibilityState !== "visible") return;
      timer = setTimeout(() => {
        if (cancelled || sentRef.current || document.visibilityState !== "visible") {
          return;
        }
        void (async () => {
          const res = await recordBlogView(slug, getViewerId());
          if (res.ok) {
            sentRef.current = true;
            if (res.counted) markClientCooldown(slug);
          }
        })();
      }, BLOG_VIEW_DWELL_MS);
    };

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        clearTimeout(timer);
        return;
      }
      schedule();
    };

    schedule();
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [slug]);

  return null;
}