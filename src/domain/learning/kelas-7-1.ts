import type { DatakuState } from "./dataku-store";

export const TOTAL_STEPS = 4;

export const YEARS = [2024, 2025, 2026] as const;

export interface PosyanduRow {
  readonly id: string;
  readonly kecamatan: string;
  readonly y2024: number;
  readonly y2025: number;
  readonly y2026: number;
  readonly isOutlier: boolean;
}

export const POSYANDU_ROWS: readonly PosyanduRow[] = [
  {
    id: "sangir",
    kecamatan: "Sangir",
    y2024: 620,
    y2025: 645,
    y2026: 678,
    isOutlier: false,
  },
  {
    id: "sangir-jujuan",
    kecamatan: "Sangir Jujuan",
    y2024: 310,
    y2025: 325,
    y2026: 3280,
    isOutlier: true,
  },
  {
    id: "sangir-balai-janggo",
    kecamatan: "Sangir Balai Janggo",
    y2024: 280,
    y2025: 268,
    y2026: 276,
    isOutlier: false,
  },
  {
    id: "sangir-batang-hari",
    kecamatan: "Sangir Batang Hari",
    y2024: 240,
    y2025: 252,
    y2026: 244,
    isOutlier: false,
  },
  {
    id: "sungai-pagu",
    kecamatan: "Sungai Pagu",
    y2024: 510,
    y2025: 532,
    y2026: 560,
    isOutlier: false,
  },
  {
    id: "pauh-duo",
    kecamatan: "Pauh Duo",
    y2024: 390,
    y2025: 408,
    y2026: 382,
    isOutlier: false,
  },
  {
    id: "koto-parik-gadang-diateh",
    kecamatan: "Koto Parik Gadang Diateh",
    y2024: 430,
    y2025: 412,
    y2026: 446,
    isOutlier: false,
  },
];

export interface ChoiceOption {
  readonly id: string;
  readonly label: string;
  readonly isCorrect: boolean;
  readonly wrongWhy: string;
}

export const S2_OPTIONS: readonly ChoiceOption[] = [
  {
    id: "edit-silently",
    label: "Ubah langsung menjadi 328 agar terlihat sejajar dengan tahun sebelumnya.",
    isCorrect: false,
    wrongWhy:
      "Mengubah angka berdasarkan tebakan tanpa memeriksa sumber berisiko mengganti fakta lapangan dengan asumsi. Revisi data juga wajib memiliki alasan yang jelas.",
  },
  {
    id: "delete-row",
    label: "Hapus baris Sangir Jujuan dari tabel sementara waktu.",
    isCorrect: false,
    wrongWhy:
      "Menghapus baris membuat cakupan wilayah kabupaten tidak lengkap dan menyembunyikan masalah yang sebenarnya perlu ditangani.",
  },
  {
    id: "confirm-source",
    label: "Konfirmasi angka langsung ke catatan sumber di Puskesmas sebelum melakukan perbaikan.",
    isCorrect: true,
    wrongWhy: "",
  },
  {
    id: "send-without-note",
    label: "Kirim apa adanya tanpa catatan karena sudah diterima dari petugas.",
    isCorrect: false,
    wrongWhy:
      "Mengirim lonjakan ekstrem tanpa pengecekan berisiko menyebarkan kesalahan kepada walidata dan pengguna data.",
  },
];

export const S2_CORRECT_WHY =
  "Validasi selalu merujuk pada catatan sumber asli. Jika ternyata ada salah ketik, revisi dilakukan dengan bukti dan catatan alasan perubahan.";

export const S3_EVENT = {
  indicator: "Kejadian Longsor",
  kecamatan: "Pauh Duo",
  y2025: 2,
  y2026: 14,
  reportNote: "Laporan resmi bencana November 2026",
} as const;

export const S3_OPTIONS: readonly ChoiceOption[] = [
  {
    id: "smooth-down",
    label: "Turunkan angkanya mendekati rata-rata tahun lalu supaya grafik tetap rata.",
    isCorrect: false,
    wrongWhy:
      "Meratakan angka yang benar justru mengaburkan kondisi bencana di lapangan sehingga data kehilangan akurasinya.",
  },
  {
    id: "keep-with-note",
    label: "Pertahankan angka 14 dan lampirkan catatan peristiwa resmi pada metadata.",
    isCorrect: true,
    wrongWhy: "",
  },
  {
    id: "flag-typo",
    label: "Tandai angka 14 sebagai kesalahan ketik karena naik tujuh kali lipat.",
    isCorrect: false,
    wrongWhy:
      "Tidak semua lonjakan tinggi adalah salah ketik. Jika bukti lapangan mendukung, angka tinggi justru fakta penting yang harus dijaga.",
  },
  {
    id: "merge-area",
    label: "Gabungkan dengan kecamatan sekitar agar lonjakannya tidak terlihat.",
    isCorrect: false,
    wrongWhy:
      "Menggabungkan data antar kecamatan menyembunyikan wilayah terdampak sehingga informasi risiko menjadi tidak tepat.",
  },
];

export const S3_CORRECT_WHY =
  "Akurasi berarti data menggambarkan fenomena nyata. Karena ada laporan resmi bencana, angka 14 wajib dipertahankan dan dijelaskan dalam metadata.";

