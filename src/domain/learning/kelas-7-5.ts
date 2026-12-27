import type { IlaHint } from "./hint";

/**
 * Objektivitas. The learner sorts ten forms by the rule on the wall, puts together the news about a
 * place from what is known, and judges four protests at a fishing contest. Basis:
 * `docs/kurikulum/modul-04` 2.2 (how things really are, not colored by a personal opinion, supported
 * by data). How it looks at a desk is our reading of it. Card: `docs/content/v3/26-objektivitas.md`.
 */

export const LESSON_75_TOTAL_STEPS = 3;

const COUNT_WORDS = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh"];

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/* ---------- Screen 1: ten forms from the counter ---------- */

export type Pile = "counted" | "aside";
export const PILES: readonly Pile[] = ["counted", "aside"];
export const PILE_NAMES: Readonly<Record<Pile, string>> = { counted: "Dihitung", aside: "Disisihkan" };

export interface Form {
  readonly happy: boolean;
  /** Whether the rule on the wall holds for whoever wrote it. */
  readonly counts: boolean;
  readonly text: string;
  /** What a colleague stuck on it. */
  readonly note?: string;
}

export interface FormCase {
  readonly rule: string;
  readonly forms: readonly Form[];
}

const form = (happy: boolean, counts: boolean, text: string, note?: string): Form => ({ happy, counts, text, note });

const FORM_CASES: readonly FormCase[] = [
  {
    rule: "Yang dihitung: warga yang sudah dilayani.",
    forms: [
      form(true, true, "KTP anak saya jadi dalam sepuluh menit!", "Yang begini dipajang saja."),
      form(true, false, "Saya cuma mengantar bekal. Petugasnya anak saya, rajin!", "Ibunya pasti paling tahu."),
      form(false, true, "Tiga jam antre, baru surat saya jadi.", "Ia marah karena hujan."),
      form(false, false, "Saya datang, loketnya tutup.", "Ia datang hari Minggu."),
      form(false, true, "KTP saya jadi, tapi fotonya orang lain.", "Fotonya malah lebih bagus."),
      form(true, false, "Nomor saya masih jauh. Asyik, sempat tidur."),
      form(true, true, "Surat pindah saya beres, dan petugasnya ramah."),
      form(false, true, "Surat saya sudah jadi, tapi ada noda kuah baksonya.", "Cuma setetes."),
      form(true, false, "Saya masih antre, tapi kursinya empuk.", "Kursinya memang baru."),
      form(false, false, "Dari pagi menunggu, nomor saya tidak dipanggil-panggil.", "Ia memang tidak sabaran."),
    ],
  },
  {
    rule: "Yang dihitung: pengunjung bulan Juni.",
    forms: [
      form(true, false, "Bulan Mei saya dapat kopi gratis.", "Sayang kalau tidak ikut."),
      form(false, true, "Tanggal 5 Juni pulpennya tidak bisa menulis.", "Ia menekannya kurang kuat."),
      form(false, false, "Bulan April atapnya bocor di atas kepala saya.", "Waktu itu hujannya deras."),
      form(true, true, "Tanggal 3 Juni petugasnya hafal nama saya.", "Taruh yang ini paling atas."),
      form(true, false, "Tanggal 30 Mei antreannya cuma dua orang."),
      form(false, true, "Tanggal 12 Juni saya dipanggil dengan nama tetangga.", "Namanya memang mirip."),
      form(true, false, "Tanggal 1 Juli petugasnya menyanyi untuk saya.", "Suaranya memang bagus."),
      form(false, true, "Tanggal 20 Juni kipas anginnya menerbangkan berkas saya.", "Hari itu memang panas."),
      form(false, false, "Tanggal 2 Juli kursinya patah waktu saya duduk.", "Kursinya sudah tua."),
      form(true, false, "Tanggal 15 Mei semuanya lancar."),
    ],
  },
  {
    rule: "Yang dihitung: orang yang mengurus suratnya sendiri.",
    forms: [
      form(false, false, "Kata tetangga saya, antreannya mengular.", "Tetangganya suka melebih-lebihkan."),
      form(true, true, "Surat pindah saya selesai sebelum kopi saya dingin."),
      form(false, false, "Paman saya bilang petugasnya galak.", "Petugasnya cuma mengantuk."),
      form(false, true, "Saya bolak-balik empat kali untuk satu cap.", "Hitung-hitung olahraga."),
      form(true, false, "Kata suami saya, petugasnya ramah.", "Suaminya jujur, kok."),
      form(false, false, "Saya baca di grup keluarga, loketnya payah.", "Grupnya memang ramai."),
      form(true, true, "Baru kali ini saya mengurus surat. Ternyata mudah!", "Yang begini dipajang saja."),
      form(false, false, "Teman saya cerita, suratnya hilang.", "Sorenya sudah ketemu."),
      form(false, false, "Kata orang di warung, semua harus menunggu lama.", "Di warung orang suka bercerita."),
      form(true, true, "Saya datang sendiri, lima menit beres."),
    ],
  },
  {
    rule: "Yang dihitung: orang yang datang ke loket.",
    forms: [
      form(false, true, "Loketnya terlalu tinggi, saya harus berjinjit.", "Besok ada bangku kecil."),
      form(true, false, "Saya menelepon, suaranya merdu sekali.", "Itu suara saya!"),
      form(false, true, "Petugasnya makan siang tepat di depan mata saya.", "Petugasnya memang lapar."),
      form(true, false, "Formulirnya saya unduh di rumah, gampang."),
      form(true, true, "Baru masuk pintu, saya sudah disapa."),
      form(false, false, "Saya menelepon tujuh kali, tidak ada yang mengangkat.", "Teleponnya di laci."),
      form(false, true, "Dua jam berdiri di depan loket, kaki saya kesemutan.", "Ia lupa duduk."),
      form(true, true, "Bangku tunggunya dingin, tapi petugasnya hangat.", "Taruh yang ini paling atas."),
      form(true, false, "Saya kirim pesan, dibalas dengan gambar bunga.", "Bunganya pilihan saya."),
      form(false, true, "Kaca loketnya gelap, saya berbicara dengan bayangan sendiri.", "Ia berdiri kurang dekat."),
    ],
  },
  {
    rule: "Yang dihitung: orang yang mengurus izin usaha.",
    forms: [
      form(false, false, "Kartu keluarga saya kelebihan satu anak.", "Banyak anak, banyak rezeki."),
      form(false, true, "Izin toko kue saya tertulis toko kuda.", "Cuma beda dua huruf."),
      form(false, true, "Izin bengkel saya hilang, ternyata dipakai jadi kipas.", "Hari itu memang panas."),
      form(true, false, "Akta lahir cucu saya cepat sekali jadinya.", "Cucunya lucu."),
      form(false, false, "KTP saya dicetak terbalik.", "Tinggal dibalik."),
      form(false, true, "Empat kali saya datang untuk izin warung kopi.", "Kami senang ia datang."),
      form(true, true, "Izin warung saya jadi hari itu juga.", "Yang begini dipajang saja."),
      form(false, false, "Surat pindah saya terkirim ke rumah lama.", "Nanti juga sampai."),
      form(true, false, "Foto di KTP baru saya bagus sekali."),
      form(false, true, "Izin kolam ikan saya basah kena teh.", "Ikan memang suka basah."),
    ],
  },
];

