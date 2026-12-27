import { readNumber, writeNumber } from "./calculator";
import type { IlaHint } from "./hint";

/**
 * Akurasi. The learner orders boots from figures of which one is wrong and one only looks wrong,
 * visits the one pen whose figures are too neat, and decides for six figures whether to send them or
 * to ask first. Basis: `docs/kurikulum/modul-02-kualitas-data.md` chapter 2 (akurasi), 4.2 and
 * Gate 3 "Kewajaran Data". The modules give no limit for what counts as odd, so nothing here does.
 * Card: `docs/content/v3/23-akurasi.md`.
 */

export const LESSON_71_TOTAL_STEPS = 3;

/** What happened, for the result card. Null stands for the right answer. */
export interface Outcome {
  readonly label: string;
  readonly why: string;
}

const COUNT_WORDS = ["", "satu", "dua", "tiga", "empat", "lima", "enam"];

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const withoutPoint = (text: string) => text.replace(/\.$/, "");

/* ---------- Screen 1: boots for four kecamatan ---------- */

export const MOST_CALLS = 2;

/** Without `truth` this year's figure is right. */
interface BootsFigures {
  readonly last: number;
  readonly now: number;
  readonly truth?: number;
  /** What the source says; only for the two odd figures. */
  readonly said?: string;
  /** Why an odd figure is right after all. */
  readonly reason?: string;
}

const BOOTS_STORIES: readonly (readonly [BootsFigures, BootsFigures, BootsFigures, BootsFigures])[] = [
  [
    { last: 60, now: 62 },
    { last: 31, now: 330, truth: 130, said: "Bukan 330, tapi 130. Tahun ini petani dari semua nagari ikut mendaftar." },
    { last: 25, now: 48, said: "Benar 48. Tahun ini banyak sawah baru dibuka.", reason: "Sawah di sana memang bertambah." },
    { last: 54, now: 55 },
  ],
  [
    { last: 48, now: 50 },
    { last: 22, now: 210, said: "Benar 210. Tahun ini petani dari semua nagari ikut mendaftar.", reason: "Petani dari semua nagari memang ikut mendaftar." },
    { last: 36, now: 63, truth: 47, said: "Bukan 63, tapi 47. Ada 11 petani baru." },
    { last: 71, now: 70 },
  ],
  [
    { last: 84, now: 9, truth: 49, said: "Bukan 9, tapi 49. Yang lain pindah ke kebun kopi." },
    { last: 57, now: 59 },
    { last: 40, now: 22, said: "Benar 22. Banyak sawah sudah jadi kolam ikan.", reason: "Banyak sawah di sana memang sudah jadi kolam ikan." },
    { last: 66, now: 64 },
  ],
  [
    { last: 33, now: 34 },
    { last: 45, now: 81, truth: 58, said: "Bukan 81, tapi 58. Ada 13 petani baru." },
    { last: 52, now: 50 },
    { last: 66, now: 8, said: "Benar, cuma 8. Sawah yang lain masih menunggu saluran airnya diperbaiki.", reason: "Sawah yang lain memang belum dapat air." },
  ],
  [
    { last: 30, now: 53, said: "Benar 53. Kebun karetnya sudah jadi sawah.", reason: "Kebun karet di sana memang sudah jadi sawah." },
    { last: 61, now: 60 },
    { last: 37, now: 39 },
    { last: 44, now: 444, truth: 104, said: "Bukan 444, tapi 104. Dua nagari lagi ikut mendaftar." },
  ],
  [
    { last: 72, now: 27, truth: 62, said: "Bukan 27, tapi 62. Cuma 10 petani yang berhenti." },
    { last: 19, now: 170, said: "Benar 170. Tahun ini petani dari semua nagari ikut mendaftar.", reason: "Petani dari semua nagari memang ikut mendaftar." },
    { last: 55, now: 57 },
    { last: 46, now: 45 },
  ],
];

const KECAMATAN = [
  "Sangir",
  "Sangir Jujuan",
  "Pauh Duo",
  "Sungai Pagu",
  "Sangir Balai Janggo",
  "Sangir Batang Hari",
  "Koto Parik Gadang Diateh",
];

/** Which figures stand in which row. The first is the order of the card. */
const ROW_ORDERS = [
  [0, 1, 2, 3],
  [2, 0, 3, 1],
  [1, 3, 0, 2],
  [3, 2, 1, 0],
  [0, 2, 3, 1],
];

