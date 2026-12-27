import { BPS_STANDARDS, SECTOR_BPS_STANDARD, type BpsStandardName } from "./bps-standards";
import { writeNumber } from "./calculator";
import { DATAKU_SEEDS, type DatakuState, type StandarDataFields } from "./dataku-store";
import type { IlaHint } from "./hint";

/**
 * Standar Data. A word in a template already has an official meaning; the learner finds it in the catalogue
 * of BPS, lets two officers agree on the part they differ in, and writes the standard of their own data.
 * Basis: modul-01, 2.2.1 and 6.1. Card: `docs/content/v3/20-standar-data.md`. Stories and figures are invented.
 */

export const LESSON_53_TOTAL_STEPS = 4;

/** What happened, for the result card. Null stands for a case in which nothing went wrong. */
export interface Outcome {
  readonly label: string;
  readonly why: string;
}

/* ---------- Screen 1: the harvested area ---------- */

/** Harvested ripe, still green, ripe but still standing, picked young. */
export type FieldKind = "harvested" | "green" | "ripe" | "young";

export interface Field {
  readonly place: string;
  readonly hectares: number;
  readonly kind: FieldKind;
  readonly corn: "yellow" | "white";
}

export const FIELD_NOTES: Readonly<Record<FieldKind, string>> = {
  harvested: "Sudah dipanen. Jagungnya tua dan kering.",
  green: "Belum dipanen. Jagungnya masih hijau.",
  ripe: "Jagungnya sudah tua, tetapi belum dipanen.",
  young: "Sudah dipetik waktu masih muda, untuk jagung rebus.",
};

const PLACES = ["Sangir", "Pauh Duo", "Sungai Pagu", "Sangir Jujuan"] as const;

const FIELD_SETS: readonly (readonly (readonly [number, FieldKind])[])[] = [
  [[2, "harvested"], [1, "green"], [3, "harvested"], [1, "young"]],
  [[1, "young"], [1, "harvested"], [2, "ripe"], [3, "harvested"]],
  [[3, "harvested"], [1, "young"], [3, "harvested"], [2, "green"]],
  [[2, "ripe"], [2, "young"], [1, "harvested"], [2, "harvested"]],
  [[3, "harvested"], [2, "young"], [1, "green"], [1, "harvested"]],
];

export function fieldsOf(round: number): readonly Field[] {
  return FIELD_SETS[round % FIELD_SETS.length].map(([hectares, kind], i) => ({
    place: PLACES[(i + round) % PLACES.length],
    hectares,
    kind,
    corn: "yellow",
  }));
}

const areaOf = (fields: readonly Field[]) => fields.reduce((sum, { hectares }) => sum + hectares, 0);

/** The definition of BPS: "telah diambil hasilnya setelah tanaman tersebut cukup umur". */
export function harvestedArea(fields: readonly Field[]): number {
  return areaOf(fields.filter(({ kind }) => kind === "harvested"));
}

/** One sheller for every hectare on the form. Half a machine is not sent: too much stays too much, and too little too little. */
export function machinesFor(fields: readonly Field[], amount: number): number {
  return amount > harvestedArea(fields) ? Math.ceil(amount) : Math.floor(amount);
}

/** How many machines stand in each field: first where there is ripe corn, then anywhere, the rest at the roadside. */
export function placeMachines(
  fields: readonly Field[],
  machines: number
): { readonly inField: readonly number[]; readonly roadside: number } {
  let left = machines;
  const inField = fields.map(() => 0);
  for (const useful of [true, false]) {
    fields.forEach(({ kind, hectares }, i) => {
      if ((kind === "harvested") !== useful) return;
      inField[i] = Math.min(left, hectares);
      left -= inField[i];
    });
  }
  return { inField, roadside: left };
}

export function fieldOutcome(fields: readonly Field[], amount: number): Outcome | null {
  const needed = harvestedArea(fields);
  if (amount === needed) return null;
  const machines = machinesFor(fields, amount);
  const reader = "Provinsi membaca “luas panen” menurut katalog BPS.";
  if (machines < needed) {
    return {
      label: `Jagung dari ${needed - machines} hektare membusuk.`,
      why: `${machines === 0 ? "Tidak ada mesin yang datang" : `Yang datang hanya ${machines} mesin`}, jadi jagungnya menunggu terlalu lama. ${reader}`,
    };
  }
  const all = areaOf(fields);
  return {
    label: `${writeNumber(machines - needed)} mesin menganggur.`,
    why:
      machines > all
        ? `Keempat kebunmu bersama-sama hanya ${all} hektare. Mesin yang tidak muat parkir di pinggir jalan, dan jagung kabupaten sebelah membusuk.`
        : `Jagung kabupaten sebelah membusuk, karena mesinnya ada di kebunmu. ${reader}`,
  };
}

