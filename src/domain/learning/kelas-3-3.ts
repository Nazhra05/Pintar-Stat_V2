import { seededRandom, shuffled } from "./practice-queue";

/**
 * Domain model and evaluation logic for Kelas 3 Langkah 3.3:
 * "Judul, satuan, tahun, sumber" (Interpretabilitas Data).
 *
 * Pure TypeScript with zero UI/framework imports.
 */

export const TOTAL_SCREENS = 5;

export type DiscoveryChoiceId = "incomplete" | "clear";
export type StampSlotId = "judul" | "satuan" | "tahun" | "sumber";
export type MissingLabelChoiceId = "sumber" | "satuan" | "tahun" | "judul" | "wilayah";

export interface TableRowDatum {
  readonly region: string;
  readonly value: number;
}

export interface DiscoveryChoice {
  readonly id: DiscoveryChoiceId;
  readonly label: string;
}

export interface DiscoveryEvaluation {
  readonly kind: "info";
  readonly label: string;
  readonly showWhy: true;
  readonly whyText: string;
}

export interface StampSlotDef {
  readonly id: StampSlotId;
  readonly placeholder: string;
  readonly areaLabel: string;
}

export interface StampChipDef {
  readonly id: StampSlotId;
  readonly label: string;
}

export type StampPlacementMap = Readonly<Partial<Record<StampSlotId, StampSlotId>>>;

export interface StampPlacementEvaluation {
  readonly matched: boolean;
  readonly feedbackLabel: "Tepat!" | "Belum tepat.";
  readonly showWhy: boolean;
  readonly whyText?: string;
}

export interface MissingLabelChoice {
  readonly id: MissingLabelChoiceId;
  readonly label: string;
}

export interface MissingLabelCaseConfig {
  readonly id: "missing-source" | "missing-unit" | "wrong-title";
  readonly prompt: string;
  readonly tableTitle: string;
  readonly valueColumnLabel: string;
  readonly rows: readonly TableRowDatum[];
  readonly footerText: string | null;
  readonly choices: readonly MissingLabelChoice[];
  readonly correctId: MissingLabelChoiceId;
  readonly whyOnRight: string;
  readonly whyOnMiss: string;
  readonly wrongWhyByOption?: Partial<Record<MissingLabelChoiceId, string>>;
}

export interface MissingLabelEvaluation {
  readonly isCorrect: boolean;
  readonly locked: true;
  readonly attempts: number;
  readonly feedbackLabel: "Tepat!" | "Belum tepat.";
  readonly showWhy: boolean;
  readonly whyText?: string;
}

/* --------------------------------------------------------------------------
   Screen 1: Open Discovery (Bare Table Without Metadata)
   -------------------------------------------------------------------------- */
export const DISCOVERY_PROMPT =
  "Jika tabel polos ini dikirim ke staf baru tanpa penjelasan lain, bisakah mereka langsung tahu angka 42 itu tentang apa dan tahun berapa?";

export const DISCOVERY_ROWS: readonly TableRowDatum[] = [
  { region: "Sangir", value: 42 },
  { region: "Sungai Pagu", value: 38 },
  { region: "Pauh Duo", value: 29 },
];

export const DISCOVERY_CHOICES: readonly DiscoveryChoice[] = [
  { id: "incomplete", label: "Tidak bisa, keterangannya belum lengkap" },
  { id: "clear", label: "Bisa, angkanya sudah cukup jelas" },
];

export function evaluateDiscoveryChoice(choiceId: DiscoveryChoiceId): DiscoveryEvaluation {
  if (choiceId === "incomplete") {
    return {
      kind: "info",
      label:
        "Pembaca selalu mencari empat keterangan dasar: Judul, Satuan, Tahun, dan Sumber.",
      showWhy: true,
      whyText:
        "Tanpa Judul, Satuan, Tahun, dan Sumber, staf baru harus menanyakan ulang maksud angka 42 sebelum tabel bisa dipakai di rapat atau laporan.",
    };
  }
  return {
    kind: "info",
    label:
      "Sebenarnya pembaca masih perlu empat keterangan dasar: Judul, Satuan, Tahun, dan Sumber.",
    showWhy: true,
    whyText:
      "Angka 42 saja belum menjelaskan objek, ukuran, periode, maupun instansi pembuatnya, sehingga staf baru tetap berisiko salah menafsirkan isi tabel.",
  };
}

