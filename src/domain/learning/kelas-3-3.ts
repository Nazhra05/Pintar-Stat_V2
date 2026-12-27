import type { IlaHint } from "./hint";
import { seededRandom, shuffled } from "./practice-queue";

/**
 * Keterangan Tabel. The learner sends carpenters by a table of somebody else, sends a table of their
 * own to three people, sends a table made from an old file, and asks a colleague who is leaving.
 * Basis: `docs/kurikulum/modul-02-kualitas-data.md`, Interpretabilitas. Card: `docs/content/v3/15-keterangan-tabel.md`.
 */

export const LESSON_33_TOTAL_STEPS = 4;

/** What happened, in one line and a sentence or two. */
export interface Outcome {
  readonly label: string;
  readonly why: string;
}

/** What one reader of the table does with it. */
export interface Reading extends Outcome {
  readonly right: boolean;
  readonly reader: string;
}

/** What is told about a table: above it, and the source below it. */
export type Part = "what" | "unit" | "time" | "source";
export const PARTS: readonly Part[] = ["what", "unit", "time", "source"];

export const COUNT_WORDS = ["", "Satu", "Dua", "Tiga", "Empat"] as const;

const sum = (numbers: readonly number[]) => numbers.reduce((total, one) => total + one, 0);

/* ---------- Screen 1: carpenters by the table of somebody else ---------- */

/** How a bridge is doing. The crew is needed where most of them are about to snap. */
export type Bridge = "fine" | "loose" | "worn" | "snapping";

export interface BridgeColumn {
  readonly letter: string;
  readonly meaning: string;
  readonly bridge: Bridge;
}

export interface BridgeCase {
  readonly columns: readonly [BridgeColumn, BridgeColumn, BridgeColumn];
  readonly rows: readonly (readonly [number, number, number])[];
  /** What the officer wrote while counting. */
  readonly note: string;
}

export const BRIDGE_PLACES = ["Sangir", "Sungai Pagu", "Pauh Duo", "Sangir Jujuan", "Sangir Batang Hari"] as const;

/**
 * The letter that everybody reads as the worst never is, and neither is the letter that was the
 * worst one round earlier.
 */
const BRIDGE_CASES: readonly BridgeCase[] = [
  {
    columns: [
      { letter: "B", meaning: "rusak berat", bridge: "snapping" },
      { letter: "S", meaning: "rusak sedang", bridge: "worn" },
      { letter: "R", meaning: "rusak ringan", bridge: "loose" },
    ],
    rows: [[2, 3, 14], [4, 6, 5], [12, 3, 1], [3, 2, 7], [1, 5, 2]],
    note: "Tiga hari keliling lima kecamatan. Yang rusak berat kutulis di B, yang sedang di S, yang ringan di R. Sepatuku masih basah.",
  },
  {
    columns: [
      { letter: "B", meaning: "baik", bridge: "fine" },
      { letter: "K", meaning: "kritis", bridge: "snapping" },
      { letter: "R", meaning: "renggang bautnya", bridge: "loose" },
    ],
    rows: [[5, 1, 3], [2, 3, 13], [4, 2, 6], [3, 11, 2], [14, 2, 1]],
    note: "Hujan terus minggu ini. B untuk yang baik, K untuk yang kritis, R untuk yang renggang bautnya. Payungku terbawa sungai.",
  },
  {
    columns: [
      { letter: "T", meaning: "tidak rusak", bridge: "fine" },
      { letter: "R", meaning: "rusak ringan", bridge: "loose" },
      { letter: "S", meaning: "sangat parah", bridge: "snapping" },
    ],
    rows: [[12, 4, 2], [6, 3, 1], [3, 15, 2], [4, 6, 3], [1, 2, 13]],
    note: "Jembatan terakhir kulewati sambil merangkak. T itu tidak rusak, R rusak ringan, S sangat parah. Besok aku minta libur.",
  },
  {
    columns: [
      { letter: "B", meaning: "baut longgar", bridge: "loose" },
      { letter: "A", meaning: "awas putus", bridge: "snapping" },
      { letter: "S", meaning: "siap dipakai", bridge: "fine" },
    ],
    rows: [[3, 2, 12], [2, 11, 1], [13, 1, 4], [6, 4, 3], [4, 3, 6]],
    note: "Seekor kambing ikut keliling dari pagi. B baut longgar, A awas putus, S siap dipakai. Kambingnya tidak mau menyeberang di A.",
  },
];

