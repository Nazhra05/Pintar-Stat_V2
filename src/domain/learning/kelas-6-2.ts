import { readNumber, writeNumber } from "./calculator";
import {
  DATAKU_SEEDS,
  getSectorMetadataPresets,
  type DatakuSector,
  type DatakuState,
  type MetadataVariabelFields,
  type StandarDataFields,
} from "./dataku-store";
import type { IlaHint } from "./hint";

/**
 * Metadata Variabel. A column has a gatekeeper (Aturan Validasi), is stored as a number, a text or a date
 * (Tipe Data), and says which time it is about (Referensi Waktu); the last screen fills these in for the own data.
 * Basis: modul-03, Table 4. Card: `docs/content/v3/22-metadata-variabel.md`. Stories and figures are invented.
 */

export const LESSON_62_TOTAL_STEPS = 4;

/** What happened, for the result card. Null stands for a case in which nothing went wrong. */
export interface Outcome {
  readonly label: string;
  readonly why: string;
}

function capital(text: string): string {
  return `${text[0].toUpperCase()}${text.slice(1)}`;
}

const withoutPoint = (text: string) => text.replace(/\.$/, "");

function turned<T>(all: readonly T[], turn: number): readonly T[] {
  const at = turn % all.length;
  return [...all.slice(at), ...all.slice(0, at)];
}

/* ---------- Screen 1: the gatekeeper of a column ---------- */

export type GuestLook = "baby" | "granny" | "grandpa" | "worker" | "plaster" | "pupil" | "schoolgirl" | "house";
export type TreatLook = "cake" | "porridge" | "television" | "bill" | "card";

/** Somebody whose figure is true, however rare. */
interface Guest {
  readonly value: number;
  readonly look: GuestLook;
  readonly name: string;
}

interface GateColumn {
  readonly name: string;
  readonly unit: string;
  readonly lowest: number;
  /** The highest limit may lie anywhere between these two. */
  readonly highest: readonly [number, number];
  readonly low: Guest;
  readonly high: Guest;
  /** Who comes the next day when the highest limit is still too low for somebody. */
  readonly rarer?: Guest;
  /** What was typed by mistake, and what was meant. */
  readonly typos: { readonly low: readonly [number, number]; readonly high: readonly [number, number] };
  readonly waits: string;
  readonly real: string;
  readonly treat: TreatLook;
  /** What the office does with an impossible figure that got in. */
  readonly ordered: (value: string) => string;
  readonly absurd: (value: string) => string;
}

const GATES: readonly GateColumn[] = [
  {
    name: "Umur warga",
    unit: "tahun",
    lowest: 0,
    highest: [100, 130],
    low: { value: 0, look: "baby", name: "bayi 0 tahun" },
    high: { value: 87, look: "granny", name: "nenek 87 tahun" },
    rarer: { value: 99, look: "grandpa", name: "kakek" },
    typos: { low: [-3, 3], high: [250, 25] },
    waits: "menangis di luar",
    real: "Umur seperti itu ada orangnya.",
    treat: "cake",
    ordered: (value) => `Kuenya dipesan dengan ${value} lilin.`,
    absurd: (value) => `Tidak ada orang yang berumur ${value} tahun.`,
  },
  {
    name: "Lama sakit pegawai dalam satu bulan",
    unit: "hari",
    lowest: 0,
    highest: [31, 31],
    low: { value: 0, look: "worker", name: "pegawai yang tidak pernah sakit" },
    high: { value: 31, look: "plaster", name: "pegawai yang patah kaki sepanjang Januari" },
    typos: { low: [-2, 2], high: [40, 4] },
    waits: "menunggu di luar",
    real: "Dalam satu bulan, angka seperti itu bisa terjadi.",
    treat: "porridge",
    ordered: (value) => `Buburnya dipesan ${value} mangkuk, sehari satu.`,
    absurd: (value) => `Tidak ada orang yang sakit ${value} hari dalam satu bulan.`,
  },
  {
    name: "Tanggal lahir, hanya tanggalnya",
    unit: "",
    lowest: 1,
    highest: [31, 31],
    low: { value: 1, look: "schoolgirl", name: "anak yang lahir tanggal 1" },
    high: { value: 31, look: "pupil", name: "anak yang lahir tanggal 31" },
    typos: { low: [0, 10], high: [150, 15] },
    waits: "menunggu di luar",
    real: "Tanggal seperti itu ada di kalender.",
    treat: "card",
    ordered: (value) => `Kartu ulang tahunnya akan dikirim tanggal ${value}.`,
    absurd: (value) => `Tidak ada tanggal ${value} di kalender.`,
  },
  {
    name: "Nilai ulangan murid SD",
    unit: "",
    lowest: 0,
    highest: [100, 100],
    low: { value: 0, look: "pupil", name: "murid yang nilainya 0" },
    high: { value: 100, look: "schoolgirl", name: "murid yang nilainya 100" },
    typos: { low: [-10, 10], high: [850, 85] },
    waits: "menunggu di luar",
    real: "Nilai seperti itu bisa didapat murid.",
    treat: "television",
    ordered: (value) => `Nilai ${value} diumumkan di televisi.`,
    absurd: (value) => `Tidak ada murid yang nilainya ${value}.`,
  },
  {
    name: "Lama listrik menyala dalam satu hari",
    unit: "jam",
    lowest: 0,
    highest: [24, 24],
    low: { value: 0, look: "house", name: "rumah yang seharian gelap" },
    high: { value: 24, look: "house", name: "rumah yang terang siang malam" },
    typos: { low: [-5, 5], high: [180, 18] },
    waits: "menunggu di luar",
    real: "Hari seperti itu bisa terjadi.",
    treat: "bill",
    ordered: (value) => `Tagihannya dicetak untuk ${value} jam dalam satu hari.`,
    absurd: (value) => `Listrik tidak bisa menyala ${value} jam dalam satu hari.`,
  },
];

export function gateOf(round: number): GateColumn {
  return GATES[round % GATES.length];
}

/** An empty limit holds nobody back. */
export interface Limits {
  readonly min: number | null;
  readonly max: number | null;
}

/** Null while something is typed that is not a number. */
export function readLimits(min: string, max: string): Limits | null {
  const [low, high] = [min, max].map((text) => (text.trim() === "" ? null : readNumber(text)));
  return Number.isNaN(low) || Number.isNaN(high) ? null : { min: low, max: high };
}

export interface Arrival {
  readonly value: number;
  /** Null for a figure that was typed by mistake. */
  readonly guest: Guest | null;
  readonly inside: boolean;
  /** Comes the day after the first four. */
  readonly later: boolean;
}