export function formCaseOf(round: number): FormCase {
  return FORM_CASES[round % FORM_CASES.length];
}

export type Sorting = readonly (Pile | null)[];
export const NOTHING_SORTED: Sorting = Array(10).fill(null);

/** How many of the counted ones are happy, in percent. Null when nothing was counted. */
export function percentHappy(forms: readonly Form[]): number | null {
  return forms.length === 0 ? null : Math.round((forms.filter(({ happy }) => happy).length / forms.length) * 100);
}

/** What the office looks like afterwards. It had two open counters. */
export interface OfficeScene {
  readonly percent: number | null;
  readonly open: number;
  readonly queue: number;
}

export interface SortingResult {
  readonly right: boolean;
  readonly label: string;
  readonly why: string;
  readonly scene: OfficeScene;
}

function whatWasPiled(forms: readonly Form[], sorting: Sorting): string {
  const missing = forms.filter(({ counts }, i) => counts && sorting[i] !== "counted");
  const complaints = missing.filter(({ happy }) => !happy).length;
  const praise = missing.length - complaints;
  const extra = forms.filter(({ counts }, i) => !counts && sorting[i] === "counted").length;
  const parts = [
    complaints ? `${COUNT_WORDS[complaints]} keluhan yang masuk aturan disisihkan` : "",
    praise ? `${COUNT_WORDS[praise]} pujian yang masuk aturan disisihkan` : "",
    extra ? `${COUNT_WORDS[extra]} formulir di luar aturan ikut dihitung` : "",
  ].filter(Boolean);
  return `${capital(parts.join(", dan "))}.`;
}

