import { and, asc, eq, inArray, or } from "drizzle-orm";
import type { Database } from "@/infrastructure/db/client";
import { opds, users } from "@/infrastructure/db/schema";

export async function getAccountByEmail(db: Database, email: string) {
  const [row] = await db
    .select({
      id: users.id,
      opdId: users.opdId,
      fullName: users.fullName,
      email: users.email,
      status: users.status,
      opdName: opds.name,
      opdKind: opds.kind,
    })
    .from(users)
    .innerJoin(opds, eq(users.opdId, opds.id))
    .where(eq(users.email, email))
    .limit(1);
  return row ?? null;
}

/** Everything an account can come from: the OPD, BPS and the public. */
export async function listOpds(db: Database) {
  return db.select({ id: opds.id, name: opds.name, kind: opds.kind }).from(opds).orderBy(asc(opds.name));
}

/** Saves a registration, pending unless the caller says otherwise. Overwrites only what `mayRegister` allows; the progress stays. */
export async function registerAgent(
  db: Database,
  agent: { email: string; fullName: string; opdId: string },
  status: "pending" | "approved" = "pending",
) {
  await db
    .insert(users)
    .values({ ...agent, status })
    .onConflictDoUpdate({
      target: users.email,
      set: {
        fullName: agent.fullName,
        opdId: agent.opdId,
        status,
        updatedAt: new Date(),
      },
      setWhere: or(
        eq(users.status, "rejected"),
        inArray(users.opdId, db.select({ id: opds.id }).from(opds).where(eq(opds.kind, "umum"))),
      ),
    });
}

export async function listPendingRegistrations(db: Database) {
  return db
    .select({
      id: users.id,
      fullName: users.fullName,
      email: users.email,
      opdId: users.opdId,
      opdName: opds.name,
      registeredAt: users.updatedAt,
    })
    .from(users)
    .innerJoin(opds, eq(users.opdId, opds.id))
    .where(eq(users.status, "pending"))
    .orderBy(asc(users.updatedAt));
}

/** Returns null when the registration is no longer waiting, or is not what the admin saw (`seen`). */
export async function decideRegistration(
  db: Database,
  userId: string,
  seen: { readonly fullName: string; readonly opdId: string },
  status: "approved" | "rejected",
) {
  const [row] = await db
    .update(users)
    .set({ status, updatedAt: new Date() })
    .where(
      and(
        eq(users.id, userId),
        eq(users.status, "pending"),
        eq(users.fullName, seen.fullName),
        eq(users.opdId, seen.opdId),
      ),
    )
    .returning({ fullName: users.fullName });
  return row ?? null;
}
