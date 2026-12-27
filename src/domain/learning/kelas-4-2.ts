import { MONTHS } from "../beranda/period";
import { DATA_SOURCE_OPTIONS, SCHEDULE_CHIPS, describeScheduleMismatch, type ScheduleChip } from "./dataku-choice";
import type { IlaHint } from "./hint";

/**
 * Daftar Data. The learner makes a list of data and lets a year pass that is driven by that list:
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

/** The figure that is on the list in this month, when the schedule renews it less often than it is made. */
function listedFigure(forms: Forms, schedule: Schedule, month: number): string {
  const period = 12 / TIMES_A_YEAR[schedule];
  const renewed = Math.floor((month + 1) / period) * period - 1;
  const shown = forms.filter((form) => form <= renewed).pop();
  return shown === undefined ? `${MONTHS[forms[forms.length - 1]]} tahun lalu` : MONTHS[shown];
}

/* ---------- The data ---------- */

interface Mishap {
  /** Who is hurt, for the result card. */
  readonly label: string;
  readonly text: string;
}

/** Somebody looks for the figure in this month, and this is what comes of it. */
interface Story {
  readonly month: number;
  readonly need: string;
  readonly helped: string;
  /** The list has an old figure. */
  readonly misled: Mishap;
}

interface OwnData extends Story {
  readonly name: string;
  /** It is not on the list, so somebody counts it again. */
  readonly recount: Mishap;
  /** Two offices have it on their list. */
  readonly doubled: Mishap;
}

