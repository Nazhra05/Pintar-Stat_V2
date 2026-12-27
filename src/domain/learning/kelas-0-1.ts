import { parseDecimal, writeDecimal } from "./calculator";
import type { IlaHint } from "./hint";
import { seededRandom, shuffled } from "./practice-queue";

/**
 * Data dan Statistik. The learner feels the difference between raw records and processed results by
 * using them: gives papers to two guests, corrects a record and its board, saves folders from a leak.
 * Definitions: `docs/kurikulum/ringkasan-pembelajaran-pss.md` section 01; `modul-01` page 24
 * (statistical data is expressed in numbers).
 */

export const LESSON_01_TOTAL_STEPS = 3;

/** Names of the small pictures that show what happened. */
export type Scene = "delivered" | "returned" | "sent" | "answered" | "late" | "lost";

/* ---------- Screen 1: two guests, two papers ---------- */

export type Paper = "list" | "recap";

export interface Guest {
  readonly who: string;
  readonly look: "courier" | "head" | "clerk" | "driver" | "announcer" | "storekeeper";
  readonly says: string;
  readonly needs: Paper;
  /** What they look for on the paper. */
  readonly seeks: string;
  readonly outcomes: Readonly<Record<Paper, { readonly scene: Scene; readonly text: string }>>;
  /** Why the other paper does not help. */
  readonly missing: string;
}

export interface GuestCase {
  readonly goods: string;
  readonly total: number;
  /** Whom one row of the list stands for. */
  readonly receiver: string;
  readonly rows: readonly { readonly name: string; readonly address: string; readonly gets: string }[];
  readonly recapUnit: string;
  readonly recap: readonly { readonly place: string; readonly count: number }[];
  readonly guests: readonly [Guest, Guest];
}

const NO_ADDRESS = "Di rekap tidak tertulis nama dan alamat.";

