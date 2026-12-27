import { MONTHS } from "../beranda/period";
import { DATA_SOURCE_OPTIONS, SCHEDULE_CHIPS, describeScheduleMismatch, type ScheduleChip } from "./dataku-choice";
import type { IlaHint } from "./hint";

/**
 * Daftar Data. The learner makes a list of data, and people who look for a figure open it row by row:
 * first which data belong on it, then how often each is renewed, then last year's list after things
 * have changed, and at the end one row for their own office.
 * Basis: modul-01, 4.1 and 5.1. Card: `docs/content/v3/17-daftar-data.md`. Stories and figures are invented.
 */

export const LESSON_42_TOTAL_STEPS = 4;

/** The drought: the month in which the list matters most. */
const AUGUST = 7;
const DECEMBER = 11;

/* ---------- Schedules ---------- */

export type Schedule = Extract<ScheduleChip, "Bulanan" | "Triwulanan" | "Semesteran" | "Tahunan">;
export const SCHEDULES: readonly Schedule[] = ["Bulanan", "Triwulanan", "Semesteran", "Tahunan"];
const TIMES_A_YEAR: Readonly<Record<Schedule, number>> = { Bulanan: 12, Triwulanan: 4, Semesteran: 2, Tahunan: 1 };

const EVERY: Readonly<Record<Schedule, string>> = {
  Bulanan: "tiap bulan",
  Triwulanan: "tiap tiga bulan",
  Semesteran: "dua kali setahun",
  Tahunan: "sekali setahun",
};

/** The months in which the office fills in a new form. Four forms in a year is every three months. */
type Forms = readonly number[];
const FORMS: Readonly<Record<Schedule, Forms>> = {
  Bulanan: MONTHS.map((_, month) => month),
  Triwulanan: [0, 3, 6, 9],
  Semesteran: [5, 11],
  Tahunan: [11],
};

function rhythmOf(forms: Forms): Schedule {
  return SCHEDULES.find((schedule) => TIMES_A_YEAR[schedule] === forms.length)!;
}

/** The form that is on the list in this month, when the schedule renews it less often than it is made. Null when none of this year is. */
function listedForm(forms: Forms, schedule: Schedule, month: number): number | null {
  const period = 12 / TIMES_A_YEAR[schedule];
  const renewed = Math.floor((month + 1) / period) * period - 1;
  return forms.filter((form) => form <= renewed).pop() ?? null;
}

/* ---------- The data ---------- */

/** Somebody looks for the figure in this month, and this is what comes of it. */
interface OwnData {
  readonly name: string;
  readonly month: number;
  readonly who: string;
  readonly helped: string;
  /** It is not on the list, so somebody counts it again. */
  readonly recount: string;
  /** The list has an old figure. */
  readonly misled: string;
  /** Two offices have it on their list. */
  readonly doubled: string;
}

/** What the officers of Dinas PU record themselves. */
const OWN = {
  sumur: {
    name: "Sumur bor yang mengalir",
    month: 7,
    who: "BPBD",
    helped: "Tangki air langsung berangkat.",
    recount: "Satu nagari menunggu air 9 hari.",
    misled: "Tangki air datang ke sumur yang sudah kering.",
    doubled: "Tangki air tertahan 3 hari.",
  },
  mataAir: {
    name: "Mata air yang mengalir",
    month: 7,
    who: "BPBD",
    helped: "Tangki air langsung mengisi di sana.",
    recount: "Satu nagari menunggu air 8 hari.",
    misled: "Tangki air pulang kosong.",
    doubled: "Tangki air berangkat 2 hari kemudian.",
  },
  tangki: {
    name: "Tangki air keliling",
    month: 7,
    who: "BPBD",
    helped: "Tangki BPBD pergi ke nagari yang belum kebagian.",
    recount: "Dua tangki datang ke nagari yang sama.",
    misled: "Nagari yang sudah kebagian didatangi lagi.",
    doubled: "Satu nagari tidak didatangi tangki.",
  },
  saluran: {
    name: "Saluran yang tersumbat",
    month: 10,
    who: "Kecamatan",
    helped: "Salurannya dibersihkan sebelum air naik.",
    recount: "Air masuk ke rumah warga.",
    misled: "Saluran yang tersumbat meluap.",
    doubled: "Alat pembersihnya menunggu 2 hari.",
  },
  pipa: {
    name: "Rumah tersambung pipa",
    month: 9,
    who: "Dinas Kesehatan",
    helped: "Air bersih dikirim ke rumah yang belum tersambung.",
    recount: "Warga menunggu air bersih 7 hari.",
    misled: "Air bersih datang ke rumah yang sudah punya.",
    doubled: "Air bersih dikirim ke 50 rumah yang sudah punya.",
  },
  jalan: {
    name: "Jalan yang berlubang",
    month: 6,
    who: "Dinas Perhubungan",
    helped: "Bus sekolah lewat jalan yang mulus.",
    recount: "Anak-anak berjalan kaki 8 hari.",
    misled: "Bus sekolah terperosok di lubang baru.",
    doubled: "Bus sekolah terlambat seminggu.",
  },
  jembatan: {
    name: "Jembatan yang rusak",
    month: 9,
    who: "Dinas Sosial",
    helped: "Truk beras langsung lewat jalan yang aman.",
    recount: "Satu nagari menunggu beras 5 hari.",
    misled: "Truk beras tertahan di jembatan rusak.",
    doubled: "Truk beras menunggu 2 hari.",
  },
} satisfies Record<string, OwnData>;

