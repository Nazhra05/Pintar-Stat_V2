export const TOTAL_STEPS = 4;

export type MaturityRungId = "rintisan" | "terkelola" | "terdefinisi" | "terpadu" | "optimum";

export interface MaturityRung {
  readonly stepNumber: 1 | 2 | 3 | 4 | 5;
  readonly id: MaturityRungId;
  readonly label: string;
  readonly meaning: string;
}

// The five levels of Peraturan BPS 3/2022, article 5; meanings after the BPS slides on EPSS (2023).
export const MATURITY_RUNGS: readonly MaturityRung[] = [
  { stepNumber: 1, id: "rintisan", label: "Rintisan", meaning: "Belum semua unit melakukan" },
  { stepNumber: 2, id: "terkelola", label: "Terkelola", meaning: "Semua unit, aturan sendiri-sendiri" },
  { stepNumber: 3, id: "terdefinisi", label: "Terdefinisi", meaning: "Satu aturan untuk semua unit" },
  { stepNumber: 4, id: "terpadu", label: "Terpadu dan Terukur", meaning: "Diukur lewat reviu" },
  { stepNumber: 5, id: "optimum", label: "Optimum", meaning: "Terus diperbaiki dari hasil reviu" },
];

export type S1HabitId = "perbarui" | "diam" | "reviu";

export interface S1HabitCard {
  readonly id: S1HabitId;
  readonly label: string;
  readonly targetRungId: MaturityRungId | null;
  readonly whyText: string;
}

// Interleaved order so the distractor sits between the two annual habits.
export const S1_HABIT_CARDS: readonly S1HabitCard[] = [
  {
    id: "perbarui",
    label: "Pemutakhiran SOP atau template dari hasil reviu",
    targetRungId: "optimum",
    whyText:
      "Hasil evaluasi baru berdampak nyata saat dipakai untuk memperbarui SOP atau template kerja.",
  },
  {
    id: "diam",
    label: "Biarkan SOP lama dipakai terus tanpa evaluasi",
    targetRungId: null,
    whyText:
      "Memakai SOP lama tanpa pengecekan membuat kendala lapangan terus berulang sehingga kematangan berhenti di tingkat 3.",
  },
  {
    id: "reviu",
    label: "Reviu dan evaluasi berkala minimal setahun sekali",
    targetRungId: "terpadu",
    whyText:
      "Pemeriksaan rutin minimal setahun sekali membantu OPD menemukan celah sebelum berubah menjadi kesalahan berulang.",
  },
];

export interface S1EvaluationResult {
  readonly ok: boolean;
  readonly nextPlacedIds: readonly S1HabitId[];
  readonly reachedRung: 3 | 4 | 5;
  readonly isComplete: boolean;
  readonly nextMissCount: number;
  readonly feedbackKind: "right" | "wrong";
  readonly feedbackLabel: "Tepat!" | "Belum tepat." | "Belum bisa.";
  readonly showWhy: boolean;
  readonly whyText: string;
}

export function computeReachedRung(placedIds: readonly S1HabitId[]): 3 | 4 | 5 {
  const hasReviu = placedIds.includes("reviu");
  const hasPerbarui = placedIds.includes("perbarui");
  if (hasReviu && hasPerbarui) return 5;
  if (hasReviu) return 4;
  return 3;
}

export function evaluateS1HabitTap(
  currentPlacedIds: readonly S1HabitId[],
  habitId: S1HabitId,
  missCount: number
): S1EvaluationResult {
  const card = S1_HABIT_CARDS.find((c) => c.id === habitId);
  if (!card) {
    return {
      ok: false,
      nextPlacedIds: currentPlacedIds,
      reachedRung: computeReachedRung(currentPlacedIds),
      isComplete: false,
      nextMissCount: missCount,
      feedbackKind: "wrong",
      feedbackLabel: "Belum tepat.",
      showWhy: false,
      whyText: "",
    };
  }

  if (card.targetRungId === null) {
    const nextMissCount = missCount + 1;
    return {
      ok: false,
      nextPlacedIds: currentPlacedIds,
      reachedRung: computeReachedRung(currentPlacedIds),
      isComplete: false,
      nextMissCount,
      feedbackKind: "wrong",
      feedbackLabel: "Belum tepat.",
      showWhy: true,
      whyText: card.whyText,
    };
  }

  // An update repairs what a review has found, so it cannot come first
  if (habitId === "perbarui" && !currentPlacedIds.includes("reviu")) {
    return {
      ok: false,
      nextPlacedIds: currentPlacedIds,
      reachedRung: computeReachedRung(currentPlacedIds),
      isComplete: false,
      nextMissCount: missCount,
      feedbackKind: "wrong",
      feedbackLabel: "Belum bisa.",
      showWhy: true,
      whyText: "Apa yang mau diperbarui? Hasil reviunya belum ada. Pasang dulu kebiasaan yang menemukannya.",
    };
  }

  const nextPlacedIds = currentPlacedIds.includes(habitId)
    ? currentPlacedIds
    : [...currentPlacedIds, habitId];
  const reachedRung = computeReachedRung(nextPlacedIds);

  return {
    ok: true,
    nextPlacedIds,
    reachedRung,
    isComplete: reachedRung === 5,
    nextMissCount: missCount,
    feedbackKind: "right",
    feedbackLabel: "Tepat!",
    showWhy: true,
    whyText: card.whyText,
  };
}

