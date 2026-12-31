import { v4 as uuid } from "uuid";
import {
  isMediaKindAllowedForScope,
  parseMediaUploadKind,
  type MediaUploadScope,
} from "@/features/vehicles/lib/media-upload-kind";
import { getMediaStorage, type MediaScope } from "@/server/media";
import { registerMediaUpload } from "../lib/media-registry";

const ALLOWED = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

function toMediaScope(scope: MediaUploadScope): MediaScope {
  return scope;
}

export type UploadResult =
  | {
      ok: true;
      scope: MediaUploadScope;
      mediaType: string;
      mediaId: string;
      storageKey: string;
      url: string;
    }
  | { ok: false; error: string; status: number };

export const uploadsAdminService = {
  async upload(
    routeScope: MediaUploadScope,
    form: FormData,
  ): Promise<UploadResult> {
    const file = form.get("file");
    const mediaKind = parseMediaUploadKind(form.get("mediaType"));
    if (!(file instanceof File)) {
      return { ok: false, error: "file is required", status: 400 };
    }
    if (!mediaKind) {
      return { ok: false, error: "mediaType is required", status: 400 };
    }
    if (!isMediaKindAllowedForScope(mediaKind, routeScope)) {
      return {
        ok: false,
        error: "mediaType does not match upload route",
        status: 400,
      };
    }
    if (!ALLOWED.has(file.type)) {
      return { ok: false, error: "Invalid file type", status: 400 };
    }
    if (file.size > 10 * 1024 * 1024) {
      return { ok: false, error: "File too large", status: 400 };
    }

    const uploadId = uuid();
    const storage = getMediaStorage(toMediaScope(routeScope));
    const bytes = new Uint8Array(await file.arrayBuffer());
    const stored = await storage.upload(
      toMediaScope(routeScope),
      { bytes, fileName: file.name, contentType: file.type },
      { uploadId, mediaKind },
    );

    await registerMediaUpload({
      id: uploadId,
      scope: routeScope,
      mediaType: mediaKind,
      storageKey: stored.storageKey,
      publicUrl: stored.publicUrl,
    });

    return {
      ok: true,
      scope: routeScope,
      mediaType: mediaKind,
      mediaId: uploadId,
      storageKey: stored.storageKey,
      url: stored.publicUrl,
    };
  },
};