/** Every set has two fields that count, one picked young and one not harvested yet. */
export function fieldHint(fields: readonly Field[], amount: number): IlaHint {
  const counted = fields.filter(({ kind }) => kind === "harvested");
  const needed = harvestedArea(fields);
  const sum = `${counted.map(({ hectares }) => hectares).join(" + ")} = ${needed} hektare`;
  if (amount === needed * 10000) {
    return {
      explain: `Kebun yang kamu hitung sudah cocok, ${sum}. Kamu menulis ${writeNumber(amount)}, dan itu angkanya dalam meter persegi. Di templat tertulis ha, singkatan dari hektare.`,
      ask: "Di templat berikutnya, angkanya diminta dalam satuan apa?",
    };
  }
  const young = fields.find(({ kind }) => kind === "young")!;
  const standing = fields.find(({ kind }) => kind === "green" || kind === "ripe")!;
  return {
    explain: `Kamu menulis ${writeNumber(amount)} hektare${amount === areaOf(fields) ? ", luas keempat kebun" : ""}. Di ${standing.place} jagungnya belum dipanen, dan di ${young.place} dipetik waktu masih muda. Yang cocok dengan arti di katalog BPS hanya ${counted.map(({ place }) => place).join(" dan ")}: ${sum}.`,
    ask: "Di kebun berikutnya, keadaan mana yang cocok dengan arti di katalog BPS?",
  };
}

/* ---------- The catalogue ---------- */

export const STANDARD_NAMES = Object.keys(BPS_STANDARDS) as readonly BpsStandardName[];

/** As on the site of BPS: the words as they are typed, anywhere in the name, the konsep or the definisi. */
export function searchStandards(query: string): readonly BpsStandardName[] {
  const words = query.trim().toLowerCase().replace(/\s+/g, " ");
  if (words === "") return [];
  return STANDARD_NAMES.filter((name) => {
    const { konsep, definisi } = BPS_STANDARDS[name];
    return [name, konsep, definisi].some((text) => text.toLowerCase().includes(words));
  });
}

/** What an officer who follows this standard comes back with. */
const COUNTED: Readonly<Record<BpsStandardName, string>> = {
  "luas panen": "luas kebun yang sudah dipanen",
  "jumlah produksi palawija": "berat semua hasil palawija",
  "total stok jagung": "berat jagung yang masih disimpan",
  "jumlah peserta didik": "semua anak yang bersekolah",
  "jumlah peserta didik mengulang kelas": "anak yang mengulang kelas",
  "jumlah peserta didik putus sekolah": "anak yang putus sekolah",
  "persentase peserta didik yang menerima beasiswa/bantuan pendidikan": "persentase anak yang mendapat beasiswa atau bantuan",
  "persentase siswa yang mengikuti kegiatan ekstrakurikuler": "persentase anak yang ikut ekstrakurikuler",
  "persentase siswa yang menggunakan sarana transportasi untuk pergi ke sekolah": "persentase anak yang naik kendaraan ke sekolah",
  "rasio tingkat kunjungan guru dan siswa ke perpustakaan sekolah/madrasah per hari": "kunjungan ke perpustakaan sekolah",
  "angka kesiapan sekolah": "persentase anak kelas 1 yang pernah ikut prasekolah",
  "jumlah civitas academica": "dosen dan mahasiswa",
  "jumlah pengunjung objek wisata": "orang yang datang ke tempat wisata",
  "jumlah kunjungan wisatawan nusantara": "tiap kali orang datang berwisata",
  "jumlah usaha pariwisata": "usaha pariwisata",
  "rata-rata lama kunjungan wisatawan": "berapa malam wisatawan menginap",
  "jumlah pencari kerja terdaftar": "orang yang mendaftar mencari kerja",
  "jumlah pencari kerja yang ditempatkan": "orang yang sudah ditempatkan bekerja",
  "jumlah izin usaha yang diterbitkan": "izin usaha yang diterbitkan",
  "jumlah pendapatan daerah": "uang yang masuk ke kas daerah",
  "panjang jalan": "panjang jalan",
  "jumlah jembatan": "jembatan",
};

/* ---------- Screen 2: three data, one search box ---------- */