export function bridgeCaseOf(round: number): BridgeCase {
  return BRIDGE_CASES[round % BRIDGE_CASES.length];
}

/** The place in which this column has its highest number. */
export function mostIn({ rows }: BridgeCase, column: number): number {
  return rows.reduce((best, row, i) => (row[column] > rows[best][column] ? i : best), 0);
}

function snappingColumn({ columns }: BridgeCase): number {
  return columns.findIndex(({ bridge }) => bridge === "snapping");
}

/** Where the crew is needed. */
export function neediest(current: BridgeCase): number {
  return mostIn(current, snappingColumn(current));
}

const FOUND: Readonly<Record<Bridge, string>> = {
  fine: "Tukang tiba, jembatannya baik-baik saja.",
  loose: "Tukang tiba dengan tangga, yang lepas cuma baut.",
  worn: "Tukang tiba, papannya hanya goyang sedikit.",
  snapping: "Tukang tiba sebelum talinya putus.",
};

/** What the crew finds: the kind of bridge that this place has most of. */
export function crewOutcome(current: BridgeCase, place: number): Outcome & { readonly bridge: Bridge } {
  const row = current.rows[place];
  const most = row.indexOf(Math.max(...row));
  const { letter, meaning, bridge } = current.columns[most];
  const there = `${letter} di tabel itu artinya ${meaning}, dan di ${BRIDGE_PLACES[place]} ada ${row[most]}.`;
  const why =
    place === neediest(current)
      ? `${there} Hurufnya jelas bagi yang membuat tabel, tetapi pembacanya harus mencari dulu.`
      : `${there} Di kecamatan lain ${current.rows[neediest(current)][snappingColumn(current)]} jembatan hampir putus, dan di sana tidak ada tukang.`;
  return { bridge, label: FOUND[bridge], why };
}

/** For a crew in the wrong place. The next try brings a table with other letters. */
export function bridgeHint(current: BridgeCase, place: number): IlaHint {
  const column = snappingColumn(current);
  const { letter, meaning } = current.columns[column];
  const needed = neediest(current);
  return {
    explain: `Di Catatan petugas, huruf ${letter} berarti ${meaning}. Di ${BRIDGE_PLACES[place]}, yang kamu pilih, angka ${letter} hanya ${current.rows[place][column]}, sedangkan di ${BRIDGE_PLACES[needed]} ${current.rows[needed][column]}.`,
    ask: "Di tabel berikutnya, huruf mana yang berarti paling parah, dan dari mana kamu tahu?",
  };
}

/* ---------- Screen 2: your own table, read by three people ---------- */

/** A piece of the learner's own note. The last one helps nobody and hurts nobody. */
export type Phrase = Part | "extra";

export interface LampCase {
  /** Poles with dead lamps, in the order of `LAMP_PLACES`. */
  readonly poles: readonly [number, number, number];
  readonly words: Readonly<Record<Phrase, string>>;
}

export const LAMP_PLACES = ["Sangir", "Sungai Pagu", "Pauh Duo"] as const;
export const LAMPS_PER_POLE = 2;

const lampWords = (time: string, extra: string): LampCase["words"] => ({
  what: "lampu jalan yang mati",
  unit: `per tiang, 1 tiang ${LAMPS_PER_POLE} lampu`,
  time,
  source: "Dinas Perhubungan",
  extra,
});

