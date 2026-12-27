/**
 * Relevansi and aktualitas. The learner takes a table from a rack and sends somebody to a place with it,
 * decides how old a table may be, chooses between complete and in time, and answers four requests of
 * which some have no table. Basis: `docs/kurikulum/modul-02-kualitas-data.md` chapter 2 (relevansi,
 * aktualitas & tepat waktu), 4.1 and 4.3. How old a table may be (screen 2) is our own reading, not a
 * definition of the module. Card: `docs/content/v3/24-relevansi-dan-aktualitas.md`.
 */

import { writeNumber } from "./calculator";
import type { IlaHint } from "./hint";

export const LESSON_74_TOTAL_STEPS = 4;

/** What happened, for the result card. Null stands for the right answer. */
export interface Outcome {
  readonly label: string;
  readonly why: string;
}

const COUNT_WORDS = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh"];

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const small = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** "A", "A dan B", "A, B, dan C". */
function listed(names: readonly string[]): string {
  if (names.length < 3) return names.join(" dan ");
  return `${names.slice(0, -1).join(", ")}, dan ${names[names.length - 1]}`;
}

/* ---------- Screen 1: five tables on a rack, one place to go to ---------- */

export type ErrandArt = "swim" | "barber" | "crackers" | "scarecrow";

export interface RackTable {
  readonly title: string;
  readonly unit: string;
  /** One figure for each of the places, in their order. */
  readonly values: readonly number[];
  /** What this table is about; for the one that answers the request, that it does. */
  readonly tells: string;
}

export interface Errand {
  readonly art: ErrandArt;
  readonly who: string;
  readonly ask: string;
  readonly places: readonly string[];
  readonly tables: readonly RackTable[];
  /** The table that answers the request, and the place it points to. */
  readonly fits: number;
  readonly needed: number;
  /** At every other place: what became of the visit, and why nobody there was waiting. */
  readonly idle: string;
  readonly there: (value: number) => string;
  readonly elsewhere: string;
  readonly done: string;
}

const ERRANDS: readonly Errand[] = [
  {
    art: "swim",
    who: "Pelatih renang",
    ask: "Ke mana kami mengajar anak yang belum bisa berenang?",
    places: ["Sangir", "Sungai Pagu", "Sangir Batang Hari", "Pauh Duo"],
    tables: [
      { title: "Jumlah anak", unit: "anak", values: [900, 620, 480, 410], tells: "Tabelmu menghitung semua anak, yang sudah jago berenang juga." },
      { title: "Kolam renang", unit: "kolam", values: [2, 4, 1, 0], tells: "Tabelmu menghitung kolamnya, bukan anak yang takut air." },
      { title: "Juara lomba renang", unit: "juara", values: [5, 0, 2, 7], tells: "Tabelmu menghitung yang paling jago berenang." },
      { title: "Anak yang belum bisa berenang", unit: "anak", values: [50, 40, 300, 30], tells: "Angka itu ada di tabelmu." },
      { title: "Jumlah sekolah", unit: "sekolah", values: [12, 14, 8, 6], tells: "Tabelmu menghitung gedung sekolah." },
    ],
    fits: 3,
    needed: 2,
    idle: "pelatihnya malah diajari gaya kupu-kupu.",
    there: (value) => `Di sana cuma ${value} anak yang belum bisa berenang.`,
    elsewhere: "Di kecamatan lain 300 anak masih takut air.",
    done: "300 anak akhirnya berani masuk kolam.",
  },
  {
    art: "barber",
    who: "Tukang cukur keliling",
    ask: "Ke mana kami pergi? Kami mencari warga yang harus berjalan jauh untuk potong rambut.",
    places: ["Sangir Jujuan", "Sangir", "Pauh Duo", "Sungai Pagu"],
    tables: [
      { title: "Jarak ke tukang cukur", unit: "km", values: [14, 1, 2, 3], tells: "Angka itu ada di tabelmu." },
      { title: "Jumlah penduduk", unit: "ribu orang", values: [11, 40, 9, 25], tells: "Tabelmu menghitung semua orang, yang rambutnya sudah rapi juga." },
      { title: "Lomba potong rambut", unit: "peserta", values: [12, 4, 30, 20], tells: "Tabelmu menghitung peserta lomba." },
      { title: "Penjual sampo", unit: "warung", values: [5, 9, 3, 7], tells: "Tabelmu menghitung warung, bukan jauhnya perjalanan warga." },
      { title: "Salon pengantin", unit: "salon", values: [2, 6, 1, 3], tells: "Tabelmu menghitung salon untuk pengantin." },
    ],
    fits: 0,
    needed: 0,
    idle: "tukang cukurnya saling mencukur.",
    there: (value) => `Tukang cukur di sana cuma berjarak ${value} km.`,
    elsewhere: "Di kecamatan lain orang berjalan 14 km dengan rambut menutupi mata.",
    done: "Rambut yang menutupi mata akhirnya dipotong.",
  },
  {
    art: "crackers",
    who: "Pembuat kerupuk",
    ask: "Di mana kami menjemur kerupuk? Kami mencari tempat yang jarang basah.",
    places: ["Sungai Pagu", "Pauh Duo", "Sangir", "Sangir Balai Janggo"],
    tables: [
      { title: "Penjual kerupuk", unit: "warung", values: [14, 6, 30, 11], tells: "Tabelmu menghitung warung kerupuk, bukan cuacanya." },
      { title: "Penjual jemuran", unit: "toko", values: [8, 12, 3, 5], tells: "Tabelmu menghitung toko jemuran, bukan cuacanya." },
      { title: "Luas lapangan", unit: "meter persegi", values: [900, 400, 1200, 700], tells: "Tabelmu mengukur lapangan, bukan cuacanya." },
      { title: "Kerupuk terjual", unit: "bungkus", values: [2000, 5200, 3100, 2600], tells: "Tabelmu menghitung kerupuk yang sudah dimakan." },
      { title: "Hari hujan", unit: "hari sebulan", values: [22, 25, 19, 4], tells: "Angka itu ada di tabelmu." },
    ],
    fits: 4,
    needed: 3,
    idle: "kerupuknya kehujanan dan jadi bubur.",
    there: (value) => `Di sana hujan turun ${value} hari sebulan.`,
    elsewhere: "Di kecamatan lain hujan cuma turun 4 hari sebulan.",
    done: "Kerupuknya kering, dan tidak ada yang jadi bubur.",
  },
  {
    art: "scarecrow",
    who: "Pembuat orang-orangan sawah",
    ask: "Di mana kami memasangnya? Cari sawah yang padinya dicuri dari atas.",
    places: ["Pauh Duo", "Sangir Jujuan", "Sungai Pagu", "Sangir"],
    tables: [
      { title: "Pencurian di sawah", unit: "kasus", values: [2, 3, 9, 5], tells: "Tabelmu menghitung pencuri yang berjalan kaki." },
      { title: "Padi dimakan burung", unit: "karung", values: [4, 90, 6, 3], tells: "Angka itu ada di tabelmu." },
      { title: "Luas sawah", unit: "hektare", values: [300, 180, 120, 260], tells: "Tabelmu mengukur sawahnya, bukan padi yang hilang." },
      { title: "Jenis burung", unit: "jenis", values: [11, 14, 21, 8], tells: "Tabelmu menghitung jenis burung, yang tidak suka padi juga." },
      { title: "Hasil panen padi", unit: "ton", values: [700, 420, 300, 650], tells: "Tabelmu menghitung padi yang selamat sampai panen." },
    ],
    fits: 1,
    needed: 1,
    idle: "orang-orangan sawahnya dipakai untuk menjemur baju.",
    there: (value) => `Di sana burung cuma makan ${value} karung padi.`,
    elsewhere: "Di kecamatan lain burung menghabiskan 90 karung.",
    done: "Burungnya kaget, dan padinya selamat.",
  },
];

