import { parseDecimal, writeDecimal } from "./calculator";
import type { IlaHint } from "./hint";
import { seededRandom, shuffled } from "./practice-queue";

/**
 * Data dan Statistik. The learner feels the difference between raw records and processed results by
 * using them: gives papers to two guests, corrects a record and its board, saves documents from a leak.
 * Definitions: `docs/kurikulum/ringkasan-pembelajaran-pss.md` section 01; `modul-01` page 24
 * (statistical data is expressed in numbers).
 */

export const LESSON_01_TOTAL_STEPS = 3;

/** Names of the small pictures that show what happened. */
export type Scene = "delivered" | "returned" | "sent" | "answered" | "late" | "lost";

/** Lower case at the start, for a name of a job in the middle of a sentence. */
const inside = (who: string) => who.toLowerCase();

/* ---------- Screen 1: two guests, two papers ---------- */

export type Paper = "list" | "recap";

export interface Guest {
  readonly who: string;
  readonly look: "courier" | "head" | "clerk" | "driver" | "announcer" | "storekeeper";
  readonly says: string;
  readonly needs: Paper;
  /** What they look for on the paper. */
  readonly seeks: string;
  /** What follows from each paper. */
  readonly follows: Readonly<Record<Paper, Scene>>;
  /** What they say when they got the other paper. */
  readonly complains: string;
}

interface ListRow {
  readonly name: string;
  readonly address: string;
}

export interface GuestCase {
  readonly goods: string;
  readonly total: number;
  /** Whom one row of the list stands for. */
  readonly receiver: string;
  /** The first two rows of the list. */
  readonly rows: readonly [ListRow, ListRow];
  readonly recapUnit: string;
  readonly recap: readonly { readonly place: string; readonly count: number }[];
  readonly guests: readonly [Guest, Guest];
}

export const GUEST_CASES: readonly GuestCase[] = [
  {
    goods: "seragam",
    total: 48,
    receiver: "anak",
    rows: [
      { name: "Aldi", address: "Jorong Koto, Sangir" },
      { name: "Nisa", address: "Jorong Pasar, Pauh Duo" },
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
        says: "Saya mau mengantar seragam ke rumah tiap anak.",
        needs: "list",
        seeks: "rumah tiap penerima",
        follows: { list: "delivered", recap: "returned" },
        complains: "Saya butuh alamat tiap anak. Di rekap ini hanya ada jumlahnya.",
      },
      {
        who: "Kepala dinas",
        look: "head",
        says: "Saya mau rapat. Kecamatan mana yang paling banyak menerima?",
        needs: "recap",
        seeks: "kecamatan dengan penerima terbanyak",
        follows: { list: "late", recap: "answered" },
        complains: "Rapatnya sudah mulai. Daftar ini masih harus dihitung satu per satu.",
      },
    ],
  },
  {
    goods: "beras",
    total: 36,
    receiver: "keluarga",
    rows: [
      { name: "Bu Ani", address: "Jorong Balai, Sangir" },
      { name: "Pak Bujang", address: "Jorong Koto, Pauh Duo" },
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
        follows: { list: "delivered", recap: "lost" },
        complains: "Ibu itu pulang tanpa jawaban. Di rekap ini tidak ada nama.",
      },
      {
        who: "Kurir",
        look: "courier",
        says: "Saya mau mengantar beras ke rumah tiap keluarga.",
        needs: "list",
        seeks: "rumah tiap penerima",
        follows: { list: "delivered", recap: "returned" },
        complains: "Saya butuh alamat tiap keluarga. Di rekap ini hanya ada jumlahnya.",
      },
    ],
  },
  {
    goods: "bibit kopi",
    total: 40,
    receiver: "petani",
    rows: [
      { name: "Pak Edi", address: "Jorong Pasar, Sangir" },
      { name: "Bu Yusna", address: "Jorong Koto, Sungai Pagu" },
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
        says: "Tiap kecamatan dapat satu truk. Berapa peti isi tiap truk?",
        needs: "recap",
        seeks: "jumlah peti untuk tiap truk",
        follows: { list: "late", recap: "sent" },
        complains: "Sudah sore, dan truknya belum berangkat. Daftar ini masih harus dihitung satu per satu.",
      },
      {
        who: "Penyiar radio",
        look: "announcer",
        says: "Saya mau siaran. Kecamatan mana yang paling banyak menerima?",
        needs: "recap",
        seeks: "kecamatan dengan penerima terbanyak",
        follows: { list: "late", recap: "answered" },
        complains: "Siarannya sudah selesai. Daftar ini belum selesai dihitung.",
      },
    ],
  },
  {
    goods: "kelambu",
    total: 45,
    receiver: "keluarga",
    rows: [
      { name: "Bu Lena", address: "Jorong Koto, Pauh Duo" },
      { name: "Pak Syaf", address: "Jorong Balai, Sangir" },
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
        says: "Tiap kecamatan dapat satu kardus. Berapa kelambu isi tiap kardus?",
        needs: "recap",
        seeks: "jumlah kelambu untuk tiap kardus",
        follows: { list: "late", recap: "sent" },
        complains: "Gudang hampir tutup. Daftar ini masih harus dihitung satu per satu.",
      },
      {
        who: "Kepala dinas",
        look: "head",
        says: "Saya mau mengunjungi rumah dua penerima. Di mana alamatnya?",
        needs: "list",
        seeks: "rumah dua penerima",
        follows: { list: "delivered", recap: "lost" },
        complains: "Rumahnya tidak ketemu. Di rekap ini tidak ada alamat.",
      },
    ],
  },
];