export const GUEST_CASES: readonly GuestCase[] = [
  {
    goods: "seragam",
    total: 48,
    receiver: "anak",
    rows: [
      { name: "Aldi", address: "Jorong Koto, Sangir", gets: "M" },
      { name: "Nisa", address: "Jorong Pasar, Pauh Duo", gets: "S" },
      { name: "Fikri", address: "Jorong Balai, Sungai Pagu", gets: "L" },
      { name: "Salma", address: "Jorong Koto, Sangir", gets: "M" },
    ],
    recapUnit: "anak",
    recap: [
      { place: "Sangir", count: 21 },
      { place: "Sungai Pagu", count: 15 },
      { place: "Pauh Duo", count: 12 },
    ],
    guests: [
      {
        who: "Kurir",
        look: "courier",
        says: "Seragamnya saya antar sekarang, dari rumah ke rumah.",
        needs: "list",
        seeks: "rumah tiap penerima",
        outcomes: {
          list: { scene: "delivered", text: "48 seragam sampai di rumah masing-masing." },
          recap: { scene: "returned", text: "48 seragam kembali ke kantor." },
        },
        missing: NO_ADDRESS,
      },
      {
        who: "Kepala dinas",
        look: "head",
        says: "Rapat mulai lima menit lagi. Kecamatan mana yang paling banyak menerima?",
        needs: "recap",
        seeks: "kecamatan dengan penerima terbanyak",
        outcomes: {
          list: { scene: "late", text: "Rapat sudah mulai, daftarnya masih dihitung." },
          recap: { scene: "answered", text: "Sangir, 21 anak. Terjawab sebelum rapat." },
        },
        missing: "Daftar 48 baris harus dihitung dulu satu per satu.",
      },
    ],
  },
  {
    goods: "beras",
    total: 36,
    receiver: "keluarga",
    rows: [
      { name: "Bu Ani", address: "Jorong Balai, Sangir", gets: "1 karung" },
      { name: "Pak Bujang", address: "Jorong Koto, Pauh Duo", gets: "1 karung" },
      { name: "Bu Desi", address: "Jorong Pasar, Pauh Duo", gets: "1 karung" },
      { name: "Pak Hasan", address: "Jorong Koto, Sangir", gets: "1 karung" },
    ],
    recapUnit: "karung",
    recap: [
      { place: "Sangir", count: 9 },
      { place: "Sangir Jujuan", count: 16 },
      { place: "Pauh Duo", count: 11 },
    ],
    guests: [
      {
        who: "Petugas loket",
        look: "clerk",
        says: "Ada seorang ibu bertanya, apakah namanya terdaftar?",
        needs: "list",
        seeks: "nama seorang ibu",
        outcomes: {
          list: { scene: "delivered", text: "Namanya ketemu. Ibu itu pulang dengan lega." },
          recap: { scene: "lost", text: "Ibu itu pulang tanpa jawaban." },
        },
        missing: "Di rekap tidak ada satu nama pun.",
      },
      {
        who: "Kurir",
        look: "courier",
        says: "Berasnya saya antar hari ini, dari rumah ke rumah.",
        needs: "list",
        seeks: "rumah tiap penerima",
        outcomes: {
          list: { scene: "delivered", text: "36 karung beras sampai di rumah masing-masing." },
          recap: { scene: "returned", text: "36 karung beras kembali ke gudang." },
        },
        missing: NO_ADDRESS,
      },
    ],
  },
  {
    goods: "bibit kopi",
    total: 40,
    receiver: "petani",
    rows: [
      { name: "Pak Edi", address: "Jorong Pasar, Sangir", gets: "1 peti" },
      { name: "Bu Yusna", address: "Jorong Koto, Sungai Pagu", gets: "1 peti" },
      { name: "Pak Malin", address: "Jorong Balai, Sungai Pagu", gets: "1 peti" },
      { name: "Bu Erna", address: "Jorong Koto, Sangir", gets: "1 peti" },
    ],
    recapUnit: "peti",
    recap: [
      { place: "Sangir", count: 8 },
      { place: "Sungai Pagu", count: 13 },
      { place: "Koto Parik Gadang Diateh", count: 19 },
    ],
    guests: [
      {
        who: "Sopir truk",
        look: "driver",
        says: "Tiga truk siap berangkat, satu untuk setiap kecamatan. Berapa peti isinya?",
        needs: "recap",
        seeks: "jumlah peti untuk tiap truk",
        outcomes: {
          list: { scene: "late", text: "Sudah sore, dan petinya masih dihitung." },
          recap: { scene: "sent", text: "Ketiga truk berangkat dengan isi yang pas." },
        },
        missing: "Daftar 40 baris harus dipilah dan dihitung dulu.",
      },
      {
        who: "Penyiar radio",
        look: "announcer",
        says: "Sebentar lagi saya siaran. Kecamatan mana yang paling banyak menerima?",
        needs: "recap",
        seeks: "kecamatan dengan penerima terbanyak",
        outcomes: {
          list: { scene: "late", text: "Siaran selesai, daftarnya belum selesai dihitung." },
          recap: { scene: "answered", text: "Koto Parik Gadang Diateh, 19 peti. Terjawab di siaran." },
        },
        missing: "Dari daftar itu, jumlah tiap kecamatan belum kelihatan.",
      },
    ],
  },
  {
    goods: "kelambu",
    total: 45,
    receiver: "keluarga",
    rows: [
      { name: "Bu Lena", address: "Jorong Koto, Pauh Duo", gets: "1 kelambu" },
      { name: "Pak Syaf", address: "Jorong Balai, Sangir", gets: "1 kelambu" },
      { name: "Bu Rosna", address: "Jorong Pasar, Pauh Duo", gets: "1 kelambu" },
      { name: "Pak Uda", address: "Jorong Koto, Sangir", gets: "1 kelambu" },
    ],
    recapUnit: "kelambu",
    recap: [
      { place: "Sangir", count: 12 },
      { place: "Sangir Batang Hari", count: 15 },
      { place: "Pauh Duo", count: 18 },
    ],
    guests: [
      {
        who: "Petugas gudang",
        look: "storekeeper",
        says: "Saya isi tiga kardus, satu untuk setiap kecamatan. Berapa kelambu isinya?",
        needs: "recap",
        seeks: "jumlah kelambu untuk tiap kardus",
        outcomes: {
          list: { scene: "late", text: "Gudang hampir tutup, kelambunya masih dihitung." },
          recap: { scene: "sent", text: "Ketiga kardus terisi pas dan langsung berangkat." },
        },
        missing: "Daftar 45 baris harus dipilah dan dihitung dulu.",
      },
      {
        who: "Kepala dinas",
        look: "head",
        says: "Saya mau mampir ke rumah dua penerima. Kelambunya sudah dipakai atau belum?",
        needs: "list",
        seeks: "rumah dua penerima",
        outcomes: {
          list: { scene: "delivered", text: "Dua rumah dikunjungi. Kelambunya sudah terpasang." },
          recap: { scene: "lost", text: "Mobilnya berputar-putar, rumahnya tidak ketemu." },
        },
        missing: NO_ADDRESS,
      },
    ],
  },
];

