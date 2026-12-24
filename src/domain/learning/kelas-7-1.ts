import type { ChoiceQuestion, SelfCheck } from "./kelas-7-choice";

export const TOTAL_STEPS = 5;

export const YEARS = [2024, 2025, 2026] as const;

export interface PosyanduRow {
  readonly id: string;
  readonly kecamatan: string;
  readonly y2024: number;
  readonly y2025: number;
  readonly y2026: number;
  /** A change unlike the others, with no explanation yet. */
  readonly isUnusual: boolean;
}

export const POSYANDU_ROWS: readonly PosyanduRow[] = [
  {
    id: "sangir",
    kecamatan: "Sangir",
    y2024: 620,
    y2025: 645,
    y2026: 678,
    isUnusual: false,
  },
  {
    id: "sangir-jujuan",
    kecamatan: "Sangir Jujuan",
    y2024: 310,
    y2025: 325,
    y2026: 3280,
    isUnusual: true,
  },
  {
    id: "sangir-balai-janggo",
    kecamatan: "Sangir Balai Janggo",
    y2024: 280,
    y2025: 268,
    y2026: 276,
    isUnusual: false,
  },
  {
    id: "sangir-batang-hari",
    kecamatan: "Sangir Batang Hari",
    y2024: 240,
    y2025: 252,
    y2026: 328,
    isUnusual: true,
  },
  {
    id: "sungai-pagu",
    kecamatan: "Sungai Pagu",
    y2024: 510,
    y2025: 532,
    y2026: 560,
    isUnusual: false,
  },
  {
    id: "pauh-duo",
    kecamatan: "Pauh Duo",
    y2024: 390,
    y2025: 408,
    y2026: 382,
    isUnusual: false,
  },
  {
    id: "koto-parik-gadang-diateh",
    kecamatan: "Koto Parik Gadang Diateh",
    y2024: 430,
    y2025: 412,
    y2026: 446,
    isUnusual: false,
  },
];

export const S2_QUESTION: ChoiceQuestion = {
  id: "s2-jump",
  prompt: "Angka Sangir Jujuan 3.280, padahal tahun lalu 325. Apa yang kamu lakukan dulu?",
  subprompt: "Tabel ini belum dikirim ke walidata.",
  options: [
    { id: "confirm", label: "Tanyakan ke Puskesmas dan cocokkan dengan catatan sumbernya." },
    {
      id: "edit",
      label: "Ubah menjadi 328 karena angkanya jelas kelebihan satu nol.",
      whyWrong:
        "Angka hasil tebakan bisa keliru lagi. Kalau ditanya asalnya, tidak ada catatan yang bisa kamu tunjukkan.",
    },
    {
      id: "send",
      label: "Kirim apa adanya karena petugas lapangan sudah melaporkannya.",
      whyWrong: "Kalau itu salah ketik, total kabupaten ikut membengkak dan dipakai orang lain.",
    },
    {
      id: "blank",
      label: "Kosongkan selnya supaya tabel tetap bisa dikirim tepat waktu.",
      whyWrong:
        "Laporan yang sudah ada jadi tampak belum masuk, dan total kabupaten kehilangan satu wilayah.",
    },
  ],
  correctId: "confirm",
  rightWhy:
    "Catatan sumber menunjukkan angka yang sebenarnya. Kalau ternyata salah ketik, perbaiki dan tulis alasan perubahannya.",
};

export type Verdict = "wajar" | "tanyakan" | "bukti";

export const VERDICTS: readonly { readonly id: Verdict; readonly label: string }[] = [
  { id: "wajar", label: "Wajar" },
  { id: "tanyakan", label: "Tanyakan dulu" },
  { id: "bukti", label: "Ada buktinya" },
];

export interface ChangeCase {
  readonly id: string;
  readonly text: string;
  readonly answer: Verdict;
  readonly whyWrong: Partial<Record<Verdict, string>>;
}