export type OwnId = keyof typeof OWN;

interface OtherFile {
  readonly name: string;
  /** Who made it, as it stands on the front of the file. */
  readonly front: string;
  readonly month: number;
  readonly who: string;
  /** What is found on the list: the figure of the other office and the old copy, or something that is no figure. */
  readonly listed: readonly Figure[];
  readonly label: string;
}

const twoFigures = (office: string, theirs: string, copy: string): readonly Figure[] => [
  { text: theirs, from: `dari ${office}` },
  { text: copy, from: "dari salinanmu" },
];

/** What also lies on the desk: copies from other offices, and paper that nobody needs as data. */
const OTHERS = {
  warga: {
    name: "Jumlah warga",
    front: "salinan dari Dukcapil",
    month: 7,
    who: "BPBD",
    listed: twoFigures("Dukcapil", "10.000 orang", "9.000 orang"),
    label: "1.000 orang tidak kebagian air.",
  },
  hujan: {
    name: "Curah hujan",
    front: "salinan dari BMKG",
    month: 2,
    who: "Petani",
    listed: twoFigures("BMKG", "hujan lebat", "belum hujan"),
    label: "Bibit petani terendam.",
  },
  siswa: {
    name: "Jumlah siswa",
    front: "salinan dari Dinas Pendidikan",
    month: 6,
    who: "Pembagi tas sekolah",
    listed: twoFigures("Dinas Pendidikan", "450 anak", "400 anak"),
    label: "50 anak tidak kebagian tas.",
  },
  balita: {
    name: "Jumlah balita",
    front: "salinan dari Dinas Kesehatan",
    month: 3,
    who: "Pembagi susu",
    listed: twoFigures("Dinas Kesehatan", "340 balita", "300 balita"),
    label: "40 balita tidak kebagian susu.",
  },
  beras: {
    name: "Penerima bantuan beras",
    front: "salinan dari Dinas Sosial",
    month: 10,
    who: "Sopir truk beras",
    listed: twoFigures("Dinas Sosial", "230 keluarga", "200 keluarga"),
    label: "30 keluarga tidak kebagian beras.",
  },
  hadir: {
    name: "Daftar hadir rapat",
    front: "diisi peserta rapat",
    month: 1,
    who: "Warga",
    listed: [{ text: "Hadir 14, pulang duluan 6", from: "rapat hari Senin" }],
    label: "Sekarang semua tahu siapa yang pulang duluan.",
  },
  piket: {
    name: "Jadwal piket kantor",
    front: "disusun bagian umum",
    month: 4,
    who: "Mahasiswa",
    listed: [{ text: "Kamis, siram bunga", from: "piket minggu ini" }],
    label: "Skripsinya memuat siapa yang menyiram bunga.",
  },
  kue: {
    name: "Pesanan kue rapat",
    front: "ditulis bagian umum",
    month: 1,
    who: "Wartawan",
    listed: [{ text: "40 lemper, 5 risoles", from: "rapat hari Senin" }],
    label: "Pesanan kuemu masuk berita.",
  },
} satisfies Record<string, OtherFile>;

