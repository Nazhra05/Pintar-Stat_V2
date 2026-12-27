import { readNumber, writeNumber } from "./calculator";
import type { IlaHint } from "./hint";

/**
 * Definisi. The learner hands out places in a temporary market, writes a memo for two officers who
 * count two markets, compares two years of which one counted more, and fills in three columns from
 * one register.
 * Basis: `docs/kurikulum/modul-01-satu-data-indonesia.md` 2.2.1 and 6.1.
 * Card: `docs/content/v3/18-definisi.md`.
 */

export const LESSON_51_TOTAL_STEPS = 4;

/** What happened, for the result card. Null stands for the right answer. */
export interface Outcome {
  readonly label: string;
  readonly why: string;
}

const COUNT_WORDS = ["", "Satu", "Dua", "Tiga", "Empat", "Lima", "Enam", "Tujuh"];

/** "a", "a dan b", "a, b, dan c" */
function listed(names: readonly string[]): string {
  if (names.length < 3) return names.join(" dan ");
  return `${names.slice(0, -1).join(", ")}, dan ${names[names.length - 1]}`;
}

/** People, animals and bags come whole. NaN while nothing is filled in. */
export function readWhole(text: string): number {
  return Math.round(readNumber(text));
}

/* ---------- Screen 1: the market moves ---------- */

export type SpotLook = "kiosk" | "storage" | "closed" | "table" | "mat" | "cart" | "porter" | "singer";

/** Only what can be seen from outside. */
export const SPOT_LOOK_NAMES: Readonly<Record<SpotLook, string>> = {
  kiosk: "kios",
  storage: "kios dengan pintu gulung",
  closed: "kios dengan pintu gulung",
  table: "meja",
  mat: "tikar",
  cart: "gerobak",
  porter: "orang dengan karung",
  singer: "orang dengan gitar",
};

export interface Spot {
  readonly look: SpotLook;
  /** What a tap on it tells. */
  readonly info: string;
  /** Who sells here; the same name twice is the same person. Null when nobody sells here. */
  readonly seller: string | null;
  /** What becomes of a place that is given to it, where nobody sells. */
  readonly wasted?: string;
}

const sells = (look: SpotLook, seller: string, info: string): Spot => ({ look, seller, info });
const idle = (look: SpotLook, info: string, wasted: string): Spot => ({ look, seller: null, info, wasted });