export function errandOf(round: number): Errand {
  return ERRANDS[round % ERRANDS.length];
}

export function errandOutcome(errand: Errand, table: number, place: number): Outcome | null {
  const { tables, places, fits, needed, idle, there } = errand;
  const { tells } = tables[table];
  if (place === needed) {
    if (table === fits) return null;
    return {
      label: "Tempatnya pas, tapi cuma kebetulan.",
      why: `${tells} Yang ditanyakan tidak tertulis di sana. Permintaan berikutnya tidak bisa dijawab begitu.`,
    };
  }
  return { label: `Di ${places[place]} ${idle}`, why: `${there(tables[fits].values[place])} ${tells}` };
}

/** For a visit that was not right. The place that was needed has the largest or the smallest figure of the table that fits. */
export function errandHint({ who, places, tables, fits, needed }: Errand, table: number, place: number): IlaHint {
  const { title, values } = tables[fits];
  const extreme = values[needed] === Math.max(...values) ? "paling besar" : "paling kecil";
  const figure = (from: number, at: number) => `${writeNumber(tables[from].values[at])} ${tables[from].unit}`;
  if (table === fits) {
    return {
      explain: `Tabel “${title}” sudah menjawab permintaannya, tetapi kamu memilih ${places[place]}, ${figure(fits, place)}. Yang dicari ${small(who)} angka ${extreme}: ${places[needed]}, ${figure(fits, needed)}.`,
      ask: "Untuk permintaan berikutnya, yang dicari angka paling besar atau paling kecil?",
    };
  }
  const taken = tables[table].title;
  return {
    explain:
      place === needed
        ? `Kamu memilih ${places[place]} dari tabel “${taken}”, ${figure(table, place)}. Angka itu tidak menjawab ${small(who)}. Jawabannya ada di tabel “${title}”: ${figure(fits, needed)}, ${extreme} dari keempatnya.`
        : `Kamu membuka “${taken}” dan memilih ${places[place]}, ${figure(table, place)}. Permintaannya dijawab tabel “${title}”. Di situ angka ${extreme} ada di ${places[needed]}, ${figure(fits, needed)}.`,
    ask: "Untuk permintaan berikutnya, tabelnya harus menghitung apa?",
  };
}

/* ---------- Screen 2: three requests, and time to record one of them ---------- */

export type Source = "old" | "new" | "today";
export const SOURCES: readonly Source[] = ["old", "new", "today"];
export const SOURCE_NAMES: Readonly<Record<Source, string>> = {
  old: "Tabel 5 tahun lalu",
  new: "Tabel tahun ini",
  today: "Catat hari ini",
};

export type ThingArt =
  | "wasps" | "pupils" | "bridge" | "distance" | "river" | "teachers"
  | "tofu" | "hill" | "circus" | "drums" | "bananas" | "building";

export interface Thing {
  readonly art: ThingArt;
  readonly name: string;
  readonly ask: string;
  /** Which sources really serve the one who asks. */
  readonly good: readonly Source[];
  readonly happens: Readonly<Record<Source, string>>;
}