/** Work of the office that stops at some point. */
const PROGRAMMES = {
  sumurBantuan: { name: "Sumur bantuan" },
  pipaGratis: { name: "Pipa gratis" },
  jalanDarurat: { name: "Jalan darurat" },
};

export type OtherId = keyof typeof OTHERS;
export type ProgrammeId = keyof typeof PROGRAMMES;
export type DataId = OwnId | OtherId | ProgrammeId;

const isOwn = (id: DataId): id is OwnId => id in OWN;
const isProgramme = (id: DataId): id is ProgrammeId => id in PROGRAMMES;

export function nameOf(id: DataId): string {
  if (isOwn(id)) return OWN[id].name;
  return isProgramme(id) ? PROGRAMMES[id].name : OTHERS[id].name;
}

/** Who made it. It stands on every file, and nothing says that it matters. */
export function frontOf(id: DataId): string {
  return isOwn(id) || isProgramme(id) ? "dicatat petugasmu" : OTHERS[id].front;
}

/* ---------- The figures ---------- */

/** A figure as it is found, and where or when it comes from. */
export interface Figure {
  readonly text: string;
  readonly from: string;
}

interface Counted {
  readonly unit: string;
  /** What was counted last year, month by month; never the same figure twice. */
  readonly figures: readonly number[];
  /** How much more or less it is this year. */
  readonly later: number;
  /** How much more the office has that records it since this year. */
  readonly theirs: number;
}

/** Wells and springs are fewest in the drought; houses with a pipe and visited nagari only become more. */
const COUNTED: Readonly<Record<OwnId, Counted>> = {
  sumur: { unit: "sumur", figures: [21, 22, 20, 19, 17, 14, 11, 8, 9, 13, 18, 23], later: -1, theirs: 4 },
  mataAir: { unit: "mata air", figures: [15, 16, 14, 13, 11, 9, 7, 4, 5, 8, 12, 17], later: -1, theirs: 3 },
  tangki: { unit: "nagari kebagian", figures: [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13], later: 14, theirs: 2 },
  saluran: { unit: "saluran", figures: [14, 12, 11, 9, 8, 6, 4, 3, 5, 10, 16, 18], later: 4, theirs: 5 },
  pipa: { unit: "rumah", figures: [810, 820, 825, 840, 850, 865, 870, 885, 890, 910, 925, 940], later: 200, theirs: 50 },
  jalan: { unit: "ruas", figures: [12, 14, 15, 13, 11, 9, 8, 6, 5, 7, 10, 16], later: 2, theirs: 3 },
  jembatan: { unit: "jembatan", figures: [9, 8, 10, 7, 6, 5, 4, 2, 3, 11, 12, 13], later: 3, theirs: 2 },
};

/** "14 sumur", as it stands on the form of that month last year. */
export function figureOn(id: OwnId, month: number): string {
  const { unit, figures } = COUNTED[id];
  return `${figures[month]} ${unit}`;
}

/** The figure of a form of this year; without one, that of the last form of last year. */
function figureOf(id: OwnId, forms: Forms, form: number | null): Figure {
  const { unit, figures, later } = COUNTED[id];
  if (form !== null) return { text: `${(figures[form] + later).toLocaleString("id-ID")} ${unit}`, from: MONTHS[form] };
  const last = forms[forms.length - 1];
  return { text: figureOn(id, last), from: `${MONTHS[last]} tahun lalu` };
}

/* ---------- The machine: a list goes in, and people open it ---------- */

/** How things really are at the office. */
export interface Item {
  readonly id: DataId;
  /** When the officers make a new figure; null when they do not record it, or no longer. */
  readonly forms: Forms | null;
  /** Recorded since this year: there is no figure of last year. */
  readonly isNew?: boolean;
}

/** One row of the list that the learner makes. */
export interface ListRow {
  readonly id: DataId;
  /** Null as long as there is no schedule; on the first screen there is none at all. */
  readonly schedule: Schedule | null;
}
export type DataList = readonly ListRow[];

/** The worst first: that one goes on the result card; of two alike, the one in the drought. */
const TROUBLES = ["missing", "double", "stale", "ignored", "ended", "paper"] as const;
export type Trouble = (typeof TROUBLES)[number];

