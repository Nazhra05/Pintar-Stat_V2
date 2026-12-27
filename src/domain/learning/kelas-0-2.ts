import type { IlaHint } from "./hint";
import { shuffled } from "./practice-queue";

/**
 * Mengolah Data. The learner turns records into a recap four times: counts reports per kecamatan,
 * restacks the same reports for another question, adds up what the slips ask for instead of counting
 * them, then composes the recap that a new request needs.
 * Basis: `ringkasan-pembelajaran-pss.md` section 01; "tabulasi": `modul-03` section 5.2.1.
 */

export const LESSON_02_TOTAL_STEPS = 4;

export type Kecamatan = "Sangir" | "Sungai Pagu" | "Pauh Duo";
export const KECAMATAN: readonly Kecamatan[] = ["Sangir", "Sungai Pagu", "Pauh Duo"];

function sum(numbers: readonly number[]): number {
  return numbers.reduce((total, number) => total + number, 0);
}

/** For a sentence that starts with a small number. */
export const AMOUNT_WORDS = ["", "Satu", "Dua", "Tiga", "Empat", "Lima"];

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

/** What the learner typed, in the order of `KECAMATAN`. */
export type CountInput = readonly string[];
export const EMPTY_COUNTS: CountInput = KECAMATAN.map(() => "");

export function isCountInputReady(input: CountInput): boolean {
  return input.every((text) => /^\d{1,3}$/.test(text.trim()));
}

/** Null when every kecamatan has its own number of reports. */
export function countProblem(input: CountInput): { readonly label: string; readonly why: string } | null {
  const reports = reportsOf(0);
  const typed = input.map(Number);
  if (KECAMATAN.every((name, i) => typed[i] === reports.filter((r) => r.kecamatan === name).length)) return null;
  const total = sum(typed);
  if (total < reports.length) {
    return {
      label: `Baru ${total} dari ${reports.length} laporan yang terhitung.`,
      why: "Ada warga yang sudah melapor, tetapi tidak masuk hitungan.",
    };
  }
  return total > reports.length
    ? {
        label: `Kamu mencatat ${total} laporan, padahal yang masuk ${reports.length}.`,
        why: "Angkanya lebih banyak daripada kertasnya.",
      }
    : {
        label: "Jumlahnya cocok, tetapi ada yang tertukar.",
        why: "Ada laporan yang tercatat di kecamatan lain.",
      };
}

