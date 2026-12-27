import { MONTHS } from "../beranda/period";
import type { IlaHint } from "./hint";

/**
 * Jenis Metadata. The learner acts on a figure without its explanation: a trophy and a new teacher,
 * a cake for the oldest, a truck in one of twelve months. Then they write how to read a figure, and
 * tell four guests where to look. Behind each table lie three folders, one for each kind of metadata.
 * Basis: `docs/kurikulum/modul-01-satu-data-indonesia.md` 2.2.2, `modul-03-proses-bisnis-statistik.md`
 * Table 5. Card: `docs/content/v3/21-jenis-metadata.md`.
 */

export const LESSON_61_TOTAL_STEPS = 5;

/** What happened, for the result card. Null stands for the right answer. */
export interface Outcome {
  readonly label: string;
  readonly why: string;
}

const COUNT_WORDS = ["", "Satu", "Dua", "Tiga", "Empat"];

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const withoutPoint = (text: string) => text.replace(/\.$/, "");

const BETTER = { low: "makin kecil, makin baik", high: "makin besar, makin baik" } as const;

/** Metadata kegiatan, variabel and indikator, under a plain name until the result tells the official one. */
export type FolderId = "collecting" | "columns" | "counting";
export const FOLDER_IDS: readonly FolderId[] = ["collecting", "columns", "counting"];
export const FOLDER_NAMES: Readonly<Record<FolderId, string>> = {
  collecting: "Cara mengumpulkannya",
  columns: "Arti kolomnya",
  counting: "Cara menghitungnya",
};
/** What a folder says: an entry and its text. */
export type Folders = Readonly<Record<FolderId, readonly (readonly [entry: string, text: string])[]>>;

/* ---------- Screen 1: a trophy and something to send ---------- */

export type SchoolThing = "teacher" | "book" | "computer" | "ball";

interface SchoolStory {
  readonly thing: SchoolThing;
  readonly measure: string;
  readonly unit: string;
  /** Which end of the figures is the good one. */
  readonly good: "low" | "high";
  /** From the best place to the one that needs help most. */
  readonly figures: readonly [number, number, number, number];
  readonly help: string;
  /** What the figure says about a place. */
  readonly fact: (figure: number) => string;
  /** The trophy went to the place that needs help most. */
  readonly absurd: (place: string) => string;
  /** Said by a better place, when the trophy went to another one. */
  readonly protest: string;
  /** The help went to another place than the one that needs it most. */
  readonly missed: string;
  readonly folders: Folders;
}

const KECAMATAN_LINE = ["Kecamatan", "Tempat sekolahnya berdiri, bukan rumah muridnya."] as const;

/** The good end stays for two rounds and then turns around: whoever just takes the other end the next time does not get through. */
const SCHOOL_STORIES: readonly SchoolStory[] = [
  {
    thing: "teacher",
    measure: "Murid per guru",
    unit: "orang",
    good: "low",
    figures: [12, 18, 24, 36],
    help: "guru baru",
    fact: (figure) => `satu guru mengajar ${figure} murid`,
    absurd: (place) => `Anak-anak di ${place} memegang piala di jendela.`,
    protest: "Sekolah yang kelasnya lebih longgar protes.",
    missed: "Kelas yang paling sesak masih menunggu guru.",
    folders: {
      collecting: [
        ["Kapan", "Bulan Juli, waktu tahun ajaran baru."],
        ["Di mana", "Semua SD di empat kecamatan ini."],
        ["Siapa yang mencatat", "Operator sekolah."],
      ],
      columns: [KECAMATAN_LINE, ["Murid per guru", "Angka bulat, satuannya orang."]],
      counting: [
        ["Rumus", "Semua murid dibagi semua guru."],
        ["Cara membacanya", "36 berarti satu guru mengajar 36 murid. Makin kecil, makin baik."],
      ],
    },
  },
  {
    thing: "computer",
    measure: "Murid per komputer",
    unit: "orang",
    good: "low",
    figures: [3, 5, 8, 14],
    help: "komputer baru",
    fact: (figure) => `${figure} murid berbagi satu komputer`,
    absurd: (place) => `Anak-anak di ${place} antre komputer sambil memegang piala.`,
    protest: "Sekolah yang antreannya lebih pendek protes.",
    missed: "Murid yang antreannya paling panjang masih antre.",
    folders: {
      collecting: [
        ["Kapan", "Tiga hari di bulan Oktober."],
        ["Di mana", "Ruang komputer semua SMP di empat kecamatan ini."],
        ["Siapa yang mencatat", "Penjaga ruang komputer."],
      ],
      columns: [KECAMATAN_LINE, ["Murid per komputer", "Angka bulat, satuannya orang."]],
      counting: [
        ["Rumus", "Semua murid dibagi semua komputer yang menyala."],
        ["Cara membacanya", "14 berarti 14 murid berbagi satu komputer. Makin kecil, makin baik."],
      ],
    },
  },
  {
    thing: "book",
    measure: "Buku per murid",
    unit: "buku",
    good: "high",
    figures: [9, 7, 4, 2],
    help: "kiriman buku",
    fact: (figure) => `tiap murid kebagian ${figure} buku`,
    absurd: (place) => `Di ${place}, pialanya berdiri di rak yang hampir kosong.`,
    protest: "Sekolah yang bukunya lebih banyak protes.",
    missed: "Murid yang bukunya paling sedikit masih menunggu.",
    folders: {
      collecting: [
        ["Kapan", "Satu minggu di bulan Februari."],
        ["Di mana", "Rak buku semua SD di empat kecamatan ini."],
        ["Siapa yang mencatat", "Guru piket."],
      ],
      columns: [KECAMATAN_LINE, ["Buku per murid", "Angka bulat, satuannya buku."]],
      counting: [
        ["Rumus", "Semua buku bacaan dibagi semua murid."],
        ["Cara membacanya", "2 berarti tiap murid kebagian 2 buku. Makin besar, makin baik."],
      ],
    },
  },
  {
    thing: "ball",
    measure: "Bola per sekolah",
    unit: "bola",
    good: "high",
    figures: [8, 5, 3, 1],
    help: "kiriman bola",
    fact: (figure) => `tiap sekolah punya ${figure} bola`,
    absurd: (place) => `Di ${place}, pialanya ditendang sebagai bola.`,
    protest: "Sekolah yang bolanya lebih banyak protes.",
    missed: "Sekolah yang bolanya paling sedikit masih menunggu.",
    folders: {
      collecting: [
        ["Kapan", "Hari Senin pertama di bulan Maret."],
        ["Di mana", "Lapangan semua SD di empat kecamatan ini."],
        ["Siapa yang mencatat", "Guru olahraga."],
      ],
      columns: [KECAMATAN_LINE, ["Bola per sekolah", "Angka bulat, satuannya bola."]],
      counting: [
        ["Rumus", "Semua bola yang tidak kempis dibagi semua sekolah."],
        ["Cara membacanya", "1 berarti tiap sekolah punya 1 bola. Makin besar, makin baik."],
      ],
    },
  },
];

