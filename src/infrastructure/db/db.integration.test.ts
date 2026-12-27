import { resetTestDatabase } from "@/infrastructure/db/test-database";
import { asc, eq, inArray, like, sql } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { DATAKU_SEEDS, DEFAULT_DATAKU } from "@/domain/learning/dataku-store";
import {
  decideRegistration,
  getAccountByEmail,
  listPendingRegistrations,
  registerAgent,
} from "@/infrastructure/db/accounts";
import { closeDb, db } from "@/infrastructure/db/client";
import { getDataku, updateDataku } from "@/infrastructure/db/dataku";
import { completeCourseStep, getCourseOverview, getLearnerProgress } from "@/infrastructure/db/learner-progress";
import { getOpdRankingThisMonth, getOpdRankThisMonth } from "@/infrastructure/db/opd-rank";
import { DEV_USER, seedCoreData, seedDevProgress } from "@/infrastructure/db/seed-data";
import {
  courses,
  courseSteps,
  opds,
  stepCompletions,
  users,
} from "@/infrastructure/db/schema";

async function rahmiId() {
  const [row] = await db.select({ id: users.id }).from(users).where(eq(users.email, DEV_USER.email));
  return row.id;
}

const AGENT_EMAIL = "test-registration@pintar-stat.local";
let opdA: string;
let opdB: string;

/** What the queue of the admin shows for this account now. */
async function seenBy(id: string) {
  const [row] = await db.select({ fullName: users.fullName, opdId: users.opdId }).from(users).where(eq(users.id, id));
  return row;
}

const removeTestAgents = () => db.delete(users).where(like(users.email, "test-registration%"));

beforeAll(() => resetTestDatabase(db));
afterAll(closeDb);

