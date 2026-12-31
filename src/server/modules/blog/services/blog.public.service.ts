import { readBlogCover } from "@/features/blog/lib/blog-cover";
import { resolveBlogPostCta } from "@/features/blog/lib/blog-cta";
import { blogPosts } from "@/server/db/schema";
import { blogRepository } from "../repositories/blog.repository";

type BlogRow = typeof blogPosts.$inferSelect;

function mapSummary(row: BlogRow) {
  const cover = readBlogCover(row.coverImageSrc);
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    coverImage: cover.src,
    coverImageAlt: cover.alt,
    publishedAt: row.publishedAt?.toISOString() ?? null,
    tags: row.tags,
    featuredRank: row.featuredRank,
    viewCount: row.viewCount,
  };
}

export const blogPublicService = {
  async list(params: {
    limit: number;
    offset: number;
    search?: string;
  }) {
    const { items, total, limit, offset } =
      await blogRepository.listPublished(params);
    return {
      items: items.map(mapSummary),
      total,
      limit,
      offset,
    };
  },

  async getBySlug(slug: string) {
    const row = await blogRepository.findPublishedBySlug(slug);
    if (!row) return null;
    const resolved = resolveBlogPostCta(row.bodyMd, row.ctaLabel, row.ctaHref);
    return {
      ...mapSummary(row),
      bodyMd: resolved.bodyMd,
      ctaLabel: resolved.ctaLabel,
      ctaHref: resolved.ctaHref,
      viewCount: row.viewCount,
    };
  },
};