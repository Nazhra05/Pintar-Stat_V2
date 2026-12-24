import { and, count, eq, gt, inArray } from "drizzle-orm";
import type { Database } from "@/infrastructure/db/client";
import {
  courses,
  courseSteps,
  opds,
  stepCompletions,
  users,
} from "@/infrastructure/db/schema";

const DEV_OPD = {
  slug: "diskominfo-solsel",
  name: "Dinas Komunikasi dan Informatika Kabupaten Solok Selatan",
} as const;

export const DEV_USER = {
  fullName: "Rahmi",
  email: "rahmi@pintar-stat.local",
} as const;

const COURSES = [
  {
    position: 0,
    name: "Datamu Sudah Statistik",
    title: "Melek Data",
    steps: [
      "Data atau statistik?",
      "Mengolah data jadi statistik",
      "Sensus, Survei, Kompromin",
      "Siapa yang memakai angkamu",
    ],
  },
  {
    position: 1,
    name: "Tabel yang Rapi",
    title: "Penjernih Data",
    steps: [
      "Satu sel, satu nilai",
      "Satuan yang sama",
      "Satu nama untuk satu wilayah",
      "Tidak melapor bukan nol",
    ],
  },
  {
    position: 2,
    name: "Angka Ringkasan",
    title: "Detektif Data",
    steps: [
      "Total yang cocok",
      "Persen dari apa?",
      "Rata-rata atau median",
      "Naik berapa?",
    ],
  },
  {
    position: 3,
    name: "Menyajikan Data",
    title: "Pencerita Data",
    steps: [
      "Grafik untuk pertanyaan",
      "Grafik yang menipu",
      "Judul, satuan, tahun, sumber",
    ],
  },
  {
    position: 4,
    name: "Peranmu di Satu Data",
    title: "Penerjemah Kebutuhan",
    steps: [
      "Dari mejamu ke portal",
      "Kalender setahun",
      "Pilih Dataku",
      "Isi satu baris Daftar Data",
    ],
  },
  {
    position: 5,
    name: "Satu Arti untuk Satu Angka",
    title: "Arsitek Data",
    steps: [
      "Definisi mengubah angka",
      "Kelompok mengubah cerita",
      "Kartu Standar Data Dataku",
      "Menggabung dengan kode",
    ],
  },
  {
    position: 6,
    name: "Surat untuk Penggantimu",
    title: "Penjaga Jejak Data",
    steps: [
      "Tabel tanpa keterangan",
      "Tiga jenis keterangan",
      "Metadata variabel Dataku",
    ],
  },
  {
    position: 7,
    name: "Cek Sebelum Kirim",
    title: "Penjaga Mutu",
    steps: [
      "Wajar atau tidak",
      "Ada yang hilang",
      "Nama dan NIK tidak ikut terbit",
      "Format yang bisa dipakai",
    ],
  },
  {
    position: 8,
    name: "Rutin Tiap Tahun",
    title: "Nakhoda Data",
    steps: [
      "Kirim paket Dataku",
      "Kalau OPD membuat survei",
      "Catat, bakukan, reviu, perbarui",
      "Peta besar",
    ],
  },
] as const;