const LAMP_CASES: readonly LampCase[] = [
  { poles: [40, 25, 15], words: lampWords("3 Agustus 2026", "payungku ketinggalan") },
  { poles: [20, 35, 45], words: lampWords("7 September 2026", "seekor kucing ikut keliling") },
  { poles: [30, 10, 20], words: lampWords("5 Oktober 2026", "kopinya tumpah di jalan") },
];

export function lampCaseOf(round: number): LampCase {
  return LAMP_CASES[round % LAMP_CASES.length];
}

/** The technician, the buyer and the writer: each acts on what is written on the table. */
export function lampReadings({ poles }: LampCase, written: readonly Phrase[]): readonly [Reading, Reading, Reading] {
  const has = (phrase: Phrase) => written.includes(phrase);
  const [most, least] = [Math.max(...poles), Math.min(...poles)];
  const darkest = LAMP_PLACES[poles.indexOf(most)];
  const total = sum(poles);
  const guesses = [has("time") ? null : "kira-kira tahun lalu", has("source") ? null : "kata teman"].filter(Boolean);
  return [
    has("what")
      ? { reader: "Teknisi", right: true, label: `Langsung ke ${darkest}.`, why: `${most} tiang di sana gelap.` }
      : {
          reader: "Teknisi",
          right: false,
          label: `Memanjat di ${LAMP_PLACES[poles.indexOf(least)]}.`,
          why: `Dikira ${least} itu yang menyala. Di ${darkest} ${most} tiang tetap gelap.`,
        },
    has("unit")
      ? {
          reader: "Bagian belanja",
          right: true,
          label: `Membeli ${total * LAMPS_PER_POLE} lampu.`,
          why: `Pas untuk ${total} tiang.`,
        }
      : {
          reader: "Bagian belanja",
          right: false,
          label: `Membeli ${total} lampu.`,
          why: `Satu tiang butuh ${LAMPS_PER_POLE}, jadi kurang ${total * (LAMPS_PER_POLE - 1)}.`,
        },
    guesses.length === 0
      ? { reader: "Penulis laporan", right: true, label: "Laporannya diterima.", why: "Waktu dan sumbernya tertulis." }
      : {
          reader: "Penulis laporan",
          right: false,
          label: "Laporannya kembali.",
          why: `Ia menulis: "${guesses.join(", ")}".`,
        },
  ];
}

/** The learner goes on with the same table, so this is about the first who guesses and does not quote the note. */
export function lampHint({ poles }: LampCase, written: readonly Phrase[]): IlaHint {
  const figures = `${poles[0]}, ${poles[1]} dan ${poles[2]}`;
  if (!written.includes("what")) {
    return {
      explain: `Teknisi mencari tempat paling gelap. Di tabelmu ada angka ${figures}, tetapi tidak tertulis itu lampu yang bagaimana, jadi ia memilih angka terkecil.`,
      ask: "Kata mana di Catatanmu yang menjelaskan lampu apa yang kamu hitung?",
    };
  }
  if (!written.includes("unit")) {
    return {
      explain: `Bagian belanja menjumlahkan ${figures}, lalu membeli satu lampu untuk tiap hitungan. Di tabelmu tidak tertulis angkanya dihitung per apa.`,
      ask: "Kata mana di Catatanmu yang menjelaskan cara menghitungnya?",
    };
  }
  const missing = [
    written.includes("time") ? null : "kapan lampunya dihitung",
    written.includes("source") ? null : "kantor mana yang punya angkanya",
  ].filter(Boolean);
  return {
    explain: `Penulis laporan harus menyebut waktu dan sumber angkanya. Di tabelmu tidak tertulis ${missing.join(" dan ")}, jadi ia hanya bisa menebak.`,
    ask: "Kata mana di Catatanmu yang menjawabnya?",
  };
}

/* ---------- Screen 3: a table made from an old file ---------- */