export function sortingResult({ forms }: FormCase, sorting: Sorting): SortingResult {
  const ruled = forms.filter(({ counts }) => counts);
  const counted = forms.filter((_, i) => sorting[i] === "counted");
  const truth = percentHappy(ruled) ?? 0;
  const percent = percentHappy(counted);
  // Under half of the people happy: one more counter is needed
  const needed: OfficeScene = truth < 50 ? { percent, open: 3, queue: 3 } : { percent, open: 2, queue: 2 };
  if (forms.every(({ counts }, i) => counts === (sorting[i] === "counted"))) {
    return {
      right: true,
      label: truth < 50 ? "Loket ketiga dibuka. Antreannya tinggal sedikit." : "Dua loket memang cukup. Antreannya pendek.",
      why: `${ruled.filter(({ happy }) => happy).length} dari ${ruled.length} orang puas, jadi ${truth}%. Aturannya sama untuk yang memuji dan yang mengeluh.`,
      scene: needed,
    };
  }
  const piled = whatWasPiled(forms, sorting);
  if (percent === null) {
    return { right: false, label: "Papannya kosong. Tidak ada yang tahu orang puas atau tidak.", why: piled, scene: { percent, open: 2, queue: 6 } };
  }
  if (percent === truth) {
    return { right: false, label: "Angkanya kebetulan cocok, tapi isi tumpukannya tidak.", why: piled, scene: needed };
  }
  const why = `Di papan tertulis ${percent}% puas. ${piled}`;
  if (percent < truth) {
    return {
      right: false,
      label: "Kantormu panik dan membuka lima loket. Petugasnya lebih banyak daripada yang antre.",
      why,
      scene: { percent, open: 5, queue: 2 },
    };
  }
  return percent >= 80
    ? { right: false, label: "Satu loket ditutup karena “tidak ada masalah”. Antreannya sampai ke jalan.", why, scene: { percent, open: 1, queue: 9 } }
    : { right: false, label: "Loketnya tidak ditambah. Antreannya masih sampai ke pintu.", why, scene: { percent, open: 2, queue: 6 } };
}

/** The first sentence without its full stop, to quote it inside another one. */
const opening = (text: string) => text.split(/(?<=[.!?])\s/)[0].replace(/[.!?]$/, "");

/** One form on the wrong pile, complaints first, as on the result card. Null when all ten lie right. */
export function formHint({ rule, forms }: FormCase, sorting: Sorting): IlaHint | null {
  const missing = forms.filter(({ counts }, i) => counts && sorting[i] !== "counted");
  const extra = forms.find(({ counts }, i) => !counts && sorting[i] === "counted");
  const slip = missing.find(({ happy }) => !happy) ?? missing[0] ?? extra;
  if (!slip) return null;
  const who = rule.slice("Yang dihitung: ".length, -1);
  const kind = slip.happy ? "pujiannya" : "keluhannya";
  const ruled = forms.filter(({ counts }) => counts);
  const truth = percentHappy(ruled);
  const yours = percentHappy(forms.filter((_, i) => sorting[i] === "counted"));
  const instead = yours === null || yours === truth ? "" : `, bukan ${yours}%`;
  return {
    explain: [
      slip.counts
        ? `Kamu menyisihkan “${opening(slip.text)}”. Penulisnya termasuk ${who}, jadi ${kind} ikut dihitung.`
        : `Kamu menghitung “${opening(slip.text)}”. Penulisnya bukan ${who}, jadi ${kind} disisihkan.`,
      `Dari yang masuk aturan, ${ruled.filter(({ happy }) => happy).length} dari ${ruled.length} orang puas: ${truth}%${instead}.`,
    ].join(" "),
    ask: "Di formulir berikutnya, siapa saja yang disebut aturan di bingkai?",
  };
}

/* ---------- Screen 2: the news about a place ---------- */

export type Place = "park" | "berries" | "tea" | "birds" | "hill" | "oranges";
/** Too good to be true, or too bad. */
export type Lean = "sunny" | "dark";
export type Guess = "rain" | "bored" | "price" | "promo" | "sun" | "hidden";

interface Consequence {
  readonly act: string;
  readonly why: string;
}

const GUESSES: Readonly<Record<Exclude<Guess, "hidden">, Consequence>> = {
  rain: { act: "Kantormu membeli 300 payung, dan semuanya masih kering.", why: "Tidak ada yang mencatat hujannya." },
  bored: { act: "Kantormu memasang patung dinosaurus, dan anak-anak takut masuk.", why: "Tidak ada yang pernah bertanya apakah pengunjung bosan." },
  price: { act: "Karcisnya digratiskan. Uang untuk sapu habis, dan daun keringnya menumpuk.", why: "Tidak ada yang pernah bertanya soal harga karcis." },
  promo: { act: "Kantormu memasang 40 spanduk lagi, dan pemandangannya tertutup.", why: "Tidak ada yang bertanya dari mana pengunjung tahu tempat ini." },
  sun: { act: "Kantormu membeli 300 kacamata hitam, dan kotaknya belum dibuka.", why: "Tidak ada yang mencatat cuacanya." },
};

