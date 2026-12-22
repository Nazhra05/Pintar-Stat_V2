export type KelasPartId = "part-a" | "part-b";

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

export interface KelasTheme {
  readonly key: KelasThemeKey;
  readonly accent: string;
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
    deep: "#0073A8",
    soft: "#E6F6FE",
    border: "#99DCF8",
  },
  1: {
    key: "teal",
    accent: "#36B9A0",
    deep: "#0F766E",
    soft: "#E6FAF5",
    border: "#9CE7D6",
  },
  2: {
    key: "violet",
    accent: "#6758E8",
    deep: "#4C3EC4",
    soft: "#F0EEFE",
    border: "#C7C0FA",
  },
  3: {
    key: "coral",
    accent: "#FF7970",
    deep: "#C23B32",
    soft: "#FFF0EE",
    border: "#FFC4BF",
  },
  4: {
    key: "indigo",
    accent: "#5869E8",
    deep: "#3B4BC2",
    soft: "#EDF0FE",
    border: "#BCC5FA",
  },
  5: {
    key: "yellow",
    accent: "#FFC857",
    deep: "#9A6000",
    soft: "#FFF8E6",
    border: "#FDE29B",
  },
  6: {
    key: "cyan",
    accent: "#22B8CF",
    deep: "#0E7490",
    soft: "#ECFAFD",
    border: "#99E9F2",
  },
  7: {
    key: "plum",
    accent: "#A855F7",
    deep: "#7E22CE",
    soft: "#F6EEFF",
    border: "#D8B4FE",
  },
  8: {
    key: "cobalt",
    accent: "#2563EB",
    deep: "#1D4ED8",
    soft: "#EFF6FF",
    border: "#BFDBFE",
  },
};

export interface KelasMeta {
  readonly position: number;
  readonly partId: KelasPartId;
  readonly partLabel: string;
  readonly goal: string;
  readonly stepKeys: readonly StepKey[];
  readonly theme: KelasTheme;
}

const KELAS_META: Record<number, KelasMeta> = {
  0: {
    position: 0,
    partId: "part-a",
    partLabel: "Bagian A: Kenal Data",
    goal: "Mengenali catatan kerja harian sebagai data, mengolahnya jadi statistik, dan melihat dampaknya pada keputusan.",
    stepKeys: ["0.1", "0.2", "0.3", "0.4"],
    theme: KELAS_THEMES[0],
  },
  1: {
    position: 1,
    partId: "part-a",
    partLabel: "Bagian A: Kenal Data",
    goal: "Merapikan sel, satuan, kode wilayah, dan sel kosong agar tabel siap dihitung dan digabung.",
    stepKeys: ["1.1", "1.2", "1.3", "1.4"],
    theme: KELAS_THEMES[1],
  },
  2: {
    position: 2,
    partId: "part-a",
    partLabel: "Bagian A: Kenal Data",
    goal: "Memeriksa kecocokan total, penyebut persentase, rata-rata vs median, dan pertumbuhan antarperiode.",
    stepKeys: ["2.1", "2.2", "2.3", "2.4"],
    theme: KELAS_THEMES[2],
  },
  3: {
    position: 3,
    partId: "part-a",
    partLabel: "Bagian A: Kenal Data",
    goal: "Memilih grafik yang tepat, menjaga sumbu tetap jujur, dan melengkapi keterangan tabel.",
    stepKeys: ["3.1", "3.2", "3.3"],
    theme: KELAS_THEMES[3],
  },
  4: {
    position: 4,
    partId: "part-b",
    partLabel: "Bagian B: Kerjaku sebagai Agen",
    goal: "Memahami peran Produsen, Walidata, Pembina, kalender tahunan SDI, dan menyusun baris Daftar Data OPD-mu.",
    stepKeys: ["4.1", "4.2", "4.3", "4.4"],
    theme: KELAS_THEMES[4],
  },
  5: {
    position: 5,
    partId: "part-b",
    partLabel: "Bagian B: Kerjaku sebagai Agen",
    goal: "Menerapkan Standar Data dan kode referensi agar data OPD punya satu arti dan bisa digabung.",
    stepKeys: ["5.1", "5.2", "5.3", "5.4"],
    theme: KELAS_THEMES[5],
  },
  6: {
    position: 6,
    partId: "part-b",
    partLabel: "Bagian B: Kerjaku sebagai Agen",
    goal: "Menyusun metadata agar pengganti tugas, walidata, dan pengguna memahami arti dan batas data OPD-mu.",
    stepKeys: ["6.1", "6.2", "6.3"],
    theme: KELAS_THEMES[6],
  },
  7: {
    position: 7,
    partId: "part-b",
    partLabel: "Bagian B: Kerjaku sebagai Agen",
    goal: "Memeriksa kewajaran angka, kelengkapan wilayah, kerahasiaan individu, dan format terbuka sebelum mengirim data.",
    stepKeys: ["7.1", "7.2", "7.3", "7.4"],
    theme: KELAS_THEMES[7],
  },
  8: {
    position: 8,
    partId: "part-b",
    partLabel: "Bagian B: Kerjaku sebagai Agen",
    goal: "Mengirim paket Dataku ke walidata, tahu kapan mengajukan rekomendasi survei ke BPS, menjaga reviu tahunan, dan melihat peta besar GSBPM.",
    stepKeys: ["8.1", "8.2", "8.3", "8.4"],
    theme: KELAS_THEMES[8],
  },
};

const STEP_TITLE_TO_KEY: Record<string, StepKey> = {
  "Data atau statistik?": "0.1",
  "Mengolah data jadi statistik": "0.2",
  "Dari mana datanya?": "0.3",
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
  return `/illustrations/kelas/kelas-${safePos}.webp`;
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