/** What somebody finds who opens the list for one figure. */
export interface Find {
  readonly about: DataId | "own";
  readonly month: number;
  readonly who: string;
  /** On the list: nothing, one figure or two. */
  readonly listed: readonly Figure[];
  /** The figure that stayed at the office. */
  readonly atDesk?: Figure;
  /** How often it was sent in a year, and how often with a new figure. */
  readonly sendings?: { readonly sent: number; readonly fresh: number };
  /** What comes of it: the label of the trouble, or how it helped. */
  readonly after: string;
  readonly trouble?: { readonly kind: Trouble; readonly why: string };
}

function findOf({ id, forms, isNew }: Item, row: ListRow | undefined): Find | null {
  if (isOwn(id)) {
    const { month, who, helped, recount, misled, doubled } = OWN[id];
    const search = { about: id, month, who };
    if (forms === null) {
      if (!row) return null;
      const { unit, figures, theirs } = COUNTED[id];
      const last = figures[DECEMBER];
      return {
        ...search,
        listed: [
          { text: `${last} ${unit}`, from: "darimu" },
          { text: `${last + theirs} ${unit}`, from: "dari dinas lain" },
        ],
        after: doubled,
        trouble: { kind: "double", why: TWICE },
      };
    }
    const newest = figureOf(id, forms, forms.filter((form) => form <= month).pop() ?? null);
    if (!row) {
      return {
        ...search,
        listed: [],
        atDesk: newest,
        after: recount,
        trouble: {
          kind: "missing",
          why: "Angkanya ada di kantormu, tetapi yang mencarinya di daftar tidak menemukannya.",
        },
      };
    }
    if (row.schedule === null || row.schedule === rhythmOf(forms)) return { ...search, listed: [newest], after: helped };
    const sent = TIMES_A_YEAR[row.schedule];
    if (sent > forms.length) {
      return { ...search, ...tooOften(`Dari ${sent} kiriman setahun, ${sent - forms.length} berisi angka yang sama seperti sebelumnya.`), sendings: { sent, fresh: forms.length } };
    }
    const form = listedForm(forms, row.schedule, month);
    const nothingYet = form === null && isNew;
    const old = nothingYet
      ? { text: "belum ada angka", from: `menunggu ${MONTHS[12 / sent - 1]}` }
      : figureOf(id, forms, form);
    return {
      ...search,
      listed: [old],
      atDesk: newest,
      after: misled,
      trouble: {
        kind: "stale",
        why: `Kantormu sudah punya angka yang lebih baru, tetapi di daftar ${nothingYet ? old.text : `masih angka ${old.from}`}.`,
      },
    };
  }
  if (!row) return null;
  if (isProgramme(id)) {
    return {
      about: id,
      month: DECEMBER,
      who: "Diskominfo",
      listed: [],
      after: "Petugasmu mencari angka yang tidak ada lagi.",
      trouble: { kind: "ended", why: "Programnya sudah selesai, tetapi di daftar masih ada." },
    };
  }
  const { month, who, listed, label } = OTHERS[id];
  return {
    about: id,
    month,
    who,
    listed,
    after: label,
    trouble:
      listed.length > 1
        ? { kind: "double", why: TWICE }
        : { kind: "paper", why: "Yang membuka daftar ini mencari angka tentang Solok Selatan." },
  };
}

const TWICE = "Kantor lain juga mendaftarkannya, jadi satu hal punya dua angka.";

const tooOften = (why: string) => ({
  listed: [],
  after: "Kirimanmu tidak dibuka lagi.",
  trouble: { kind: "ignored" as const, why },
});

/** What people find, row by row; what is not on the list comes last. */
export function openList(items: readonly Item[], list: DataList): readonly Find[] {
  const place = (item: Item) => list.findIndex(({ id }) => id === item.id);
  const listed = items.filter((item) => place(item) >= 0).sort((a, b) => place(a) - place(b));
  return [...listed, ...items.filter((item) => place(item) < 0)].flatMap(
    (item) => findOf(item, list.find(({ id }) => id === item.id)) ?? []
  );
}

/** What happened, for the result card. Null stands for a list on which everybody found the right figure. */
export interface Outcome {
  readonly about: Find["about"];
  readonly label: string;
  readonly why: string;
}

