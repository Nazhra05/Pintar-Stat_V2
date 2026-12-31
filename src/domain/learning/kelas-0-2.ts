import type { IlaHint } from "./hint";

/**
 * Mengolah Data. The learner turns records into a recap four times: counts reports per kecamatan,
 * restacks the same reports for another question, adds up what the slips ask for instead of counting
 * them, then composes the recap that a request needs. One week at the agriculture office (D-67).
 * Basis: `ringkasan-pembelajaran-pss.md` section 01; "tabulasi": `modul-03` section 5.2.1.
 */

export const LESSON_02_TOTAL_STEPS = 4;

export type Kecamatan = "Sangir" | "Sungai Pagu" | "Pauh Duo";
export const KECAMATAN: readonly Kecamatan[] = ["Sangir", "Sungai Pagu", "Pauh Duo"];

function sum(numbers: readonly number[]): number {
  return numbers.reduce((total, number) => total + number, 0);
}

/** For a sentence that starts with a small number. */
const AMOUNT_WORDS = ["", "Satu", "Dua", "Tiga", "Empat", "Lima"];

/* ---------- The irrigation reports of screens 1 and 2 ---------- */

export type Damage = "Tersumbat" | "Bocor" | "Pintu macet";
export type Tool = "Sekop" | "Semen" | "Kunci pintu air";

export const TOOLS: readonly { readonly name: Tool; readonly repairs: Damage; readonly use: string }[] = [
  { name: "Sekop", repairs: "Tersumbat", use: "saluran tersumbat" },
  { name: "Semen", repairs: "Bocor", use: "saluran bocor" },
  { name: "Kunci pintu air", repairs: "Pintu macet", use: "pintu macet" },
];

export interface Report {
  /** Also the id: nobody reports twice. */
  readonly reporter: string;
  readonly kecamatan: Kecamatan;
  readonly damage: Damage;
}

/**
 * One set per try, each with another tool as the best one. The last report of a kecamatan lies on top
 * of its pile; on the tallest pile that is never the most common damage.
 */
export const REPORT_SETS: readonly (readonly Report[])[] = [
  [
    { reporter: "Bu Erna", kecamatan: "Sangir", damage: "Tersumbat" },
    { reporter: "Pak Mardi", kecamatan: "Sungai Pagu", damage: "Tersumbat" },
    { reporter: "Pak Zul", kecamatan: "Sangir", damage: "Pintu macet" },
    { reporter: "Bu Lis", kecamatan: "Pauh Duo", damage: "Tersumbat" },
    { reporter: "Pak Dedi", kecamatan: "Sangir", damage: "Tersumbat" },
    { reporter: "Bu Yusna", kecamatan: "Sungai Pagu", damage: "Tersumbat" },
    { reporter: "Pak Ujang", kecamatan: "Sangir", damage: "Bocor" },
  ],
  [
    { reporter: "Pak Rizal", kecamatan: "Pauh Duo", damage: "Bocor" },
    { reporter: "Bu Neli", kecamatan: "Sungai Pagu", damage: "Bocor" },
    { reporter: "Bu Wati", kecamatan: "Sangir", damage: "Bocor" },
    { reporter: "Pak Anto", kecamatan: "Pauh Duo", damage: "Pintu macet" },
    { reporter: "Bu Desi", kecamatan: "Sungai Pagu", damage: "Bocor" },
    { reporter: "Pak Hen", kecamatan: "Sangir", damage: "Pintu macet" },
    { reporter: "Bu Rina", kecamatan: "Pauh Duo", damage: "Tersumbat" },
  ],
  [
    { reporter: "Bu Tuti", kecamatan: "Sungai Pagu", damage: "Pintu macet" },
    { reporter: "Pak Jon", kecamatan: "Pauh Duo", damage: "Pintu macet" },
    { reporter: "Pak Eri", kecamatan: "Sungai Pagu", damage: "Pintu macet" },
    { reporter: "Bu Mis", kecamatan: "Sangir", damage: "Bocor" },
    { reporter: "Bu Yen", kecamatan: "Sungai Pagu", damage: "Bocor" },
    { reporter: "Pak Adi", kecamatan: "Pauh Duo", damage: "Pintu macet" },
    { reporter: "Pak Sam", kecamatan: "Sungai Pagu", damage: "Tersumbat" },
  ],
];