/* --------------------------------------------------------------------------
   Screen 2: Live Caption Stamp-Builder (direct_instant)
   -------------------------------------------------------------------------- */
export const STAMP_BUILDER_PROMPT =
  "Setiap tempat kosong di tabel ini punya pertanyaan. Tempelkan keterangan yang menjawabnya.";

export const STAMP_BUILDER_SUBPROMPT =
  "Seret stempel ke slot kosong, atau ketuk stempel lalu ketuk slot tujuan.";

export const STAMP_ROWS: readonly TableRowDatum[] = DISCOVERY_ROWS;

export const STAMP_SLOTS: readonly StampSlotDef[] = [
  { id: "judul", placeholder: "Tentang apa?", areaLabel: "Tempat untuk pertanyaan: Tentang apa?" },
  { id: "satuan", placeholder: "Dihitung dalam apa?", areaLabel: "Tempat untuk pertanyaan: Dihitung dalam apa?" },
  { id: "tahun", placeholder: "Kapan?", areaLabel: "Tempat untuk pertanyaan: Kapan?" },
  { id: "sumber", placeholder: "Dari siapa?", areaLabel: "Tempat untuk pertanyaan: Dari siapa?" },
];

export const STAMP_CHIPS: readonly StampChipDef[] = [
  { id: "judul", label: "Jumlah Sekolah Dasar" },
  { id: "satuan", label: "(unit)" },
  { id: "tahun", label: "2025" },
  { id: "sumber", label: "Dinas Pendidikan Solok Selatan" },
];

// Intentionally shuffled relative to STAMP_SLOTS so chip order never spoils placement.
export const STAMP_DISPLAY_ORDER: readonly StampSlotId[] = [
  "tahun",
  "sumber",
  "judul",
  "satuan",
];

const STAMP_RIGHT_WHY: Readonly<Record<StampSlotId, string>> = {
  judul:
    "Judul langsung memberi tahu pembaca bahwa tabel ini memuat jumlah Sekolah Dasar.",
  satuan:
    "Satuan (unit) memperjelas bahwa angka 42 berarti 42 lembaga atau bangunan, bukan persen atau ribu.",
  tahun:
    "Tahun 2025 mencegah pembaca mencampur data ini dengan laporan periode lain.",
  sumber:
    "Nama instansi menunjukkan penyusun data sehingga pembaca tahu ke mana harus mengonfirmasi.",
};

// Non-spoiling guidance shown immediately on any mismatch.
const STAMP_MISS_WHY: Readonly<Record<StampSlotId, string>> = {
  judul:
    "Frasa ini merangkum isi pokok seluruh baris tabel, bukan bentuk ukuran atau penanda waktu.",
  satuan:
    "Keterangan dalam tanda kurung ini memperjelas ukuran angka di setiap baris kecamatan.",
  tahun:
    "Angka empat digit ini menandai periode kapan data tersebut berlaku atau dicatat.",
  sumber:
    "Nama instansi ini adalah penanggung jawab penyusunan data yang diletakkan terpisah di bagian bawah tabel.",
};

export function getStampMissFeedback(
  chipId: StampSlotId,
  missCount: number
): StampPlacementEvaluation {
  if (missCount >= 1) {
    return {
      matched: false,
      feedbackLabel: "Belum tepat.",
      showWhy: true,
      whyText: STAMP_MISS_WHY[chipId],
    };
  }
  return {
    matched: false,
    feedbackLabel: "Belum tepat.",
    showWhy: false,
  };
}

