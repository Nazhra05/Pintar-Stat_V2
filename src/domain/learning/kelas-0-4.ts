import { DATAKU_SEEDS } from "./dataku-store";
import { findOwnSector } from "./dataku-choice";
import type { IlaHint } from "./hint";
import { queueOf, type Asked, type Queue } from "./one-at-a-time";

/**
 * Statistik Dasar, Sektoral, Khusus. The learner sends three officers out for two figures, writes both
 * for the regent, prepares chairs from two sources that were made for different needs, then finds who
 * makes each figure of a regency profile. Two weeks at the labour office and the way back to the own
 * office (D-67). The three names appear after the doing.
 * Kinds and makers: `modul-05` section 2.2, tables 1 to 4 (UU 16/1997). All figures are invented.
 */

export const LESSON_04_TOTAL_STEPS = 4;

function inWords(items: readonly (string | number)[]): string {
  if (items.length < 2) return items.join("");
  return `${items.slice(0, -1).join(", ")}${items.length > 2 ? "," : ""} dan ${items.at(-1)}`;
}

/* ---------- Screen 1: three officers, two figures ---------- */

export function weekStory(round: number): readonly string[] {
  return round === 0
    ? [
        "Minggu ini kamu membantu Dinas Tenaga Kerja. Kamu punya ^tiga petugas dan satu ^buku dari BPS.",
        "^Bupati butuh dua angka. Berapa dari 100 ^warga yang bekerja atau mencari kerja, dan berapa ^pencari kerja yang mendaftar di loket?",
      ]
    : ["Minggu baru mulai, dan ^bupati butuh kedua angka itu lagi. Pencari kerja akan datang ke ketiga loketmu."];
}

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
  /** The same, as the officers find it at the houses */
  readonly ownRate: number;
}

const WEEKS: readonly WeekCase[] = [
  { seekers: { sangir: 14, "sungai-pagu": 9, "pauh-duo": 7 }, bpsRate: 70, ownRate: 64 },
  { seekers: { sangir: 12, "sungai-pagu": 8, "pauh-duo": 6 }, bpsRate: 68, ownRate: 74 },
  { seekers: { sangir: 11, "sungai-pagu": 13, "pauh-duo": 5 }, bpsRate: 72, ownRate: 66 },
  { seekers: { sangir: 16, "sungai-pagu": 7, "pauh-duo": 9 }, bpsRate: 75, ownRate: 80 },
];

export function weekCase(round: number): WeekCase {
  return WEEKS[round % WEEKS.length];
}

export function placeOfficer(placement: Placement, officer: number, place: Place | null): Placement {
  return placement.map((current, i) => (i === officer ? place : current));
}

/** What the closed counters cost, and the figure of those who went round; null when nobody did. */
export function weekResult(week: WeekCase, placement: Placement) {
  const closed = COUNTERS.filter((counter) => !placement.includes(counter));
  return {
    closed,
    sentHome: closed.reduce((total, counter) => total + week.seekers[counter], 0),
    ownRate: placement.includes("houses") ? week.ownRate : null,
  };
}

/** What went wrong, in the words of the one who was hurt by it. */
export interface Complaint<By extends string> {
  readonly title: string;
  readonly text: string;
  readonly by: By;
}

/** One after the other: the regent with two figures, then somebody who found a closed counter. Empty when every counter was open. */
export function weekComplaints(week: WeekCase, placement: Placement): readonly Complaint<"bupati" | "seeker">[] {
  const { closed, sentHome, ownRate } = weekResult(week, placement);
  if (closed.length === 0) return [];
  const seeker = {
    title: `${sentHome} pencari kerja tidak tercatat.`,
    text: `Saya datang ke loket ${COUNTER_NAMES[closed[closed.length - 1]]}, tetapi tidak ada petugas. Saya pulang tanpa mendaftar.`,
    by: "seeker",
  } as const;
  if (ownRate === null) return [seeker];
  const regent = {
    title: "Bupati memegang dua angka.",
    text: `Petugasmu mendapat ${ownRate} dari 100 warga, buku BPS menulis ${week.bpsRate}. Angka mana yang harus saya pakai?`,
    by: "bupati",
  } as const;
  return [regent, seeker];
}