export interface CopyCase {
  readonly values: readonly [number, number, number];
  readonly note: string;
  /** What stands on the table now, and what a tap puts in its place. */
  readonly old: Readonly<Record<Part, string>>;
  readonly other: Readonly<Record<Part, string>>;
  /** The parts that do not belong to these numbers. */
  readonly stale: readonly Part[];
  /** What follows from the wrong subject and from the wrong unit; the other two are the same everywhere. */
  readonly wrong: Readonly<Record<"what" | "unit", Outcome>>;
  readonly right: Outcome;
}

export const COPY_PLACES = LAMP_PLACES;
const FIRE = "Dinas Pemadam Kebakaran";

const COPY_CASES: readonly CopyCase[] = [
  {
    values: [3, 1, 0],
    note: `Juli 2026. Mobil pemadam yang rusak, kuhitung satu per satu di tiga pos. Angkanya dari buku ${FIRE}.`,
    old: { what: "Mobil siap pakai", unit: "unit", time: "2025", source: FIRE },
    other: { what: "Mobil rusak", unit: "kali jalan", time: "2026", source: "Dinas Perhubungan" },
    stale: ["what", "time"],
    wrong: {
      what: {
        label: "Mobil baru parkir di Pauh Duo.",
        why: "Dikira di sana 0 mobil yang siap, padahal 0 yang rusak. Di Sangir 3 mobil masih mogok.",
      },
      unit: { label: "Montirnya tidak jadi berangkat.", why: "Dikira 3 itu berapa kali mobilnya jalan." },
    },
    right: {
      label: "Mobil baru tiba di Sangir.",
      why: "Di sana 3 mobil rusak. Keterangan yang lama lengkap, tetapi judul dan tahunnya milik angka lain.",
    },
  },
  {
    values: [6, 9, 4],
    note: `Juli 2026. Air yang habis untuk memadamkan api, kuhitung per tangki. Angkanya dari ${FIRE}.`,
    old: { what: "Air untuk memadamkan api", unit: "liter", time: "2026", source: FIRE },
    other: { what: "Air bersih untuk warga", unit: "tangki", time: "2025", source: "Dinas Perhubungan" },
    stale: ["unit"],
    wrong: {
      what: { label: "Warga datang membawa ember.", why: "Dikira airnya untuk mereka, padahal sudah habis dipakai memadamkan api." },
      unit: { label: "Yang disiapkan 19 liter, sebanyak satu galon.", why: "6, 9, dan 4 dikira liter, padahal tangki." },
    },
    right: {
      label: "19 tangki air siap dipakai.",
      why: "Keterangan yang lama lengkap, tetapi satuannya tidak cocok dengan angka ini.",
    },
  },
  {
    values: [8, 5, 2],
    note: "Juli 2026. Petugas pemadam yang sedang cuti, kuhitung per orang. Angkanya dari Bagian Kepegawaian.",
    old: { what: "Petugas yang siaga", unit: "orang", time: "2026", source: FIRE },
    other: { what: "Petugas yang cuti", unit: "hari", time: "2025", source: "Bagian Kepegawaian" },
    stale: ["what", "source"],
    wrong: {
      what: { label: "Jaga malam diserahkan ke Sangir.", why: "Dikira 8 orang siaga di sana, padahal kedelapannya sedang cuti." },
      unit: { label: "Tidak ada pengganti yang dipanggil.", why: "Dikira 8 itu banyaknya hari, padahal banyaknya orang." },
    },
    right: {
      label: "Petugas pengganti tiba di Sangir.",
      why: "Di sana 8 orang cuti. Keterangan yang lama lengkap, tetapi judul dan sumbernya milik angka lain.",
    },
  },
  {
    values: [120, 60, 30],
    note: `Juli 2026. Selang yang masih bagus, kuukur dengan meteran. Angkanya dari ${FIRE}.`,
    old: { what: "Selang yang masih bagus", unit: "gulung", time: "2025", source: "BPBD" },
    other: { what: "Selang yang bocor", unit: "meter", time: "2026", source: FIRE },
    stale: ["unit", "time", "source"],
    wrong: {
      what: { label: "Selang yang masih bagus dibuang.", why: "Semuanya dikira bocor." },
      unit: { label: "Truk besar datang menjemput selang.", why: "Dikira 120 gulung, padahal 120 meter. Muat di satu gerobak." },
    },
    right: {
      label: "Selangnya terangkut dengan satu gerobak.",
      why: "Di Sangir 120 meter. Keterangan yang lama lengkap, tetapi hanya judulnya yang cocok dengan angka ini.",
    },
  },
];