export function evaluateStampPlacement(
  slotId: StampSlotId,
  chipId: StampSlotId,
  missCountOnChip = 1
): StampPlacementEvaluation {
  if (slotId === chipId) {
    return {
      matched: true,
      feedbackLabel: "Tepat!",
      showWhy: true,
      whyText: STAMP_RIGHT_WHY[slotId],
    };
  }
  return getStampMissFeedback(chipId, missCountOnChip);
}

export function isStampBuilderComplete(placed: StampPlacementMap): boolean {
  return STAMP_SLOTS.every((slot) => placed[slot.id] === slot.id);
}

/* --------------------------------------------------------------------------
   Screen 3: Spot Missing Source (explicit_commit)
   -------------------------------------------------------------------------- */
export const MISSING_SOURCE_CASE: MissingLabelCaseConfig = {
  id: "missing-source",
  prompt:
    "Periksa tabel panjang jalan berikut sebelum dikirim ke rapat pimpinan. Keterangan dasar apa yang masih hilang?",
  tableTitle: "Panjang Jalan Kabupaten (km), 2025",
  valueColumnLabel: "Panjang (km)",
  rows: [
    { region: "Sangir", value: 118.4 },
    { region: "Sungai Pagu", value: 96.7 },
    { region: "Pauh Duo", value: 52.6 },
  ],
  footerText: null,
  choices: [
    { id: "sumber", label: "Sumber data" },
    { id: "satuan", label: "Satuan" },
    { id: "tahun", label: "Tahun" },
  ],
  correctId: "sumber",
  whyOnRight:
    "Judul (panjang jalan), satuan (km), dan tahun (2025) sudah tertera. Yang hilang adalah nama instansi penyusun atau sumber data.",
  whyOnMiss:
    "Periksa bagian atas dan bawah tabel: topik jalan, ukuran kilometer, dan tahun sudah ada, tetapi bagian kaki tabel masih kosong.",
  wrongWhyByOption: {
    satuan:
      "Satuan sudah tertulis jelas berupa (km) di judul dan kepala kolom. Periksa bagian bawah tabel yang masih belum terisi.",
    tahun:
      "Tahun sudah tertulis jelas (2025) di bagian kepala tabel. Periksa bagian lain yang belum mencantumkan keterangan.",
  },
};

/* --------------------------------------------------------------------------
   Screen 4: Transfer on Health Sector - Missing Unit (explicit_commit)
   -------------------------------------------------------------------------- */
export const MISSING_UNIT_CASE: MissingLabelCaseConfig = {
  id: "missing-unit",
  prompt:
    "Satu kasus lagi dari sektor kesehatan. Sebelum tabel ini dipakai sebagai bahan paparan, keterangan dasar apa yang belum tercantum?",
  tableTitle: "Kunjungan Puskesmas, 2025",
  valueColumnLabel: "Kunjungan",
  rows: [
    { region: "Sangir", value: 1.4 },
    { region: "Sungai Pagu", value: 2.1 },
    { region: "Pauh Duo", value: 0.9 },
  ],
  footerText: "Sumber: Dinas Kesehatan Solok Selatan",
  choices: [
    { id: "satuan", label: "Satuan" },
    { id: "judul", label: "Judul" },
    { id: "sumber", label: "Sumber data" },
  ],
  correctId: "satuan",
  whyOnRight:
    "Judul (Kunjungan Puskesmas), tahun (2025), dan sumber (Dinas Kesehatan Solok Selatan) sudah lengkap. Tanpa satuan, pembaca bisa salah paham apakah angka 1,4 berarti ribu orang atau kali kunjungan.",
  whyOnMiss:
    "Topik kunjungan, tahun 2025, dan instansi pembuat sudah tertulis. Yang belum ada adalah penjelas ukuran untuk angka desimal 1,4 dan 2,1.",
  wrongWhyByOption: {
    judul:
      "Judul sudah tercantum di bagian atas tabel (Kunjungan Puskesmas). Periksa lagi apa yang hilang di dekat angka 1,4 dan 2,1.",
    sumber:
      "Nama instansi pembuat sudah tertulis lengkap di bagian bawah tabel (Dinas Kesehatan Solok Selatan). Periksa keterangan di kolom angkanya.",
  },
};