/** Every week the officers belong in the same places, so the hint stops before it says where. */
export function weekHint(week: WeekCase, placement: Placement): IlaHint {
  const { closed } = weekResult(week, placement);
  const officersAt = (place: Place) => inWords(OFFICERS.filter((_, i) => placement[i] === place));
  const shut = inWords(closed.map((counter) => COUNTER_NAMES[counter]));
  if (placement.includes("houses")) {
    return {
      explain: `Kamu mengirim ${officersAt("houses")} keliling rumah untuk angka tentang 100 warga usia kerja. Angka itu sudah tertulis di Buku BPS sebelum minggunya mulai. Selama keliling, ${closed.length === COUNTERS.length ? "ketiga loketmu" : `loket ${shut}`} tutup.`,
      ask: "Minggu depan, angka mana yang hanya ada kalau petugasmu mencatatnya?",
    };
  }
  const crowded = COUNTERS.find((counter) => placement.filter((place) => place === counter).length > 1)!;
  return {
    explain: `${officersAt(crowded)} sama-sama menjaga loket ${COUNTER_NAMES[crowded]}, sedangkan loket ${shut} kosong. Pencari kerja yang datang ke loket kosong tidak pindah ke ${COUNTER_NAMES[crowded]}, mereka pulang.`,
    ask: "Minggu depan, loket mana yang boleh ditinggal kosong?",
  };
}

/* ---------- Screen 2: both figures on paper ---------- */

export const REPORT_STORY = "Hari Jumat, bupati menunggu kedua angka itu. ^Catatan loket dan ^buku BPS ada di mejamu.";

export interface Report {
  readonly rate: string;
  readonly registered: string;
}

export const EMPTY_REPORT: Report = { rate: "", registered: "" };

/** Said by the regent about the first row that is wrong; null when both figures are right. */
export function reportProblem(week: WeekCase, report: Report): string | null {
  if (Number(report.rate) !== week.bpsRate) return `Dari mana angka ${report.rate} ini? Di buku BPS tertulis angka lain.`;
  const counted = COUNTERS.map((counter) => week.seekers[counter]);
  return Number(report.registered) === counted.reduce((a, b) => a + b, 0)
    ? null
    : `Ketiga loket mencatat ${inWords(counted)} orang. Kenapa di kertas ini tertulis ${report.registered}?`;
}

/** The same paper is filled in again, so no figure is told; the first row comes first. */
export function reportHint(week: WeekCase, report: Report): IlaHint {
  const rate = Number(report.rate);
  const registered = Number(report.registered);
  const counted = COUNTERS.map((counter) => ({ name: COUNTER_NAMES[counter], seekers: week.seekers[counter] }));
  const total = counted.reduce((sum, { seekers }) => sum + seekers, 0);
  if (rate === total && registered === week.bpsRate) {
    return {
      explain: `Kamu menulis ${rate} di baris pertama dan ${registered} di baris kedua. Baris pertama bertanya tentang 100 warga usia kerja. Baris kedua hanya tentang orang yang datang ke loketmu.`,
      ask: "Angka mana yang datang dari loketmu?",
    };
  }
  if (rate !== week.bpsRate) {
    return {
      explain: `Kamu menulis ${rate} untuk baris tentang 100 warga usia kerja. Petugasmu minggu ini hanya mencatat orang yang datang ke loket, jadi jawabannya tidak ada pada mereka.`,
      ask: "Di halaman Buku BPS, angka mana yang bercerita tentang 100 warga itu?",
    };
  }
  if (registered === week.bpsRate) {
    return {
      explain: `Kamu menulis ${registered} untuk baris tentang pendaftar. Itu angka dari Buku BPS, tentang 100 warga usia kerja. Pendaftar hanya tercatat di loketmu.`,
      ask: "Berapa orang yang mendaftar di ketiga loket, kalau dijumlahkan?",
    };
  }
  // The counter that was left out, when that explains the figure
  const left = counted.find(({ seekers }) => total - seekers === registered) ?? counted[counted.length - 1];
  return {
    explain: `Kamu menulis ${registered} untuk pendaftar. Loket ${inWords(counted.filter((one) => one !== left).map(({ name }) => name))} bersama-sama mencatat ${total - left.seekers} orang.`,
    ask: `Berapa jadinya kalau pendaftar di ${left.name} ikut dijumlahkan?`,
  };
}

/* ---------- Screen 3: chairs, for one room after the other ---------- */

export type Guests = "youth" | "graduates";
export const GUEST_WORDS: Readonly<Record<Guests, string>> = { youth: "pemuda", graduates: "lulusan" };