/** Four at the door; a fifth the next day when these four do not show what is wrong with the limits. */
export function arrivalsOf(gate: GateColumn, { min, max }: Limits): readonly Arrival[] {
  const arrive = (value: number, guest: Guest | null, later = false): Arrival => ({
    value,
    guest,
    inside: (min === null || value >= min) && (max === null || value <= max),
    later,
  });
  const { low, high, typos, highest, rarer, lowest } = gate;
  const four = [
    arrive(low.value, low),
    arrive(typos.high[0], null),
    arrive(high.value, high),
    arrive(typos.low[0], null),
  ];
  if (four.some(({ guest, inside }) => inside !== (guest !== null))) return four;
  if (rarer && max !== null && max < highest[0]) {
    const value = Math.max(rarer.value, Math.floor(max) + 1);
    return [...four, arrive(value, { ...rarer, value, name: `${rarer.name} ${value} ${gate.unit}` }, true)];
  }
  if (max !== null && max > highest[1]) return [...four, arrive(max, null, true)];
  if (min !== null && min < lowest) return [...four, arrive(min, null, true)];
  return four;
}

export function gateOutcome(gate: GateColumn, limits: Limits): Outcome | null {
  const { min, max } = limits;
  if (min !== null && max !== null && min > max) {
    return {
      label: "Semua tertahan di luar.",
      why: `Tidak ada angka yang paling kecil ${writeNumber(min)} dan juga paling besar ${writeNumber(max)}.`,
    };
  }
  const arrivals = arrivalsOf(gate, limits);
  const outside = arrivals.flatMap(({ guest, inside }) => (guest && !inside ? guest.name : []));
  const slipped = arrivals.filter(({ guest, inside }) => !guest && inside);
  const next = arrivals.some(({ later }) => later) ? "Ini terjadi besoknya. " : "";
  if (outside.length > 0) {
    const also = slipped.map(({ value }) => ` ${gate.ordered(writeNumber(value))}`).join("");
    return { label: `${capital(outside.join(" dan "))} ${gate.waits}.`, why: `${next}${gate.real}${also}` };
  }
  if (slipped.length === 0) return null;
  const [first, second] = slipped.map(({ value }) => writeNumber(value));
  return {
    label: gate.ordered(first),
    why: `${next}${gate.absurd(first)}${second === undefined ? "" : ` ${second} juga masuk.`}`,
  };
}

/** About the first figure that was treated wrongly. The next try brings another column. */
export function gateHint(gate: GateColumn, limits: Limits): IlaHint {
  const { min, max } = limits;
  const { name, lowest, highest } = gate;
  const [low, high] = [min, max].map((limit) => (limit === null ? null : writeNumber(limit)));
  let wrote = `Batas yang kamu tulis ${low} sampai ${high}`;
  if (low === null && high === null) wrote = "Kedua batasnya kamu kosongkan";
  else if (high === null) wrote = `Kamu menulis paling kecil ${low}, dan mengosongkan yang paling besar`;
  else if (low === null) wrote = `Kamu menulis paling besar ${high}, dan mengosongkan yang paling kecil`;

  const arrivals = arrivalsOf(gate, limits);
  const outside = arrivals.find(({ guest, inside }) => guest && !inside);
  const slipped = arrivals.find(({ guest, inside }) => !guest && inside);
  let result = "Batas terkecilnya lebih besar daripada batas terbesarnya, jadi tidak ada angka yang lolos";
  if (min === null || max === null || min <= max) {
    result = outside
      ? `Karena itu ${writeNumber(outside.value)} tertahan, padahal angka itu bisa terjadi`
      : `Karena itu ${writeNumber(slipped!.value)} masuk, padahal angka itu tidak mungkin`;
  }
  const column = `${name[0].toLowerCase()}${name.slice(1)}`.split(",")[0];
  const top = highest[0] === highest[1] ? highest[1] : `sedikit di atas ${highest[0]}`;
  return {
    explain: `${wrote}. ${result}. Untuk ${column}, angka terkecil yang mungkin ${lowest}, dan yang terbesar ${top}.`,
    ask: "Untuk kolom berikutnya, berapa angka terkecil dan terbesar yang masih mungkin?",
  };
}

/* ---------- Screen 2: number, text or date ---------- */

export type StoredAs = "angka" | "teks" | "tanggal";
export const STORED_AS: readonly { readonly id: StoredAs; readonly label: string }[] = [
  { id: "angka", label: "Angka" },
  { id: "teks", label: "Teks" },
  { id: "tanggal", label: "Tanggal" },
];

interface TypedColumn {
  readonly name: string;
  /** As they were typed. */
  readonly rows: readonly [string, string];
  readonly fits: StoredAs;
  /** What happens with each of the two other choices; `cell` is what the first row became, `total` the sum. */
  readonly wrong: Partial<Record<StoredAs, (cell: string, total: string) => string>>;
}

