import type { CSSProperties } from "react";

export type JalurId = "kenal-data" | "olah-sajikan" | "agen";

export type KelasThemeKey =
  | "sky"
  | "teal"
  | "violet"
  | "coral"
  | "indigo"
  | "yellow"
  | "cyan"
  | "plum"
  | "cobalt";

const INK = "#0E1A2B";
const WHITE = "#FFFFFF";

export interface KelasTheme {
  readonly key: KelasThemeKey;
  readonly accent: string;
  /** Text and marks on the accent: ink or white, whichever contrasts more. */
  readonly onAccent: typeof INK | typeof WHITE;
  readonly deep: string;
  readonly soft: string;
  readonly border: string;
}

export type StepKey =
  | "0.1"
  | "0.2"
  | "0.3"
  | "0.4"
  | "1.1"
  | "1.2"
  | "1.3"
  | "1.4"
  | "2.1"
  | "2.2"
  | "2.3"
  | "2.4"
  | "3.1"
  | "3.2"
  | "3.3"
  | "4.1"
  | "4.2"
  | "5.1"
  | "5.2"
  | "5.3"
  | "6.1"
  | "6.2"
  | "7.1"
  | "7.2"
  | "7.3"
  | "7.4"
  | "7.5"
  | "8.1"
  | "8.2"
  | "8.3";

export const ALL_STEP_KEYS: readonly StepKey[] = [
  "0.1",
  "0.2",
  "0.3",
  "0.4",
  "1.1",
  "1.2",
  "1.3",
  "1.4",
  "2.1",
  "2.2",
  "2.3",
  "2.4",
  "3.1",
  "3.2",
  "3.3",
  "4.1",
  "4.2",
  "5.1",
  "5.2",
  "5.3",
  "6.1",
  "6.2",
  "7.1",
  "7.2",
  "7.3",
  "7.4",
  "7.5",
  "8.1",
  "8.2",
  "8.3",
] as const;

const STEP_KEY_SET: ReadonlySet<string> = new Set(ALL_STEP_KEYS);

export const KELAS_THEMES: Record<number, KelasTheme> = {
  0: {
    key: "sky",
    accent: "#009FE3",
    onAccent: INK,
    deep: "#0073A8",
    soft: "#E6F6FE",
    border: "#99DCF8",
  },
  1: {
    key: "teal",
    accent: "#36B9A0",
    onAccent: INK,
    deep: "#0F766E",
    soft: "#E6FAF5",
    border: "#9CE7D6",
  },
  2: {
    key: "violet",
    accent: "#6758E8",
    onAccent: WHITE,
    deep: "#4C3EC4",
    soft: "#F0EEFE",
    border: "#C7C0FA",
  },
  3: {
    key: "coral",
    accent: "#FF7970",
    onAccent: INK,
    deep: "#C23B32",
    soft: "#FFF0EE",
    border: "#FFC4BF",
  },
  4: {
    key: "indigo",
    accent: "#5869E8",
    onAccent: WHITE,
    deep: "#3B4BC2",
    soft: "#EDF0FE",
    border: "#BCC5FA",
  },
  5: {
    key: "yellow",
    accent: "#FFC857",
    onAccent: INK,
    deep: "#9A6000",
    soft: "#FFF8E6",
    border: "#FDE29B",
  },
  6: {
    key: "cyan",
    accent: "#22B8CF",
    onAccent: INK,
    deep: "#0E7490",
    soft: "#ECFAFD",
    border: "#99E9F2",
  },
  7: {
    key: "plum",
    accent: "#A855F7",
    onAccent: INK,
    deep: "#7E22CE",
    soft: "#F6EEFF",
    border: "#D8B4FE",
  },
  8: {
    key: "cobalt",
    accent: "#2563EB",
    onAccent: WHITE,
    deep: "#1D4ED8",
    soft: "#EFF6FF",
    border: "#BFDBFE",
  },
};

/** The page that shows once that every Kelas is open, after the first Langkah. */
export const ALL_OPEN_HREF = "/belajar/semua-terbuka";

/** The page that celebrates the Gelar of a Kelas, after its last Langkah. */
export const gelarHref = (position: number) => `${kelasHref(position)}/gelar`;

/** Holds the Kelas whose new Gelar has not been celebrated yet. */
export const NEW_GELAR_COOKIE = "gelar-baru";

export const gelarSrc = (position: number) => `/illustrations/gelar/gelar-${position}.webp`;