export interface NewsOption {
  readonly text: string;
  /** Missing in the option that says what is known. */
  readonly off?: Lean | Guess;
}

export interface NewsCase {
  readonly place: Place;
  readonly name: string;
  readonly last: number;
  readonly now: number;
  /** What is known about the cause, or that nothing is. */
  readonly known: string;
  readonly causeIsKnown: boolean;
  readonly plea: string;
  /** The balloons that the seller brings after news that is too good. */
  readonly balloons: number;
  /** The figure, the direction, the cause. */
  readonly parts: readonly (readonly NewsOption[])[];
  /** What follows when a known cause is kept out of the news. */
  readonly hidden?: Consequence;
}

const known = (text: string): NewsOption => ({ text });
const sunny = (text: string): NewsOption => ({ text, off: "sunny" });
const dark = (text: string): NewsOption => ({ text, off: "dark" });
const guess = (off: Guess, text: string): NewsOption => ({ text, off });

const UNKNOWN = "Sebabnya belum diketahui.";
const PLEASANT = "Buat yang enak dibaca, ya.";
const LOUD = "Buat yang heboh, ya.";

const NEWS_CASES: readonly NewsCase[] = [
  {
    place: "park", name: "Taman kota", last: 200, now: 150, balloons: 200, plea: PLEASANT,
    known: "Gerbang depannya sedang diperbaiki.", causeIsKnown: true,
    parts: [
      [sunny("Hampir 200 orang datang."), known("150 orang datang."), dark("Hampir tidak ada yang datang.")],
      [sunny("Tamannya tetap ramai."), dark("Tamannya sudah mati."), known("Turun 50 dari bulan lalu.")],
      [known("Gerbangnya sedang diperbaiki."), guess("bored", "Warga sudah bosan."), guess("rain", "Terlalu sering hujan.")],
    ],
  },
  {
    place: "tea", name: "Kebun teh", last: 240, now: 180, balloons: 240, plea: PLEASANT,
    known: "Penjaganya menduga karena hujan, tapi tidak ada catatannya.", causeIsKnown: false,
    parts: [
      [known("180 orang datang."), dark("Pengunjungnya tinggal hitungan jari."), sunny("Lebih dari 200 orang datang.")],
      [known("Turun 60 dari bulan lalu."), sunny("Ramainya terjaga."), dark("Kebunnya ditinggalkan orang.")],
      [guess("rain", "Terlalu sering hujan."), known(UNKNOWN), guess("price", "Karcisnya terlalu mahal.")],
    ],
  },
  {
    place: "berries", name: "Kebun stroberi", last: 80, now: 120, balloons: 200, plea: LOUD,
    known: "Sejak ada lampu, kebunnya buka sampai malam.", causeIsKnown: true,
    parts: [
      [dark("Cuma segelintir orang yang datang."), sunny("Ratusan orang datang."), known("120 orang datang.")],
      [sunny("Naik berkali-kali lipat."), known("Naik 40 dari bulan lalu."), dark("Masih sepi seperti dulu.")],
      [guess("promo", "Spanduk kantor kita berhasil."), guess("sun", "Cuacanya cerah."), known("Kebunnya sekarang buka sampai malam.")],
    ],
  },
  {
    place: "hill", name: "Bukit pandang", last: 300, now: 210, balloons: 300, plea: PLEASANT,
    known: "Jalan ke sana sedang diaspal.", causeIsKnown: true,
    parts: [
      [sunny("Sekitar 300 orang datang."), dark("Hampir tidak ada yang datang."), known("210 orang datang.")],
      [known("Turun 90 dari bulan lalu."), dark("Bukitnya sudah dilupakan orang."), sunny("Bukitnya tetap jadi pilihan.")],
      [guess("hidden", UNKNOWN), known("Jalan ke sana sedang diaspal."), guess("price", "Karcisnya terlalu mahal.")],
    ],
    hidden: { act: "Semua orang tetap lewat jalan itu, dan sandal mereka lengket di aspal.", why: "Sebabnya sudah tercatat, tapi tidak ada di kabarmu." },
  },
  {
    place: "oranges", name: "Kebun jeruk", last: 100, now: 130, balloons: 250, plea: LOUD,
    known: "Kantormu menduga karena spanduknya, tapi belum bertanya ke pengunjung.", causeIsKnown: false,
    parts: [
      [known("130 orang datang."), sunny("Pengunjungnya membeludak."), dark("Pengunjungnya bisa dihitung dengan jari.")],
      [dark("Kebunnya masih sepi."), known("Naik 30 dari bulan lalu."), sunny("Naik luar biasa.")],
      [known(UNKNOWN), guess("promo", "Spanduk kantor kita berhasil."), guess("sun", "Cuacanya cerah.")],
    ],
  },
  {
    place: "birds", name: "Taman burung", last: 90, now: 160, balloons: 300, plea: LOUD,
    known: "Bulan ini sekolah libur dua minggu.", causeIsKnown: true,
    parts: [
      [dark("Yang datang cuma itu-itu saja."), known("160 orang datang."), sunny("Orang datang berbondong-bondong.")],
      [sunny("Naik berkali-kali lipat."), dark("Tamannya masih sepi."), known("Naik 70 dari bulan lalu.")],
      [guess("sun", "Cuacanya cerah."), guess("hidden", UNKNOWN), known("Sekolah sedang libur.")],
    ],
    hidden: { act: "Waktu sekolah libur lagi, tidak ada yang bersiap. Karcisnya habis jam sembilan.", why: "Sebabnya sudah tercatat, tapi tidak ada di kabarmu." },
  },
];