const TYPED = {
  telepon: {
    name: "Nomor telepon",
    rows: ["0812", "0837"],
    fits: "teks",
    wrong: {
      angka: (cell) => `0812 menjadi ${cell}. Teleponnya tidak tersambung.`,
      tanggal: (cell) => `0812 menjadi ${cell}. Teleponnya tidak tersambung.`,
    },
  },
  anak: {
    name: "Jumlah anak",
    rows: ["3", "2"],
    fits: "angka",
    wrong: {
      teks: () => "Jumlah semua anak tidak keluar. Susunya tidak bisa dipesan.",
      tanggal: (cell) => `3 anak menjadi ${cell}. Susunya tidak bisa dipesan.`,
    },
  },
  kecamatan: {
    name: "Kode kecamatan",
    rows: ["204", "207"],
    fits: "teks",
    wrong: {
      angka: (_, total) => `Kodenya ikut dijumlahkan. Susunya dikirim ke kecamatan ${total}, yang tidak ada.`,
      tanggal: (cell) => `Kode 204 menjadi ${cell}. Sopirnya tidak tahu harus ke mana.`,
    },
  },
  lahir: {
    name: "Tanggal lahir",
    rows: ["21/03/1988", "05/11/1992"],
    fits: "tanggal",
    wrong: {
      angka: (cell) => `Tanggalnya menjadi ${cell}, hitungan hari sejak tahun 1900. Ulang tahunnya terlewat.`,
      teks: () => "Komputer mengurutkannya seperti kata: 05 dulu, lalu 21. Yang lebih muda dikira yang tertua.",
    },
  },
  datang: {
    name: "Tanggal datang",
    rows: ["28/01/2026", "03/02/2026"],
    fits: "tanggal",
    wrong: {
      angka: (cell) => `Tanggalnya menjadi ${cell}, hitungan hari sejak tahun 1900. Tamunya datang, kamarnya belum siap.`,
      teks: () => "Komputer mengurutkannya seperti kata: 03 dulu, lalu 28. Tamu bulan Februari ditunggu sebelum tamu bulan Januari.",
    },
  },
  kamar: {
    name: "Nomor kamar",
    rows: ["012", "015"],
    fits: "teks",
    wrong: {
      angka: (cell) => `012 menjadi ${cell}. Kunci nomor ${cell} tidak ada, jadi tamunya tidur di sofa.`,
      tanggal: (cell) => `012 menjadi ${cell}. Kuncinya tidak ditemukan, jadi tamunya tidur di sofa.`,
    },
  },
  malam: {
    name: "Jumlah malam",
    rows: ["2", "4"],
    fits: "angka",
    wrong: {
      teks: () => "Jumlah semua malam tidak keluar. Sarapannya tidak bisa disiapkan.",
      tanggal: (cell) => `2 malam menjadi ${cell}. Sarapannya tidak bisa disiapkan.`,
    },
  },
  tamu: {
    name: "Jumlah tamu",
    rows: ["5", "3"],
    fits: "angka",
    wrong: {
      teks: () => "Jumlah semua tamu tidak keluar. Handuknya kurang, dan ada yang memakai seprai.",
      tanggal: (cell) => `5 tamu menjadi ${cell}. Handuknya kurang, dan ada yang memakai seprai.`,
    },
  },
  beras: {
    name: "Beras hadiah (kg)",
    rows: ["10", "5"],
    fits: "angka",
    wrong: {
      teks: () => "Jumlah semua beras tidak keluar. Panitia tidak tahu harus membeli berapa.",
      tanggal: (cell) => `10 kg menjadi ${cell}. Panitia tidak tahu harus membeli berapa.`,
    },
  },
  kupon: {
    name: "Nomor kupon",
    rows: ["0047", "0063"],
    fits: "teks",
    wrong: {
      angka: (cell) => `0047 menjadi ${cell}. Kupon pemenangnya tidak cocok, dan sepedanya tidak diserahkan.`,
      tanggal: (cell) => `0047 menjadi ${cell}. Kupon pemenangnya tidak cocok, dan sepedanya tidak diserahkan.`,
    },
  },
  ambil: {
    name: "Tanggal ambil",
    rows: ["30/08/2026", "06/09/2026"],
    fits: "tanggal",
    wrong: {
      angka: (cell) => `Tanggalnya menjadi ${cell}, hitungan hari sejak tahun 1900. Tidak ada yang tahu kapan harus datang.`,
      teks: () => "Komputer mengurutkannya seperti kata: 06 dulu, lalu 30. Yang giliran bulan September dipanggil sebelum yang bulan Agustus.",
    },
  },
  hadiah: {
    name: "Kode hadiah",
    rows: ["301", "304"],
    fits: "teks",
    wrong: {
      angka: (_, total) => `Kodenya ikut dijumlahkan. Panitia mencari hadiah ${total}, yang tidak ada.`,
      tanggal: (cell) => `Kode 301 menjadi ${cell}. Panitia tidak tahu itu hadiah yang mana.`,
    },
  },
} satisfies Record<string, TypedColumn>;

export type ColumnId = keyof typeof TYPED;

export function columnOf(id: ColumnId): TypedColumn {
  return TYPED[id];
}

const COLUMN_SETS: readonly (readonly ColumnId[])[] = [
  ["telepon", "anak", "kecamatan", "lahir"],
  ["datang", "kamar", "malam", "tamu"],
  ["beras", "ambil", "kupon", "hadiah"],
];

/** When a set comes back, its columns stand in another order. */
export function columnsOf(round: number): readonly ColumnId[] {
  return turned(COLUMN_SETS[round % COLUMN_SETS.length], Math.floor(round / COLUMN_SETS.length));
}

const DAY = 86_400_000;

/** A spreadsheet stores a date as the number of days since 1900. */
function serialOf(date: string): number {
  const [day, month, year] = date.split("/").map(Number);
  return (Date.UTC(year, month - 1, day) - Date.UTC(1899, 11, 30)) / DAY;
}

/** Spreadsheets count a 29 February 1900 that never was, so the first sixty days are one further. */
function dateOfSerial(serial: number): string {
  const date = new Date(Date.UTC(1899, 11, serial < 60 ? 31 : 30) + serial * DAY);
  return [date.getUTCDate(), date.getUTCMonth() + 1, date.getUTCFullYear()].map((n) => String(n).padStart(2, "0")).join("/");
}

export interface StoredColumn {
  readonly cells: readonly string[];
  /** Only a column of numbers is added up. */
  readonly total: string | null;
  /** What happens because of it; null when the column is stored as it should be. */
  readonly trouble: string | null;
  readonly told: string;
}

export function storeColumn(id: ColumnId, as: StoredAs): StoredColumn {
  const { rows, wrong } = columnOf(id);
  const numbers = rows.map((typed) => (typed.includes("/") ? serialOf(typed) : Number(typed)));
  let cells: readonly string[] = rows;
  if (as === "angka") cells = numbers.map(String);
  if (as === "tanggal") cells = numbers.map(dateOfSerial);
  const total = as === "angka" ? String(numbers[0] + numbers[1]) : null;
  const trouble = wrong[as]?.(cells[0], total ?? "") ?? null;
  const fine = {
    angka: `Jumlah semuanya ${total}.`,
    teks: `${rows[0]} tetap ${rows[0]}.`,
    tanggal: "Urutannya menurut kalender.",
  };
  return { cells, total, trouble, told: trouble ?? fine[as] };
}

const COUNT_WORDS = ["", "Satu", "Dua", "Tiga"];

export function storeOutcome(columns: readonly ColumnId[], stored: readonly StoredAs[]): Outcome | null {
  const troubled = columns.filter((id, i) => storeColumn(id, stored[i]).trouble !== null);
  if (troubled.length === 0) return null;
  const others = troubled.length - 1;
  return {
    label: `Kolom “${columnOf(troubled[0]).name}” tidak bisa dipakai.`,
    why: `${storeColumn(troubled[0], stored[columns.indexOf(troubled[0])]).trouble}${others > 0 ? ` ${COUNT_WORDS[others]} kolom lain juga bermasalah.` : ""}`,
  };
}