export function copyCaseOf(round: number): CopyCase {
  return COPY_CASES[round % COPY_CASES.length];
}

/** The text that stands on the table after the replacing of the learner. */
export function shownPart(current: CopyCase, part: Part, replaced: readonly Part[]): string {
  return (replaced.includes(part) ? current.other : current.old)[part];
}

/** Every part that does not belong to the numbers, with what somebody does because of it. */
export function copyMistakes(
  current: CopyCase,
  replaced: readonly Part[]
): readonly (Outcome & { readonly part: Part })[] {
  const outcomeOf = (part: Part): Outcome => {
    if (part === "time") return { label: "Tabelnya masuk map tahun lalu.", why: "Di rapat tidak ada yang membukanya." };
    if (part === "source") {
      return { label: `${shownPart(current, part, replaced)} ditelepon.`, why: "Di sana tidak ada yang tahu soal angka ini." };
    }
    return current.wrong[part];
  };
  return PARTS.filter((part) => current.stale.includes(part) !== replaced.includes(part)).map((part) => ({
    part,
    ...outcomeOf(part),
  }));
}

/** The first consequence is the headline, the others follow in the text. */
export function copyOutcome(current: CopyCase, replaced: readonly Part[]): Outcome | null {
  const [first, ...rest] = copyMistakes(current, replaced);
  if (!first) return null;
  return { label: first.label, why: [first.why, ...rest.map(({ label, why }) => `${label} ${why}`)].join(" ") };
}

const PART_NAMES: Readonly<Record<Part, string>> = { what: "Judul", unit: "Satuan", time: "Tahun", source: "Sumber" };

/** About the part in the headline. The next try brings another table. */
export function copyHint(current: CopyCase, replaced: readonly Part[]): IlaHint {
  const [{ part }] = copyMistakes(current, replaced);
  const fitting = (current.stale.includes(part) ? current.other : current.old)[part];
  return {
    explain: `${PART_NAMES[part]} di tabel yang kamu kirim “${shownPart(current, part, replaced)}”, ${
      replaced.includes(part) ? "hasil gantianmu" : "sisa dari berkas lama"
    }. Menurut Catatan hitungan, yang cocok dengan angkanya “${fitting}”.`,
    ask: "Di tabel berikutnya, mana yang berbeda dari catatannya: judul, satuan, tahun, atau sumber?",
  };
}

/* ---------- Screen 4: before Pak Hendra moves ---------- */

/** What a reader of the table needs: the four parts, and what the letter above a column means. */
export type Need = Part | "column";
export type Question = Need | "typist" | "file" | "meeting";

export const QUESTION_WORDS: Readonly<Record<Question, string>> = {
  what: "Yang dihitung ini apa?",
  unit: "Satuannya apa?",
  time: "Ini dihitung kapan?",
  source: "Angkanya dari mana?",
  column: "H itu artinya apa?",
  typist: "Siapa yang mengetik tabelnya?",
  file: "Berkasnya disimpan di mana?",
  meeting: "Tabel ini untuk rapat apa?",
};
export const MOST_QUESTIONS = 3;

export type Letter = "hilang" | "hidup" | "hampir mati" | "harus dipangkas";

export interface TreeCase {
  /** Planted, and the number under H, for each of `STREETS`. */
  readonly rows: readonly (readonly [number, number])[];
  readonly meaning: Letter;
  readonly time: string;
  /** Not on the table yet; the other two are. */
  readonly gaps: readonly [Need, Need, Need];
}

