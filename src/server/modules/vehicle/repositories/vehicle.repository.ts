import { and, asc, eq, ilike, sql, type SQL } from "drizzle-orm";
import { db } from "@/server/db/client";
import { vehicles } from "@/server/db/schema";
import {
  decodeAdminCursor,
  encodeAdminCursor,
  type CursorPageResult,
} from "@/server/shared/admin-cursor";

export type VehicleRow = typeof vehicles.$inferSelect;

export const vehicleRepository = {
  async listAdmin(params: {
    limit: number;
    cursor?: string;
    search?: string;
    category?: string;
    published?: "true" | "false";
  }): Promise<CursorPageResult<VehicleRow>> {
    const { limit, cursor, search, category, published } = params;
    const baseFilters: SQL[] = [];
    if (search) baseFilters.push(ilike(vehicles.name, `%${search}%`));
    if (category) baseFilters.push(eq(vehicles.category, category));
    if (published === "true") baseFilters.push(eq(vehicles.isPublished, true));
    if (published === "false") baseFilters.push(eq(vehicles.isPublished, false));
    const baseWhere =
      baseFilters.length > 0 ? and(...baseFilters) : undefined;

    const decoded = cursor
      ? decodeAdminCursor<{ sortOrder: number; name: string; id: string }>(
          cursor,
        )
      : null;
    if (cursor && !decoded) {
      throw new Error("INVALID_CURSOR");
    }

    const pageFilters = [...baseFilters];
    if (decoded) {
      pageFilters.push(
        sql`(${vehicles.sortOrder}, ${vehicles.name}, ${vehicles.id}) > (${decoded.sortOrder}, ${decoded.name}, ${decoded.id}::uuid)`,
      );
    }
    const pageWhere =
      pageFilters.length > 0 ? and(...pageFilters) : undefined;
    const take = limit + 1;

    const [rows, totalRow] = await Promise.all([
      db
        .select()
        .from(vehicles)
        .where(pageWhere)
        .orderBy(
          asc(vehicles.sortOrder),
          asc(vehicles.name),
          asc(vehicles.id),
        )
        .limit(take),
      db
        .select({ count: sql<number>`count(*)` })
        .from(vehicles)
        .where(baseWhere),
    ]);

    const hasNextPage = rows.length > limit;
    const items = hasNextPage ? rows.slice(0, limit) : rows;
    const last = items[items.length - 1];
    const nextCursor =
      hasNextPage && last
        ? encodeAdminCursor({
            sortOrder: last.sortOrder,
            name: last.name,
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
    return db.query.vehicles.findFirst({ where: eq(vehicles.id, id) });
  },

  async create(values: typeof vehicles.$inferInsert) {
    const [row] = await db.insert(vehicles).values(values).returning();
    return row;
  },

  async update(id: string, patch: Partial<typeof vehicles.$inferInsert>) {
    const [row] = await db
      .update(vehicles)
      .set(patch)
      .where(eq(vehicles.id, id))
      .returning();
    return row ?? null;
  },

  async delete(id: string) {
    await db.delete(vehicles).where(eq(vehicles.id, id));
  },
};