/** About the first column that cannot be used. The next try brings another table. */
export function storeHint(columns: readonly ColumnId[], stored: readonly StoredAs[]): IlaHint {
  const at = columns.findIndex((id, i) => storeColumn(id, stored[i]).trouble !== null);
  const { name, rows, fits } = columnOf(columns[at]);
  const [first, second] = rows;
  const reason = {
    teks: `Isi seperti ${first} bukan untuk dijumlahkan dan bukan hari di kalender. Isinya cukup disimpan apa adanya, jadi teks.`,
    angka: `Dari isinya, ${first} dan ${second}, yang dibutuhkan jumlahnya: ${Number(first) + Number(second)}. Yang bisa dijumlahkan komputer hanya angka.`,
    tanggal: `Isinya hari di kalender, dan ${first} harus berada di depan ${second}. Urutan kalender hanya dikenal oleh tanggal.`,
  }[fits];
  return {
    explain: `Kolom “${name}” kamu simpan sebagai ${stored[at]}. ${reason}`,
    ask: "Isi kolom berikutnya perlu dijumlahkan, diurutkan, atau cukup disimpan apa adanya?",
  };
}

/** The columns that look like a number and are none. */
export function lookalikes(columns: readonly ColumnId[]): string {
  const names = columns.map(columnOf).filter(({ fits }) => fits === "teks").map(({ name }) => name.toLowerCase());
  return capital(names.join(" dan "));
}

/* ---------- Screen 3: Tari takes over ---------- */

export type TimeId = "day" | "month" | "year";
const TIME_LABELS: Readonly<Record<TimeId, string>> = {
  day: "Di akhir bulan",
  month: "Selama sebulan",
  year: "Sejak awal tahun",
};

export const TIME_IDS = Object.keys(TIME_LABELS) as readonly TimeId[];

/** How a number is written: 5, "lima", or only that there is something. */
type Way = "digits" | "words" | "exists";
const WAY_LABELS: Readonly<Record<Way, string>> = {
  words: "Tulis dengan huruf",
  exists: "Tulis ada atau tidak",
  digits: "Tulis dengan angka",
};
const WAYS = Object.keys(WAY_LABELS) as readonly Way[];

/** What to do with something that does not happen every month. */
interface Special {
  readonly label: string;
  /** What then stands in the table, and in the margin beside it. */
  readonly writes: string;
  readonly note?: string;
  /** Null for what the learner always did. */
  readonly harm: string | null;
}

type Amount = readonly [number, string];

interface BoatColumn {
  readonly name: string;
  readonly notes: readonly string[];
  readonly time: TimeId;
  /** What is counted for each time, and what Tari takes when the card does not say: the figure of last year. */
  readonly amounts: Readonly<Record<TimeId | "guess", Amount>>;
  readonly harm: (wrong: string, real: string) => string;
  /** Without it the rule is about how the number is written. */
  readonly special?: {
    readonly when: string;
    /** What the learner always did, word for word as in the notes. */
    readonly habit: string;
    readonly rules: readonly [Special, Special, Special];
    readonly guess: number;
  };
}