/** Another place every day: no table can know it. */
const daily = (art: ThingArt, name: string, ask: string, table: string, today: string): Thing =>
  ({ art, name, ask, good: ["today"], happens: { old: table, new: table, today } });

/** Another figure every year. */
const yearly = (art: ThingArt, name: string, ask: string, count: number, old: string, served: string): Thing => ({
  art, name, ask, good: ["new"],
  happens: { old, new: served, today: `Seharian kamu menghitung. Hasilnya ${count}, sama dengan tabel tahun ini.` },
});

/** The same for as long as anybody remembers: both tables are right. */
const lasting = (art: ThingArt, name: string, ask: string, served: string, today: string): Thing =>
  ({ art, name, ask, good: ["old", "new"], happens: { old: served, new: served, today } });

const THING_CASES: readonly (readonly Thing[])[] = [
  [
    daily("wasps", "Letak sarang tawon", "Petugas mau menurunkannya dari pohon.",
      "Sarang di tabel itu sudah kosong. Yang baru tepat di atas kepala petugasnya.",
      "Petugasnya tahu pohon yang mana, dan sarangnya turun dengan tenang."),
    yearly("pupils", "Jumlah murid SD", "Percetakan mau mencetak rapor.", 342,
      "Di tabel itu ada 310 murid. 32 murid lainnya menerima rapor dari bungkus nasi.", "Semua murid pulang membawa rapor."),
    lasting("bridge", "Panjang jembatan", "Tukang cat mau membeli cat.",
      "Catnya pas. Jembatannya tidak bertambah panjang.", "Seharian kamu mengukur jembatan. Panjangnya tetap sama."),
  ],
  [
    lasting("distance", "Jarak antara dua nagari", "Sopir truk mau mengisi bensin.",
      "Bensinnya pas sampai tujuan. Jaraknya tidak berubah.", "Seharian kamu mengukur jalan. Jaraknya tetap sama."),
    daily("river", "Tinggi air sungai", "Rombongan pengantin mau menyeberang.",
      "Di tabel airnya semata kaki. Ternyata sedada, dan kue pengantinnya hanyut.",
      "Airnya sedada. Rombongannya lewat jembatan, dan kuenya selamat."),
    yearly("teachers", "Jumlah guru SD", "Kantin mau memasak makan siang.", 26,
      "Di tabel itu ada 18 guru. 8 guru lainnya cuma kebagian kerupuk.", "Semua guru makan siang sampai kenyang."),
  ],
  [
    yearly("tofu", "Jumlah warung gorengan", "Pembuat tahu mau mengantar tahu.", 22,
      "Di tabel itu ada 14 warung. 8 warung lainnya menjual tahu isi tanpa tahu.", "Semua warung kebagian tahu."),
    lasting("hill", "Tinggi bukit", "Tukang kayu mau membuat tangga sampai puncak.",
      "Tangganya pas sampai puncak. Bukitnya masih setinggi dulu.", "Seharian kamu mengukur bukit. Tingginya tetap sama."),
    daily("circus", "Letak tenda sirkus", "Anak-anak SD mau menonton.",
      "Lapangannya kosong. Anak-anak bertepuk tangan untuk seekor ayam.", "Anak-anak duduk di baris paling depan."),
  ],
  [
    yearly("drums", "Jumlah pemain drum band", "Pembuat topi mau mulai menjahit.", 52,
      "Di tabel itu ada 40 pemain. 12 pemain lainnya tampil dengan panci di kepala.", "Semua pemain tampil bertopi."),
    daily("bananas", "Harga pisang", "Penjual pisang goreng mau ke pasar.",
      "Di pasar harganya sudah naik. Uangnya cuma cukup untuk tiga pisang.", "Uangnya pas. Pisang gorengnya habis sebelum sore."),
    lasting("building", "Tahun gedung dibangun", "Tukang ukir mau membuat papan nama.",
      "Papan namanya terpasang. Tahunnya tidak akan berganti.", "Seharian kamu membaca arsip. Tahunnya tetap sama."),
  ],
];

export function thingCaseOf(round: number): readonly Thing[] {
  return THING_CASES[round % THING_CASES.length];
}

export type Picks = readonly (Source | null)[];
export const NO_PICKS: Picks = [null, null, null];

/** Picks a source for one thing, or takes it back. The day goes to one thing only: a second one takes it over. */
export function pickSource(picks: Picks, at: number, source: Source): Picks {
  if (picks[at] === source) return picks.map((one, i) => (i === at ? null : one));
  return picks.map((one, i) => (i === at ? source : source === "today" && one === "today" ? null : one));
}

export interface ThingResult {
  readonly thing: Thing;
  readonly yours: Source;
  readonly right: boolean;
  readonly act: string;
}

export function thingResults(things: readonly Thing[], picks: readonly Source[]): readonly ThingResult[] {
  return things.map((thing, i) => ({
    thing,
    yours: picks[i],
    right: thing.good.includes(picks[i]),
    act: thing.happens[picks[i]],
  }));
}

/** What the result card says; the list above it tells what happened to each request. Null when all three were served. */
export function thingsOutcome(results: readonly ThingResult[]): Outcome | null {
  const wrong = results.filter(({ right }) => !right);
  if (wrong.length === 0) return null;
  const suffered = wrong.filter(({ yours }) => yours !== "today").length;
  const why = wrong.some(({ yours }) => yours === "today")
    ? "Harimu habis untuk sesuatu yang sudah ada di tabel."
    : results.every(({ yours }) => yours !== "today")
      ? "Hari ini tidak ada yang kamu catat."
      : "Tabel itu dibuat lima tahun lalu.";
  return { label: `${capital(COUNT_WORDS[suffered])} permintaan berakhir kacau.`, why };
}

