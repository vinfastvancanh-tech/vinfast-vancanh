import { LocalPublicMediaStorage } from "./local-public-storage";
import type { MediaScope, MediaStorage } from "./types";

let sharedStorage: MediaStorage | null = null;

function createStorage(): MediaStorage {
  return new LocalPublicMediaStorage();
}

/** Storage theo scope (xe / blog); nguồn: thư mục `uploads/` trên VPS. */
export function getMediaStorage(_scope: MediaScope): MediaStorage {
  sharedStorage ??= createStorage();
  return sharedStorage;
}

export function resolvePublicImagePath(
  path: string | null | undefined,
): string | null {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  if (path.startsWith("/")) return path;
  if (path.startsWith("uploads/") || path.startsWith("assets/")) {
    return `/${path}`;
  }
  const storage = getMediaStorage("vehicle");
  return storage.resolvePublicUrl(path);
}

export type { MediaScope, MediaStorage, StoredMedia } from "./types";
export { getMediaImageHostnames, getMediaProxyBaseUrl } from "./media-env";