export const STREETS = ["Jalan Pasar", "Jalan Sekolah", "Jalan Puskesmas"] as const;

const TREE_CASES: readonly TreeCase[] = [
  { rows: [[10, 8], [12, 9], [8, 7]], meaning: "hilang", time: "5 Mei 2026", gaps: ["column", "time", "source"] },
  { rows: [[15, 12], [15, 12], [10, 8]], meaning: "hidup", time: "9 Juni 2026", gaps: ["column", "what", "unit"] },
  { rows: [[12, 8], [14, 7], [10, 5]], meaning: "harus dipangkas", time: "2 Maret 2026", gaps: ["unit", "time", "source"] },
  { rows: [[20, 8], [15, 6], [10, 4]], meaning: "hampir mati", time: "7 April 2026", gaps: ["column", "what", "time"] },
];

export function treeCaseOf(round: number): TreeCase {
  return TREE_CASES[round % TREE_CASES.length];
}

/** All trees that were planted, and all under H. */
export function treeTotals({ rows }: TreeCase): readonly [number, number] {
  return [sum(rows.map(([planted]) => planted)), sum(rows.map(([, h]) => h))];
}

/** The eight questions, in another order every round. */
export function questionsOf(round: number): readonly Question[] {
  return shuffled(Object.keys(QUESTION_WORDS) as Question[], seededRandom(3300 + round));
}

/** As it stands on the table, or as Pak Hendra writes it there. */
export function answerOf({ meaning, time }: TreeCase, question: Question): string {
  const answers: Readonly<Record<Question, string>> = {
    what: "Pohon peneduh di tepi jalan",
    unit: "batang",
    time,
    source: "Dinas Lingkungan Hidup",
    column: `H = ${meaning}`,
    typist: "Diketik Pak Hendra sendiri",
    file: "Berkasnya di laci kedua",
    meeting: "Untuk rapat hari Senin",
  };
  return answers[question];
}

const isNeed = (question: Question) => question === "column" || PARTS.includes(question as Part);

/** What stands on the table once the questions have been asked. */
export function knownNeeds({ gaps }: TreeCase, asked: readonly Question[]): readonly Need[] {
  return [...PARTS, "column" as const].filter((need) => !gaps.includes(need) || asked.includes(need));
}

/** Answers that have no place of their own: already on the table, or not about the table. */
export function idleAnswers({ gaps }: TreeCase, asked: readonly Question[]): readonly Question[] {
  return asked.filter((question) => !(gaps as readonly Question[]).includes(question));
}

/** What the letter leads to: with the answer of Pak Hendra, and with a guess. */
function letterOutcome(current: TreeCase, known: boolean): Outcome {
  const [planted, h] = treeTotals(current);
  const rest = planted - h;
  if (current.meaning === "hilang") {
    return known
      ? { label: `Menanam ${h} pohon lagi.`, why: `Dari ${planted} hilang ${h}, jadi tersisa ${rest}. Sekarang jalannya teduh.` }
      : { label: `Jalannya tinggal ${rest} pohon.`, why: `H dikira hidup, padahal hilang. Tidak ada yang menanam lagi.` };
  }
  if (current.meaning === "hidup") {
    return known
      ? { label: `Menanam ${rest} pohon lagi.`, why: `Dari ${planted} masih hidup ${h}. Sekarang lengkap lagi.` }
      : { label: "Jalannya jadi hutan.", why: `H dikira hilang, lalu ${h} pohon ditanam di sela yang masih hidup.` };
  }
  return known
    ? { label: `Menyiram ${h} pohon lebih dulu.`, why: "Yang hampir mati sekarang berdaun lagi." }
    : { label: `${h} pohon jadi kering.`, why: "H dikira hidup, padahal hampir mati. Tidak ada yang menyiramnya." };
}

