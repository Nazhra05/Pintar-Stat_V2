import { integer, jsonb, pgEnum, pgTable, text, timestamp, unique, uuid } from "drizzle-orm/pg-core";

/** Where an account comes from. Besides the OPD there is one row for BPS and one for the public (D-59). */
export const opdKind = pgEnum("opd_kind", ["opd", "bps", "umum"]);

export const opds = pgTable("opds", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  kind: opdKind("kind").notNull().default("opd"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const userStatus = pgEnum("user_status", ["pending", "approved", "rejected"]);

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  opdId: uuid("opd_id")
    .notNull()
    .references(() => opds.id, { onDelete: "restrict" }),
  /** Where an approved account asks to move away from, for the admin to see; null once decided on (D-63). */
  previousOpdId: uuid("previous_opd_id").references(() => opds.id, { onDelete: "set null" }),
  fullName: text("full_name").notNull(),
  email: text("email").notNull().unique(),
  status: userStatus("status").notNull().default("pending"),
  /** The dataset the learner works on (D-61). Null until one is chosen in 4.2. */
  dataku: jsonb("dataku"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const courses = pgTable("courses", {
  id: uuid("id").defaultRandom().primaryKey(),
  position: integer("position").notNull().unique(),
  name: text("name").notNull(),
  title: text("title").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const courseSteps = pgTable(
  "course_steps",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "restrict" }),
    position: integer("position").notNull(),
    name: text("name").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [unique().on(t.courseId, t.position)],
);

export const stepCompletions = pgTable(
  "step_completions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    stepId: uuid("step_id")
      .notNull()
      .references(() => courseSteps.id, { onDelete: "restrict" }),
    completedAt: timestamp("completed_at", { withTimezone: true }).notNull(),
  },
  (t) => [unique().on(t.userId, t.stepId)],
);