const BOATS = {
  rusak: {
    name: "Perahu rusak",
    notes: ["31 Juli, keliling dermaga: 3 perahu rusak.", "31 Agustus, keliling lagi: 4 perahu rusak."],
    time: "day",
    amounts: { day: [5, "lima"], month: [7, "tujuh"], year: [14, "empat belas"], guess: [2, "dua"] },
    harm: (wrong, real) => `Tukang datang untuk ${wrong} perahu, padahal yang rusak ${real}.`,
  },
  penyewa: {
    name: "Penyewa",
    notes: [
      "Karcis tanggal 1 sampai 31 Agustus kuhitung semua: 140 penyewa.",
      "Bulan Juni dermaganya tutup. Kotaknya kukosongkan, dan di pinggirnya kutulis: tutup.",
    ],
    time: "month",
    amounts: { day: [6, ""], month: [150, ""], year: [1210, ""], guess: [95, ""] },
    harm: (wrong, real) => `Pelampung disiapkan untuk ${wrong} orang, padahal penyewanya ${real}.`,
    special: {
      when: "Oktober, dermaga tutup",
      habit: "Kotaknya kukosongkan, dan di pinggirnya kutulis: tutup",
      rules: [
        { label: "Kalau tutup: tulis 0", writes: "0", harm: "Kantor membaca 0, dan mengira tidak ada yang mau naik perahu." },
        { label: "Kalau tutup: beri catatan", writes: "kosong", note: "tutup", harm: null },
        { label: "Kalau tutup: lewati saja", writes: "kosong", harm: "Kotaknya kosong, jadi kantor mengira Tari lupa mengisi." },
      ],
      guess: 0,
    },
  },
  uang: {
    name: "Uang sewa (ribu rupiah)",
    notes: [
      "Januari sampai Juli 4.200. Uang Agustus 600 kutambahkan, jadi untuk Agustus kutulis 4.800.",
      "Rombongan sekolah belum membayar. Uangnya belum kutulis.",
    ],
    time: "year",
    amounts: { day: [20, ""], month: [500, ""], year: [5300, ""], guess: [3900, ""] },
    harm: (wrong, real) => `Di laporan uangnya ${wrong} ribu rupiah, padahal di laci ada ${real} ribu.`,
    special: {
      when: "Oktober, ditulis dari 50 yang belum dibayar",
      habit: "Uangnya belum kutulis",
      rules: [
        { label: "Belum dibayar: tulis penuh", writes: "50", harm: "Di laporan ada 50 ribu yang belum ada di laci." },
        { label: "Belum dibayar: tulis separuh", writes: "25", harm: "Di laporan ada 25 ribu yang belum ada di laci." },
        { label: "Belum dibayar: tunggu dulu", writes: "0", harm: null },
      ],
      guess: 0,
    },
  },
  bensin: {
    name: "Bensin (liter)",
    notes: [
      "Struk tanggal 1 sampai 31 Agustus kujumlahkan: 210 liter.",
      "Bulan Juni mesinnya dilepas, dan semua perahu didayung. Kutulis 0.",
    ],
    time: "month",
    amounts: { day: [12, ""], month: [190, ""], year: [1640, ""], guess: [260, ""] },
    harm: (wrong, real) => `Bensin berikutnya dipesan ${wrong} liter, padahal yang habis ${real}.`,
    special: {
      when: "Oktober, perahunya didayung",
      habit: "Kutulis 0",
      rules: [
        { label: "Kalau didayung: tulis 0", writes: "0", harm: null },
        { label: "Kalau didayung: beri catatan", writes: "kosong", note: "didayung", harm: "Kotaknya kosong, jadi kantor masih menunggu angkanya." },
        { label: "Kalau didayung: lewati saja", writes: "kosong", harm: "Kotaknya kosong, jadi kantor mengira Tari lupa mengisi." },
      ],
      guess: 2,
    },
  },
  pelampung: {
    name: "Pelampung",
    notes: ["31 Juli, kuhitung di gudang: 42.", "31 Agustus, kuhitung lagi: 40. Yang robek kusisihkan, tidak ikut kuhitung."],
    time: "day",
    amounts: { day: [38, ""], month: [45, ""], year: [60, ""], guess: [52, ""] },
    harm: (wrong, real) => `Dermaga menerima ${wrong} penyewa sekaligus, padahal pelampungnya ${real}.`,
    special: {
      when: "Oktober, dihitung dari 3 yang robek",
      habit: "Yang robek kusisihkan, tidak ikut kuhitung",
      rules: [
        { label: "Yang robek: ikut dihitung", writes: "3", harm: "Tiga penyewa mendapat pelampung robek, dan pulang basah kuyup." },
        { label: "Yang robek: dihitung separuh", writes: "1,5", harm: "Di laporan ada setengah pelampung. Tidak ada yang mau memakainya." },
        { label: "Yang robek: tidak dihitung", writes: "0", harm: null },
      ],
      guess: 0,
    },
  },
  terbalik: {
    name: "Perahu terbalik",
    notes: ["Januari sampai Juli: 3 kali.", "Agustus 1 kali lagi, jadi untuk Agustus kutulis 4."],
    time: "year",
    amounts: { day: [0, "nol"], month: [2, "dua"], year: [6, "enam"], guess: [1, "satu"] },
    harm: (wrong, real) => `Kantor mengira perahunya terbalik ${wrong} kali, padahal ${real} kali.`,
  },
  jam: {
    name: "Jam sewa",
    notes: [
      "Semua jam sewa dari tanggal 1 sampai 31 Agustus kujumlahkan: 230.",
      "Ada yang menyewa setengah jam. Ia membayar satu jam, jadi kutulis 1.",
    ],
    time: "month",
    amounts: { day: [8, ""], month: [245, ""], year: [1900, ""], guess: [170, ""] },
    harm: (wrong, real) => `Tukang perahu dibayar untuk ${wrong} jam, padahal bekerja ${real} jam.`,
    special: {
      when: "Oktober, ditulis untuk sewa setengah jam",
      habit: "Ia membayar satu jam, jadi kutulis 1",
      rules: [
        { label: "Setengah jam: tulis 1", writes: "1", harm: null },
        { label: "Setengah jam: tulis 0,5", writes: "0,5", harm: "Uangnya untuk satu jam, laporannya setengah jam. Kasir mencari selisihnya sampai malam." },
        { label: "Setengah jam: lewati saja", writes: "kosong", harm: "Perahunya keluar, tetapi menurut laporan tetap diam di dermaga." },
      ],
      guess: 1,
    },
  },
  perahu: {
    name: "Perahu di dermaga",
    notes: [
      "31 Juli ada 12 perahu. 31 Agustus ada 14 perahu.",
      "Yang kita pinjam dari nagari sebelah kuhitung juga, karena ikut disewakan.",
    ],
    time: "day",
    amounts: { day: [13, ""], month: [17, ""], year: [21, ""], guess: [9, ""] },
    harm: (wrong, real) => `Tali disiapkan untuk ${wrong} perahu, padahal perahunya ${real}.`,
    special: {
      when: "Oktober, dihitung dari 2 pinjaman",
      habit: "Yang kita pinjam dari nagari sebelah kuhitung juga",
      rules: [
        { label: "Pinjaman: tidak dihitung", writes: "0", harm: "Dua perahu tidak kebagian tali, dan hanyut ke hilir." },
        { label: "Pinjaman: ikut dihitung", writes: "2", harm: null },
        { label: "Pinjaman: dihitung separuh", writes: "1", harm: "Satu perahu tidak kebagian tali, dan hanyut ke hilir." },
      ],
      guess: 0,
    },
  },
} satisfies Record<string, BoatColumn>;

export type BoatId = keyof typeof BOATS;

export function boatOf(id: BoatId): BoatColumn {
  return BOATS[id];
}

/** Two columns that differ in time and in rule. From one round to the next what is right changes, also its place. */
const BOAT_SETS: readonly (readonly BoatId[])[] = [
  ["rusak", "penyewa"],
  ["bensin", "uang"],
  ["terbalik", "perahu"],
  ["jam", "pelampung"],
];

export function boatsOf(round: number): readonly BoatId[] {
  return BOAT_SETS[round % BOAT_SETS.length];
}

/** What the learner wrote on the card for one column; null is left empty. The rule is its place in `rulesOf`. */
export interface CardEntry {
  readonly time: TimeId | null;
  readonly rule: number | null;
}

export const EMPTY_ENTRY: CardEntry = { time: null, rule: null };

export function timeLabel(time: TimeId): string {
  return TIME_LABELS[time];
}

export function rulesOf(id: BoatId): readonly string[] {
  return boatOf(id).special?.rules.map(({ label }) => label) ?? WAYS.map((way) => WAY_LABELS[way]);
}

export function rightEntry(id: BoatId): CardEntry {
  const { time, special } = boatOf(id);
  return { time, rule: special ? special.rules.findIndex(({ harm }) => harm === null) : WAYS.indexOf("digits") };
}

/** One box of the table: what Tari writes from the card, and what the learner always wrote. */
export interface TariBox {
  readonly when: string;
  readonly tari: string;
  readonly tariNote: string | null;
  readonly yours: string;
  readonly yourNote: string | null;
  /** What comes of it, and why Tari did so; null when both wrote the same. */
  readonly trouble: Outcome | null;
}

function writeAmount([value, word]: Amount, way: Way): string {
  if (way === "digits") return writeNumber(value);
  if (way === "words") return word;
  return value > 0 ? "ada" : "tidak ada";
}

const FOLLOWS = (label: string) => `Di kartumu tertulis “${label}”, dan Tari mengikutinya.`;