/**
 * The one button color of a Kelas, on Beranda and on its own page. Plum reaches 4.4:1 only,
 * so these buttons carry large bold text (beranda.css), where 3:1 is the minimum.
 */
export function kelasButtonVars({ accent, deep, onAccent }: KelasTheme) {
  return {
    "--kelas-btn-bg": accent,
    "--kelas-btn-fg": onAccent,
    "--kelas-btn-lip": deep,
    // Hover moves away from the text color, so the contrast only grows.
    "--kelas-btn-hover": `color-mix(in srgb, ${accent} 86%, ${onAccent === INK ? WHITE : INK})`,
  };
}

/** The colors of a Kelas for the styles in beranda.css. */
export function kelasVars(position: number) {
  const { accent, deep, soft, border } = getKelasTheme(position);
  return { "--kelas-accent": accent, "--kelas-deep": deep, "--kelas-soft": soft, "--kelas-border": border } as CSSProperties;
}

export interface Jalur {
  readonly id: JalurId;
  readonly title: string;
  readonly description: string;
  /** Tints of the Jalur panel on /belajar. */
  readonly theme: KelasTheme;
}

// Listed in the order the screens show them.
export const JALUR: Record<JalurId, Jalur> = {
  "kenal-data": {
    id: "kenal-data",
    title: "Kenal Data",
    description: "Bedakan data dan statistik, lalu lihat gunanya.",
    theme: KELAS_THEMES[0],
  },
  "olah-sajikan": {
    id: "olah-sajikan",
    title: "Olah dan Sajikan Data",
    description: "Rapikan tabel, ringkas angka, dan pilih grafik.",
    theme: KELAS_THEMES[1],
  },
  agen: {
    id: "agen",
    title: "Kerjaku sebagai Agen",
    description: "Jalankan tugas Satu Data di OPD-mu.",
    theme: KELAS_THEMES[4],
  },
};

export interface KelasMeta {
  readonly position: number;
  readonly jalur: Jalur;
  readonly goal: string;
  /** What the Gelar of this Kelas says about the agent who has it; its name is in the database. */
  readonly gelarLine: string;
  readonly stepKeys: readonly StepKey[];
  readonly theme: KelasTheme;
  /** Side of the Langkah path on a wide Kelas page: the side the Kelas picture faces, as seen. */
  readonly pathSide: "left" | "right";
}

const KELAS_META: Record<number, KelasMeta> = {
  0: {
    position: 0,
    jalur: JALUR["kenal-data"],
    goal: "Mengenali catatan kerja harian sebagai data, mengolahnya jadi statistik, dan melihat dampaknya pada keputusan.",
    gelarLine: "Catatan kantormu kini menjadi statistik.",
    stepKeys: ["0.1", "0.2", "0.3", "0.4"],
    theme: KELAS_THEMES[0],
    pathSide: "right",
  },
  1: {
    position: 1,
    jalur: JALUR["olah-sajikan"],
    goal: "Merapikan sel, satuan, kode wilayah, dan sel kosong agar tabel siap dihitung dan digabung.",
    gelarLine: "Tabelmu siap dihitung dan digabungkan.",
    stepKeys: ["1.1", "1.2", "1.3", "1.4"],
    theme: KELAS_THEMES[1],
    pathSide: "right",
  },
  2: {
    position: 2,
    jalur: JALUR["olah-sajikan"],
    goal: "Memeriksa kecocokan total, penyebut persentase, rata-rata vs median, dan pertumbuhan antarperiode.",
    gelarLine: "Kamu membaca angka, bukan hanya menyalinnya.",
    stepKeys: ["2.1", "2.2", "2.3", "2.4"],
    theme: KELAS_THEMES[2],
    pathSide: "left",
  },
  3: {
    position: 3,
    jalur: JALUR["olah-sajikan"],
    goal: "Memilih grafik yang tepat, menjaga sumbu tetap jujur, dan melengkapi keterangan tabel.",
    gelarLine: "Angkamu dipahami dalam sekali lihat.",
    stepKeys: ["3.1", "3.2", "3.3"],
    theme: KELAS_THEMES[3],
    pathSide: "right",
  },
  4: {
    position: 4,
    jalur: JALUR.agen,
    goal: "Mengirim data lewat Walidata, membereskan yang kembali, dan mendaftarkan data kantormu sendiri.",
    gelarLine: "Data kantormu punya sumber yang jelas, dan kamu yang mengurusnya.",
    stepKeys: ["4.1", "4.2"],
    theme: KELAS_THEMES[4],
    pathSide: "left",
  },
  5: {
    position: 5,
    jalur: JALUR.agen,
    goal: "Menetapkan apa yang dihitung, memakai kelompok yang sama, dan mencari Standar Data di katalog BPS.",
    gelarLine: "Angkamu bisa dibandingkan dengan kabupaten lain.",
    stepKeys: ["5.1", "5.2", "5.3"],
    theme: KELAS_THEMES[5],
    pathSide: "right",
  },
  6: {
    position: 6,
    jalur: JALUR.agen,
    goal: "Tahu di metadata mana sebuah jawaban dicari, dan mengisi metadata supaya orang lain bisa memakai datamu.",
    gelarLine: "Siapa pun bisa meneruskan datamu.",
    stepKeys: ["6.1", "6.2"],
    theme: KELAS_THEMES[6],
    pathSide: "left",
  },
  7: {
    position: 7,
    jalur: JALUR.agen,
    goal: "Memeriksa mutu data sebelum dikirim: angkanya, orang di dalamnya, berkasnya, kegunaannya, dan kejujurannya.",
    gelarLine: "Datamu sudah kamu periksa sebelum orang lain bertanya.",
    stepKeys: ["7.1", "7.2", "7.3", "7.4", "7.5"],
    theme: KELAS_THEMES[7],
    pathSide: "right",
  },
  8: {
    position: 8,
    jalur: JALUR.agen,
    goal: "Memberi tahu BPS sebelum survei dimulai, memeriksa data setiap tahun, dan memperbarui yang tidak cocok lagi.",
    gelarLine: "Statistik kantormu berjalan dan terjaga tiap tahun.",
    stepKeys: ["8.1", "8.2", "8.3"],
    theme: KELAS_THEMES[8],
    pathSide: "left",
  },
};

