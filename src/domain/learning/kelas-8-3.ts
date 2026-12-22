export const TOTAL_STEPS = 4;

export type MaturityRungId = "catat" | "bakukan" | "reviu" | "perbarui";

export interface MaturityRung {
  readonly stepNumber: 1 | 2 | 3 | 4;
  readonly id: MaturityRungId;
  readonly label: string;
}

export const MATURITY_RUNGS: readonly MaturityRung[] = [
  { stepNumber: 1, id: "catat", label: "Catat" },
  { stepNumber: 2, id: "bakukan", label: "Bakukan" },
  { stepNumber: 3, id: "reviu", label: "Reviu Berkala" },
  { stepNumber: 4, id: "perbarui", label: "Perbarui" },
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
    targetRungId: "perbarui",
    whyText:
      "Hasil evaluasi baru berdampak nyata saat dipakai untuk memperbarui SOP atau template kerja.",
  },
  {
    id: "diam",
    label: "Biarkan SOP lama dipakai terus tanpa evaluasi",
    targetRungId: null,
    whyText:
      "Memakai SOP lama tanpa pengecekan membuat kendala lapangan terus berulang sehingga kematangan berhenti di tahap Bakukan.",
  },
  {
    id: "reviu",
    label: "Reviu dan evaluasi berkala minimal setahun sekali",
    targetRungId: "reviu",
    whyText:
      "Pemeriksaan rutin minimal setahun sekali membantu OPD menemukan celah sebelum berubah menjadi kesalahan berulang.",
  },
];

export interface S1EvaluationResult {
  readonly ok: boolean;
  readonly nextPlacedIds: readonly S1HabitId[];
  readonly reachedRung: 2 | 3 | 4;
  readonly isComplete: boolean;
  readonly nextMissCount: number;
  readonly feedbackKind: "right" | "wrong";
  readonly feedbackLabel: "Tepat!" | "Belum tepat.";
  readonly showWhy: boolean;
  readonly whyText: string;
}

export function computeReachedRung(placedIds: readonly S1HabitId[]): 2 | 3 | 4 {
  const hasReviu = placedIds.includes("reviu");
  const hasPerbarui = placedIds.includes("perbarui");
  if (hasReviu && hasPerbarui) return 4;
  if (hasReviu) return 3;
  return 2;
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
      showWhy: nextMissCount >= 2,
      whyText: card.whyText,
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
    isComplete: reachedRung === 4,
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

// Correct answer intentionally placed at index 2 (not index 0).
export const S2_OPTIONS: readonly ChoiceOption[] = [
  {
    id: "s2-lock-format",
    label: "Format tabel pelaporan seharusnya dikunci selamanya tanpa boleh diubah",
    isCorrect: false,
    whyText:
      "Kebutuhan data dan formulir pelaporan ikut berkembang dari waktu ke waktu, jadi aturan justru perlu menyesuaikan secara terkelola.",
  },
  {
    id: "s2-staff-count",
    label: "Jumlah staf pengolah data kurang dari sepuluh orang",
    isCorrect: false,
    whyText:
      "Jumlah staf bukan penyebab utama mandeknya SOP lama; dokumen yang tidak pernah ditinjau tetap tertinggal meski timnya besar.",
  },
  {
    id: "s2-no-review",
    label: "Belum ada reviu berkala minimal setahun sekali dan pemutakhiran dari hasil evaluasi",
    isCorrect: true,
    whyText:
      "Tanpa reviu minimal setahun sekali dan pemutakhiran dari hasil evaluasi, SOP tidak lagi selaras dengan formulir yang berubah.",
  },
  {
    id: "s2-printed-book",
    label: "Dokumen SOP belum dicetak dalam bentuk buku fisik dan ditandatangani",
    isCorrect: false,
    whyText:
      "Bentuk cetak saja tidak membuat isi SOP tetap relevan ketika formulir dan kebutuhan pengguna berubah.",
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
    showWhy: nextAttemptCount >= 2,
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
    id: "ev-reviu",
    label: "Mengevaluasi kendala pelaporan minimal setahun sekali",
    targetRungId: "reviu",
    rightWhyText:
      "Evaluasi minimal setahun sekali adalah inti tahap Reviu Berkala agar celah pelaporan cepat terlihat.",
    wrongWhyText:
      "Bukti ini memeriksa kendala yang terjadi selama setahun, bukan sekadar menyimpan catatan awal atau langsung mengganti dokumen.",
  },
  {
    id: "ev-catat",
    label: "Menyimpan catatan kerja dan daftar cek tahun ini",
    targetRungId: "catat",
    rightWhyText:
      "Catatan kerja dan daftar cek menjadi bukti dasar bahwa kegiatan sudah terdokumentasi sejak awal.",
    wrongWhyText:
      "Bukti ini baru merekam apa yang dikerjakan tim sendiri, belum menetapkan aturan lintas unit atau menilai hasilnya.",
  },
  {
    id: "ev-perbarui",
    label: "Memperbaiki template dan aturan berdasarkan hasil reviu",
    targetRungId: "perbarui",
    rightWhyText:
      "Tindak lanjut nyata dari evaluasi adalah memperbaiki template dan aturan kerja agar mutu meningkat.",
    wrongWhyText:
      "Bukti ini adalah tindak lanjut setelah evaluasi selesai, bukan tahap pencatatan awal atau penetapan pertama kali.",
  },
  {
    id: "ev-bakukan",
    label: "Menetapkan SOP dan format tabel bersama lintas unit",
    targetRungId: "bakukan",
    rightWhyText:
      "Kesepakatan SOP dan format tabel lintas unit memastikan semua produsen data memakai prosedur baku yang sama.",
    wrongWhyText:
      "Bukti ini menyeragamkan aturan untuk dipakai bersama, bukan merekam pekerjaan harian atau mengevaluasi kendala tahunan.",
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
    showWhy: nextMissForItem >= 2,
    whyText: item.wrongWhyText,
  };
}

export const SUMMARY_CONTENT = {
  conceptTitle: "Kualitas Berkelanjutan dalam EPSS",
  ruleText:
    "Kematangan statistik sektoral naik bertahap: catat prosesnya, bakukan prosedurnya, reviu minimal setahun sekali, lalu perbarui dari hasil evaluasi.",
  conceptNote:
    "Dari tangga yang kamu lengkapi tadi, SOP yang sudah dibakukan baru terus meningkat kualitasnya ketika direviu minimal setahun sekali dan diperbarui dari hasilnya.",
} as const;
