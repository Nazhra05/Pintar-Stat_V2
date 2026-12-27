import type { IlaHint } from "./hint";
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

/** From the top of the drawing to the bottom. */
export const STREET_NAMES = [
  "jalan paling atas",
  "jalan kedua dari atas",
  "jalan tengah",
  "jalan kedua dari bawah",
  "jalan paling bawah",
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

function dryAmong(village: Village, houses: readonly number[]): number {
  return houses.filter((house) => village.dry[house]).length;
}

/* ---------- Screen 1: ask some, estimate all ---------- */

export function askHouse(asked: readonly number[], house: number): readonly number[] {
  if (asked.includes(house) || asked.length >= SAMPLE_SIZE) return asked;
  return [...asked, house];
}

export type EstimateVerdict = "close" | "ignores-sample" | "uneven-sample" | "drifted";

/**
 * `ignores-sample`: the estimate does not follow from what the asked houses said.
 * `uneven-sample`: the asked houses do not stand for the whole nagari, whatever the estimate.
 * `drifted`: they do, but the estimate moved away from what they said.
 */
export function judgeEstimate(
  village: Village,
  asked: readonly number[],
  estimate: number
): EstimateVerdict {
  const expected = dryAmong(village, asked) * SCALE;
  if (Math.abs(estimate - expected) > 4) return "ignores-sample";
  const truth = countDry(village);
  if (Math.abs(expected - truth) > 5) return "uneven-sample";
  return Math.abs(estimate - truth) > 5 ? "drifted" : "close";
}

/** The same answers are estimated again, so the estimate is brought back to ten houses and the way forward is left. */
export function estimateHint(village: Village, asked: readonly number[], estimate: number): IlaHint {
  const found = dryAmong(village, asked);
  const mine = `Perkiraanmu ${estimate} dari ${HOUSES} rumah`;
  if (found === 0) {
    return {
      explain: `${mine}. Dari ${SAMPLE_SIZE} rumah yang kamu tanya, semuanya sudah punya air.`,
      ask: `Kalau tidak satu pun kamu temukan di ${SAMPLE_SIZE} rumah, banyak atau sedikitkah di ${HOUSES} rumah?`,
    };
  }
  const ofTen = Math.floor(estimate / SCALE);
  let same = `kira-kira sama dengan ${ofTen} atau ${ofTen + 1} dari ${SAMPLE_SIZE} rumah`;
  if (estimate < SCALE) same = `belum sampai 1 dari ${SAMPLE_SIZE} rumah`;
  else if (estimate % SCALE === 0) same = `sama dengan ${ofTen} dari ${SAMPLE_SIZE} rumah`;
  return {
    explain: `${mine}, ${same}. Yang kamu temukan ${found} dari ${SAMPLE_SIZE} rumah, jadi ${estimate < found * SCALE ? "lebih banyak" : "lebih sedikit"} dari itu.`,
    ask: `Kalau satu rumah mewakili empat rumah, ${found} rumah tadi mewakili berapa?`,
  };
}

/** The houses stood for the nagari, so the answers were the better guide. */
export function driftHint(village: Village, asked: readonly number[], estimate: number): IlaHint {
  const found = dryAmong(village, asked);
  return {
    explain: `Dari ${SAMPLE_SIZE} rumah yang kamu tanya, ${found} belum punya air. Di ${HOUSES} rumah itu berarti ${found * SCALE}, sedangkan perkiraanmu ${estimate}. Rumah yang sebenarnya belum punya air ${countDry(village)}, lebih dekat ke jawaban warga.`,
    ask: "Di nagari berikutnya, berapa rumah yang diwakili tiap rumah yang kamu tanya?",
  };
}

/**
 * About the street that pulled the estimate furthest off. The next try brings another nagari, but
 * spreading the houses is the answer there too, so the hint stops before it.
 */
export function sampleHint(village: Village, asked: readonly number[]): IlaHint {
  const direction = Math.sign(dryAmong(village, asked) * SCALE - countDry(village));
  const [street] = STREET_NAMES.map((name, i) => {
    const houses = housesInStreet(i);
    const askedHere = asked.filter((house) => houses.includes(house));
    const dry = dryAmong(village, houses);
    const dryAsked = dryAmong(village, askedHere);
    return { name, dry, asked: askedHere.length, dryAsked, off: (dryAsked * SCALE - dry) * direction };
  })
    .filter((one) => (one.asked - SAMPLE_SIZE / STREETS) * direction > 0)
    .sort((a, b) => b.off - a.off);
  const dryHere = street.dry === HOUSES_PER_STREET ? "semua" : `${street.dry} dari ${HOUSES_PER_STREET}`;
  const askedHere = street.asked === 0 ? "tidak bertanya ke satu rumah pun" : `hanya bertanya ke ${street.asked} rumah`;
  return {
    explain:
      direction > 0
        ? `Di ${street.name} kamu menanya ${street.asked} dari ${SAMPLE_SIZE} rumah, dan ${street.dryAsked === street.asked ? "semuanya" : `${street.dryAsked} di antaranya`} belum punya air. Padahal di jalan itu hanya ada ${HOUSES_PER_STREET} dari ${HOUSES} rumah, jadi perkiraanmu ikut terlalu besar.`
        : `Di ${street.name}, ${dryHere} rumah belum punya air. Kamu ${askedHere} di sana, jadi perkiraanmu terlalu kecil.`,
    ask: `Di nagari berikutnya, dari jalan mana saja kamu memilih ${SAMPLE_SIZE} rumah itu?`,
  };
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

/** The learner goes on in the same nagari, so only the first gap is told; a whole street comes before one house. */
export function censusHint({ visited, knocked }: CensusVisits): IlaHint {
  const reached = [...visited, ...knocked].map(streetOf);
  const missed = STREET_NAMES.find((_, street) => !reached.includes(street));
  if (missed) {
    return {
      explain: `${missed.replace("jalan", "Jalan")} belum kamu lewati. Di sana ada ${HOUSES_PER_STREET} rumah, dan belum satu pun penghuninya masuk hitungan.`,
      ask: "Sesudah jalan itu, rumah mana lagi yang belum punya angka?",
    };
  }
  const closed = knocked.find((house) => !visited.includes(house))!;
  return {
    explain: `Di ${STREET_NAMES[streetOf(closed)]} ada rumah bertanda tanya. Tidak ada orang di sana waktu kamu lewat, jadi penghuninya belum tercatat.`,
    ask: "Bagaimana supaya penghuni rumah itu tetap ikut terhitung?",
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

/** The same two places are offered again, so where the answer is stays a question. */
export const HOUSES_HINT: IlaHint = {
  explain:
    "Kamu bertanya di rumah warga, padahal yang dicari jumlah kartu yang terbit. Kartu keluarga diterbitkan petugas, dan setiap kali terbit ia menulisnya.",
  ask: "Di mana tulisan petugas itu disimpan?",
};

/** The learner repairs their own picks, so one record or one book is told and the rest is left. */
export function recordsHint(picked: readonly string[]): IlaHint {
  const records = OFFICE_BOOKS.flatMap((book) => book.records.map((record) => ({ ...record, book: book.name })));
  const wrong = records.find(({ id }) => picked.includes(id) && !REQUESTED_RECORD_IDS.includes(id));
  if (wrong) {
    const mismatch =
      wrong.service === "Kartu keluarga baru"
        ? "Jenisnya cocok, tetapi bulannya bukan Juni."
        : "Bulannya cocok, tetapi jenisnya bukan kartu keluarga baru.";
    return {
      explain: `Di ${wrong.book} kamu mengambil ${wrong.service} tanggal ${wrong.date}. ${mismatch}`,
      ask: "Adakah catatan lain yang hanya cocok jenisnya, atau hanya cocok bulannya?",
    };
  }
  const { book } = records.find(({ id }) => REQUESTED_RECORD_IDS.includes(id) && !picked.includes(id))!;
  return {
    explain: `Semua catatan yang kamu ambil sudah cocok. Di ${book} masih ada kartu keluarga baru bulan Juni yang belum kamu ambil.`,
    ask: `Tanggal berapa saja kartu keluarga baru di ${book}?`,
  };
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

/** The learner repairs their own marks, so one house or one street is told and the rest is left. */
export function unrecordedHint(marked: readonly number[]): IlaHint {
  const house = unrecordedProblem(marked)?.house;
  if (house === undefined) {
    const forgotten = UNRECORDED_HOUSES.find((one) => !marked.includes(one))!;
    return {
      explain: `Semua rumah yang kamu tandai memang terlewat. Di ${STREET_NAMES[streetOf(forgotten)]} masih ada rumah beratap kuning yang nomornya tidak tertulis di buku.`,
      ask: "Nomor berapa saja di jalan itu yang belum kamu cocokkan?",
    };
  }
  const number = house + 1;
  return COMPLAINT_BOOK.includes(house)
    ? {
        explain: `Rumah ${number} kamu tandai, padahal nomornya tertulis di buku keluhan. Rekanmu membaca buku itu, jadi rumah ${number} sudah termasuk ${COMPLAINT_BOOK.length} rumah yang ia sebut.`,
        ask: "Rumah beratap kuning mana yang nomornya belum ia baca?",
      }
    : {
        explain: `Rumah ${number} kamu tandai, padahal atapnya biru, jadi sudah punya air. Rekanmu memang tidak perlu menyebutnya.`,
        ask: "Rumah beratap warna apa yang perlu kamu cocokkan dengan buku?",
      };
}

/* ---------- Screen 5: choose a method for new requests ---------- */

export interface DataRequest {
  readonly id: string;
  readonly answer: Method;
  readonly text: string;
  /** What the request is about, in a few words. */
  readonly about: string;
  /** The words of the request that decide. */
  readonly sign: string;
  /** For `survei`: what no office has written down. */
  readonly unwritten?: string;
}

export const REQUESTS: readonly DataRequest[] = [
  {
    id: "s1",
    answer: "sensus",
    text: "BPS mendata penduduk Indonesia sepuluh tahun sekali. Tidak boleh ada keluarga yang terlewat.",
    about: "penduduk Indonesia",
    sign: "tidak boleh ada keluarga yang terlewat",
  },
  {
    id: "s2",
    answer: "sensus",
    text: "BPS mendata setiap usaha tani, sampai ke nagari yang paling jauh.",
    about: "usaha tani",
    sign: "setiap usaha tani harus terdata, sampai ke nagari yang paling jauh",
  },
  {
    id: "s3",
    answer: "sensus",
    text: "BPS mendata setiap warung dan toko, termasuk yang tidak pernah mengurus izin.",
    about: "warung dan toko",
    sign: "yang tidak pernah mengurus izin pun harus terdata",
  },
  {
    id: "s4",
    answer: "sensus",
    text: "BPS butuh jumlah penduduk yang pasti di setiap jorong, juga warga yang belum punya KTP.",
    about: "penduduk di setiap jorong",
    sign: "jumlahnya harus pasti, termasuk warga yang belum punya KTP",
  },
  {
    id: "s5",
    answer: "sensus",
    text: "BPS menyusun daftar lengkap rumah tangga. Belum ada kantor yang mencatat semuanya.",
    about: "daftar rumah tangga",
    sign: "daftarnya harus lengkap, dan belum ada kantor yang mencatat semuanya",
  },
  {
    id: "v1",
    answer: "survei",
    text: "Dinas Perhubungan ingin tahu apakah penumpang angkutan umum puas. Penumpangnya ribuan, dan laporannya ditunggu minggu depan.",
    about: "kepuasan penumpang",
    sign: "penumpangnya ribuan, dan laporannya ditunggu minggu depan",
    unwritten: "puas atau tidaknya penumpang",
  },
  {
    id: "v2",
    answer: "survei",
    text: "BPS memantau harga beras yang dibayar pembeli setiap bulan. Penjualnya ribuan.",
    about: "harga beras",
    sign: "penjualnya ribuan, dan harganya dipantau setiap bulan",
    unwritten: "harga yang dibayar pembeli",
  },
  {
    id: "v3",
    answer: "survei",
    text: "Dinas Kesehatan ingin tahu kira-kira berapa persen keluarga yang mencuci tangan pakai sabun.",
    about: "kebiasaan mencuci tangan",
    sign: "yang ditanya hanya kira-kira berapa persen",
    unwritten: "kebiasaan mencuci tangan",
  },
  {
    id: "v4",
    answer: "survei",
    text: "Dinas Pertanian ingin memperkirakan hasil panen jagung sebelum semua petani selesai panen.",
    about: "panen jagung",
    sign: "yang diminta perkiraan, sebelum semua petani selesai panen",
    unwritten: "panen yang belum selesai",
  },
  {
    id: "v5",
    answer: "survei",
    text: "Dinas Pariwisata ingin tahu rata-rata belanja wisatawan selama libur panjang.",
    about: "belanja wisatawan",
    sign: "yang ditanya hanya rata-ratanya",
    unwritten: "belanja wisatawan",
  },
  {
    id: "k1",
    answer: "kompromin",
    text: "Dinas Kesehatan butuh jumlah kunjungan Puskesmas bulan lalu. Setiap Puskesmas mengirim laporan bulanan.",
    about: "kunjungan Puskesmas",
    sign: "setiap Puskesmas sudah mengirim laporan bulanan",
  },
  {
    id: "k2",
    answer: "kompromin",
    text: "Bupati bertanya berapa izin usaha yang terbit tahun ini. Semua izin keluar dari satu kantor.",
    about: "izin usaha",
    sign: "semua izin keluar dari satu kantor, jadi catatannya ada di sana",
  },
  {
    id: "k3",
    answer: "kompromin",
    text: "Dinas Pendidikan butuh jumlah siswa SD per kecamatan. Setiap sekolah mengisi data siswanya.",
    about: "siswa SD",
    sign: "setiap sekolah sudah mengisi data siswanya",
  },
  {
    id: "k4",
    answer: "kompromin",
    text: "BPS menyusun jumlah penumpang terminal setahun. Petugas terminal menulisnya setiap hari.",
    about: "penumpang terminal",
    sign: "petugas terminal sudah menulisnya setiap hari",
  },
  {
    id: "k5",
    answer: "kompromin",
    text: "Dinas Sosial diminta jumlah keluarga yang sudah mengambil beras bantuan. Setiap pengambilan ditandatangani di kantor nagari.",
    about: "beras bantuan",
    sign: "setiap pengambilan sudah ditandatangani di kantor nagari",
  },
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

const CHOSEN: Readonly<Record<Method, string>> = {
  sensus: "semuanya didatangi satu per satu",
  survei: "hanya sebagian yang ditanya",
  kompromin: "yang dibaca hanya catatan kantor",
};
const NEEDED: Readonly<Record<Method, string>> = {
  sensus: "Jadi semuanya harus didatangi.",
  survei: "Bertanya ke sebagian saja sudah cukup.",
  kompromin: "Catatan itu tinggal dirangkum.",
};

/** About one missed request, worked out to its end: the next try brings other requests. */
export function methodHint({ answer, about, sign, unwritten }: DataRequest, pick: Method): IlaHint {
  const reason = pick === "kompromin" && unwritten ? `${unwritten} tidak tercatat di kantor` : sign;
  return {
    explain: `Untuk ${about} kamu memilih ${METHOD_NAMES[pick]}, jadi ${CHOSEN[pick]}. Padahal ${reason}. ${NEEDED[answer]}`,
    ask: "Di permintaan berikutnya, jawabannya sudah tercatat, harus lengkap, atau cukup perkiraan?",
  };
}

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