export const S4_OPTIONS: readonly ChoiceOption[] = [
  {
    id: "layout-color",
    label: "Penyesuaian tata letak tabel dan warna grafik",
    isCorrect: false,
    wrongWhy:
      "Tata letak dan warna hanya memperindah tampilan, tetapi tidak memeriksa apakah angka di dalam tabel sesuai kenyataan.",
  },
  {
    id: "mask-area",
    label: "Penyamaran nama kecamatan untuk menjaga kerahasiaan",
    isCorrect: false,
    wrongWhy:
      "Menyamarkan nama wilayah menghilangkan informasi lokasi yang dibutuhkan tanpa menjawab penyebab penurunan angka.",
  },
  {
    id: "validasi-akurasi",
    label: "Validasi Akurasi",
    isCorrect: true,
    wrongWhy: "",
  },
  {
    id: "presentation-format",
    label: "Penggantian format berkas menjadi tampilan presentasi",
    isCorrect: false,
    wrongWhy:
      "Format berkas presentasi tidak membantu memverifikasi kebenaran angka terhadap catatan sumber.",
  },
];

export const S4_CORRECT_WHY =
  "Penurunan ekstrem tanpa penjelasan lapangan adalah gejala risiko akurasi. Validasi akurasi memastikan sumber data diperiksa sebelum dikirim ke walidata.";

export const SUMMARY_CONTENT = {
  conceptTitle: "Akurasi dan Validasi Data",
  ruleText:
    "Bandingkan angka terbaru dengan periode sebelumnya untuk mendeteksi lonjakan tidak wajar dan memvalidasinya sebelum dikirim ke walidata.",
  conceptNote:
    "Kamu menemukan lonjakan sepuluh kali lipat di Sangir Jujuan lalu memastikan setiap anomali dikonfirmasi ke catatan sumber sebelum dikirim.",
} as const;

export function computePercentChange(previous: number, current: number): number {
  if (previous === 0) return 0;
  return ((current - previous) / previous) * 100;
}

export function formatSignedPercent(pct: number): string {
  const formatted = new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(Math.abs(pct));
  const sign = pct > 0 ? "+" : pct < 0 ? "-" : "";
  return `${sign}${formatted}%`;
}

export interface S1Evaluation {
  readonly isCorrect: boolean;
  readonly row: PosyanduRow;
  readonly pctChange: number;
  readonly label: string;
  readonly showWhy: boolean;
  readonly whyText: string;
  readonly nextMissCount: number;
}

export function evaluateS1Pick(rowId: string, missCount: number): S1Evaluation {
  const row = POSYANDU_ROWS.find((item) => item.id === rowId);
  if (!row) {
    throw new Error(`Unknown kecamatan id: ${rowId}`);
  }
  const pctChange = computePercentChange(row.y2025, row.y2026);
  const formattedPct = formatSignedPercent(pctChange);

  if (row.isOutlier) {
    return {
      isCorrect: true,
      row,
      pctChange,
      label: "Tepat!",
      showWhy: true,
      whyText: `Kunjungan di ${row.kecamatan} melonjak dari ${row.y2025} ke 3.280 (${formattedPct}), sekitar sepuluh kali lipat. Lonjakan seperti ini wajib dikonfirmasi sebelum dikirim ke walidata.`,
      nextMissCount: missCount,
    };
  }

  const nextMissCount = missCount + 1;
  return {
    isCorrect: false,
    row,
    pctChange,
    label: `Belum tepat. ${row.kecamatan} berubah ${formattedPct} dari 2025 ke 2026, masih dalam rentang wajar.`,
    showWhy: nextMissCount >= 2,
    whyText:
      "Bandingkan angka 2026 dengan tahun 2025 pada setiap baris. Cari kecamatan yang angkanya melonjak jauh melampaui pola wajar.",
    nextMissCount,
  };
}

export interface ExplicitCommitEvaluation {
  readonly isCorrect: boolean;
  readonly locked: boolean;
  readonly label: string;
  readonly showWhy: boolean;
  readonly whyText: string;
  readonly nextMissCount: number;
}

export function evaluateExplicitCommit(
  options: readonly ChoiceOption[],
  selectedId: string,
  missCount: number,
  correctWhy: string
): ExplicitCommitEvaluation {
  const chosen = options.find((opt) => opt.id === selectedId);
  if (!chosen) {
    throw new Error(`Unknown option id: ${selectedId}`);
  }

  if (chosen.isCorrect) {
    return {
      isCorrect: true,
      locked: true,
      label: "Tepat!",
      showWhy: true,
      whyText: correctWhy,
      nextMissCount: missCount,
    };
  }

  const nextMissCount = missCount + 1;
  return {
    isCorrect: false,
    locked: true,
    label: "Belum tepat.",
    showWhy: nextMissCount >= 2,
    whyText: chosen.wrongWhy,
    nextMissCount,
  };
}

export function buildS4Prompt(datakuName: string): string {
  return `Pada data ${datakuName}, angka salah satu kecamatan turun 95 persen dari periode lalu tanpa catatan kejadian lapangan. Pemeriksaan apa yang wajib dijalankan sebelum dikirim?`;
}

export function markAkurasiChecked(state: DatakuState): DatakuState {
  return {
    ...state,
    qualityCheck: {
      ...state.qualityCheck,
      akurasiChecked: true,
    },
  };
}