export interface ChoiceOption {
  readonly id: string;
  readonly label: string;
  readonly isCorrect: boolean;
  readonly whyText: string;
}

/** An SOP and the form it describes, year by year: the learner reads the cause from it. */
export const SOP_HISTORY = [
  { year: "2023", sop: "SOP versi 1 ditetapkan", form: "Formulir versi 1" },
  { year: "2024", sop: "SOP versi 1", form: "Formulir versi 2, kolom umur ditambah" },
  { year: "2025", sop: "SOP versi 1", form: "Formulir versi 3, kolom alamat dihapus" },
] as const;

export const S2_OPTIONS: readonly ChoiceOption[] = [
  {
    id: "s2-too-many-forms",
    label: "Formulirnya terlalu sering diganti",
    isCorrect: false,
    whyText: "Formulir boleh berubah mengikuti kebutuhan. Lihat apa yang tidak ikut berubah bersamanya.",
  },
  {
    id: "s2-staff-count",
    label: "Petugas datanya kurang banyak",
    isCorrect: false,
    whyText: "Riwayat ini tidak bercerita tentang petugas. Bandingkan baris SOP dan baris formulirnya.",
  },
  {
    id: "s2-no-review",
    label: "SOP-nya tidak pernah dibaca ulang",
    isCorrect: true,
    whyText:
      "Formulirnya sudah versi 3, SOP-nya masih menjelaskan versi 1. Reviu setahun sekali akan menemukan ini, dan pembaruan SOP membawanya ke tingkat berikutnya.",
  },
  {
    id: "s2-printed-book",
    label: "SOP-nya belum dicetak dan dibagikan",
    isCorrect: false,
    whyText: "SOP versi 1 yang dicetak tetap menjelaskan formulir yang sudah tidak dipakai.",
  },
];

// Correct answer intentionally placed at index 1 (not index 0).
export const S4_OPTIONS: readonly ChoiceOption[] = [
  {
    id: "s4-sdsn",
    label: "Standar Data Statistik Nasional (SDSN)",
    isCorrect: false,
    whyText:
      "SDSN adalah rujukan konsep, definisi, klasifikasi, satuan, dan ukuran data, bukan nama penilaian kematangan instansi.",
  },
  {
    id: "s4-epss",
    label: "Evaluasi Penyelenggaraan Statistik Sektoral (EPSS)",
    isCorrect: true,
    whyText:
      "EPSS adalah penilaian sistematis BPS melalui verifikasi dan validasi untuk mengukur kematangan statistik sektoral dengan output Indeks Pembangunan Statistik (IPS).",
  },
  {
    id: "s4-gsbpm",
    label: "Generic Statistical Business Process Model (GSBPM)",
    isCorrect: false,
    whyText:
      "GSBPM adalah kerangka tahapan proses bisnis statistik, bukan nama evaluasi resmi yang menghasilkan IPS.",
  },
  {
    id: "s4-pss",
    label: "Pembinaan Statistik Sektoral (PSS)",
    isCorrect: false,
    whyText:
      "PSS adalah rangkaian pembinaan untuk memberi pemahaman penyelenggaraan statistik kepada instansi, bukan proses penilaian yang menghasilkan IPS.",
  },
];

export interface ExplicitChoiceEvaluation {
  readonly ok: boolean;
  readonly nextAttemptCount: number;
  readonly feedbackKind: "right" | "wrong";
  readonly feedbackLabel: "Tepat!" | "Belum tepat.";
  readonly showWhy: boolean;
  readonly whyText: string;
}

export function evaluateExplicitChoice(
  options: readonly ChoiceOption[],
  selectedId: string,
  attemptCount: number
): ExplicitChoiceEvaluation {
  const chosen = options.find((opt) => opt.id === selectedId);
  if (!chosen) {
    return {
      ok: false,
      nextAttemptCount: attemptCount,
      feedbackKind: "wrong",
      feedbackLabel: "Belum tepat.",
      showWhy: false,
      whyText: "",
    };
  }

  if (chosen.isCorrect) {
    return {
      ok: true,
      nextAttemptCount: attemptCount,
      feedbackKind: "right",
      feedbackLabel: "Tepat!",
      showWhy: true,
      whyText: chosen.whyText,
    };
  }

  const nextAttemptCount = attemptCount + 1;
  return {
    ok: false,
    nextAttemptCount,
    feedbackKind: "wrong",
    feedbackLabel: "Belum tepat.",
    showWhy: true,
    whyText: chosen.whyText,
  };
}

export interface S3EvidenceItem {
  readonly id: string;
  readonly label: string;
  readonly targetRungId: MaturityRungId;
  readonly rightWhyText: string;
  readonly wrongWhyText: string;
}

