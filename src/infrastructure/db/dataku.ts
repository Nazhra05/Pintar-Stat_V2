import { eq, sql } from "drizzle-orm";
import { DEFAULT_DATAKU, parseDataku, type DatakuState } from "@/domain/learning/dataku-store";
import type { Database } from "@/infrastructure/db/client";
import { users } from "@/infrastructure/db/schema";

export async function getDataku(db: Database, userId: string) {
  const [row] = await db.select({ dataku: users.dataku }).from(users).where(eq(users.id, userId)).limit(1);
  return parseDataku(row?.dataku);
}

/** Writes the named parts and leaves the others. Who has chosen nothing yet works on the example. */
export async function updateDataku(db: Database, userId: string, patch: Partial<DatakuState>) {
  await db
    .update(users)
    .set({
      dataku: sql`coalesce(${users.dataku}, ${JSON.stringify(DEFAULT_DATAKU)}::jsonb) || ${JSON.stringify(patch)}::jsonb`,
    })
    .where(eq(users.id, userId));
}