interface Need {
  /** As it stands in the template. */
  readonly name: string;
  /** What is ordered with the figure, and for whom. */
  readonly item: string;
  readonly who: string;
  readonly needed: number;
  /** While nothing is delivered. */
  readonly waiting: string;
  /** Null when the catalogue has none. */
  readonly standard: BpsStandardName | null;
  /** How many are delivered with a standard that looks alike. */
  readonly traps?: Partial<Record<BpsStandardName, number>>;
  /** Another office that writes its own meaning too, and its figure. */
  readonly rival?: readonly [string, number];
}

const NEEDS = {
  siswa: {
    name: "Jumlah siswa",
    item: "bangku",
    who: "siswa",
    needed: 6,
    waiting: "Siswa belajar sambil berdiri.",
    standard: "jumlah peserta didik",
    traps: { "jumlah peserta didik mengulang kelas": 2, "jumlah peserta didik putus sekolah": 1 },
  },
  pemandian: {
    name: "Orang yang datang ke pemandian air panas",
    item: "loker",
    who: "pengunjung",
    needed: 4,
    waiting: "Baju pengunjung digantung di pohon.",
    standard: "jumlah pengunjung objek wisata",
    traps: { "jumlah kunjungan wisatawan nusantara": 12 },
  },
  pencariKerja: {
    name: "Orang yang mendaftar mencari kerja",
    item: "kursi pelatihan",
    who: "pendaftar",
    needed: 6,
    waiting: "Pendaftar ikut pelatihan sambil duduk di lantai.",
    standard: "jumlah pencari kerja terdaftar",
    traps: { "jumlah pencari kerja yang ditempatkan": 2 },
  },
  stokJagung: {
    name: "Jagung pipilan di gudang",
    item: "karung",
    who: "tumpukan jagung",
    needed: 4,
    waiting: "Jagungnya tergeletak di lantai, dan ayam berpesta.",
    standard: "total stok jagung",
    traps: { "jumlah produksi palawija": 11 },
  },
  putusSekolah: {
    name: "Anak yang berhenti sekolah",
    item: "tas",
    who: "anak",
    needed: 3,
    waiting: "Anak-anak itu kembali ke sekolah dengan kantong plastik.",
    standard: "jumlah peserta didik putus sekolah",
    traps: { "jumlah peserta didik": 12, "jumlah peserta didik mengulang kelas": 1 },
  },
  izinUsaha: {
    name: "Surat izin usaha yang keluar",
    item: "bingkai",
    who: "surat izin",
    needed: 5,
    waiting: "Surat izinnya ditempel di dinding dengan permen karet.",
    standard: "jumlah izin usaha yang diterbitkan",
    traps: { "jumlah usaha pariwisata": 2 },
  },
  menara: {
    name: "Menara telekomunikasi",
    item: "lampu merah",
    who: "menara",
    needed: 4,
    waiting: "Menaranya gelap, dan helikopter terbang memutar jauh.",
    standard: null,
    rival: ["Dinas Perizinan", 7],
  },
  donorDarah: {
    name: "Orang yang mendonorkan darah",
    item: "kotak susu",
    who: "pendonor",
    needed: 5,
    waiting: "Pendonor pulang dengan perut kosong.",
    standard: null,
    rival: ["rumah sakit", 8],
  },
  rabies: {
    name: "Anjing yang sudah divaksin rabies",
    item: "kalung",
    who: "anjing",
    needed: 5,
    waiting: "Anjing yang sudah divaksin dikejar petugas sekali lagi.",
    standard: null,
    rival: ["kecamatan", 9],
  },
  pedagang: {
    name: "Pedagang di pasar",
    item: "payung",
    who: "pedagang",
    needed: 6,
    waiting: "Pedagang berjualan sambil kehujanan.",
    standard: null,
    rival: ["pengelola pasar", 10],
  },
} satisfies Record<string, Need>;

export type NeedId = keyof typeof NEEDS;

export function needOf(id: NeedId): Need {
  return NEEDS[id];
}

const NEED_SETS: readonly (readonly NeedId[])[] = [
  ["siswa", "pemandian", "menara"],
  ["donorDarah", "pencariKerja", "stokJagung"],
  ["putusSekolah", "rabies", "izinUsaha"],
  ["stokJagung", "siswa", "pedagang"],
  ["menara", "putusSekolah", "pemandian"],
  ["izinUsaha", "donorDarah", "pencariKerja"],
];

export function needsOf(round: number): readonly NeedId[] {
  return NEED_SETS[round % NEED_SETS.length];
}