export interface BootsRow {
  readonly place: string;
  readonly last: number;
  readonly now: number;
  /** How many farmers there really are. */
  readonly truth: number;
  readonly said: string;
  readonly reason: string;
}

export type BootsCase = readonly BootsRow[];

export function bootsCaseOf(round: number): BootsCase {
  const story = BOOTS_STORIES[round % BOOTS_STORIES.length];
  return ROW_ORDERS[round % ROW_ORDERS.length].map((at, row) => {
    const { last, now, truth = now, said = `Benar, ${now}. Ada lagi?`, reason = "" } = story[at];
    return { place: KECAMATAN[(round + row) % KECAMATAN.length], last, now, truth, said, reason };
  });
}

/** Null while it is no whole number of pairs. */
export function pairsIn(text: string): number | null {
  const pairs = readNumber(text);
  return Number.isInteger(pairs) ? pairs : null;
}

export function bootsOutcome(current: BootsCase, pairs: readonly number[]): Outcome | null {
  const off = current.map((row, i) => ({ ...row, sent: pairs[i], extra: pairs[i] - row.truth })).filter(({ extra }) => extra !== 0);
  if (off.length === 0) return null;
  const arrived = ({ sent, truth }: (typeof off)[number]) => `${writeNumber(sent)} pasang untuk ${truth} petani.`;
  if (off.length > 1) {
    return {
      label: `Di ${COUNT_WORDS[off.length]} kecamatan jumlah sepatunya tidak pas.`,
      why: off.map((row) => `${row.place}: ${arrived(row)}`).join(" "),
    };
  }
  const [{ place, extra, reason }] = off;
  return {
    label:
      extra < 0
        ? `${-extra} petani di ${place} turun ke sawah tanpa sepatu bot.`
        : `${writeNumber(extra)} pasang sepatu bot di ${place} tidak ada kakinya.`,
    why: `Yang datang ${arrived(off[0])} ${reason}`.trim(),
  };
}

/** About the first row whose farmers did not get what they needed. The next try brings other figures. */
export function bootsHint(current: BootsCase, pairs: readonly number[], called: readonly number[]): IlaHint {
  const at = current.findIndex(({ truth }, i) => pairs[i] !== truth);
  const { place, last, now, truth, said, reason } = current[at];
  const ordered = `Untuk ${place} kamu memesan ${writeNumber(pairs[at])} pasang`;
  const [answer] = said.split(".");
  if (called.includes(at)) {
    return {
      explain: `${ordered}, padahal penyuluhnya sudah menjawab “${answer}”. Yang dikirim selalu angka di kolom “Tahun ini”. Jawaban di telepon baru dipakai setelah kamu menulisnya di kolom itu.`,
      ask: "Di pesanan berikutnya, sudah cocokkah angkamu dengan jawaban penyuluhnya?",
    };
  }
  const odd = truth !== now || reason !== "";
  return {
    explain: `${ordered} tanpa menelepon ke sana. Penyuluhnya bisa menjawab “${answer}”. ${
      odd
        ? `Kenapa angkanya berubah dari ${last} menjadi ${now}, hanya orang di sana yang tahu.`
        : `Dari ${last} menjadi ${now} itu perubahan yang biasa, jadi angkanya tidak perlu diganti.`
    }`,
    ask: "Di pesanan berikutnya, di baris mana jawaban penyuluh paling kamu butuhkan?",
  };
}

/* ---------- Screen 2: five pens, one visit ---------- */

export const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

export type PenState = "well" | "sick" | "away";

export interface Pen {
  readonly name: string;
  /** Liters of milk, one figure for each day. */
  readonly milk: readonly number[];
  readonly note?: string;
  /** What the visitor finds there. */
  readonly found: string;
  readonly state: PenState;
}

const WELL = "kambingnya sehat dan susunya masih hangat.";

const pen = (name: string, milk: readonly number[]): Pen => ({ name, milk, found: WELL, state: "well" });
/** What the visitor finds is what the note says already. */
const noted = (name: string, milk: readonly number[], note: string, found: string, state: PenState = "well"): Pen =>
  ({ name, milk, note, found, state });
const empty = (name: string, milk: readonly number[], note?: string): Pen => ({ name, milk, note, found: "", state: "away" });

export interface PenCase {
  readonly pens: readonly Pen[];
  /** What was too neat in the notebook of the empty pen, and how the keeper came to it. */
  readonly neat: string;
}