export function newsCaseOf(round: number): NewsCase {
  return NEWS_CASES[round % NEWS_CASES.length];
}

/** For the figure, the direction and the cause: which of the three was chosen. */
export type Picks = readonly (number | null)[];
export const NOTHING_PICKED: Picks = [null, null, null];

export interface NewsResult {
  readonly right: boolean;
  readonly label: string;
  readonly why: string;
  readonly leans: readonly Lean[];
  readonly guess: Guess | null;
}

const quoted = (options: readonly NewsOption[]) => options.map(({ text }) => `“${text.replace(/\.$/, "")}”`).join(" dan ");

export function newsResult(current: NewsCase, picks: Picks): NewsResult {
  const { now, balloons, parts, hidden, causeIsKnown } = current;
  const [figure, direction, cause] = parts.map((options, i) => options[picks[i] ?? 0]);
  const tooGood = [figure, direction].filter(({ off }) => off === "sunny");
  const tooBad = [figure, direction].filter(({ off }) => off === "dark");
  const wrongCause = cause.off as Guess | undefined;
  const followed = wrongCause === undefined ? null : wrongCause === "hidden" ? (hidden ?? null) : GUESSES[wrongCause];
  const leans: readonly Lean[] = [...(tooGood.length ? (["sunny"] as const) : []), ...(tooBad.length ? (["dark"] as const) : [])];
  const result = (label: string, why: string, right = false): NewsResult => ({ right, label, why, leans, guess: wrongCause ?? null });
  const alsoCause = followed ? ` ${followed.act}` : "";

  if (tooGood.length && tooBad.length) {
    return result(
      "Tukang balon terangkat, dan pedagang lain pulang.",
      `Tukang balon membaca ${quoted(tooGood)} dan membawa ${balloons} balon. Yang lain membaca ${quoted(tooBad)}, jadi ${now} pengunjung kehausan.${alsoCause}`
    );
  }
  if (tooGood.length) {
    return result(
      `${balloons - now} balon tidak laku, dan tukang balonnya terangkat.`,
      `Ia membaca ${quoted(tooGood)} dan membawa ${balloons} balon untuk ${now} pengunjung.${alsoCause}`
    );
  }
  if (tooBad.length) {
    return result(`Semua pedagang pulang. ${now} pengunjung kehausan.`, `Pedagangnya membaca ${quoted(tooBad)}.${alsoCause}`);
  }
  if (followed) return result(followed.act, followed.why);
  return result(
    `Tukang balon membawa ${now} balon, dan semuanya laku.`,
    causeIsKnown
      ? "Angkanya, arahnya, dan sebabnya ada datanya."
      : "Angka dan arahnya ada datanya. Dugaan tentang sebabnya tidak kamu tulis sebagai kenyataan.",
    true
  );
}

