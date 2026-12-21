export const TOTAL_STEPS_0_4 = 5;

export interface BarDatum {
  readonly id: string;
  readonly label: string;
  readonly value: number;
  readonly unit: "%" | "kelas";
}

export interface CandidateOption {
  readonly id: string;
  readonly label: string;
}

export interface BarDecisionScreen {
  readonly id: string;
  readonly kind: "discovery" | "commit";
  readonly ruleText: string;
  readonly tableTitle: string;
  readonly direction: "lowest" | "highest";
  readonly maxValue: number;
  readonly bars: readonly BarDatum[];
  readonly prompt: string;
  readonly correctId: string;
  readonly candidates?: readonly CandidateOption[];
  readonly rightWhyText: string;
  readonly wrongWhyText: string;
}

export interface HandoverStop {
  readonly id: string;
  readonly title: string;
  readonly roleLine: string;
}

export type ScreenStatus04 = "idle" | "wrong" | "right" | "info";

export interface ScreenState04 {
  readonly selectedId: string | null;
  readonly status: ScreenStatus04;
  readonly wrongAttempts: number;
  readonly whyOpen: boolean;
}

export interface DockFeedback04 {
  readonly kind: "wrong" | "right" | "info";
  readonly label: string;
  readonly showWhy?: boolean;
  readonly whyText?: string;
}