/** Every market has ten spots: one seller with two of them, and two where nobody sells. */
const MARKETS: readonly (readonly Spot[])[] = [
  [
    sells("kiosk", "Bu Wati", "Bu Wati menjual beras di sini."),
    sells("table", "Pak Jon", "Pak Jon menjual cabai di meja ini."),
    sells("mat", "Bu Erna", "Bu Erna menjual sayur di tikar tiap pagi."),
    sells("kiosk", "Pak Rizal", "Pak Rizal menjual ember dan sapu."),
    idle("storage", "Kiosnya dipakai gudang sejak lama.", "Kardus gudang dapat tempat sendiri."),
    sells("cart", "Mas Budi", "Mas Budi menjual bakso dari gerobaknya."),
    idle("porter", "Da Men mengangkut karung belanjaan orang.", "Da Men dapat tempat, lalu tidur di atas karungnya."),
    sells("kiosk", "Uni Lis", "Uni Lis menjual baju anak."),
    sells("table", "Pak Jon", "Pak Jon juga menjual tomat di meja ini."),
    sells("mat", "Nek Ijah", "Nek Ijah menjual daun sirih di tikar."),
  ],
  [
    sells("closed", "Bu Yet", "Bu Yet menjual bumbu di sini. Hari ini ia ke kondangan."),
    sells("mat", "Pak Nasir", "Pak Nasir menjual pisang di tikar."),
    sells("kiosk", "Pak Amir", "Pak Amir menjual kain di sini."),
    idle("singer", "Da Ison bernyanyi untuk pengunjung pasar.", "Da Ison dapat tempat, lalu memakainya untuk konser."),
    sells("cart", "Uni Rat", "Uni Rat menjual es dari gerobaknya."),
    sells("kiosk", "Pak Amir", "Pak Amir juga menjual sarung di sini."),
    idle("storage", "Kios ini tempat menyimpan payung pasar.", "Kardus payung dapat tempat sendiri."),
    sells("table", "Bu Mai", "Bu Mai menjual ikan di meja ini."),
    sells("mat", "Nek Siti", "Nek Siti menjual daun pisang di tikar."),
    sells("kiosk", "Pak Den", "Pak Den menjual sandal."),
  ],
  [
    sells("cart", "Pak Tam", "Pak Tam menjual sate dari gerobak ini."),
    sells("kiosk", "Bu Des", "Bu Des menjual gula dan kopi."),
    idle("porter", "Da Pono menurunkan karung dari truk.", "Da Pono dapat tempat, lalu tidur di atas karungnya."),
    sells("closed", "Pak Yus", "Pak Yus menjual jam di sini. Hari ini ia sakit gigi."),
    sells("mat", "Bu Ros", "Bu Ros menjual jagung di tikar."),
    sells("table", "Uni Eva", "Uni Eva menjual telur di meja ini."),
    idle("storage", "Kios ini penuh kursi pesta sewaan.", "Kardus dan kursi pesta dapat tempat sendiri."),
    sells("mat", "Pak Leman", "Pak Leman menjual petai di tikar."),
    sells("cart", "Pak Tam", "Pak Tam juga menjual teh dari gerobak ini."),
    sells("kiosk", "Bu Neli", "Bu Neli menjual kerudung."),
  ],
  [
    idle("storage", "Kios ini tempat menyimpan sapu petugas kebersihan.", "Kardus sapu dapat tempat sendiri."),
    sells("mat", "Bu Nur", "Bu Nur menjual bayam di tikar."),
    sells("table", "Pak Yan", "Pak Yan menjual tahu di meja ini."),
    sells("mat", "Bu Nur", "Bu Nur juga menjual bawang di tikar ini."),
    sells("kiosk", "Uni Tek", "Uni Tek menjual panci."),
    sells("cart", "Mas Pur", "Mas Pur menjual cendol dari gerobaknya."),
    sells("closed", "Pak Zul", "Pak Zul menjual paku di sini. Hari ini ia menengok cucunya."),
    idle("singer", "Da Jek bernyanyi untuk pengunjung pasar.", "Da Jek dapat tempat, lalu memakainya untuk konser."),
    sells("kiosk", "Bu Ida", "Bu Ida menjual sabun."),
    sells("table", "Pak Gun", "Pak Gun menjual ikan asin di meja ini."),
  ],
];

export function marketOf(round: number): readonly Spot[] {
  return MARKETS[round % MARKETS.length];
}

export interface Stall {
  readonly spot: number;
  /** "empty": its seller stands in another stall already. */
  readonly use: "seller" | "empty" | "idle";
}

/** The temporary market: one stall for every number, and one spot for each seller without any. */
export function temporaryMarket(
  market: readonly Spot[],
  tagged: readonly number[]
): { readonly stalls: readonly Stall[]; readonly outside: readonly number[] } {
  const placed = new Set<string>();
  const stalls = tagged.map((spot): Stall => {
    const { seller } = market[spot];
    if (seller === null) return { spot, use: "idle" };
    if (placed.has(seller)) return { spot, use: "empty" };
    placed.add(seller);
    return { spot, use: "seller" };
  });
  const outside = market.flatMap(({ seller }, spot) => {
    if (seller === null || placed.has(seller)) return [];
    placed.add(seller);
    return [spot];
  });
  return { stalls, outside };
}

export function marketOutcome(market: readonly Spot[], tagged: readonly number[]): Outcome | null {
  const { stalls, outside } = temporaryMarket(market, tagged);
  const unused = stalls.filter(({ use }) => use !== "seller");
  if (outside.length === 0 && unused.length === 0) return null;
  const names = outside.flatMap((spot) => market[spot].seller ?? []);
  const why = unused.map(({ spot, use }) =>
    use === "empty" ? `${market[spot].seller} dapat dua, tetapi hanya bisa berdiri di satu.` : market[spot].wasted
  );
  if (names.length === 0) {
    return { label: `${COUNT_WORDS[unused.length]} tempat tidak dipakai berjualan.`, why: why.join(" ") };
  }
  const missing = names.length === 1 ? "Ia" : names.length > 3 ? "Mereka" : listed(names);
  return {
    label: `${names.length === 1 ? names[0] : `${COUNT_WORDS[names.length]} penjual`} berdiri kehujanan di luar.`,
    why: [`${missing} tidak ada di daftarmu.`, ...why].join(" "),
  };
}