export interface RoomsCase {
  /** Invited through the counter; those who registered come */
  readonly youth: number;
  readonly registered: number;
  /** Invited through the campus; those without work come */
  readonly graduates: number;
  readonly employedOfTen: number;
}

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

export function roomStory(rooms: RoomsCase, guests: Guests, round: number): readonly string[] {
  const event = round > 0 ? "Ada acara lain" : guests === "youth" ? "Acara pertama" : "Acara kedua";
  const come =
    guests === "youth"
      ? `^${rooms.youth} pemuda Pauh Duo. Yang datang hanya mereka yang mencari kerja`
      : `^${rooms.graduates} lulusan kampus. Yang datang hanya mereka yang belum bekerja`;
  const invited = `${event} untuk ${come}, dan setiap orang butuh kursi.`;
  return round === 0 && guests === "youth"
    ? ["Minggu berikutnya ada dua acara lowongan kerja. Di mejamu ada ^catatan loket dan ^lembar dari kampus.", invited]
    : [invited];
}

export function comingTo(rooms: RoomsCase, guests: Guests): number {
  return guests === "youth" ? rooms.registered : (rooms.graduates * (10 - rooms.employedOfTen)) / 10;
}

/** The share of ten from the campus sheet that gives these chairs for the youth, if one does. */
function campusShare({ youth, employedOfTen }: RoomsCase, chairs: number): number | undefined {
  return [10 - employedOfTen, employedOfTen].find((share) => (youth * share) / 10 === chairs);
}

/** What a wrong number of chairs for the graduates was taken from. */
function wrongSource({ youth, registered, graduates, employedOfTen }: RoomsCase, chairs: number) {
  if (chairs === registered || chairs === (graduates * registered) / youth) return "counter";
  if (chairs === (graduates * employedOfTen) / 10) return "employed";
  return chairs === 10 - employedOfTen ? "ten" : null;
}

/** Said by somebody without a chair, or by the one who carried too many; null when it fits exactly. */
export function chairsProblem(rooms: RoomsCase, guests: Guests, chairs: number): Complaint<"guest" | "porter"> | null {
  const came = comingTo(rooms, guests);
  const who = GUEST_WORDS[guests];
  if (chairs === came) return null;
  if (chairs > came) {
    return {
      title: `${chairs - came} kursi kosong.`,
      text: `Saya mengangkat ${chairs} kursi ke sini. Yang datang hanya ${came} ${who}.`,
      by: "porter",
    };
  }
  return {
    title: `${came - chairs} ${who} tidak mendapat kursi.`,
    text:
      guests === "youth"
        ? "Nama saya ada di catatan loketmu, tetapi kursinya habis."
        : "Saya lulusan yang belum bekerja, tetapi kursinya habis.",
    by: "guest",
  };
}

/** The next try brings other figures. */
export function chairsHint(rooms: RoomsCase, guests: Guests, chairs: number): IlaHint {
  const { youth, registered, graduates, employedOfTen } = rooms;
  if (guests === "youth") {
    const share = campusShare(rooms, chairs);
    return {
      explain: share
        ? `Kamu menghitung ${share} dari 10, jadi ${chairs} kursi untuk ${youth} pemuda. Bagian itu tentang lulusan kampus. Pemuda yang mencari kerja ada di catatan loketmu: ${registered} orang, jadi ${registered} kursi.`
        : `Kamu menyiapkan ${chairs} kursi. Dari ${youth} pemuda yang diundang, hanya yang mencari kerja yang datang. Mereka sudah tercatat di loketmu: ${registered} orang, jadi ${registered} kursi.`,
      ask: "Di acara berikutnya, siapa yang datang, dan catatan mana yang menghitung mereka?",
    };
  }
  const came = comingTo(rooms, guests);
  const jobless = 10 - employedOfTen;
  const worked = `${jobless} dari setiap 10 lulusan belum bekerja. Dari ${graduates} lulusan, itu ${came} orang.`;
  const source = wrongSource(rooms, chairs);
  let explain = `Kamu menyiapkan ${chairs} kursi. Lembar kampus menulis ${employedOfTen} dari 10 sudah bekerja, jadi ${worked}`;
  if (source === "counter") {
    explain = `Untuk ${chairs} kursi itu kamu memakai catatan loket, tentang pemuda Pauh Duo. Tamunya lulusan kampus, dan lembar kampus bercerita tentang mereka: ${worked}`;
  } else if (source === "employed") {
    explain = `Kursinya ada ${chairs}, cukup untuk lulusan yang sudah bekerja. Yang datang justru sisanya: ${worked}`;
  } else if (source === "ten") {
    const tens = graduates / 10;
    explain = `Angka ${jobless} memang dari lembar kampus, tetapi itu untuk setiap 10 lulusan. Yang diundang ${graduates}, ${tens} kali lebih banyak. Jadi ${tens} × ${jobless} = ${came} kursi.`;
  }
  return { explain, ask: "Di acara berikutnya, berapa dari setiap 10 lulusan yang belum bekerja?" };
}