const PEN_CASES: readonly PenCase[] = [
  {
    pens: [
      pen("Kandang Bukit", [17, 19, 18, 16, 19, 20, 18]),
      noted("Kandang Surau", [23, 22, 24, 9, 8, 14, 21], "Kamis: kambingnya demam.", "kambingnya memang habis demam.", "sick"),
      pen("Kandang Sawah", [15, 13, 14, 16, 14, 13, 17]),
      empty("Kandang Sungai", [20, 20, 20, 20, 20, 20, 20]),
      pen("Kandang Hutan", [25, 27, 26, 28, 26, 24, 27]),
    ],
    neat: "Tujuh hari persis 20 liter. Penjaganya cuma menyalin angka kemarin.",
  },
  {
    pens: [
      empty("Kandang Sawah", [13, 14, 15, 16, 17, 18, 19]),
      noted("Kandang Hutan", [26, 25, 11, 12, 19, 24, 27], "Rabu: pintunya lepas, anak kambing minum duluan.", "pintunya memang baru diperbaiki."),
      pen("Kandang Sungai", [18, 20, 17, 19, 22, 21, 18]),
      noted("Kandang Bukit", [0, 0, 0, 0, 0, 0, 0], "Semua kambingnya bunting. Belum ada susu.", "semua kambingnya memang bunting."),
      pen("Kandang Surau", [22, 21, 24, 23, 21, 25, 22]),
    ],
    neat: "Tiap hari naik persis 1 liter. Penjaganya cuma menambah satu tiap pagi.",
  },
  {
    pens: [
      pen("Kandang Surau", [19, 17, 20, 19, 20, 18, 16]),
      noted("Kandang Sungai", [12, 13, 11, 14, 25, 27, 26], "Jumat: tiga kambing baru datang.", "memang ada tiga kambing baru."),
      pen("Kandang Bukit", [24, 26, 23, 25, 28, 24, 22]),
      pen("Kandang Sawah", [14, 16, 15, 13, 16, 14, 17]),
      empty("Kandang Hutan", [17, 22, 17, 22, 17, 22, 17], "Semua baik-baik saja."),
    ],
    neat: "Bergantian 17 dan 22, tujuh hari. Penjaganya cuma menulis dua angka itu bergiliran.",
  },
  {
    pens: [
      pen("Kandang Sawah", [17, 15, 18, 19, 16, 17, 14]),
      empty("Kandang Bukit", [28, 26, 24, 22, 20, 18, 16]),
      noted("Kandang Surau", [12, 12, 12, 12, 12, 12, 12], "Embernya cuma muat 12 liter. Sisanya untuk anak kambing.", "embernya memang cuma muat 12 liter."),
      pen("Kandang Hutan", [23, 24, 21, 22, 25, 23, 20]),
      noted("Kandang Sungai", [19, 20, 18, 17, 19, 7, 6], "Sabtu: kambingnya sakit perut, kebanyakan makan rambutan.", "kambingnya memang masih sakit perut.", "sick"),
    ],
    neat: "Tiap hari turun persis 2 liter. Penjaganya cuma mengurangi dua tiap pagi.",
  },
  {
    pens: [
      pen("Kandang Bukit", [21, 19, 22, 20, 21, 18, 23]),
      noted("Kandang Hutan", [0, 0, 0, 0, 0, 0, 0], "Kambingnya masih kecil. Belum ada susu.", "kambingnya memang masih kecil."),
      empty("Kandang Surau", [15, 15, 15, 15, 15, 15, 15], "Semua aman."),
      noted("Kandang Sungai", [14, 25, 27, 26, 28, 25, 27], "Selasa: dua kambing beranak, susunya banyak.", "memang ada dua kambing yang baru beranak."),
      pen("Kandang Sawah", [16, 14, 15, 17, 13, 16, 14]),
    ],
    neat: "Tujuh hari persis 15 liter. Penjaganya cuma menyalin angka kemarin.",
  },
];

export function penCaseOf(round: number): PenCase {
  return PEN_CASES[round % PEN_CASES.length];
}

export function penOutcome({ pens }: PenCase, visited: number): Outcome | null {
  const { name, note, found, state } = pens[visited];
  if (state === "away") return null;
  return {
    label: `Di ${name} ${found}`,
    why: `${note ? "Itu sudah tertulis di catatannya. " : ""}Sorenya, susu dari satu kandang lain tidak datang. Kambingnya ternyata sudah lama di kebun tetangga.`,
  };
}

