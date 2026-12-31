import fs from "fs/promises";
import path from "path";
import { folderForMediaKind } from "@/features/vehicles/lib/media-upload-kind";
import type { MediaUploadKind } from "@/features/vehicles/lib/media-upload-kind";
import { MEDIA_STAGING_PREFIX } from "@/server/media/staging";
import { getLocalMediaRoot } from "@/server/media/local-paths";
import type { MediaScope, MediaStorage, StoredMedia } from "./types";

function publicMediaUrl(storageKey: string): string {
  const key = storageKey.replace(/\\/g, "/");
  return `/api/media/${key}`;
}

export class LocalPublicMediaStorage implements MediaStorage {
  readonly driver = "local" as const;

  private publicRoot() {
    return getLocalMediaRoot();
  }

  async upload(
    _scope: MediaScope,
    file: { bytes: Uint8Array; fileName: string; contentType: string },
    options: { uploadId: string; mediaKind: MediaUploadKind },
  ): Promise<StoredMedia> {
    const safeName = file.fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
    const folder = folderForMediaKind(options.mediaKind);
    const uploadId = options.uploadId.replace(/[^a-zA-Z0-9-]/g, "");
    const relDir = path.posix.join(
      MEDIA_STAGING_PREFIX,
      ...folder.split("/"),
      uploadId,
    );
    const absDir = path.join(this.publicRoot(), relDir);
    await fs.mkdir(absDir, { recursive: true });

    const storageKey = path.posix.join(relDir, safeName);
    await fs.writeFile(path.join(this.publicRoot(), storageKey), file.bytes);

    return {
      storageKey,
      publicUrl: publicMediaUrl(storageKey),
      contentType: file.contentType,
    };
  }

  resolvePublicUrl(storageKey: string): string {
    if (storageKey.startsWith("http://") || storageKey.startsWith("https://")) {
      return storageKey;
    }
    if (storageKey.startsWith("/api/media/")) return storageKey;
    if (storageKey.startsWith("/uploads/") || storageKey.startsWith("/assets/")) {
      return storageKey;
    }
    if (storageKey.startsWith("uploads/") || storageKey.startsWith("assets/")) {
      return `/${storageKey}`;
    }
    return publicMediaUrl(storageKey);
  }
}