export const CHANGE_CASES: readonly ChangeCase[] = [
  {
    id: "kebakaran",
    text: "Kebakaran di Sangir Balai Janggo: dari 3 menjadi 6. Tidak ada catatan.",
    answer: "tanyakan",
    whyWrong: {
      wajar: "Angkanya kecil, tetapi naik dua kali lipat. Kalau salah catat, separuh angka itu keliru.",
      bukti: "Belum ada laporan atau catatan apa pun yang menyertai kenaikan ini.",
    },
  },
  {
    id: "posyandu",
    text: "Kunjungan posyandu di Pauh Duo: dari 408 menjadi 382. Tidak ada catatan.",
    answer: "wajar",
    whyWrong: {
      tanyakan:
        "Turunnya 6,4%, mirip perubahan kecamatan lain. Kalau semua ditanyakan, Puskesmas kewalahan.",
      bukti: "Belum ada laporan atau catatan apa pun yang menyertai angka ini.",
    },
  },
  {
    id: "longsor",
    text: "Longsor di Pauh Duo: dari 2 menjadi 14. Ada laporan resmi bencana November 2026.",
    answer: "bukti",
    whyWrong: {
      wajar: "Naik tujuh kali lipat bukan perubahan biasa. Pembaca perlu tahu sebabnya.",
      tanyakan: "Sebabnya sudah tertulis di laporan resmi. Bertanya ulang hanya menunda pengiriman.",
    },
  },
];

export const CHANGE_CASES_WHY =
  "Angka tinggi tidak selalu salah. Yang harus ditindaklanjuti adalah perubahan yang tidak biasa dan belum ada penjelasannya.";

export function judgeVerdict(caseId: string, verdict: Verdict) {
  const item = CHANGE_CASES.find((entry) => entry.id === caseId)!;
  const isCorrect = item.answer === verdict;
  return { isCorrect, whyText: isCorrect ? CHANGE_CASES_WHY : (item.whyWrong[verdict] ?? "") };
}

export const SELF_CHECK: SelfCheck = {
  flag: "akurasiChecked",
  prompt: "Sudahkah kamu membandingkan Dataku dengan tahun lalu?",
  options: [
    { id: "ask", label: "Sudah, tetapi ada angka yang masih harus kutanyakan.", passes: false },
    { id: "ok", label: "Sudah, dan setiap perubahan besar ada penjelasannya.", passes: true },
    { id: "not-yet", label: "Belum kubandingkan.", passes: false },
  ],
};

/** Asked here because the package of 8.1 needs it; how to find a missing row is taught in 1.4. */
export const COMPLETENESS_CHECK: SelfCheck = {
  flag: "kelengkapanChecked",
  prompt: "Kecamatan mana yang belum masuk di Dataku?",
  options: [
    { id: "ok", label: "Tidak ada, sudah kucocokkan dengan daftar kecamatan.", passes: true },
    { id: "missing", label: "Masih ada kecamatan yang belum masuk.", passes: false },
    { id: "not-yet", label: "Belum kucocokkan dengan daftar kecamatan.", passes: false },
  ],
};

export const SUMMARY_CONTENT = {
  conceptTitle: "Akurasi dan Validasi Data",
  ruleText:
    "Bandingkan angka terbaru dengan periode sebelumnya. Perubahan yang tidak biasa dan belum ada penjelasannya perlu ditanyakan ke sumbernya.",
  conceptNote:
    "Tidak ada batas angka resmi untuk menyebut suatu perubahan wajar. Bandingkan dengan kebiasaan angkanya, lalu cari buktinya.",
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

export function evaluateS1Pick(rowId: string, found: readonly string[]) {
  const row = POSYANDU_ROWS.find((item) => item.id === rowId);
  if (!row) {
    throw new Error(`Unknown kecamatan id: ${rowId}`);
  }

  if (!row.isUnusual) {
    const change = formatSignedPercent(computePercentChange(row.y2025, row.y2026));
    return {
      isCorrect: false,
      found,
      isComplete: false,
      label: "Belum tepat.",
      whyText: `${row.kecamatan} berubah ${change} dari 2025. Perubahan sebesar itu mirip dengan banyak kecamatan lain.`,
    };
  }

  const nextFound = found.includes(rowId) ? found : [...found, rowId];
  const isComplete = nextFound.length === POSYANDU_ROWS.filter((item) => item.isUnusual).length;
  return {
    isCorrect: true,
    found: nextFound,
    isComplete,
    label: isComplete ? "Tepat!" : "Tepat! Masih ada perubahan lain yang tidak biasa.",
    whyText: isComplete
      ? "Sangir Jujuan naik sekitar sepuluh kali lipat dan Sangir Batang Hari naik 30,2%. Kecamatan lain hanya berubah beberapa persen."
      : undefined,
  };
}