/** Shows the figures of the empty pen, not what is wrong with them: that is the same every week. */
export function penHint({ pens }: PenCase, visited: number): IlaHint {
  const { name, milk, note } = pens[visited];
  const missed = pens.find(({ state }) => state === "away")!;
  const seen = note
    ? `padahal keadaannya sudah tertulis: “${withoutPoint(note)}”`
    : `yang susunya kadang naik dan kadang turun, antara ${Math.min(...milk)} dan ${Math.max(...milk)} liter`;
  return {
    explain: `Kamu ke ${name}, ${seen}. Yang kosong ternyata ${missed.name}, dengan catatan ${missed.milk.slice(0, -1).join(", ")}, dan ${missed.milk.at(-1)} liter.`,
    ask: "Di minggu berikutnya, angka kandang mana yang tidak seperti hasil menakar susu?",
  };
}

/* ---------- Screen 3: six figures, one afternoon ---------- */

export type Topic = "landslide" | "road" | "birth" | "water" | "coffee" | "teacher" | "library" | "tourist" | "cow";
export type Choice = "send" | "ask";
export const CHOICE_NAMES: Readonly<Record<Choice, string>> = { send: "Kirim", ask: "Tanya dulu" };

interface TopicTexts {
  readonly who: string;
  /** A good figure was sent. */
  readonly used: string;
  /** Asked about a figure like every other year. */
  readonly bothered: string;
}

const TOPICS: Readonly<Record<Topic, TopicTexts>> = {
  landslide: {
    who: "Petugas BPBD",
    used: "BPBD memakai angkanya untuk memasang rambu.",
    bothered: "Petugas BPBD turun dari bukit untuk mengangkat teleponmu.",
  },
  road: {
    who: "Petugas jalan",
    used: "Truk aspalnya tahu harus ke mana.",
    bothered: "Petugas jalan berhenti mengaspal untuk mengangkat teleponmu.",
  },
  birth: {
    who: "Bidan",
    used: "Bidan memakai angkanya untuk memesan vaksin.",
    bothered: "Bidan keluar dari ruang bersalin untuk mengangkat teleponmu.",
  },
  water: {
    who: "Petugas air",
    used: "Petugas air tahu berapa rumah yang harus dialiri.",
    bothered: "Petugas air meninggalkan pipa yang bocor untuk mengangkat teleponmu.",
  },
  coffee: {
    who: "Petugas pasar",
    used: "Penjual gula tahu berapa warung yang harus didatangi.",
    bothered: "Petugas pasar menghitung lagi, sambil minum segelas kopi di tiap warung.",
  },
  teacher: {
    who: "Kepala sekolah",
    used: "Kabupaten tahu berapa guru yang mengajar.",
    bothered: "Kepala sekolah meninggalkan kelas yang ribut untuk mengangkat teleponmu.",
  },
  library: {
    who: "Penjaga perpustakaan",
    used: "Perpustakaan membeli kursi yang cukup.",
    bothered: "Penjaga perpustakaan menjawab sambil berbisik. Semua pembaca menoleh.",
  },
  tourist: {
    who: "Penjaga loket",
    used: "Penjaga loket menyiapkan karcis yang cukup.",
    bothered: "Antrean di loket makin panjang karena penjaganya mengangkat teleponmu.",
  },
  cow: {
    who: "Mantri hewan",
    used: "Mantri hewan membawa obat yang cukup.",
    bothered: "Mantri hewan menjawab sambil memegang ekor sapi.",
  },
};

/** An odd figure without an explanation: what follows from sending it, and what the source finds. */
interface Unexplained {
  readonly real: number;
  readonly sent: string;
  readonly asked: string;
}

export interface Figure {
  readonly topic: Topic;
  readonly name: string;
  readonly last: number;
  readonly now: number;
  readonly percent?: boolean;
  readonly note?: string;
  readonly open?: Unexplained;
}

const COPIED = "Angka tahun lalu ternyata tersalin.";