const COUNT_WORDS = ["", "satu", "dua", "tiga", "empat", "lima"];

/** What went wrong, the worst first. */
function troublesOf(finds: readonly Find[]) {
  return finds
    .flatMap(({ month, about, after, trouble }) => (trouble ? [{ ...trouble, label: after, about, drought: month === AUGUST }] : []))
    .sort((a, b) => TROUBLES.indexOf(a.kind) - TROUBLES.indexOf(b.kind) || Number(b.drought) - Number(a.drought));
}

export function listOutcome(finds: readonly Find[]): Outcome | null {
  const troubles = troublesOf(finds);
  if (troubles.length === 0) return null;
  const [{ about, label, why }, ...others] = troubles;
  return {
    about,
    label,
    why: others.length === 0 ? why : `${why} Ada ${COUNT_WORDS[others.length]} baris lagi yang ditandai.`,
  };
}

/** What the result card is about, for a list with which something went wrong. */
function worstOf<T extends Item>(items: readonly T[], list: DataList): T {
  const outcome = listOutcome(openList(items, list))!;
  return items.find(({ id }) => id === outcome.about)!;
}

/* ---------- Screen 1: what belongs on the list ---------- */

const DESKS: readonly (readonly DataId[])[] = [
  ["sumur", "warga", "saluran", "hadir", "pipa", "hujan"],
  ["siswa", "jembatan", "piket", "mataAir", "balita", "warga"],
  ["jalan", "sumur", "kue", "saluran", "beras", "jembatan"],
  ["hadir", "hujan", "mataAir", "siswa", "warga", "pipa"],
  ["jembatan", "beras", "sumur", "piket", "jalan", "balita"],
  ["kue", "mataAir", "jalan", "pipa", "hujan", "saluran"],
];

export function deskOf(round: number): readonly Item[] {
  return DESKS[round % DESKS.length].map((id) => ({ id, forms: isOwn(id) ? FORMS.Bulanan : null }));
}

/** The same files belong on it in every case, those of the own officers, so the question stops before that. */
export function deskHint(desk: readonly Item[], list: DataList): IlaHint {
  const { id } = worstOf(desk, list);
  const front = `Di berkasnya tertulis “${frontOf(id)}”`;
  const ask = "Di meja berikutnya, siapa yang membuat tiap berkas, dan untuk apa?";
  if (isOwn(id)) {
    return {
      explain: `Berkas “${nameOf(id)}” kamu tinggalkan di meja. ${front}, jadi tidak ada kantor lain yang akan mendaftarkannya.`,
      ask,
    };
  }
  const copied = frontOf(id).startsWith("salinan");
  return {
    explain: `Berkas “${nameOf(id)}” kamu taruh di daftar. ${front}, dan ${
      copied
        ? "kantor itu juga membuat daftar sendiri. Kalau angka mereka berubah, salinan di mejamu tidak ikut berubah."
        : "isinya hanya untuk urusan di dalam kantormu."
    }`,
    ask,
  };
}

/* ---------- Screen 2: when the figures are new ---------- */

/** The water tank is recorded for the first time on the next screen. */
export type PileId = Exclude<OwnId, "tangki">;
type Pile = readonly [PileId, Forms];

const PILES: readonly (readonly Pile[])[] = [
  [["sumur", FORMS.Bulanan], ["saluran", [2, 5, 8, 11]], ["pipa", [11]]],
  [["mataAir", [1, 7]], ["jalan", FORMS.Bulanan], ["jembatan", [0, 3, 6, 9]]],
  [["sumur", [0, 3, 6, 9]], ["pipa", [4, 10]], ["saluran", [6]]],
  [["mataAir", [7]], ["jembatan", [2, 8]], ["jalan", [1, 7]]],
  [["sumur", FORMS.Bulanan], ["pipa", FORMS.Bulanan], ["saluran", [0, 6]]],
  [["mataAir", [1, 4, 7, 10]], ["jembatan", [5]], ["jalan", [0, 3, 6, 9]]],
];

export interface PileItem extends Item {
  readonly id: PileId;
  readonly forms: Forms;
}

export function pilesOf(round: number): readonly PileItem[] {
  return PILES[round % PILES.length].map(([id, forms]) => ({ id, forms }));
}

