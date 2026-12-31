"use client";

import { useEffect } from "react";
import { recordMarketingEvent } from "@/features/marketing/lib/marketing-events";

export function MarketingEventListener() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const placement = location.pathname.startsWith("/xe/") ? "vehicle_detail" :
        location.pathname.startsWith("/tin-tuc/") ? "article" : "landing";
      if (event.target.closest('button[data-consultation="true"]')) {
        return recordMarketingEvent("consultation_click", placement);
      }
      const link = event.target.closest("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;
      const href = link.getAttribute("href") || "";
      if (href.startsWith("tel:")) return recordMarketingEvent("phone_click", placement);
      let url: URL;
      try { url = new URL(href, location.origin); } catch { return; }
      if (url.hostname === "zalo.me") return recordMarketingEvent("zalo_click", placement);
      if ((url.hostname === "www.google.com" || url.hostname === "google.com") && url.pathname.startsWith("/maps")) return recordMarketingEvent("maps_click", placement);
      if (url.origin !== location.origin) return;
      if (url.pathname.startsWith("/xe/")) return recordMarketingEvent("vehicle_detail_click", placement);
      if (["#lienhe", "#tuvan", "#lead-pdp-footer-wrapper"].includes(url.hash)) recordMarketingEvent("consultation_click", placement);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