/** The name of a standard, or one of the two other ways. */
export type Answer = BpsStandardName | "write" | "ask";

export function describeAnswer(answer: Answer): string {
  if (answer === "write") return "Tulis sendiri";
  return answer === "ask" ? "Tanya Diskominfo" : answer;
}

export interface Delivery {
  readonly need: NeedId;
  /** How many arrived. */
  readonly came: number;
  readonly text: string;
  readonly trouble: Outcome | null;
}

/** The figure comes from the officer who followed the answer; what is ordered with it arrives, or not. */
export function deliver(id: NeedId, answer: Answer): Delivery {
  const { item, who, needed, waiting, standard, traps, rival } = needOf(id);
  const nothing = (text: string, why: string): Delivery => ({
    need: id,
    came: 0,
    text: `${text} ${waiting}`,
    trouble: { label: waiting, why },
  });

  if (answer === (standard ?? "ask")) {
    const how = standard === null ? "Diskominfo mencarikan jawabannya, dan semua kantor memakai arti yang sama. " : "";
    return { need: id, came: needed, text: `${how}Datang ${needed} ${item} untuk ${needed} ${who}.`, trouble: null };
  }
  if (answer === "ask") {
    return nothing(
      "Dua minggu kemudian Diskominfo menjawab: standarnya sudah ada di katalog.",
      "Yang kamu tanyakan sudah ada di katalog, jadi dua minggu itu terbuang."
    );
  }
  if (answer === "write") {
    return rival
      ? nothing(
          `Kamu menulis artinya sendiri, dan ${rival[0]} juga. Hasilnya ${needed} dan ${rival[1]}, jadi pesanannya ditunda.`,
          "Tiap kantor yang menulis artinya sendiri mendapat angkanya sendiri."
        )
      : nothing(
          "Kabupaten lain memakai standar BPS, kamu memakai artimu sendiri. Angkamu tidak bisa dijajarkan, jadi barismu dilewati.",
          "Arti yang ditulis sendiri tidak bisa dibandingkan dengan kabupaten lain."
        );
  }
  const why = "Petugasmu menghitung menurut arti standarnya, bukan menurut nama datamu.";
  const came = traps?.[answer];
  if (came === undefined) {
    return nothing(`Petugasmu menghitung ${COUNTED[answer]}. Dari angka itu ${item} tidak bisa dipesan.`, why);
  }
  return {
    need: id,
    came,
    text:
      id === "pemandian"
        ? `${needed} orang datang ${came / needed} kali, jadi petugasmu mencatat ${came}. Dibuatkan ${came} ${item}.`
        : `Petugasmu menghitung ${COUNTED[answer]}. Datang ${came} ${item} untuk ${needed} ${who}.`,
    trouble: {
      label: came > needed ? `${came - needed} ${item} tidak terpakai.` : `${needed - came} ${who} tidak kebagian ${item}.`,
      why,
    },
  };
}

/** For an answer that went wrong. */
export function needHint(id: NeedId, answer: Answer): IlaHint {
  const { name, standard, rival } = needOf(id);
  if (standard === null) {
    return {
      explain:
        rival && answer === "write"
          ? `Kamu menulis sendiri arti “${name}”, dan ${rival[0]} menulis arti lain. Di katalog artinya memang belum ada. Kalau begitu, Diskominfo mencarikan satu arti untuk semua kantor.`
          : `Untuk “${name}” kamu memakai “${answer}”. Di katalog tidak ada yang cocok dengan datamu. Kalau begitu, Diskominfo yang mencarikan artinya.`,
      ask: "Untuk data berikutnya, sudah adakah arti yang cocok di katalog?",
    };
  }
  const meaning = `Menurut artinya, yang dihitung ${COUNTED[standard]}.`;
  if (answer === "write" || answer === "ask") {
    const did = answer === "ask" ? "bertanya ke Diskominfo tentang" : "menulis sendiri arti";
    return {
      explain: `Kamu ${did} “${name}”, padahal artinya sudah ada di katalog. Di sana namanya lain: “${standard}”. ${meaning}`,
      ask: "Untuk data berikutnya, kata lain apa yang bisa kamu cari di katalog?",
    };
  }
  return {
    explain: `Untuk “${name}” kamu memakai “${answer}”. Di katalog, yang cocok bernama “${standard}”. ${meaning}`,
    ask: "Untuk data berikutnya, apa yang dihitung menurut arti di katalog itu?",
  };
}

const COUNT_WORDS = ["", "Satu", "Dua"];