/** Where nobody sells. */
const NO_SELLER: Partial<Record<SpotLook, readonly [who: string, why: string]>> = {
  storage: ["kios yang dipakai menyimpan barang", "Tidak ada orang yang berjualan di sana, jadi tidak ada yang butuh nomor."],
  porter: ["orang yang membawa karung", "Ia bekerja di pasar, tetapi tidak berjualan, jadi ia tidak butuh nomor."],
  singer: ["orang yang membawa gitar", "Ia menghibur pengunjung, tetapi tidak berjualan, jadi ia tidak butuh nomor."],
};

/** Of several mistakes the one that the result card names first; null when there is none. */
export function marketHint(market: readonly Spot[], tagged: readonly number[]): IlaHint | null {
  const { stalls, outside } = temporaryMarket(market, tagged);
  if (outside.length > 0) {
    const { look, seller } = market[outside[0]];
    return {
      explain:
        look === "closed"
          ? `${seller} tidak dapat nomor darimu. Kiosnya tutup hari itu, tetapi ia tetap berjualan di pasar dan butuh tempat. Itu terbaca kalau gambar kiosnya diketuk.`
          : `${seller} tidak dapat nomor darimu. Ia berjualan di ${SPOT_LOOK_NAMES[look]}${look === "kiosk" ? "" : ", bukan di kios"}, jadi ia juga butuh tempat di pasar sementara. Nama dan dagangannya terbaca kalau gambarnya diketuk.`,
      ask: "Di pasar berikutnya, siapa saja yang berjualan, di mana pun tempatnya?",
    };
  }
  const unused = stalls.find(({ use }) => use !== "seller");
  if (!unused) return null;
  const { look, seller } = market[unused.spot];
  const nobody = NO_SELLER[look];
  return nobody
    ? {
        explain: `Kamu memberi nomor ke ${nobody[0]}. ${nobody[1]} Itu terbaca kalau gambarnya diketuk.`,
        ask: "Di pasar berikutnya, siapa yang berjualan, dan siapa yang hanya ada di pasar?",
      }
    : {
        explain: `${seller} berjualan di dua ${SPOT_LOOK_NAMES[look]}, dan kamu memberi nomor untuk keduanya. Wajah dan namanya sama di kedua gambar, jadi orangnya hanya satu. Satu nomor sudah cukup untuknya.`,
        ask: "Di pasar berikutnya, adakah orang yang kamu lihat di dua tempat?",
      };
}

/* ---------- Screen 2: two officers, two markets ---------- */

/** Those of whom one can doubt whether they belong to the "pedagang". */
export type GroupKind = "mat" | "cart" | "closed" | "helper" | "supplier";
export type SentenceId = GroupKind | "careful" | "again";
/** Rudi counts whoever the memo does not mention, Sari leaves them out. */
export type Officer = "rudi" | "sari";

export const FIRST_SENTENCE = "Hitung pedagang di pasar kalian.";
export const MEMO_ROOM = 3;

export const SENTENCES: Readonly<Record<SentenceId, string>> = {
  mat: "Yang berjualan di tikar ikut dihitung.",
  cart: "Yang berjualan dengan gerobak ikut dihitung.",
  closed: "Yang kiosnya tutup hari itu ikut dihitung.",
  helper: "Pembantu penjual tidak dihitung.",
  supplier: "Pemasok yang mengantar barang tidak dihitung.",
  careful: "Hitung dengan teliti.",
  again: "Periksa sekali lagi hitungan kalian.",
};

interface Group {
  /** What the sentence about them says. */
  readonly counted: boolean;
  /** On the sketch, behind their number. */
  readonly caption: string;
  readonly people: string;
}

const GROUPS: Readonly<Record<GroupKind, Group>> = {
  mat: { counted: true, caption: "di tikar", people: "penjual di tikar" },
  cart: { counted: true, caption: "dengan gerobak", people: "penjual dengan gerobak" },
  closed: { counted: true, caption: "kios tutup hari itu", people: "pemilik kios yang tutup" },
  helper: { counted: false, caption: "pembantu", people: "pembantu" },
  supplier: { counted: false, caption: "pemasok", people: "pemasok" },
};