export function guestCase(round: number): GuestCase {
  return GUEST_CASES[round % GUEST_CASES.length];
}

/**
 * What is going on, told before the work; `captionOf` reads the marks. The three screens are one day at
 * the office: morning, noon and afternoon. Another case is told in one go.
 */
export function guestStory(round: number): readonly string[] {
  const { goods, total, receiver, guests } = guestCase(round);
  const [first, second] = guests;
  return round === 0
    ? [
        `Pagi ini kantormu membagikan ${goods} gratis untuk ${total} ${receiver}. Kamu memegang ^daftar nama dan ^rekap jumlahnya.`,
        `^${first.who} dan ^${inside(second.who)} datang. Mereka membutuhkan data itu.`,
      ]
    : [
        `Sekarang kantormu membagikan ${goods} untuk ${total} ${receiver}. ^${first.who} dan ^${inside(second.who)} membutuhkan datanya.`,
      ];
}

export function guestTask({ guests }: GuestCase): string {
  return `Berikan kertas yang tepat kepada ${inside(guests[0].who)} dan ${inside(guests[1].who)}`;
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

export function harvestStory(round: number): readonly string[] {
  const current = harvestCase(round);
  const caller = current.farmers[current.caller];
  const wrong = `Panennya ${current.correct} kg, tetapi tercatat ${current.records[current.caller]} kg.`;
  return round === 0
    ? [
        `Kedua tamu sudah pulang. Kantormu juga mencatat panen ${current.crop} empat petani di ^buku, lalu menulis total dan rata-ratanya di ^papan.`,
        `Siangnya, ^${caller} menelepon. ${wrong}`,
      ]
    : [`Ada telepon lain, kali ini tentang panen ${current.crop}. ^${caller} menelepon. ${wrong}`];
}

/** Told once the record is right, before the sums. */
export function boardStory(current: HarvestCase): string {
  return `Catatan ${current.farmers[current.caller]} sudah betul. Sekarang total dan rata-rata di ^papan harus ^dihitung ulang.`;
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

/** What another number than the caller's record leads to, told by the one it is about; null for the caller's record. */
export function tapProblem(
  current: HarvestCase,
  tap: NumberTap
): { readonly title: string; readonly farmer: string; readonly says: string } | null {
  if (tap === current.caller) return null;
  if (typeof tap === "number") {
    const farmer = current.farmers[tap];
    return {
      title: `Catatan ${farmer} jadi salah.`,
      farmer,
      says: `Panen saya ${current.records[tap]} kg, dan saya tidak pernah menelepon.`,
    };
  }
  const own = `${current.correct} kg itu panen saya sendiri.`;
  const farmer = current.farmers[current.caller];
  return tap === "total"
    ? { title: "Total di papan jadi salah.", farmer, says: `${own} Total di papan itu panen kami berempat.` }
    : { title: "Rata-rata di papan jadi salah.", farmer, says: `${own} Rata-rata di papan dihitung dari panen kami berempat.` };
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
      label: "Total di papan belum cocok.",
      why: `Kamu menulis ${input.total} kg. Jumlah keempat catatan di buku bukan itu.`,
    };
  }
  return typed.average === average
    ? null
    : {
        which: "average",
        label: "Rata-rata di papan belum cocok.",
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

/* ---------- Screen 3: a leaking roof, one document out of each pair ---------- */

export function leakStory(round: number): string {
  return round === 0
    ? "Sorenya hujan deras, dan atap kantor ^bocor. Dari tiap pasang dokumen, kamu hanya sempat membawa ^satu. Yang tertinggal akan basah."
    : "Atap di ruang lain juga ^bocor. Lagi-lagi, dari tiap pasang dokumen kamu hanya sempat membawa ^satu.";
}

/** How a document looks. Records are written down one by one, statistics are shown in many ways. */
export type RecordForm = "log" | "list" | "form";
export type StatisticForm = "number" | "bars" | "line" | "pie" | "table";

const FORM_NAMES: Readonly<Record<StatisticForm, string>> = {
  number: "satu angka",
  bars: "grafik batang",
  line: "grafik garis",
  pie: "diagram lingkaran",
  table: "tabel",
};

type Rows = readonly (readonly [name: string, value: string])[];

interface Topic {
  readonly id: string;
  readonly name: string;
  readonly raw: { readonly title: string; readonly form: RecordForm; readonly rows: Rows };
  /** `heads` for a table. */
  readonly result: {
    readonly title: string;
    readonly form: StatisticForm;
    readonly rows: Rows;
    readonly heads?: readonly [string, string];
  };
  /** What the result still tells, and what only the records knew. */
  readonly kept: string;
  /** How the result is made once more. */
  readonly again: string;
  readonly nobodyKnows: string;
}

/** In every cabinet the statistics are one figure, one chart, and a table or another chart. */
export const CABINETS: readonly (readonly Topic[])[] = [
  [
    {
      id: "vaksin",
      name: "Kulkas vaksin",
      raw: { title: "Suhu tiap pagi", form: "log", rows: [["1 Juni", "4,2 °C"], ["2 Juni", "8,6 °C"], ["3 Juni", "3,9 °C"]] },
      result: { title: "Suhu tertinggi", form: "number", rows: [["Juni", "8,6 °C"]] },
      kept: "Suhu tertingginya",
      again: "Dari suhu tiap pagi, suhu tertingginya bisa dicari lagi.",
      nobodyKnows: "hari apa kulkasnya terlalu panas",
    },
    {
      id: "jalan",
      name: "Jalan rusak",
      raw: { title: "Laporan warga", form: "list", rows: [["Jalan pasar", "Sangir"], ["Jalan sekolah", "Pauh Duo"]] },
      result: { title: "Jumlah per kecamatan", form: "bars", rows: [["Sangir", "14"], ["Sungai Pagu", "9"], ["Pauh Duo", "11"]] },
      kept: "Jumlahnya",
      again: "Dari laporan warga, jumlah per kecamatan bisa dihitung lagi.",
      nobodyKnows: "jalan mana yang rusak",
    },
    {
      id: "usaha",
      name: "Usaha warga",
      raw: { title: "Formulir pemilik", form: "form", rows: [["Nama", "Bu Ida"], ["Usaha", "Warung"]] },
      result: { title: "Jumlah per jenis", form: "table", heads: ["Jenis", "Usaha"], rows: [["Warung", "120"], ["Bengkel", "35"], ["Penjahit", "28"]] },
      kept: "Jumlahnya",
      again: "Dari formulir pemilik, jumlah per jenis bisa dihitung lagi.",
      nobodyKnows: "usaha itu milik siapa saja",
    },
  ],
  [
    {
      id: "balita",
      name: "Berat balita",
      raw: { title: "Timbangan posyandu", form: "log", rows: [["Naya", "9,1 kg"], ["Rafi", "7,4 kg"], ["Tiara", "10,2 kg"]] },
      result: { title: "Rata-rata berat", form: "number", rows: [["Rata-rata", "8,9 kg"]] },
      kept: "Rata-ratanya",
      again: "Dari timbangan posyandu, rata-ratanya bisa dihitung lagi.",
      nobodyKnows: "balita mana yang beratnya kurang",
    },
    {
      id: "air",
      name: "Keluhan air",
      raw: { title: "Buku keluhan", form: "list", rows: [["Rumah Pak Adi", "April"], ["Rumah Bu Sari", "Mei"]] },
      result: { title: "Jumlah per bulan", form: "line", rows: [["April", "12"], ["Mei", "19"], ["Juni", "23"]] },
      kept: "Grafiknya",
      again: "Dari buku keluhan, grafik per bulan bisa digambar lagi.",
      nobodyKnows: "rumah siapa yang airnya mati",
    },
    {
      id: "pelatihan",
      name: "Peserta pelatihan",
      raw: { title: "Daftar hadir", form: "form", rows: [["Nama", "Yuni"], ["Kantor", "Puskesmas"]] },
      result: { title: "Peserta per kantor", form: "pie", rows: [["Sekolah", "25"], ["Puskesmas", "18"], ["Kecamatan", "12"]] },
      kept: "Jumlah pesertanya",
      again: "Dari daftar hadir, peserta per kantor bisa dihitung lagi.",
      nobodyKnows: "siapa saja yang sudah dilatih",
    },
  ],
  [
    {
      id: "hujan",
      name: "Hujan bulan Juli",
      raw: { title: "Catatan harian", form: "log", rows: [["1 Juli", "12 mm"], ["2 Juli", "48 mm"], ["3 Juli", "5 mm"]] },
      result: { title: "Total sebulan", form: "number", rows: [["Juli", "310 mm"]] },
      kept: "Totalnya",
      again: "Dari catatan harian, totalnya bisa dijumlahkan lagi.",
      nobodyKnows: "hari apa hujannya paling deras",
    },
    {
      id: "rumah",
      name: "Rumah rusak",
      raw: { title: "Laporan pemilik", form: "form", rows: [["Nama", "Pak Udin"], ["Alamat", "Sangir"]] },
      result: { title: "Jumlah per kecamatan", form: "table", heads: ["Tempat", "Rumah"], rows: [["Sangir", "31"], ["Sungai Pagu", "26"], ["Pauh Duo", "17"]] },
      kept: "Jumlahnya",
      again: "Dari laporan pemilik, jumlah per kecamatan bisa dihitung lagi.",
      nobodyKnows: "rumah siapa yang harus diperbaiki",
    },
    {
      id: "pasien",
      name: "Pasien puskesmas",
      raw: { title: "Buku pasien", form: "list", rows: [["Bu Erna", "demam"], ["Pak Doni", "batuk"]] },
      result: { title: "Jumlah per penyakit", form: "bars", rows: [["Demam", "64"], ["Batuk", "51"], ["Diare", "22"]] },
      kept: "Jumlahnya",
      again: "Dari buku pasien, jumlah per penyakit bisa dihitung lagi.",
      nobodyKnows: "siapa saja yang sakit",
    },
  ],
];

export interface Doc {
  readonly id: string;
  readonly topic: Topic;
  readonly kind: "raw" | "result";
  readonly title: string;
  readonly form: RecordForm | StatisticForm;
  readonly rows: Rows;
  readonly heads?: readonly [string, string];
}
export type Pair = readonly [Doc, Doc];

/** Which document of each pair comes first. Never the same kind three times, so a place is no answer. */
const FIRST_KINDS: readonly (readonly Doc["kind"][])[] = [
  ["result", "raw", "result"],
  ["raw", "result", "result"],
  ["result", "raw", "raw"],
  ["raw", "result", "raw"],
  ["result", "result", "raw"],
  ["raw", "raw", "result"],
];

const rawOf = (topic: Topic): Doc => ({ id: `${topic.id}-raw`, topic, kind: "raw", ...topic.raw });
const resultOf = (topic: Topic): Doc => ({ id: `${topic.id}-result`, topic, kind: "result", ...topic.result });

/** The records and the statistic about the same thing, for the three things of a round. */
export function cabinetPairs(round: number): readonly Pair[] {
  const firstKinds = FIRST_KINDS[round % FIRST_KINDS.length];
  return shuffled(CABINETS[round % CABINETS.length], seededRandom(round + 11)).map((topic, i): Pair =>
    firstKinds[i] === "raw" ? [rawOf(topic), resultOf(topic)] : [resultOf(topic), rawOf(topic)]
  );
}

/** One of a pair: the other one is put back. A second tap puts it back too. */
export function carryDoc(carried: readonly string[], { id, topic }: Doc): readonly string[] {
  const others = carried.filter((other) => other !== rawOf(topic).id && other !== resultOf(topic).id);
  return carried.includes(id) ? others : [...others, id];
}

export type Fate = "saved" | "remade" | "lost";

/** A wet statistic can be made again from its records; wet records cannot be made again from anything. */
export function fateOf({ id, kind, topic }: Doc, carried: readonly string[]): Fate {
  if (carried.includes(id)) return "saved";
  return kind === "result" && carried.includes(rawOf(topic).id) ? "remade" : "lost";
}

/** The first pair of which the records got wet; null when all three are out. */
export function leakLoss(
  pairs: readonly Pair[],
  carried: readonly string[]
): { readonly pair: Pair; readonly raw: Doc; readonly why: string } | null {
  const pair = pairs.find(([{ topic }]) => !carried.includes(rawOf(topic).id));
  if (!pair) return null;
  const { topic } = pair[0];
  return { pair, raw: rawOf(topic), why: `${topic.kept} masih ada, tetapi ${topic.nobodyKnows} tidak ada yang tahu lagi.` };
}

/** What is told when all records are out: the statistics of this cabinet, each named by its form. */
export function remadeStatistics(round: number): { readonly say: string; readonly docs: readonly Doc[] } {
  const docs = CABINETS[round % CABINETS.length].map(resultOf);
  const [first, second, third] = docs.map((doc) => FORM_NAMES[doc.form as StatisticForm]);
  return {
    say: `Dari data mentah yang kamu bawa, semua *statistik* ini bisa dibuat ulang: ^${first}, ^${second}, dan ^${third}.`,
    docs,
  };
}

/** The next try brings another cabinet, so the loss that was told is worked out to its end. */
export function leakHint({ topic, title }: Doc): IlaHint {
  return {
    explain: `Kamu membawa ${topic.result.title}, sedangkan ${title} basah. ${topic.again} Sebaliknya tidak bisa.`,
    ask: "Di lemari berikutnya, dokumen mana yang bisa dibuat dari pasangannya?",
  };
}
