import type { MediaUploadKind } from "@/features/vehicles/lib/media-upload-kind";

export type MediaScope = "vehicle" | "blog" | "landing";

export type StoredMedia = {
  storageKey: string;
  publicUrl: string;
  contentType: string;
};

export interface MediaStorage {
  upload(
    scope: MediaScope,
    file: { bytes: Uint8Array; fileName: string; contentType: string },
    options: { uploadId: string; mediaKind: MediaUploadKind },
  ): Promise<StoredMedia>;
  resolvePublicUrl(storageKey: string): string;
}