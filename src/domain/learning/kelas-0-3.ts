import { seededRandom, shuffled } from "./practice-queue";

/**
 * Sensus, Survei, Kompromin. The learner carries out each method before its name appears:
 * asks 10 houses and estimates, counts everyone in all houses, collects records in an office,
 * finds what those records miss, then chooses a method for new requests.
 * Definitions: `modul-05` section 2.3 (UU 16/1997). Only BPS runs a sensus.
 */

export const LESSON_03_TOTAL_STEPS = 5;

export type Method = "sensus" | "survei" | "kompromin";
export const METHODS: readonly Method[] = ["sensus", "survei", "kompromin"];
export const METHOD_NAMES: Readonly<Record<Method, string>> = {
  sensus: "Sensus",
  survei: "Survei",
  kompromin: "Kompromin",
};

/* ---------- The nagari ---------- */

export const STREETS = 5;
export const HOUSES_PER_STREET = 8;
export const HOUSES = STREETS * HOUSES_PER_STREET;
export const SAMPLE_SIZE = 10;
const SCALE = HOUSES / SAMPLE_SIZE;

export interface Village {
  /** Street 0 is drawn at the top; the water pipe runs along one side. */
  readonly pipeSide: "top" | "bottom";
  readonly dry: readonly boolean[];
}

/** Houses without water per street, counted from the pipe outwards. Never half of the houses in the first two. */
const LAYOUTS: readonly { readonly pipeSide: "top" | "bottom"; readonly dryPerStreet: readonly number[] }[] = [
  { pipeSide: "bottom", dryPerStreet: [0, 0, 0, 4, 8] },
  { pipeSide: "top", dryPerStreet: [0, 4, 8, 8, 8] },
  { pipeSide: "top", dryPerStreet: [0, 0, 0, 4, 8] },
  { pipeSide: "bottom", dryPerStreet: [0, 4, 8, 8, 8] },
];

export function streetOf(house: number): number {
  return Math.floor(house / HOUSES_PER_STREET);
}

export function housesInStreet(street: number): readonly number[] {
  return Array.from({ length: HOUSES_PER_STREET }, (_, i) => street * HOUSES_PER_STREET + i);
}

/** A new nagari per round, so a second try cannot use the answer of the first. */
export function createVillage(round: number): Village {
  const layout = LAYOUTS[round % LAYOUTS.length];
  const random = seededRandom(round + 31);
  const fromTop = layout.pipeSide === "top" ? layout.dryPerStreet : [...layout.dryPerStreet].reverse();
  return {
    pipeSide: layout.pipeSide,
    dry: fromTop.flatMap((count) =>
      shuffled(
        Array.from({ length: HOUSES_PER_STREET }, (_, i) => i < count),
        random
      )
    ),
  };
}

export function countDry(village: Village): number {
  return village.dry.filter(Boolean).length;
}

/* ---------- Screen 1: ask some, estimate all ---------- */

export function askHouse(asked: readonly number[], house: number): readonly number[] {
  if (asked.includes(house) || asked.length >= SAMPLE_SIZE) return asked;
  return [...asked, house];
}

export type EstimateVerdict = "close" | "ignores-sample" | "uneven-sample";

/**
 * `ignores-sample`: the estimate does not follow from what the asked houses said.
 * `uneven-sample`: it does, but the asked houses do not stand for the whole nagari.
 */
export function judgeEstimate(
  village: Village,
  asked: readonly number[],
  estimate: number
): EstimateVerdict {
  const expected = asked.filter((house) => village.dry[house]).length * SCALE;
  if (Math.abs(estimate - expected) > 4) return "ignores-sample";
  return Math.abs(estimate - countDry(village)) > 5 ? "uneven-sample" : "close";
}

/* ---------- Screen 2: count everyone ---------- */

export interface CensusVillage {
  readonly people: readonly number[];
  /** Nobody home at the first knock: these need a second visit. */
  readonly closed: readonly number[];
}

export interface CensusVisits {
  readonly visited: readonly number[];
  readonly knocked: readonly number[];
}

export const NO_VISITS: CensusVisits = { visited: [], knocked: [] };
const HOUSES_PER_DAY = 2;

export function createCensusVillage(round: number): CensusVillage {
  const random = seededRandom(round + 71);
  return {
    people: Array.from({ length: HOUSES }, () => 2 + Math.floor(random() * 5)),
    closed: [1, 3].map((street) => street * HOUSES_PER_STREET + Math.floor(random() * HOUSES_PER_STREET)),
  };
}

/** One tap walks the whole street; a tap on a closed house visits it again. */
export function visit(state: CensusVisits, village: CensusVillage, house: number): CensusVisits {
  if (state.visited.includes(house)) return state;
  if (state.knocked.includes(house)) return { ...state, visited: [...state.visited, house] };
  const street = housesInStreet(streetOf(house));
  return {
    visited: [...state.visited, ...street.filter((h) => !village.closed.includes(h))],
    knocked: [...state.knocked, ...street.filter((h) => village.closed.includes(h))],
  };
}