export function reportsOf(round: number): readonly Report[] {
  return REPORT_SETS[round % REPORT_SETS.length];
}

/* ---------- Screen 1: count the reports per kecamatan ---------- */

export const COUNT_STORY: readonly string[] = [
  "Kamu bekerja di dinas pertanian. Senin pagi, ^tujuh laporan irigasi ^rusak masuk ke mejamu.",
  "Dinasmu hanya punya ^satu regu perbaikan. Regu itu berangkat dulu ke kecamatan dengan laporan ^terbanyak.",
];

/** What the learner counted, in the order of `KECAMATAN`. */
export type CountInput = readonly number[];
export const EMPTY_COUNTS: CountInput = KECAMATAN.map(() => 0);

export function isCountInputReady(input: CountInput): boolean {
  return input.every((count) => count > 0);
}

export interface CountProblem {
  readonly title: string;
  readonly text: string;
  /** Whose report was left out; they say it themselves. */
  readonly missed?: Report;
}

/** Null when every kecamatan has its own number of reports. Somebody left out comes before a wrong figure. */
export function countProblem(input: CountInput): CountProblem | null {
  const own = KECAMATAN.map((name) => reportsOf(0).filter((report) => report.kecamatan === name));
  const missed = own.find((reports, i) => input[i] < reports.length)?.at(-1);
  if (missed) {
    return {
      title: "Ada laporan yang belum terhitung.",
      text: `Saya ${missed.reporter} dari ${missed.kecamatan}. Laporan saya belum kamu hitung.`,
      missed,
    };
  }
  const high = own.findIndex((reports, i) => input[i] > reports.length);
  return high < 0
    ? null
    : {
        title: "Ada laporan yang terhitung dua kali.",
        text: `Kamu menulis ${input[high]} untuk ${KECAMATAN[high]}. Kertasnya tidak sebanyak itu.`,
      };
}

/** The same papers are counted again, so one kecamatan is named but never its number. */
export function countHint(input: CountInput): IlaHint {
  const reports = reportsOf(0);
  const counts = KECAMATAN.map((name, i) => {
    const typed = input[i];
    return { name, typed, over: typed - reports.filter((r) => r.kecamatan === name).length };
  });
  const over = sum(counts.map((count) => count.over));
  const high = counts.find((count) => count.over > 0);
  const low = counts.find((count) => count.over < 0);
  const ask = (name: Kecamatan) => `Kertas siapa saja yang bertulisan ${name}?`;
  if (low && over < 0) {
    return {
      explain: `Kamu menulis ${low.typed} untuk ${low.name}, padahal kertasnya lebih banyak. Kecamatannya tertulis di baris pertama tiap kertas, dan urutan kertasnya campur aduk.`,
      ask: ask(low.name),
    };
  }
  const { name, typed } = high!;
  return {
    explain:
      low && over === 0
        ? `Kamu menulis ${typed} untuk ${name}, lebih banyak dari kertasnya. Untuk ${low.name} kamu menulis ${low.typed}, dan itu kurang. Kecamatannya tertulis di baris pertama tiap kertas.`
        : `Kamu menulis ${typed} untuk ${name}, padahal kertasnya tidak sebanyak itu. Kalau satu kertas terhitung dua kali, ada warga yang seolah melapor dua kali.`,
    ask: ask(name),
  };
}

/* ---------- Screen 2: restack the same reports ---------- */

export function toolStory(round: number): string {
  return round === 0
    ? "Hari Selasa, regu berkeliling ke semua kecamatan. Mobilnya hanya muat ^satu dari ^tiga alat."
    : "Tujuh laporan baru masuk, dan regu berkeliling lagi. Mobilnya tetap hanya muat ^satu dari ^tiga alat.";
}