describe("registration and approval", () => {
  beforeAll(async () => {
    await seedCoreData(db);
    const rows = await db
      .select({ id: opds.id })
      .from(opds)
      .where(inArray(opds.slug, ["disdik-solsel", "dinkes-solsel"]));
    [opdA, opdB] = rows.map((r) => r.id);
  });
  beforeEach(removeTestAgents);
  afterAll(async () => {
    await removeTestAgents();
  });

  it("saves a new agent as pending and lists it for the admin", async () => {
    await registerAgent(db, { email: AGENT_EMAIL, fullName: "Siti", opdId: opdA });
    expect(await getAccountByEmail(db, AGENT_EMAIL)).toMatchObject({
      fullName: "Siti",
      opdId: opdA,
      status: "pending",
    });
    const queue = await listPendingRegistrations(db);
    expect(queue.filter((r) => r.email === AGENT_EMAIL)).toHaveLength(1);
  });

  it("approves once; a decided registration cannot be decided again", async () => {
    await registerAgent(db, { email: AGENT_EMAIL, fullName: "Siti", opdId: opdA });
    const { id } = (await getAccountByEmail(db, AGENT_EMAIL))!;
    expect(await decideRegistration(db, id, await seenBy(id), "approved")).toEqual({ fullName: "Siti" });
    expect(await decideRegistration(db, id, await seenBy(id), "rejected")).toBeNull();
    expect((await getAccountByEmail(db, AGENT_EMAIL))?.status).toBe("approved");
  });

  it("lets an approved agent ask for another OPD: out of the ranking until the admin agrees, and the progress stays", async () => {
    const now = new Date();
    const scoreOf = async (opdId: string) => (await getOpdRankingThisMonth(db, now)).find((o) => o.id === opdId)!;
    const queued = async () => (await listPendingRegistrations(db)).find((r) => r.email === AGENT_EMAIL);
    const nameOf = async (opdId: string) => (await db.select().from(opds).where(eq(opds.id, opdId)))[0].name;
    await registerAgent(db, { email: AGENT_EMAIL, fullName: "Siti", opdId: opdA });
    const { id } = (await getAccountByEmail(db, AGENT_EMAIL))!;
    expect((await queued())!.previousOpdName).toBeNull();
    const [agentsA, agentsB] = [(await scoreOf(opdA)).agents, (await scoreOf(opdB)).agents];
    await decideRegistration(db, id, await seenBy(id), "approved");
    await completeCourseStep(db, id, 0, 1);
    expect((await scoreOf(opdA)).agents).toBe(agentsA + 1);

    await registerAgent(db, { email: AGENT_EMAIL, fullName: "Siti Aminah", opdId: opdB });
    expect(await getAccountByEmail(db, AGENT_EMAIL)).toMatchObject({ id, fullName: "Siti Aminah", opdId: opdB, status: "pending" });
    expect((await queued())!.previousOpdName).toBe(await nameOf(opdA));
    expect([(await scoreOf(opdA)).agents, (await scoreOf(opdB)).agents]).toEqual([agentsA, agentsB]);

    // Nothing can be sent over a request that waits, and a corrected one still says where the agent comes from
    await registerAgent(db, { email: AGENT_EMAIL, fullName: "Orang Lain", opdId: opdA });
    expect(await getAccountByEmail(db, AGENT_EMAIL)).toMatchObject({ fullName: "Siti Aminah", opdId: opdB });
    await decideRegistration(db, id, await seenBy(id), "rejected");
    await registerAgent(db, { email: AGENT_EMAIL, fullName: "Siti", opdId: opdB });
    expect((await queued())!.previousOpdName).toBe(await nameOf(opdA));

    await decideRegistration(db, id, await seenBy(id), "approved");
    expect((await scoreOf(opdB)).agents).toBe(agentsB + 1);
    expect(await db.select().from(stepCompletions).where(eq(stepCompletions.userId, id))).toHaveLength(1);
    const [row] = await db.select().from(users).where(eq(users.id, id));
    expect(row.previousOpdId).toBeNull(); // kept only while it is asked for
  });

  it("lets a rejected agent send corrected data and keeps the same account", async () => {
    await registerAgent(db, { email: AGENT_EMAIL, fullName: "Siti", opdId: opdA });
    const { id } = (await getAccountByEmail(db, AGENT_EMAIL))!;
    await decideRegistration(db, id, await seenBy(id), "rejected");

    await registerAgent(db, { email: AGENT_EMAIL, fullName: "Siti Aminah", opdId: opdB });
    expect(await getAccountByEmail(db, AGENT_EMAIL)).toMatchObject({
      id,
      fullName: "Siti Aminah",
      opdId: opdB,
      status: "pending",
    });
  });

  it("does not decide on data the admin has not seen", async () => {
    await registerAgent(db, { email: AGENT_EMAIL, fullName: "Siti", opdId: opdA });
    const { id } = (await getAccountByEmail(db, AGENT_EMAIL))!;
    const old = await seenBy(id);
    await decideRegistration(db, id, old, "rejected");
    await registerAgent(db, { email: AGENT_EMAIL, fullName: "Siti", opdId: opdB });

    expect(await decideRegistration(db, id, old, "approved")).toBeNull();
    expect(await decideRegistration(db, id, { ...(await seenBy(id)), fullName: "Sita" }, "approved")).toBeNull();
    expect((await getAccountByEmail(db, AGENT_EMAIL))?.status).toBe("pending");
    expect(await decideRegistration(db, id, await seenBy(id), "approved")).toEqual({ fullName: "Siti" });
  });

  it("lets a public account register for an OPD, which waits for the admin and keeps its progress", async () => {
    const [umum] = await db.select({ id: opds.id }).from(opds).where(eq(opds.kind, "umum"));
    await registerAgent(db, { email: AGENT_EMAIL, fullName: "Siti", opdId: umum.id }, "approved");
    const { id } = (await getAccountByEmail(db, AGENT_EMAIL))!;
    await completeCourseStep(db, id, 0, 1);

    await registerAgent(db, { email: AGENT_EMAIL, fullName: "Siti Aminah", opdId: opdA });
    expect(await getAccountByEmail(db, AGENT_EMAIL)).toMatchObject({ id, fullName: "Siti Aminah", opdId: opdA, status: "pending" });
    expect(await db.select().from(stepCompletions).where(eq(stepCompletions.userId, id))).toHaveLength(1);

    // Waiting for an OPD, it is no public account any more: nothing can be sent over it
    await registerAgent(db, { email: AGENT_EMAIL, fullName: "Siti", opdId: umum.id }, "approved");
    expect(await getAccountByEmail(db, AGENT_EMAIL)).toMatchObject({ opdId: opdA, status: "pending" });
  });

  it("counts an agent in the OPD ranking only after approval", async () => {
    const now = new Date();
    const scoreOfA = async () => (await getOpdRankingThisMonth(db, now)).find((o) => o.id === opdA)!.score;
    const before = await scoreOfA();

    await registerAgent(db, { email: AGENT_EMAIL, fullName: "Siti", opdId: opdA });
    const { id } = (await getAccountByEmail(db, AGENT_EMAIL))!;
    const steps = await db.select({ id: courseSteps.id }).from(courseSteps);
    await db
      .insert(stepCompletions)
      .values(steps.map((s) => ({ userId: id, stepId: s.id, completedAt: now })));
    expect(await scoreOfA()).toBe(before);

    await decideRegistration(db, id, await seenBy(id), "approved");
    expect(await scoreOfA()).toBeGreaterThan(before);
    await db.delete(users).where(eq(users.id, id));
  });
});

