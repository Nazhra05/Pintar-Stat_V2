import { writeNumber } from "./calculator";
import type { IlaHint } from "./hint";

/**
 * Sumbu Grafik. The learner sets where the axis of a price poster starts, divides minibuses by
 * a chart of somebody else, sets the axis of a line for the night officer, then checks three charts
 * at once before a meeting. Everybody in the stories acts on the drawn picture, not on the figures.
 * Desk practice, not in the modules. Card: `docs/content/v3/14-sumbu-grafik.md`.
 */

export const LESSON_32_TOTAL_STEPS = 4;

/** The two places that are compared on screens 2 and 4. */
export const PLACES = ["Sangir", "Pauh Duo"] as const;

/** What happened, for the result card. Null stands for the right answer. */
export interface Outcome {
  readonly label: string;
  readonly why: string;
}

/* ---------- The drawn picture ---------- */

export interface Axis {
  readonly start: number;
  readonly top: number;
}

/** The plot area of every chart, so that a slope judged here is the slope that is drawn. */
export const PLOT = { width: 240, height: 130 } as const;

/** Height in the plot area, from 0 to 1. */
export function drawnHeight(value: number, { start, top }: Axis): number {
  return Math.min(1, Math.max(0, (value - start) / (top - start)));
}

/** How steep a line climbs from its first point to its last, in degrees, as drawn. */
export function drawnSlope(values: readonly number[], axis: Axis): number {
  const climb = (drawnHeight(values[values.length - 1], axis) - drawnHeight(values[0], axis)) * PLOT.height;
  const run = (PLOT.width * (values.length - 1)) / values.length;
  return (Math.atan2(climb, run) * 180) / Math.PI;
}

/** From here on a passer-by sees that a line goes up. */
export const SEEN_SLOPE = 8;

const TICK_STEPS = [1, 2, 10, 20, 100, 200];

/** The figures written along the axis: always where it starts, and where it ends when there is room. */
export function ticksOf({ start, top }: Axis): readonly number[] {
  const step = TICK_STEPS.find((one) => (top - start) / one <= 6) ?? top - start;
  const ticks = Array.from({ length: Math.floor((top - start) / step) + 1 }, (_, i) => start + i * step);
  return top - ticks[ticks.length - 1] >= step / 2 ? [...ticks, top] : ticks;
}

/* ---------- Screen 1: the price poster at the bus stop ---------- */

export interface Price {
  readonly place: string;
  /** In thousands of rupiah for a kilo. */
  readonly price: number;
}

export interface PriceCase {
  /** Sangir, where the poster hangs, comes first; the cheapest place comes last. */
  readonly prices: readonly Price[];
  /** Where the axis may start, the last one as the app has set it. */
  readonly starts: readonly number[];
  readonly top: number;
  /** The ojek there and back, in thousands. */
  readonly fare: number;
}

const PRICE_CASES: readonly (Omit<PriceCase, "prices"> & { readonly kilo: readonly [number, number, number] })[] = [
  { kilo: [52, 50, 48], starts: [0, 10, 20, 30, 40, 46], top: 54, fare: 15 },
  { kilo: [65, 62, 60], starts: [0, 10, 20, 30, 40, 50, 58], top: 66, fare: 18 },
  { kilo: [44, 42, 38], starts: [0, 10, 20, 30, 36], top: 46, fare: 20 },
  { kilo: [57, 54, 52], starts: [0, 10, 20, 30, 40, 50], top: 58, fare: 18 },
  { kilo: [36, 34, 33], starts: [0, 10, 20, 30, 32], top: 37, fare: 12 },
];
const PRICE_PLACES = ["Sangir", "Sungai Pagu", "Pauh Duo"];

export function priceCaseOf(round: number): PriceCase {
  const { kilo, ...rest } = PRICE_CASES[round % PRICE_CASES.length];
  return { ...rest, prices: PRICE_PLACES.map((place, i) => ({ place, price: kilo[i] })) };
}

export const BUYERS = 10;
/** One entry for each buyer who can be tempted: how much cheaper than it is Pauh Duo has to look. */
const TEMPTED_FROM = [0.005, 0.025, 0.05, 0.1, 0.2, 0.35, 0.5, 0.6];

