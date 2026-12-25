import { DATAKU_SEEDS } from "./dataku-store";
import { findOwnSector } from "./dataku-choice";
import { shuffled } from "./practice-queue";

/**
 * Statistik Dasar, Sektoral, Khusus. The learner sends three officers out for two figures, prepares
 * chairs with two sources that were made for different needs, then decides who makes each figure of
 * a regency profile. The three names appear after the doing.
 * Kinds and makers: `modul-05` section 2.2, tables 1 to 4 (UU 16/1997). All figures are invented.
 */

export const LESSON_04_TOTAL_STEPS = 3;

function inWords(items: readonly (string | number)[]): string {
  if (items.length < 2) return items.join("");
  return `${items.slice(0, -1).join(", ")}${items.length > 2 ? "," : ""} dan ${items.at(-1)}`;
}

/* ---------- Screen 1: three officers, two figures ---------- */

export type Counter = "sangir" | "sungai-pagu" | "pauh-duo";
export type Place = Counter | "houses";
export const COUNTERS: readonly Counter[] = ["sangir", "sungai-pagu", "pauh-duo"];
export const PLACES: readonly Place[] = [...COUNTERS, "houses"];
export const COUNTER_NAMES: Readonly<Record<Counter, string>> = {
  sangir: "Sangir",
  "sungai-pagu": "Sungai Pagu",
  "pauh-duo": "Pauh Duo",
};
export const OFFICERS = ["Rina", "Yusuf", "Mira"] as const;

/** Where each officer goes; null is still at the office. */
export type Placement = readonly (Place | null)[];
export const NOBODY_PLACED: Placement = OFFICERS.map(() => null);

export interface WeekCase {
  /** Job seekers who come to each counter */
  readonly seekers: Readonly<Record<Counter, number>>;
  /** Of every 100 people of working age, how many work or look for work, in the BPS book */
  readonly bpsRate: number;
  /** The same among the people one officer asks at the houses */
  readonly foundPerOfficer: number;
}

const ASKED_PER_OFFICER = 50;

const WEEKS: readonly WeekCase[] = [
  { seekers: { sangir: 14, "sungai-pagu": 9, "pauh-duo": 7 }, bpsRate: 70, foundPerOfficer: 32 },
  { seekers: { sangir: 12, "sungai-pagu": 8, "pauh-duo": 6 }, bpsRate: 68, foundPerOfficer: 37 },
  { seekers: { sangir: 11, "sungai-pagu": 13, "pauh-duo": 5 }, bpsRate: 72, foundPerOfficer: 33 },
  { seekers: { sangir: 16, "sungai-pagu": 7, "pauh-duo": 9 }, bpsRate: 75, foundPerOfficer: 40 },
];

export function weekCase(round: number): WeekCase {
  return WEEKS[round % WEEKS.length];
}

export function placeOfficer(placement: Placement, officer: number, place: Place | null): Placement {
  return placement.map((current, i) => (i === officer ? place : current));
}

export function weekResult(week: WeekCase, placement: Placement) {
  const sum = (counters: readonly Counter[]) => counters.reduce((total, c) => total + week.seekers[c], 0);
  const closed = COUNTERS.filter((counter) => !placement.includes(counter));
  const walking = placement.filter((place) => place === "houses").length;
  return {
    closed,
    recorded: sum(COUNTERS) - sum(closed),
    sentHome: sum(closed),
    asked: walking * ASKED_PER_OFFICER,
    found: walking * week.foundPerOfficer,
    /** Per 100, like the figure of BPS; null when nobody went round */
    ownRate: walking > 0 ? (week.foundPerOfficer / ASKED_PER_OFFICER) * 100 : null,
  };
}

export interface Problem {
  readonly label: string;
  readonly text: string;
}

