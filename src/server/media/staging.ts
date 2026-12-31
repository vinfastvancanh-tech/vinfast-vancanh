import fs from "fs/promises";
import path from "path";
import { getLocalMediaRoot } from "@/server/media/local-paths";

/** Ảnh admin chưa “claim” (chưa lưu form) — không backup Drive. */
export const MEDIA_STAGING_PREFIX = "_staging";

export function isStagingStorageKey(storageKey: string): boolean {
  const n = storageKey.replace(/\\/g, "/").replace(/^\/+/, "");
  return n === MEDIA_STAGING_PREFIX || n.startsWith(`${MEDIA_STAGING_PREFIX}/`);
}

export function productionStorageKeyFromStaging(storageKey: string): string | null {
  const n = storageKey.replace(/\\/g, "/").replace(/^\/+/, "");
  if (!n.startsWith(`${MEDIA_STAGING_PREFIX}/`)) return null;
  return n.slice(MEDIA_STAGING_PREFIX.length + 1);
}

export function publicMediaUrl(storageKey: string): string {
  return `/api/media/${storageKey.replace(/\\/g, "/")}`;
}

/** Chuyển file từ `_staging/...` → `...` (sau khi lưu entity). */
export async function promoteStagingObject(storageKey: string): Promise<{
  storageKey: string;
  publicUrl: string;
} | null> {
  const destKey = productionStorageKeyFromStaging(storageKey);
  if (!destKey) return null;

  const root = getLocalMediaRoot();
  const srcAbs = path.join(root, storageKey);
  const destAbs = path.join(root, destKey);
  await fs.mkdir(path.dirname(destAbs), { recursive: true });
  try {
    await fs.rename(srcAbs, destAbs);
  } catch (e) {
    const err = e as NodeJS.ErrnoException;
    if (err.code === "EXDEV") {
      await fs.copyFile(srcAbs, destAbs);
      await fs.unlink(srcAbs).catch(() => undefined);
    } else if (err.code !== "ENOENT") {
      throw e;
    }
  }

  const stagingDir = path.dirname(srcAbs);
  await fs.rm(stagingDir, { recursive: true, force: true }).catch(() => undefined);

  return { storageKey: destKey, publicUrl: publicMediaUrl(destKey) };
}