/** How many of the ten take the ojek to Pauh Duo. */
export function ridersOf({ prices, top }: PriceCase, start: number): number {
  const [here, , there] = prices.map(({ price }) => price);
  const looks = drawnHeight(there, { start, top }) / drawnHeight(here, { start, top });
  const cheaperThanItIs = 1 - looks / (there / here);
  return TEMPTED_FROM.filter((from) => cheaperThanItIs > from).length;
}

export function savingOf({ prices }: PriceCase): number {
  return prices[0].price - prices[2].price;
}

export function posterOutcome(current: PriceCase, start: number): Outcome | null {
  const riders = ridersOf(current, start);
  if (riders === 0) return null;
  return {
    label: riders === 1 ? "Bu Yeni naik ojek ke Pauh Duo." : `${riders} dari ${BUYERS} pembeli naik ojek ke Pauh Duo.`,
    why: `Bu Yeni bayar ojek ${current.fare} ribu pulang pergi, tetapi hanya hemat ${savingOf(current)} ribu. Di papanmu, cabai Pauh Duo terlihat lebih murah daripada aslinya.`,
  };
}

/** The axis belongs at 0 in every case, so this stops at the heights as they were drawn. */
export function posterHint({ prices: [here, , there] }: PriceCase, start: number): IlaHint {
  return {
    explain: `Harga sekilo di ${here.place} ${here.price} ribu, di ${there.place} ${there.price} ribu. Grafik yang kamu pasang mulai dari ${start}, jadi batangnya hanya setinggi ${here.price - start} dan ${there.price - start}. Pembeli membandingkan tinggi itu.`,
    ask: `Di papan berikutnya, apakah batang ${there.place} terlihat semurah harganya?`,
  };
}

/* ---------- Screen 2: the minibuses for the supporters ---------- */

export const SEATS = 10;

export interface FanCase {
  /** Supporters in Sangir and in Pauh Duo, always whole cars. */
  readonly fans: readonly [number, number];
  readonly axis: Axis;
}

const FAN_CASES: readonly FanCase[] = [
  { fans: [110, 100], axis: { start: 90, top: 110 } },
  { fans: [80, 120], axis: { start: 60, top: 120 } },
  { fans: [130, 100], axis: { start: 90, top: 130 } },
  { fans: [90, 130], axis: { start: 70, top: 130 } },
  { fans: [140, 100], axis: { start: 80, top: 140 } },
  { fans: [90, 110], axis: { start: 80, top: 110 } },
];

export function fanCaseOf(round: number): FanCase {
  return FAN_CASES[round % FAN_CASES.length];
}

export function carsOf({ fans }: FanCase): number {
  return (fans[0] + fans[1]) / SEATS;
}

/** What leaves and who stays behind in both places, when Sangir gets `cars` cars. */
export function departures(current: FanCase, cars: number): readonly { readonly full: number; readonly empty: number; readonly left: number }[] {
  return [cars, carsOf(current) - cars].map((given, i) => {
    const needed = current.fans[i] / SEATS;
    return { full: Math.min(given, needed), empty: Math.max(0, given - needed), left: Math.max(0, needed - given) * SEATS };
  });
}

export function carOutcome(current: FanCase, cars: number): Outcome | null {
  const sides = departures(current, cars);
  const short = sides.findIndex(({ left }) => left > 0);
  if (short < 0) return null;
  return {
    label: `${sides[short].left} orang ${PLACES[short]} tertinggal di pinggir jalan.`,
    why: `${sides[1 - short].empty} mobil ${PLACES[1 - short]} berangkat kosong. Yang mau menonton ${current.fans[0]} orang dari Sangir dan ${current.fans[1]} orang dari Pauh Duo.`,
  };
}