const FIGURE_CASES: readonly (readonly Figure[])[] = [
  [
    { topic: "landslide", name: "Longsor di Pauh Duo", last: 2, now: 14, note: "Laporan BPBD: hujan lebat sepanjang November." },
    {
      topic: "road", name: "Jalan mantap di Sangir Jujuan", last: 65, now: 84, percent: true, note: "Tahun ini tidak ada perbaikan jalan.",
      open: { real: 64, sent: "Truk aspalnya pergi ke kecamatan lain.", asked: "Petugas jalan membuka catatannya." },
    },
    { topic: "birth", name: "Kelahiran", last: 412, now: 398 },
    {
      topic: "water", name: "Pelanggan air bersih", last: 1250, now: 1250,
      open: { real: 1410, sent: `${COPIED} 160 rumah baru tidak ikut dihitung, dan airnya cuma menetes.`, asked: COPIED },
    },
    { topic: "coffee", name: "Warung kopi", last: 40, now: 44 },
    {
      topic: "teacher", name: "Guru SD di Sungai Pagu", last: 210, now: 21,
      open: { real: 212, sent: "Satu bus guru pengganti datang. Kursinya tidak cukup.", asked: "Kepala sekolah menghitung lagi di daftar hadirnya." },
    },
  ],
  [
    { topic: "teacher", name: "Guru SD di Sangir", last: 205, now: 211 },
    { topic: "cow", name: "Sapi", last: 640, now: 655 },
    {
      topic: "landslide", name: "Longsor di Sangir Balai Janggo", last: 3, now: 15,
      open: { real: 5, sent: "Sepuluh alat berat datang ke jalan yang mulus.", asked: "Satu longsor ternyata dilaporkan berkali-kali." },
    },
    { topic: "road", name: "Jalan mantap di Pauh Duo", last: 62, now: 81, percent: true, note: "Tiga ruas jalan diaspal bulan Juni." },
    {
      topic: "library", name: "Pengunjung perpustakaan", last: 3470, now: 3470,
      open: { real: 3820, sent: `${COPIED} Buku baru tidak jadi dibeli, dan tiga orang membaca satu buku.`, asked: COPIED },
    },
    { topic: "water", name: "Pelanggan air bersih", last: 1180, now: 1236 },
  ],
  [
    {
      topic: "birth", name: "Kelahiran", last: 405, now: 215,
      open: { real: 415, sent: "Vaksinnya cukup untuk 215 bayi. 200 bayi masih mengantre.", asked: "Bidan membuka buku kelahirannya." },
    },
    {
      topic: "tourist", name: "Pengunjung air terjun", last: 5200, now: 9800,
      open: {
        real: 9800,
        sent: "Semua orang bertanya kenapa ramai sekali. Kamu tidak bisa menjawab.",
        asked: "Penjaga loket tertawa. Air terjunnya masuk video yang ditonton banyak orang.",
      },
    },
    { topic: "water", name: "Pelanggan air bersih", last: 980, now: 980, note: "Tahun ini sambungan baru memang ditutup." },
    {
      topic: "coffee", name: "Warung kopi", last: 44, now: 440,
      open: { real: 46, sent: "Penjual gula datang dengan sepuluh truk.", asked: "Petugas pasar membuka catatannya." },
    },
    { topic: "teacher", name: "Guru SD di Sungai Pagu", last: 196, now: 140, note: "56 guru pindah ke SMP baru." },
    {
      topic: "road", name: "Jalan mantap di Sangir", last: 70, now: 49, percent: true, note: "Tahun ini tidak ada jalan yang rusak.",
      open: { real: 71, sent: "Truk aspalnya datang ke jalan yang masih mulus.", asked: "Dua ruas jalan ternyata lupa dihitung." },
    },
  ],
  [
    {
      topic: "teacher", name: "Guru SD di Sangir", last: 188, now: 1880,
      open: { real: 191, sent: "Kabupaten menyewa bus untuk 1.880 guru. Hampir semuanya pulang kosong.", asked: "Kepala sekolah menghitung lagi di daftar hadirnya." },
    },
    { topic: "road", name: "Jalan mantap di Sungai Pagu", last: 66, now: 68, percent: true },
    { topic: "coffee", name: "Warung kopi", last: 52, now: 20, note: "Pasarnya dibangun ulang, 32 warung tutup." },
    {
      topic: "birth", name: "Kelahiran", last: 377, now: 377,
      open: { real: 402, sent: `${COPIED} 25 bayi tidak kebagian selimut.`, asked: COPIED },
    },
    { topic: "tourist", name: "Pengunjung air terjun", last: 7100, now: 7350 },
    {
      topic: "cow", name: "Sapi", last: 655, now: 65,
      open: { real: 668, sent: "Rumput datang untuk 65 sapi. Yang lain cuma memandangimu.", asked: "Mantri hewan membuka catatannya." },
    },
  ],
  [
    {
      topic: "water", name: "Pelanggan air bersih", last: 1465, now: 1465,
      open: { real: 1520, sent: `${COPIED} 55 rumah baru tidak ikut dihitung, dan airnya cuma menetes.`, asked: COPIED },
    },
    { topic: "tourist", name: "Pengunjung air terjun", last: 4100, now: 8300, note: "Ada festival durian di sana bulan Januari." },
    { topic: "library", name: "Pengunjung perpustakaan", last: 3470, now: 3560 },
    { topic: "landslide", name: "Longsor sekabupaten", last: 21, now: 22 },
    {
      topic: "coffee", name: "Warung kopi", last: 47, now: 74,
      open: { real: 51, sent: "Penjual gula membawa gula untuk 74 warung. Sisanya dikerubungi semut.", asked: "Petugas pasar membuka catatannya." },
    },
    { topic: "birth", name: "Kelahiran", last: 398, now: 520, note: "Mulai tahun ini klinik swasta ikut dihitung." },
  ],
];