function peopleIn(village: CensusVillage, houses: readonly number[]): number {
  return houses.reduce((sum, house) => sum + village.people[house], 0);
}

export function censusResult(state: CensusVisits, village: CensusVillage) {
  const counted = peopleIn(village, state.visited);
  const housesLeft = HOUSES - state.visited.length;
  return {
    counted,
    housesLeft,
    peopleLeft: peopleIn(village, village.people.map((_, house) => house)) - counted,
    days: Math.ceil((state.visited.length + state.knocked.length) / HOUSES_PER_DAY),
  };
}

/* ---------- Screen 3: collect records in the office ---------- */

export interface OfficeRecord {
  readonly id: string;
  readonly service: "Kartu keluarga baru" | "Akta kelahiran" | "KTP hilang";
  readonly date: string;
}

export const OFFICE_BOOKS: readonly { readonly name: string; readonly records: readonly OfficeRecord[] }[] = [
  {
    name: "Buku loket 1",
    records: [
      { id: "1a", service: "Kartu keluarga baru", date: "29 Mei" },
      { id: "1b", service: "Kartu keluarga baru", date: "3 Juni" },
      { id: "1c", service: "Akta kelahiran", date: "4 Juni" },
      { id: "1d", service: "Kartu keluarga baru", date: "5 Juni" },
    ],
  },
  {
    name: "Buku loket 2",
    records: [
      { id: "2a", service: "KTP hilang", date: "10 Juni" },
      { id: "2b", service: "Kartu keluarga baru", date: "11 Juni" },
      { id: "2c", service: "Akta kelahiran", date: "11 Juni" },
      { id: "2d", service: "KTP hilang", date: "12 Juni" },
    ],
  },
  {
    name: "Buku loket 3",
    records: [
      { id: "3a", service: "Kartu keluarga baru", date: "24 Juni" },
      { id: "3b", service: "Akta kelahiran", date: "26 Juni" },
      { id: "3c", service: "Kartu keluarga baru", date: "30 Juni" },
      { id: "3d", service: "Kartu keluarga baru", date: "1 Juli" },
    ],
  },
];

export const REQUESTED_RECORD_IDS: readonly string[] = OFFICE_BOOKS.flatMap((book) => book.records)
  .filter((record) => record.service === "Kartu keluarga baru" && record.date.endsWith("Juni"))
  .map((record) => record.id);

export function toggled<T>(items: readonly T[], item: T): readonly T[] {
  return items.includes(item) ? items.filter((other) => other !== item) : [...items, item];
}

/** Null when the picked records are exactly the requested ones. */
export function recordsProblem(picked: readonly string[]): string | null {
  if (picked.some((id) => !REQUESTED_RECORD_IDS.includes(id))) {
    return "Ada catatan yang ikut terambil, padahal bukan kartu keluarga baru atau bukan bulan Juni.";
  }
  return picked.length < REQUESTED_RECORD_IDS.length
    ? "Masih ada kartu keluarga baru bulan Juni yang belum kamu ambil. Periksa ketiga buku."
    : null;
}

/* ---------- Screen 4: what the records do not know ---------- */

export const COMPLAINT_VILLAGE = createVillage(0);

const DRY_HOUSES: readonly number[] = COMPLAINT_VILLAGE.dry.flatMap((dry, house) => (dry ? [house] : []));

/** Houses that came to the office to complain: 2 of the 8 in the far street, 3 of the 4 in the next. */
export const COMPLAINT_BOOK: readonly number[] = [1, 6, 8, 9, 11].map((i) => DRY_HOUSES[i]);
export const UNRECORDED_HOUSES: readonly number[] = DRY_HOUSES.filter(
  (house) => !COMPLAINT_BOOK.includes(house)
);

/**
 * Null when the marked houses are exactly the ones the book misses. `house` is the one the text is
 * about, so that the stage can point at it. House numbers start at 1.
 */
export function unrecordedProblem(
  marked: readonly number[]
): { readonly text: string; readonly house?: number } | null {
  const inBook = marked.find((house) => COMPLAINT_BOOK.includes(house));
  if (inBook !== undefined) return { text: `Rumah ${inBook + 1} ada di buku keluhan.`, house: inBook };
  const hasWater = marked.find((house) => !COMPLAINT_VILLAGE.dry[house]);
  if (hasWater !== undefined) return { text: `Rumah ${hasWater + 1} sudah punya air bersih.`, house: hasWater };
  return marked.length < UNRECORDED_HOUSES.length
    ? { text: "Masih ada rumah tanpa air yang nomornya tidak tertulis di buku." }
    : null;
}

/* ---------- Screen 5: choose a method for new requests ---------- */

export interface DataRequest {
  readonly id: string;
  readonly answer: Method;
  readonly text: string;
}

