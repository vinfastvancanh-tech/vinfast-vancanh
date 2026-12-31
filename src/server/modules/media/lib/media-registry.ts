import { and, eq, inArray, or } from "drizzle-orm";
import { db } from "@/server/db/client";
import { mediaUploads } from "@/server/db/schema";
import { patchEntityMediaUrls } from "@/server/modules/landing/lib/media-entity-urls";
import { deleteStoredMediaObject } from "@/server/modules/media/lib/media-storage-delete";
import { enqueueMediaCloudBackup } from "@/server/queue/producers";
import {
  isStagingStorageKey,
  promoteStagingObject,
} from "@/server/media/staging";

export function normalizeMediaUrlForMatch(url: string): string {
  return url.trim().replace(/\/+$/, "");
}

function storageKeyFromPublicUrl(url: string): string | null {
  const normalized = normalizeMediaUrlForMatch(url);
  const media = normalized.match(/\/api\/media\/(.+)$/);
  if (media?.[1]) {
    return media[1]
      .split("/")
      .map((p) => decodeURIComponent(p))
      .join("/");
  }
  const local = normalized.match(/\/uploads\/(.+)$/);
  if (local?.[1]) return local[1];
  return null;
}

export async function registerMediaUpload(input: {
  id: string;
  scope: string;
  mediaType: string;
  storageKey: string;
  publicUrl: string;
}): Promise<void> {
  await db.insert(mediaUploads).values({
    id: input.id,
    storageKey: input.storageKey,
    publicUrl: input.publicUrl,
    scope: input.scope,
    mediaType: input.mediaType,
    status: "pending",
  });
}

export async function claimMediaUrls(
  urls: string[],
  entity: { type: string; id: string },
): Promise<void> {
  const normalized = [...new Set(urls.map(normalizeMediaUrlForMatch).filter(Boolean))];
  const storageKeys = [
    ...new Set(
      urls
        .map(storageKeyFromPublicUrl)
        .filter((k): k is string => Boolean(k)),
    ),
  ];
  if (normalized.length === 0 && storageKeys.length === 0) return;

  const now = new Date();
  const matchUrl =
    normalized.length > 0
      ? inArray(mediaUploads.publicUrl, normalized)
      : undefined;
  const matchKey =
    storageKeys.length > 0
      ? inArray(mediaUploads.storageKey, storageKeys)
      : undefined;

  const predicate =
    matchUrl && matchKey
      ? and(eq(mediaUploads.status, "pending"), or(matchUrl, matchKey))
      : matchUrl
        ? and(eq(mediaUploads.status, "pending"), matchUrl)
        : and(eq(mediaUploads.status, "pending"), matchKey!);

  const rows = await db.select().from(mediaUploads).where(predicate);
  const replacements = new Map<string, string>();

  for (const row of rows) {
    const oldPublic = normalizeMediaUrlForMatch(row.publicUrl);
    let storageKey = row.storageKey;
    let publicUrl = row.publicUrl;

    if (isStagingStorageKey(storageKey)) {
      const promoted = await promoteStagingObject(storageKey);
      if (promoted) {
        replacements.set(oldPublic, normalizeMediaUrlForMatch(promoted.publicUrl));
        storageKey = promoted.storageKey;
        publicUrl = promoted.publicUrl;
      }
    }

    await db
      .update(mediaUploads)
      .set({
        status: "attached",
        attachedEntityType: entity.type,
        attachedEntityId: entity.id,
        attachedAt: now,
        storageKey,
        publicUrl,
      })
      .where(eq(mediaUploads.id, row.id));

    if (!isStagingStorageKey(storageKey)) {
      void enqueueMediaCloudBackup(storageKey);
    }
  }

  await patchEntityMediaUrls(entity, replacements);
}

export function scheduleMediaClaim(
  urls: string[],
  entity: { type: string; id: string },
): void {
  queueMicrotask(() => {
    void claimMediaUrls(urls, entity).catch((err) => {
      console.error("[media-registry] claim failed", err);
    });
  });
}

export async function purgeOrphanMediaUploads(): Promise<{
  scanned: number;
  deleted: number;
}> {
  const retentionDays = Number(process.env.ORPHAN_MEDIA_RETENTION_DAYS ?? "3");
  const stagingHours = Number(process.env.STAGING_MEDIA_RETENTION_HOURS ?? "24");
  const prodCutoff = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000);
  const stagingCutoff = new Date(Date.now() - stagingHours * 60 * 60 * 1000);

  const pending = await db
    .select()
    .from(mediaUploads)
    .where(eq(mediaUploads.status, "pending"));

  const rows = pending.filter((row) => {
    if (isStagingStorageKey(row.storageKey)) {
      return row.createdAt < stagingCutoff;
    }
    return row.createdAt < prodCutoff;
  });

  let deleted = 0;
  const now = new Date();
  for (const row of rows) {
    try {
      await deleteStoredMediaObject(row.storageKey);
    } catch (err) {
      console.error("[media-registry] delete failed", row.storageKey, err);
      continue;
    }
    await db
      .update(mediaUploads)
      .set({ status: "deleted", deletedAt: now })
      .where(eq(mediaUploads.id, row.id));
    deleted += 1;
  }

  return { scanned: rows.length, deleted };
}