/** What the officers of Dinas PU record themselves. */
const OWN = {
  sumur: {
    name: "Sumur bor yang mengalir",
    month: 7,
    need: "Kemarau. BPBD mencari sumur bor yang masih mengalir.",
    helped: "Tangki air langsung berangkat ke nagari yang kering.",
    recount: {
      label: "Satu nagari menunggu air 9 hari.",
      text: "Petugasnya menghitung sendiri 9 hari, dan satu nagari menunggu air.",
    },
    misled: {
      label: "Tangki air datang ke sumur yang sudah mengalir.",
      text: "Tangkinya datang ke sumur yang sudah mengalir lagi. Di sumur yang kering, orang menunggu.",
    },
    doubled: {
      label: "Tangki air tertahan 3 hari.",
      text: "Tangkinya tertahan 3 hari, sampai jelas angka mana yang dipakai.",
    },
  },
  mataAir: {
    name: "Mata air yang mengalir",
    month: 7,
    need: "Kemarau. BPBD mencari mata air yang masih mengalir.",
    helped: "Tangki air langsung mengisi di sana.",
    recount: {
      label: "Satu nagari menunggu air 8 hari.",
      text: "Petugasnya mendaki dan memeriksa sendiri 8 hari, dan satu nagari menunggu air.",
    },
    misled: {
      label: "Tangki air pulang kosong.",
      text: "Tangkinya mengisi di mata air yang sudah kering, lalu pulang kosong.",
    },
    doubled: {
      label: "Tangki air berangkat 2 hari kemudian.",
      text: "Tangkinya baru berangkat 2 hari kemudian, setelah jelas angka mana yang dipakai.",
    },
  },
  tangki: {
    name: "Tangki air keliling",
    month: 7,
    need: "Kemarau. BPBD mencari nagari yang sudah didatangi tangki air.",
    helped: "Tangki BPBD pergi ke nagari yang belum kebagian.",
    recount: {
      label: "Dua tangki datang ke nagari yang sama.",
      text: "Tangkinya berangkat tanpa tahu. Dua tangki datang ke nagari yang sama, dan nagari lain menunggu.",
    },
    misled: {
      label: "Nagari yang sudah kebagian didatangi lagi.",
      text: "Nagari yang baru saja kebagian didatangi lagi, dan nagari lain menunggu.",
    },
    doubled: {
      label: "Satu nagari tidak didatangi tangki.",
      text: "Menurut satu angka semua nagari sudah kebagian, jadi satu nagari tidak didatangi.",
    },
  },
  saluran: {
    name: "Saluran yang tersumbat",
    month: 10,
    need: "Hujan deras. Kecamatan mencari saluran yang tersumbat.",
    helped: "Salurannya dibersihkan sebelum air naik.",
    recount: {
      label: "Air masuk ke rumah warga.",
      text: "Petugasnya menyusuri saluran 6 hari, dan air keburu masuk ke rumah warga.",
    },
    misled: {
      label: "Saluran yang tersumbat meluap.",
      text: "Yang didatangi saluran yang sudah lancar. Saluran yang baru tersumbat meluap.",
    },
    doubled: {
      label: "Alat pembersihnya menunggu 2 hari.",
      text: "Alat pembersihnya menunggu 2 hari, sampai jelas angka mana yang dipakai.",
    },
  },
  pipa: {
    name: "Rumah tersambung pipa",
    month: 9,
    need: "Banyak yang sakit perut. Dinas Kesehatan mencari rumah yang sudah tersambung pipa.",
    helped: "Air bersih dikirim ke rumah yang belum tersambung.",
    recount: {
      label: "Warga menunggu air bersih 7 hari.",
      text: "Petugasnya mengetuk pintu satu per satu 7 hari, dan warga menunggu air bersih.",
    },
    misled: {
      label: "Air bersih datang ke rumah yang sudah punya.",
      text: "Air bersih dikirim ke rumah yang ternyata sudah tersambung, dan habis di sana.",
    },
    doubled: {
      label: "50 rumah tidak kebagian air bersih.",
      text: "Air bersih disiapkan menurut angka yang lebih kecil, dan 50 rumah tidak kebagian.",
    },
  },
  jalan: {
    name: "Jalan yang berlubang",
    month: 6,
    need: "Tahun ajaran baru. Dinas Perhubungan mencari jalan yang berlubang.",
    helped: "Bus sekolah lewat jalan yang mulus.",
    recount: {
      label: "Anak-anak berjalan kaki 8 hari.",
      text: "Petugasnya menyusuri jalan 8 hari. Selama itu busnya belum jalan, dan anak-anak berjalan kaki.",
    },
    misled: {
      label: "Bus sekolah terperosok di lubang baru.",
      text: "Bus sekolah menghindari jalan yang sudah diperbaiki, lalu terperosok di lubang yang baru.",
    },
    doubled: {
      label: "Bus sekolah terlambat seminggu.",
      text: "Rute bus sekolah disusun dua kali, dan bus pertama terlambat seminggu.",
    },
  },
  jembatan: {
    name: "Jembatan yang rusak",
    month: 9,
    need: "Truk beras akan berangkat. Dinas Sosial mencari jembatan yang rusak.",
    helped: "Truknya langsung lewat jalan yang aman.",
    recount: {
      label: "Satu nagari menunggu beras 5 hari.",
      text: "Petugasnya memeriksa jembatan satu per satu 5 hari, dan satu nagari menunggu beras.",
    },
    misled: {
      label: "Truk beras tertahan di jembatan rusak.",
      text: "Truknya menghindari jembatan yang sudah diperbaiki, lalu tertahan di jembatan yang baru rusak.",
    },
    doubled: {
      label: "Truk beras menunggu 2 hari.",
      text: "Truknya menunggu 2 hari, sampai jelas angka mana yang dipakai.",
    },
  },
} satisfies Record<string, OwnData>;

export type OwnId = keyof typeof OWN;

interface OtherFile {
  readonly name: string;
  /** Who made it, as it stands on the front of the file. */
  readonly front: string;
  readonly month: number;
  readonly trouble: "double" | "paper";
  readonly label: string;
  readonly text: string;
}