export function deliveryOutcome(deliveries: readonly Delivery[]): Outcome | null {
  const troubles = deliveries.flatMap(({ trouble }) => trouble ?? []);
  if (troubles.length === 0) return null;
  const [{ label, why }, ...others] = troubles;
  return { label, why: others.length === 0 ? why : `${why} ${COUNT_WORDS[others.length]} data lain juga bermasalah.` };
}

/* ---------- Screen 3: two officers, one standard ---------- */

export type StandardPart = keyof StandarDataFields;

export const PARTS: readonly { readonly id: StandardPart; readonly label: string; readonly use: string }[] = [
  { id: "konsep", label: "Konsep", use: "Datanya tentang apa, dan untuk apa dibuat." },
  { id: "definisi", label: "Definisi", use: "Batasnya: mana yang ikut dihitung, mana yang tidak." },
  { id: "klasifikasi", label: "Klasifikasi", use: "Hasilnya dibagi menurut apa." },
  { id: "ukuran", label: "Ukuran", use: "Apanya yang diukur: luas, panjang, atau jumlahnya." },
  { id: "satuan", label: "Satuan", use: "Angkanya dibaca dalam apa: meter persegi, orang, atau ton." },
];

export function partLabel(part: StandardPart): string {
  return PARTS.find(({ id }) => id === part)!.label;
}

/** Konsep is never what two officers differ in: it says what the data is about. */
export type Difference = Exclude<StandardPart, "konsep">;

/** How one officer works. Two officers of a pair differ in one of these. */
export interface Way {
  readonly marks: "harvested" | "all";
  readonly splits: "place" | "corn" | null;
  readonly measures: "area" | "fields";
  readonly unit: "hectare" | "metre";
  /** The unit stands on the report. */
  readonly named: boolean;
}

/** What following the standard on this part does to the way an officer works. */
const AGREED: Readonly<Record<StandardPart, Partial<Way>>> = {
  konsep: {},
  definisi: { marks: "harvested" },
  klasifikasi: { splits: "place" },
  ukuran: { measures: "area" },
  satuan: { unit: "metre", named: true },
};

const PLAIN: Way = { marks: "harvested", splits: null, measures: "area", unit: "hectare", named: true };

interface DifferenceCase {
  readonly ways: readonly [Way, Way];
  /** What each says while working; no part of the standard is named. */
  readonly says: readonly [string, string];
  readonly still: string;
  /** Which part settles it. */
  readonly settledBy: string;
}

const DIFFERENCES: Readonly<Record<Difference, DifferenceCase>> = {
  definisi: {
    ways: [PLAIN, { ...PLAIN, marks: "all" }],
    says: ["Kutandai jagung tua yang sudah diambil.", "Kutandai semua kebun jagung."],
    still: "Yang satu tetap menandai semua kebun jagung, yang lain hanya yang sudah dipanen tua.",
    settledBy: "Mana yang ditandai diatur Definisi",
  },
  klasifikasi: {
    ways: [{ ...PLAIN, splits: "place" }, { ...PLAIN, splits: "corn" }],
    says: ["Kupisahkan menurut tempatnya.", "Kupisahkan menurut warna jagungnya."],
    still: "Yang satu tetap memisahkan menurut tempat, yang lain menurut warna jagung.",
    settledBy: "Cara memisahkannya diatur Klasifikasi",
  },
  ukuran: {
    ways: [PLAIN, { ...PLAIN, measures: "fields" }],
    says: ["Kuukur lahannya.", "Kuhitung kebunnya."],
    still: "Yang satu tetap mengukur lahan, yang lain menghitung kebun.",
    settledBy: "Mengukur lahan atau menghitung kebun diatur Ukuran",
  },
  satuan: {
    ways: [{ ...PLAIN, named: false }, { ...PLAIN, unit: "metre", named: false }],
    says: ["Kotakku 100 × 100 meter.", "Kotakku 1 × 1 meter."],
    still: "Yang satu tetap memakai kotak 100 meter, yang lain kotak 1 meter.",
    settledBy: "Besar kotaknya diatur Satuan",
  },
};

/** Only fields with ripe harvested corn: the officers count or split them in different ways. */
const harvest = (fields: readonly (readonly [string, number, Field["corn"]])[]): readonly Field[] =>
  fields.map(([place, hectares, corn]) => ({ place, hectares, corn, kind: "harvested" }));