const KECAMATAN = ["Sangir", "Pauh Duo", "Sungai Pagu", "Sangir Jujuan", "Sangir Balai Janggo", "Sangir Batang Hari"];
/** From the best (0) to the neediest (3), row by row. */
const RANK_ORDERS: readonly (readonly number[])[] = [
  [2, 0, 3, 1],
  [3, 1, 0, 2],
  [1, 3, 2, 0],
  [0, 2, 1, 3],
  [2, 3, 0, 1],
];

export interface SchoolPlace {
  readonly place: string;
  readonly rank: number;
  readonly figure: number;
}

export interface SchoolCase extends SchoolStory {
  readonly places: readonly SchoolPlace[];
}

export function schoolCaseOf(round: number): SchoolCase {
  const story = SCHOOL_STORIES[round % SCHOOL_STORIES.length];
  const places = RANK_ORDERS[round % RANK_ORDERS.length].map((rank, row) => ({
    place: KECAMATAN[(round + row) % KECAMATAN.length],
    rank,
    figure: story.figures[rank],
  }));
  return { ...story, places };
}

export type Gift = "trophy" | "help";
export const GIFTS: readonly Gift[] = ["trophy", "help"];
/** The row where each of them goes. */
export type Gifts = Readonly<Record<Gift, number | null>>;
export const NO_GIFTS: Gifts = { trophy: null, help: null };

/** One gift for one place: what lies there already comes back. */
export function giveTo(gifts: Gifts, gift: Gift, row: number | null): Gifts {
  const other: Gift = gift === "trophy" ? "help" : "trophy";
  return { ...gifts, [gift]: row, ...(row !== null && gifts[other] === row ? { [other]: null } : {}) };
}

export function schoolOutcome(current: SchoolCase, trophyRow: number, helpRow: number): Outcome | null {
  const { places, fact, absurd, protest, missed, help } = current;
  const [trophy, helped] = [places[trophyRow], places[helpRow]];
  const trophyFits = trophy.rank === 0;
  const helpFits = helped.rank === 3;
  if (trophyFits && helpFits) return null;
  const arrived = `${capital(help)} sampai di ${helped.place}`;
  if (trophyFits) {
    return { label: missed, why: `${arrived}, dan di sana ${fact(helped.figure)}. Pialanya sudah pas.` };
  }
  return {
    label: trophy.rank === 3 ? absurd(trophy.place) : `Piala di ${trophy.place} diprotes.`,
    why: [
      `Di sana ${fact(trophy.figure)}.`,
      protest,
      helpFits ? `${arrived}, dan itu pas.` : `${arrived}. ${missed}`,
    ].join(" "),
  };
}

/** About the gift of which the result card speaks. The next try brings another story. */
export function schoolHint({ places, measure, good, help }: SchoolCase, trophyRow: number, helpRow: number): IlaHint {
  const [gift, row, rank, whose] =
    places[trophyRow].rank === 0 ? [help, helpRow, 3, "yang paling membutuhkan"] : ["piala", trophyRow, 0, "yang terbaik"];
  const { place, figure } = places.find((one) => one.rank === rank)!;
  return {
    explain: `Kamu mengirim ${gift} ke ${places[row].place}, yang angkanya ${places[row].figure}. Untuk ${measure.toLowerCase()}, di map “${FOLDER_NAMES.counting}” tertulis “${capital(BETTER[good])}”. Jadi ${whose} ${place}, dengan ${figure}.`,
    ask: "Di tabel berikutnya, angka yang makin besar berarti makin baik atau makin buruk?",
  };
}

/* ---------- Screen 2: a cake for the oldest ---------- */

interface Resident {
  readonly name: string;
  readonly woman: boolean;
  /** What stands in the table. */
  readonly shown: number;
  readonly age: number;
}

const woman = (name: string, shown: number, age = shown): Resident => ({ name, woman: true, shown, age });
const man = (name: string, shown: number, age = shown): Resident => ({ name, woman: false, shown, age });

export interface CakeCase {
  /** Stands for an age that nobody knew when the table was made. */
  readonly code: number;
  readonly residents: readonly Resident[];
}