/** Open kiosks, then the three groups of the case. */
type Sketch = readonly [number, number, number, number];

export interface MemoCase {
  readonly groups: readonly [GroupKind, GroupKind, GroupKind];
  readonly markets: Readonly<Record<Officer, { readonly place: string; readonly sketch: Sketch }>>;
}

/**
 * The market of Sari has more sellers. The lead is smaller than each group that decides, so that one
 * missing sentence is enough to turn it around.
 */
const MEMO_CASES: readonly MemoCase[] = [
  {
    groups: ["mat", "closed", "helper"],
    markets: { rudi: { place: "Sangir", sketch: [5, 2, 1, 3] }, sari: { place: "Sangir Jujuan", sketch: [4, 3, 3, 1] } },
  },
  {
    groups: ["cart", "closed", "supplier"],
    markets: { rudi: { place: "Pauh Duo", sketch: [5, 2, 2, 2] }, sari: { place: "Sungai Pagu", sketch: [3, 4, 3, 1] } },
  },
  {
    groups: ["mat", "cart", "supplier"],
    markets: { rudi: { place: "Sangir Jujuan", sketch: [4, 1, 2, 3] }, sari: { place: "Pauh Duo", sketch: [2, 4, 3, 2] } },
  },
  {
    groups: ["cart", "closed", "helper"],
    markets: { rudi: { place: "Sungai Pagu", sketch: [5, 1, 1, 4] }, sari: { place: "Sangir", sketch: [3, 3, 3, 1] } },
  },
];

export function memoCaseOf(round: number): MemoCase {
  return MEMO_CASES[round % MEMO_CASES.length];
}

const SENTENCE_ORDER: readonly SentenceId[] = ["careful", "cart", "closed", "supplier", "mat", "again", "helper"];

/** The seven sentences on the desk, in another order every round. */
export function sentencesOf(round: number): readonly SentenceId[] {
  const start = (round * 2) % SENTENCE_ORDER.length;
  return [...SENTENCE_ORDER.slice(start), ...SENTENCE_ORDER.slice(0, start)];
}

export interface SketchRow {
  readonly kind: GroupKind | "open";
  readonly caption: string;
  readonly size: number;
  /** Whether the officer of this market counts them. */
  readonly counted: boolean;
}

export function sketchRows({ groups, markets }: MemoCase, memo: readonly SentenceId[], officer: Officer): readonly SketchRow[] {
  const [open, ...rest] = markets[officer].sketch;
  return [
    { kind: "open", caption: "kios buka", size: open, counted: true },
    ...groups.map((kind, i): SketchRow => ({
      kind,
      caption: GROUPS[kind].caption,
      size: rest[i],
      counted: memo.includes(kind) ? GROUPS[kind].counted : officer === "rudi",
    })),
  ];
}

export function officerCount(current: MemoCase, memo: readonly SentenceId[], officer: Officer): number {
  return sketchRows(current, memo, officer).reduce((sum, { size, counted }) => sum + (counted ? size : 0), 0);
}

/** The officer in whose market the toilet is built. */
export function toiletAt(current: MemoCase, memo: readonly SentenceId[]): Officer {
  return officerCount(current, memo, "rudi") > officerCount(current, memo, "sari") ? "rudi" : "sari";
}

export function memoOutcome(current: MemoCase, memo: readonly SentenceId[]): Outcome | null {
  const silent = current.groups.filter((kind) => !memo.includes(kind));
  if (silent.length === 0) return null;
  const { rudi, sari } = current.markets;
  return {
    label: `Toiletnya dibangun di ${current.markets[toiletAt(current, memo)].place}.`,
    why: [
      `Rudi menghitung ${listed(silent.map((kind) => GROUPS[kind].people))}, Sari tidak.`,
      ...(memo.includes("careful") || memo.includes("again") ? ["Keduanya memang teliti, dengan caranya masing-masing."] : []),
      `Di ${sari.place} pedagangnya lebih banyak daripada di ${rudi.place}, dan mereka masih antre.`,
    ].join(" "),
  };
}