export type PileBy = "kecamatan" | "kerusakan";
export const PILE_CHOICES: readonly PileBy[] = ["kecamatan", "kerusakan"];

export interface Pile {
  readonly name: string;
  readonly reports: readonly Report[];
}

export function pileUp(reports: readonly Report[], by: PileBy): readonly Pile[] {
  return by === "kecamatan"
    ? KECAMATAN.map((name) => ({ name, reports: reports.filter((report) => report.kecamatan === name) }))
    : TOOLS.map(({ repairs }) => ({ name: repairs, reports: reports.filter((report) => report.damage === repairs) }));
}

export function repairedWith(reports: readonly Report[], tool: Tool): readonly Report[] {
  const repairs = TOOLS.find((option) => option.name === tool)?.repairs;
  return reports.filter((report) => report.damage === repairs);
}

export function isBestTool(reports: readonly Report[], tool: Tool): boolean {
  const repaired = repairedWith(reports, tool).length;
  return TOOLS.every((other) => other.name === tool || repairedWith(reports, other.name).length < repaired);
}

const TROUBLE: Readonly<Record<Damage, string>> = {
  Tersumbat: "Saluran saya tersumbat",
  Bocor: "Saluran saya bocor",
  "Pintu macet": "Pintu air saya macet",
};

/** Somebody with the most common damage, who still waits; null for the best tool. */
export function stillWaiting(reports: readonly Report[], tool: Tool): { readonly report: Report; readonly says: string } | null {
  if (isBestTool(reports, tool)) return null;
  const best = TOOLS.find((option) => isBestTool(reports, option.name))!;
  const [report] = repairedWith(reports, best.name);
  return { report, says: `${TROUBLE[report.damage]}, tetapi regunya membawa ${tool.toLowerCase()}.` };
}

/**
 * `by` is how the reports were stacked when the crew left. The next try brings other reports, but the
 * way of stacking that helps stays the same, so it is only named to those who used it.
 */
export function toolHint(reports: readonly Report[], tool: Tool, by: PileBy): IlaHint {
  if (by === "kerusakan") {
    const repaired = repairedWith(reports, tool);
    return {
      explain: `Laporannya sudah ditumpuk per kerusakan. ${tool} cocok untuk tumpukan ${repaired[0].damage}, isinya ${repaired.length} kertas. Di sebelahnya ada tumpukan yang lebih tinggi.`,
      ask: "Di laporan berikutnya, alat apa yang cocok untuk tumpukan tertinggi?",
    };
  }
  const tallest = pileUp(reports, by).reduce((a, b) => (b.reports.length > a.reports.length ? b : a));
  return {
    explain: `Waktu regu berangkat, laporannya ditumpuk per kecamatan. Tumpukan tertinggi, ${tallest.name}, berisi tiga macam kerusakan. ${tool} hanya cocok untuk satu macam, jadi tinggi tumpukan itu tidak menunjukkan alatnya.`,
    ask: "Cara menumpuk mana yang mengumpulkan laporan dengan alat yang sama?",
  };
}

/* ---------- Screen 3: trucks for the fertilizer ---------- */

export function truckStory(round: number): readonly string[] {
  return round === 0
    ? [
        "Hari Rabu, petani dari tiga kecamatan meminta pupuk. Di tiap ^kertas tertulis berapa ^karung yang mereka minta.",
        "Ada tiga truk: ^muat 10, ^20, dan ^40 karung. Semua permintaan harus terangkut.",
      ]
    : ["Permintaan pupuk yang baru sudah datang. Truknya tetap tiga: ^muat 10, ^20, dan ^40 karung."];
}

export type Truck = 10 | 20 | 40;
export const TRUCKS: readonly Truck[] = [10, 20, 40];

/** Sacks per request slip. */
export type Fertilizer = Readonly<Record<Kecamatan, readonly number[]>>;