const COUNT_SETS = [
  harvest([["Sangir", 1, "yellow"], ["Pauh Duo", 1, "yellow"], ["Sungai Pagu", 1, "yellow"], ["Sangir Jujuan", 2, "yellow"]]),
  harvest([["Pauh Duo", 3, "yellow"], ["Sangir", 1, "yellow"], ["Sungai Pagu", 3, "yellow"]]),
  harvest([["Sungai Pagu", 2, "yellow"], ["Sangir Jujuan", 3, "yellow"], ["Sangir", 2, "yellow"], ["Pauh Duo", 1, "yellow"]]),
];
const SPLIT_SETS = [
  harvest([["Sangir", 2, "yellow"], ["Pauh Duo", 2, "yellow"], ["Sangir", 1, "white"]]),
  harvest([["Pauh Duo", 1, "white"], ["Sungai Pagu", 2, "white"], ["Pauh Duo", 3, "yellow"], ["Sungai Pagu", 1, "white"]]),
  harvest([["Sangir", 3, "white"], ["Sungai Pagu", 1, "white"], ["Sungai Pagu", 1, "yellow"]]),
];

const DIFFERENCE_ORDERS: readonly (readonly Difference[])[] = [
  ["satuan", "definisi", "ukuran"],
  ["klasifikasi", "satuan", "definisi"],
  ["ukuran", "klasifikasi", "satuan"],
  ["definisi", "ukuran", "klasifikasi"],
];

export interface Pair {
  readonly differsIn: Difference;
  readonly fields: readonly Field[];
  readonly ways: readonly [Way, Way];
  readonly says: readonly [string, string];
}

/** Who of the two works in the other way changes from pair to pair. */
export function pairsOf(round: number): readonly Pair[] {
  return DIFFERENCE_ORDERS[round % DIFFERENCE_ORDERS.length].map((differsIn, i) => {
    const { ways, says } = DIFFERENCES[differsIn];
    const turned = (round + i) % 2 === 1;
    let fields = fieldsOf(round + (differsIn === "definisi" ? 0 : i));
    if (differsIn === "ukuran") fields = COUNT_SETS[round % COUNT_SETS.length];
    if (differsIn === "klasifikasi") fields = SPLIT_SETS[round % SPLIT_SETS.length];
    return {
      differsIn,
      fields,
      ways: turned ? [ways[1], ways[0]] : ways,
      says: turned ? [says[1], says[0]] : says,
    };
  });
}

export function agree(way: Way, part: StandardPart): Way {
  return { ...way, ...AGREED[part] };
}

/** One line of a report, for example "Sangir" with "3 hektare". */
export interface ReportRow {
  readonly group: string | null;
  readonly amount: string;
}

const CORN_NAMES: Readonly<Record<Field["corn"], string>> = { yellow: "Jagung kuning", white: "Jagung putih" };

export function groupOf(field: Field, { splits }: Way): string | null {
  if (splits === null) return null;
  return splits === "place" ? field.place : CORN_NAMES[field.corn];
}

export function isMarked(field: Field, { marks }: Way): boolean {
  return marks === "all" || field.kind === "harvested";
}

export function reportOf(fields: readonly Field[], way: Way): readonly ReportRow[] {
  const marked = fields.filter((field) => isMarked(field, way));
  const groups = [...new Set(marked.map((field) => groupOf(field, way)))].sort();
  return groups.map((group) => {
    const inside = marked.filter((field) => groupOf(field, way) === group);
    const [amount, unit] =
      way.measures === "fields"
        ? [inside.length, "kebun"]
        : way.unit === "metre"
          ? [areaOf(inside) * 10000, "meter persegi"]
          : [areaOf(inside), "hektare"];
    return { group, amount: way.named || way.measures === "fields" ? `${writeNumber(amount)} ${unit}` : writeNumber(amount) };
  });
}

export interface Recount {
  readonly agreed: StandardPart;
  readonly reports: readonly [readonly ReportRow[], readonly ReportRow[]];
  readonly same: boolean;
}

/** Both follow the standard on the agreed part and count again; on everything else they work as before. */
export function recount({ fields, ways }: Pair, agreed: StandardPart): Recount {
  const [one, other] = ways.map((way) => reportOf(fields, agree(way, agreed)));
  return { agreed, reports: [one, other], same: JSON.stringify(one) === JSON.stringify(other) };
}

export function recountOutcome(pairs: readonly Pair[], recounts: readonly Recount[]): Outcome | null {
  const at = recounts.findIndex(({ same }) => !same);
  if (at < 0) return null;
  const { agreed } = recounts[at];
  return {
    label: "Laporan mereka masih berbeda.",
    why: `${partLabel(agreed)} sudah disepakati. ${DIFFERENCES[pairs[at].differsIn].still}`,
  };
}