/** About the first group that the memo leaves open; null when there is none. */
export function memoHint(current: MemoCase, memo: readonly SentenceId[]): IlaHint | null {
  const { groups, markets } = current;
  const at = groups.findIndex((kind) => !memo.includes(kind));
  if (at < 0) return null;
  const size = (officer: Officer) => markets[officer].sketch[at + 1];
  // A line that went to something else
  const spent = memo.find((id) => !groups.some((kind) => kind === id));
  const rest =
    spent === undefined
      ? "Tanpa kalimat tentang mereka, tiap petugas memutuskan sendiri."
      : spent === "careful" || spent === "again"
        ? `Kalimat “${SENTENCES[spent].slice(0, -1)}” tidak memberi tahu siapa yang ikut.`
        : `Kalimatmu tentang ${GROUPS[spent].people} tidak terpakai, karena di kedua pasar tidak ada.`;
  return {
    explain: `Memomu tidak menyebut ${GROUPS[groups[at]].people}. Rudi ikut menghitung ${size("rudi")} orang di ${markets.rudi.place}, sedangkan Sari melewatkan ${size("sari")} orang di ${markets.sari.place}. ${rest}`,
    ask: "Di dua pasar berikutnya, siapa saja yang belum jelas ikut dihitung atau tidak?",
  };
}

/* ---------- Screen 3: two years of rabies vaccinations ---------- */

export type Animal = "dog" | "cat";

export interface RabiesCase {
  /** Last year only dogs were written down, so nobody knows how many cats there were. */
  readonly lastDogs: number;
  readonly dogs: number;
  readonly cats: number;
}

const RABIES_CASES: readonly RabiesCase[] = [
  { lastDogs: 9, dogs: 8, cats: 6 },
  { lastDogs: 7, dogs: 9, cats: 4 },
  { lastDogs: 12, dogs: 9, cats: 5 },
  { lastDogs: 10, dogs: 10, cats: 5 },
];

export function rabiesCaseOf(round: number): RabiesCase {
  return RABIES_CASES[round % RABIES_CASES.length];
}

export interface Notebook {
  readonly name: string;
  /** What stands above the page. */
  readonly head: string;
  readonly animals: readonly Animal[];
}

export function notebooksOf({ lastDogs, dogs, cats }: RabiesCase): readonly [Notebook, Notebook] {
  const total = dogs + cats;
  const catsUpTo = (i: number) => Math.floor((i * cats) / total);
  return [
    { name: "Tahun lalu", head: "Yang dicatat: anjing", animals: Array.from({ length: lastDogs }, () => "dog") },
    {
      name: "Tahun ini",
      head: "Yang dicatat: anjing dan kucing",
      // The cats came in between the dogs
      animals: Array.from({ length: total }, (_, i) => (catsUpTo(i + 1) > catsUpTo(i) ? "cat" : "dog")),
    },
  ];
}

export type Direction = "up" | "down" | "same";
export const DIRECTIONS: readonly Direction[] = ["up", "down", "same"];
export const DIRECTION_WORDS: Readonly<Record<Direction, string>> = { up: "Naik", down: "Turun", same: "Sama" };

/** As the learner reports it; the amount does not count for "same". */
export interface Change {
  readonly direction: Direction | null;
  readonly amount: string;
}

export const EMPTY_CHANGE: Change = { direction: null, amount: "" };

export function canReport({ direction, amount }: Change): boolean {
  return direction === "same" || (direction !== null && !Number.isNaN(readWhole(amount)));
}

function signed({ direction, amount }: Change): number {
  if (direction === "same") return 0;
  return direction === "up" ? readWhole(amount) : -readWhole(amount);
}

/** The only thing that was counted in both years. */
export function dogChange({ lastDogs, dogs }: RabiesCase): number {
  return dogs - lastDogs;
}

export function changeWords(change: number): string {
  if (change === 0) return "Sama seperti tahun lalu";
  return `${change > 0 ? "Naik" : "Turun"} ${writeNumber(Math.abs(change))} ekor`;
}

export function rabiesOutcome(current: RabiesCase, change: Change): Outcome | null {
  const reported = signed(change);
  if (reported === dogChange(current)) return null;
  const total = current.dogs + current.cats;
  const label =
    reported > 0
      ? "Petugas vaksinnya dikurangi."
      : reported < 0
        ? "Petugas tambahan datang, jumlahnya tidak pas."
        : "Petugasnya dibiarkan seperti tahun lalu.";
  const words = changeWords(reported);
  return {
    label,
    why:
      reported === total - current.lastDogs
        ? `Di laporanmu: ${words.toLowerCase()}. Dari ${total} ekor tahun ini, ${current.cats} kucing. Tahun lalu kucing tidak dicatat.`
        : `Di laporanmu: ${words.toLowerCase()}. Pak Kepala membuka kedua buku dan tidak sampai ke angka itu.`,
  };
}