/** When not all three were served. Every round has one thing for each speed; the hint does not say so. */
export function thingsHint(results: readonly ThingResult[]): IlaHint {
  const changesDaily = results.find(({ thing }) => thing.good.includes("today"))!;
  const lasts = results.find(({ thing }) => thing.good.includes("old"))!;
  const wasted = results.find(({ yours, right }) => yours === "today" && !right);
  const table = changesDaily.yours === "old" ? "tabel 5 tahun lalu" : "tabel tahun ini";
  let explain: string;
  if (wasted) {
    explain = `Harimu habis untuk “${wasted.thing.name}”, padahal tabel tahun ini masih cocok. “${changesDaily.thing.name}” kamu ambil dari ${table}, dan itu bisa berubah tiap hari.`;
  } else if (!changesDaily.right) {
    explain = `“${changesDaily.thing.name}” kamu ambil dari ${table}. Hal itu bisa berubah tiap hari, sedangkan tabel hanya tahu keadaan waktu dibuat.`;
  } else {
    const outdated = results.find(({ right }) => !right)!;
    explain = `“${outdated.thing.name}” kamu ambil dari tabel 5 tahun lalu, padahal berubah tiap tahun. “${lasts.thing.name}” hampir tidak pernah berubah, jadi hanya untuk itu tabel lama masih cocok.`;
  }
  return { explain, ask: "Untuk permintaan berikutnya, seberapa cepat tiap hal itu berubah?" };
}

/* ---------- Screen 3: reports come in day by day ---------- */

export const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

export type EventArt = "ice" | "sack" | "hat" | "crayon";

export interface Report {
  readonly nagari: string;
  readonly count: number;
  /** The day on which it comes in; 0 is Monday. */
  readonly day: number;
}

export interface EventCase {
  readonly art: EventArt;
  readonly event: string;
  readonly seller: string;
  readonly people: string;
  readonly goods: string;
  readonly reports: readonly Report[];
  readonly deadline: number;
  readonly eventDay: number;
  readonly without: (names: string) => string;
  readonly twice: (names: string) => string;
  readonly guessed: string;
  readonly done: string;
}

/** Reports in the order of the page: name, number of people, day. */
const reports = (...rows: readonly (readonly [string, number, number])[]): readonly Report[] =>
  rows.map(([nagari, count, day]) => ({ nagari, count, day }));

const EVENT_CASES: readonly EventCase[] = [
  {
    art: "ice",
    event: "Pawai",
    seller: "Tukang es buah",
    people: "anak",
    goods: "Es buah",
    reports: reports(
      ["Lubuk Gadang", 60, 0], ["Abai", 35, 2], ["Bidar Alam", 40, 0], ["Pasir Talang", 55, 2],
      ["Koto Baru", 45, 5], ["Sungai Kunyit", 30, 0], ["Pakan Rabaa", 50, 2]
    ),
    deadline: 2,
    eventDay: 4,
    without: (names) => `Anak-anak dari ${names} memandangi gelas kosong.`,
    twice: (names) => `Es untuk ${names} dibuat dua kali, lalu mencair di jalan.`,
    guessed: "Tukang es buah harus menebak. Esnya kebanyakan dan meleleh ke sepatu penonton.",
    done: "Semua anak dapat es buah.",
  },
  {
    art: "sack",
    event: "Lomba balap karung",
    seller: "Penjual karung",
    people: "peserta",
    goods: "Karung",
    reports: reports(
      ["Koto Baru", 12, 3], ["Lubuk Gadang", 20, 0], ["Pasir Talang", 16, 0], ["Abai", 10, 4],
      ["Pakan Rabaa", 18, 1], ["Bidar Alam", 14, 0], ["Sungai Kunyit", 9, 0]
    ),
    deadline: 1,
    eventDay: 3,
    without: (names) => `Peserta dari ${names} melompat memakai sarung.`,
    twice: (names) => `Karung untuk ${names} datang dua kali. Sekarang ayam tidur di dalamnya.`,
    guessed: "Penjual karung harus menebak. Karungnya kebanyakan, dan ia pulang tertimbun.",
    done: "Semua peserta melompat di dalam karung.",
  },
  {
    art: "hat",
    event: "Jalan santai",
    seller: "Pembuat topi",
    people: "peserta",
    goods: "Topi",
    reports: reports(
      ["Abai", 40, 1], ["Sungai Kunyit", 25, 2], ["Lubuk Gadang", 70, 1], ["Koto Baru", 30, 0],
      ["Pakan Rabaa", 55, 0], ["Pasir Talang", 45, 2], ["Bidar Alam", 35, 1]
    ),
    deadline: 3,
    eventDay: 5,
    without: (names) => `Peserta dari ${names} berjalan dengan daun pisang di kepala.`,
    twice: (names) => `Topi untuk ${names} dibuat dua kali. Sekarang ayam di sana juga bertopi.`,
    guessed: "Pembuat topi harus menebak. Topinya kebanyakan, dan ia memakai enam sekaligus.",
    done: "Semua peserta berjalan memakai topi.",
  },
  {
    art: "crayon",
    event: "Lomba mewarnai",
    seller: "Penjual krayon",
    people: "anak",
    goods: "Krayon",
    reports: reports(
      ["Pasir Talang", 25, 0], ["Bidar Alam", 30, 3], ["Koto Baru", 20, 0], ["Pakan Rabaa", 35, 0],
      ["Sungai Kunyit", 15, 1], ["Abai", 28, 0], ["Lubuk Gadang", 40, 0]
    ),
    deadline: 0,
    eventDay: 2,
    without: (names) => `Anak-anak dari ${names} mewarnai dengan saus tomat.`,
    twice: (names) => `Krayon untuk ${names} datang dua kali. Sekarang pagar sekolahnya ikut berwarna.`,
    guessed: "Penjual krayon harus menebak. Krayonnya kebanyakan, dan tasnya jebol.",
    done: "Semua anak mewarnai dengan krayon.",
  },
];