export function guestCase(round: number): GuestCase {
  return GUEST_CASES[round % GUEST_CASES.length];
}

export type GivenPapers = readonly [Paper | null, Paper | null];
export const NOTHING_GIVEN: GivenPapers = [null, null];

export function givePaper(given: GivenPapers, guest: number, paper: Paper): GivenPapers {
  return guest === 0 ? [paper, given[1]] : [given[0], paper];
}

export function unhelpedGuests(current: GuestCase, given: GivenPapers): readonly Guest[] {
  return current.guests.filter((guest, i) => given[i] !== guest.needs);
}

/** The next try brings other guests, so the mistake is worked out to its end. */
export function guestHint({ total, receiver }: GuestCase, { who, needs, seeks }: Guest): IlaHint {
  return {
    explain:
      needs === "list"
        ? `${who} mencari ${seeks}, tetapi yang dibawanya rekap. Di rekap hanya ada jumlah untuk tiap kecamatan. Daftar punya satu baris untuk tiap ${receiver}, lengkap dengan nama dan alamatnya.`
        : `${who} mencari ${seeks}, tetapi yang dibawanya daftar. Di daftar ada ${total} baris yang belum dijumlahkan. Rekap sudah punya jumlahnya untuk tiap kecamatan.`,
    ask: "Tamu berikutnya mencari orang tertentu, atau sebuah jumlah?",
  };
}

/* ---------- Screen 2: correct the record, then the board ---------- */

export interface HarvestCase {
  readonly crop: string;
  readonly farmers: readonly string[];
  readonly records: readonly number[];
  readonly caller: number;
  /** What the caller really harvested. */
  readonly correct: number;
}

/**
 * The average on the board equals the old record of the caller, so the number alone does not tell which
 * to change. In every record two digits were swapped, and the sums ask for the calculator.
 */
export const HARVEST_CASES: readonly HarvestCase[] = [
  { crop: "ikan", farmers: ["Pak Andi", "Bu Rina", "Pak Joni", "Bu Siti"], records: [246, 225, 274, 239], caller: 0, correct: 426 },
  { crop: "kopi", farmers: ["Bu Mira", "Pak Tono", "Pak Dedi", "Bu Ratih"], records: [683, 597, 648, 664], caller: 2, correct: 468 },
  { crop: "jagung", farmers: ["Pak Heri", "Bu Yeni", "Bu Nur", "Pak Zul"], records: [257, 248, 226, 261], caller: 1, correct: 428 },
  { crop: "cabai", farmers: ["Pak Jon", "Bu Wati", "Pak Anto", "Bu Lina"], records: [384, 326, 361, 357], caller: 3, correct: 537 },
];

export function harvestCase(round: number): HarvestCase {
  return HARVEST_CASES[round % HARVEST_CASES.length];
}

export function boardOf(records: readonly number[]) {
  const total = records.reduce((sum, record) => sum + record, 0);
  return { total, average: total / records.length };
}

export function correctedRecords(current: HarvestCase): readonly number[] {
  return current.records.map((record, i) => (i === current.caller ? current.correct : record));
}

/** A record by its position, or one of the two numbers on the board. */
export type NumberTap = number | "total" | "average";