const STEP_TITLE_TO_KEY: Record<string, StepKey> = {
  "Data dan Statistik": "0.1",
  "Mengolah Data": "0.2",
  "Sensus, Survei, Kompromin": "0.3",
  "Statistik Dasar, Sektoral, Khusus": "0.4",
  "Tabel Rapi": "1.1",
  "Satuan": "1.2",
  "Kode Referensi": "1.3",
  "Data Kosong dan Nol": "1.4",
  "Konsistensi Total": "2.1",
  "Persentase": "2.2",
  "Rata-rata dan Median": "2.3",
  "Pertumbuhan": "2.4",
  "Jenis Grafik": "3.1",
  "Sumbu Grafik": "3.2",
  "Keterangan Tabel": "3.3",
  "Produsen Data dan Walidata": "4.1",
  "Daftar Data": "4.2",
  "Definisi": "5.1",
  "Klasifikasi": "5.2",
  "Standar Data": "5.3",
  "Jenis Metadata": "6.1",
  "Metadata Variabel": "6.2",
  "Akurasi": "7.1",
  "Kerahasiaan": "7.2",
  "Format Terbuka": "7.3",
  "Relevansi dan Aktualitas": "7.4",
  "Objektivitas": "7.5",
  "ROMANTIK": "8.1",
  "Reviu Data": "8.2",
  "Pemutakhiran": "8.3",
};

export function getKelasMeta(position: number): KelasMeta | null {
  return KELAS_META[position] ?? null;
}

export function getKelasTheme(position: number): KelasTheme {
  return KELAS_THEMES[position] ?? KELAS_THEMES[0];
}

export function kelasIllustrationSrc(position: number): string {
  const safePos = position >= 0 && position <= 8 ? position : 0;
  return `/illustrations/kelas/kelas-${safePos}.svg`;
}

export function makeStepKey(kelas: number, langkah: number): StepKey | null {
  const candidate = `${kelas}.${langkah}`;
  return STEP_KEY_SET.has(candidate) ? (candidate as StepKey) : null;
}

export function parseKelasSlug(kelasSlug: string): number | null {
  const match = /^kelas-(0|[1-9]\d*)$/.exec(kelasSlug);
  return match ? Number(match[1]) : null;
}

export function kelasHref(position: number): string {
  return `/belajar/kelas-${position}`;
}

export function stepKeyByTitle(title: string): StepKey | null {
  return STEP_TITLE_TO_KEY[title.trim()] ?? null;
}