// Interleaved order so learners match by meaning instead of top-to-bottom sequence.
export const S3_EVIDENCE_ITEMS: readonly S3EvidenceItem[] = [
  {
    id: "ev-terpadu",
    label: "Setiap tahun, hasil pencatatan semua bidang dinilai bersama",
    targetRungId: "terpadu",
    rightWhyText:
      "Penilaian rutin menunjukkan seberapa baik aturan bersama berjalan, sehingga hasilnya bisa diukur.",
    wrongWhyText:
      "Di sini hasil kerja semua bidang sudah dinilai rutin, tetapi belum disebut ada yang diubah sesudahnya.",
  },
  {
    id: "ev-rintisan",
    label: "Baru dua dari enam bidang yang mencatat datanya",
    targetRungId: "rintisan",
    rightWhyText:
      "Selama masih ada bidang yang belum mencatat, data OPD belum lengkap dan kegiatannya baru dirintis.",
    wrongWhyText: "Hitung dulu bidang yang sudah mencatat. Empat bidang lain belum melakukannya.",
  },
  {
    id: "ev-optimum",
    label: "Format tabel diganti karena penilaian tahun lalu menemukan kendala",
    targetRungId: "optimum",
    rightWhyText:
      "Hasil penilaian dipakai untuk memperbaiki cara kerja, sehingga mutunya terus naik.",
    wrongWhyText:
      "Perhatikan alasan formatnya diganti: ada temuan yang ditindaklanjuti, bukan sekadar dinilai.",
  },
  {
    id: "ev-terkelola",
    label: "Keenam bidang mencatat, masing-masing dengan format buatannya",
    targetRungId: "terkelola",
    rightWhyText:
      "Semua bidang sudah mencatat, tetapi formatnya berbeda sehingga tabelnya sulit digabung.",
    wrongWhyText:
      "Semua bidang sudah mencatat. Sekarang lihat formatnya: apakah sudah sama antarbidang?",
  },
  {
    id: "ev-terdefinisi",
    label: "Keenam bidang memakai SOP dan format tabel yang sama",
    targetRungId: "terdefinisi",
    rightWhyText:
      "SOP dan format yang sama membuat data semua bidang bisa langsung digabung dan dibandingkan.",
    wrongWhyText:
      "SOP dan formatnya sudah sama, tetapi belum disebut ada penilaian atas hasilnya.",
  },
];

export interface S3MatchResult {
  readonly ok: boolean;
  readonly nextMatches: Record<string, string>;
  readonly isComplete: boolean;
  readonly nextMissCounts: Record<string, number>;
  readonly feedbackKind: "right" | "wrong";
  readonly feedbackLabel: "Tepat!" | "Belum tepat.";
  readonly showWhy: boolean;
  readonly whyText: string;
}

export function evaluateS3Match(
  currentMatches: Readonly<Record<string, string>>,
  evidenceId: string,
  rungId: MaturityRungId,
  missCounts: Readonly<Record<string, number>>
): S3MatchResult {
  const item = S3_EVIDENCE_ITEMS.find((entry) => entry.id === evidenceId);
  const rungAlreadyFilled = Object.values(currentMatches).includes(rungId);

  if (!item || currentMatches[evidenceId] || rungAlreadyFilled) {
    return {
      ok: false,
      nextMatches: { ...currentMatches },
      isComplete: Object.keys(currentMatches).length === S3_EVIDENCE_ITEMS.length,
      nextMissCounts: { ...missCounts },
      feedbackKind: "wrong",
      feedbackLabel: "Belum tepat.",
      showWhy: false,
      whyText: "",
    };
  }

  if (item.targetRungId === rungId) {
    const nextMatches = { ...currentMatches, [evidenceId]: rungId };
    return {
      ok: true,
      nextMatches,
      isComplete: Object.keys(nextMatches).length === S3_EVIDENCE_ITEMS.length,
      nextMissCounts: { ...missCounts },
      feedbackKind: "right",
      feedbackLabel: "Tepat!",
      showWhy: true,
      whyText: item.rightWhyText,
    };
  }

  const nextMissForItem = (missCounts[evidenceId] ?? 0) + 1;
  const nextMissCounts = { ...missCounts, [evidenceId]: nextMissForItem };

  return {
    ok: false,
    nextMatches: { ...currentMatches },
    isComplete: false,
    nextMissCounts,
    feedbackKind: "wrong",
    feedbackLabel: "Belum tepat.",
    showWhy: true,
    whyText: item.wrongWhyText,
  };
}

export const SUMMARY_CONTENT = {
  conceptTitle: "Kualitas Berkelanjutan dalam EPSS",
  ruleText:
    "Satu aturan untuk semua unit baru tingkat 3 dari 5. Reviu berkala membawa ke tingkat 4, dan perbaikan dari hasil reviu ke tingkat 5.",
  conceptNote:
    "Tadi kamu menaikkan OPD dari tingkat 3 ke tingkat 5 dengan dua kebiasaan: reviu minimal setahun sekali, lalu memperbarui SOP dari hasilnya.",
} as const;