/** Null when every counter was open, and so nobody went round the houses. */
export function weekProblem(week: WeekCase, placement: Placement): Problem | null {
  const { closed, recorded, sentHome, asked, found, ownRate } = weekResult(week, placement);
  if (closed.length === 0) return null;
  const shut =
    closed.length === COUNTERS.length
      ? "Ketiga loket tutup"
      : `Loket ${inWords(closed.map((counter) => COUNTER_NAMES[counter]))} tutup`;
  if (ownRate !== null) {
    const per100 = asked === 100 ? "" : `, jadi ${ownRate} dari 100`;
    return {
      label: `Bupati memegang dua angka, ${ownRate} dan ${week.bpsRate}.`,
      text: `Petugasmu mendapat ${found} dari ${asked} orang${per100}. Buku BPS menulis ${week.bpsRate}, dan bupati bertanya mana yang dipakai. ${shut}, ${sentHome} pencari kerja pulang tanpa tercatat.`,
    };
  }
  const crowded = COUNTERS.find((counter) => placement.filter((place) => place === counter).length > 1);
  const together = closed.length === 2 ? "tiga" : "dua";
  return {
    label: `${sentHome} pencari kerja pulang tanpa tercatat.`,
    text: `${shut}, sedangkan loket ${crowded ? COUNTER_NAMES[crowded] : ""} dijaga ${together} petugas. Yang tercatat minggu ini hanya ${recorded} orang.`,
  };
}

export interface Report {
  readonly rate: string;
  readonly registered: string;
}

export const EMPTY_REPORT: Report = { rate: "", registered: "" };

export interface ReportProblem extends Problem {
  readonly fields: readonly (keyof Report)[];
}

/** Checks the paper after a week in which every counter was open. */
export function reportProblem(week: WeekCase, report: Report): ReportProblem | null {
  const counted = COUNTERS.map((counter) => week.seekers[counter]);
  const rateWrong = Number(report.rate) !== week.bpsRate;
  const registeredWrong = Number(report.registered) !== counted.reduce((a, b) => a + b, 0);
  const counters = `Ketiga loket mencatat ${inWords(counted)} orang, di kertas tertulis ${report.registered}.`;
  if (rateWrong && registeredWrong) {
    return {
      fields: ["rate", "registered"],
      label: "Bupati mengembalikan kertasmu.",
      text: `Untuk angka pertama, buku BPS di rakmu menulis angka lain. ${counters}`,
    };
  }
  if (rateWrong) {
    return {
      fields: ["rate"],
      label: `Bupati bertanya dari mana angka ${report.rate} itu.`,
      text: "Buku BPS di rakmu menulis angka lain.",
    };
  }
  return registeredWrong
    ? { fields: ["registered"], label: "Jumlah pendaftarnya belum cocok.", text: counters }
    : null;
}

/* ---------- Screen 2: chairs for two rooms ---------- */

export interface RoomsCase {
  /** Room A: invited through the counter; those who registered come */
  readonly youth: number;
  readonly registered: number;
  /** Room B: invited through the campus; those without work come */
  readonly graduates: number;
  readonly employedOfTen: number;
}

export interface Chairs {
  readonly a: number;
  readonly b: number;
}

export const NO_CHAIRS: Chairs = { a: 0, b: 0 };
export const MAX_CHAIRS = 60;

const ROOMS: readonly RoomsCase[] = [
  { youth: 50, registered: 20, graduates: 40, employedOfTen: 8 },
  { youth: 60, registered: 24, graduates: 30, employedOfTen: 7 },
  { youth: 40, registered: 14, graduates: 50, employedOfTen: 8 },
  { youth: 50, registered: 15, graduates: 60, employedOfTen: 9 },
];

export function roomsCase(round: number): RoomsCase {
  return ROOMS[round % ROOMS.length];
}

export function visitorsOf(rooms: RoomsCase): Chairs {
  return { a: rooms.registered, b: (rooms.graduates * (10 - rooms.employedOfTen)) / 10 };
}

function reasonA({ youth, employedOfTen }: RoomsCase, chairs: number): string {
  const fromCampus = [10 - employedOfTen, employedOfTen].map((share) => (youth * share) / 10);
  return fromCampus.includes(chairs)
    ? "Kursi ruang A cocok dengan lembar kampus. Kampus membuatnya untuk lulusannya, bukan untuk pemuda Pauh Duo."
    : "Yang datang ke ruang A adalah pemuda yang mendaftar di loketmu.";
}