export function figureCaseOf(round: number): readonly Figure[] {
  return FIGURE_CASES[round % FIGURE_CASES.length];
}

export type Choices = readonly (Choice | null)[];
export const NOTHING_CHOSEN: Choices = Array(6).fill(null);

export function writeFigure({ percent }: Figure, value: number): string {
  return `${writeNumber(value)}${percent ? "%" : ""}`;
}

export interface FigureResult {
  readonly figure: Figure;
  readonly yours: Choice;
  readonly fits: Choice;
  readonly act: string;
}

function whatHappened(figure: Figure, yours: Choice): string {
  const { topic, note, now, open } = figure;
  const { who, used, bothered } = TOPICS[topic];
  if (open) {
    const real = open.real === now ? "Angkanya memang" : "Yang benar";
    return `${yours === "ask" ? open.asked : open.sent} ${real} ${writeFigure(figure, open.real)}.`;
  }
  if (yours === "send") return used;
  return note ? `${who} membacakan catatan yang sudah ada di mejamu.` : `${bothered} Angkanya memang ${writeFigure(figure, now)}.`;
}

export function figureResults(figures: readonly Figure[], choices: Choices): readonly FigureResult[] {
  return figures.map((figure, i) => {
    const yours = choices[i] ?? "send";
    return { figure, yours, fits: figure.open ? "ask" : "send", act: whatHappened(figure, yours) };
  });
}

/** What the result card says. Null when every figure was handled as it needed. */
export function figuresOutcome(results: readonly FigureResult[]): string | null {
  const wrong = results.filter(({ yours, fits }) => yours !== fits);
  if (wrong.length === 0) return null;
  if (results.every(({ yours }) => yours === "ask")) return "Tidak ada lagi yang mengangkat teleponmu.";
  const unasked = wrong.filter(({ yours }) => yours === "send").length;
  const needless = wrong.length - unasked;
  const parts = [
    unasked ? `${COUNT_WORDS[unasked]} angka janggal terkirim tanpa ditanya` : "",
    needless ? `${COUNT_WORDS[needless]} orang repot tanpa perlu` : "",
  ].filter(Boolean);
  return `${capital(parts.join(", dan "))}.`;
}

/** An odd figure that was sent goes first, as on the result card. The next try brings six others. */
export function figureHint(results: readonly FigureResult[]): IlaHint {
  const { figure, yours, fits } =
    results.find((one) => one.yours === "send" && one.fits === "ask") ?? results.find((one) => one.yours !== one.fits)!;
  const { name, last, now, note, open } = figure;
  const change =
    last === now
      ? `Angkanya persis sama dengan tahun lalu, ${writeFigure(figure, now)}`
      : `Angkanya berubah dari ${writeFigure(figure, last)} menjadi ${writeFigure(figure, now)}`;
  let reason = "perubahan yang biasa dari tahun ke tahun";
  if (note) reason = `${open ? "padahal tertulis" : "dan sebabnya sudah tertulis:"} “${withoutPoint(note)}”`;
  else if (open) reason = "dan tidak tertulis kenapa";
  const so = fits === "ask" ? "Karena itu orangnya perlu ditanya dulu" : "Jadi angkanya bisa langsung dikirim";
  return {
    explain: `Untuk “${name}” kamu memilih “${CHOICE_NAMES[yours]}”. ${change}, ${reason}. ${so}.`,
    ask: "Di antara angka berikutnya, mana yang janggal dan belum tertulis sebabnya?",
  };
}