/** The sentence that nothing on the desk proves, and what stands there instead. Null when all three are known. */
export function newsHint(current: NewsCase, picks: Picks): IlaHint | null {
  const { name, last, now, causeIsKnown, parts } = current;
  const [figure, direction, cause] = parts.map((options, i) => options[picks[i] ?? 0]);
  const [fitFigure, fitDirection, fitCause] = parts.map((options) => opening(options.find(({ off }) => !off)!.text));
  const colored = [figure, direction].find(({ off }) => off === "sunny") ?? [figure, direction].find(({ off }) => off === "dark");
  const slip = colored ?? (cause.off ? cause : undefined);
  if (!slip) return null;
  const written = `Kamu menulis “${opening(slip.text)}”`;
  const beside = `Di samping gambar ${name} tertulis`;
  const note = current.known.charAt(0).toLowerCase() + current.known.slice(1);
  let explain = `${written} sebagai sebabnya. ${beside}: ${note} Menduga belum berarti tahu, jadi yang cocok “${fitCause}”.`;
  if (colored) {
    explain = `${written}. ${beside} ${last} pengunjung bulan lalu dan ${now} bulan ini. Yang cocok dengan itu “${fitFigure}” dan “${fitDirection}”.`;
  } else if (causeIsKnown) {
    explain = `${written} sebagai sebabnya. ${beside} sebab yang lain: ${note} Jadi kalimat yang cocok “${fitCause}”.`;
  }
  return { explain, ask: "Di kabar berikutnya, tulisan mana yang membuktikan kalimat pilihanmu?" };
}

/* ---------- Screen 3: the longest fish ---------- */

export type Verdict = "change" | "keep" | "measure";
export const VERDICTS: readonly Verdict[] = ["change", "keep", "measure"];
export const VERDICT_NAMES: Readonly<Record<Verdict, string>> = { change: "Ubah", keep: "Tetap", measure: "Ukur ulang" };

export type ActArt = "fish" | "cup" | "board" | "copies" | "night" | "guess" | "lost" | "bones" | "bucket";
interface Act {
  readonly art: ActArt;
  readonly text: string;
}
const act = (art: ActArt, text: string): Act => ({ art, text });

export interface Protester {
  readonly name: string;
  readonly who: string;
  readonly says: string;
  /** The words in `says` that decide, or that only try to. */
  readonly point: string;
  readonly fits: Verdict;
  readonly acts: Readonly<Record<Verdict, Act>>;
}