// Provisional dummy data (D-23). `done` = number of steps the fictional agent completed.
const OPD_SEED: { slug: string; name: string; agents: { name: string; done: number }[] }[] = [
  { slug: "disdik-solsel", name: "Dinas Pendidikan Kabupaten Solok Selatan", agents: [{ name: "Agen Delta", done: 4 }, { name: "Agen Echo", done: 3 }] },
  { slug: "dinkes-solsel", name: "Dinas Kesehatan Kabupaten Solok Selatan", agents: [{ name: "Agen Foxtrot", done: 4 }, { name: "Agen Golf", done: 3 }, { name: "Agen Hotel", done: 3 }] },
  { slug: "bappeda-solsel", name: "Badan Perencanaan Pembangunan Daerah Kabupaten Solok Selatan", agents: [{ name: "Agen India", done: 3 }, { name: "Agen Juliet", done: 3 }] },
  { slug: "pupr-solsel", name: "Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Solok Selatan", agents: [{ name: "Agen Kilo", done: 3 }, { name: "Agen Lima", done: 3 }] },
  { slug: "dinsos-solsel", name: "Dinas Sosial Kabupaten Solok Selatan", agents: [{ name: "Agen Mike", done: 2 }, { name: "Agen November", done: 3 }, { name: "Agen Oscar", done: 1 }] },
  { slug: "distan-solsel", name: "Dinas Pertanian Kabupaten Solok Selatan", agents: [{ name: "Agen Papa", done: 2 }, { name: "Agen Quebec", done: 1 }] },
  { slug: DEV_OPD.slug, name: DEV_OPD.name, agents: [{ name: "Agen Romeo", done: 2 }] },
  { slug: "dishub-solsel", name: "Dinas Perhubungan Kabupaten Solok Selatan", agents: [{ name: "Agen Sierra", done: 1 }, { name: "Agen Tango", done: 1 }] },
  { slug: "dlh-solsel", name: "Dinas Lingkungan Hidup Kabupaten Solok Selatan", agents: [{ name: "Agen Uniform", done: 1 }, { name: "Agen Victor", done: 1 }] },
  { slug: "bpbd-solsel", name: "Badan Penanggulangan Bencana Daerah Kabupaten Solok Selatan", agents: [{ name: "Agen Whiskey", done: 1 }, { name: "Agen Xray", done: 0 }] },
];

// OPD of the trial on 2026-12-28, from the participant list of Diskominfo; two names follow INDAH.
export const SERVER_OPDS = [
  DEV_OPD,
  { slug: "disdukcapil-solsel", name: "Dinas Kependudukan dan Pencatatan Sipil Kabupaten Solok Selatan" },
  { slug: "dppkbppa-solsel", name: "Dinas Pengendalian Penduduk, Keluarga Berencana, Pemberdayaan Perempuan dan Perlindungan Anak Kabupaten Solok Selatan" },
  { slug: "dpmptsp-solsel", name: "Dinas Penanaman Modal dan Pelayanan Terpadu Satu Pintu Kabupaten Solok Selatan" },
  { slug: "distan-solsel", name: "Dinas Pertanian, Ketahanan Pangan dan Perikanan Kabupaten Solok Selatan" },
  { slug: "disnakertrans-solsel", name: "Dinas Tenaga Kerja dan Transmigrasi Kabupaten Solok Selatan" },
  { slug: "bpkd-solsel", name: "Badan Pengelolaan Keuangan Daerah Kabupaten Solok Selatan" },
  { slug: "bappeda-solsel", name: "Badan Perencanaan Pembangunan, Riset dan Inovasi Daerah Kabupaten Solok Selatan" },
  { slug: "disperindagkop-solsel", name: "Dinas Perindustrian, Perdagangan, Koperasi, Usaha Kecil dan Menengah Kabupaten Solok Selatan" },
];

export const DEV_STATES = ["new", "step-3", "step-4", "kelas-1", "returning", "course-done"] as const;
export type DevState = (typeof DEV_STATES)[number];

const DAY_MS = 24 * 60 * 60 * 1000;

// Every seeded Langkah in course order. The fictional agents' `done` counts (max 4) stay inside Kelas 0.
async function stepIdsInOrder(db: Database): Promise<string[]> {
  const rows = await db
    .select({ id: courseSteps.id })
    .from(courseSteps)
    .innerJoin(courses, eq(courseSteps.courseId, courses.id))
    .orderBy(courses.position, courseSteps.position);
  return rows.map((r) => r.id);
}

async function seedCourses(db: Database) {
  for (const def of COURSES) {
    const [course] = await db
      .insert(courses)
      .values({ position: def.position, name: def.name, title: def.title })
      .onConflictDoUpdate({
        target: courses.position,
        set: { name: def.name, title: def.title, updatedAt: new Date() },
      })
      .returning({ id: courses.id });

    for (const [index, name] of def.steps.entries()) {
      await db
        .insert(courseSteps)
        .values({ courseId: course.id, position: index + 1, name })
        .onConflictDoUpdate({
          target: [courseSteps.courseId, courseSteps.position],
          set: { name, updatedAt: new Date() },
        });
    }

    const staleSteps = await db
      .select({ id: courseSteps.id })
      .from(courseSteps)
      .where(and(eq(courseSteps.courseId, course.id), gt(courseSteps.position, def.steps.length)));
    if (staleSteps.length > 0) {
      const staleIds = staleSteps.map((s) => s.id);
      await db.delete(stepCompletions).where(inArray(stepCompletions.stepId, staleIds));
      await db.delete(courseSteps).where(inArray(courseSteps.id, staleIds));
    }
  }
}