export function eventCaseOf(round: number): EventCase {
  return EVENT_CASES[round % EVENT_CASES.length];
}

/** The people in the reports that are in on that day. */
export function totalOn({ reports: all }: EventCase, day: number): number {
  return all.reduce((sum, one) => (one.day <= day ? sum + one.count : sum), 0);
}

/** After this day there is nothing left to wait for. */
export function lastDayOf({ reports: all }: EventCase): number {
  return Math.max(...all.map(({ day }) => day));
}

export interface EventResult {
  readonly late: boolean;
  /** The day on which the goods arrive, when that is too late. */
  readonly arrives: number;
  /** Not in the figure and not in the note. */
  readonly forgotten: readonly string[];
  /** In the figure and in the note as well. */
  readonly doubled: readonly string[];
  /** Reports that would still have come in time. */
  readonly missedInTime: number;
}

/** `note` holds the nagari that the learner has named as not yet included. */
export function eventResult({ reports: all, deadline, eventDay }: EventCase, day: number, note: readonly string[]): EventResult {
  return {
    late: day > deadline,
    arrives: Math.max(day, eventDay + 1),
    forgotten: all.filter((one) => one.day > day && !note.includes(one.nagari)).map(({ nagari }) => nagari),
    doubled: all.filter((one) => one.day <= day && note.includes(one.nagari)).map(({ nagari }) => nagari),
    missedInTime: all.filter((one) => one.day > day && one.day <= deadline).length,
  };
}

/** In a title seven names would be too many. */
const named = (names: readonly string[]) => (names.length > 2 ? `${COUNT_WORDS[names.length]} nagari` : listed(names));

export function eventOutcome(current: EventCase, day: number, note: readonly string[]): Outcome | null {
  const { event, goods, deadline, eventDay, without, twice, guessed } = current;
  const { late, arrives, forgotten, doubled, missedInTime } = eventResult(current, day, note);
  if (late) {
    return {
      label: `${goods} datang hari ${DAYS[arrives]}. ${event} sudah selesai hari ${DAYS[eventDay]}.`,
      why: day >= lastDayOf(current)
        ? "Angkamu lengkap, tapi tidak ada lagi yang memakainya."
        : `Kamu mengirim hari ${DAYS[day]}. Yang menunggu butuh angkanya paling lambat ${DAYS[deadline]}.`,
    };
  }
  const early = missedInTime ? `${capital(COUNT_WORDS[missedInTime])} laporan lagi masuk sebelum ${DAYS[deadline]} habis.` : "";
  if (forgotten.length > 0) {
    return {
      label: without(named(forgotten)),
      why: ["Mereka tidak ada di angkamu, dan tidak ada di catatanmu.", doubled.length ? twice(named(doubled)) : "", early].filter(Boolean).join(" "),
    };
  }
  if (doubled.length > 0) {
    return { label: twice(named(doubled)), why: ["Di angkamu mereka sudah ikut dihitung.", early].filter(Boolean).join(" ") };
  }
  return missedInTime ? { label: guessed, why: early } : null;
}

/** For a message that was late, too early, or with the wrong note. */
export function eventHint(current: EventCase, day: number, note: readonly string[]): IlaHint {
  const { reports: all, deadline, people, seller } = current;
  const { late, forgotten, doubled, missedInTime } = eventResult(current, day, note);
  const missing = listed(all.filter((one) => one.day > deadline).map(({ nagari }) => nagari));
  const inBy = (last: number) => `${all.filter((one) => one.day <= last).length} dari ${all.length} laporan`;
  const askDay = "Di acara berikutnya, hari apa batasnya, dan siapa yang belum masuk hari itu?";
  if (late) {
    return {
      explain: `Kamu menunggu sampai ${DAYS[day]}, sedangkan batasnya ${DAYS[deadline]}. Hari ${DAYS[deadline]} sudah ada ${inBy(deadline)}, ${totalOn(current, deadline)} ${people}. ${missing} belum masuk, dan itu bisa ditulis di catatan.`,
      ask: askDay,
    };
  }
  if (missedInTime > 0) {
    const waited = DAYS[Math.min(deadline, lastDayOf(current))];
    return {
      explain: `Hari ${DAYS[day]} angkamu baru memuat ${inBy(day)}, sedangkan batasnya ${DAYS[deadline]}. Kalau ditunggu sampai ${waited}, ${missing ? `yang belum masuk hanya ${missing}, dan itu bisa ditulis di catatan` : "semuanya sudah masuk, tanpa perlu catatan"}.`,
      ask: askDay,
    };
  }
  const askWho = "Di acara berikutnya, nagari mana yang belum ikut dihitung waktu kamu mengirim?";
  if (forgotten.length > 0) {
    return {
      explain: `Waktu kamu mengirim, di samping ${listed(forgotten)} masih tertulis “belum ada”, jadi angka ${totalOn(current, day)} belum memuatnya. ${seller} hanya bisa tahu itu dari catatanmu.`,
      ask: askWho,
    };
  }
  const { nagari, count } = all.find((one) => one.nagari === doubled[0])!;
  return {
    explain: `Catatanmu menyebut ${nagari} belum termasuk, padahal laporannya sudah masuk, ${count} ${people}. Angka ${totalOn(current, day)} sudah memuatnya. ${missing ? `Yang belum masuk hanya ${missing}.` : "Hari itu tidak ada lagi yang belum masuk."}`,
    ask: askWho,
  };
}