/* --------------------------------------------------------------------------
   Screen 5: Every label is there, but the title belongs to another table.
   After a real table of the DDA of 2026; the figures are invented.
   -------------------------------------------------------------------------- */
export const WRONG_TITLE_CASE: MissingLabelCaseConfig = {
  id: "wrong-title",
  prompt: "Keempat keterangan sudah tertulis, tetapi tabel ini belum boleh dikirim. Mengapa?",
  tableTitle: "Jumlah Koperasi menurut Kecamatan (unit), 2025",
  valueColumnLabel: "Pajak diterima (Rp)",
  rows: [
    { region: "Sangir", value: 341000000 },
    { region: "Sungai Pagu", value: 90500000 },
    { region: "Pauh Duo", value: 157300000 },
  ],
  footerText: "Sumber: Badan Pengelolaan Keuangan Daerah",
  choices: [
    { id: "tahun", label: "Tahunnya sudah lewat" },
    { id: "judul", label: "Judulnya milik tabel lain" },
    { id: "wilayah", label: "Kecamatannya belum lengkap ditulis di judul" },
  ],
  correctId: "judul",
  whyOnRight:
    "Judul dan satuannya bicara soal koperasi, isinya pajak. Ini mudah terjadi saat templat lama disalin, jadi cocokkan judul dengan kepala kolom sebelum mengirim.",
  whyOnMiss: "Baca kepala kolom angkanya, lalu bandingkan dengan tulisan paling atas.",
  wrongWhyByOption: {
    tahun: "Data tahun 2025 memang yang diminta untuk terbitan 2026. Coba baca kepala kolom angkanya.",
    wilayah: "Nama kecamatan cukup ada di barisnya. Coba baca kepala kolom angkanya.",
  },
};

export function getDiscoveryChoices(seedOffset = 0): readonly DiscoveryChoice[] {
  return shuffled(DISCOVERY_CHOICES, seededRandom(3301 + seedOffset));
}

export function getMissingLabelChoices(
  config: MissingLabelCaseConfig,
  seedOffset = 0
): readonly MissingLabelChoice[] {
  const baseSeed = { "missing-source": 3307, "missing-unit": 3319, "wrong-title": 3323 }[config.id];
  return shuffled(config.choices, seededRandom(baseSeed + seedOffset));
}

export function evaluateMissingLabelAttempt(
  config: MissingLabelCaseConfig,
  selectedId: MissingLabelChoiceId,
  previousAttempts: number
): MissingLabelEvaluation {
  const attempts = previousAttempts + 1;
  if (selectedId === config.correctId) {
    return {
      isCorrect: true,
      locked: true,
      attempts,
      feedbackLabel: "Tepat!",
      showWhy: true,
      whyText: config.whyOnRight,
    };
  }
  const diagnosticWhy = config.wrongWhyByOption?.[selectedId] ?? config.whyOnMiss;
  return {
    isCorrect: false,
    locked: true,
    attempts,
    feedbackLabel: "Belum tepat.",
    showWhy: true,
    whyText: diagnosticWhy,
  };
}

/* --------------------------------------------------------------------------
   Compact Editorial Summary Card
   -------------------------------------------------------------------------- */
export const SUMMARY_CONTENT = {
  conceptTitle: "Interpretabilitas Data",
  ruleText:
    "Di tabelnya sendiri, tulis minimal empat keterangan yang cocok dengan isinya: Judul, Satuan, Tahun, dan Sumber.",
  conceptNote:
    "Keempatnya menjaga interpretabilitas data, yaitu kemudahan orang lain memahami angka dengan benar. Lapisan berikutnya adalah metadata, keterangan tambahan yang menyertai data.",
} as const;
