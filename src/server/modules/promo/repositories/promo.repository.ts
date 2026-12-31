import { db } from "@/server/db/client";
import { landingPromo } from "@/server/db/schema";

const DEFAULT_ID = "default";

export const promoRepository = {
  findDefault() {
    return db.query.landingPromo.findFirst({
      where: (t, { eq }) => eq(t.id, DEFAULT_ID),
    });
  },

  async upsertDefault(
    body: Omit<typeof landingPromo.$inferInsert, "id">,
  ) {
    const [row] = await db
      .insert(landingPromo)
      .values({ id: DEFAULT_ID, ...body, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: landingPromo.id,
        set: { ...body, updatedAt: new Date() },
      })
      .returning();
    return row;
  },
};