/** What follows when another number than the caller's record is changed; null for the caller's record. */
export function tapConsequence(
  current: HarvestCase,
  tap: NumberTap
): { readonly scene: Scene; readonly stage: string; readonly label: string; readonly why: string } | null {
  if (tap === current.caller) return null;
  if (tap === "average") {
    return current.correct > current.records[current.caller]
      ? {
          scene: "returned",
          stage: `Bantuan bibit ${current.crop} dihentikan.`,
          label: `Rata-rata di papan sekarang ${current.correct} kg.`,
          why: "Panen dikira melimpah, seolah-olah semua orang mendapat sebanyak itu.",
        }
      : {
          scene: "sent",
          stage: "Bantuan dikirim ke nagari yang tidak membutuhkannya.",
          label: `Rata-rata di papan sekarang ${current.correct} kg.`,
          why: "Panen dikira gagal, seolah-olah semua orang hanya mendapat sebanyak itu.",
        };
  }
  if (tap === "total") {
    return {
      scene: "sent",
      stage: "Bantuan dikirim ke nagari yang tidak membutuhkannya.",
      label: `Total di papan sekarang ${current.correct} kg.`,
      why: "Panen dikira gagal, karena panen satu orang terbaca sebagai panen empat orang.",
    };
  }
  return {
    scene: "lost",
    stage: `${current.farmers[tap]} datang ke kantor dengan bingung.`,
    label: `Panen ${current.farmers[tap]} sekarang tertulis ${current.correct} kg.`,
    why: `Padahal panennya ${current.records[tap]} kg, dan ia tidak pernah menelepon.`,
  };
}

/** Another number than the record of the caller was changed; the next try brings another call. */
export function tapHint(current: HarvestCase, tap: NumberTap): IlaHint {
  const caller = current.farmers[current.caller];
  const old = current.records[current.caller];
  const changed =
    tap === "total"
      ? "Total di papan. Total itu panen empat orang."
      : tap === "average"
        ? `Rata-rata di papan. Angkanya memang sama-sama ${old}, tetapi rata-rata itu hasil hitungan dari empat orang.`
        : `catatan ${current.farmers[tap]}.`;
  return {
    explain: `${caller} membetulkan panennya sendiri, tetapi yang kamu ganti ${changed} Yang harus diganti catatan ${caller} di buku, ${old} kg.`,
    ask: "Telepon berikutnya tentang panen satu orang, atau panen semuanya?",
  };
}

/** What the learner writes on the board, as typed or taken over from the calculator. */
export interface BoardInput {
  readonly total: string;
  readonly average: string;
}
export const EMPTY_BOARD: BoardInput = { total: "", average: "" };

/** Null when the new total and the new average both follow from the records. */
export function boardProblem(
  current: HarvestCase,
  input: BoardInput
): { readonly which: "total" | "average"; readonly label: string; readonly why: string } | null {
  const { total, average } = boardOf(correctedRecords(current));
  const people = current.records.length;
  const typed = { total: parseDecimal(input.total), average: parseDecimal(input.average) };
  if (typed.total !== total) {
    return {
      which: "total",
      label: `Total di papan sekarang ${input.total} kg.`,
      why: "Itu belum cocok dengan empat catatan di buku.",
    };
  }
  return typed.average === average
    ? null
    : {
        which: "average",
        label: `Rata-rata di papan sekarang ${input.average} kg.`,
        why: `Kalau ${people} orang masing-masing mendapat ${input.average} kg, totalnya ${writeDecimal(typed.average * people)} kg, bukan ${total}.`,
      };
}

/** The same board is worked out again, so only the first step is told. */
export function boardHint(current: HarvestCase, which: "total" | "average"): IlaHint {
  const { total } = boardOf(correctedRecords(current));
  return which === "total"
    ? {
        explain: `Catatan ${current.farmers[current.caller]} sudah berubah dari ${current.records[current.caller]} menjadi ${current.correct} kg. Tiga catatan lain tetap. Total yang baru menjumlahkan keempat catatan di buku.`,
        ask: `Apakah ${current.correct} sudah ikut kamu jumlahkan?`,
      }
    : {
        explain: `Totalnya sudah cocok, ${total} kg. Rata-rata membagi total itu sama banyak untuk setiap orang di buku catatan.`,
        ask: `Kalau ${total} kg dibagi rata, berapa kg bagian tiap orang?`,
      };
}

/* ---------- Screen 3: a leaking roof, room for three folders ---------- */

export const HANDS_FULL = 3;
/** Enough to read six folders, short enough to feel it. When it is over, nothing is lost. */
export const LEAK_SECONDS = 45;