const CONTEST_CASES: readonly (readonly Protester[])[] = [
  [
    {
      name: "Paman Can", who: "pamanmu sendiri", fits: "keep",
      says: "Punya saya 48 cm. Tulis 50 saja, cuma beda dua jari.",
      point: "cuma beda dua jari",
      acts: {
        change: act("copies", "Besoknya, semua ikan di papan panjangnya 50 cm."),
        keep: act("fish", "Paman Can mengomel sebentar, lalu ikut bertepuk tangan."),
        measure: act("night", "Tetap 48 cm. Semua orang jadi minta diukur lagi, dan lombanya selesai tengah malam."),
      },
    },
    {
      name: "Pak Jon", who: "duduk di samping embernya", fits: "keep",
      says: "Ikan saya menyusut kena panas. Sayang, tidak ada yang melihat.",
      point: "menyusut kena panas",
      acts: {
        change: act("copies", "Sekarang ikan semua orang ternyata menyusut kena panas."),
        keep: act("fish", "Pak Jon memindahkan embernya ke tempat teduh."),
        measure: act("night", "Panjangnya sama. Antrean di mejamu sampai ke warung, dan lombanya selesai tengah malam."),
      },
    },
    {
      name: "Dila", who: "9 tahun", fits: "measure",
      says: "Lihat foto ini. Waktu diukur, ekor ikan saya terlipat.",
      point: "ekor ikan saya terlipat",
      acts: {
        change: act("guess", "Kamu menebak angkanya. Dila bertanya dari mana angka itu."),
        keep: act("lost", "Dila pulang tanpa piala anak-anak. Di fotonya, ekornya memang terlipat."),
        measure: act("cup", "Ekornya diluruskan: 52 cm. Dila mendapat piala anak-anak."),
      },
    },
    {
      name: "Uni Lis", who: "membawa lembar ukur", fits: "change",
      says: "Di lembar ini 64, di papan 46. Ikannya sudah di penggorengan.",
      point: "Di lembar ini 64",
      acts: {
        change: act("board", "Papannya sekarang sama dengan lembar ukurnya: 64 cm."),
        keep: act("lost", "Pialanya jatuh ke ikan yang lebih pendek."),
        measure: act("bones", "Yang bisa diukur tinggal kepala dan ekornya."),
      },
    },
  ],
  [
    {
      name: "Pak Darman", who: "tamu penting, suka marah", fits: "measure",
      says: "Meteranmu putus di tengah! Ini dua potongannya!",
      point: "Meteranmu putus di tengah",
      acts: {
        change: act("guess", "Kamu menebak angkanya. Pak Darman bertanya, itu dari potongan yang mana."),
        keep: act("lost", "Ikannya kalah karena meteran yang putus."),
        measure: act("cup", "Dengan meteran baru: 57 cm. Pak Darman tersenyum."),
      },
    },
    {
      name: "Nek Upik", who: "membawa kue untukmu", fits: "keep",
      says: "Cucu saya menangis. Tambah 5 cm saja, ya.",
      point: "Cucu saya menangis",
      acts: {
        change: act("copies", "Sorenya, sepuluh cucu menangis di depan mejamu. Semuanya minta 5 cm."),
        keep: act("fish", "Cucunya berhenti menangis waktu boleh memegang ikannya."),
        measure: act("night", "Panjangnya sama. Kakek-nenek yang lain ikut antre, sampai lampu dinyalakan."),
      },
    },
    {
      name: "Mak Itam", who: "juara tahun lalu, suka pamer", fits: "change",
      says: "Di lembar ukur 61, di papan 16. Ikannya sudah dimakan kucing.",
      point: "Di lembar ukur 61",
      acts: {
        change: act("board", "Papannya sekarang sama dengan lembar ukurnya: 61 cm."),
        keep: act("lost", "Ikan 61 cm itu kalah dari ikan sepanjang sandal."),
        measure: act("bones", "Yang bisa diukur tinggal kucingnya."),
      },
    },
    {
      name: "Riko", who: "temanmu sejak kecil", fits: "keep",
      says: "Semua orang juga tahu, ikan saya yang paling panjang.",
      point: "Semua orang juga tahu",
      acts: {
        change: act("copies", "Semua orang ternyata tahu hal yang sama tentang ikannya sendiri."),
        keep: act("fish", "Riko ikut bertepuk tangan untuk pemenangnya."),
        measure: act("night", "Panjangnya sama. Yang lain ikut minta diukur, dan ikan-ikannya sudah mengantuk."),
      },
    },
  ],
  [
    {
      name: "Bang Ucok", who: "belum pernah menang", fits: "change",
      says: "Nama saya tertukar dengan Bang Adi. Ini lembar ukurnya, ada tanda tangan juri.",
      point: "Ini lembar ukurnya",
      acts: {
        change: act("board", "Dua nama di papan ditukar. Keduanya bersalaman."),
        keep: act("lost", "Bang Adi menerima piala untuk ikan yang bukan miliknya."),
        measure: act("guess", "Dua ikan diukur lagi. Panjangnya sama, dan namanya masih tertukar."),
      },
    },
    {
      name: "Bu Sari", who: "yang membelikan pialanya", fits: "keep",
      says: "Piala itu dari saya. Masa ikan saya nomor lima?",
      point: "Piala itu dari saya",
      acts: {
        change: act("copies", "Tahun depan semua orang membawa piala. Tidak ada yang memancing."),
        keep: act("fish", "Bu Sari tetap nomor lima, dan berfoto dengan pemenangnya."),
        measure: act("night", "Tetap nomor lima. Nomor enam sampai tiga puluh ikut minta diukur lagi."),
      },
    },
    {
      name: "Cici", who: "6 tahun", fits: "keep",
      says: "Ikan saya sedang menarik napas waktu diukur.",
      point: "sedang menarik napas",
      acts: {
        change: act("copies", "Sekarang semua ikan katanya sedang menarik napas."),
        keep: act("fish", "Cici mengajari ikannya cara mengembuskan napas."),
        measure: act("night", "Kamu menunggu ikannya selesai bernapas. Panjangnya sama, dan hari sudah gelap."),
      },
    },
    {
      name: "Pak Tono", who: "berbicara sambil berteriak", fits: "measure",
      says: "Penggarisnya terbalik! Semuanya ada di foto saya!",
      point: "Penggarisnya terbalik",
      acts: {
        change: act("guess", "Kamu menebak angkanya. Pak Tono memotretnya juga."),
        keep: act("lost", "Foto penggaris terbalik itu sekarang ada di semua grup warga."),
        measure: act("cup", "Penggarisnya dibalik: 55 cm. Pak Tono berhenti berteriak."),
      },
    },
  ],
  [
    {
      name: "Kak Vina", who: "satu panitia denganmu", fits: "keep",
      says: "Kita kan satu panitia. Naikkan 1 cm saja.",
      point: "Kita kan satu panitia",
      acts: {
        change: act("copies", "Yang lain minta 1 cm juga. Ikan terakhir jadi sepanjang perahu."),
        keep: act("fish", "Kak Vina tertawa, lalu membagikan minuman."),
        measure: act("night", "Angkanya sama. Seluruh panitia ikut minta diukur, dan minumannya habis."),
      },
    },
    {
      name: "Rendi", who: "berbicara pelan sekali", fits: "change",
      says: "Maaf, di lembar ukur 58, di papan 28. Ikannya sudah saya lepas.",
      point: "di lembar ukur 58",
      acts: {
        change: act("board", "Papannya sekarang sama dengan lembar ukurnya: 58 cm."),
        keep: act("lost", "Rendi pulang diam-diam. Ikannya kalah dari yang lebih pendek."),
        measure: act("guess", "Kamu memanggil dari tepi kolam. Ikannya tidak mau kembali."),
      },
    },
    {
      name: "Pak Burhan", who: "tidak pernah tersenyum", fits: "measure",
      says: "Ikan saya diukur bersama embernya. Ini videonya.",
      point: "diukur bersama embernya",
      acts: {
        change: act("guess", "Kamu menebak panjang embernya. Pak Burhan menggeleng."),
        keep: act("bucket", "Juara hari itu sebuah ember."),
        measure: act("board", "Tanpa ember: 39 cm. Pak Burhan hampir tersenyum."),
      },
    },
    {
      name: "Tante Yuli", who: "membawa pisang goreng", fits: "keep",
      says: "Perasaan saya, ikan ini lebih dari 60 cm.",
      point: "Perasaan saya",
      acts: {
        change: act("copies", "Sekarang semua orang mengukur dengan perasaan."),
        keep: act("fish", "Tante Yuli membagikan pisang gorengnya. Rasanya tetap enak."),
        measure: act("night", "Panjangnya sama. Semua yang punya perasaan ikut antre sampai malam."),
      },
    },
  ],
];

