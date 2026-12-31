import { and, asc, desc, eq, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/server/db/client";
import { blogPosts } from "@/server/db/schema";
import {
  decodeAdminCursor,
  encodeAdminCursor,
  type CursorPageResult,
} from "@/server/shared/admin-cursor";

import { firstPublicationTimestamp } from "../lib/publication-time";
import { preserveBlogSlug } from "../lib/preserve-blog-slug";

export type BlogPostRow = typeof blogPosts.$inferSelect;

export const blogRepository = {
  async listAdmin(params: {
    limit: number;
    cursor?: string;
    search?: string;
    status?: string;
  }): Promise<CursorPageResult<BlogPostRow>> {
    const { limit, cursor, search, status } = params;
    const baseFilters: SQL[] = [];
    if (search) baseFilters.push(ilike(blogPosts.title, `%${search}%`));
    if (status) baseFilters.push(eq(blogPosts.status, status));
    const baseWhere =
      baseFilters.length > 0 ? and(...baseFilters) : undefined;

    const decoded = cursor
      ? decodeAdminCursor<{ t: string; id: string }>(cursor)
      : null;
    if (cursor && !decoded) {
      throw new Error("INVALID_CURSOR");
    }

    const pageFilters = [...baseFilters];
    if (decoded) {
      pageFilters.push(
        sql`(${blogPosts.updatedAt}, ${blogPosts.id}) < (${decoded.t}::timestamptz, ${decoded.id}::uuid)`,
      );
    }
    const pageWhere =
      pageFilters.length > 0 ? and(...pageFilters) : undefined;
    const take = limit + 1;

    const [rows, totalRow] = await Promise.all([
      db
        .select()
        .from(blogPosts)
        .where(pageWhere)
        .orderBy(desc(blogPosts.updatedAt), desc(blogPosts.id))
        .limit(take),
      db
        .select({ count: sql<number>`count(*)` })
        .from(blogPosts)
        .where(baseWhere),
    ]);

    const hasNextPage = rows.length > limit;
    const items = hasNextPage ? rows.slice(0, limit) : rows;
    const last = items[items.length - 1];
    const nextCursor =
      hasNextPage && last
        ? encodeAdminCursor({
            t: last.updatedAt.toISOString(),
            id: last.id,
          })
        : null;

    return {
      items,
      total: Number(totalRow[0]?.count ?? 0),
      limit,
      nextCursor,
      hasNextPage,
    };
  },

  findById(id: string) {
    return db.query.blogPosts.findFirst({ where: eq(blogPosts.id, id) });
  },

  async create(values: typeof blogPosts.$inferInsert) {
    const [row] = await db.insert(blogPosts).values(values).returning();
    return row;
  },

  async update(
    id: string,
    patch: Omit<Partial<typeof blogPosts.$inferInsert>, "publishedAt">,
  ) {
    // Never write a different URL through an ordinary article update.
    const safePatch = preserveBlogSlug(patch);
    // Only the explicit publish transition needs to read the previous state.
    // Lock the row through the update so parallel saves cannot reset its date.
    if (safePatch.status === "published") {
      return db.transaction(async (tx) => {
        const [current] = await tx
          .select({ status: blogPosts.status, publishedAt: blogPosts.publishedAt })
          .from(blogPosts)
          .where(eq(blogPosts.id, id))
          .for("update");
        if (!current) return null;

        const publishedAt = firstPublicationTimestamp(
          current,
          safePatch.status,
          safePatch.updatedAt ?? new Date(),
        );
        const [row] = await tx
          .update(blogPosts)
          .set(publishedAt === undefined ? safePatch : { ...safePatch, publishedAt })
          .where(eq(blogPosts.id, id))
          .returning();
        return row ?? null;
      });
    }

    const [row] = await db
      .update(blogPosts)
      .set(safePatch)
      .where(eq(blogPosts.id, id))
      .returning();
    return row ?? null;
  },

  async delete(id: string) {
    await db.delete(blogPosts).where(eq(blogPosts.id, id));
  },

  async listPublished(params: {
    limit: number;
    offset: number;
    search?: string;
  }) {
    const { limit, offset, search } = params;
    const conditions = [eq(blogPosts.status, "published")];
    if (search) {
      conditions.push(
        or(
          ilike(blogPosts.title, `%${search}%`),
          ilike(blogPosts.excerpt, `%${search}%`),
        )!,
      );
    }
    const where = and(...conditions);
    const [items, totalRow] = await Promise.all([
      db
        .select()
        .from(blogPosts)
        .where(where)
        .orderBy(
          asc(
            sql`CASE WHEN ${blogPosts.featuredRank} IS NULL THEN 1 ELSE 0 END`,
          ),
          asc(blogPosts.featuredRank),
          desc(blogPosts.publishedAt),
        )
        .limit(limit)
        .offset(offset),
      db
        .select({ count: sql<number>`count(*)` })
        .from(blogPosts)
        .where(where),
    ]);
    return { items, total: Number(totalRow[0]?.count ?? 0), limit, offset };
  },

  async listPublishedLinks(slugs: readonly string[]) {
    return db
      .select({ slug: blogPosts.slug, title: blogPosts.title })
      .from(blogPosts)
      .where(and(eq(blogPosts.status, "published"), inArray(blogPosts.slug, [...slugs])));
  },

  findPublishedBySlug(slug: string) {
    return db.query.blogPosts.findFirst({
      where: and(eq(blogPosts.slug, slug), eq(blogPosts.status, "published")),
    });
  },
};