/** Why the right answer was right. */
export function eventReason(current: EventCase, note: readonly string[]): string {
  return note.length > 0
    ? `Angkanya datang tepat waktu. ${current.seller} membaca catatanmu dan menyiapkan cadangan untuk ${listed(note)}.`
    : "Semua laporan sudah masuk sebelum batasnya, jadi tidak ada yang perlu dicatat.";
}

/* ---------- Screen 4: four requests, one rack ---------- */

export type TopicArt =
  | "signal" | "restaurant" | "monkey" | "waterfall" | "tailor" | "minibus" | "snake" | "firefly"
  | "satay" | "swing" | "cave" | "bee" | "guard" | "music" | "honey";

export interface ShelfTable {
  readonly title: string;
  readonly area: string;
  readonly year: number;
}

export interface Request {
  readonly art: TopicArt;
  readonly who: string;
  readonly ask: string;
  /** What the table has to be about. Without a year the thing never changes. */
  readonly title: string;
  readonly area: string;
  readonly year?: number;
  /** The right answer, a table or "belum ada". */
  readonly served: string;
  /** A table about something else, or about another area. */
  readonly lost: string;
  /** The right table of an earlier year; only where the rack holds one. */
  readonly stale?: string;
  /** "Belum ada" although there is one. */
  readonly alone?: string;
}

export interface ShelfCase {
  readonly tables: readonly ShelfTable[];
  readonly requests: readonly Request[];
}

const YEAR = 2026;
const table = (title: string, area: string, year = YEAR): ShelfTable => ({ title, area, year });