/** The oldest is second, third, first, first and second from the top: only the folder tells which. */
const CAKE_CASES: readonly CakeCase[] = [
  {
    code: 99,
    residents: [
      woman("Dahlia", 35), man("Hamzah", 66), woman("Rosna", 71), man("Yusri", 99, 23),
      man("Fauzan", 8), man("Burhan", 84), woman("Eli", 47), woman("Nurma", 52),
    ],
  },
  {
    code: 98,
    residents: [
      man("Wira", 98, 19), man("Syafri", 73), woman("Jamilah", 96), woman("Lena", 40),
      man("Ilham", 12), woman("Santi", 98, 27), woman("Asni", 61), man("Rusdi", 55),
    ],
  },
  {
    code: 88,
    residents: [
      woman("Yanti", 58), man("Bakri", 76), man("Gilang", 21), woman("Melati", 88, 31),
      woman("Nurbaya", 64), man("Heri", 33), man("Kasim", 91), woman("Putri", 9),
    ],
  },
  {
    code: 0,
    residents: [
      man("Zainal", 70), woman("Aminah", 99), man("Rafli", 0, 17), woman("Desi", 38),
      man("Munir", 87), woman("Tuti", 62), man("Arman", 45), woman("Salsa", 14),
    ],
  },
  {
    code: 97,
    residents: [
      woman("Ratih", 29), man("Ridho", 97, 22), woman("Halimah", 81), man("Anwar", 68),
      woman("Saodah", 95), man("Deri", 16), woman("Murni", 57), man("Taufik", 43),
    ],
  },
];

export function cakeCaseOf(round: number): CakeCase {
  return CAKE_CASES[round % CAKE_CASES.length];
}

export function cakeFolders({ code, residents }: CakeCase): Folders {
  return {
    collecting: [
      ["Kapan", "Akhir pekan pertama di bulan Maret."],
      ["Di mana", "Satu jorong, dari rumah ke rumah."],
      ["Siapa yang mencatat", "Kepala jorong dan dua pemuda."],
    ],
    columns: [
      ["Nama", "Nama panggilan sehari-hari."],
      ["Umur", `Umur dalam tahun. ${code} berarti umurnya tidak diketahui.`],
    ],
    counting: [
      ["Umur", "Tanggal didata dikurangi tanggal lahir, lalu dibulatkan ke bawah."],
      ["Banyak warga", `Satu baris dihitung satu orang, jadi ${residents.length} orang.`],
    ],
  };
}

export function isOldest({ residents }: CakeCase, row: number): boolean {
  return residents[row].age === Math.max(...residents.map(({ age }) => age));
}

export function cakeOutcome(current: CakeCase, row: number): Outcome | null {
  if (isOldest(current, row)) return null;
  const { name, woman: isWoman, shown, age } = current.residents[row];
  if (shown === current.code) {
    return {
      label: `Yang membuka pintu ${isWoman ? "seorang perempuan muda" : "seorang pemuda"}.`,
      why: `${name} baru berumur ${age} tahun. ${shown === 0 ? "Di kuenya tidak ada satu lilin pun." : `Di kuenya ada ${shown} lilin.`}`,
    };
  }
  return {
    label: `${name} meniup ${shown} lilin.`,
    why: "Di jorong ini ada yang lebih tua. Ia hanya mencium wangi kuenya dari jendela.",
  };
}

/** The next try brings another jorong, with another code. */
export function cakeHint(current: CakeCase, row: number): IlaHint {
  const { code, residents } = current;
  const { name, shown } = residents[row];
  const oldest = residents.find((_, i) => isOldest(current, i))!;
  const written = `di map “${FOLDER_NAMES.columns}” tertulis “${code} berarti umurnya tidak diketahui”`;
  return {
    explain:
      shown === code
        ? `Kamu mengantar kue ke ${name}, tetapi angka ${code} di barisnya bukan umur. ${capital(written)}. Umur tertinggi yang sungguhan ${oldest.age}, jadi kuenya untuk ${oldest.name}.`
        : `Kamu mengantar kue ke ${name}, yang berumur ${shown}. Di baris ${oldest.name} umurnya lebih tinggi, ${oldest.age}. Angka ${code} dilewati, karena ${written}.`,
    ask: "Di tabel berikutnya, angka mana yang bukan umur sungguhan?",
  };
}

/* ---------- Screen 3: one trip in one month ---------- */

export type TripThing = "durian" | "kite" | "angler" | "tent";

export interface TripCase {
  readonly thing: TripThing;
  readonly name: string;
  readonly unit: string;
  readonly count: number;
  /** The month in which the figure was collected, and the one on the calendar now. */
  readonly collected: number;
  readonly now: number;
  readonly plan: string;
  readonly vehicle: string;
  readonly people: string;
  /** How many there are one month beside the right one, and in every other month. */
  readonly near: number;
  readonly far: number;
  readonly emptyTrip: string;
  readonly nearTrip: string;
  readonly fullTrip: string;
  readonly folders: Folders;
}