describe("accounts from outside the OPD", () => {
  it("never puts BPS or the public in the OPD ranking, however much they learn", async () => {
    await seedCoreData(db);
    const before = await getOpdRankingThisMonth(db, new Date());
    const outside = await db.select().from(opds).where(inArray(opds.kind, ["bps", "umum"]));
    expect(outside.map((o) => o.slug).sort()).toEqual(["bps", "umum"]);
    const steps = await db.select({ id: courseSteps.id }).from(courseSteps);
    try {
      for (const { id: opdId, slug } of outside) {
        const email = `test-registration-${slug}@pintar-stat.local`;
        await registerAgent(db, { email, fullName: "Luar OPD", opdId }, "approved");
        const { id } = (await getAccountByEmail(db, email))!;
        await db.insert(stepCompletions).values(steps.map((s) => ({ userId: id, stepId: s.id, completedAt: new Date() })));
      }
      expect(await getOpdRankingThisMonth(db, new Date())).toEqual(before);
    } finally {
      await removeTestAgents();
    }
  });
});

describe("Dataku of an account", () => {
  const other = "test-registration-lain@pintar-stat.local";
  const idOf = async (email: string) => (await getAccountByEmail(db, email))!.id;

  beforeEach(async () => {
    await seedCoreData(db);
    await removeTestAgents();
    const [opd] = await db.select({ id: opds.id }).from(opds).where(eq(opds.slug, "disdik-solsel"));
    for (const email of [AGENT_EMAIL, other]) await registerAgent(db, { email, fullName: "Siti", opdId: opd.id }, "approved");
  });
  afterAll(async () => {
    await removeTestAgents();
  });

  it("belongs to one account only", async () => {
    const [mine, theirs] = [await idOf(AGENT_EMAIL), await idOf(other)];
    expect(await getDataku(db, mine)).toBeNull();
    await updateDataku(db, mine, DATAKU_SEEDS.kominfo);
    expect(await getDataku(db, mine)).toMatchObject(DATAKU_SEEDS.kominfo);
    expect(await getDataku(db, theirs)).toBeNull();
  });

  it("keeps the parts that a save does not name", async () => {
    const id = await idOf(AGENT_EMAIL);
    const standarData = { ...DEFAULT_DATAKU.standarData, konsep: "Menara" };
    await updateDataku(db, id, { ...DEFAULT_DATAKU, ...DATAKU_SEEDS.kominfo });
    await updateDataku(db, id, { standarData });
    await updateDataku(db, id, { schedule: "Bulanan", daftarDataFilled: true }); // an older screen on another device
    expect(await getDataku(db, id)).toMatchObject({ sector: "kominfo", standarData, schedule: "Bulanan", daftarDataFilled: true });
  });

  it("starts from the example for who has chosen nothing", async () => {
    const id = await idOf(AGENT_EMAIL);
    const standarData = { ...DEFAULT_DATAKU.standarData, konsep: "Balita" };
    await updateDataku(db, id, { standarData });
    expect(await getDataku(db, id)).toEqual({ ...DEFAULT_DATAKU, standarData });
  });
});