/** New figures per try. The tallest pile and the largest single slip never belong to the largest amount. */
export const FERTILIZER_SETS: readonly Fertilizer[] = [
  { Sangir: [15, 15, 10], "Sungai Pagu": [20], "Pauh Duo": [2, 3, 2, 3] },
  { Sangir: [2, 1, 2, 1, 2], "Sungai Pagu": [15, 15], "Pauh Duo": [18] },
  { Sangir: [12, 6], "Sungai Pagu": [2, 2, 2, 1, 2], "Pauh Duo": [10, 10, 10, 5] },
];

export function fertilizerOf(round: number): Fertilizer {
  return FERTILIZER_SETS[round % FERTILIZER_SETS.length];
}

export type Destinations = Readonly<Partial<Record<Kecamatan, Truck>>>;

export function destinationOf(destinations: Destinations, truck: Truck): Kecamatan | undefined {
  return KECAMATAN.find((name) => destinations[name] === truck);
}

/** A truck that already stood there trades places, or goes back to the garage. */
export function sendTruck(destinations: Destinations, truck: Truck, to: Kecamatan): Destinations {
  const from = destinationOf(destinations, truck);
  const next = { ...destinations };
  if (from) next[from] = destinations[to];
  next[to] = truck;
  return next;
}

/** Back to the warehouse. */
export function parkTruck(destinations: Destinations, truck: Truck): Destinations {
  const from = destinationOf(destinations, truck);
  return from ? { ...destinations, [from]: undefined } : destinations;
}

export function areTrucksReady(destinations: Destinations): boolean {
  return KECAMATAN.every((name) => destinations[name] !== undefined);
}

export interface Delivery {
  readonly kecamatan: Kecamatan;
  readonly asked: number;
  readonly loaded: number;
  readonly left: number;
}

export function deliver(fertilizer: Fertilizer, destinations: Destinations): readonly Delivery[] {
  return KECAMATAN.map((kecamatan) => {
    const asked = sum(fertilizer[kecamatan]);
    const loaded = Math.min(asked, destinations[kecamatan] ?? 0);
    return { kecamatan, asked, loaded, left: asked - loaded };
  });
}

export function worstDelivery(deliveries: readonly Delivery[]): Delivery {
  return deliveries.reduce((most, delivery) => (delivery.left > most.left ? delivery : most));
}

/** Said by the farmers whose truck was too small by the most. */
export function shortOf(fertilizer: Fertilizer, { kecamatan, loaded }: Delivery): string {
  return `Kami di ${kecamatan} meminta ${fertilizer[kecamatan].join(" + ")} karung. Truknya hanya muat ${loaded}.`;
}

/** The most papers and the most sacks never come from the same kecamatan. */
export function trucksRight(fertilizer: Fertilizer): string {
  const most = (score: (slips: readonly number[]) => number) =>
    KECAMATAN.reduce((a, b) => (score(fertilizer[b]) > score(fertilizer[a]) ? b : a));
  return `Kertas terbanyak dari ${most((slips) => slips.length)}, tetapi karung terbanyak untuk ${most(sum)}. Kali ini isinya yang dijumlah, bukan kertasnya.`;
}

/** Where the truck went that the kecamatan of the result card needed. The next try brings other figures. */
export function truckHint(fertilizer: Fertilizer, destinations: Destinations): IlaHint {
  const worst = worstDelivery(deliver(fertilizer, destinations));
  const needed = TRUCKS.find((truck) => truck >= worst.asked)!;
  const elsewhere = destinationOf(destinations, needed)!;
  const asks = (name: Kecamatan) => {
    const slips = fertilizer[name];
    const request = `${AMOUNT_WORDS[slips.length]} kertas dari ${name} meminta`;
    return slips.length === 1 ? `${request} ${slips[0]} karung.` : `${request} ${slips.join(" + ")}, jadi ${sum(slips)} karung.`;
  };
  return {
    explain: `Truk muatan ${needed} kamu kirim ke ${elsewhere}. ${asks(elsewhere)} ${asks(worst.kecamatan)}`,
    ask: "Di pengiriman berikutnya, berapa karung yang diminta semua kertas dari tiap kecamatan?",
  };
}