const TRIP_CASES: readonly TripCase[] = [
  {
    thing: "durian",
    name: "Penjual durian",
    unit: "orang",
    count: 65,
    collected: 11,
    now: 5,
    plan: "Satu truk akan mengangkut kulit durian dari semua penjual. Truknya hanya datang sekali.",
    vehicle: "Truknya",
    people: "Penjualnya",
    near: 14,
    far: 3,
    emptyTrip: "Seekor kucing tidur di bak truknya sampai sore.",
    nearTrip: "Kulit duriannya hanya menutupi lantai bak.",
    fullTrip: "pulang penuh kulit durian",
    folders: {
      collecting: [
        ["Kapan", "Satu hari di bulan Desember."],
        ["Di mana", "Tiga pasar di Sangir."],
        ["Siapa yang mencatat", "Petugas pasar, sambil berjalan kaki."],
      ],
      columns: [["Penjual durian", "Orang yang menjual durian, di kios atau di tepi jalan. Satuannya orang."]],
      counting: [["Penjual durian", "Penjual di tiga pasar dijumlahkan: 30, 20, dan 15."]],
    },
  },
  {
    thing: "kite",
    name: "Pemain layang-layang",
    unit: "orang",
    count: 48,
    collected: 7,
    now: 3,
    plan: "Satu mobil tangga akan mengambil semua layang-layang yang tersangkut. Mobilnya hanya datang sekali.",
    vehicle: "Mobil tangganya",
    people: "Pemainnya",
    near: 11,
    far: 2,
    emptyTrip: "Seekor kucing tidur di atas mobilnya sampai sore.",
    nearTrip: "Layang-layang yang tersangkut bisa dibawa dengan satu tangan.",
    fullTrip: "pulang penuh layang-layang",
    folders: {
      collecting: [
        ["Kapan", "Satu sore di bulan Agustus."],
        ["Di mana", "Tiga lapangan di Sungai Pagu."],
        ["Siapa yang mencatat", "Pemuda nagari, dari pinggir lapangan."],
      ],
      columns: [["Pemain layang-layang", "Orang yang memegang benang, anak-anak atau dewasa. Satuannya orang."]],
      counting: [["Pemain layang-layang", "Pemain di tiga lapangan dijumlahkan: 20, 16, dan 12."]],
    },
  },
  {
    thing: "angler",
    name: "Pemancing di sungai",
    unit: "orang",
    count: 54,
    collected: 2,
    now: 11,
    plan: "Satu mobil es teh akan melayani semua pemancing. Mobilnya hanya datang sekali.",
    vehicle: "Mobil es tehnya",
    people: "Pemancingnya",
    near: 12,
    far: 2,
    emptyTrip: "Seekor kucing tidur di atas mobilnya sampai sore.",
    nearTrip: "Es tehnya masih banyak waktu mobilnya pulang.",
    fullTrip: "es tehnya habis",
    folders: {
      collecting: [
        ["Kapan", "Satu pagi di bulan Maret."],
        ["Di mana", "Dua tepi sungai di Pauh Duo."],
        ["Siapa yang mencatat", "Penjaga jembatan."],
      ],
      columns: [["Pemancing di sungai", "Orang yang membawa pancing, dapat ikan atau tidak. Satuannya orang."]],
      counting: [["Pemancing di sungai", "Pemancing di dua tepi sungai dijumlahkan: 30 dan 24."]],
    },
  },
  {
    thing: "tent",
    name: "Tenda di perkemahan",
    unit: "tenda",
    count: 36,
    collected: 6,
    now: 10,
    plan: "Satu truk akan mengantar kayu bakar untuk semua tenda. Truknya hanya datang sekali.",
    vehicle: "Truknya",
    people: "Tendanya",
    near: 9,
    far: 2,
    emptyTrip: "Seekor kucing tidur di atas kayunya sampai sore.",
    nearTrip: "Kayunya masih banyak waktu truknya pulang.",
    fullTrip: "kayunya habis",
    folders: {
      collecting: [
        ["Kapan", "Satu malam di bulan Juli."],
        ["Di mana", "Tiga tempat berkemah di Sangir Jujuan."],
        ["Siapa yang mencatat", "Penjaga perkemahan, dengan senter."],
      ],
      columns: [["Tenda di perkemahan", "Tenda yang sudah berdiri, besar atau kecil. Satuannya tenda."]],
      counting: [["Tenda di perkemahan", "Tenda di tiga tempat dijumlahkan: 14, 12, dan 10."]],
    },
  },
];

export function tripCaseOf(round: number): TripCase {
  return TRIP_CASES[round % TRIP_CASES.length];
}

/** How many are there in the month in which the vehicle comes. */
export function foundIn({ collected, count, near, far }: TripCase, month: number): number {
  const apart = Math.abs(month - collected);
  return { 0: count, 1: near }[Math.min(apart, 12 - apart)] ?? far;
}

export function tripOutcome(current: TripCase, month: number): Outcome | null {
  const { collected, name, count, vehicle, people, near, emptyTrip, nearTrip } = current;
  if (month === collected) return null;
  const found = foundIn(current, month);
  const only = found !== near ? "cuma" : (month + 1) % 12 === collected ? "baru" : "tinggal";
  return {
    label: `${vehicle} datang di bulan ${MONTHS[month]}. ${people} ${only} ${found}.`,
    why: `${found === near ? nearTrip : emptyTrip} ${name} tidak selalu ${count}.`,
  };
}

/** The next try brings another figure, counted in another month. */
export function tripHint(current: TripCase, month: number): IlaHint {
  const { count, people, folders } = current;
  const [[, when]] = folders.collecting;
  const counted = people.toLowerCase();
  return {
    explain: `Di map “${FOLDER_NAMES.collecting}” tertulis kapan angka ${count} dicatat: “${withoutPoint(when)}”. Di bulan itu ${counted} memang ${count}. Kamu memilih ${MONTHS[month]}, waktu ${counted} ${foundIn(current, month)}.`,
    ask: "Untuk angka berikutnya, di bulan apa pencatatannya dilakukan?",
  };
}

/* ---------- Screen 4: how to read a percentage ---------- */

export type ReadingPart = "meaning" | "direction" | "limit";
export const READING_PARTS: readonly ReadingPart[] = ["meaning", "direction", "limit"];
export const READING_PART_NAMES: Readonly<Record<ReadingPart, string>> = {
  meaning: "Artinya",
  direction: "Arah yang baik",
  limit: "Batasnya",
};

interface ReadingOption {
  readonly text: string;
  /** What the reader of this part does because of it. */
  readonly act: string;
}

