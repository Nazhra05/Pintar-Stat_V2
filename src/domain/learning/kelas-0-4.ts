export const TOTAL_STEPS_0_4 = 5;

export interface BarDatum {
  readonly id: string;
  readonly label: string;
  readonly value: number;
  readonly unit: "%" | "kelas";
}

/** One judgement about the leader's decision. A wrong one carries what it would claim about the table. */
export interface ChoiceOption {
  readonly id: string;
  readonly label: string;
  readonly whyWrong?: string;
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
  readonly choices?: readonly ChoiceOption[];
  readonly rightWhyText: string;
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
      "Sebelum dikirim, angka Sangir Jujuan (sebenarnya 64%) tidak sengaja terketik 84%. Pimpinan hanya melihat tabel ini dan tidak tahu angka aslinya. Apa akibatnya bagi bantuan?",
    correctId: "to-koto-parik",
    choices: [
      {
        id: "stays",
        label: "Tidak berubah. Sangir Jujuan tetap dibantu.",
        whyWrong:
          "Di tabel pimpinan, Sangir Jujuan tertulis 84%. Dengan angka itu, ia tidak lagi terlihat paling rusak.",
      },
      {
        id: "to-koto-parik",
        label: "Pindah ke Koto Parik G. D. Sangir Jujuan kehilangan bantuan.",
      },
      {
        id: "to-sungai-pagu",
        label: "Pindah ke Sungai Pagu. Sangir Jujuan kehilangan bantuan.",
        whyWrong:
          "Sungai Pagu tertulis 89%, jalan mantapnya paling banyak. Aturan mencari yang paling sedikit.",
      },
    ],
    rightWhyText:
      "Dengan angka asli 64%, bantuan ke Sangir Jujuan. Karena terketik 84%, yang terendah di tabel menjadi Koto Parik G. D. (73%). Jalan yang paling rusak tidak dibantu.",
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
      "Sekarang angka Sungai Pagu (sebenarnya 89%) terketik 81%. Pimpinan hanya melihat tabel ini dan tidak tahu angka aslinya. Apa akibatnya bagi bantuan?",
    correctId: "stays",
    choices: [
      {
        id: "to-sungai-pagu",
        label: "Pindah ke Sungai Pagu. Sangir Jujuan kehilangan bantuan.",
        whyWrong:
          "Sungai Pagu memang turun menjadi 81%, tetapi di tabel masih ada angka yang jauh lebih kecil.",
      },
      {
        id: "to-koto-parik",
        label: "Pindah ke Koto Parik G. D. Sangir Jujuan kehilangan bantuan.",
        whyWrong:
          "Koto Parik G. D. tertulis 73%. Masih ada kecamatan dengan angka lebih kecil dari itu.",
      },
      {
        id: "stays",
        label: "Tidak berubah. Sangir Jujuan tetap dibantu.",
      },
    ],
    rightWhyText:
      "Sangir Jujuan (64%) tetap yang terendah, baik dengan angka asli maupun angka yang terketik. Tidak semua salah ketik mengubah keputusan.",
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
      { id: "pauh-duo", label: "Pauh Duo", value: 21, unit: "kelas" },
      { id: "sangir-jujuan", label: "Sangir Jujuan", value: 9, unit: "kelas" },
    ],
    prompt:
      "Kasus baru dari pendidikan: angka Pauh Duo (sebenarnya 11) terketik 21. Pimpinan hanya melihat tabel ini dan tidak tahu angka aslinya. Apa akibatnya bagi bantuan?",
    correctId: "to-pauh-duo",
    choices: [
      {
        id: "to-pauh-duo",
        label: "Pindah ke Pauh Duo. Sungai Pagu kehilangan bantuan.",
      },
      {
        id: "stays",
        label: "Tidak berubah. Sungai Pagu tetap dibantu.",
        whyWrong:
          "Di tabel pimpinan, Pauh Duo tertulis 21 ruang. Bandingkan dengan angka Sungai Pagu.",
      },
      {
        id: "to-sangir-jujuan",
        label: "Pindah ke Sangir Jujuan. Sungai Pagu kehilangan bantuan.",
        whyWrong:
          "Sangir Jujuan tertulis 9 ruang, paling sedikit. Bantuan diberikan ke yang paling banyak rusaknya.",
      },
    ],
    rightWhyText:
      "Dengan angka asli 11, bantuan ke Sungai Pagu (19). Karena terketik 21, Pauh Duo yang terlihat paling banyak. Sekolah di Sungai Pagu kehilangan bantuan.",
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
    title: "Pengolah data di OPD",
    roleLine: "Menyusun tabel rekap dari catatan lapangan",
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
  "Di tahap mana salah ketik pada tabel rekap masih dapat dicocokkan langsung dengan catatan mentah dari lapangan?";

export const SCREEN_5_RIGHT_WHY =
  "Sebagai Produsen Data di OPD, kamu memegang catatan mentah dari lapangan sekaligus menyusun tabel rekap. Begitu tabel dikirim ke walidata atau pimpinan, catatan mentahnya tidak ikut terbawa.";

export const SCREEN_5_WRONG_WHY =
  "Salah ketik baru bisa dicocokkan bila tahap tersebut masih memiliki dua hal sekaligus: catatan mentah dari lapangan dan tabel rekap sebelum dikirim ke pihak berikutnya.";

export const SUMMARY_0_4 = {
  conceptTitle: "Statistik Sektoral",
  ruleText:
    "Satu salah ketik pada tabel rekap dapat menggeser prioritas keputusan pimpinan.",
  conceptNote:
    "Rekap yang kamu susun di OPD adalah statistik sektoral. Pimpinan daerah memakainya untuk menentukan prioritas kebijakan dan perencanaan pembangunan.",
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
  const wrongWhy = isHandover
    ? SCREEN_5_WRONG_WHY
    : (screen?.choices?.find((choice) => choice.id === state.selectedId)?.whyWrong ?? "");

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
    showWhy: true,
    whyText: wrongWhy,
  };
}