interface Topic {
  readonly id: string;
  readonly raw: { readonly title: string; readonly lines: readonly string[] };
  readonly result: { readonly title: string; readonly lines: readonly string[] };
  /** What the result still tells, and what only the raw records knew. */
  readonly kept: string;
  /** How the result is made once more. */
  readonly again: string;
  readonly nobodyKnows: string;
}

/** One of the three raw folders of every cabinet is full of numbers, the other two are plain. */
export const CABINETS: readonly (readonly Topic[])[] = [
  [
    {
      id: "vaksin",
      raw: { title: "Suhu kulkas vaksin tiap pagi", lines: ["1 Juni 4,2", "2 Juni 8,6", "3 Juni 3,9"] },
      result: { title: "Suhu tertinggi kulkas vaksin", lines: ["Juni 8,6"] },
      kept: "Suhu tertingginya",
      again: "Dari suhu tiap pagi, suhu tertingginya bisa dicari lagi.",
      nobodyKnows: "hari apa kulkasnya terlalu panas",
    },
    {
      id: "jalan",
      raw: { title: "Laporan jalan rusak", lines: ["Jalan pasar, Sangir", "Jalan sekolah, Pauh Duo"] },
      result: { title: "Jalan rusak per kecamatan", lines: ["Sangir 14", "Sungai Pagu 9", "Pauh Duo 11"] },
      kept: "Jumlahnya",
      again: "Dari laporannya, jumlah per kecamatan bisa dihitung lagi.",
      nobodyKnows: "jalan mana yang rusak",
    },
    {
      id: "usaha",
      raw: { title: "Formulir usaha warga", lines: ["Bu Ida, warung", "Pak Roni, bengkel"] },
      result: { title: "Banyaknya usaha menurut jenis", lines: ["Warung 120", "Bengkel 35", "Penjahit 28"] },
      kept: "Jumlahnya",
      again: "Dari formulirnya, banyaknya usaha bisa dihitung lagi.",
      nobodyKnows: "usaha itu milik siapa saja",
    },
  ],
  [
    {
      id: "balita",
      raw: { title: "Timbangan balita di posyandu", lines: ["Naya 9,1 kg", "Rafi 7,4 kg", "Tiara 10,2 kg"] },
      result: { title: "Rata-rata berat balita", lines: ["8,9 kg"] },
      kept: "Rata-ratanya",
      again: "Dari timbangannya, rata-ratanya bisa dihitung lagi.",
      nobodyKnows: "balita mana yang beratnya kurang",
    },
    {
      id: "air",
      raw: { title: "Buku keluhan air", lines: ["April, rumah Pak Adi", "Mei, rumah Bu Sari"] },
      result: { title: "Grafik keluhan air per bulan", lines: ["April 12", "Mei 19", "Juni 23"] },
      kept: "Grafiknya",
      again: "Dari buku keluhannya, grafiknya bisa digambar lagi.",
      nobodyKnows: "rumah siapa yang airnya mati",
    },
    {
      id: "pelatihan",
      raw: { title: "Daftar hadir pelatihan", lines: ["Yuni, puskesmas", "Hendra, sekolah"] },
      result: { title: "Peserta pelatihan per kantor", lines: ["Puskesmas 18", "Sekolah 25", "Kecamatan 12"] },
      kept: "Jumlah pesertanya",
      again: "Dari daftar hadirnya, jumlah per kantor bisa dihitung lagi.",
      nobodyKnows: "siapa saja yang sudah dilatih",
    },
  ],
  [
    {
      id: "hujan",
      raw: { title: "Catatan hujan harian", lines: ["1 Juli 12 mm", "2 Juli 48 mm", "3 Juli 5 mm"] },
      result: { title: "Total hujan sebulan", lines: ["Juli 310 mm"] },
      kept: "Totalnya",
      again: "Dari catatan harian, totalnya bisa dijumlahkan lagi.",
      nobodyKnows: "hari apa hujannya paling deras",
    },
    {
      id: "rumah",
      raw: { title: "Laporan rumah rusak", lines: ["Pak Udin, Sangir", "Bu Marni, Pauh Duo"] },
      result: { title: "Rumah rusak per kecamatan", lines: ["Sangir 31", "Sungai Pagu 26", "Pauh Duo 17"] },
      kept: "Jumlahnya",
      again: "Dari laporannya, jumlah per kecamatan bisa dihitung lagi.",
      nobodyKnows: "rumah siapa yang harus diperbaiki",
    },
    {
      id: "pasien",
      raw: { title: "Buku pasien puskesmas", lines: ["Bu Erna, demam", "Pak Doni, batuk"] },
      result: { title: "Banyaknya pasien menurut penyakit", lines: ["Demam 64", "Batuk 51", "Diare 22"] },
      kept: "Jumlahnya",
      again: "Dari buku pasiennya, banyaknya pasien bisa dihitung lagi.",
      nobodyKnows: "siapa saja yang sakit",
    },
  ],
];