const SHELF_CASES: readonly ShelfCase[] = [
  {
    tables: [
      table("Kampung tanpa sinyal", "Sangir"),
      table("Rumah makan", "Sungai Pagu", 2021),
      table("Letak air terjun", "Sangir Jujuan", 2019),
      table("Kampung tanpa sinyal", "Pauh Duo"),
      table("Kebun dimasuki monyet", "Sangir"),
      table("Rumah makan", "Sungai Pagu"),
    ],
    requests: [
      {
        art: "signal", who: "Pemasang antena", ask: "Kampung mana di Pauh Duo yang teleponnya bisu pada 2026?",
        title: "Kampung tanpa sinyal", area: "Pauh Duo", year: YEAR,
        served: "Antenanya berdiri di kampung yang sunyi. Sekarang semua bisa menelepon.",
        lost: "Antenanya berdiri di tempat yang tidak memintanya. Sekarang dipakai menjemur handuk.",
        alone: "Ia berjalan sendiri dari kampung ke kampung sambil mengangkat telepon tinggi-tinggi.",
      },
      {
        art: "restaurant", who: "Penulis buku wisata", ask: "Di mana orang bisa makan di Sungai Pagu pada 2026?",
        title: "Rumah makan", area: "Sungai Pagu", year: YEAR,
        served: "Pembacanya datang lapar dan pulang kenyang.",
        lost: "Pembacanya datang lapar dan tidak menemukan apa pun untuk dimakan.",
        stale: "Pembacanya datang lapar ke rumah makan yang sudah jadi bengkel.",
        alone: "Ia mencicipi semua masakan sendirian. Bajunya sudah tidak muat.",
      },
      {
        art: "monkey", who: "Pawang monyet", ask: "Kebun mana di Sungai Pagu yang dimasuki monyet pada 2026?",
        title: "Kebun dimasuki monyet", area: "Sungai Pagu", year: YEAR,
        served: "Ia bertanya langsung ke petani di Sungai Pagu, dan bertemu monyetnya sebelum siang.",
        lost: "Ia menunggu di tempat yang keliru. Pisang umpannya ia makan sendiri.",
      },
      {
        art: "waterfall", who: "Pemandu wisata", ask: "Di mana letak air terjun di Sangir Jujuan?",
        title: "Letak air terjun", area: "Sangir Jujuan",
        served: "Rombongannya sampai dan basah semua, sesuai rencana. Air terjunnya tidak pindah.",
        lost: "Rombongannya berfoto di depan talang air yang bocor.",
        alone: "Ia mencari sendiri, dengan telinga menempel di tanah.",
      },
    ],
  },
  {
    tables: [
      table("Jumlah angkot", "Pauh Duo"),
      table("Tempat ular muncul", "Sangir"),
      table("Penjahit", "Sangir"),
      table("Tempat ular muncul", "Sungai Pagu", 2021),
      table("Penjual kain", "Sangir Balai Janggo"),
      table("Angkot mogok", "Pauh Duo"),
    ],
    requests: [
      {
        art: "tailor", who: "Calon pengantin", ask: "Siapa yang bisa menjahit baju di Sangir Balai Janggo pada 2026?",
        title: "Penjahit", area: "Sangir Balai Janggo", year: YEAR,
        served: "Ia bertanya ke tetangga di sana, dan bajunya selesai sebelum pesta.",
        lost: "Di hari pesta, bajunya masih berupa gulungan kain.",
      },
      {
        art: "minibus", who: "Montir", ask: "Angkot mana di Pauh Duo yang tidak bisa jalan pada 2026?",
        title: "Angkot mogok", area: "Pauh Duo", year: YEAR,
        served: "Ia datang dengan kunci yang pas, dan angkotnya jalan lagi.",
        lost: "Ia membongkar angkot yang baik-baik saja. Sekarang angkot itu juga mogok.",
        alone: "Ia mencari sendiri naik angkot. Angkotnya mogok di jalan.",
      },
      {
        art: "snake", who: "Pawang ular", ask: "Di mana ular muncul di Sangir pada 2026?",
        title: "Tempat ular muncul", area: "Sangir", year: YEAR,
        served: "Ularnya masuk karung dan pulang ke hutan.",
        lost: "Ia meniup suling di tempat yang keliru. Yang datang cuma tetangga.",
        alone: "Ia mencari sendiri seharian. Ularnya ternyata tidur di dalam tasnya.",
      },
      {
        art: "snake", who: "Pengantar obat", ask: "Di mana ular muncul di Sungai Pagu pada 2026?",
        title: "Tempat ular muncul", area: "Sungai Pagu", year: YEAR,
        served: "Ia menelepon Puskesmas di sana, dan obatnya sampai di tempat yang tepat.",
        lost: "Obatnya sampai di tempat yang tidak membutuhkannya.",
        stale: "Obatnya sampai di rumah yang sudah lama tidak dikunjungi ular.",
      },
    ],
  },
  {
    tables: [
      table("Ayunan rusak", "Sungai Pagu"),
      table("Penjual sate", "Sangir", 2021),
      table("Tempat kunang-kunang", "Pauh Duo"),
      table("Taman bermain", "Sungai Pagu"),
      table("Tempat kunang-kunang", "Sangir Batang Hari"),
      table("Panjang gua", "Pauh Duo", 2018),
    ],
    requests: [
      {
        art: "firefly", who: "Fotografer", ask: "Di mana kunang-kunang terlihat di Sangir Batang Hari pada 2026?",
        title: "Tempat kunang-kunang", area: "Sangir Batang Hari", year: YEAR,
        served: "Fotonya penuh titik cahaya, persis seperti yang ia mau.",
        lost: "Semalaman ia memotret lampu teras orang.",
        alone: "Ia berkeliling sendiri semalaman, dan cuma menemukan lampu motor.",
      },
      {
        art: "satay", who: "Pembuat tusuk sate", ask: "Ada berapa penjual sate di Sangir pada 2026?",
        title: "Penjual sate", area: "Sangir", year: YEAR,
        served: "Ia menghitungnya sendiri sambil jalan-jalan sore, dan tusuknya pas.",
        lost: "Tusuknya kebanyakan. Sekarang jadi pagar rumahnya.",
        stale: "Tusuknya dibuat untuk penjual sate yang sudah berganti jualan bakso.",
      },
      {
        art: "swing", who: "Tukang las", ask: "Ayunan mana di Sungai Pagu yang tidak bisa dipakai pada 2026?",
        title: "Ayunan rusak", area: "Sungai Pagu", year: YEAR,
        served: "Ayunannya kuat lagi, dan antreannya langsung panjang.",
        lost: "Ia mengelas ayunan yang baik-baik saja. Anak-anak menunggu sambil menggerutu.",
        alone: "Ia mencoba semua ayunan satu per satu. Sampai sore ia belum mau turun.",
      },
      {
        art: "cave", who: "Penjual tali", ask: "Berapa panjang gua di Pauh Duo?",
        title: "Panjang gua", area: "Pauh Duo",
        served: "Talinya pas sampai ujung gua. Guanya tidak bertambah panjang.",
        lost: "Talinya habis di tengah gua, dan senternya juga.",
        alone: "Ia mengukurnya sendiri dengan langkah kaki, dalam gelap.",
      },
    ],
  },
  {
    tables: [
      table("Pos ronda", "Pauh Duo", 2020),
      table("Guru musik", "Sungai Pagu"),
      table("Penjual madu", "Sangir"),
      table("Peternak lebah", "Sangir Jujuan"),
      table("Pos ronda", "Pauh Duo"),
      table("Toko alat musik", "Sangir Balai Janggo"),
    ],
    requests: [
      {
        art: "bee", who: "Pembuat stoples", ask: "Siapa yang memelihara lebah di Sangir pada 2026?",
        title: "Peternak lebah", area: "Sangir", year: YEAR,
        served: "Ia mengikuti seekor lebah sampai ke kandangnya, dan stoplesnya laku.",
        lost: "Stoplesnya sampai di tempat yang tidak ada lebahnya. Sekarang isinya kerupuk.",
      },
      {
        art: "guard", who: "Penjual kopi", ask: "Di mana orang meronda di Pauh Duo pada 2026?",
        title: "Pos ronda", area: "Pauh Duo", year: YEAR,
        served: "Tiap pos dapat satu termos. Malam itu tidak ada yang tertidur.",
        lost: "Kopinya sampai di tempat lain. Di pos ronda semua tertidur.",
        stale: "Kopinya sampai di pos yang sudah jadi kandang ayam.",
        alone: "Ia mencari posnya sendiri malam-malam, dan dikira pencuri.",
      },
      {
        art: "music", who: "Grup musik", ask: "Siapa yang mengajar musik di Sangir Balai Janggo pada 2026?",
        title: "Guru musik", area: "Sangir Balai Janggo", year: YEAR,
        served: "Mereka bertanya ke sekolah di sana, dan pulang dengan seorang guru.",
        lost: "Mereka berlatih tanpa guru. Suaranya terdengar sampai kabupaten sebelah.",
      },
      {
        art: "honey", who: "Pembuat label", ask: "Di mana madu dijual di Sangir pada 2026?",
        title: "Penjual madu", area: "Sangir", year: YEAR,
        served: "Semua botol madu di sana punya label.",
        lost: "Labelnya menempel di botol kecap.",
        alone: "Ia mencari sendiri di pasar, dengan mencium semua botol.",
      },
    ],
  },
];