describe("account and learning data foundation", () => {
  it("has exactly the expected tables in the public schema", async () => {
    const result = await db.execute(
      sql`select table_name from information_schema.tables where table_schema = 'public' order by table_name`,
    );
    expect(result.rows.map((row) => row.table_name)).toEqual([
      "course_steps",
      "courses",
      "opds",
      "step_completions",
      "users",
    ]);
  });

  it("seeds idempotently: same counts after two runs", async () => {
    const first = await seedCoreData(db);
    const second = await seedCoreData(db);
    expect(second).toEqual(first);
    expect(first).toMatchObject({ opds: 12, courses: 9, steps: 30 });
    const [opd] = await db.select().from(opds).where(eq(opds.slug, "diskominfo-solsel"));
    const [rahmi] = await db.select().from(users).where(eq(users.email, DEV_USER.email));
    expect(rahmi.fullName).toBe("Rahmi");
    expect(rahmi.opdId).toBe(opd.id);
  });

  it("rejects a user whose opd_id does not exist with FK code 23503", async () => {
    const email = "orphan@pintar-stat.local";
    try {
      await expect(
        db.insert(users).values({
          opdId: "00000000-0000-0000-0000-000000000000",
          fullName: "Orphan",
          email,
        }),
      ).rejects.toMatchObject({ cause: { code: "23503" } });
    } finally {
      await db.delete(users).where(eq(users.email, email));
    }
  });

  it("dev states give the expected completions and learner path", async () => {
    await seedCoreData(db);
    const id = await rahmiId();
    const statuses = async () =>
      (await getLearnerProgress(db, id)).course?.steps.map((s) => s.status);

    await seedDevProgress(db, "new");
    expect(await statuses()).toEqual(["current", ...Array(3).fill("upcoming")]);

    await seedDevProgress(db, "step-3");
    const step3 = await getLearnerProgress(db, id);
    expect(step3.course?.steps.map((s) => s.status)).toEqual([
      "done", "done", "current", "upcoming",
    ]);

    await seedDevProgress(db, "returning");
    const returning = await getLearnerProgress(db, id);
    const days = (Date.now() - returning.lastCompletedAt!.getTime()) / 86_400_000;
    expect(days).toBeGreaterThan(13.9);
    expect(days).toBeLessThan(14.1);

    await seedDevProgress(db, "course-done");
    const done = await getLearnerProgress(db, id);
    expect(done.title).toBe("Pengelola Statistik Sektoral");
    expect(done.course).toBeNull();

    await seedDevProgress(db, "kelas-1");
    const kelas1 = await getLearnerProgress(db, id);
    expect(kelas1.title).toBe("Pengolah Data");
    expect(kelas1.course?.position).toBe(1);
    expect(kelas1.course?.steps.map((s) => s.status)).toEqual([
      "current", ...Array(3).fill("upcoming"),
    ]);
  });

  it("seeds Kelas 1 Tabel yang Rapi with its four Langkah in order", async () => {
    await seedCoreData(db);
    const [kelas1] = await db.select().from(courses).where(eq(courses.position, 1));
    expect(kelas1).toMatchObject({ name: "Tabel yang Rapi", title: "Penyusun Tabel Statistik" });
    const steps = await db
      .select({ position: courseSteps.position, name: courseSteps.name })
      .from(courseSteps)
      .where(eq(courseSteps.courseId, kelas1.id))
      .orderBy(asc(courseSteps.position));
    expect(steps).toEqual([
      { position: 1, name: "Tabel Rapi" },
      { position: 2, name: "Satuan" },
      { position: 3, name: "Kode Referensi" },
      { position: 4, name: "Data Kosong dan Nol" },
    ]);
  });

  it("seeds Kelas 2 Angka Ringkasan and Kelas 3 Menyajikan Data in order", async () => {
    await seedCoreData(db);
    const [kelas2] = await db.select().from(courses).where(eq(courses.position, 2));
    expect(kelas2).toMatchObject({ name: "Angka Ringkasan", title: "Analis Statistik" });
    const k2Steps = await db
      .select({ position: courseSteps.position, name: courseSteps.name })
      .from(courseSteps)
      .where(eq(courseSteps.courseId, kelas2.id))
      .orderBy(asc(courseSteps.position));
    expect(k2Steps).toEqual([
      { position: 1, name: "Konsistensi Total" },
      { position: 2, name: "Persentase" },
      { position: 3, name: "Rata-rata dan Median" },
      { position: 4, name: "Pertumbuhan" },
    ]);

    const [kelas3] = await db.select().from(courses).where(eq(courses.position, 3));
    expect(kelas3).toMatchObject({ name: "Menyajikan Data", title: "Penyaji Statistik" });
    const k3Steps = await db
      .select({ position: courseSteps.position, name: courseSteps.name })
      .from(courseSteps)
      .where(eq(courseSteps.courseId, kelas3.id))
      .orderBy(asc(courseSteps.position));
    expect(k3Steps).toEqual([
      { position: 1, name: "Jenis Grafik" },
      { position: 2, name: "Sumbu Grafik" },
      { position: 3, name: "Keterangan Tabel" },
    ]);
  });

  it("seeds Kelas 4 Peranmu di Satu Data and Kelas 5 Satu Arti untuk Satu Angka in order", async () => {
    await seedCoreData(db);
    const [kelas4] = await db.select().from(courses).where(eq(courses.position, 4));
    expect(kelas4).toMatchObject({ name: "Peranmu di Satu Data", title: "Produsen Data" });
    const k4Steps = await db
      .select({ position: courseSteps.position, name: courseSteps.name })
      .from(courseSteps)
      .where(eq(courseSteps.courseId, kelas4.id))
      .orderBy(asc(courseSteps.position));
    expect(k4Steps).toEqual([
      { position: 1, name: "Produsen Data dan Walidata" },
      { position: 2, name: "Daftar Data" },
    ]);

    const [kelas5] = await db.select().from(courses).where(eq(courses.position, 5));
    expect(kelas5).toMatchObject({ name: "Satu Arti untuk Satu Angka", title: "Ahli Standar Data" });
    const k5Steps = await db
      .select({ position: courseSteps.position, name: courseSteps.name })
      .from(courseSteps)
      .where(eq(courseSteps.courseId, kelas5.id))
      .orderBy(asc(courseSteps.position));
    expect(k5Steps).toEqual([
      { position: 1, name: "Definisi" },
      { position: 2, name: "Klasifikasi" },
      { position: 3, name: "Standar Data" },
    ]);
  });

  it("seeds Kelas 6 Surat untuk Penggantimu and Kelas 7 Cek Sebelum Kirim in order", async () => {
    await seedCoreData(db);
    const [kelas6] = await db.select().from(courses).where(eq(courses.position, 6));
    expect(kelas6).toMatchObject({ name: "Surat untuk Penggantimu", title: "Ahli Metadata" });
    const k6Steps = await db
      .select({ position: courseSteps.position, name: courseSteps.name })
      .from(courseSteps)
      .where(eq(courseSteps.courseId, kelas6.id))
      .orderBy(asc(courseSteps.position));
    expect(k6Steps).toEqual([
      { position: 1, name: "Jenis Metadata" },
      { position: 2, name: "Metadata Variabel" },
    ]);

    const [kelas7] = await db.select().from(courses).where(eq(courses.position, 7));
    expect(kelas7).toMatchObject({ name: "Cek Sebelum Kirim", title: "Penjamin Mutu Data" });
    const k7Steps = await db
      .select({ position: courseSteps.position, name: courseSteps.name })
      .from(courseSteps)
      .where(eq(courseSteps.courseId, kelas7.id))
      .orderBy(asc(courseSteps.position));
    expect(k7Steps).toEqual([
      { position: 1, name: "Akurasi" },
      { position: 2, name: "Kerahasiaan" },
      { position: 3, name: "Format Terbuka" },
      { position: 4, name: "Relevansi dan Aktualitas" },
      { position: 5, name: "Objektivitas" },
    ]);
  });

  it("seeds Kelas 8 Rutin Tiap Tahun in order", async () => {
    await seedCoreData(db);
    const [kelas8] = await db.select().from(courses).where(eq(courses.position, 8));
    expect(kelas8).toMatchObject({ name: "Rutin Tiap Tahun", title: "Pengelola Statistik Sektoral" });
    const k8Steps = await db
      .select({ position: courseSteps.position, name: courseSteps.name })
      .from(courseSteps)
      .where(eq(courseSteps.courseId, kelas8.id))
      .orderBy(asc(courseSteps.position));
    expect(k8Steps).toEqual([
      { position: 1, name: "ROMANTIK" },
      { position: 2, name: "Reviu Data" },
      { position: 3, name: "Pemutakhiran" },
    ]);
  });

  it("opens the first Langkah of every Kelas after 0.1, and keeps the order inside a Kelas", async () => {
    await seedCoreData(db);
    await seedDevProgress(db, "new");
    const id = await rahmiId();
    await expect(completeCourseStep(db, id, 8, 1)).rejects.toThrow("not open");

    await completeCourseStep(db, id, 0, 1);
    await expect(completeCourseStep(db, id, 8, 2)).rejects.toThrow("not open");
    await completeCourseStep(db, id, 8, 1);
    await completeCourseStep(db, id, 8, 2);
    const overview = await getCourseOverview(db, id);
    expect(overview[8].steps.map((s) => s.status)).toEqual(["done", "done", "current"]);
  });

  it("completeCourseStep marks a Langkah complete idempotently and unlocks the next Langkah", async () => {
    await seedCoreData(db);
    await seedDevProgress(db, "new");
    const id = await rahmiId();

    await completeCourseStep(db, id, 0, 1);
    await completeCourseStep(db, id, 0, 1);

    const progress = await getLearnerProgress(db, id);
    expect(progress.course?.steps.map((s) => s.status)).toEqual([
      "done", "current", ...Array(2).fill("upcoming"),
    ]);
  });

  it("completeCourseStep refuses a Langkah that is not open yet", async () => {
    await seedCoreData(db);
    await seedDevProgress(db, "new");
    const id = await rahmiId();

    await expect(completeCourseStep(db, id, 0, 3)).rejects.toThrow("not open");
    await expect(completeCourseStep(db, id, 9, 1)).rejects.toThrow("not open");

    const progress = await getLearnerProgress(db, id);
    expect(progress.course?.steps.map((s) => s.status)).toEqual([
      "current", ...Array(3).fill("upcoming"),
    ]);
  });

  it("ranks Diskominfo 7 of 10 at state new, and gives an OPD without a Langkah this month no number", async () => {
    await seedCoreData(db);
    await seedDevProgress(db, "new");
    const [dev] = await db.select().from(opds).where(eq(opds.slug, "diskominfo-solsel"));
    expect(await getOpdRankThisMonth(db, dev.id, new Date())).toEqual({ rank: 7, total: 10 });

    const slugs = ["aaa-tie-1", "aaa-tie-2"];
    try {
      const [tie1, tie2] = await db
        .insert(opds)
        .values([
          { slug: "aaa-tie-1", name: "Aaa Tie 1" },
          { slug: "aaa-tie-2", name: "Aaa Tie 2" },
        ])
        .returning({ id: opds.id });
      const [user] = await db
        .insert(users)
        .values({ opdId: tie2.id, fullName: "Tie", email: "tie@pintar-stat.local" })
        .returning({ id: users.id });
      const [step] = await db.select({ id: courseSteps.id }).from(courseSteps).limit(1);
      await db
        .insert(stepCompletions)
        .values({ userId: user.id, stepId: step.id, completedAt: new Date(Date.now() - 40 * 86_400_000) });

      expect(await getOpdRankThisMonth(db, tie1.id, new Date())).toEqual({ rank: null, total: 12 });
      expect(await getOpdRankThisMonth(db, tie2.id, new Date())).toEqual({ rank: null, total: 12 });
    } finally {
      await db.delete(users).where(eq(users.email, "tie@pintar-stat.local"));
      await db.delete(opds).where(inArray(opds.slug, slugs));
    }
  });

  it("re-seeding refreshes stale dummy completions into the current month", async () => {
    await seedCoreData(db);
    const [romeo] = await db.select({ id: users.id }).from(users).where(eq(users.fullName, "Agen Romeo"));
    await db
      .update(stepCompletions)
      .set({ completedAt: new Date(Date.now() - 40 * 86_400_000) })
      .where(eq(stepCompletions.userId, romeo.id));

    await seedCoreData(db);
    const rows = await db
      .select({ at: stepCompletions.completedAt })
      .from(stepCompletions)
      .where(eq(stepCompletions.userId, romeo.id));
    expect(rows.length).toBe(2);
    for (const r of rows) expect(Date.now() - r.at.getTime()).toBeLessThan(60_000);
  });

  it("counts completions by the Asia/Jakarta month boundary", async () => {
    await seedCoreData(db);
    await seedDevProgress(db, "new");
    const now = new Date("2026-11-01T01:00:00+07:00");
    const slugs = ["bnd-in", "bnd-out"];
    const emails = ["bnd-in@pintar-stat.local", "bnd-out@pintar-stat.local"];
    try {
      const [inOpd, outOpd] = await db
        .insert(opds)
        .values([
          { slug: slugs[0], name: "Bnd In" },
          { slug: slugs[1], name: "Aaa Bnd Out" },
        ])
        .returning({ id: opds.id });
      const inserted = await db
        .insert(users)
        .values([
          { opdId: inOpd.id, status: "approved" as const, fullName: "Bnd In", email: emails[0] },
          { opdId: outOpd.id, status: "approved" as const, fullName: "Bnd Out", email: emails[1] },
        ])
        .returning({ id: users.id, email: users.email });
      const idOf = (email: string) => inserted.find((u) => u.email === email)!.id;
      const [step] = await db.select({ id: courseSteps.id }).from(courseSteps).limit(1);
      await db.insert(stepCompletions).values([
        { userId: idOf(emails[0]), stepId: step.id, completedAt: new Date("2026-10-31T18:00:00Z") },
        { userId: idOf(emails[1]), stepId: step.id, completedAt: new Date("2026-10-31T16:59:00Z") },
      ]);

      const rankIn = await getOpdRankThisMonth(db, inOpd.id, now);
      const rankOut = await getOpdRankThisMonth(db, outOpd.id, now);
      expect(rankIn.rank).not.toBeNull();
      expect(rankOut.rank).toBeNull();
    } finally {
      await db.delete(users).where(inArray(users.email, emails));
      await db.delete(opds).where(inArray(opds.slug, slugs));
    }
  });

  it("scores an OPD by completions per user, not by raw completions", async () => {
    await seedCoreData(db);
    await seedDevProgress(db, "new");
    const slugs = ["aaa-many-users", "aab-one-user"];
    const emails = ["many1@pintar-stat.local", "many2@pintar-stat.local", "many3@pintar-stat.local", "many4@pintar-stat.local", "one1@pintar-stat.local"];
    try {
      const [many, one] = await db
        .insert(opds)
        .values([
          { slug: slugs[0], name: "Aaa Many Users" },
          { slug: slugs[1], name: "Aab One User" },
        ])
        .returning({ id: opds.id });
      const inserted = await db
        .insert(users)
        .values([
          ...emails.slice(0, 4).map((email, i) => ({ opdId: many.id, status: "approved" as const, fullName: `Many ${i}`, email })),
          { opdId: one.id, status: "approved" as const, fullName: "One", email: emails[4] },
        ])
        .returning({ id: users.id, email: users.email });
      const [step] = await db.select({ id: courseSteps.id }).from(courseSteps).limit(1);
      const idOf = (email: string) => inserted.find((u) => u.email === email)!.id;
      // many: 2 completions / 4 users = 0.5; one: 1 completion / 1 user = 1.
      await db.insert(stepCompletions).values(
        [emails[0], emails[1], emails[4]].map((email) => ({ userId: idOf(email), stepId: step.id, completedAt: new Date() })),
      );

      const rankMany = await getOpdRankThisMonth(db, many.id, new Date());
      const rankOne = await getOpdRankThisMonth(db, one.id, new Date());
      expect(rankOne.rank).toBeLessThan(rankMany.rank!);
    } finally {
      await db.delete(users).where(inArray(users.email, emails));
      await db.delete(opds).where(inArray(opds.slug, slugs));
    }
  });
});