export function rabiesHint(current: RabiesCase, change: Change): IlaHint {
  const { lastDogs, dogs, cats } = current;
  const reported = signed(change);
  const real = dogChange(current);
  const worked = `Anjing ada di kedua buku: ${lastDogs} tahun lalu dan ${dogs} tahun ini, jadi ${changeWords(real).toLowerCase()}.`;
  const explain =
    reported === -real
      ? `Angka ${Math.abs(real)} di jawabanmu sudah cocok, tetapi arahnya terbalik. ${worked}`
      : reported === dogs + cats - lastDogs
        ? `Kamu membandingkan angka di kedua sampul, ${lastDogs} dan ${dogs + cats}. ${worked} Kucing tidak punya angka tahun lalu untuk dibandingkan.`
        : `Kamu menjawab ${changeWords(reported).toLowerCase()}. ${worked} Kucing baru dicatat tahun ini, jadi tidak bisa dibandingkan.`;
  return { explain, ask: "Di dua buku berikutnya, hewan apa yang dicatat di kedua tahun?" };
}

/* ---------- Screen 4: three columns, one register ---------- */

export interface DonorRow {
  readonly month: string;
  readonly name: string;
  /** False when the donor was sent home without giving blood. */
  readonly taken: boolean;
  readonly firstTime: boolean;
}

/** Spread so that whoever comes twice has at least three months in between. */
const MONTHS = ["Jan", "Jan", "Feb", "Feb", "Mar", "Apr", "Apr", "Mei", "Jun", "Jun"];

type Visit = readonly [name: string, taken: 0 | 1, firstTime: 0 | 1];

const REGISTERS: readonly (readonly Visit[])[] = [
  [
    ["Rina S.", 1, 1], ["Doni A.", 1, 0], ["Yusuf M.", 0, 0], ["Mira T.", 1, 0], ["Eko P.", 0, 1],
    ["Rina S.", 1, 0], ["Doni A.", 1, 0], ["Lina H.", 1, 1], ["Hasan B.", 0, 0], ["Anton R.", 1, 0],
  ],
  [
    ["Fitri L.", 1, 1], ["Bayu K.", 0, 0], ["Gita N.", 1, 0], ["Joni W.", 0, 1], ["Wulan D.", 1, 1],
    ["Arif Z.", 0, 0], ["Nanda E.", 1, 1], ["Gita N.", 1, 0], ["Tari U.", 0, 0], ["Heru C.", 1, 0],
  ],
  [
    ["Vera I.", 1, 0], ["Toni G.", 1, 0], ["Siska F.", 0, 1], ["Reno J.", 1, 0], ["Maya O.", 1, 1],
    ["Vera I.", 1, 0], ["Rio N.", 1, 0], ["Agus V.", 0, 1], ["Dewi Y.", 1, 0], ["Iwan K.", 1, 0],
  ],
  [
    ["Nita R.", 1, 1], ["Edo S.", 1, 1], ["Ratna M.", 1, 0], ["Dani H.", 0, 0], ["Putri A.", 0, 1],
    ["Nita R.", 1, 0], ["Edo S.", 1, 0], ["Beni K.", 0, 0], ["Zaki B.", 0, 0], ["Lusi T.", 1, 1],
  ],
];

export function registerOf(round: number): readonly DonorRow[] {
  return REGISTERS[round % REGISTERS.length].map(([name, taken, firstTime], i) => ({
    month: MONTHS[i],
    name,
    taken: taken === 1,
    firstTime: firstTime === 1,
  }));
}

export type DonorColumn = "bags" | "donors" | "fresh";
export const DONOR_COLUMNS: readonly DonorColumn[] = ["bags", "donors", "fresh"];
export const DONOR_COLUMN_WORDS: Readonly<Record<DonorColumn, { readonly name: string; readonly definition: string }>> = {
  bags: { name: "Kantong darah", definition: "Setiap kali darah diambil, satu kantong." },
  donors: { name: "Pendonor", definition: "Orang yang darahnya diambil. Satu orang dihitung sekali." },
  fresh: { name: "Pendonor baru", definition: "Orang yang darahnya diambil waktu ia pertama kali datang." },
};