/** What also lies on the desk: copies from other offices, and paper that nobody needs as data. */
const OTHERS = {
  warga: {
    name: "Jumlah warga",
    front: "salinan dari Dukcapil",
    month: 7,
    trouble: "double",
    label: "1.000 orang tidak kebagian air.",
    text: "Jumlah warga ada dua di daftar: 10.000 dari Dukcapil, 9.000 dari salinanmu yang lama. Tangki air diisi untuk 9.000, dan 1.000 orang tidak kebagian.",
  },
  hujan: {
    name: "Curah hujan",
    front: "salinan dari BMKG",
    month: 2,
    trouble: "double",
    label: "Bibit petani terendam.",
    text: "Curah hujan ada dua di daftar: dari BMKG, dan dari salinanmu yang lama. Petani memakai salinanmu, menanam terlalu cepat, dan bibitnya terendam.",
  },
  siswa: {
    name: "Jumlah siswa",
    front: "salinan dari Dinas Pendidikan",
    month: 6,
    trouble: "double",
    label: "50 anak tidak kebagian tas.",
    text: "Jumlah siswa ada dua di daftar: 450 dari Dinas Pendidikan, 400 dari salinanmu yang lama. Tas sekolah dibeli 400, dan 50 anak tidak kebagian.",
  },
  balita: {
    name: "Jumlah balita",
    front: "salinan dari Dinas Kesehatan",
    month: 3,
    trouble: "double",
    label: "40 balita tidak kebagian susu.",
    text: "Jumlah balita ada dua di daftar: 340 dari Dinas Kesehatan, 300 dari salinanmu yang lama. Susu dibeli untuk 300, dan 40 balita tidak kebagian.",
  },
  beras: {
    name: "Penerima bantuan beras",
    front: "salinan dari Dinas Sosial",
    month: 10,
    trouble: "double",
    label: "30 keluarga tidak kebagian beras.",
    text: "Penerima beras ada dua di daftar: 230 keluarga dari Dinas Sosial, 200 dari salinanmu yang lama. Truk membawa 200 karung, dan 30 keluarga tidak kebagian.",
  },
  hadir: {
    name: "Daftar hadir rapat",
    front: "diisi peserta rapat",
    month: 1,
    trouble: "paper",
    label: "14 orang membaca daftar hadir rapatmu.",
    text: "14 orang mencari angka dan membuka daftar hadir rapatmu. Sekarang semua tahu siapa yang pulang duluan.",
  },
  piket: {
    name: "Jadwal piket kantor",
    front: "disusun bagian umum",
    month: 4,
    trouble: "paper",
    label: "Jadwal piketmu dibaca satu kabupaten.",
    text: "Mahasiswa mencari angka dan mengunduh jadwal piketmu. Skripsinya kini memuat siapa yang menyiram bunga hari Kamis.",
  },
  kue: {
    name: "Pesanan kue rapat",
    front: "ditulis bagian umum",
    month: 1,
    trouble: "paper",
    label: "Pesanan kuemu masuk berita.",
    text: "Wartawan mencari angka dan menemukan pesanan kuemu. Beritanya: di kantormu lemper lebih laku daripada risoles.",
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

/* ---------- The machine: a list goes in, a year comes out ---------- */

/** How things really are at the office. */
export interface Item {
  readonly id: DataId;
  /** When the officers make a new figure; null when they do not record it, or no longer. */
  readonly forms: Forms | null;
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

export interface YearEvent {
  readonly month: number;
  /** What is drawn beside it. */
  readonly about: DataId | "list";
  readonly text: string;
  readonly trouble?: { readonly kind: Trouble; readonly label: string; readonly why: string };
}

type Event = Omit<YearEvent, "about">;

function found({ month, need, helped }: Story): Event {
  return { month, text: `${need} Ada di daftarmu. ${helped}` };
}

function stale({ month, need, misled }: Story, figure: string, why: string): Event {
  return {
    month,
    text: `${need} Di daftarmu masih angka ${figure}. ${misled.text}`,
    trouble: { kind: "stale", label: misled.label, why },
  };
}

function ignored({ month, need }: Story, why: string): Event {
  return {
    month,
    text: `${need} Kirimanmu tidak dibuka lagi, karena sering berisi angka lama. Kantormu ditelepon dulu, dan semuanya terlambat sehari.`,
    trouble: { kind: "ignored", label: "Kirimanmu tidak dibuka lagi.", why },
  };
}

function eventOf({ id, forms }: Item, row: ListRow | undefined): Event | null {
  if (forms !== null && isOwn(id)) {
    const story = OWN[id];
    const { month, need, recount } = story;
    if (!row) {
      return {
        month,
        text: `${need} Di daftarmu tidak ada. ${recount.text}`,
        trouble: {
          kind: "missing",
          label: recount.label,
          why: "Angkanya ada di kantormu, tetapi yang mencarinya di daftar tidak menemukannya.",
        },
      };
    }
    if (row.schedule === null || row.schedule === rhythmOf(forms)) return found(story);
    const sent = TIMES_A_YEAR[row.schedule];
    if (sent < forms.length) {
      const figure = listedFigure(forms, row.schedule, month);
      return stale(story, figure, `Kantormu sudah punya angka yang lebih baru, tetapi di daftar masih angka ${figure}.`);
    }
    return ignored(story, `Dari ${sent} kiriman setahun, ${sent - forms.length} berisi angka yang sama seperti sebelumnya.`);
  }
  if (!row) return null;
  if (isProgramme(id)) {
    return {
      month: DECEMBER,
      text: `Diskominfo menagih angka ${nameOf(id).toLowerCase()}. Petugasmu mencarinya 3 hari, padahal programnya sudah selesai.`,
      trouble: {
        kind: "ended",
        label: "Petugasmu mencari angka yang tidak ada lagi.",
        why: "Programnya sudah selesai, tetapi di daftar masih ada.",
      },
    };
  }
  const twice = "Kantor lain juga mendaftarkannya, jadi satu hal punya dua angka.";
  if (isOwn(id)) {
    const { month, need, doubled } = OWN[id];
    return {
      month,
      text: `${need} Angkanya ada dua, darimu dan dari dinas yang mencatatnya sekarang. ${doubled.text}`,
      trouble: { kind: "double", label: doubled.label, why: twice },
    };
  }
  const { month, text, trouble, label } = OTHERS[id];
  const why = trouble === "double" ? twice : "Yang membuka daftar ini mencari angka tentang Solok Selatan.";
  return { month, text, trouble: { kind: trouble, label, why } };
}

/** Everything that happens in the year after this list, in order. */
export function runYear(items: readonly Item[], list: DataList): readonly YearEvent[] {
  return items
    .flatMap((item): YearEvent[] => {
      const event = eventOf(item, list.find(({ id }) => id === item.id));
      return event ? [{ ...event, about: item.id }] : [];
    })
    .sort((a, b) => a.month - b.month);
}

/** What happened, for the result card. Null stands for a year in which nothing went wrong. */
export interface Outcome {
  readonly label: string;
  readonly why: string;
}

const COUNT_WORDS = ["", "satu", "dua", "tiga", "empat", "lima"];

/** What went wrong, the worst first. */
function troublesOf(events: readonly YearEvent[]) {
  return events
    .flatMap(({ month, about, trouble }) => (trouble ? [{ ...trouble, about, drought: month === AUGUST }] : []))
    .sort((a, b) => TROUBLES.indexOf(a.kind) - TROUBLES.indexOf(b.kind) || Number(b.drought) - Number(a.drought));
}

export function yearOutcome(events: readonly YearEvent[]): Outcome | null {
  const troubles = troublesOf(events);
  if (troubles.length === 0) return null;
  const [{ label, why }, ...others] = troubles;
  return {
    label,
    why: others.length === 0 ? why : `${why} Tahun itu ada ${COUNT_WORDS[others.length]} kejadian lagi.`,
  };
}

/** What the result card is about, for a list with which something went wrong. */
function worstOf<T extends Item>(items: readonly T[], list: DataList): T {
  const [{ about }] = troublesOf(runYear(items, list));
  return items.find(({ id }) => id === about)!;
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

/** What was counted, month by month; never the same figure twice in a year. */
const COUNTED: Readonly<Record<PileId, { readonly unit: string; readonly figures: readonly number[] }>> = {
  sumur: { unit: "sumur", figures: [21, 22, 20, 19, 17, 14, 11, 8, 9, 13, 18, 23] },
  mataAir: { unit: "mata air", figures: [15, 16, 14, 13, 11, 9, 7, 4, 5, 8, 12, 17] },
  saluran: { unit: "saluran", figures: [14, 12, 11, 9, 8, 6, 4, 3, 5, 10, 16, 18] },
  pipa: { unit: "rumah", figures: [810, 820, 825, 840, 850, 865, 870, 885, 890, 910, 925, 940] },
  jalan: { unit: "ruas", figures: [12, 14, 15, 13, 11, 9, 8, 6, 5, 7, 10, 16] },
  jembatan: { unit: "jembatan", figures: [9, 8, 10, 7, 6, 5, 4, 2, 3, 11, 12, 13] },
};

/** "14 sumur", as it stands on the form of that month. */
export function figureOn(id: PileId, month: number): string {
  const { unit, figures } = COUNTED[id];
  return `${figures[month]} ${unit}`;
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
    items: [...rows.map(({ id, forms }) => ({ id, forms })), { id: added[0], forms: FORMS[added[1]] }],
  };
}

/** The schedule that follows the officers, or null when it does not belong on the list. */
export function fittingSchedule({ forms }: Item): Schedule | null {
  return forms === null ? null : rhythmOf(forms);
}

/** From the note, or from its absence, to one row of the list. The next try brings another list. */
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
    ask: "Di daftar berikutnya, apa yang diubah oleh tiap catatan?",
  };
}

/* ---------- Screen 4: a row for the learner's own office ---------- */

/** The same year for the learner's own data; there is only a schedule that does not fit what they said themselves. */
export function ownYear(name: string, madeEvery: ScheduleChip, schedule: ScheduleChip): readonly YearEvent[] {
  const story: Story = {
    month: 10,
    need: `Kantor lain mencari “${name}”.`,
    helped: "Angkanya yang terbaru, jadi tidak perlu didata ulang.",
    misled: {
      label: "Kantor lain memakai angka lama.",
      text: "Angka itu dipakai untuk rencana tahun depan, dan rencananya meleset.",
    },
  };
  const mismatch = describeScheduleMismatch(madeEvery, schedule);
  let search = found(story);
  if (mismatch) {
    // The chips go from the most frequent to the least, with "on request" at the end
    const tooSeldom = SCHEDULE_CHIPS.indexOf(schedule) > SCHEDULE_CHIPS.indexOf(madeEvery);
    search = tooSeldom ? stale(story, "lama", mismatch) : ignored(story, mismatch);
  }
  return [
    { month: 0, about: "list", text: `Daftar tahun ini mulai dipakai. “${name}” ada di dalamnya.` },
    { month: 9, about: "list", text: "Kantormu mulai menyusun daftar untuk tahun berikutnya." },
    { ...search, about: "list" },
  ];
}

/** Only the learner knows which of the two answers is off, and they go on with the same data. */
export function ownHint(madeEvery: ScheduleChip, schedule: ScheduleChip): IlaHint {
  const made = DATA_SOURCE_OPTIONS.find((option) => option.schedule === madeEvery)!;
  return {
    explain: `Kamu menjawab “${made.label}”, tetapi jadwalnya kamu isi ${schedule}. Keduanya tentang data yang sama, jadi waktunya harus cocok. Ubah jawaban yang tidak seperti kebiasaan di kantormu.`,
    ask: "Kapan kantormu benar-benar punya angka baru?",
  };
}
