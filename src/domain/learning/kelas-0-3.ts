import type { IlaHint } from "./hint";
import { queueOf, type Asked, type Queue } from "./one-at-a-time";
import { seededRandom, shuffled } from "./practice-queue";

/**
 * Sensus, Survei, Kompromin. The learner carries out each method before its name appears:
 * asks 10 houses and estimates, counts everyone in all houses, collects records in an office,
 * finds what those records miss, then chooses a method for new requests. June and July at the office
 * of the camat (D-67).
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

export function surveyStory(round: number): readonly string[] {
  return round === 0
    ? [
        "Kamu bekerja di kantor camat. Awal Juni, ada dana untuk memperpanjang ^pipa air di satu ^nagari.",
        "^Camat bertanya, berapa dari 40 rumah di sana yang belum punya air bersih. Kamu hanya sempat ke sepuluh rumah.",
      ]
    : ["^Camat juga bertanya tentang nagari lain. Di sana ada 40 rumah juga, dan kamu tetap hanya sempat ke sepuluh rumah."];
}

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

export interface EstimateReply {
  readonly title: string;
  readonly text: string;
  /** Who says it; nobody when the estimate is close. */
  readonly by?: "Camat" | `Warga ${string}`;
}

/** What comes of an estimate: the camat compares it with the answers, or a street speaks up. */
export function replyToEstimate(village: Village, asked: readonly number[], estimate: number): EstimateReply {
  const verdict = judgeEstimate(village, asked, estimate);
  const found = dryAmong(village, asked);
  const truth = countDry(village);
  if (verdict === "ignores-sample") {
    return {
      title: "Perkiraanmu tidak cocok dengan jawaban warga.",
      text:
        found === 0
          ? `Semua rumah yang kamu tanya sudah punya air. Kenapa kamu menulis ${estimate} rumah belum punya?`
          : `Dari ${SAMPLE_SIZE} rumah, ${found} belum punya air. Kenapa dari ${HOUSES} rumah perkiraanmu ${estimate < found * SCALE ? "hanya" : "sampai"} ${estimate}?`,
      by: "Camat",
    };
  }
  if (verdict === "close") {
    return {
      title: estimate === truth ? `Tepat, memang ${truth} rumah!` : `Dekat, sebenarnya ${truth} rumah!`,
      text: "Kamu bertanya ke sebagian rumah, lalu memperkirakan semuanya. Cara seperti ini disebut ^*survei.*",
    };
  }
  const title = `Perkiraanmu ${estimate}, sebenarnya ${truth} rumah.`;
  if (verdict === "drifted") {
    return {
      title,
      text: `Jawaban warga sudah mewakili nagari itu, ${found} dari ${SAMPLE_SIZE} rumah. Perkiraanmu bergeser dari jawaban mereka.`,
      by: "Camat",
    };
  }
  const { street, tooMany } = misleadingStreet(village, asked);
  let text = `${street.asked} dari ${SAMPLE_SIZE} rumah yang kamu tanya ada di jalan kami. Di jalan lain, keadaannya berbeda.`;
  if (!tooMany) {
    text = `Di jalan kami ${street.dry} rumah belum punya air. ${
      street.asked === 0 ? "Kamu tidak bertanya ke satu rumah pun di sini." : `Kamu hanya bertanya ke ${street.asked} rumah di sini.`
    }`;
  }
  return { title, text, by: `Warga ${street.name}` };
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

/** The street that pulled the estimate furthest off, asked too much or too little. */
function misleadingStreet(village: Village, asked: readonly number[]) {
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
  return { street, tooMany: direction > 0 };
}

/** The next try brings another nagari, but spreading the houses is the answer there too, so the hint stops before it. */
export function sampleHint(village: Village, asked: readonly number[]): IlaHint {
  const { street, tooMany } = misleadingStreet(village, asked);
  const dryHere = street.dry === HOUSES_PER_STREET ? "semua" : `${street.dry} dari ${HOUSES_PER_STREET}`;
  const askedHere = street.asked === 0 ? "tidak bertanya ke satu rumah pun" : `hanya bertanya ke ${street.asked} rumah`;
  return {
    explain:
      tooMany
        ? `Di ${street.name} kamu menanya ${street.asked} dari ${SAMPLE_SIZE} rumah, dan ${street.dryAsked === street.asked ? "semuanya" : `${street.dryAsked} di antaranya`} belum punya air. Padahal di jalan itu hanya ada ${HOUSES_PER_STREET} dari ${HOUSES} rumah, jadi perkiraanmu ikut terlalu besar.`
        : `Di ${street.name}, ${dryHere} rumah belum punya air. Kamu ${askedHere} di sana, jadi perkiraanmu terlalu kecil.`,
    ask: `Di nagari berikutnya, dari jalan mana saja kamu memilih ${SAMPLE_SIZE} rumah itu?`,
  };
}

/* ---------- Screen 2: count everyone ---------- */

export const CENSUS_STORY: readonly string[] = [
  "Minggu berikutnya, BPS memintamu menjadi ^petugas. Kamu menghitung semua orang yang tinggal di ^nagari itu.",
  "Jumlahnya harus pasti. ^Satu orang pun tidak boleh terlewat.",
];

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

/** The first street that was not walked. */
function missedStreet({ visited, knocked }: CensusVisits): string | undefined {
  const reached = [...visited, ...knocked].map(streetOf);
  return STREET_NAMES.find((_, street) => !reached.includes(street));
}

/** Said by somebody who was not counted; null when everybody was. */
export function censusProblem(
  visits: CensusVisits,
  village: CensusVillage
): { readonly title: string; readonly text: string; readonly by: "farmer" | "resident" } | null {
  const { housesLeft, peopleLeft } = censusResult(visits, village);
  if (housesLeft === 0) return null;
  const title = `${peopleLeft} orang belum terhitung.`;
  const street = missedStreet(visits);
  return street
    ? { title, text: `Kami tinggal di ${street}. Kamu belum datang ke ${HOUSES_PER_STREET} rumah di sini.`, by: "resident" }
    : { title, text: "Waktu kamu datang, saya sedang di sawah. Keluarga saya belum kamu hitung.", by: "farmer" };
}

/** The learner goes on in the same nagari, so only the first gap is told; a whole street comes before one house. */
export function censusHint(visits: CensusVisits): IlaHint {
  const missed = missedStreet(visits);
  if (missed) {
    return {
      explain: `${missed.replace("jalan", "Jalan")} belum kamu lewati. Di sana ada ${HOUSES_PER_STREET} rumah, dan belum satu pun penghuninya masuk hitungan.`,
      ask: "Sesudah jalan itu, rumah mana lagi yang belum punya angka?",
    };
  }
  const closed = visits.knocked.find((house) => !visits.visited.includes(house))!;
  return {
    explain: `Di ${STREET_NAMES[streetOf(closed)]} ada rumah bertanda tanya. Tidak ada orang di sana waktu kamu lewat, jadi penghuninya belum tercatat.`,
    ask: "Bagaimana supaya penghuni rumah itu tetap ikut terhitung?",
  };
}

/* ---------- Screen 3: collect records in the office ---------- */

export const OFFICE_STORY: readonly string[] = [
  "Awal Juli, kamu kembali ke kantor camat. ^Camat bertanya, berapa ^kartu keluarga baru yang terbit bulan Juni.",
  "Hari sudah siang, dan jawabannya ditunggu ^sore ini.",
];

export const HOUSES_REPLY = {
  title: "Sudah sore, dan jawabannya belum ada.",
  text: `Kamu baru sempat ke ${HOUSES_PER_DAY} rumah. Padahal di nagari itu saja ada ${HOUSES} rumah.`,
};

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

const allRecords = () => OFFICE_BOOKS.flatMap((book) => book.records.map((record) => ({ ...record, book: book.name })));
const wrongRecord = (picked: readonly string[]) =>
  allRecords().find(({ id }) => picked.includes(id) && !REQUESTED_RECORD_IDS.includes(id));
const forgottenRecord = (picked: readonly string[]) =>
  allRecords().find(({ id }) => REQUESTED_RECORD_IDS.includes(id) && !picked.includes(id));

export interface RecordsProblem {
  readonly title: string;
  readonly text: string;
  readonly record: OfficeRecord;
  /** The camat about a record too many, or the owner of a card that was left out. */
  readonly by: "Camat" | "warga";
}

/** Null when the picked records are exactly the requested ones. */
export function recordsProblem(picked: readonly string[]): RecordsProblem | null {
  const wrong = wrongRecord(picked);
  if (wrong) {
    const { service, date } = wrong;
    const text =
      service === "Kartu keluarga baru"
        ? `Yang ini terbit tanggal ${date}. Saya hanya butuh yang bulan Juni.`
        : `Yang ini ${service === "KTP hilang" ? service : service.toLowerCase()}. Saya hanya butuh kartu keluarga baru.`;
    return { title: "Ada catatan lain yang ikut terhitung.", text, record: wrong, by: "Camat" };
  }
  const forgotten = forgottenRecord(picked);
  return forgotten
    ? {
        title: "Ada kartu keluarga yang belum terhitung.",
        text: `Kartu keluarga saya terbit tanggal ${forgotten.date}. Kenapa tidak kamu hitung?`,
        record: forgotten,
        by: "warga",
      }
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
  const wrong = wrongRecord(picked);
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
  const { book } = forgottenRecord(picked)!;
  return {
    explain: `Semua catatan yang kamu ambil sudah cocok. Di ${book} masih ada kartu keluarga baru bulan Juni yang belum kamu ambil.`,
    ask: `Tanggal berapa saja kartu keluarga baru di ${book}?`,
  };
}

/* ---------- Screen 4: what the records do not know ---------- */

export const COMPLAINT_STORY: readonly string[] = [
  "Pipa yang baru mulai dipasang. ^Rekanmu mengambil daftar rumahnya dari ^buku keluhan, dan isinya hanya 5 rumah.",
  "Kamu berkeliling untuk memeriksa. Ternyata ^lebih banyak rumah yang belum punya air.",
];

export const COMPLAINT_VILLAGE = createVillage(0);

const DRY_HOUSES: readonly number[] = COMPLAINT_VILLAGE.dry.flatMap((dry, house) => (dry ? [house] : []));

/** Houses that came to the office to complain: 2 of the 8 in the far street, 3 of the 4 in the next. */
export const COMPLAINT_BOOK: readonly number[] = [1, 6, 8, 9, 11].map((i) => DRY_HOUSES[i]);
export const UNRECORDED_HOUSES: readonly number[] = DRY_HOUSES.filter(
  (house) => !COMPLAINT_BOOK.includes(house)
);

export interface UnrecordedProblem {
  readonly kind: "in-book" | "has-water" | "forgotten";
  /** The one it is about, who also says it when it is not in the book. House numbers start at 1. */
  readonly house: number;
  readonly title: string;
  readonly text: string;
}

/** Null when the marked houses are exactly the ones the book misses. */
export function unrecordedProblem(marked: readonly number[]): UnrecordedProblem | null {
  const inBook = marked.find((house) => COMPLAINT_BOOK.includes(house));
  if (inBook !== undefined) {
    return {
      kind: "in-book",
      house: inBook,
      title: `Rumah ${inBook + 1} terdaftar dua kali.`,
      text: `Rumah ${inBook + 1} sudah tertulis di buku keluhan. Pipanya sudah saya siapkan.`,
    };
  }
  const hasWater = marked.find((house) => !COMPLAINT_VILLAGE.dry[house]);
  if (hasWater !== undefined) {
    return {
      kind: "has-water",
      house: hasWater,
      title: `Rumah ${hasWater + 1} tidak butuh pipa.`,
      text: `Saya tinggal di rumah ${hasWater + 1}. Air di rumah saya sudah lancar.`,
    };
  }
  const forgotten = UNRECORDED_HOUSES.find((house) => !marked.includes(house));
  return forgotten === undefined
    ? null
    : {
        kind: "forgotten",
        house: forgotten,
        title: "Masih ada rumah yang terlewat.",
        text: `Saya tinggal di rumah ${forgotten + 1}. Saya belum punya air, tetapi tidak pernah mengeluh ke kantor.`,
      };
}

/** The learner repairs their own marks, so one house or one street is told and the rest is left. */
export function unrecordedHint(marked: readonly number[]): IlaHint {
  const { kind, house } = unrecordedProblem(marked)!;
  if (kind === "forgotten") {
    return {
      explain: `Semua rumah yang kamu tandai memang terlewat. Di ${STREET_NAMES[streetOf(house)]} masih ada rumah beratap kuning yang nomornya tidak tertulis di buku.`,
      ask: "Nomor berapa saja di jalan itu yang belum kamu cocokkan?",
    };
  }
  const number = house + 1;
  return kind === "in-book"
    ? {
        explain: `Rumah ${number} kamu tandai, padahal nomornya tertulis di buku keluhan. Rekanmu mengambil daftarnya dari buku itu, jadi rumah ${number} sudah termasuk ${COMPLAINT_BOOK.length} rumah itu.`,
        ask: "Rumah beratap kuning mana yang nomornya belum ada di buku?",
      }
    : {
        explain: `Rumah ${number} kamu tandai, padahal atapnya biru, jadi sudah punya air. Rumah itu tidak perlu masuk daftar.`,
        ask: "Rumah beratap warna apa yang perlu kamu cocokkan dengan buku?",
      };
}

/* ---------- Screen 5: choose a method for new requests ---------- */

export const ADVICE_STORY =
  "Kamu sudah mencoba tiga cara mengumpulkan data. Sekarang ^pegawai dari kantor lain datang meminta saranmu.";

export interface DataRequest extends Asked<Method> {
  readonly from: string;
  readonly look: "analyst" | "announcer" | "clerk" | "driver" | "treasurer";
  readonly text: string;
  /** What the same person says after each method. */
  readonly replies: Readonly<Record<Method, string>>;
  /** What the request is about, in a few words. */
  readonly about: string;
  /** The words of the request that decide. */
  readonly sign: string;
  /** For `survei`: what no office has written down. */
  readonly unwritten?: string;
}

/** BPS asks for all three methods, so that who asks gives nothing away. */
export const REQUESTS: readonly DataRequest[] = [
  {
    id: "v1",
    answer: "survei",
    from: "Dinas Perhubungan",
    look: "driver",
    text: "Apakah penumpang angkutan umum puas? Penumpangnya ribuan, dan laporannya ditunggu minggu depan.",
    replies: {
      sensus: "Sudah seminggu kami bertanya, dan masih ada ribuan penumpang yang belum ditanya.",
      survei: "Kami bertanya ke sebagian penumpang di tiap jalur. Laporannya selesai tepat waktu.",
      kompromin: "Catatan kami hanya berisi jumlah penumpang. Puas atau tidaknya tidak tertulis.",
    },
    about: "kepuasan penumpang",
    sign: "penumpangnya ribuan, dan laporannya ditunggu minggu depan",
    unwritten: "puas atau tidaknya penumpang",
  },
  {
    id: "k1",
    answer: "kompromin",
    from: "BPS",
    look: "analyst",
    text: "Berapa penumpang yang naik dari terminal tahun lalu? Petugas terminal menulis jumlahnya setiap hari.",
    replies: {
      sensus: "Petugas kami masih mencari penumpangnya satu per satu. Padahal jumlahnya sudah tertulis di terminal.",
      survei: "Yang kami dapat hanya perkiraan. Padahal jumlah pastinya tertulis di terminal.",
      kompromin: "Catatan dari terminal tinggal dijumlahkan. Hari ini juga selesai.",
    },
    about: "penumpang terminal",
    sign: "petugas terminal sudah menulisnya setiap hari",
  },
  {
    id: "s1",
    answer: "sensus",
    from: "BPS",
    look: "analyst",
    text: "Kami harus mendata semua warung, tanpa ada yang terlewat. Banyak warung belum pernah tercatat di kantor mana pun.",
    replies: {
      sensus: "Semua warung sudah didatangi, juga yang belum pernah tercatat.",
      survei: "Kami baru mendatangi sebagian warung. Yang lain tidak masuk daftar.",
      kompromin: "Kami membaca catatan dari semua kantor. Banyak warung tidak ada di sana.",
    },
    about: "warung",
    sign: "tidak boleh ada yang terlewat, dan banyak warung belum pernah tercatat",
  },
  {
    id: "v2",
    answer: "survei",
    from: "BPS",
    look: "analyst",
    text: "Kira-kira berapa harga beras yang dibayar pembeli bulan ini? Penjualnya ribuan, dan harganya berubah setiap bulan.",
    replies: {
      sensus: "Bulan ini sudah habis, dan ribuan penjual belum sempat kami datangi.",
      survei: "Kami bertanya ke sebagian penjual di tiap pasar. Perkiraan harganya sudah ada.",
      kompromin: "Semua catatan sudah kami buka. Harga yang dibayar pembeli tidak tertulis di mana pun.",
    },
    about: "harga beras",
    sign: "penjualnya ribuan, dan harganya berubah setiap bulan",
    unwritten: "harga yang dibayar pembeli",
  },
  {
    id: "k2",
    answer: "kompromin",
    from: "Dinas Pendidikan",
    look: "treasurer",
    text: "Berapa siswa SD di tiap kecamatan? Setiap sekolah sudah mengirim data siswanya ke kantor kami.",
    replies: {
      sensus: "Petugas kami masih mendatangi siswa satu per satu. Padahal datanya sudah ada di kantor.",
      survei: "Yang kami dapat hanya perkiraan. Padahal jumlah pastinya sudah ada di kantor.",
      kompromin: "Data dari semua sekolah tinggal dijumlahkan. Hari ini juga selesai.",
    },
    about: "siswa SD",
    sign: "setiap sekolah sudah mengirim data siswanya",
  },
  {
    id: "s2",
    answer: "sensus",
    from: "BPS",
    look: "analyst",
    text: "Kami butuh jumlah pasti penduduk di setiap jorong. Warga yang belum punya KTP juga harus terhitung.",
    replies: {
      sensus: "Semua rumah sudah didatangi. Warga yang belum punya KTP juga terhitung.",
      survei: "Kami baru bertanya ke sebagian rumah. Jumlah pastinya belum ada.",
      kompromin: "Kami membaca catatan KTP. Warga yang belum punya KTP tidak ada di sana.",
    },
    about: "penduduk di setiap jorong",
    sign: "jumlahnya harus pasti, termasuk warga yang belum punya KTP",
  },
  {
    id: "v3",
    answer: "survei",
    from: "Dinas Kesehatan",
    look: "clerk",
    text: "Kira-kira berapa persen keluarga yang mencuci tangan pakai sabun? Tidak ada kantor yang mencatatnya.",
    replies: {
      sensus: "Petugas kami masih mendatangi ribuan keluarga. Padahal kami hanya butuh perkiraan.",
      survei: "Kami bertanya ke sebagian keluarga di tiap nagari. Perkiraannya sudah ada.",
      kompromin: "Semua catatan sudah kami buka. Soal mencuci tangan tidak tertulis di mana pun.",
    },
    about: "kebiasaan mencuci tangan",
    sign: "yang ditanya hanya kira-kira berapa persen",
    unwritten: "kebiasaan mencuci tangan",
  },
  {
    id: "k3",
    answer: "kompromin",
    from: "Dinas Sosial",
    look: "announcer",
    text: "Berapa keluarga yang sudah mengambil beras bantuan? Setiap yang mengambil menandatangani daftar.",
    replies: {
      sensus: "Petugas kami masih bertanya dari rumah ke rumah. Padahal daftarnya sudah ada.",
      survei: "Yang kami dapat hanya perkiraan. Padahal jumlah pastinya ada di daftar.",
      kompromin: "Tanda tangan di daftar tinggal dihitung. Hari ini juga selesai.",
    },
    about: "beras bantuan",
    sign: "setiap yang mengambil sudah menandatangani daftar",
  },
  {
    id: "s3",
    answer: "sensus",
    from: "BPS",
    look: "analyst",
    text: "Kami harus mendata setiap usaha tani, sampai ke nagari yang paling jauh. Banyak petani belum pernah tercatat di kantor.",
    replies: {
      sensus: "Petugas kami sudah sampai ke nagari yang paling jauh. Semua usaha tani tercatat.",
      survei: "Kami baru bertanya ke sebagian petani. Usaha tani yang lain tidak masuk daftar.",
      kompromin: "Kami membaca catatan dari semua kantor. Banyak petani tidak ada di sana.",
    },
    about: "usaha tani",
    sign: "setiap usaha tani harus terdata, dan banyak petani belum pernah tercatat",
  },
];

/** What happened, above what the person says; by what the request needs and what was chosen. */
export const ADVICE_TITLES: Readonly<Record<Method, Readonly<Record<Method, string>>>> = {
  sensus: {
    sensus: "Semuanya terdata!",
    survei: "Masih banyak yang belum terdata.",
    kompromin: "Masih banyak yang belum terdata.",
  },
  survei: {
    sensus: "Pekerjaannya belum selesai.",
    survei: "Perkiraannya sudah ada!",
    kompromin: "Jawabannya tidak ada di catatan.",
  },
  kompromin: {
    sensus: "Pekerjaannya belum selesai.",
    survei: "Jumlah pastinya belum ada.",
    kompromin: "Jumlahnya sudah ada!",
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

/** Every method has to be chosen rightly once. */
export const FIRST_IN_QUEUE: Queue<Method, DataRequest> = queueOf(REQUESTS, ["survei", "kompromin", "sensus"]);