export function pileHint(piles: readonly PileItem[], list: DataList): IlaHint {
  const { id, forms } = worstOf(piles, list);
  const chosen = list.find((row) => row.id === id)!.schedule!;
  const fitting = rhythmOf(forms);
  const months = forms.map((month) => MONTHS[month]);
  const last = months.pop();
  let filled = months.length === 0 ? last : `${months.join(", ")} dan ${last}`;
  if (fitting === "Bulanan") filled = "satu tiap bulan";
  return {
    explain: `Tumpukan “${nameOf(id)}” berisi ${forms.length} formulir: ${filled}. Jadi angka barunya ada ${EVERY[fitting]}, dan jadwalnya ${fitting}. Kamu memilih ${chosen}, yang berarti ${EVERY[chosen]}.`,
    ask: "Untuk data berikutnya, berapa formulir yang diisi dalam setahun?",
  };
}

/* ---------- Screen 3: last year's list ---------- */

interface OldCase {
  readonly same: readonly [OwnId, Schedule];
  /** On the list with the first schedule, recorded by the second. */
  readonly changed: readonly [OwnId, Schedule, Schedule];
  readonly moved: readonly [OwnId, Schedule];
  readonly ended: readonly [ProgrammeId, Schedule];
  readonly added: readonly [OwnId, Schedule];
}

const OLD_CASES: readonly OldCase[] = [
  {
    same: ["sumur", "Bulanan"],
    changed: ["saluran", "Triwulanan", "Bulanan"],
    moved: ["pipa", "Tahunan"],
    ended: ["sumurBantuan", "Semesteran"],
    added: ["tangki", "Bulanan"],
  },
  {
    same: ["pipa", "Tahunan"],
    changed: ["jalan", "Bulanan", "Semesteran"],
    moved: ["sumur", "Bulanan"],
    ended: ["pipaGratis", "Triwulanan"],
    added: ["mataAir", "Triwulanan"],
  },
  {
    same: ["jembatan", "Semesteran"],
    changed: ["mataAir", "Semesteran", "Triwulanan"],
    moved: ["jalan", "Triwulanan"],
    ended: ["jalanDarurat", "Bulanan"],
    added: ["saluran", "Bulanan"],
  },
  {
    same: ["saluran", "Triwulanan"],
    changed: ["sumur", "Triwulanan", "Bulanan"],
    moved: ["jembatan", "Tahunan"],
    ended: ["sumurBantuan", "Bulanan"],
    added: ["pipa", "Semesteran"],
  },
  {
    same: ["jalan", "Bulanan"],
    changed: ["pipa", "Tahunan", "Semesteran"],
    moved: ["saluran", "Triwulanan"],
    ended: ["pipaGratis", "Tahunan"],
    added: ["tangki", "Triwulanan"],
  },
  {
    same: ["jembatan", "Tahunan"],
    changed: ["tangki", "Triwulanan", "Bulanan"],
    moved: ["mataAir", "Semesteran"],
    ended: ["jalanDarurat", "Triwulanan"],
    added: ["sumur", "Bulanan"],
  },
  {
    same: ["mataAir", "Triwulanan"],
    changed: ["jembatan", "Semesteran", "Tahunan"],
    moved: ["tangki", "Bulanan"],
    ended: ["pipaGratis", "Tahunan"],
    added: ["jalan", "Semesteran"],
  },
];

export interface OldList {
  /** The rows of last year. */
  readonly list: DataList;
  readonly notes: readonly string[];
  /** The rows, and the data that the office has recorded since this year. */
  readonly items: readonly Item[];
}

