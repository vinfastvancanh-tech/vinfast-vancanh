import { promotedBlogCover } from "@/features/blog/lib/blog-cover";
import { eq } from "drizzle-orm";
import { db } from "@/server/db/client";
import type { VehicleColorVariant } from "@/server/db/schema";
import { blogPosts, vehicles } from "@/server/db/schema";
import {
  loadLandingSiteSettings,
  upsertLandingSiteSettings,
} from "@/server/modules/landing/repositories/landing-settings.repository";

function normalizeMediaUrlForMatch(url: string): string {
  return url.trim().replace(/\/+$/, "");
}

function replaceUrl(
  url: string | null | undefined,
  map: Map<string, string>,
): string | null | undefined {
  if (!url?.trim()) return url;
  const key = normalizeMediaUrlForMatch(url);
  return map.get(key) ?? url;
}

/** Sau promote staging → cập nhật URL trong bản ghi entity. */
export async function patchEntityMediaUrls(
  entity: { type: string; id: string },
  replacements: Map<string, string>,
): Promise<void> {
  if (replacements.size === 0) return;

  if (entity.type === "vehicle") {
    const row = await db.query.vehicles.findFirst({
      where: eq(vehicles.id, entity.id),
    });
    if (!row) return;
    const gallery: VehicleColorVariant[] = Array.isArray(row.gallery)
      ? row.gallery.map((item) => {
          const g = item as VehicleColorVariant;
          return {
            ...g,
            imageSrc: replaceUrl(g.imageSrc, replacements) ?? g.imageSrc,
          };
        })
      : [];
    await db
      .update(vehicles)
      .set({
        heroImageSrc: replaceUrl(row.heroImageSrc, replacements) ?? row.heroImageSrc,
        gallery,
        updatedAt: new Date(),
      })
      .where(eq(vehicles.id, entity.id));
    return;
  }

  if (entity.type === "blog_post") {
    const row = await db.query.blogPosts.findFirst({
      where: eq(blogPosts.id, entity.id),
    });
    if (!row) return;
    let bodyMd = row.bodyMd ?? "";
    for (const [from, to] of replacements) {
      bodyMd = bodyMd.split(from).join(to);
      const fromDecoded = decodeURIComponent(from);
      if (fromDecoded !== from) {
        bodyMd = bodyMd.split(fromDecoded).join(to);
      }
    }
    const coverImageSrc = promotedBlogCover(row.coverImageSrc, replacements);
    await db
      .update(blogPosts)
      .set({
        ...(row.coverImageSrc !== coverImageSrc ? { coverImageSrc } : {}),
        ...(bodyMd !== row.bodyMd ? { bodyMd } : {}),
        updatedAt: new Date(),
      })
      .where(eq(blogPosts.id, entity.id));
    return;
  }

  if (entity.type === "landing_settings") {
    const current = await loadLandingSiteSettings();
    const heroSlides = current.heroSlides.map((s) => ({
      ...s,
      imageSrc: replaceUrl(s.imageSrc, replacements) ?? s.imageSrc,
    }));
    await upsertLandingSiteSettings({
      heroSlides,
      aboutImageSrc:
        replaceUrl(current.aboutImageSrc, replacements) ?? current.aboutImageSrc,
    });
  }
}