/* ---------- Screen 4: who makes which figure ---------- */

export function profileStory(office: string, imagined: boolean): readonly string[] {
  return [
    imagined ? `Sekarang bayangkan kamu bekerja di ^${office}.` : `Pekerjaanmu di sana selesai. Kamu kembali ke kantormu sendiri, ^${office}.`,
    "^Bupati sedang menyusun profil kabupaten. Beberapa ^angkanya masih kosong, dan kamu mencari siapa yang membuatnya.",
  ];
}

export type Maker = "own" | "bps" | "other";
export const MAKERS: readonly Maker[] = ["own", "bps", "other"];
export const KIND_NAMES: Readonly<Record<Maker, string>> = {
  own: "statistik sektoral",
  bps: "statistik dasar",
  other: "statistik khusus",
};

export interface Figure extends Asked<Maker> {
  readonly text: string;
  /** For `other`: who made it, inside a sentence */
  readonly madeBy?: string;
  /** For `other`: how it comes about there */
  readonly origin?: string;
}

const OWN_COMPLAINTS: Figure = { id: "o1", answer: "own", text: "Jumlah pengaduan warga yang masuk ke kantormu" };

/** Every office has these. */
const OWN_FIGURES: readonly Figure[] = [
  { id: "o2", answer: "own", text: "Jumlah surat permohonan yang selesai ditangani kantormu" },
  { id: "o3", answer: "own", text: "Jumlah peserta kegiatan yang diadakan kantormu" },
  { id: "o4", answer: "own", text: "Berapa hari kantormu menjawab surat warga" },
  { id: "o5", answer: "own", text: "Jumlah tamu yang dilayani kantormu setiap bulan" },
  { id: "o6", answer: "own", text: "Jumlah kegiatan kantormu yang selesai tahun ini" },
];

/** The indicators of table 2, two of them also for a part of the whole. */
const BPS_FIGURES: readonly Figure[] = [
  { id: "b1", answer: "bps", text: "Dari 100 warga usia kerja, berapa yang bekerja atau mencari kerja" },
  { id: "b2", answer: "bps", text: "Dari 100 perempuan usia kerja, berapa yang bekerja atau mencari kerja" },
  { id: "b3", answer: "bps", text: "Indeks Pembangunan Manusia, gabungan umur, pendidikan, dan belanja warga" },
  { id: "b4", answer: "bps", text: "Indeks Kedalaman Kemiskinan kabupaten" },
  { id: "b5", answer: "bps", text: "Indeks Harga Konsumen Sumatera Barat" },
  { id: "b6", answer: "bps", text: "Indeks Harga Konsumen Sumatera Barat untuk makanan dan minuman" },
];

/** Of the kind in table 4: a campus about its own students, a survey organisation with a quick count. */
const OTHER_FIGURES: readonly Figure[] = [
  {
    id: "k1",
    answer: "other",
    text: "Jumlah mahasiswa asal Solok Selatan di sebuah universitas",
    madeBy: "universitas itu",
    origin: "Mahasiswa mendaftar di universitas itu, jadi di sana mereka tercatat.",
  },
  {
    id: "k2",
    answer: "other",
    text: "Perkiraan suara pemilihan bupati dari hitung cepat",
    madeBy: "lembaga survei",
    origin: "Hitung cepat dikerjakan lembaga survei, jadi angkanya ada pada mereka.",
  },
  {
    id: "k3",
    answer: "other",
    text: "Jumlah mahasiswa baru asal Solok Selatan di sebuah politeknik",
    madeBy: "politeknik itu",
    origin: "Mahasiswa baru mendaftar di politeknik itu, jadi di sana mereka tercatat.",
  },
  {
    id: "k4",
    answer: "other",
    text: "Berapa bulan lulusan sebuah universitas menunggu pekerjaan pertama",
    madeBy: "universitas itu",
    origin: "Universitas itu bertanya kepada lulusannya sendiri, jadi angkanya ada di sana.",
  },
  {
    id: "k5",
    answer: "other",
    text: "Perkiraan suara pemilihan presiden dari hitung cepat",
    madeBy: "lembaga survei",
    origin: "Hitung cepat dikerjakan lembaga survei, jadi angkanya ada pada mereka.",
  },
  {
    id: "k6",
    answer: "other",
    text: "Jumlah lulusan sebuah politeknik yang berasal dari Solok Selatan",
    madeBy: "politeknik itu",
    origin: "Politeknik itu meluluskan mereka, jadi di sana mereka tercatat.",
  },
];