/* ---------- Screen 4: compose the recap that a request needs ---------- */

export interface Training {
  readonly kecamatan: Kecamatan;
  readonly materi: "Kompos" | "Mesin";
  readonly peserta: number;
}

export const TRAININGS: readonly Training[] = [
  { kecamatan: "Sangir", materi: "Kompos", peserta: 20 },
  { kecamatan: "Sungai Pagu", materi: "Mesin", peserta: 15 },
  { kecamatan: "Pauh Duo", materi: "Kompos", peserta: 10 },
  { kecamatan: "Sangir", materi: "Mesin", peserta: 10 },
  { kecamatan: "Pauh Duo", materi: "Kompos", peserta: 5 },
  { kecamatan: "Sangir", materi: "Kompos", peserta: 10 },
];

export type Per = "kecamatan" | "materi";
export type Counted = "pertemuan" | "peserta";

/** How the learner makes a recap: grouped by what, and what is counted. */
export interface Recipe {
  readonly per: Per;
  readonly counted: Counted;
}

export interface RecapRow {
  readonly name: string;
  readonly pertemuan: number;
  readonly peserta: number;
}

export function recapRows(per: Per): readonly RecapRow[] {
  return [...new Set(TRAININGS.map((training) => training[per]))].map((name) => {
    const own = TRAININGS.filter((training) => training[per] === name);
    return { name, pertemuan: own.length, peserta: sum(own.map((training) => training.peserta)) };
  });
}

export function recapTitle({ per, counted }: Recipe): string {
  return `${counted === "peserta" ? "Peserta" : "Pertemuan"} per ${per}`;
}

export interface RecapRequest {
  readonly from: string;
  readonly look: "cook" | "analyst" | "clerk" | "resident" | "announcer" | "storekeeper" | "courier" | "head" | "driver" | "cleaner";
  readonly text: string;
  readonly needs: Recipe;
  /** What every participant gets, when that is what is counted. */
  readonly thing?: string;
}

const PER_PERSON = { kecamatan: { per: "kecamatan", counted: "peserta" }, materi: { per: "materi", counted: "peserta" } } as const;
const PER_MEETING = { kecamatan: { per: "kecamatan", counted: "pertemuan" }, materi: { per: "materi", counted: "pertemuan" } } as const;

/** In this order; two that follow each other never need the same recap. */
export const REQUESTS: readonly RecapRequest[] = [
  { from: "Juru masak", look: "cook", text: "Setiap peserta mendapat satu nasi kotak. Berapa kotak untuk tiap kecamatan?", needs: PER_PERSON.kecamatan, thing: "kotak" },
  { from: "Pengatur pelatih", look: "clerk", text: "Tiap materi punya satu pelatih. Berapa kali tiap pelatih harus datang?", needs: PER_MEETING.materi },
  { from: "Pencetak buku", look: "analyst", text: "Setiap peserta mendapat satu buku sesuai materinya. Berapa buku untuk tiap materi?", needs: PER_PERSON.materi, thing: "buku" },
  { from: "Penjaga gedung", look: "head", text: "Gedung dibuka untuk setiap pertemuan. Berapa kali di tiap kecamatan?", needs: PER_MEETING.kecamatan },
  { from: "Penjual kaus", look: "resident", text: "Setiap peserta mendapat satu kaus. Berapa kaus untuk tiap kecamatan?", needs: PER_PERSON.kecamatan, thing: "kaus" },
  { from: "Perekam video", look: "courier", text: "Setiap pertemuan direkam menjadi satu video. Berapa video untuk tiap materi?", needs: PER_MEETING.materi },
  { from: "Pembuat sertifikat", look: "storekeeper", text: "Setiap peserta mendapat satu sertifikat. Berapa sertifikat untuk tiap materi?", needs: PER_PERSON.materi, thing: "sertifikat" },
  { from: "Petugas kebersihan", look: "cleaner", text: "Ruangan dibersihkan sesudah setiap pertemuan. Berapa kali di tiap kecamatan?", needs: PER_MEETING.kecamatan },
];