export function carHint(current: FanCase, cars: number): IlaHint {
  const { fans, axis } = current;
  const tallest = fans[0] > fans[1] ? 0 : 1;
  const times = (fans[tallest] - axis.start) / (fans[1 - tallest] - axis.start);
  return {
    explain: `Grafik panitia mulai dari ${axis.start}, jadi batang ${PLACES[tallest]} tergambar ${times} kali setinggi batang ${PLACES[1 - tallest]}. Orangnya ${fans[0]} dan ${fans[1]}, jadi butuh ${fans[0] / SEATS} dan ${fans[1] / SEATS} mobil, sedangkan kamu membagi ${cars} dan ${carsOf(current) - cars}.`,
    ask: "Di grafik berikutnya, angka berapa yang sejajar dengan puncak tiap batang?",
  };
}

/* ---------- Screen 3: the temperature of Naufal ---------- */

export const HOURS = ["pagi", "siang", "sore", "malam"] as const;
/** From 0, as on the poster, up to just below the lowest temperature. */
export const FEVER_STARTS: readonly number[] = [0, 10, 20, 30, 35, 36];
export const FEVER_TOP = 40;

const FEVER_CASES: readonly (readonly number[])[] = [
  [36.8, 37.4, 38.2, 39.1],
  [37.2, 37.6, 38.1, 38.7],
  [36.6, 37.5, 38.6, 39.4],
  [37.1, 37.5, 38.2, 38.7],
  [36.9, 37.3, 38.4, 39.3],
];

export function feverOf(round: number): readonly number[] {
  return FEVER_CASES[round % FEVER_CASES.length];
}

export function feverSeen(fever: readonly number[], start: number): boolean {
  return drawnSlope(fever, { start, top: FEVER_TOP }) >= SEEN_SLOPE;
}

export function feverWords(fever: readonly number[]): string {
  return `dari ${writeNumber(fever[0])} ke ${writeNumber(fever[fever.length - 1])} derajat`;
}

export function feverOutcome(fever: readonly number[], start: number): Outcome | null {
  if (feverSeen(fever, start)) return null;
  return {
    label: "Demam Naufal baru ditolong pagi harinya.",
    why: `Suhunya naik ${feverWords(fever)}, tetapi dari pintu garisnya terlihat hampir datar. Sekarang Naufal sudah minum obat dan mulai pulih.`,
  };
}

/** Nearly the same start fits in every case, so this stops at the empty space under the line. */
export function feverHint(fever: readonly number[], start: number): IlaHint {
  const degrees = (value: number) => writeNumber(Math.round(value * 10) / 10);
  return {
    explain: `Suhu Naufal naik ${degrees(lastOf(fever) - fever[0])} derajat. Grafikmu mulai dari ${start}, jadi di bawah garisnya ada ruang kosong ${degrees(fever[0] - start)} derajat. Di samping ruang sebesar itu, kenaikannya hampir tidak terlihat.`,
    ask: "Di grafik berikutnya, berapa derajat ruang kosong di bawah garisnya?",
  };
}

/* ---------- Screen 4: three charts for the meeting ---------- */

export interface ChartPart {
  /** The place or the thing, for the names of the controls. */
  readonly name: string;
  readonly title: string;
  readonly labels: readonly string[];
  readonly values: readonly number[];
  /** As the other office sent it. */
  readonly sent: Axis;
  readonly starts: readonly number[];
  readonly tops: readonly number[];
}

export type Topic = "road" | "fridge" | "lamps";

export interface MeetingChart {
  readonly topic: Topic;
  /** One chart, or two side by side. */
  readonly parts: readonly ChartPart[];
}

/** In billions of rupiah. */
export const ROAD_MONEY = 20;

interface MeetingCase {
  readonly road: { readonly km: readonly [number, number]; readonly starts: readonly number[]; readonly top: number; readonly cut: boolean };
  readonly fridge: { readonly degrees: readonly number[]; readonly top: number };
  /** Dead street lamps in Sangir over three years; Pauh Duo has ten times as many. */
  readonly lamps: { readonly dead: readonly number[]; readonly leftTop: number };
}

const FRIDGE_TOPS = [10, 50, 100, 500];

