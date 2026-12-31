"use client";

import { useEffect } from "react";

/** Gắn tên model lên `<html>` để `SiteHeader` hiển thị subnav PDP khi cuộn. */
export function VehiclePdpPageMeta({ modelName }: { modelName: string }) {
  useEffect(() => {
    document.documentElement.dataset.pdpModel = modelName;
    return () => {
      delete document.documentElement.dataset.pdpModel;
    };
  }, [modelName]);

  return null;
}