export function contestCaseOf(round: number): readonly Protester[] {
  return CONTEST_CASES[round % CONTEST_CASES.length];
}

export type Verdicts = readonly (Verdict | null)[];
export const NOTHING_JUDGED: Verdicts = [null, null, null, null];

export interface ProtestResult {
  readonly name: string;
  readonly right: boolean;
  readonly act: Act;
  readonly yours: string;
  readonly fits: string;
}

export function contestResults(people: readonly Protester[], verdicts: Verdicts): readonly ProtestResult[] {
  return people.map(({ name, fits, acts }, i) => {
    const yours = verdicts[i] ?? "keep";
    return { name, right: yours === fits, act: acts[yours], yours: VERDICT_NAMES[yours], fits: VERDICT_NAMES[fits] };
  });
}

/** The first person whose proof asked for something else. Null when nobody was judged wrongly. */
export function contestHint(people: readonly Protester[], verdicts: Verdicts): IlaHint | null {
  const at = people.findIndex(({ fits }, i) => (verdicts[i] ?? "keep") !== fits);
  if (at < 0) return null;
  const { name, fits, point } = people[at];
  const because: Readonly<Record<Verdict, string>> = {
    keep: `Alasannya “${point}”, dan itu tidak membuktikan ada yang salah diukur. Tanpa bukti, isi papannya tetap.`,
    measure: `Buktinya menunjukkan cara mengukurnya keliru: “${point}”. Panjang yang benar belum tertulis di mana pun, jadi ikannya diukur ulang.`,
    change: `Ia membawa bukti: “${point}”. Isi yang benar sudah tertulis di sana, jadi papannya tinggal diubah.`,
  };
  return {
    explain: `Kamu memilih “${VERDICT_NAMES[verdicts[at] ?? "keep"]}” untuk ${name}. ${because[fits]}`,
    ask: "Di lomba berikutnya, siapa yang membawa bukti, dan sudah tertulis di situ isi yang benar?",
  };
}

/** What the result card says. Null when everybody got what the proof asks for. */
export function contestMissed(results: readonly ProtestResult[]): string | null {
  const missed = results.filter(({ right }) => !right).length;
  if (missed === 0) return null;
  const same = (verdict: Verdict) => results.every(({ yours }) => yours === VERDICT_NAMES[verdict]);
  if (same("keep")) return "Semua protes ditolak, juga yang membawa bukti.";
  if (same("change")) return "Semua permintaan dituruti, juga yang tanpa bukti.";
  if (same("measure")) return "Semuanya diukur ulang, juga yang tidak perlu.";
  return `${capital(COUNT_WORDS[missed])} keputusanmu tidak cocok dengan buktinya.`;
}