export function shelfCaseOf(round: number): ShelfCase {
  return SHELF_CASES[round % SHELF_CASES.length];
}

/** The position of a table on the rack, or "none" for "Belum ada". */
export type Answer = number | "none";
export type Answers = readonly (Answer | null)[];
export const NO_ANSWERS: Answers = [null, null, null, null];
export const NONE_NAME = "Belum ada";

export function answerFor({ tables }: ShelfCase, { title, area, year }: Request): Answer {
  const at = tables.findIndex((one) => one.title === title && one.area === area && (year === undefined || one.year === year));
  return at < 0 ? "none" : at;
}

export function writeAnswer({ tables }: ShelfCase, answer: Answer): string {
  if (answer === "none") return NONE_NAME;
  const { title, area, year } = tables[answer];
  return `${title}, ${area}, ${year}`;
}

/** What went wrong, for the drawing. Null when it was right. */
export type Mishap = "place" | "year" | "topic" | "alone";

export interface RequestResult {
  readonly request: Request;
  readonly yours: Answer;
  readonly fits: Answer;
  readonly mishap: Mishap | null;
  readonly act: string;
}

function resultOf(current: ShelfCase, request: Request, yours: Answer): RequestResult {
  const fits = answerFor(current, request);
  const base = { request, yours, fits };
  const { who, title, area, served, lost, stale = "", alone = "" } = request;
  if (yours === fits) return { ...base, mishap: null, act: served };
  if (yours === "none") return { ...base, mishap: "alone", act: `${alone} Tabelnya ada di rakmu.` };
  const sent = current.tables[yours];
  if (sent.title !== title) return { ...base, mishap: "topic", act: `${who} memakai tabel “${sent.title}”. ${lost}` };
  if (sent.area !== area) return { ...base, mishap: "place", act: `${who} berangkat ke ${sent.area}, bukan ke ${area}. ${lost}` };
  return { ...base, mishap: "year", act: `${who} memakai tabel tahun ${sent.year}. ${stale}` };
}

export function shelfResults(current: ShelfCase, answers: readonly Answer[]): readonly RequestResult[] {
  return current.requests.map((request, i) => resultOf(current, request, answers[i]));
}

/** For one of the four who did not get what there is. */
export function shelfHint({ tables }: ShelfCase, { request, yours, fits, mishap }: RequestResult): IlaHint {
  const { who, title, area, year } = request;
  const ask = "Untuk penanya berikutnya, cocokkah isi, tempat, dan tahun tabelnya dengan pertanyaannya?";
  const sent = yours === "none" ? null : tables[yours];
  const right = fits === "none" ? null : tables[fits];
  if (sent && mishap !== "topic") {
    return {
      explain: `Judul “${title}” sudah cocok, tetapi tabel yang kamu berikan ${mishap === "place" ? `untuk ${sent.area}` : `dari ${sent.year}`}. ${who} bertanya tentang ${area}${year ? ` tahun ${year}` : ""}, ${right ? "dan di rakmu ada tabel berjudul sama untuk itu" : "dan untuk itu belum ada tabel di rakmu"}.`,
      ask,
    };
  }
  const given = sent ? `Tabel “${sent.title}” yang kamu berikan berisi hal lain.` : "Kamu menjawab “Belum ada”.";
  const onRack = right
    ? `Di rak, yang dicarinya bernama “${title}”, ${area}, ${right.year}${sent || year ? "" : ", dan hal itu tidak berubah"}.`
    : `Di rak ada “${title}”, tetapi bukan untuk ${area} tahun ${year}.`;
  return { explain: `${given} ${who} bertanya dengan kata-katanya sendiri. ${onRack}`, ask };
}

/** What the result card says. Null when all four got what there is. */
export function shelfOutcome(results: readonly RequestResult[]): string | null {
  const wrong = results.filter(({ mishap }) => mishap !== null);
  if (wrong.length === 0) return null;
  if (results.every(({ yours }) => yours === "none")) return "Semua pulang dengan tangan kosong, padahal rakmu penuh.";
  const alone = wrong.filter(({ mishap }) => mishap === "alone").length;
  const misled = wrong.length - alone;
  const parts = [
    misled ? `${COUNT_WORDS[misled]} penanya berangkat dengan tabel yang bukan untuknya` : "",
    alone ? `${COUNT_WORDS[alone]} penanya mencari sendiri yang ada di rakmu` : "",
  ].filter(Boolean);
  return `${capital(parts.join(", dan "))}.`;
}