export const REQUESTS: readonly DataRequest[] = [
  { id: "s1", answer: "sensus", text: "BPS mendata penduduk Indonesia sepuluh tahun sekali. Tidak boleh ada keluarga yang terlewat." },
  { id: "s2", answer: "sensus", text: "BPS mendata setiap usaha tani, sampai ke nagari yang paling jauh." },
  { id: "s3", answer: "sensus", text: "BPS mendata setiap warung dan toko, termasuk yang tidak pernah mengurus izin." },
  { id: "s4", answer: "sensus", text: "BPS butuh jumlah penduduk yang pasti di setiap jorong, juga warga yang belum punya KTP." },
  { id: "s5", answer: "sensus", text: "BPS menyusun daftar lengkap rumah tangga. Belum ada kantor yang mencatat semuanya." },
  { id: "v1", answer: "survei", text: "Dinas Perhubungan ingin tahu apakah penumpang angkutan umum puas. Penumpangnya ribuan, dan laporannya ditunggu minggu depan." },
  { id: "v2", answer: "survei", text: "BPS memantau harga beras yang dibayar pembeli setiap bulan. Penjualnya ribuan." },
  { id: "v3", answer: "survei", text: "Dinas Kesehatan ingin tahu kira-kira berapa persen keluarga yang mencuci tangan pakai sabun." },
  { id: "v4", answer: "survei", text: "Dinas Pertanian ingin memperkirakan hasil panen jagung sebelum semua petani selesai panen." },
  { id: "v5", answer: "survei", text: "Dinas Pariwisata ingin tahu rata-rata belanja wisatawan selama libur panjang." },
  { id: "k1", answer: "kompromin", text: "Dinas Kesehatan butuh jumlah kunjungan Puskesmas bulan lalu. Setiap Puskesmas mengirim laporan bulanan." },
  { id: "k2", answer: "kompromin", text: "Bupati bertanya berapa izin usaha yang terbit tahun ini. Semua izin keluar dari satu kantor." },
  { id: "k3", answer: "kompromin", text: "Dinas Pendidikan butuh jumlah siswa SD per kecamatan. Setiap sekolah mengisi data siswanya." },
  { id: "k4", answer: "kompromin", text: "BPS menyusun jumlah penumpang terminal setahun. Petugas terminal menulisnya setiap hari." },
  { id: "k5", answer: "kompromin", text: "Dinas Sosial diminta jumlah keluarga yang sudah mengambil beras bantuan. Setiap pengambilan ditandatangani di kantor nagari." },
];

export type Picks = Readonly<Record<string, Method>>;

/** What happens in the story when a request is answered with a method. */
export const OUTCOMES: Readonly<Record<Method, Readonly<Record<Method, string>>>> = {
  sensus: {
    sensus: "Semuanya didatangi. Tidak ada yang terlewat.",
    survei: "Hanya sebagian yang didata. Yang lain tidak masuk hitungan.",
    kompromin: "Yang tidak pernah tercatat di kantor hilang dari hitungan.",
  },
  survei: {
    sensus: "Petugas masih mendatangi semuanya satu per satu, padahal jawabannya sudah ditunggu.",
    survei: "Sebagian ditanya, dan hasilnya cukup untuk memperkirakan semuanya.",
    kompromin: "Lemari arsip dibuka, tetapi tidak ada catatan yang menjawabnya.",
  },
  kompromin: {
    sensus: "Petugas berangkat mendatangi semuanya, padahal jawabannya sudah tercatat di kantor.",
    survei: "Hasilnya hanya perkiraan, padahal jumlah pastinya sudah tercatat di kantor.",
    kompromin: "Catatan yang sudah ada dirangkum. Selesai tanpa mendatangi siapa pun.",
  },
};

function pickRequests(
  answers: readonly Method[],
  usedIds: readonly string[],
  random: () => number
): readonly DataRequest[] {
  const taken: DataRequest[] = [];
  for (const answer of answers) {
    const free = REQUESTS.filter((r) => r.answer === answer && !taken.includes(r));
    const fresh = free.filter((r) => !usedIds.includes(r.id));
    taken.push(shuffled(fresh.length > 0 ? fresh : free, random)[0]);
  }
  return shuffled(taken, random);
}

/** Four requests: every method at least once, one of them twice. */
export function firstRequests(random: () => number): readonly DataRequest[] {
  return pickRequests([...METHODS, shuffled(METHODS, random)[0]], [], random);
}

export function missedRequests(requests: readonly DataRequest[], picks: Picks): readonly DataRequest[] {
  return requests.filter((request) => picks[request.id] !== request.answer);
}

/** A new request for every miss, plus one of another method, so the answer is not given by the miss. */
export function nextRequests(
  missed: readonly DataRequest[],
  usedIds: readonly string[],
  random: () => number
): readonly DataRequest[] {
  const answers = missed.map((request) => request.answer);
  const others = METHODS.filter((method) => method !== answers[0]);
  return pickRequests([...answers, shuffled(others, random)[0]], usedIds, random);
}
