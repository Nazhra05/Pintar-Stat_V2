// Import this first in an integration test: the database client reads DATABASE_URL when it is loaded.
import "dotenv/config";
import { existsSync } from "node:fs";
import { sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import type { Database } from "@/infrastructure/db/client";

/** The disposable database of verify-pintar-stat, never the dev database with real accounts. */
const TEST_DB = "pintar_stat_verify";

const url = new URL(process.env.DATABASE_URL ?? "");
url.pathname = `/${TEST_DB}`;
process.env.DATABASE_URL = url.toString();

/** Empties the test database and builds it again from the migrations. */
export async function resetTestDatabase(db: Database) {
  if (existsSync(".verify-instance.json")) {
    throw new Error("The verify-pintar-stat server uses this database; run `control.mjs down` first.");
  }
  const { rows } = await db.execute(sql`select current_database() as name`);
  if (rows[0].name !== TEST_DB) throw new Error(`Connected to ${rows[0].name}, expected ${TEST_DB}.`);
  await db.execute(sql`drop schema if exists drizzle cascade`);
  await db.execute(sql`drop schema if exists public cascade`);
  await db.execute(sql`create schema public`);
  await migrate(db, { migrationsFolder: "drizzle" });
}