interface ReadingStory {
  readonly name: string;
  readonly percent: number;
  readonly good: "low" | "high";
  /** What 100% would mean, and one of those whose figures are taken together. */
  readonly full: string;
  readonly one: string;
  readonly readers: Readonly<Record<ReadingPart, { readonly name: string; readonly plan: string }>>;
  readonly meaning: {
    /** Of 100, as a number, and per group. */
    readonly texts: readonly [string, string, string];
    readonly prepares: (amount: number) => string;
    readonly turnsOut: (amount: number) => string;
  };
  readonly direction: { readonly low: string; readonly high: string; readonly still: string };
  readonly limit: { readonly all: ReadingOption; readonly every: ReadingOption; readonly last: ReadingOption };
  readonly folders: Folders;
}

const READING_STORIES: readonly ReadingStory[] = [
  {
    name: "Telur pecah",
    percent: 10,
    good: "low",
    full: "semua telurnya pecah",
    one: "truk",
    readers: {
      meaning: { name: "Bu Nur", plan: "Bu Nur menunggu 500 telur dari dua truk. Ia mau menyiapkan gantinya." },
      direction: { name: "Pak Wen", plan: "Pak Wen mau memberi bonus kepada satu sopir." },
      limit: { name: "Pak Den", plan: "Pak Den mau menegur sopir yang ceroboh." },
    },
    meaning: {
      texts: ["Dari 100 telur, 10 pecah.", "Ada 10 telur yang pecah.", "Tiap truk memecahkan 10 telur."],
      prepares: (amount) => `Bu Nur menyiapkan ${amount} telur pengganti.`,
      turnsOut: (amount) => `Dari 500 telur, yang pecah ${amount}.`,
    },
    direction: {
      low: "Bonusnya untuk sopir yang telurnya paling utuh.",
      high: "Bonusnya untuk sopir yang telurnya paling banyak pecah.",
      still: "Bonusnya untuk sopir yang telurnya pecah 10%. Sopir yang telurnya utuh tidak dapat apa-apa.",
    },
    limit: {
      all: { text: "Ini angka empat truk digabung.", act: "Pak Den menanyakan angka tiap truk dulu, baru menegur." },
      every: { text: "Ini angka setiap truk.", act: "Pak Den menegur keempat sopir, juga yang telurnya utuh semua." },
      last: { text: "Ini angka truk yang terakhir datang.", act: "Pak Den menegur sopir yang terakhir datang. Telurnya utuh semua." },
    },
    folders: {
      collecting: [
        ["Kapan", "Satu minggu di bulan September."],
        ["Di mana", "Halaman pasar, waktu telurnya diturunkan."],
        ["Siapa yang mencatat", "Pemilik warung telur."],
      ],
      columns: [["Telur pecah", "Kulitnya retak, atau isinya sudah keluar."]],
      counting: [
        ["Rumus", "Telur pecah di empat truk dibagi semua telur di empat truk, dikali 100."],
        ["Cara membacanya", "Belum diisi."],
      ],
    },
  },
  {
    name: "Benih yang tumbuh",
    percent: 80,
    good: "high",
    full: "semua benihnya tumbuh",
    one: "kebun",
    readers: {
      meaning: { name: "Uni Lis", plan: "Uni Lis menanam 500 benih di dua kebun. Ia mau menyiapkan pot." },
      direction: { name: "Pak Jo", plan: "Pak Jo mau memberi hadiah kepada satu kebun." },
      limit: { name: "Bu Mia", plan: "Bu Mia mau mengganti tanah yang buruk." },
    },
    meaning: {
      texts: ["Dari 100 benih, 80 tumbuh.", "Ada 80 benih yang tumbuh.", "Tiap kebun menumbuhkan 80 benih."],
      prepares: (amount) => `Uni Lis menyiapkan ${amount} pot.`,
      turnsOut: (amount) => `Dari 500 benih, yang tumbuh ${amount}.`,
    },
    direction: {
      low: "Hadiahnya untuk kebun yang benihnya paling banyak mati.",
      high: "Hadiahnya untuk kebun yang paling hijau.",
      still: "Hadiahnya untuk kebun yang tumbuh 80%. Kebun yang tumbuh semua tidak dapat apa-apa.",
    },
    limit: {
      all: { text: "Ini angka empat kebun digabung.", act: "Bu Mia menanyakan angka tiap kebun dulu, baru mengganti tanahnya." },
      every: { text: "Ini angka setiap kebun.", act: "Bu Mia mengganti tanah keempat kebun, juga yang benihnya tumbuh semua." },
      last: { text: "Ini angka kebun yang terakhir ditanami.", act: "Bu Mia mengganti tanah kebun yang terakhir ditanami. Benihnya tumbuh semua." },
    },
    folders: {
      collecting: [
        ["Kapan", "Dua minggu setelah benihnya ditanam."],
        ["Di mana", "Kebun warga di Koto Parik Gadang Diateh."],
        ["Siapa yang mencatat", "Kelompok tani."],
      ],
      columns: [["Benih yang tumbuh", "Daun pertamanya sudah keluar dari tanah."]],
      counting: [
        ["Rumus", "Benih yang tumbuh di empat kebun dibagi semua benih di empat kebun, dikali 100."],
        ["Cara membacanya", "Belum diisi."],
      ],
    },
  },
  {
    name: "Balon meletus",
    percent: 20,
    good: "low",
    full: "semua balonnya meletus",
    one: "petugas",
    readers: {
      meaning: { name: "Mas Budi", plan: "Dua petugas meniup 500 balon untuk Mas Budi. Ia mau menyiapkan gantinya." },
      direction: { name: "Bu Ros", plan: "Bu Ros mau memberi hadiah kepada satu petugas." },
      limit: { name: "Pak Gun", plan: "Pak Gun mau mengganti pompa yang rusak." },
    },
    meaning: {
      texts: ["Dari 100 balon, 20 meletus.", "Ada 20 balon yang meletus.", "Tiap petugas meletuskan 20 balon."],
      prepares: (amount) => `Mas Budi menyiapkan ${amount} balon pengganti.`,
      turnsOut: (amount) => `Dari 500 balon, yang meletus ${amount}.`,
    },
    direction: {
      low: "Hadiahnya untuk petugas yang balonnya paling utuh.",
      high: "Hadiahnya untuk petugas yang balonnya paling banyak meletus. Para tetangga menutup telinga.",
      still: "Hadiahnya untuk petugas yang balonnya meletus 20%. Petugas yang balonnya utuh tidak dapat apa-apa.",
    },
    limit: {
      all: { text: "Ini angka empat petugas digabung.", act: "Pak Gun menanyakan angka tiap petugas dulu, baru mengganti pompanya." },
      every: { text: "Ini angka setiap petugas.", act: "Pak Gun mengganti pompa keempat petugas, juga yang balonnya utuh semua." },
      last: { text: "Ini angka petugas yang terakhir datang.", act: "Pak Gun mengganti pompa petugas yang terakhir datang. Balonnya utuh semua." },
    },
    folders: {
      collecting: [
        ["Kapan", "Sehari sebelum pesta nagari."],
        ["Di mana", "Halaman kantor wali nagari."],
        ["Siapa yang mencatat", "Panitia pesta."],
      ],
      columns: [["Balon meletus", "Balonnya pecah waktu ditiup atau waktu diikat."]],
      counting: [
        ["Rumus", "Balon meletus dari empat petugas dibagi semua balon dari empat petugas, dikali 100."],
        ["Cara membacanya", "Belum diisi."],
      ],
    },
  },
  {
    name: "Lampu hias menyala",
    percent: 90,
    good: "high",
    full: "semua lampunya menyala",
    one: "toko",
    readers: {
      meaning: { name: "Bu Eli", plan: "Bu Eli membeli 500 lampu di dua toko. Ia mau mengundang anak-anak untuk pawai." },
      direction: { name: "Pak Syaf", plan: "Pak Syaf mau berlangganan di satu toko." },
      limit: { name: "Pak Tam", plan: "Pak Tam mau menegur toko yang lampunya mati." },
    },
    meaning: {
      texts: ["Dari 100 lampu, 90 menyala.", "Ada 90 lampu yang menyala.", "Tiap toko punya 90 lampu menyala."],
      prepares: (amount) => `Bu Eli mengundang ${amount} anak, satu lampu untuk tiap anak.`,
      turnsOut: (amount) => `Dari 500 lampu, yang menyala ${amount}.`,
    },
    direction: {
      low: "Pak Syaf memilih toko yang lampunya paling banyak mati. Rumahnya gelap.",
      high: "Pak Syaf memilih toko yang lampunya paling banyak menyala.",
      still: "Pak Syaf memilih toko yang lampunya menyala 90%, bukan toko yang lampunya menyala semua.",
    },
    limit: {
      all: { text: "Ini angka empat toko digabung.", act: "Pak Tam menanyakan angka tiap toko dulu, baru menegur." },
      every: { text: "Ini angka setiap toko.", act: "Pak Tam menegur keempat toko, juga yang lampunya menyala semua." },
      last: { text: "Ini angka toko yang terakhir buka.", act: "Pak Tam menegur toko yang terakhir buka. Lampunya menyala semua." },
    },
    folders: {
      collecting: [
        ["Kapan", "Satu malam di bulan Januari."],
        ["Di mana", "Pasar malam di Sungai Pagu."],
        ["Siapa yang mencatat", "Panitia pawai."],
      ],
      columns: [["Lampu hias menyala", "Lampunya terang waktu dicoba satu kali."]],
      counting: [
        ["Rumus", "Lampu yang menyala dari empat toko dibagi semua lampu dari empat toko, dikali 100."],
        ["Cara membacanya", "Belum diisi."],
      ],
    },
  },
];