/** In every case one or two charts mislead, and never the same ones twice in a row. */
const MEETING_CASES: readonly MeetingCase[] = [
  {
    road: { km: [96, 92], starts: [0, 60, 80, 90], top: 100, cut: true },
    fridge: { degrees: [4, 5, 7, 9], top: 10 },
    lamps: { dead: [20, 30, 40], leftTop: 50 },
  },
  {
    road: { km: [83, 88], starts: [0, 50, 70, 80], top: 90, cut: false },
    fridge: { degrees: [3, 4, 6, 9], top: 100 },
    lamps: { dead: [30, 25, 45], leftTop: 50 },
  },
  {
    road: { km: [74, 78], starts: [0, 50, 60, 70], top: 80, cut: true },
    fridge: { degrees: [4, 6, 8, 9], top: 50 },
    lamps: { dead: [25, 40, 30], leftTop: 500 },
  },
  {
    road: { km: [57, 53], starts: [0, 30, 40, 50], top: 60, cut: true },
    fridge: { degrees: [5, 6, 7, 9], top: 10 },
    lamps: { dead: [40, 30, 35], leftTop: 50 },
  },
  {
    road: { km: [88, 95], starts: [0, 50, 70, 80], top: 100, cut: false },
    fridge: { degrees: [3, 5, 6, 9], top: 100 },
    lamps: { dead: [20, 35, 40], leftTop: 50 },
  },
];

/** The three charts, in another order every round. */
export function meetingOf(round: number): readonly MeetingChart[] {
  const { road, fridge, lamps } = MEETING_CASES[round % MEETING_CASES.length];
  const lampPart = (name: string, times: number, sentTop: number, starts: readonly number[], tops: readonly number[]): ChartPart => ({
    name: `lampu ${name}`,
    title: `Lampu jalan mati, ${name}`,
    labels: ["2023", "2024", "2025"],
    values: lamps.dead.map((dead) => dead * times),
    sent: { start: 0, top: sentTop },
    starts,
    tops,
  });
  const charts: readonly MeetingChart[] = [
    {
      topic: "road",
      parts: [
        {
          name: "jalan rusak",
          title: "Panjang jalan rusak (km)",
          labels: PLACES,
          values: road.km,
          sent: { start: road.cut ? road.starts[road.starts.length - 1] : 0, top: road.top },
          starts: road.starts,
          tops: [road.top, 200, 500],
        },
      ],
    },
    {
      topic: "fridge",
      parts: [
        {
          name: "lemari vaksin",
          title: "Suhu lemari vaksin (°C), pukul 06 sampai 15",
          labels: ["06", "09", "12", "15"],
          values: fridge.degrees,
          sent: { start: 0, top: fridge.top },
          starts: [0, 1, 2],
          tops: FRIDGE_TOPS,
        },
      ],
    },
    {
      topic: "lamps",
      parts: [
        lampPart("Sangir", 1, lamps.leftTop, [0, 10, 15], [50, 100, 500, 1000]),
        lampPart("Pauh Duo", 10, 500, [0, 50, 100], [500, 1000]),
      ],
    },
  ];
  return charts.map((_, i) => charts[(i + round) % charts.length]);
}

/** Divides something the way the bars look: by their drawn heights. */
function sharedByHeight(total: number, bars: readonly { readonly value: number; readonly axis: Axis }[]): readonly [number, number] {
  const [first, second] = bars.map(({ value, axis }) => drawnHeight(value, axis));
  const share = Math.round((total * first) / (first + second));
  return [share, total - share];
}

/** What the meeting gives to Sangir and to Pauh Duo, in billions. */
export function roadMoney({ parts: [road] }: MeetingChart, axis: Axis): readonly [number, number] {
  return sharedByHeight(ROAD_MONEY, road.values.map((value) => ({ value, axis })));
}

const lastOf = (values: readonly number[]) => values[values.length - 1];

/** One new lamp for each dead one. */
export function newLamps({ parts }: MeetingChart): number {
  return parts.reduce((sum, { values }) => sum + lastOf(values), 0);
}

export function lampShares(chart: MeetingChart, axes: readonly Axis[]): readonly [number, number] {
  return sharedByHeight(newLamps(chart), chart.parts.map(({ values }, i) => ({ value: lastOf(values), axis: axes[i] })));
}

/** One line of the results. */
export interface Result {
  readonly right: boolean;
  readonly label: string;
  readonly why?: string;
}