/** The same papers are counted again, so one kecamatan is named but never its number. */
export function countHint(input: CountInput): IlaHint {
  const reports = reportsOf(0);
  const counts = KECAMATAN.map((name, i) => {
    const typed = Number(input[i]);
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

export type PileBy = "kecamatan" | "kerusakan" | "pelapor";
export const PILE_CHOICES: readonly PileBy[] = ["kecamatan", "kerusakan", "pelapor"];

export interface Pile {
  readonly name: string;
  /** The last one lies on top. */
  readonly reports: readonly Report[];
}

const PILE_NAME: Readonly<Record<PileBy, (report: Report) => string>> = {
  kecamatan: (report) => report.kecamatan,
  kerusakan: (report) => report.damage,
  pelapor: (report) => report.reporter,
};

/** `onTop` is the report the learner pulled out: it moves to the top of its pile. */
export function pileUp(reports: readonly Report[], by: PileBy, onTop: string | null): readonly Pile[] {
  const names: Readonly<Record<PileBy, readonly string[]>> = {
    kecamatan: KECAMATAN,
    kerusakan: TOOLS.map((tool) => tool.repairs),
    pelapor: reports.map((report) => report.reporter),
  };
  const ordered = [
    ...reports.filter((report) => report.reporter !== onTop),
    ...reports.filter((report) => report.reporter === onTop),
  ];
  return names[by].map((name) => ({
    name,
    reports: ordered.filter((report) => PILE_NAME[by](report) === name),
  }));
}

export function repairedWith(reports: readonly Report[], tool: Tool): readonly Report[] {
  const repairs = TOOLS.find((option) => option.name === tool)?.repairs;
  return reports.filter((report) => report.damage === repairs);
}

export function isBestTool(reports: readonly Report[], tool: Tool): boolean {
  const repaired = repairedWith(reports, tool).length;
  return TOOLS.every((other) => other.name === tool || repairedWith(reports, other.name).length < repaired);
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
  const tallest = pileUp(reports, by, null).reduce((a, b) => (b.reports.length > a.reports.length ? b : a));
  return {
    explain:
      by === "kecamatan"
        ? `Waktu regu berangkat, laporannya ditumpuk per kecamatan. Tumpukan tertinggi, ${tallest.name}, berisi tiga macam kerusakan. ${tool} hanya cocok untuk satu macam, jadi tinggi tumpukan itu tidak menunjukkan alatnya.`
        : `Waktu regu berangkat, laporannya ditumpuk per pelapor: ${reports.length} tumpukan, masing-masing satu kertas. Tidak ada tumpukan yang lebih tinggi, jadi tidak kelihatan alat mana yang paling dibutuhkan.`,
    ask: "Cara menumpuk mana yang mengumpulkan laporan dengan alat yang sama?",
  };
}

/* ---------- Screen 3: trucks for the fertilizer ---------- */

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
  readonly materi: string;
  readonly peserta: number;
}

export const TRAINING_SETS: readonly (readonly Training[])[] = [
  [
    { kecamatan: "Sangir", materi: "Menjahit", peserta: 20 },
    { kecamatan: "Sungai Pagu", materi: "Komputer", peserta: 15 },
    { kecamatan: "Pauh Duo", materi: "Menjahit", peserta: 10 },
    { kecamatan: "Sangir", materi: "Komputer", peserta: 10 },
    { kecamatan: "Pauh Duo", materi: "Menjahit", peserta: 5 },
    { kecamatan: "Sangir", materi: "Menjahit", peserta: 10 },
  ],
  [
    { kecamatan: "Sungai Pagu", materi: "Memasak", peserta: 10 },
    { kecamatan: "Pauh Duo", materi: "Las", peserta: 15 },
    { kecamatan: "Sungai Pagu", materi: "Las", peserta: 20 },
    { kecamatan: "Sangir", materi: "Las", peserta: 15 },
    { kecamatan: "Sungai Pagu", materi: "Memasak", peserta: 10 },
    { kecamatan: "Pauh Duo", materi: "Las", peserta: 10 },
  ],
  [
    { kecamatan: "Pauh Duo", materi: "Servis motor", peserta: 20 },
    { kecamatan: "Sangir", materi: "Merias", peserta: 10 },
    { kecamatan: "Pauh Duo", materi: "Merias", peserta: 10 },
    { kecamatan: "Sungai Pagu", materi: "Merias", peserta: 10 },
    { kecamatan: "Pauh Duo", materi: "Servis motor", peserta: 15 },
    { kecamatan: "Sungai Pagu", materi: "Merias", peserta: 10 },
  ],
];

export function trainingsOf(round: number): readonly Training[] {
  return TRAINING_SETS[round % TRAINING_SETS.length];
}

export type Per = "kecamatan" | "materi" | "digabung";
export type Counted = "pertemuan" | "peserta";
export const PER_NAMES: Readonly<Record<Per, string>> = {
  kecamatan: "Per kecamatan",
  materi: "Per materi",
  digabung: "Digabung",
};
export const COUNTED_NAMES: Readonly<Record<Counted, string>> = {
  pertemuan: "Jumlah pertemuan",
  peserta: "Jumlah peserta",
};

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

export function recapRows(trainings: readonly Training[], per: Per): readonly RecapRow[] {
  const nameOf = (training: Training) => (per === "digabung" ? "Semua" : training[per]);
  const names = per === "kecamatan" ? KECAMATAN : [...new Set(trainings.map(nameOf))];
  return names.map((name) => {
    const own = trainings.filter((training) => nameOf(training) === name);
    return { name, pertemuan: own.length, peserta: sum(own.map((training) => training.peserta)) };
  });
}

export interface RecapRequest {
  readonly id: string;
  readonly from: string;
  readonly look: "cook" | "analyst" | "clerk" | "resident" | "announcer" | "storekeeper" | "courier" | "head" | "driver" | "cleaner";
  /** Never names the grouping or the measure: finding those is the task. */
  readonly text: string;
  readonly needs: { readonly per: Exclude<Per, "digabung">; readonly counted: Counted };
  /** What they want a number for: "tiap ...". */
  readonly each: string;
  /** What is made ready for everyone who joins. */
  readonly thing?: string;
}

export const REQUESTS: readonly RecapRequest[] = [
  {
    id: "dapur",
    from: "Dapur",
    look: "cook",
    text: "Semua yang ikut mendapat nasi kotak. Berapa kotak yang kami antar ke tiap daerah?",
    needs: { per: "kecamatan", counted: "peserta" },
    each: "daerah",
    thing: "nasi kotak",
  },
  {
    id: "percetakan",
    from: "Percetakan",
    look: "analyst",
    text: "Semua yang ikut mendapat buku sesuai yang dipelajarinya. Berapa buku yang kami cetak untuk tiap judul?",
    needs: { per: "materi", counted: "peserta" },
    each: "judul",
    thing: "buku",
  },
  {
    id: "pelatih",
    from: "Pengatur pelatih",
    look: "clerk",
    text: "Satu pelatih mengajar satu keahlian dan dibayar setiap kali datang. Berapa kali tiap pelatih datang?",
    needs: { per: "materi", counted: "pertemuan" },
    each: "pelatih",
  },
  {
    id: "kaus",
    from: "Toko kaus",
    look: "resident",
    text: "Semua yang ikut mendapat kaus. Berapa kaus yang kami kirim ke tiap daerah?",
    needs: { per: "kecamatan", counted: "peserta" },
    each: "daerah",
    thing: "kaus",
  },
  {
    id: "uang-jalan",
    from: "Bagian keuangan",
    look: "announcer",
    text: "Semua yang ikut mendapat uang jalan dalam amplop. Berapa amplop untuk tiap daerah?",
    needs: { per: "kecamatan", counted: "peserta" },
    each: "daerah",
    thing: "amplop",
  },
  {
    id: "perkakas",
    from: "Toko perkakas",
    look: "storekeeper",
    text: "Semua yang ikut membawa pulang perkakas sesuai yang dipelajarinya. Berapa set untuk tiap jenis?",
    needs: { per: "materi", counted: "peserta" },
    each: "jenis",
    thing: "set perkakas",
  },
  {
    id: "sertifikat",
    from: "Pembuat sertifikat",
    look: "analyst",
    text: "Semua yang ikut mendapat sertifikat keahliannya. Berapa lembar untuk tiap keahlian?",
    needs: { per: "materi", counted: "peserta" },
    each: "keahlian",
    thing: "sertifikat",
  },
  {
    id: "alat",
    from: "Penyewaan alat",
    look: "courier",
    text: "Tiap keahlian butuh alat sendiri, disewa setiap kali pelatihan. Berapa kali tiap jenis alat disewa?",
    needs: { per: "materi", counted: "pertemuan" },
    each: "jenis alat",
  },
  {
    id: "video",
    from: "Tim video",
    look: "clerk",
    text: "Setiap pelatihan kami rekam menjadi satu video. Berapa video untuk tiap keahlian?",
    needs: { per: "materi", counted: "pertemuan" },
    each: "keahlian",
  },
  {
    id: "gedung",
    from: "Penjaga gedung",
    look: "head",
    text: "Gedung kami buka setiap kali ada pelatihan. Berapa kali di tiap daerah?",
    needs: { per: "kecamatan", counted: "pertemuan" },
    each: "daerah",
  },
  {
    id: "sopir",
    from: "Sopir",
    look: "driver",
    text: "Pelatih kami antar setiap kali ada pelatihan. Berapa kali ke tiap daerah?",
    needs: { per: "kecamatan", counted: "pertemuan" },
    each: "daerah",
  },
  {
    id: "kebersihan",
    from: "Petugas kebersihan",
    look: "cleaner",
    text: "Ruangan kami bersihkan sesudah setiap pelatihan. Berapa kali di tiap daerah?",
    needs: { per: "kecamatan", counted: "pertemuan" },
    each: "daerah",
  },
];

export const FIRST_REQUESTS: readonly RecapRequest[] = REQUESTS.slice(0, 3);

export function answers(request: RecapRequest, recipe: Recipe): boolean {
  return recipe.per === request.needs.per && recipe.counted === request.needs.counted;
}

/** What happens in the story after a recap has been sent. */
export function outcomeOf(request: RecapRequest, recipe: Recipe, trainings: readonly Training[]): string {
  const [{ pertemuan, peserta }] = recapRows(trainings, "digabung");
  if (answers(request, recipe)) {
    return request.thing
      ? `${peserta} ${request.thing} disiapkan, cukup untuk semua yang ikut.`
      : `${pertemuan} kali pelatihan, dan jelas berapa untuk tiap ${request.each}.`;
  }
  const rightCount = recipe.counted === request.needs.counted;
  const amount = rightCount
    ? "Jumlah seluruhnya cocok."
    : request.thing
      ? `Yang disiapkan hanya ${pertemuan} ${request.thing}, padahal yang ikut ${peserta} orang.`
      : `Mereka mengira pelatihannya ${peserta} kali, padahal hanya ${pertemuan} kali.`;
  return recipe.per === request.needs.per
    ? amount
    : `${amount} Angka untuk tiap ${request.each} tidak ada di rekapmu.`;
}

function inWords(items: readonly (string | number)[]): string {
  return `${items.slice(0, -1).join(", ")}${items.length > 2 ? "," : ""} dan ${items.at(-1)}`;
}

/** About one missed request; the grouping comes before the measure. The next try brings other requests. */
export function recapHint(request: RecapRequest, recipe: Recipe, trainings: readonly Training[]): IlaHint {
  const { from, needs, each, thing } = request;
  const rows = recapRows(trainings, recipe.per);
  if (recipe.per !== needs.per) {
    const groups = (of: readonly RecapRow[]) => inWords(of.map((row) => row.name));
    const got = recipe.per === "digabung" ? "digabung menjadi satu angka" : `berisi angka untuk ${groups(rows)}`;
    return {
      explain: `${from} butuh angka untuk tiap ${each}, tetapi rekapmu ${got}. Yang cocok dengan ${each} adalah kolom ${needs.per === "materi" ? "Materi" : "Kecamatan"}, yaitu ${groups(recapRows(trainings, needs.per))}.`,
      ask: "Di permintaan berikutnya, kata sesudah “tiap” cocok dengan kolom yang mana?",
    };
  }
  const { name, pertemuan, peserta } = rows.reduce((most, row) => (row.pertemuan > most.pertemuan ? row : most));
  const joined = trainings.filter((training) => training[needs.per] === name).map((training) => training.peserta);
  return {
    explain:
      needs.counted === "peserta"
        ? `Rekapmu menulis ${pertemuan} untuk ${name}, karena yang kamu hitung pertemuannya. Di ${pertemuan} pertemuan itu ikut ${inWords(joined)} orang, dan semuanya mendapat ${thing}. Jadi yang dihitung pesertanya, ${peserta} orang.`
        : `Rekapmu menulis ${peserta} untuk ${name}, karena yang kamu hitung pesertanya. ${from} butuh satu untuk tiap pertemuan. Di catatan ada ${pertemuan} baris ${name}, jadi ${pertemuan} kali.`,
    ask: "Di permintaan berikutnya, yang dibutuhkan satu untuk tiap orang, atau satu untuk tiap pertemuan?",
  };
}

/** `sent` holds one recipe per request, in the same order. */
export function missedRequests(
  requests: readonly RecapRequest[],
  sent: readonly Recipe[]
): readonly RecapRequest[] {
  return requests.filter((request, i) => !answers(request, sent[i]));
}

function sameNeeds(a: RecapRequest, b: RecapRequest): boolean {
  return a.needs.per === b.needs.per && a.needs.counted === b.needs.counted;
}

/**
 * A new request for every miss, and one with other needs when fewer than three were missed, so the
 * same recap never answers a whole round.
 */
export function nextRequests(
  missed: readonly RecapRequest[],
  usedIds: readonly string[],
  random: () => number
): readonly RecapRequest[] {
  const other = shuffled(REQUESTS, random).find((request) => !missed.some((miss) => sameNeeds(miss, request)));
  const wanted = missed.length < FIRST_REQUESTS.length && other ? [...missed, other] : missed;
  return shuffled(
    wanted.map((want) => {
      const alike = shuffled(REQUESTS.filter((request) => sameNeeds(want, request)), random);
      return alike.find((request) => !usedIds.includes(request.id)) ?? alike[0];
    }),
    random
  );
}