/** Where the right sentence of each part stands: never the same place in all three. */
const RIGHT_PLACES: readonly (readonly [number, number, number])[] = [
  [1, 2, 0],
  [2, 0, 1],
  [0, 1, 2],
];

export interface ReadingCase extends Pick<ReadingStory, "name" | "percent" | "good" | "full" | "one" | "readers" | "folders"> {
  readonly options: Readonly<Record<ReadingPart, readonly (ReadingOption & { readonly right: boolean })[]>>;
}

export function readingCaseOf(round: number): ReadingCase {
  const { name, percent, good, full, one, readers, meaning, direction, limit, folders } = READING_STORIES[round % READING_STORIES.length];
  // The percentage of 500, the number itself, and that number from each of two groups
  const amounts = [5 * percent, percent, 2 * percent];
  const [right, asNumber, perGroup] = meaning.texts.map((text, i): ReadingOption => ({
    text,
    act: `${meaning.prepares(amounts[i])} ${i === 0 ? "Jumlahnya pas." : meaning.turnsOut(amounts[0])}`,
  }));
  const [low, high]: readonly ReadingOption[] = [
    { text: "Makin kecil, makin baik.", act: direction.low },
    { text: "Makin besar, makin baik.", act: direction.high },
  ];
  const still = { text: `Paling baik tetap ${percent}%.`, act: direction.still };
  const places = RIGHT_PLACES[round % RIGHT_PLACES.length];
  const mixed = (part: number, rightOne: ReadingOption, others: readonly ReadingOption[]) => {
    const all = others.map((option) => ({ ...option, right: false }));
    all.splice(places[part], 0, { ...rightOne, right: true });
    return all;
  };
  return {
    name,
    percent,
    good,
    full,
    one,
    readers,
    folders,
    options: {
      meaning: mixed(0, right, [asNumber, perGroup]),
      direction: mixed(1, good === "low" ? low : high, [good === "low" ? high : low, still]),
      limit: mixed(2, limit.all, [limit.last, limit.every]),
    },
  };
}