/** Tari knows nothing but the card. What is empty there she guesses. */
export function fillFromCard(id: BoatId, { time, rule }: CardEntry): readonly TariBox[] {
  const { amounts, time: rightTime, harm, special } = boatOf(id);
  // Without a word about it, she writes a number the way she speaks
  const way = special ? "digits" : rule === null ? "words" : WAYS[rule];
  const tari = writeAmount(amounts[time ?? "guess"], way);
  const yours = writeNumber(amounts[rightTime][0]);

  let trouble: Outcome | null = null;
  if (way !== "digits") {
    trouble = {
      label: way === "words" ? `Komputer tidak bisa menjumlahkan “${tari}”.` : `Di tabel hanya ada kata “${tari}”.`,
      why:
        rule === null
          ? "Cara menulisnya tidak ada di kartumu, jadi Tari menebak."
          : `${way === "exists" ? "Tidak ada yang tahu berapa. " : ""}${FOLLOWS(WAY_LABELS[way])}`,
    };
  } else if (time !== rightTime) {
    trouble = {
      label: harm(tari, yours),
      why: time === null ? "Waktunya tidak ada di kartumu, jadi Tari memakai angka tahun lalu." : FOLLOWS(TIME_LABELS[time]),
    };
  }
  const month: TariBox = { when: "September", tari, tariNote: null, yours, yourNote: null, trouble };
  if (!special) return [month];

  const chosen = special.rules[rule ?? special.guess];
  const right = special.rules[rightEntry(id).rule!];
  return [
    month,
    {
      when: special.when,
      tari: chosen.writes,
      tariNote: chosen.note ?? null,
      yours: right.writes,
      yourNote: right.note ?? null,
      trouble:
        chosen.harm === null
          ? null
          : { label: chosen.harm, why: rule === null ? "Aturannya tidak ada di kartumu, jadi Tari menebak." : FOLLOWS(chosen.label) },
    },
  ];
}

export function tariOutcome(boxes: readonly TariBox[]): Outcome | null {
  const troubles = boxes.flatMap(({ trouble }) => trouble ?? []);
  if (troubles.length === 0) return null;
  const [{ label, why }, ...others] = troubles;
  return { label, why: others.length === 0 ? why : `${why} ${others.length} kotak lain juga berbeda dari isianmu.` };
}

const TIME_PROOFS: Readonly<Record<TimeId, string>> = {
  day: "Catatanmu dihitung di satu hari, tanggal 31",
  month: "Catatanmu menghitung semua dari tanggal 1 sampai 31",
  year: "Catatanmu menambahkan Agustus ke jumlah sejak Januari",
};

/** About the box of the result card. The next try brings two other columns; numbers are always written in digits, so that is not said. */
export function tariHint(boats: readonly BoatId[], card: readonly CardEntry[]): IlaHint {
  const at = boats.findIndex((id, i) => fillFromCard(id, card[i]).some(({ trouble }) => trouble));
  const id = boats[at];
  const { time, rule } = card[at];
  const { name, notes, time: rightTime, special } = boatOf(id);
  const right = rightEntry(id).rule!;
  const aboutTime = special ? time !== rightTime : rule === right;

  let chosen = time === null ? null : TIME_LABELS[time];
  let reason = `${TIME_PROOFS[rightTime]}, jadi yang cocok “${TIME_LABELS[rightTime]}”`;
  if (!aboutTime) {
    chosen = rule === null ? null : rulesOf(id)[rule];
    reason = special
      ? `Di catatanmu tertulis “${special.habit}”, jadi yang cocok “${rulesOf(id)[right]}”`
      : `Di catatanmu cara menulis jumlahnya terlihat: “${withoutPoint(notes[0])}”`;
  }
  const did = chosen === null ? `${aboutTime ? "waktunya" : "aturannya"} kamu kosongkan` : `kamu memilih “${chosen}”`;
  return {
    explain: `Di kartu “${name}” ${did}. ${reason}. Tari hanya melihat kartumu, bukan catatanmu.`,
    ask: "Untuk kolom berikutnya, apa yang tertulis di catatanmu tentang waktu dan aturannya?",
  };
}

/* ---------- Screen 4: the metadata of the own data ---------- */

const MIN_VARIABLE_NAME_LENGTH = 4;
const MIN_LETTER_COUNT = 3;
const DISALLOWED_VARIABLE_NAMES = new Set([
  "test",
  "testing",
  "abcd",
  "asdf",
  "qwerty",
  "qwer",
  "xxxx",
  "nama",
  "data",
  "variabel",
  "kolom",
  "contoh",
]);

/** `value` is what is stored and what Pustaka shows; `label` is the everyday wording on the screen. */
export interface MetadataOption {
  readonly value: string;
  readonly label: string;
}

export function labelOf(options: readonly MetadataOption[], value: string): string {
  return options.find((option) => option.value === value)?.label ?? value;
}

export const REFERENSI_WAKTU_OPTIONS: readonly MetadataOption[] = [
  "Bulan pelaporan",
  "Triwulan berjalan",
  "Akhir semester",
  "Tahun berjalan",
].map((value) => ({ value, label: value }));

const TIPE_BULAT = "Numerik (bilangan bulat)";
const TIPE_DESIMAL = "Numerik (desimal)";
const TIPE_TEKS = "Teks / Kategori";

export const TIPE_DATA_OPTIONS: readonly MetadataOption[] = [
  { value: TIPE_BULAT, label: "Angka tanpa koma" },
  { value: TIPE_DESIMAL, label: "Angka dengan koma" },
  { value: TIPE_TEKS, label: "Teks" },
];

const ATURAN_NON_NEGATIF = "Nilai >= 0, sel kosong wajib diberi catatan";
const ATURAN_PERSEN = "Rentang 0 sampai 100 persen";
const ATURAN_KODE_WILAYAH = "Mengikuti kode wilayah resmi";
const ATURAN_DIGIT = "Jumlah digit tetap, sel kosong wajib diberi catatan";

export const ATURAN_VALIDASI_OPTIONS: readonly MetadataOption[] = [
  { value: ATURAN_NON_NEGATIF, label: "Paling kecil 0, kotak kosong diberi catatan" },
  { value: ATURAN_PERSEN, label: "Dari 0 sampai 100 persen" },
  { value: ATURAN_KODE_WILAYAH, label: "Harus ada di daftar kode wilayah" },
  { value: ATURAN_DIGIT, label: "Banyak digitnya tetap, kotak kosong diberi catatan" },
];

export const AKSES_UMUM_OPTIONS: readonly (MetadataOption & { readonly value: "Ya" | "Tidak" })[] = [
  { value: "Ya", label: "Ya, boleh dibuka umum" },
  { value: "Tidak", label: "Tidak, hanya untuk kantor" },
];

export interface VariableNameValidation {
  readonly valid: boolean;
  readonly trimmed: string;
  readonly reason: string | null;
}