/** What a part settles, within a sentence. */
const PART_SETTLES: Readonly<Record<StandardPart, string>> = {
  konsep: "datanya tentang apa",
  definisi: "mana yang ikut dihitung",
  klasifikasi: "hasilnya dibagi menurut apa",
  ukuran: "apa yang diukur",
  satuan: "angkanya dalam apa",
};

/** For a pair that agreed on a part in which they did not differ. */
export function pairHint({ differsIn, says }: Pair, agreed: StandardPart): IlaHint {
  const [wati, dodi] = says.map((words) => words.replace(/\.$/, ""));
  return {
    explain: `Wati berkata “${wati}”, sedangkan Dodi “${dodi}”. ${partLabel(agreed)} mengatur ${PART_SETTLES[agreed]}, dan itu sudah sama. ${DIFFERENCES[differsIn].settledBy}.`,
    ask: "Di kebun berikutnya, apa yang dikerjakan Wati dan Dodi dengan cara berbeda?",
  };
}

/* ---------- Screen 4: the standard of the own data ---------- */

export interface StandarFieldValidation {
  readonly valid: boolean;
  readonly reason: string | null;
}

function hasRepeatedSingleChar(trimmed: string): boolean {
  const compact = trimmed.replace(/\s+/g, "").toLowerCase();
  if (compact.length < 2) return false;
  return new Set(compact).size === 1;
}

function countLetterWords(trimmed: string): number {
  return trimmed
    .split(/[\s,/;-]+/)
    .filter((token) => /[a-zA-Z]{2,}/.test(token)).length;
}

// Ukuran says what is measured, Satuan says in which unit. Mixing them up is the likely mistake.
const UKURAN_WORDS = new Set([
  "total", "jumlah", "banyaknya", "nilai", "panjang", "lebar", "tinggi", "jarak", "luas", "berat",
  "volume", "massa", "persentase", "proporsi", "rasio", "tingkat", "frekuensi", "waktu", "kadar", "rata",
]);
// National standards often name only the breakdown, for example "wilayah".
const KLASIFIKASI_WORDS = new Set(["wilayah", "kecamatan", "nagari", "umur", "usia"]);
const SATUAN_WORDS = new Set([
  "km", "kilometer", "m", "meter", "cm", "hektar", "hektare", "ha", "kg", "kilogram", "ton",
  "liter", "orang", "anak", "balita", "siswa", "jiwa", "keluarga", "kunjungan", "unit", "paket",
  "buah", "ekor", "kasus", "persen", "rupiah", "ribu", "juta", "dokumen", "malam",
]);

function firstWord(trimmed: string): string {
  return trimmed.toLowerCase().match(/[a-z]+/)?.[0] ?? "";
}

export function validateStandarField(
  key: StandardPart,
  value: string
): StandarFieldValidation {
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return { valid: false, reason: "Belum diisi." };
  }
  if (hasRepeatedSingleChar(trimmed)) {
    return { valid: false, reason: "Isi dengan istilah nyata, bukan huruf berulang." };
  }

  switch (key) {
    case "konsep": {
      if (trimmed.length < 4 || !/[a-zA-Z]{2,}/.test(trimmed)) {
        return {
          valid: false,
          reason: "Tulis nama konsep minimal 4 huruf agar jelas sasarannya.",
        };
      }
      return { valid: true, reason: null };
    }
    case "definisi": {
      if (trimmed.length < 15 || countLetterWords(trimmed) < 3) {
        return {
          valid: false,
          reason: "Tulis batasan definisi minimal 3 kata (15 huruf) agar tidak multitafsir.",
        };
      }
      return { valid: true, reason: null };
    }
    case "klasifikasi": {
      if (KLASIFIKASI_WORDS.has(trimmed.toLowerCase())) return { valid: true, reason: null };
      if (trimmed.length < 5 || countLetterWords(trimmed) < 2) {
        return {
          valid: false,
          reason: "Sebutkan dasar pengelompokannya (misal: wilayah; jenis kelamin) atau minimal 2 kategori (misal: Baik, Sedang).",
        };
      }
      return { valid: true, reason: null };
    }
    case "ukuran": {
      if (SATUAN_WORDS.has(firstWord(trimmed))) {
        return {
          valid: false,
          reason: `"${trimmed}" adalah satuan. Ukuran menyebut apa yang diukur, misalnya Total, Panjang, atau Luas.`,
        };
      }
      if (trimmed.length < 4 || !/[a-zA-Z]{3,}/.test(trimmed)) {
        return {
          valid: false,
          reason: "Tulis unit ukuran yang jelas seperti Total, Panjang, atau Luas.",
        };
      }
      return { valid: true, reason: null };
    }
    case "satuan": {
      if (trimmed === "%" || SATUAN_WORDS.has(firstWord(trimmed))) {
        return { valid: true, reason: null };
      }
      if (trimmed.length < 2 || !/[a-zA-Z]{2,}/.test(trimmed)) {
        return {
          valid: false,
          reason: "Tulis satuan standar minimal 2 huruf seperti km, anak, jiwa, atau persen.",
        };
      }
      if (UKURAN_WORDS.has(firstWord(trimmed))) {
        return {
          valid: false,
          reason: `"${trimmed}" adalah ukuran. Satuan menyebut takaran angkanya, misalnya anak, siswa, atau km.`,
        };
      }
      return { valid: true, reason: null };
    }
  }
}