/** The place of the sentence that was chosen for each part. */
export type Reading = Readonly<Record<ReadingPart, number | null>>;
export const EMPTY_READING: Reading = { meaning: null, direction: null, limit: null };

export function readingOutcome({ options }: ReadingCase, reading: Reading): Outcome | null {
  const misled = READING_PARTS.filter((part) => !options[part][reading[part] ?? 0].right).length;
  if (misled === 0) return null;
  return {
    label: `${COUNT_WORDS[misled]} orang bertindak di luar dugaan.`,
    why: "Mereka mengikuti persis apa yang kamu tulis.",
  };
}

/** About the first reader who was misled. The next try brings another figure, but the right kind of meaning and limit stays. */
export function readingHint({ percent, good, full, one, readers, options }: ReadingCase, reading: Reading): IlaHint {
  const part = READING_PARTS.find((id) => !options[id][reading[id] ?? 0].right)!;
  const wrote = `Kamu menulis “${withoutPoint(options[part][reading[part] ?? 0].text)}”`;
  const folder = `Di map “${FOLDER_NAMES.counting}”`;
  return {
    meaning: {
      explain: `${wrote}, seolah ${percent}% itu sebuah jumlah. ${folder}, rumusnya membagi dulu dengan semuanya, lalu dikali 100. Karena itu dari 500 jadinya ${5 * percent}.`,
      ask: "Di angka berikutnya, tanda persen berarti sekian dari tiap berapa?",
    },
    direction: {
      explain: `${wrote}. Kalau angkanya 100%, ${full}, dan kalau 0%, tidak satu pun. Orang tentu berharap angkanya mendekati ${good === "low" ? "0%" : "100%"}, jadi ${BETTER[good]}.`,
      ask: "Untuk angka berikutnya, orang berharap angkanya mendekati 0% atau 100%?",
    },
    limit: {
      explain: `${wrote}, dan ${readers.limit.name} bertindak menurut kalimat itu. ${folder}, rumusnya tidak menghitung satu ${one} saja. Angka satu ${one} bisa jauh dari ${percent}%.`,
      ask: "Di rumus berikutnya, siapa atau apa saja yang ikut dihitung?",
    },
  }[part];
}

/* ---------- Screen 5: four guests, one folder each ---------- */

interface Guest {
  readonly name: string;
  readonly question: string;
  readonly folder: FolderId;
  /** What they do with the answer, and without it. */
  readonly helped: string;
  readonly lost: string;
}

export interface GuestCase {
  /** The table that all four have in their hands. */
  readonly table: string;
  /** What a guest finds in each folder. */
  readonly found: Readonly<Record<FolderId, string>>;
  readonly guests: readonly [Guest, Guest, Guest, Guest];
}