export const BAR_DECISION_SCREENS_0_4: readonly BarDecisionScreen[] = [
  {
    id: "discovery-road",
    kind: "discovery",
    ruleText:
      "Bantuan perbaikan jalan diprioritaskan untuk kecamatan dengan persentase jalan mantap paling rendah.",
    tableTitle: "Persentase jalan mantap per kecamatan",
    direction: "lowest",
    maxValue: 100,
    bars: [
      { id: "sangir", label: "Sangir", value: 84, unit: "%" },
      { id: "sungai-pagu", label: "Sungai Pagu", value: 89, unit: "%" },
      { id: "pauh-duo", label: "Pauh Duo", value: 78, unit: "%" },
      { id: "sangir-jujuan", label: "Sangir Jujuan", value: 64, unit: "%" },
      { id: "koto-parik", label: "Koto Parik G. D.", value: 73, unit: "%" },
    ],
    prompt:
      "Menurut aturan di atas, kecamatan mana yang diprioritaskan menerima bantuan?",
    correctId: "sangir-jujuan",
    rightWhyText:
      "Sangir Jujuan (64%) memiliki persentase jalan mantap paling rendah, sehingga menjadi prioritas bantuan.",
    wrongWhyText: "",
  },
  {
    id: "typo-shift",
    kind: "commit",
    ruleText:
      "Aturan: bantuan diprioritaskan ke kecamatan dengan persentase jalan mantap paling rendah.",
    tableTitle: "Tabel yang diterima pimpinan",
    direction: "lowest",
    maxValue: 100,
    bars: [
      { id: "sangir", label: "Sangir", value: 84, unit: "%" },
      { id: "sungai-pagu", label: "Sungai Pagu", value: 89, unit: "%" },
      { id: "pauh-duo", label: "Pauh Duo", value: 78, unit: "%" },
      { id: "sangir-jujuan", label: "Sangir Jujuan", value: 84, unit: "%" },
      { id: "koto-parik", label: "Koto Parik G. D.", value: 73, unit: "%" },
    ],
    prompt:
      "Sebelum dikirim, angka Sangir Jujuan (sebenarnya 64%) tidak sengaja terketik 84%. Pimpinan hanya melihat tabel di bawah ini dan tidak tahu angka aslinya. Berdasarkan tabel ini, kecamatan mana yang akhirnya dipilih pimpinan?",
    correctId: "koto-parik",
    candidates: [
      { id: "sangir-jujuan", label: "Sangir Jujuan" },
      { id: "koto-parik", label: "Koto Parik G. D." },
      { id: "pauh-duo", label: "Pauh Duo" },
    ],
    rightWhyText:
      "Karena angka Sangir Jujuan terketik 84%, nilai paling rendah di tabel yang diterima pimpinan bergeser ke Koto Parik G. D. (73%). Salah ketik membuat prioritas bantuan ikut bergeser.",
    wrongWhyText:
      "Pimpinan hanya membandingkan angka yang tertulis di tabel ini lalu memilih nilai paling kecil. Bandingkan angka 84% yang tertulis dengan kecamatan lain di tabel tersebut.",
  },
  {
    id: "typo-same",
    kind: "commit",
    ruleText:
      "Aturan: bantuan diprioritaskan ke kecamatan dengan persentase jalan mantap paling rendah.",
    tableTitle: "Tabel yang diterima pimpinan",
    direction: "lowest",
    maxValue: 100,
    bars: [
      { id: "sangir", label: "Sangir", value: 84, unit: "%" },
      { id: "sungai-pagu", label: "Sungai Pagu", value: 81, unit: "%" },
      { id: "pauh-duo", label: "Pauh Duo", value: 78, unit: "%" },
      { id: "sangir-jujuan", label: "Sangir Jujuan", value: 64, unit: "%" },
      { id: "koto-parik", label: "Koto Parik G. D.", value: 73, unit: "%" },
    ],
    prompt:
      "Sekarang angka Sungai Pagu (sebenarnya 89%) terketik 81%, sementara Sangir Jujuan tetap 64%. Pimpinan hanya melihat tabel ini dan tidak tahu angka aslinya. Kecamatan mana yang akhirnya dipilih pimpinan?",
    correctId: "sangir-jujuan",
    candidates: [
      { id: "sungai-pagu", label: "Sungai Pagu" },
      { id: "sangir-jujuan", label: "Sangir Jujuan" },
      { id: "koto-parik", label: "Koto Parik G. D." },
    ],
    rightWhyText:
      "Meskipun angka Sungai Pagu turun di tabel (dari 89% menjadi 81%), nilainya masih lebih tinggi daripada kecamatan lain. Sangir Jujuan (64%) tetap yang paling rendah di tabel pimpinan.",
    wrongWhyText:
      "Tidak setiap salah ketik mengubah pilihan akhir. Perhatikan apakah angka 81% yang terketik itu menjadi nilai terkecil di tabel yang dilihat pimpinan.",
  },
  {
    id: "transfer-education",
    kind: "commit",
    ruleText:
      "Bantuan ruang kelas baru diberikan ke kecamatan dengan jumlah ruang kelas rusak paling banyak.",
    tableTitle: "Tabel yang diterima pimpinan",
    direction: "highest",
    maxValue: 22,
    bars: [
      { id: "sangir", label: "Sangir", value: 12, unit: "kelas" },
      { id: "sungai-pagu", label: "Sungai Pagu", value: 19, unit: "kelas" },
      { id: "pauh-duo", label: "Pauh Duo", value: 14, unit: "kelas" },
      { id: "sangir-jujuan", label: "Sangir Jujuan", value: 9, unit: "kelas" },
    ],
    prompt:
      "Kasus baru dari pendidikan: angka Pauh Duo (sebenarnya 11) terketik 14. Pimpinan hanya melihat tabel ini dan tidak tahu angka aslinya. Kecamatan mana yang akhirnya menerima bantuan?",
    correctId: "sungai-pagu",
    candidates: [
      { id: "sungai-pagu", label: "Sungai Pagu" },
      { id: "pauh-duo", label: "Pauh Duo" },
      { id: "sangir", label: "Sangir" },
    ],
    rightWhyText:
      "Walau angka Pauh Duo naik dari 11 menjadi 14 pada tabel yang masuk, jumlahnya masih di bawah Sungai Pagu (19). Jadi bantuan tetap jatuh ke Sungai Pagu.",
    wrongWhyText:
      "Aturannya mencari jumlah ruang kelas rusak paling banyak. Periksa apakah angka 14 yang terketik sudah melampaui nilai tertinggi lain pada tabel tersebut.",
  },
];

export const HANDOVER_STOPS: readonly HandoverStop[] = [
  {
    id: "lapangan",
    title: "Unit layanan lapangan",
    roleLine: "Mencatat kejadian langsung di lokasi",
  },
  {
    id: "opd",
    title: "Kamu, di OPD (Produsen Data)",
    roleLine: "Mengolah catatan asli menjadi tabel rekap",
  },
  {
    id: "walidata",
    title: "Diskominfo (Walidata)",
    roleLine: "Memeriksa kelengkapan dan keseragaman tabel",
  },
  {
    id: "pimpinan",
    title: "Pimpinan daerah",
    roleLine: "Memakai tabel rekap untuk mengambil keputusan",
  },
];

export const HANDOVER_CORRECT_ID = "opd";

export const SCREEN_5_PROMPT =
  "Pimpinan dan walidata hanya menerima tabel rekap, bukan catatan mentah di lapangan. Di tahap mana salah ketik masih bisa dicocokkan langsung dengan catatan asli?";