/** The figures for an agent of this OPD, the best known of each maker first. */
export function figuresFor(opdName: string): readonly Figure[] {
  const sector = findOwnSector(opdName);
  const own: readonly Figure[] = sector
    ? [{ id: "o0", answer: "own", text: DATAKU_SEEDS[sector].name }, OWN_COMPLAINTS, ...OWN_FIGURES]
    : [OWN_COMPLAINTS, ...OWN_FIGURES];
  return [...own, ...BPS_FIGURES, ...OTHER_FIGURES];
}

/** Two figures of the own office, and never twice the same maker after each other. */
export function firstFigure(pool: readonly Figure[]): Queue<Maker, Figure> {
  return queueOf(pool, ["bps", "own", "other", "own"]);
}

/** What the figure belongs to, once its maker has been found. */
export function kindOf({ answer, madeBy }: Figure): string {
  const [kind, name] = KIND_NAMES[answer].split(" ");
  const origin = {
    own: "Angka ini berasal dari pekerjaan kantormu",
    bps: "Angka ini dibuat BPS untuk dipakai semua pihak",
    other: `Angka ini dibuat ${madeBy} untuk kebutuhannya sendiri`,
  }[answer];
  return `${origin}. Yang seperti ini disebut ^*${kind}* *${name}.*`;
}

/** Said by whoever was asked for a figure they do not make, or by the regent when it was made twice. */
export function wrongMakerReply({ answer, madeBy }: Figure, pick: Maker): Complaint<Maker | "bupati"> {
  if (answer === "bps" && pick === "own") {
    return {
      title: "Bupati memegang dua angka.",
      text: "Kantormu menghitung sendiri, padahal BPS sudah menulis angka lain. Mana yang harus saya pakai?",
      by: "bupati",
    };
  }
  if (pick === "own") {
    return {
      title: "Angkanya tidak ada di kantormu.",
      text: `Saya sudah mencari di semua lemari. Catatannya ada pada ${madeBy}.`,
      by: "own",
    };
  }
  const title = "Suratmu kembali tanpa angka.";
  if (answer === "own") {
    return {
      title,
      text: `${pick === "bps" ? "Kami tidak mencatat pekerjaan kantormu." : "Kami hanya mencatat urusan kami sendiri."} Catatannya ada di kantormu.`,
      by: pick,
    };
  }
  return {
    title,
    text: pick === "bps" ? `Kami tidak memegang catatan itu. Yang punya ${madeBy}.` : "Kami tidak membuat angka tentang seluruh wilayah.",
    by: pick,
  };
}

const HANDED_TO: Readonly<Record<Maker, string>> = {
  own: "cari di kantormu",
  bps: "minta ke BPS",
  other: "minta ke kampus atau organisasi",
};

/** About one missed figure, worked out to its end: the next try brings other figures. */
export function makerHint({ answer, text, origin }: Figure, pick: Maker): IlaHint {
  let why = origin;
  if (answer === "own") {
    why = `${pick === "bps" ? "BPS tidak mencatat pekerjaan tiap kantor." : "Kampus dan organisasi mencatat urusan mereka sendiri."} Angka itu lahir dari pekerjaan kantormu sendiri.`;
  } else if (answer === "bps") {
    why = `${pick === "own" ? "Kantormu hanya mencatat pekerjaannya sendiri." : "Kampus dan organisasi menghitung untuk keperluan mereka sendiri."} Angka itu tentang seluruh wilayah dan dipakai semua pihak, jadi BPS yang membuatnya.`;
  }
  return {
    explain: `“${text}” kamu ${HANDED_TO[pick]}. ${why}`,
    ask: "Untuk angka berikutnya, siapa yang pertama kali mencatat atau menghitungnya?",
  };
}