const GUEST_CASES: readonly GuestCase[] = [
  {
    table: "Bioskop keliling",
    found: {
      collecting: "Dicatat penjaga karcis, minggu pertama bulan Mei tahun ini.",
      columns: "Film 1 film kartun, film 2 film hantu.",
      counting: "Kursi yang diduduki dibagi semua kursi. Makin besar, makin baik.",
    },
    guests: [
      {
        name: "Bu Ida",
        question: "Malam ini diputar film 2. Itu film apa?",
        folder: "columns",
        helped: "Bu Ida menitipkan anaknya di rumah nenek.",
        lost: "Bu Ida membawa anaknya yang berumur lima tahun. Ternyata film hantu.",
      },
      {
        name: "Pak Wen",
        question: "Kursi terisi 75%. Kabar baik atau kabar buruk?",
        folder: "counting",
        helped: "Pak Wen mentraktir semua petugasnya.",
        lost: "Pak Wen mengira itu kabar buruk, lalu membatalkan filmnya.",
      },
      {
        name: "Rika",
        question: "Ini penonton tahun ini atau tahun lalu?",
        folder: "collecting",
        helped: "Rika menulis tahunnya dengan benar di korannya.",
        lost: "Rika menulis “penonton tahun lalu” di korannya. Para penonton protes.",
      },
      {
        name: "Da Ison",
        question: "Penonton yang berdiri ikut masuk di 75% itu?",
        folder: "counting",
        helped: "Da Ison membawa tikar untuk penonton yang berdiri.",
        lost: "Da Ison mengira mereka sudah ikut, dan tidak membawa tikar.",
      },
    ],
  },
  {
    table: "Lomba burung berkicau",
    found: {
      collecting: "Dicatat panitia lomba, pagi hari di lapangan Pauh Duo.",
      columns: "K burung kenari, M burung murai.",
      counting: "Burung yang berkicau dibagi semua burung yang ikut, dikali 100.",
    },
    guests: [
      {
        name: "Pak Tam",
        question: "Burungnya berkicau waktu pagi atau malam?",
        folder: "collecting",
        helped: "Pak Tam datang pagi-pagi, dan lapangannya ramai kicauan.",
        lost: "Pak Tam datang tengah malam. Semua burungnya tidur.",
      },
      {
        name: "Bu Mai",
        question: "Yang berkicau 60%. Itu 60 dari berapa?",
        folder: "counting",
        helped: "Bu Mai tahu itu 60 dari tiap 100 burung.",
        lost: "Bu Mai mengira ada 60 burung, lalu membawa 60 sangkar. Burungnya cuma 20.",
      },
      {
        name: "Uni Eva",
        question: "Siapa yang menulis tabel ini? Saya mau meneleponnya.",
        folder: "collecting",
        helped: "Uni Eva menelepon panitia, dan langsung dijawab.",
        lost: "Uni Eva menelepon toko burung. Yang menjawab seekor beo.",
      },
      {
        name: "Pak Gun",
        question: "Burung saya kenari. Ia masuk K atau M?",
        folder: "columns",
        helped: "Pak Gun mendaftarkan kenarinya di K.",
        lost: "Pak Gun mendaftarkan kenarinya di M. Burungnya bersembunyi di antara murai.",
      },
    ],
  },
  {
    table: "Wahana pasar malam",
    found: {
      collecting: "Dicatat penjaga loket di Sangir, hari Minggu waktu libur sekolah.",
      columns: "A wahana untuk anak, D wahana untuk dewasa. TP berarti tutup.",
      counting: "Kursi yang diduduki dibagi semua kursi di wahana, dikali 100.",
    },
    guests: [
      {
        name: "Nek Ijah",
        question: "Cucu saya umur empat. Wahana D itu apa?",
        folder: "columns",
        helped: "Cucu Nek Ijah naik wahana A, dan minta tambah.",
        lost: "Cucu Nek Ijah naik wahana D. Nek Ijah ikut, dan berteriak paling keras.",
      },
      {
        name: "Mas Budi",
        question: "Di baris hari Rabu tertulis TP. Apa itu?",
        folder: "columns",
        helped: "Mas Budi datang hari Kamis dengan sepuluh keponakannya.",
        lost: "Mas Budi datang hari Rabu dengan sepuluh keponakannya. Semuanya tutup.",
      },
      {
        name: "Pak Yus",
        question: "Ramai sekali di sini. Itu hari apa?",
        folder: "collecting",
        helped: "Pak Yus datang hari Selasa, dan tidak perlu antre.",
        lost: "Pak Yus datang hari Minggu waktu libur. Ia antre sampai lampunya dimatikan.",
      },
      {
        name: "Bu Neli",
        question: "Yang di Pauh Duo ikut dicatat atau tidak?",
        folder: "collecting",
        helped: "Bu Neli menelepon ke Pauh Duo dulu sebelum berangkat.",
        lost: "Bu Neli mengira ikut, lalu berangkat ke Pauh Duo. Di sana wahananya sudah dibongkar.",
      },
    ],
  },
  {
    table: "Kereta kelinci",
    found: {
      collecting: "Dicatat sopirnya sendiri, setiap sore selama bulan Juni.",
      columns: "Harga dalam ribu rupiah. Rute 1 lewat pasar, rute 2 lewat sawah.",
      counting: "Kursi rusak dibagi semua kursi, dikali 100.",
    },
    guests: [
      {
        name: "Pak Zul",
        question: "Kursi rusak 10%. Itu 10 dari berapa?",
        folder: "counting",
        helped: "Pak Zul membawa 3 kursi baru untuk kereta dengan 30 kursi.",
        lost: "Pak Zul membawa 10 kursi baru. Yang rusak cuma 3 dari 30.",
      },
      {
        name: "Pak Leman",
        question: "Harganya tertulis 5. Lima rupiah?",
        folder: "columns",
        helped: "Pak Leman membayar lima ribu rupiah, lalu naik.",
        lost: "Pak Leman membawa lima rupiah. Sopirnya tertawa sampai sore.",
      },
      {
        name: "Bu Ros",
        question: "Ini catatan sopirnya atau catatan polisi?",
        folder: "collecting",
        helped: "Bu Ros berterima kasih kepada sopirnya.",
        lost: "Bu Ros berterima kasih ke kantor polisi. Polisinya bingung.",
      },
      {
        name: "Uni Rat",
        question: "Saya takut sawah. Rute 2 lewat mana?",
        folder: "columns",
        helped: "Uni Rat naik rute 1.",
        lost: "Uni Rat naik rute 2. Di tengah sawah ia memeluk sopirnya.",
      },
    ],
  },
];

export function guestCaseOf(round: number): GuestCase {
  return GUEST_CASES[round % GUEST_CASES.length];
}

/** The folder for each guest. */
export type Assignment = readonly (FolderId | null)[];
export const NOBODY_ASSIGNED: Assignment = [null, null, null, null];

export interface GuestResult {
  readonly name: string;
  readonly right: boolean;
  /** What stood in the folder they read. */
  readonly found: string;
  readonly act: string;
  readonly yours: FolderId;
  readonly real: FolderId;
}

export function guestResults({ found, guests }: GuestCase, assignment: Assignment): readonly GuestResult[] {
  return guests.map(({ name, folder, helped, lost }, i) => {
    const yours = assignment[i] ?? FOLDER_IDS[0];
    const right = yours === folder;
    return { name, right, found: found[yours], act: right ? helped : lost, yours, real: folder };
  });
}

export function guestsMissed(results: readonly GuestResult[]): string | null {
  const missed = results.filter(({ right }) => !right).length;
  return missed === 0 ? null : `${COUNT_WORDS[missed]} tamu pulang tanpa jawabannya.`;
}

const FOLDER_CONTENTS: Readonly<Record<FolderId, string>> = {
  collecting: "waktu, tempat, dan siapa yang mencatat",
  columns: "arti kode dan satuan di tabel",
  counting: "rumus dan cara membaca hasilnya",
};

/** About one guest with the wrong folder. The next try brings four others. */
export function folderHint({ name, yours, real }: GuestResult): IlaHint {
  return {
    explain: `Kamu memberi ${name} map “${FOLDER_NAMES[yours]}”, yang berisi ${FOLDER_CONTENTS[yours]}. Yang ditanyakan ${name} termasuk ${FOLDER_CONTENTS[real]}, dan itu dicatat di map “${FOLDER_NAMES[real]}”.`,
    ask: "Tamu berikutnya bertanya tentang pencatatannya, isi kolomnya, atau hitungannya?",
  };
}