export function chartResult(chart: MeetingChart, axes: readonly Axis[]): Result {
  const { values } = chart.parts[0];
  if (chart.topic === "fridge") {
    if (drawnSlope(values, axes[0]) >= SEEN_SLOPE) {
      return { right: true, label: "Lemari vaksin langsung diperbaiki, vaksinnya selamat." };
    }
    return {
      right: false,
      label: "Lemari vaksin tidak diperiksa, vaksinnya rusak.",
      why: `Suhunya naik dari ${values[0]} ke ${lastOf(values)} derajat, tetapi di layar rapat garisnya terlihat hampir datar.`,
    };
  }
  if (chart.topic === "road") {
    const money = roadMoney(chart, axes[0]);
    if (money[0] === money[1]) {
      return { right: true, label: `Sangir dan Pauh Duo sama-sama dapat ${money[0]} miliar.` };
    }
    return {
      right: false,
      label: `Sangir dapat ${money[0]} miliar, Pauh Duo ${money[1]} miliar.`,
      why: `Jalan rusaknya hampir sama, ${values[0]} km dan ${values[1]} km. Di layar rapat, beda tinggi batangnya terlihat lebih besar.`,
    };
  }
  const shares = lampShares(chart, axes);
  const dead = chart.parts.map((part) => lastOf(part.values));
  if (shares[0] === dead[0]) {
    return { right: true, label: `${dead[0]} lampu untuk Sangir, ${dead[1]} untuk Pauh Duo. Semua jalan terang.` };
  }
  const short = shares[0] < dead[0] ? 0 : 1;
  const missing = dead[short] - shares[short];
  return {
    right: false,
    label: `${missing} lampu menumpuk di ${PLACES[1 - short]}, ${missing} lampu jalan ${PLACES[short]} tetap mati.`,
    why: `Sangir dapat ${shares[0]} lampu, padahal yang mati ${dead[0]}. Pauh Duo dapat ${shares[1]}, padahal yang mati ${dead[1]}.`,
  };
}

/** About one chart that misled the meeting. The next try brings three others. */
export function chartHint(chart: MeetingChart, axes: readonly Axis[]): IlaHint {
  const { topic, parts } = chart;
  const [{ start, top }] = axes;
  const { values } = parts[0];
  if (topic === "road") {
    const money = roadMoney(chart, axes[0]);
    return {
      explain: `Grafik jalan rusak yang kamu kirim mulai dari ${start}. Dari ${values[0]} km hanya ${values[0] - start} yang tergambar, dan dari ${values[1]} km hanya ${values[1] - start}. Uangnya dibagi menurut tinggi batang itu: ${money[0]} dan ${money[1]} miliar.`,
      ask: "Di grafik batang berikutnya, mulai dari angka berapa batangnya digambar?",
    };
  }
  if (topic === "fridge") {
    // The same end fits in every case, so it is not told
    return {
      explain: `Suhu tertinggi di lemari vaksin hanya ${lastOf(values)} derajat, tetapi grafik yang kamu kirim sampai ${top}. Garisnya hanya memakai bagian paling bawah, jadi kenaikannya hampir tidak terlihat.`,
      ask: "Di grafik garis berikutnya, seberapa jauh ujung grafiknya dari angka tertinggi?",
    };
  }
  return {
    explain: `Grafik lampu ${PLACES[0]} kamu kirim dari ${start} sampai ${top}, ${PLACES[1]} dari ${axes[1].start} sampai ${axes[1].top}. Di ${PLACES[1]} ${lastOf(parts[1].values)} lampu mati, sepuluh kali ${PLACES[0]}, tetapi batangnya tidak tergambar sepuluh kali lebih tinggi.`,
    ask: "Di dua grafik lampu berikutnya, apakah batang yang sama tinggi berarti jumlah yang sama?",
  };
}

/** The axes shown beside theirs, once everything has been sent. */
export function honestAxes({ topic, parts }: MeetingChart): readonly Axis[] {
  return parts.map(({ tops }) => ({ start: 0, top: topic === "lamps" ? 500 : tops[0] }));
}