function reasonB({ youth, registered, graduates, employedOfTen }: RoomsCase, chairs: number): string {
  if (chairs === registered || chairs === (graduates * registered) / youth) {
    return "Kursi ruang B cocok dengan catatan loket. Catatan itu tentang pemuda Pauh Duo, bukan lulusan kampus.";
  }
  if (chairs === (graduates * employedOfTen) / 10) {
    return "Kursi ruang B cocok dengan jumlah lulusan yang sudah bekerja.";
  }
  if (chairs === 10 - employedOfTen) {
    return `Lembar kampus bicara tentang setiap 10 lulusan, sedangkan yang diundang ${graduates}.`;
  }
  return "Yang datang ke ruang B adalah lulusan yang belum bekerja.";
}

/** Null when everybody who comes has a chair and no chair is left over. */
export function roomsProblem(rooms: RoomsCase, chairs: Chairs): Problem | null {
  const came = visitorsOf(rooms);
  const standing = [
    { count: came.a - chairs.a, who: "pemuda" },
    { count: came.b - chairs.b, who: "lulusan" },
  ].filter(({ count }) => count > 0);
  const empty = Math.max(0, chairs.a - came.a) + Math.max(0, chairs.b - came.b);
  if (standing.length === 0 && empty === 0) return null;
  const events = standing.map(({ count, who }) => `${count} ${who} berdiri`);
  if (empty > 0) events.push(`${empty} kursi kosong`);
  const reasons = [
    chairs.a === came.a ? "" : reasonA(rooms, chairs.a),
    chairs.b === came.b ? "" : reasonB(rooms, chairs.b),
  ];
  return { label: `${events.join(", ")}.`, text: reasons.filter(Boolean).join(" ") };
}

/* ---------- Screen 3: who makes which figure ---------- */

export type Maker = "own" | "bps" | "other";
export const MAKERS: readonly Maker[] = ["own", "bps", "other"];
export const KIND_NAMES: Readonly<Record<Maker, string>> = {
  own: "Statistik sektoral",
  bps: "Statistik dasar",
  other: "Statistik khusus",
};

export interface Figure {
  readonly id: string;
  readonly maker: Maker;
  readonly text: string;
  /** For `other`: who made it, inside a sentence */
  readonly madeBy?: string;
}

const OWN_COMPLAINTS: Figure = { id: "o1", maker: "own", text: "Jumlah pengaduan warga yang masuk ke kantormu" };

/** Every office has these. */
const OWN_FIGURES: readonly Figure[] = [
  { id: "o2", maker: "own", text: "Jumlah surat permohonan yang selesai ditangani kantormu" },
  { id: "o3", maker: "own", text: "Jumlah peserta kegiatan yang diadakan kantormu" },
  { id: "o4", maker: "own", text: "Berapa hari kantormu menjawab surat warga" },
  { id: "o5", maker: "own", text: "Jumlah tamu yang dilayani kantormu setiap bulan" },
  { id: "o6", maker: "own", text: "Jumlah kegiatan kantormu yang selesai tahun ini" },
];

/** The indicators of table 2, two of them also for a part of the whole. */
const BPS_FIGURES: readonly Figure[] = [
  { id: "b1", maker: "bps", text: "Dari 100 warga usia kerja, berapa yang bekerja atau mencari kerja" },
  { id: "b2", maker: "bps", text: "Dari 100 perempuan usia kerja, berapa yang bekerja atau mencari kerja" },
  { id: "b3", maker: "bps", text: "Indeks Pembangunan Manusia, gabungan umur, pendidikan, dan belanja warga" },
  { id: "b4", maker: "bps", text: "Indeks Kedalaman Kemiskinan kabupaten" },
  { id: "b5", maker: "bps", text: "Indeks Harga Konsumen Sumatera Barat" },
  { id: "b6", maker: "bps", text: "Indeks Harga Konsumen Sumatera Barat untuk makanan dan minuman" },
];