export function donorFigure(register: readonly DonorRow[], column: DonorColumn): number {
  const taken = register.filter((row) => row.taken);
  return {
    bags: taken.length,
    donors: new Set(taken.map(({ name }) => name)).size,
    fresh: taken.filter(({ firstTime }) => firstTime).length,
  }[column];
}

export interface DonorResult {
  readonly column: DonorColumn;
  readonly right: boolean;
  readonly label: string;
  readonly yours: number;
  readonly real: number;
  /** Only when theirs is another figure. */
  readonly why?: string;
}

/** Who gave blood two times. */
function cameTwice(register: readonly DonorRow[]): readonly string[] {
  const taken = register.filter((row) => row.taken).map(({ name }) => name);
  return [...new Set(taken.filter((name, i) => taken.indexOf(name) !== i))];
}

export function donorResult(register: readonly DonorRow[], column: DonorColumn, answer: string): DonorResult {
  const yours = readWhole(answer);
  const real = donorFigure(register, column);
  if (yours === real) {
    const label = {
      bags: "Operasi Pak Syaf jalan hari ini.",
      donors: "Setiap pendonor pulang dengan satu bingkisan.",
      fresh: "Setiap pendonor baru menerima kartu donornya.",
    }[column];
    return { column, right: true, label, yours, real };
  }
  const gap = writeNumber(Math.abs(yours - real));
  const label = {
    bags:
      yours > real
        ? `Rumah sakit menunggu ${writeNumber(yours)} kantong, yang datang ${real}. Operasi Pak Syaf ditunda sampai besok.`
        : `${gap} kantong tertinggal di lemari pendingin, tidak ada yang menjemput.`,
    donors: yours > real ? `${gap} bingkisan tidak ada yang mengambil.` : `${gap} pendonor pulang tanpa bingkisan.`,
    fresh: yours > real ? `${gap} kartu donor dicetak tanpa pemilik.` : `${gap} pendonor baru pulang tanpa kartu.`,
  }[column];
  const twice = cameTwice(register);
  const refused = register.filter((row) => !row.taken);
  const why = {
    bags: `${refused.length} orang ditolak, jadi tidak ada kantongnya.`,
    donors: `Yang ditolak tidak ikut. ${listed(twice)} datang dua kali, tetapi dihitung sekali.`,
    fresh: `${listed(refused.filter(({ firstTime }) => firstTime).map(({ name }) => name))} baru pertama kali datang, tetapi ditolak.`,
  }[column];
  return { column, right: false, label, yours, real, why };
}

export function donorHint(register: readonly DonorRow[], { column, yours, real }: DonorResult): IlaHint {
  const { name } = DONOR_COLUMN_WORDS[column];
  // Without the initial, which looks like the end of a sentence
  const listedFirst = (names: readonly string[]) => listed(names.map((one) => one.split(" ")[0]));
  const fresh = register.filter(({ firstTime }) => firstTime);
  const bags = donorFigure(register, "bags");
  const worked = {
    bags: `Bukunya punya ${register.length} baris, dan di ${register.length - bags} baris tertulis “ditolak”. Tiap baris “diambil” memberi satu kantong, jadi ${real}.`,
    donors: `Di ${bags} baris tertulis “diambil”, tetapi ${listedFirst(cameTwice(register))} muncul dua kali di baris-baris itu. Jadi orangnya ${real}.`,
    fresh: `Di kolom Pertama kali ada ${fresh.length} “ya”: ${listedFirst(fresh.map((row) => row.name))}. Darah ${listedFirst(fresh.filter(({ taken }) => !taken).map((row) => row.name))} ditolak, jadi yang dihitung ${real}.`,
  }[column];
  return {
    explain: `Kamu menulis ${writeNumber(yours)} untuk ${name}. ${worked}`,
    ask: `Di buku berikutnya, baris mana yang cocok dengan penjelasan di bawah “${name}”?`,
  };
}

export function donorsMissed(results: readonly DonorResult[]): string | null {
  const missed = results.filter(({ right }) => !right).length;
  return missed === 0 ? null : `${COUNT_WORDS[missed]} angka membuat repot.`;
}
