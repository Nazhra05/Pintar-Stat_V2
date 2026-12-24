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
  | "4.3"
  | "4.4"
  | "5.1"
  | "5.2"
  | "5.3"
  | "5.4"
  | "6.1"
  | "6.2"
  | "6.3"
  | "7.1"
  | "7.2"
  | "7.3"
  | "7.4"
  | "8.1"
  | "8.2"
  | "8.3"
  | "8.4";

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
  "4.3",
  "4.4",
  "5.1",
  "5.2",
  "5.3",
  "5.4",
  "6.1",
  "6.2",
  "6.3",
  "7.1",
  "7.2",
  "7.3",
  "7.4",
  "8.1",
  "8.2",
  "8.3",
  "8.4",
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
    stepKeys: ["0.1", "0.2", "0.3", "0.4"],
    theme: KELAS_THEMES[0],
    pathSide: "right",
  },
  1: {
    position: 1,
    jalur: JALUR["olah-sajikan"],
    goal: "Merapikan sel, satuan, kode wilayah, dan sel kosong agar tabel siap dihitung dan digabung.",
    stepKeys: ["1.1", "1.2", "1.3", "1.4"],
    theme: KELAS_THEMES[1],
    pathSide: "right",
  },
  2: {
    position: 2,
    jalur: JALUR["olah-sajikan"],
    goal: "Memeriksa kecocokan total, penyebut persentase, rata-rata vs median, dan pertumbuhan antarperiode.",
    stepKeys: ["2.1", "2.2", "2.3", "2.4"],
    theme: KELAS_THEMES[2],
    pathSide: "left",
  },
  3: {
    position: 3,
    jalur: JALUR["olah-sajikan"],
    goal: "Memilih grafik yang tepat, menjaga sumbu tetap jujur, dan melengkapi keterangan tabel.",
    stepKeys: ["3.1", "3.2", "3.3"],
    theme: KELAS_THEMES[3],
    pathSide: "right",
  },
  4: {
    position: 4,
    jalur: JALUR.agen,
    goal: "Memahami peran Produsen, Walidata, Pembina, kalender tahunan SDI, dan menyusun baris Daftar Data OPD-mu.",
    stepKeys: ["4.1", "4.2", "4.3", "4.4"],
    theme: KELAS_THEMES[4],
    pathSide: "left",
  },
  5: {
    position: 5,
    jalur: JALUR.agen,
    goal: "Menerapkan Standar Data dan kode referensi agar data OPD punya satu arti dan bisa digabung.",
    stepKeys: ["5.1", "5.2", "5.3", "5.4"],
    theme: KELAS_THEMES[5],
    pathSide: "right",
  },
  6: {
    position: 6,
    jalur: JALUR.agen,
    goal: "Menyusun metadata agar pengganti tugas, walidata, dan pengguna memahami arti dan batas data OPD-mu.",
    stepKeys: ["6.1", "6.2", "6.3"],
    theme: KELAS_THEMES[6],
    pathSide: "left",
  },
  7: {
    position: 7,
    jalur: JALUR.agen,
    goal: "Memeriksa kewajaran angka, kelengkapan wilayah, kerahasiaan individu, dan format terbuka sebelum mengirim data.",
    stepKeys: ["7.1", "7.2", "7.3", "7.4"],
    theme: KELAS_THEMES[7],
    pathSide: "right",
  },
  8: {
    position: 8,
    jalur: JALUR.agen,
    goal: "Mengirim paket Dataku ke walidata, tahu kapan mengajukan rekomendasi survei ke BPS, menjaga reviu tahunan, dan melihat peta besar GSBPM.",
    stepKeys: ["8.1", "8.2", "8.3", "8.4"],
    theme: KELAS_THEMES[8],
    pathSide: "left",
  },
};

const STEP_TITLE_TO_KEY: Record<string, StepKey> = {
  "Data atau statistik?": "0.1",
  "Mengolah data jadi statistik": "0.2",
  "Sensus, Survei, Kompromin": "0.3",
  "Siapa yang memakai angkamu": "0.4",
  "Satu sel, satu nilai": "1.1",
  "Satuan yang sama": "1.2",
  "Satu nama untuk satu wilayah": "1.3",
  "Tidak melapor bukan nol": "1.4",
  "Total yang cocok": "2.1",
  "Persen dari apa?": "2.2",
  "Rata-rata atau median": "2.3",
  "Naik berapa?": "2.4",
  "Grafik untuk pertanyaan": "3.1",
  "Grafik yang menipu": "3.2",
  "Judul, satuan, tahun, sumber": "3.3",
  "Dari mejamu ke portal": "4.1",
  "Kalender setahun": "4.2",
  "Pilih Dataku": "4.3",
  "Isi satu baris Daftar Data": "4.4",
  "Definisi mengubah angka": "5.1",
  "Kelompok mengubah cerita": "5.2",
  "Kartu Standar Data Dataku": "5.3",
  "Menggabung dengan kode": "5.4",
  "Tabel tanpa keterangan": "6.1",
  "Tiga jenis keterangan": "6.2",
  "Metadata variabel Dataku": "6.3",
  "Wajar atau tidak": "7.1",
  "Ada yang hilang": "7.2",
  "Nama dan NIK tidak ikut terbit": "7.3",
  "Format yang bisa dipakai": "7.4",
  "Kirim paket Dataku": "8.1",
  "Kalau OPD membuat survei": "8.2",
  "Catat, bakukan, reviu, perbarui": "8.3",
  "Peta besar": "8.4",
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