/** Of the kind in table 4: a campus about its own students, a survey organisation with a quick count. */
const OTHER_FIGURES: readonly Figure[] = [
  { id: "k1", maker: "other", text: "Jumlah mahasiswa asal Solok Selatan di sebuah universitas", madeBy: "universitas itu" },
  { id: "k2", maker: "other", text: "Perkiraan suara pemilihan bupati dari hitung cepat", madeBy: "lembaga survei" },
  { id: "k3", maker: "other", text: "Jumlah mahasiswa baru asal Solok Selatan di sebuah politeknik", madeBy: "politeknik itu" },
  { id: "k4", maker: "other", text: "Berapa bulan lulusan sebuah universitas menunggu pekerjaan pertama", madeBy: "universitas itu" },
  { id: "k5", maker: "other", text: "Perkiraan suara pemilihan presiden dari hitung cepat", madeBy: "lembaga survei" },
  { id: "k6", maker: "other", text: "Jumlah lulusan sebuah politeknik yang berasal dari Solok Selatan", madeBy: "politeknik itu" },
];

/** The figures for an agent of this OPD. The first two are always in the first profile. */
export function figuresFor(opdName: string): readonly Figure[] {
  const sector = findOwnSector(opdName);
  const own: readonly Figure[] = sector
    ? [{ id: "o0", maker: "own", text: DATAKU_SEEDS[sector].name }, OWN_COMPLAINTS, ...OWN_FIGURES]
    : [OWN_COMPLAINTS, ...OWN_FIGURES];
  return [...own, ...BPS_FIGURES, ...OTHER_FIGURES];
}

/** Six figures: two of the agent's own office, the other four in changing numbers from BPS and others. */
export function firstFigures(pool: readonly Figure[], random: () => number): readonly Figure[] {
  const fromBps = 1 + Math.floor(random() * 3);
  const take = (maker: Maker, count: number) =>
    shuffled(pool.filter((figure) => figure.maker === maker), random).slice(0, count);
  return shuffled([...pool.slice(0, 2), ...take("bps", fromBps), ...take("other", 4 - fromBps)], random);
}

export type MakerPicks = Readonly<Record<string, Maker>>;

export function missedFigures(figures: readonly Figure[], picks: MakerPicks): readonly Figure[] {
  return figures.filter((figure) => picks[figure.id] !== figure.maker);
}

const FEWEST_FIGURES = 4;

/**
 * A new figure for every miss, and always at least four with every maker among them, so that the
 * misses do not give the answers away. Never one of `current`; those not seen before come first.
 */
export function nextFigures(
  pool: readonly Figure[],
  current: readonly Figure[],
  missed: readonly Figure[],
  usedIds: readonly string[],
  random: () => number
): readonly Figure[] {
  const makers = missed.map((figure) => figure.maker);
  makers.push(...MAKERS.filter((maker) => !makers.includes(maker)));
  while (makers.length < FEWEST_FIGURES) makers.push(shuffled(MAKERS, random)[0]);

  const isUsed = (figure: Figure) => Number(usedIds.includes(figure.id));
  const free = shuffled(pool.filter((figure) => !current.includes(figure)), random).sort(
    (a, b) => isUsed(a) - isUsed(b)
  );
  return shuffled(
    MAKERS.flatMap((maker) =>
      free.filter((figure) => figure.maker === maker).slice(0, makers.filter((m) => m === maker).length)
    ),
    random
  );
}

/** What happens to the row of the profile when this maker is asked for the figure. */
export function figureOutcome({ maker, madeBy }: Figure, pick: Maker): string {
  if (maker === "own") {
    if (pick === "own") return "Angkanya ada di catatan kantormu sendiri.";
    return pick === "bps"
      ? "Suratmu kembali, karena catatannya ada di kantormu. Barisnya kosong."
      : "Mereka tidak punya catatannya. Yang punya kantormu, jadi barisnya kosong.";
  }
  if (maker === "bps") {
    if (pick === "bps") return "BPS mengirim angkanya. Semua pihak memakai angka yang sama.";
    return pick === "own"
      ? "Kantormu menghitung sendiri, padahal BPS sudah punya. Sekarang ada dua angka berbeda."
      : "Mereka tidak membuat angka itu. Suratmu kembali, barisnya kosong.";
  }
  if (pick === "other") return `Angkanya dikirim oleh ${madeBy}, yang membuatnya untuk keperluannya sendiri.`;
  return pick === "own"
    ? `Kantormu tidak punya catatannya. Yang punya ${madeBy}, jadi barisnya kosong.`
    : `BPS tidak memegang catatan itu. Yang punya ${madeBy}, jadi barisnya kosong.`;
}