const READERS: Readonly<Record<Need, string>> = {
  column: "Penggantinya",
  what: "Petugas kebun",
  unit: "Bagian belanja",
  time: "Penulis laporan",
  source: "Pemeriksa data",
};

/** A year later: the successor and two others open the table, each looking for one of the three gaps. */
export function yearLater(current: TreeCase, asked: readonly Question[]): readonly (Reading & { readonly need: Need })[] {
  const [planted] = treeTotals(current);
  const month = current.time.slice(current.time.indexOf(" ") + 1);
  const outcomes: Readonly<Record<Need, (known: boolean) => Outcome>> = {
    column: (known) => letterOutcome(current, known),
    what: (known) =>
      known
        ? { label: "Datang membawa gunting dahan.", why: "Tertulis bahwa yang ditanam pohon peneduh." }
        : { label: "Datang membawa keranjang panen.", why: "Dikira yang ditanam cabai, padahal pohon peneduh." },
    unit: (known) =>
      known
        ? { label: "Membeli pupuk yang pas.", why: `Cukup untuk ${planted} batang.` }
        : { label: "Membeli pupuk satu truk.", why: `Dikira ${planted} baris pohon, padahal ${planted} batang.` },
    time: (known) =>
      known
        ? { label: "Menghitung ulang dulu.", why: `Tertulis ${month}, jadi sudah setahun.` }
        : { label: "Memakainya sebagai angka 2027.", why: `Dikira baru dihitung, padahal dari ${month}.` },
    source: (known) =>
      known
        ? { label: "Menelepon satu kantor.", why: "Dinas Lingkungan Hidup langsung bisa menjawab." }
        : { label: "Menelepon tiga kantor.", why: "Tidak ada yang merasa menghitung. Ternyata Dinas Lingkungan Hidup." },
  };
  return current.gaps.map((need, i) => {
    const right = asked.includes(need);
    return { need, right, reader: i === 0 ? READERS.column : READERS[need], ...outcomes[need](right) };
  });
}

/** Null when every reader could go on. */
export function askingOutcome(current: TreeCase, asked: readonly Question[]): Outcome | null {
  const missed = yearLater(current, asked).filter(({ right }) => !right).length;
  if (missed === 0) return null;
  const idle = idleAnswers(current, asked);
  const written = idle.filter(isNeed).length;
  const useless = idle.length - written;
  return {
    label: missed === 1 ? "Satu orang harus menebak." : `${COUNT_WORDS[missed]} orang harus menebak.`,
    why: [
      written > 0 ? `${COUNT_WORDS[written]} jawaban Pak Hendra sebenarnya sudah tertulis di tabel.` : "",
      useless > 0 ? `${COUNT_WORDS[useless]} jawabannya tidak dipakai siapa pun.` : "",
    ]
      .filter(Boolean)
      .join(" "),
  };
}

const GAP_WORDS: Readonly<Record<Need, string>> = {
  column: "apa arti huruf H",
  what: "apa yang dihitung",
  unit: "apa satuannya",
  time: "kapan dihitungnya",
  source: "dari mana angkanya",
};

/** The first who had to guess, and a question that was spent on something else. The next try brings another table. */
export function treeHint(current: TreeCase, asked: readonly Question[]): IlaHint {
  const { need, reader } = yearLater(current, asked).find(({ right }) => !right)!;
  const [idle] = idleAnswers(current, asked);
  return {
    explain: `Jawaban “${answerOf(current, idle)}” ${
      isNeed(idle) ? "sudah tertulis di tabel sebelum kamu bertanya" : "tidak menjelaskan angka di tabel"
    }. Di tabel belum tertulis ${GAP_WORDS[need]}, dan itu tidak kamu tanyakan. Karena itu ${reader.toLowerCase()} harus menebak.`,
    ask: "Di tabel berikutnya, apa yang belum tertulis di atas atau di bawah angkanya?",
  };
}
