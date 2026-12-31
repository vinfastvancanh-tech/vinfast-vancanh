import { and, desc, eq, ilike, sql, type SQL } from "drizzle-orm";
import { db } from "@/server/db/client";
import { contactSubmissions } from "@/server/db/schema";
import {
  decodeAdminCursor,
  encodeAdminCursor,
  type CursorPageResult,
} from "@/server/shared/admin-cursor";

export type ContactRow = typeof contactSubmissions.$inferSelect;

export const contactRepository = {
  async listAdmin(params: {
    limit: number;
    cursor?: string;
    search?: string;
    status?: string;
  }): Promise<CursorPageResult<ContactRow>> {
    const { limit, cursor, search, status } = params;
    const baseFilters: SQL[] = [];
    if (search) {
      baseFilters.push(ilike(contactSubmissions.fullName, `%${search}%`));
    }
    if (status) baseFilters.push(eq(contactSubmissions.status, status));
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
        sql`(${contactSubmissions.createdAt}, ${contactSubmissions.id}) < (${decoded.t}::timestamptz, ${decoded.id}::uuid)`,
      );
    }
    const pageWhere =
      pageFilters.length > 0 ? and(...pageFilters) : undefined;
    const take = limit + 1;

    const [rows, totalRow] = await Promise.all([
      db
        .select()
        .from(contactSubmissions)
        .where(pageWhere)
        .orderBy(
          desc(contactSubmissions.createdAt),
          desc(contactSubmissions.id),
        )
        .limit(take),
      db
        .select({ count: sql<number>`count(*)` })
        .from(contactSubmissions)
        .where(baseWhere),
    ]);

    const hasNextPage = rows.length > limit;
    const items = hasNextPage ? rows.slice(0, limit) : rows;
    const last = items[items.length - 1];
    const nextCursor =
      hasNextPage && last
        ? encodeAdminCursor({
            t: last.createdAt.toISOString(),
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
    return db.query.contactSubmissions.findFirst({
      where: eq(contactSubmissions.id, id),
    });
  },

  async insert(values: typeof contactSubmissions.$inferInsert) {
    const [row] = await db
      .insert(contactSubmissions)
      .values(values)
      .returning({
        id: contactSubmissions.id,
        fullName: contactSubmissions.fullName,
        phone: contactSubmissions.phone,
        interestedModelName: contactSubmissions.interestedModelName,
        createdAt: contactSubmissions.createdAt,
      });
    return row;
  },

  async updateStatus(id: string, status: string) {
    const [row] = await db
      .update(contactSubmissions)
      .set({ status, updatedAt: new Date() })
      .where(eq(contactSubmissions.id, id))
      .returning();
    return row ?? null;
  },

  async delete(id: string) {
    const [row] = await db
      .delete(contactSubmissions)
      .where(eq(contactSubmissions.id, id))
      .returning();
    return row ?? null;
  },
};