async function upsertOpd(db: Database, seed: { slug: string; name: string }) {
  const [opd] = await db
    .insert(opds)
    .values({ slug: seed.slug, name: seed.name })
    .onConflictDoUpdate({ target: opds.slug, set: { name: seed.name, updatedAt: new Date() } })
    .returning({ id: opds.id });
  return opd;
}

async function countRows(db: Database) {
  const [opdCount] = await db.select({ n: count() }).from(opds);
  const [userCount] = await db.select({ n: count() }).from(users);
  const [courseCount] = await db.select({ n: count() }).from(courses);
  const [stepCount] = await db.select({ n: count() }).from(courseSteps);
  const [completionCount] = await db.select({ n: count() }).from(stepCompletions);
  return {
    opds: opdCount.n,
    users: userCount.n,
    courses: courseCount.n,
    steps: stepCount.n,
    completions: completionCount.n,
  };
}

/** The server: Kelas, Langkah and the real OPD. Creates no account; agents register themselves. */
export async function seedServerData(db: Database) {
  await seedCourses(db);
  for (const opd of SERVER_OPDS) await upsertOpd(db, opd);
  return countRows(db);
}

/** Local dev and tests: adds the provisional OPD and their fictional agents. */
export async function seedCoreData(db: Database) {
  await seedCourses(db);

  const stepIds = await stepIdsInOrder(db);

  const now = new Date();
  for (const seed of OPD_SEED) {
    const opd = await upsertOpd(db, seed);

    const agents = seed.agents.map((a, i) => ({
      fullName: a.name,
      email: `${seed.slug}-${i + 1}@pintar-stat.local`,
      done: a.done,
    }));
    if (seed.slug === DEV_OPD.slug) agents.unshift({ ...DEV_USER, done: 0 });

    for (const agent of agents) {
      const [user] = await db
        .insert(users)
        .values({ fullName: agent.fullName, email: agent.email, opdId: opd.id, status: "approved" })
        .onConflictDoUpdate({
          target: users.email,
          set: { fullName: agent.fullName, opdId: opd.id, status: "approved", updatedAt: new Date() },
        })
        .returning({ id: users.id });
      if (agent.email === DEV_USER.email) continue;
      await db.delete(stepCompletions).where(eq(stepCompletions.userId, user.id));
      if (agent.done > 0) {
        await db
          .insert(stepCompletions)
          .values(stepIds.slice(0, agent.done).map((stepId) => ({ userId: user.id, stepId, completedAt: now })))
          .onConflictDoNothing({ target: [stepCompletions.userId, stepCompletions.stepId] });
      }
    }
  }

  return countRows(db);
}

/** Local dev only: replaces the completions of one account (default Rahmi) with the set for `state`. */
export async function seedDevProgress(db: Database, state: DevState, email: string = DEV_USER.email) {
  const [learner] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email));
  if (!learner) throw new Error(`No account for ${email}. Sign in and register in the app first.`);
  const stepIds = await stepIdsInOrder(db);
  await db.delete(stepCompletions).where(eq(stepCompletions.userId, learner.id));

  const now = Date.now();
  const plan =
    state === "step-3"
      ? { count: 2, at: new Date(now) }
      : state === "step-4"
        ? { count: 3, at: new Date(now) }
        : state === "kelas-1"
          ? { count: 4, at: new Date(now) }
          : state === "returning"
            ? { count: 2, at: new Date(now - 14 * DAY_MS) }
            : state === "course-done"
              ? { count: stepIds.length, at: new Date(now) }
              : { count: 0, at: new Date(now) };

  if (plan.count > 0) {
    await db
      .insert(stepCompletions)
      .values(
        stepIds.slice(0, plan.count).map((stepId) => ({
          userId: learner.id,
          stepId,
          completedAt: plan.at,
        })),
      );
  }
  return { state, learnerCompletions: plan.count };
}