export function validateNamaVariabel(raw: string): VariableNameValidation {
  const trimmed = raw.trim();
  const compact = trimmed.replace(/\s+/g, "");
  const refuse = (reason: string): VariableNameValidation => ({ valid: false, trimmed, reason });

  if (compact.length < MIN_VARIABLE_NAME_LENGTH) return refuse("Tulis minimal 4 huruf yang menggambarkan isi kolomnya.");
  const letters = compact.toLowerCase().match(/[a-z]/g) ?? [];
  if (letters.length < MIN_LETTER_COUNT) return refuse("Pakai minimal 3 huruf, bukan hanya angka atau tanda.");
  if (new Set(letters).size <= 1) return refuse("Isi dengan nama yang nyata, bukan huruf berulang.");
  if (DISALLOWED_VARIABLE_NAMES.has(compact.toLowerCase())) return refuse("Masih terlalu umum. Sebutkan apa yang dihitung di kolom ini.");
  return { valid: true, trimmed, reason: null };
}

type DatasetIdentity = Pick<DatakuState, "sector" | "name">;
export type PersonalDataAnswer = "ada" | "tidak-ada";

export const PERSONAL_DATA_OPTIONS: readonly { readonly value: PersonalDataAnswer; readonly label: string }[] = [
  { value: "ada", label: "Ada" },
  { value: "tidak-ada", label: "Tidak ada" },
];

/** What one row of the dataset stands for; every other dataset has one row per kecamatan. */
const ROW_GROUPS: Partial<Record<DatakuSector, string>> = {
  perizinan: "jenis izin",
  ketenagakerjaan: "tingkat pendidikan",
  keuangan: "jenis pendapatan",
};

/** The app knows the content of its example datasets only; a renamed Dataku is the learner's own. */
function isKnownDataset(dataset: DatasetIdentity): boolean {
  return dataset.name.trim() === DATAKU_SEEDS[dataset.sector].name;
}

export function needsPersonalDataAnswer(form: MetadataVariabelFields, dataset: DatasetIdentity): boolean {
  return form.aksesUmum === "Ya" && !isKnownDataset(dataset);
}

/** Every entry is there, the name says something, and an open dataset has been asked about personal data. */
export function canGiveCard(
  form: MetadataVariabelFields,
  dataset: DatasetIdentity,
  personalData: PersonalDataAnswer | null
): boolean {
  return (
    validateNamaVariabel(form.namaVariabel).valid &&
    Object.values(form).every((value) => value.trim() !== "") &&
    (!needsPersonalDataAnswer(form, dataset) || personalData !== null)
  );
}

export interface MetadataFormEvaluation {
  readonly status: "right" | "wrong" | "unjudged";
  readonly invalidField: keyof MetadataVariabelFields | null;
  /** What happens; only when something has to be repaired. */
  readonly label: string | null;
  readonly whyText: string;
  /** What may be stored; null when the card has to be repaired first. */
  readonly normalized: MetadataVariabelFields | null;
}

function wrongField(
  invalidField: keyof MetadataVariabelFields,
  label: string,
  whyText: string
): MetadataFormEvaluation {
  return { status: "wrong", invalidField, label, whyText, normalized: null };
}

function wrongTipeData(tipeData: string, unit: string): MetadataFormEvaluation {
  if (tipeData === TIPE_TEKS) {
    return wrongField("tipeData", "Totalnya tidak keluar.", `Tari menulis 120 ${unit} sebagai teks, dan teks tidak bisa dijumlahkan.`);
  }
  if (tipeData === TIPE_DESIMAL) {
    return wrongField("tipeData", `Tari menulis setengah ${unit}.`, `Kartumu membolehkan koma, padahal setengah ${unit} tidak pernah ada.`);
  }
  return wrongField(
    "tipeData",
    "Angka di belakang komanya hilang.",
    `Angka dalam ${unit} bisa berkoma, misalnya 120,5. Kartumu tidak membolehkannya.`
  );
}

function wrongAturan(aturan: string, unit: string, rowGroup: string): MetadataFormEvaluation {
  if (aturan === ATURAN_PERSEN) {
    return wrongField("aturanValidasi", "Isian Tari tertahan.", `Batas 100 menolak ${rowGroup} yang mencatat 120 ${unit}.`);
  }
  if (aturan === ATURAN_KODE_WILAYAH) {
    return wrongField("aturanValidasi", "Isian Tari tertahan.", "Penjaganya mencari kode wilayah, padahal kolom ini berisi angka hitungan.");
  }
  return wrongField(
    "aturanValidasi",
    "Isian berikutnya tertahan.",
    `120 punya tiga digit. Kalau banyak digitnya tetap, ${rowGroup} yang mencatat 8 ${unit} tidak bisa masuk.`
  );
}

function hasNumberLimitOnText({ tipeData, aturanValidasi }: MetadataVariabelFields): boolean {
  return tipeData === TIPE_TEKS && (aturanValidasi === ATURAN_NON_NEGATIF || aturanValidasi === ATURAN_PERSEN);
}

function findImpossiblePair(form: MetadataVariabelFields): string | null {
  if (hasNumberLimitOnText(form)) {
    return "Kolomnya teks, sedangkan aturannya memakai batas angka. Teks tidak punya yang paling kecil atau paling besar.";
  }
  if (form.tipeData !== TIPE_TEKS && form.aturanValidasi === ATURAN_KODE_WILAYAH) {
    return "Kolomnya angka hitungan, sedangkan aturannya mencari kode wilayah.";
  }
  return null;
}

