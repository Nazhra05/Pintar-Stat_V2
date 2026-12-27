import { readNumber, writeNumber } from "./calculator";
import type { IlaHint } from "./hint";

/**
 * Produsen Data dan Walidata. The learner sends their table around and has to send a correction
 * after it, checks three tables at Diskominfo, repairs their own table that came back, and finds out
 * for three complaints at once who has to put the figure right.
 * Basis: `docs/kurikulum/modul-01-satu-data-indonesia.md` 3.2 and 4.3.
 * Card: `docs/content/v3/16-produsen-data-dan-walidata.md`.
 */

export const LESSON_41_TOTAL_STEPS = 4;

/** What happened, for the result card. Null stands for the right answer. */
export interface Outcome {
  readonly label: string;
  readonly why: string;
}

export const PLACES = ["Sangir", "Sungai Pagu", "Pauh Duo"] as const;
/** One figure for each of the places. */
type Figures = readonly [number, number, number];

const COUNT_WORDS = ["", "Satu", "Dua", "Tiga"];

function capital(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** People and wheelchairs come whole. NaN while nothing is filled in. */
export function readWhole(text: string): number {
  return Math.round(readNumber(text));
}

/* ---------- Screen 1: three people ask for your table ---------- */

export type Asker = "bappeda" | "camat" | "yayasan";
export type Receiver = Asker | "diskominfo";
export const RECEIVERS: readonly Receiver[] = ["bappeda", "camat", "yayasan", "diskominfo"];
export const RECEIVER_NAMES: Readonly<Record<Receiver, string>> = {
  bappeda: "Bappeda",
  camat: "Camat",
  yayasan: "Yayasan",
  diskominfo: "Diskominfo",
};
/** The one whose old copy can be seen best comes first. */
const ASKERS: readonly Asker[] = ["yayasan", "bappeda", "camat"];

export interface ShareCase {
  readonly figures: Figures;
  /** The place that turns out to need more, and how many. */
  readonly late: number;
  readonly real: number;
}

const SHARE_CASES: readonly ShareCase[] = [
  { figures: [12, 8, 5], late: 2, real: 9 },
  { figures: [6, 11, 9], late: 0, real: 10 },
  { figures: [10, 4, 7], late: 1, real: 9 },
  { figures: [8, 13, 6], late: 2, real: 11 },
  { figures: [7, 10, 5], late: 0, real: 12 },
];

export function shareCaseOf(round: number): ShareCase {
  return SHARE_CASES[round % SHARE_CASES.length];
}

/** Who holds a copy of their own has passed it on before the correction comes. */
function askerReads(to: readonly Receiver[], asker: Asker): "copy" | "portal" | "nothing" {
  if (to.includes(asker)) return "copy";
  return to.includes("diskominfo") ? "portal" : "nothing";
}

function holdersOf(to: readonly Receiver[]): readonly Asker[] {
  return ASKERS.filter((asker) => askerReads(to, asker) === "copy");
}

/** The wheelchairs on the truck for the place of the late note; null while the truck has not left. */
export function truckLoad({ figures, late, real }: ShareCase, to: readonly Receiver[]): number | null {
  return { copy: figures[late], portal: real, nothing: null }[askerReads(to, "yayasan")];
}

/** "asking" before the table is sent, "late" when the note has come, "done" after the correction. */
export type SharePhase = "asking" | "late" | "done";

const WISHES: Readonly<Record<Receiver, string>> = {
  bappeda: "Untuk rencana belanja",
  camat: "Untuk rapat kecamatan",
  yayasan: "Untuk sopir truknya",
  diskominfo: "Untuk portal",
};

/** What stands under a receiver on the stage. */
export function receiverWords(current: ShareCase, to: readonly Receiver[], receiver: Receiver, phase: SharePhase): string {
  if (phase === "asking") return WISHES[receiver];
  const { figures, late, real } = current;
  const shown = phase === "late" ? figures[late] : real;
  if (receiver === "diskominfo") return to.includes(receiver) ? `Di portal: ${shown}` : "Belum menerima tabel";
  const reads = askerReads(to, receiver);
  if (reads === "portal") return `Membaca portal: ${shown}`;
  if (reads === "nothing") return "Masih menunggu tabel";
  if (phase === "late") return "Sudah menerima tabel";
  return {
    bappeda: `Belanja memakai ${figures[late]}`,
    camat: `Dibacakan di rapat: ${figures[late]}`,
    yayasan: `Sopir membawa ${figures[late]}`,
  }[receiver];
}

export function shareOutcome({ figures, late, real }: ShareCase, to: readonly Receiver[]): Outcome | null {
  const place = PLACES[late];
  const old = figures[late];
  const consequence: Readonly<Record<Asker, Outcome>> = {
    yayasan: {
      label: `${real - old} orang di ${place} pulang tanpa kursi roda.`,
      why: "Yayasan sudah meneruskan tabel pertamamu ke sopir truk.",
    },
    bappeda: {
      label: `Kursi roda yang dibelanjakan kurang ${real - old}.`,
      why: "Bappeda sudah memakai tabel pertamamu untuk belanja.",
    },
    camat: {
      label: `Di rapat kecamatan, ${place} masih ${old}.`,
      why: "Camat sudah membacakan tabel pertamamu.",
    },
  };
  const holders = holdersOf(to);
  if (holders.length === 0) return null;
  const waiting = ASKERS.filter((asker) => askerReads(to, asker) === "nothing").map((asker) =>
    asker === "bappeda" ? RECEIVER_NAMES.bappeda : asker
  );
  return {
    label: consequence[holders[0]].label,
    why: [
      ...holders.map((asker) => consequence[asker].why),
      "Perbaikanmu baru sampai sesudahnya.",
      ...(waiting.length > 0 ? [`${capital(waiting.join(" dan "))} masih menunggu.`] : []),
    ].join(" "),
  };
}

/** About the asker of whom the result card speaks. The next try brings other figures. */
export function shareHint({ figures, late, real }: ShareCase, to: readonly Receiver[]): IlaHint {
  return {
    explain: `${RECEIVER_NAMES[holdersOf(to)[0]]} memegang salinan dengan angka ${figures[late]} untuk ${PLACES[late]}. Waktu angka ${real} menyusul, salinan itu sudah terpakai. Portal berbeda: isinya selalu angka terakhir yang diterima Diskominfo.`,
    ask: "Kalau angkanya berubah lagi, siapa yang masih memegang angka lama?",
  };
}

/* ---------- Screen 2: three tables on the desk of Diskominfo ---------- */

export type Decision = "publish" | "fix" | "return";
export const DECISIONS: readonly Decision[] = ["publish", "fix", "return"];
export function decisionWords(office: string): Readonly<Record<Decision, string>> {
  return { publish: "Terbitkan", fix: "Isi sendiri di sini", return: `Tanyakan ke ${office}` };
}

interface TableBase {
  readonly office: string;
  readonly title: string;
  readonly figures: Figures;
  /** The place with the figure that decides. */
  readonly at: number;
}

/** Two sheets of the register, typed behind each other: 12 and 7 became 127. */
interface GluedTable extends TableBase {
  readonly kind: "glued";
  readonly unit: string;
  readonly sheets: readonly [number, number];
  readonly item: string;
  readonly people: string;
}

export type Goods = "fish" | "asphalt" | "rice" | "water";

/** Counted by the thousand; in the head of the column the place of the unit is empty. */
interface UnitlessTable extends TableBase {
  readonly kind: "unitless";
  readonly goods: Goods;
  readonly small: string;
  readonly large: string;
  /** What too little of it looks like. */
  readonly scene: (amount: string) => string;
}

/** Looks odd, and the note in its own row says why. */
interface ExplainedTable extends TableBase {
  readonly kind: "explained";
  readonly unit: string;
  readonly note: string;
  readonly onTime: string;
  readonly delayed: string;
}

export type DeskTable = GluedTable | UnitlessTable | ExplainedTable;

/** Two numbers of the register typed behind each other. */
export function gluedFigure([first, second]: readonly [number, number]): number {
  return Number(`${first}${second}`);
}

const DESK_CASES: readonly (readonly [DeskTable, DeskTable, DeskTable])[] = [
  [
    {
      kind: "glued", office: "Dinas Sosial", title: "Kebutuhan kursi roda", unit: "buah",
      figures: [14, 9, 127], at: 2, sheets: [12, 7], item: "kursi roda", people: "orang",
    },
    {
      kind: "unitless", office: "Dinas Perikanan", title: "Pesanan benih ikan", goods: "fish",
      figures: [25, 40, 30], at: 1, small: "ekor", large: "ribu ekor",
      scene: (amount) => `Kolam besar diisi ${amount} benih ikan.`,
    },
    {
      kind: "explained", office: "Dinas Perhubungan", title: "Bus sekolah", unit: "unit",
      figures: [3, 2, 0], at: 2, note: "Belum ada bus.",
      onTime: "Jadwal bus sekolah tayang tepat waktu.",
      delayed: "Jadwal bus telat, anak-anak menunggu di halte.",
    },
  ],
  [
    {
      kind: "explained", office: "Dinas Perpustakaan", title: "Peminjam buku", unit: "orang",
      figures: [2, 140, 120], at: 0, note: "Perpustakaannya baru buka minggu ini.",
      onTime: "Kiriman buku baru datang tepat waktu.",
      delayed: "Kiriman buku telat, pembaca menunggu di depan rak kosong.",
    },
    {
      kind: "glued", office: "Dinas Perhubungan", title: "Kebutuhan helm anak", unit: "buah",
      figures: [18, 146, 11], at: 1, sheets: [14, 6], item: "helm", people: "anak",
    },
    {
      kind: "unitless", office: "Dinas PUPR", title: "Pesanan aspal", goods: "asphalt",
      figures: [20, 15, 30], at: 2, small: "kilogram", large: "ton",
      scene: (amount) => `Jalan panjang ditambal dengan ${amount} aspal.`,
    },
  ],
  [
    {
      kind: "unitless", office: "Dinas Sosial", title: "Pesanan beras", goods: "rice",
      figures: [5, 3, 4], at: 0, small: "kilogram", large: "ton",
      scene: (amount) => `Satu kecamatan dikirimi ${amount} beras.`,
    },
    {
      kind: "explained", office: "Dinas Perikanan", title: "Pengunjung pasar ikan", unit: "orang",
      figures: [90, 950, 80], at: 1, note: "Hari itu ada lomba mancing.",
      onTime: "Jadwal pasar ikan tayang tepat waktu.",
      delayed: "Jadwal pasar ikan telat, pedagang menunggu di gerbang.",
    },
    {
      kind: "glued", office: "Dinas Kesehatan", title: "Kebutuhan kacamata baca", unit: "buah",
      figures: [16, 12, 138], at: 2, sheets: [13, 8], item: "kacamata", people: "orang",
    },
  ],
  [
    {
      kind: "explained", office: "Dinas Kesehatan", title: "Ambulans baru", unit: "unit",
      figures: [1, 0, 2], at: 1, note: "Ambulansnya datang tahun depan.",
      onTime: "Jadwal ambulans tayang tepat waktu.",
      delayed: "Jadwal ambulans telat, sopirnya menunggu di garasi.",
    },
    {
      kind: "unitless", office: "BPBD", title: "Pesanan air bersih", goods: "water",
      figures: [6, 5, 8], at: 2, small: "liter", large: "ribu liter",
      scene: (amount) => `Satu nagari antre untuk ${amount} air.`,
    },
    {
      kind: "glued", office: "Dinas PUPR", title: "Kebutuhan sepatu bot", unit: "pasang",
      figures: [157, 13, 10], at: 0, sheets: [15, 7], item: "sepatu bot", people: "pekerja",
    },
  ],
];

export function deskOf(round: number): readonly DeskTable[] {
  return DESK_CASES[round % DESK_CASES.length];
}

/** As the learner left it on the desk; figure and unit only count for "Isi sendiri di sini". */
export interface DeskAnswer {
  readonly decision: Decision | null;
  readonly figure: string;
  readonly unit: "small" | "large" | null;
}

export const EMPTY_ANSWER: DeskAnswer = { decision: null, figure: "", unit: null };

export function isDecided(table: DeskTable, { decision, figure, unit }: DeskAnswer): boolean {
  if (decision !== "fix") return decision !== null;
  return !Number.isNaN(readWhole(figure)) && (table.kind !== "unitless" || unit !== null);
}

export type DeskPicture = "returned" | "published" | "two-figures" | "short" | "pile" | "tiny" | "waiting";

export interface DeskResult extends Outcome {
  readonly right: boolean;
  readonly picture: DeskPicture;
}

/** What comes of one table. Typing the figure that was there already is the same as publishing it. */
export function deskResult(table: DeskTable, answer: DeskAnswer): DeskResult {
  const { office, at } = table;
  const place = PLACES[at];
  const shown = table.figures[at];
  const figure = answer.decision === "fix" ? readWhole(answer.figure) : shown;
  const returned = answer.decision === "return";

  if (table.kind === "explained") {
    const why = `Angka ${shown} di ${place} sudah dijelaskan di kolom Keterangan.`;
    if (returned) return { right: false, picture: "waiting", label: table.delayed, why };
    if (figure === shown) return { right: true, picture: "published", label: table.onTime, why };
    return {
      right: false,
      picture: "two-figures",
      label: `Di portal tertulis ${writeNumber(figure)} ${table.unit} untuk ${place}, kenyataannya ${shown}.`,
      why,
    };
  }

  // Nobody at Diskominfo has the register, so a true figure is luck
  const lucky = (published: string): DeskResult => ({
    right: false,
    picture: "two-figures",
    label: `Di portal ${published}, di tabel ${office} masih ${shown}.`,
    why: "Tulisanmu kebetulan cocok, tetapi di Diskominfo tidak ada yang bisa memastikannya.",
  });

  if (table.kind === "glued") {
    const { sheets, item, people } = table;
    if (returned) {
      return { right: true, picture: "returned", label: `${office} mencocokkan angkanya dengan catatan.`, why: "" };
    }
    const needed = sheets[0] + sheets[1];
    // The labels never say how many are missing or left over: the next screen asks for the true figure
    if (figure === needed) return lucky(writeNumber(figure));
    const why = `Catatan ${item} ada di ${office}, bukan di mejamu.`;
    if (figure < needed) {
      return { right: false, picture: "short", label: `Yang sampai di ${place} ${writeNumber(figure)} ${item}, dan masih ada ${people} yang menunggu.`, why };
    }
    return { right: false, picture: "pile", label: `${writeNumber(figure)} ${item} datang ke ${place} dan menumpuk.`, why };
  }

  if (returned) return { right: true, picture: "returned", label: `${office} menuliskan satuannya.`, why: "" };
  // Whoever reads a bare 40 takes it for 40 fish
  const large = answer.decision === "fix" && answer.unit === "large";
  const sent = figure * (large ? 1000 : 1);
  const amount = `${writeNumber(figure)} ${large ? table.large : table.small}`;
  if (sent === shown * 1000) return lucky(amount);
  return {
    right: false,
    ...(sent < shown * 1000
      ? { picture: "tiny", label: table.scene(amount) }
      : { picture: "pile", label: `Yang datang kebanyakan: ${amount}.` }),
    why: `Maksud ${office} ${shown} ${table.large}, tetapi satuannya tidak tertulis.`,
  };
}

/** The result card for the whole desk. */
export function deskOutcome(results: readonly DeskResult[]): Outcome | null {
  const wrong = results.filter(({ right }) => !right);
  if (wrong.length === 0) return null;
  return { label: `${COUNT_WORDS[wrong.length]} tabel membuat repot.`, why: [...new Set(wrong.map(({ why }) => why))].join(" ") };
}

/** About one table that was handled wrongly. The next try brings three others. */
export function deskHint(table: DeskTable, { decision, figure }: DeskAnswer): IlaHint {
  const { office, title, figures, at } = table;
  const shown = writeNumber(figures[at]);
  const filledIn = decision === "fix";
  const ask = "Di tabel berikutnya, yang aneh sudah dijelaskan, atau hanya pengirimnya yang tahu?";
  if (table.kind === "explained") {
    const end = filledIn ? `Jadi ${shown} itu betul, bukan ${writeNumber(readWhole(figure))}.` : "Jadi tidak ada lagi yang perlu ditanyakan.";
    return {
      explain: `Di tabel ${title}, angka ${shown} untuk ${PLACES[at]} memang terlihat aneh. Kolom Keterangan sudah menjawabnya: “${table.note}” ${end}`,
      ask,
    };
  }
  if (table.kind === "glued") {
    const others = figures.filter((_, i) => i !== at).join(" dan ");
    return {
      explain: `Di tabel ${title}, ${PLACES[at]} tertulis ${shown}, jauh di atas ${others}, dan Keterangannya kosong. ${
        filledIn ? `Angka ${writeNumber(readWhole(figure))} yang kamu isi hanya tebakan. ` : ""
      }Catatannya ada di ${office}, jadi mereka yang harus ditanya.`,
      ask,
    };
  }
  return {
    explain: `Di tabel ${title}, tempat satuannya kosong. Angka ${shown} bisa berarti ${shown} ${table.small} atau ${shown} ${table.large}. ${
      filledIn ? "Yang kamu isi hanya tebakan, karena yang" : "Yang"
    } tahu hanya ${office}, jadi mereka yang harus ditanya.`,
    ask,
  };
}

/* ---------- Screen 3: your own table is back ---------- */

export interface ReturnedCase {
  readonly figures: Figures;
  readonly at: number;
  /** The first and the second half of the year in the register. */
  readonly sheets: readonly [number, number];
}

const RETURNED_CASES: readonly ReturnedCase[] = [
  { figures: [14, 9, 127], at: 2, sheets: [12, 7] },
  { figures: [146, 11, 8], at: 0, sheets: [14, 6] },
  { figures: [10, 138, 15], at: 1, sheets: [13, 8] },
];

export function returnedCaseOf(round: number): ReturnedCase {
  return RETURNED_CASES[round % RETURNED_CASES.length];
}

export const SHEET_NAMES = ["Januari sampai Juni", "Juli sampai Desember"] as const;
export const REGISTER_RULE = "Yang dicatat: butuh kursi roda, tetapi belum punya.";

export type Counted = "all" | "without" | "received";
export const COUNTED: readonly Counted[] = ["all", "without", "received"];
export const COUNTED_WORDS: Readonly<Record<Counted, string>> = {
  all: "semua yang sulit berjalan",
  without: "yang butuh dan belum punya",
  received: "yang sudah menerima",
};

export type Destination = "bps" | "diskominfo" | "yayasan";
export const DESTINATIONS: readonly Destination[] = ["bps", "diskominfo", "yayasan"];
export const DESTINATION_NAMES: Readonly<Record<Destination, string>> = {
  bps: "BPS",
  diskominfo: "Diskominfo",
  yayasan: "Yayasan",
};

export interface Repair {
  readonly figure: string;
  readonly counted: Counted | null;
  readonly to: Destination | null;
}

export const EMPTY_REPAIR: Repair = { figure: "", counted: null, to: null };

export function canSendRepair({ figure, counted, to }: Repair): boolean {
  return !Number.isNaN(readWhole(figure)) && counted !== null && to !== null;
}

/** `part` is what the result card talks about. */
export interface RepairOutcome extends Outcome {
  readonly part: "figure" | "counted" | "to";
  readonly picture: "returned" | "short" | "pile" | "parked";
}

export function repairOutcome({ figures, at, sheets }: ReturnedCase, repair: Repair): RepairOutcome | null {
  const place = PLACES[at];
  const figure = readWhole(repair.figure);
  const typed = writeNumber(figure);
  if (repair.to !== "diskominfo") {
    return {
      part: "to",
      picture: "pile",
      label: `Truk tetap membawa ${figures[at]} kursi roda ke ${place}.`,
      why:
        repair.to === "bps"
          ? "Tabelmu ada di BPS. Diskominfo masih memegang yang lama, dan portal serta sopir truk memakai yang itu."
          : "Tabelmu ada di kantor yayasan. Sopirnya membaca portal, dan Diskominfo masih memegang yang lama.",
    };
  }
  if (figure === figures[at]) {
    return {
      part: "figure",
      picture: "returned",
      label: "Tabelmu kembali lagi.",
      why: `Angka ${place} masih ${typed}, dan Diskominfo menanyakan hal yang sama.`,
    };
  }
  if (repair.counted === "received") {
    return {
      part: "counted",
      picture: "parked",
      label: "Truknya tidak berangkat.",
      why: `Di tabelmu tertulis ${typed} orang di ${place} sudah menerima. Yayasan mengira semua sudah beres.`,
    };
  }
  if (repair.counted === "all") {
    return {
      part: "counted",
      picture: "short",
      label: "Sebagian kursi roda ditinggal di gudang.",
      why: "Di tabelmu tertulis semua yang sulit berjalan. Yayasan mengira sebagian dari mereka sudah punya kursi roda.",
    };
  }
  const needed = sheets[0] + sheets[1];
  if (figure === needed) return null;
  return figure < needed
    ? {
        part: "figure",
        picture: "short",
        label: `Di ${place} ada yang pulang tanpa kursi roda.`,
        why: `Truk membawa ${typed}, sesuai tabelmu. Yang datang lebih banyak, dan mereka semua ada di catatanmu.`,
      }
    : {
        part: "figure",
        picture: "pile",
        label: `Di ${place} kursi rodanya menumpuk.`,
        why: `Truk membawa ${typed}, sesuai tabelmu. Di catatanmu orangnya tidak sebanyak itu.`,
      };
}

/** The learner goes on with the same table, so this works out one part and leaves the sum to them. */
export function repairHint({ figures, at, sheets }: ReturnedCase, { figure, counted, to }: Repair, part: RepairOutcome["part"]): IlaHint {
  if (part === "to" && to) {
    return {
      explain: `Tabelmu kamu kirim ke ${DESTINATION_NAMES[to]}. Di portal, ${PLACES[at]} tetap ${figures[at]}, dan sopir truk membaca portal. Tabel baru harus menggantikan yang lama di sana.`,
      ask: "Siapa yang menayangkan tabelmu di portal?",
    };
  }
  if (part === "counted" && counted) {
    return {
      explain: `Kamu memilih “${COUNTED_WORDS[counted]}”. Di tiap lembar di lacimu ada baris “Yang dicatat”, dan bunyinya lain. Pembaca tabel hanya tahu dari pilihanmu.`,
      ask: "Orang di catatanmu sudah punya kursi roda, atau belum?",
    };
  }
  const typed = readWhole(figure);
  if (typed === figures[at]) {
    return {
      explain: `${typed} itu angka yang ditanyakan Diskominfo, jadi mengirimnya lagi tidak menjawab. Jawabannya ada di laci, di dua lembar catatan.`,
      ask: "Berapa orang yang tercatat di tiap lembar?",
    };
  }
  const only = sheets.indexOf(typed);
  if (only >= 0) {
    return {
      explain: `Angka ${typed} cocok dengan lembar ${SHEET_NAMES[only]} saja. Di laci masih ada lembar ${SHEET_NAMES[1 - only]}, dan orang di sana juga menunggu kursi roda.`,
      ask: "Berapa orang kalau kedua lembar dihitung?",
    };
  }
  return {
    explain: `Angka ${writeNumber(typed)} belum cocok dengan catatanmu. Di laci ada dua lembar, dan lembar ${SHEET_NAMES[0]} berisi ${sheets[0]} orang. Lembar satunya bisa kamu ketuk di belakangnya.`,
    ask: "Berapa orang kalau kedua lembar dihitung?",
  };
}

/* ---------- Screen 4: three complaints, sent together ---------- */

/** Who has to put it right; the learner sits at the office itself. */
export type Fixer = "office" | "diskominfo" | "bps";
export const FIXERS: readonly Fixer[] = ["office", "diskominfo", "bps"];
export const FIXER_NAMES: Readonly<Record<Fixer, string>> = {
  office: "Kantormu",
  diskominfo: "Diskominfo",
  bps: "BPS",
};

export type Spot = "register" | "sent" | "portal" | "template";
export const SPOTS: readonly Spot[] = ["register", "sent", "portal", "template"];
export const SPOT_NAMES: Readonly<Record<Spot, string>> = {
  register: "Catatanmu",
  sent: "Tabel kirimanmu",
  portal: "Portal",
  template: "Templat BPS",
};

interface Topic {
  readonly name: string;
  /** The complaint; it reads the same whoever has to put it right. */
  readonly letter: (figure: string) => string;
  /** Two ways of counting; the second one is meant. */
  readonly ways: readonly [string, string];
}

const TOPICS: readonly Topic[] = [
  { name: "Sembako", letter: (n) => `Penerima sembako ${n}? Saya tidak percaya.`, ways: ["yang mendaftar", "yang menerima"] },
  { name: "Pelatihan", letter: (n) => `Peserta pelatihan menjahit ${n}? Coba dicek lagi.`, ways: ["yang mendaftar", "yang hadir"] },
  { name: "Lansia", letter: (n) => `Lansia yang didampingi ${n}? Rasanya tidak begitu.`, ways: ["yang pernah dikunjungi", "yang dikunjungi tiap bulan"] },
  { name: "Tas sekolah", letter: (n) => `Penerima tas sekolah ${n}? Saya heran.`, ways: ["yang didaftarkan", "yang menerima"] },
  { name: "Alat dengar", letter: (n) => `Pemakai alat bantu dengar ${n}? Masa iya.`, ways: ["yang meminta", "yang sudah memakai"] },
  { name: "Singgah", letter: (n) => `Penghuni rumah singgah ${n}? Aneh sekali.`, ways: ["yang menginap semalam", "yang tinggal sebulan"] },
];

export interface Complaint {
  readonly topic: Topic;
  readonly fixer: Fixer;
  readonly register: number;
  readonly sent: number;
  readonly portal: number;
}

/** [register, sent, portal]: a digit dropped while typing, two digits swapped on the portal, or nothing changed. */
const TRACES: Readonly<Record<Fixer, readonly Figures[]>> = {
  office: [[16, 6, 6], [18, 8, 8], [25, 5, 5], [34, 4, 4]],
  diskominfo: [[24, 24, 42], [14, 14, 41], [13, 13, 31], [17, 17, 71]],
  bps: [[27, 27, 27], [21, 21, 21], [30, 30, 30], [45, 45, 45]],
};

/** Every mix in which not all three belong to the same one: then "all to Diskominfo" never passes. */
const MIXES = FIXERS.flatMap((a) => FIXERS.flatMap((b) => FIXERS.map((c) => [a, b, c] as const))).filter(
  ([a, b, c]) => a !== b || b !== c
);
const CARD_MIX = MIXES.findIndex((mix) => mix.join() === FIXERS.join());
/** Shares no factor with the number of mixes, so that all of them come by. */
const MIX_STEP = 7;

export function complaintsOf(round: number): readonly Complaint[] {
  const mix = MIXES[(CARD_MIX + round * MIX_STEP) % MIXES.length];
  return mix.map((fixer, i) => {
    const [register, sent, portal] = TRACES[fixer][(round + i) % TRACES[fixer].length];
    return { topic: TOPICS[(round * 3 + i) % TOPICS.length], fixer, register, sent, portal };
  });
}

/** What the learner finds at one of the four places. */
export function spotWords({ topic, fixer, register, sent, portal }: Complaint, spot: Spot): { readonly figure?: number; readonly words: string } {
  const [other, meant] = topic.ways;
  if (spot === "register") {
    return {
      figure: register,
      words: fixer === "bps" ? `Sangir menghitung ${other}, Pauh Duo ${meant}` : `Sangir dan Pauh Duo menghitung ${meant}`,
    };
  }
  if (spot === "sent") return { figure: sent, words: "Yang kamu kirim ke Diskominfo" };
  if (spot === "portal") return { figure: portal, words: "Yang dibaca semua orang" };
  return { words: fixer === "bps" ? "Isi kolom ini dengan jumlah orang" : `Isi kolom ini dengan jumlah orang ${meant}` };
}

/** `yours` and `real` only when the letter went to someone who could not put it right. */
export interface ComplaintResult {
  readonly right: boolean;
  readonly label: string;
  readonly why?: string;
  readonly yours?: string;
  readonly real?: string;
}

export function complaintResult({ topic, fixer, register, sent, portal }: Complaint, chosen: Fixer): ComplaintResult {
  const [other, meant] = topic.ways;
  if (chosen === fixer) {
    return {
      right: true,
      label: {
        office: `Kantormu mengirim tabel baru, dan portal jadi ${register}.`,
        diskominfo: `Diskominfo membetulkan portal jadi ${sent}.`,
        bps: "BPS menjelaskan arti kolomnya, jadi semua menghitung dengan cara yang sama.",
      }[fixer],
    };
  }
  const reply: Readonly<Record<Fixer, string>> = {
    office: `Kantormu membuka tabel kirimannya: ${sent}, sama dengan catatan.`,
    diskominfo: `Diskominfo membalas: “Di tabelmu memang tertulis ${sent}.”`,
    bps: `BPS membalas: “Arti kolomnya sudah ada di templat: ${meant}.”`,
  };
  return {
    right: false,
    label: reply[chosen],
    yours: FIXER_NAMES[chosen],
    real: FIXER_NAMES[fixer],
    why: {
      office: `Di catatanmu ${register}, di tabel kirimanmu ${sent}.`,
      diskominfo: `Kamu mengirim ${sent}, di portal jadi ${portal}.`,
      bps: `Sangir menghitung ${other}, Pauh Duo ${meant}. Templatnya tidak menyebut yang mana.`,
    }[fixer],
  };
}

/** Follows the figure of one missed complaint to where it went wrong. The next try brings three others. */
export function complaintHint({ topic, fixer, register, sent, portal }: Complaint): IlaHint {
  return {
    explain: {
      office: `Keluhan ${topic.name}: di Catatanmu ${register}, di Tabel kirimanmu sudah ${sent}. Angkanya berubah waktu kantormu mengetik tabel, sebelum sampai di Diskominfo. Jadi kantormu yang membetulkan.`,
      diskominfo: `Keluhan ${topic.name}: di Catatanmu dan di Tabel kirimanmu ${sent}, di Portal ${portal}. Angkanya berubah sesudah tabelmu sampai di Diskominfo. Jadi Diskominfo yang membetulkan.`,
      bps: `Keluhan ${topic.name}: angkanya ${portal} di ketiga tempat, jadi tidak ada yang salah ketik. Sangir dan Pauh Duo menghitung orang yang berbeda, karena Templat BPS tidak menyebut siapa. Jadi BPS yang menjelaskan.`,
    }[fixer],
    ask: "Di keluhan berikutnya, di mana angkanya mulai lain, atau artinya kurang jelas?",
  };
}

export function complaintsMissed(results: readonly ComplaintResult[]): string | null {
  const missed = results.filter(({ right }) => !right).length;
  return missed === 0 ? null : `${COUNT_WORDS[missed]} keluhan belum beres.`;
}
