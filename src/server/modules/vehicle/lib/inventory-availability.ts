import { open } from "node:fs/promises";
import { matchPublicStockColors } from "@/features/vehicles/lib/inventory-availability";

// A separate, read-only runtime volume. Never place raw Sheets data under
// public/, do not bake inventory into a build or trust a client-supplied path.
const SNAPSHOT_PATH = "/run/vf-stock/availability.json";
const MAX_BYTES = 64 * 1024;

export async function readPublicStockColors(slug: string) {
  if (process.env.VF_PUBLIC_STOCK_ENABLED !== "true") return null;
  try {
    const file = await open(SNAPSHOT_PATH, "r");
    try {
      const stat = await file.stat();
      if (!stat.isFile() || stat.size === 0 || stat.size > MAX_BYTES) return null;
      const buffer = Buffer.alloc(MAX_BYTES + 1);
      const { bytesRead } = await file.read(buffer, 0, buffer.length, 0);
      if (bytesRead !== stat.size || bytesRead > MAX_BYTES) return null;
      return matchPublicStockColors(
        JSON.parse(buffer.subarray(0, bytesRead).toString("utf-8")),
        slug,
      );
    } finally {
      await file.close();
    }
  } catch {
    // Missing, invalid JSON, unreadable file: silently use existing CTA, no
    // availability language and no raw contents in logs or API responses.
    return null;
  }
}