/** Judges only the example datasets. Of a renamed one it says what cannot be, never that it is right. */
export function evaluateMetadataForm(
  form: MetadataVariabelFields,
  dataset: DatasetIdentity,
  personalData: PersonalDataAnswer | null
): MetadataFormEvaluation {
  const nameCheck = validateNamaVariabel(form.namaVariabel);
  if (!nameCheck.valid) return wrongField("namaVariabel", "Tari tidak tahu ini kolom apa.", nameCheck.reason!);
  const normalized: MetadataVariabelFields = { ...form, namaVariabel: nameCheck.trimmed };

  if (!isKnownDataset(dataset)) {
    const impossiblePair = findImpossiblePair(form);
    if (impossiblePair) return wrongField("aturanValidasi", "Penjaganya tidak bisa bekerja.", impossiblePair);
    if (form.aksesUmum === "Ya" && personalData !== "tidak-ada") {
      return wrongField(
        "aksesUmum",
        "Data warga terbaca oleh siapa saja.",
        "Di berkasmu ada nama, NIK, atau alamat. Data seperti itu wajib dilindungi, jadi kartunya belum disimpan."
      );
    }
    return {
      status: "unjudged",
      invalidField: null,
      label: null,
      whyText: "Nama data ini kamu tulis sendiri, jadi hanya berkas aslimu yang bisa memastikan isiannya. Cocokkan dengan satu berkas di kantormu.",
      normalized,
    };
  }

  const unit = DATAKU_SEEDS[dataset.sector].sampleUnit;
  const rowGroup = ROW_GROUPS[dataset.sector] ?? "kecamatan";
  const preset = getSectorMetadataPresets(dataset.sector);
  if (form.tipeData !== preset.tipeData) return wrongTipeData(form.tipeData, unit);
  if (form.aturanValidasi !== preset.aturanValidasi) return wrongAturan(form.aturanValidasi, unit, rowGroup);
  if (form.aksesUmum !== "Ya") {
    return wrongField(
      "aksesUmum",
      "Warga yang bertanya pulang tanpa jawaban.",
      `Tabel ini hanya berisi angka per ${rowGroup}, tanpa nama, NIK, atau alamat. Periksa lagi apakah memang harus ditutup.`
    );
  }
  return {
    status: "right",
    invalidField: null,
    label: null,
    whyText: `Tipe data dan aturannya cocok dengan isi kolomnya. Angka per ${rowGroup} ini boleh dibuka, karena tidak memuat data perorangan.`,
    normalized,
  };
}

/** The learner repairs the same card, so this asks for what decides and never names the entry that fits. */
export function ownHint(form: MetadataVariabelFields, field: keyof MetadataVariabelFields, unit: string): IlaHint {
  const type = labelOf(TIPE_DATA_OPTIONS, form.tipeData);
  if (field === "tipeData") {
    return {
      explain: `Di Tipe Data kamu memilih “${type}”. Pilihan itu berlaku untuk setiap baris di kolommu, dan juga untuk totalnya. Isi kolommu dihitung dalam ${unit}.`,
      ask: form.tipeData === TIPE_TEKS ? "Apakah isi semua barisnya perlu dijumlahkan?" : `Bisakah isinya setengah ${unit}?`,
    };
  }
  if (field === "aturanValidasi") {
    const rule = labelOf(ATURAN_VALIDASI_OPTIONS, form.aturanValidasi);
    if (hasNumberLimitOnText(form)) {
      return {
        explain: `Kamu memilih Tipe Data “${type}”, tetapi aturannya “${rule}”. Aturan itu membandingkan besar angka, sedangkan teks tidak punya besar.`,
        ask: "Isi kolommu angka yang dihitung, atau teks seperti nama dan kode?",
      };
    }
    return {
      explain: `Kamu memilih Tipe Data “${type}” dan Aturan Validasi “${rule}”. Penjaga mencocokkan setiap isian dengan aturan itu. Yang tidak cocok tertahan, walaupun isinya benar.`,
      ask: "Isian seperti apa saja yang harus bisa masuk ke kolommu?",
    };
  }
  const chosen = `Kamu memilih “${labelOf(AKSES_UMUM_OPTIONS, form.aksesUmum)}”`;
  if (form.aksesUmum === "Ya") {
    return {
      explain: `${chosen}, dan menjawab bahwa berkasnya memuat nama, NIK, atau alamat. Siapa pun yang membuka berkas itu jadi tahu keterangan tentang orang-orang di dalamnya.`,
      ask: "Selama nama, NIK, atau alamat masih ada di situ, siapa saja yang boleh membukanya?",
    };
  }
  return {
    explain: `${chosen}. Warga yang butuh angkanya jadi harus datang dan bertanya. Menutup data perlu alasan, misalnya karena di dalamnya ada keterangan tentang orang per orang.`,
    ask: "Dari tabelmu, bisakah orang tahu keterangan tentang satu warga?",
  };
}

/**
 * What Dataku holds after the card was given. A card that has to be repaired leaves the stored one as it is,
 * except that a file with personal data does not stay open from an earlier time.
 */
export function metadataToStore(
  dataku: Pick<DatakuState, "sector" | "name" | "metadataVariabel">,
  form: MetadataVariabelFields,
  personalData: PersonalDataAnswer | null
): MetadataVariabelFields {
  const { normalized } = evaluateMetadataForm(form, dataku, personalData);
  if (normalized) return normalized;
  const stored = dataku.metadataVariabel;
  return needsPersonalDataAnswer(stored, dataku) && personalData === "ada" ? { ...stored, aksesUmum: "" } : stored;
}

/** How many of the 13 entries in INDAH are written: at most the five of Standar Data and these five. */
export function countReady(standar: StandarDataFields, metadata: MetadataVariabelFields): number {
  return [...Object.values(standar), ...Object.values(metadata)].filter((value) => value.trim() !== "").length;
}

interface ExampleBox {
  readonly written: string;
  readonly note: string | null;
}

interface Example {
  readonly rows: readonly (ExampleBox & { readonly name: string })[];
  readonly total: ExampleBox;
  /** For the head of the column; null when it may hold anything. */
  readonly unit: string | null;
}

/** Two rows as Tari fills them in from the card: an ordinary one, and one that has not reported yet. */
export function fillExample(
  { tipeData, aturanValidasi }: MetadataVariabelFields,
  dataset: DatasetIdentity & Pick<DatakuState, "sampleUnit">
): Example {
  const isText = tipeData === TIPE_TEKS;
  // A text column of the learner's own may hold anything, so no count is put into it
  const ownText = isText && !isKnownDataset(dataset);
  const typed = ownText ? "contoh isian" : tipeData === TIPE_DESIMAL ? "120,5" : "120";
  let held: string | null = null;
  if (aturanValidasi === ATURAN_KODE_WILAYAH) held = "tidak ada di daftar kode wilayah";
  if (aturanValidasi === ATURAN_PERSEN && !isText) held = "lebih dari 100";
  const noted = aturanValidasi === ATURAN_NON_NEGATIF || aturanValidasi === ATURAN_DIGIT;
  const noTotal = ownText ? "tidak dijumlahkan" : isText ? "tidak keluar" : held ? "belum ada" : null;
  return {
    rows: [
      { name: "Sudah melapor", written: held ? "kosong" : typed, note: held ? `${typed} tertahan, ${held}` : null },
      { name: "Belum melapor", written: "kosong", note: noted ? "catatan: belum melapor" : "tanpa catatan, jadi dikira lupa" },
    ],
    total: { written: noTotal ? "kosong" : typed, note: noTotal },
    unit: ownText ? null : dataset.sampleUnit,
  };
}