export const SCREEN_5_RIGHT_WHY =
  "Sebagai Produsen Data di OPD, kamu memegang catatan mentah dari lapangan sekaligus menyusun tabel rekap. Begitu tabel dikirim ke walidata atau pimpinan, catatan asli tidak ikut terbawa.";

export const SCREEN_5_WRONG_WHY =
  "Salah ketik baru bisa dicocokkan bila tahap tersebut masih memiliki dua hal sekaligus: catatan mentah dari lapangan dan tabel rekap sebelum dikirim ke pihak berikutnya.";

export const SUMMARY_0_4 = {
  conceptTitle: "Statistik Sektoral",
  ruleText:
    "Satu salah ketik pada tabel rekap dapat menggeser prioritas keputusan pimpinan.",
  conceptNote:
    "Data yang kamu hasilkan di OPD adalah statistik sektoral yang dipakai instansi untuk perencanaan, monitoring, evaluasi, dan penyusunan kebijakan.",
} as const;

export function formatBarValue(bar: BarDatum): string {
  return bar.unit === "%" ? `${bar.value}%` : `${bar.value} ruang`;
}

export function getExtremeBarId(
  bars: readonly BarDatum[],
  direction: "lowest" | "highest"
): string {
  if (bars.length === 0) return "";
  let chosen = bars[0];
  for (let i = 1; i < bars.length; i += 1) {
    const candidate = bars[i];
    if (
      direction === "lowest"
        ? candidate.value < chosen.value
        : candidate.value > chosen.value
    ) {
      chosen = candidate;
    }
  }
  return chosen.id;
}

export function createInitialScreenState(): ScreenState04 {
  return {
    selectedId: null,
    status: "idle",
    wrongAttempts: 0,
    whyOpen: false,
  };
}

export function selectOption04(
  state: ScreenState04,
  id: string
): ScreenState04 {
  if (state.status !== "idle") return state;
  return {
    ...state,
    selectedId: id,
  };
}

export function retryScreen04(state: ScreenState04): ScreenState04 {
  if (state.status !== "wrong") return state;
  return {
    ...state,
    selectedId: null,
    status: "idle",
    whyOpen: false,
  };
}

export function toggleWhy04(state: ScreenState04): ScreenState04 {
  return {
    ...state,
    whyOpen: !state.whyOpen,
  };
}

export function submitDiscovery04(state: ScreenState04): ScreenState04 {
  if (state.status !== "idle" || state.selectedId === null) return state;
  return {
    ...state,
    status: "info",
    whyOpen: false,
  };
}

export function submitCommit04(
  state: ScreenState04,
  correctId: string
): ScreenState04 {
  if (state.status !== "idle" || state.selectedId === null) return state;
  if (state.selectedId === correctId) {
    return {
      ...state,
      status: "right",
      whyOpen: false,
    };
  }
  return {
    ...state,
    status: "wrong",
    wrongAttempts: state.wrongAttempts + 1,
    whyOpen: false,
  };
}

export function getDiscoveryFeedbackText(pickedId: string): string {
  if (pickedId === "sangir-jujuan") {
    return "Sangir Jujuan (64%) memiliki persentase jalan mantap paling rendah, sehingga menjadi prioritas bantuan.";
  }
  return "Menurut aturan itu, prioritasnya adalah Sangir Jujuan (64%) karena persentase jalan mantapnya paling rendah.";
}

export function getDockFeedback04(
  step: number,
  state: ScreenState04
): DockFeedback04 | null {
  if (state.status === "idle") return null;

  if (step === 0 && state.status === "info" && state.selectedId) {
    return {
      kind: "info",
      label: getDiscoveryFeedbackText(state.selectedId),
    };
  }

  const isHandover = step === TOTAL_STEPS_0_4 - 1;
  const screen = !isHandover ? BAR_DECISION_SCREENS_0_4[step] : undefined;
  const rightWhy = isHandover ? SCREEN_5_RIGHT_WHY : (screen?.rightWhyText ?? "");
  const wrongWhy = isHandover ? SCREEN_5_WRONG_WHY : (screen?.wrongWhyText ?? "");

  if (state.status === "right") {
    return {
      kind: "right",
      label: "Tepat!",
      showWhy: true,
      whyText: rightWhy,
    };
  }

  return {
    kind: "wrong",
    label: "Belum tepat.",
    showWhy: state.wrongAttempts >= 2,
    whyText: wrongWhy,
  };
}