/** The first two are told about together; whoever comes later is told about alone. */
export function requestStory(request: RecapRequest): readonly string[] {
  return REQUESTS.indexOf(request) < 2
    ? [
        "Hari Kamis, kamu memegang catatan ^enam pelatihan petani. Tiap baris adalah satu pertemuan.",
        "^Juru masak dan ^pengatur pelatih membutuhkan rekap yang berbeda dari catatan itu.",
      ]
    : [`^${request.from} juga membutuhkan rekap dari catatan pelatihan itu.`];
}

export function answers({ needs }: RecapRequest, { per, counted }: Recipe): boolean {
  return per === needs.per && counted === needs.counted;
}

/** The next in line, but nobody who needs the same recap as the one who has been helped. */
export function requestAfter(current: RecapRequest, helped: RecapRequest | null): RecapRequest {
  const at = REQUESTS.indexOf(current);
  const others = [...REQUESTS.slice(at + 1), ...REQUESTS.slice(0, at + 1)];
  return others.find((request) => !helped || !answers(helped, request.needs))!;
}

/** What the one who asked says about the recap. */
export function replyTo(request: RecapRequest, recipe: Recipe): string {
  const { needs, thing } = request;
  const rows = recapRows(needs.per);
  const [peserta, pertemuan] = [sum(rows.map((row) => row.peserta)), sum(rows.map((row) => row.pertemuan))];
  if (answers(request, recipe)) {
    return thing
      ? `Pas, ${peserta} ${thing} untuk ${peserta} peserta. Sekarang jelas berapa untuk tiap ${needs.per}.`
      : `Pas, semuanya ${pertemuan} pertemuan. Sekarang jelas berapa untuk tiap ${needs.per}.`;
  }
  if (recipe.per !== needs.per) return `Saya butuh angka untuk tiap ${needs.per}. Di rekap ini angkanya per ${recipe.per}.`;
  return thing
    ? `Di rekap ini hanya ada ${pertemuan} ${thing}, padahal pesertanya ${peserta} orang.`
    : "Angka di rekap ini jumlah orangnya. Saya butuh berapa kali pertemuannya.";
}

function inWords(items: readonly (string | number)[]): string {
  return `${items.slice(0, -1).join(", ")}${items.length > 2 ? "," : ""} dan ${items.at(-1)}`;
}

/** The grouping comes before the measure. The next try brings another request. */
export function recapHint({ from, needs, thing }: RecapRequest, recipe: Recipe): IlaHint {
  const names = (per: Per) => inWords(recapRows(per).map((row) => row.name));
  if (recipe.per !== needs.per) {
    return {
      explain: `${from} butuh angka untuk tiap ${needs.per}, tetapi rekapmu berisi angka untuk ${names(recipe.per)}. Yang dikelompokkan seharusnya kolom ${needs.per === "materi" ? "Materi" : "Kecamatan"}: ${names(needs.per)}.`,
      ask: "Di permintaan berikutnya, angkanya diminta untuk tiap apa?",
    };
  }
  const { name, pertemuan, peserta } = recapRows(needs.per).reduce((most, row) => (row.pertemuan > most.pertemuan ? row : most));
  const joined = TRAININGS.filter((training) => training[needs.per] === name).map((training) => training.peserta);
  return {
    explain: thing
      ? `Rekapmu menulis ${pertemuan} untuk ${name}, karena yang kamu hitung pertemuannya. Di ${pertemuan} pertemuan itu ikut ${inWords(joined)} orang, dan setiap orang mendapat satu ${thing}. Jadi yang dihitung pesertanya, ${peserta} orang.`
      : `Rekapmu menulis ${peserta} untuk ${name}, karena yang kamu hitung pesertanya. ${from} butuh banyaknya pertemuan. Di catatan ada ${pertemuan} baris ${name}, jadi ${pertemuan} kali.`,
    ask: "Di permintaan berikutnya, yang dibutuhkan satu untuk tiap orang, atau satu untuk tiap pertemuan?",
  };
}