export interface Folder {
  readonly id: string;
  readonly topic: Topic;
  readonly kind: "raw" | "result";
  readonly title: string;
  readonly lines: readonly string[];
}

/** Which folder of each pair comes first. Never the same kind three times, so a place is no answer. */
const FIRST_KINDS: readonly (readonly Folder["kind"][])[] = [
  ["result", "raw", "result"],
  ["raw", "result", "result"],
  ["result", "raw", "raw"],
  ["raw", "result", "raw"],
  ["result", "result", "raw"],
  ["raw", "raw", "result"],
];

/** The six folders of a round in pairs: the records and the result about the same thing, side by side. */
export function cabinetFolders(round: number): readonly Folder[] {
  const firstKinds = FIRST_KINDS[round % FIRST_KINDS.length];
  return shuffled(CABINETS[round % CABINETS.length], seededRandom(round + 11)).flatMap((topic, i) => {
    const raw: Folder = { id: `${topic.id}-raw`, topic, kind: "raw", ...topic.raw };
    const result: Folder = { id: `${topic.id}-result`, topic, kind: "result", ...topic.result };
    return firstKinds[i] === "raw" ? [raw, result] : [result, raw];
  });
}

export function carryFolder(carried: readonly string[], id: string): readonly string[] {
  if (carried.includes(id)) return carried.filter((other) => other !== id);
  return carried.length < HANDS_FULL ? [...carried, id] : carried;
}

export type Fate = "saved" | "remade" | "lost";

/** A wet result can be made again from its records; wet records cannot be made again from anything. */
export function fateOf(folder: Folder, carried: readonly string[]): Fate {
  if (carried.includes(folder.id)) return "saved";
  return folder.kind === "result" && carried.includes(`${folder.topic.id}-raw`) ? "remade" : "lost";
}

/** Null when all three raw folders are out. Prefers a loss of which the result was carried. */
export function leakLoss(
  folders: readonly Folder[],
  carried: readonly string[]
): { readonly folder: Folder; readonly why: string } | null {
  const lost = folders.filter((folder) => folder.kind === "raw" && fateOf(folder, carried) === "lost");
  const resultOut = (folder: Folder) => carried.includes(`${folder.topic.id}-result`);
  const folder = lost.find(resultOut) ?? lost[0];
  if (!folder) return null;
  const { kept, nobodyKnows } = folder.topic;
  return {
    folder,
    why: resultOut(folder)
      ? `${kept} masih ada, tetapi ${nobodyKnows} tidak ada yang tahu lagi.`
      : `Tidak ada yang tahu lagi ${nobodyKnows}.`,
  };
}

/** The next try brings another cabinet, so the loss that the result card names is worked out to its end. */
export function leakHint(folders: readonly Folder[], carried: readonly string[], lost: Folder): IlaHint {
  const { raw, result, again } = lost.topic;
  const ask = `Di lemari berikutnya, map mana yang seperti ${raw.title}?`;
  if (carried.includes(`${lost.topic.id}-result`)) {
    return {
      explain: `Kamu membawa ${result.title}, sedangkan ${raw.title} basah. ${again} Dari ${result.title} saja, isi ${raw.title} tidak bisa kembali.`,
      ask,
    };
  }
  // Without the result of what was lost, both folders about another thing were carried
  const twice = folders.find(({ kind, topic }) => kind === "result" && carried.includes(`${topic.id}-result`))!.topic;
  return {
    explain: `Kamu membawa ${twice.raw.title} dan ${twice.result.title} sekaligus. ${twice.again} Satu tempat di tanganmu bisa untuk ${raw.title}, yang tidak bisa dibuat ulang.`,
    ask,
  };
}
