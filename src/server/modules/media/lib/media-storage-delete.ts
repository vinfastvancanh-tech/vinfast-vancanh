import fs from "fs/promises";
import { resolveLocalMediaFile } from "@/server/media/local-paths";

export async function deleteStoredMediaObject(storageKey: string): Promise<void> {
  const abs = resolveLocalMediaFile(storageKey);
  if (!abs) return;
  await fs.unlink(abs).catch((e: NodeJS.ErrnoException) => {
    if (e.code !== "ENOENT") throw e;
  });
}