/** Which row is which moves on every round, and so do the notes. */
export function oldListOf(round: number): OldList {
  const { same, changed, moved, ended, added } = OLD_CASES[round % OLD_CASES.length];
  const turn = <T>(all: readonly T[]) => all.map((_, i) => all[(i + round) % all.length]);
  const rows = turn([
    { id: same[0], schedule: same[1], forms: FORMS[same[1]] },
    { id: changed[0], schedule: changed[1], forms: FORMS[changed[2]] },
    { id: moved[0], schedule: moved[1], forms: null },
    { id: ended[0], schedule: ended[1], forms: null },
  ]);
  return {
    list: rows.map(({ id, schedule }) => ({ id, schedule })),
    notes: turn([
      `${nameOf(changed[0])} sekarang dicatat ${EVERY[changed[2]]}.`,
      `${nameOf(moved[0])} sekarang dicatat dinas lain.`,
      `Program ${nameOf(ended[0]).toLowerCase()} sudah selesai.`,
      `Mulai tahun ini petugasmu mencatat ${nameOf(added[0]).toLowerCase()}, ${EVERY[added[1]]}.`,
    ]),
    items: [...rows.map(({ id, forms }) => ({ id, forms })), { id: added[0], forms: FORMS[added[1]], isNew: true }],
  };
}

/** The schedule that follows the officers, or null when it does not belong on the list. */
export function fittingSchedule({ forms }: Item): Schedule | null {
  return forms === null ? null : rhythmOf(forms);
}

/**
 * What came of the rows that went wrong when `sent` was opened, while the learner repairs it. A row loses
 * its mark as soon as it is changed, also to something that does not fit: only sending shows that.
 */
export function marksOf(items: readonly Item[], sent: DataList, list: DataList): ReadonlyMap<Find["about"], string> {
  const scheduleIn = (rows: DataList, about: Find["about"]) => rows.find(({ id }) => id === about)?.schedule;
  return new Map(
    openList(items, sent)
      .filter(({ about, trouble }) => trouble && scheduleIn(sent, about) === scheduleIn(list, about))
      .map(({ about, after }) => [about, after])
  );
}

/** From the note, or from its absence, to one row of the list. The other rows are left to the learner. */
export function oldListHint({ items, notes }: OldList, list: DataList): IlaHint {
  const item = worstOf(items, list);
  const name = nameOf(item.id);
  const note = notes.find((one) => one.toLowerCase().includes(name.toLowerCase()));
  const fitting = fittingSchedule(item);
  const row = list.find(({ id }) => id === item.id);
  let yours = "di daftarmu tidak ada";
  if (row) yours = fitting ? `di daftarmu jadwalnya ${row.schedule}` : "di daftarmu masih ada";
  return {
    explain: `${
      note
        ? `Di catatan tertulis “${note.slice(0, -1)}”.`
        : `“${name}” tidak disebut di catatan mana pun, jadi masih sama seperti tahun lalu.`
    } ${fitting ? `Barisnya perlu ada, dengan jadwal ${fitting}` : "Barisnya tidak perlu ada lagi"}, sedangkan ${yours}.`,
    ask: "Apakah tiap catatan di meja sudah kamu ikuti?",
  };
}

/* ---------- Screen 4: a row for the learner's own office ---------- */

/** Somebody looks for the learner's own data; there is only a schedule that does not fit what they said themselves. */
export function ownFind(madeEvery: ScheduleChip, schedule: ScheduleChip): Find {
  const search = { about: "own", month: 10, who: "Kantor lain" } as const;
  const newest: Figure = { text: "angka terbaru", from: "darimu" };
  const mismatch = describeScheduleMismatch(madeEvery, schedule);
  if (!mismatch) return { ...search, listed: [newest], after: "Datanya tidak perlu dihitung ulang." };
  // The chips go from the most frequent to the least, with "on request" at the end
  if (SCHEDULE_CHIPS.indexOf(schedule) < SCHEDULE_CHIPS.indexOf(madeEvery)) return { ...search, ...tooOften(mismatch) };
  return {
    ...search,
    listed: [{ text: "angka lama", from: "darimu" }],
    atDesk: newest,
    after: "Kantor lain memakai angka lama.",
    trouble: { kind: "stale", why: mismatch },
  };
}

/** Only the learner knows which of the two answers is off, and they go on with the same data. */
export function ownHint(madeEvery: ScheduleChip, schedule: ScheduleChip): IlaHint {
  const made = DATA_SOURCE_OPTIONS.find((option) => option.schedule === madeEvery)!;
  return {
    explain: `Kamu menjawab “${made.label}”, tetapi jadwalnya kamu isi ${schedule}. Keduanya tentang data yang sama, jadi waktunya harus cocok. Ubah jawaban yang tidak seperti kebiasaan di kantormu.`,
    ask: "Kapan kantormu benar-benar punya angka baru?",
  };
}