/** The entry of the catalogue that was taken over word for word, or null for an own text. */
export function standardUsed(fields: StandarDataFields): BpsStandardName | null {
  return STANDARD_NAMES.find((name) => PARTS.every(({ id }) => BPS_STANDARDS[name][id] === fields[id])) ?? null;
}

/** A confusing case as a plain sentence behind the definition; the definition as it was when the case says nothing. */
export function addCase(definisi: string, doubt: string, counted: boolean): string {
  const text = doubt.trim().replace(/[.!?\s]+$/, "");
  if (hasRepeatedSingleChar(text) || !/[a-zA-Z]{3,}/.test(text)) return definisi;
  const before = definisi.trim();
  const sentence = `${text[0].toUpperCase()}${text.slice(1)} ${counted ? "ikut" : "tidak ikut"} dihitung.`;
  return before === "" ? sentence : `${before}${/[.!?]$/.test(before) ? "" : "."} ${sentence}`;
}

export function hasCase(definisi: string): boolean {
  return /\bikut dihitung\b/i.test(definisi);
}

/** Nothing is empty, swapped or without meaning. Whether an own text is right, the app cannot know. */
export function canSaveStandard(fields: StandarDataFields): boolean {
  const filled = PARTS.every(({ id }) => validateStandarField(id, fields[id]).valid);
  return filled && (standardUsed(fields) !== null || hasCase(fields.definisi));
}

/** What a stranger reads above the table. */
export function headingLine({ ukuran, satuan, klasifikasi }: StandarDataFields): string {
  const [size, unit, groups] = [ukuran, satuan, klasifikasi].map((text) => text.trim().replace(/\.+$/, "") || "(belum diisi)");
  return `${size[0].toUpperCase()}${size.slice(1)}, dalam ${unit}. Dibagi menurut ${groups.replaceAll(";", ",")}.`;
}

/** The standard of an example dataset. Of a renamed one the app does not know what is counted. */
function knownStandard({ sector, name }: Pick<DatakuState, "sector" | "name">): BpsStandardName | null {
  return name.trim() === DATAKU_SEEDS[sector].name ? (SECTOR_BPS_STANDARD[sector] ?? null) : null;
}

export function savedFeedback(dataku: Pick<DatakuState, "sector" | "name">, fields: StandarDataFields): Outcome {
  const [used, known] = [standardUsed(fields), knownStandard(dataku)];
  if (used !== null && used === known) {
    return {
      label: "Angkamu bisa dibandingkan dengan kabupaten lain.",
      why: `Mereka memakai standar yang sama: “${used}”. Isinya sekarang ada di Dataku.`,
    };
  }
  if (known !== null) {
    return {
      label: "Di katalog ada standar untuk data ini.",
      why: `Namanya “${known}”. ${used === null ? "Kamu menulis artinya sendiri" : `Yang kamu pakai menghitung ${COUNTED[used]}`}. Tekan Kembali kalau mau menggantinya.`,
    };
  }
  if (used !== null) {
    return {
      label: "Standarnya tersimpan di Dataku.",
      why: `Menurut standar ini petugasmu menghitung ${COUNTED[used]}. Kalau datamu lain, tekan Kembali.`,
    };
  }
  return {
    label: "Isianmu tersimpan di Dataku.",
    why: "Tanyakan ke Diskominfo sebelum dipakai, supaya kantor lain memakai arti yang sama.",
  };
}
