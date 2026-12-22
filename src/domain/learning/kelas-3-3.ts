/**
 * Domain model and evaluation logic for Kelas 3 Langkah 3.3:
 * "Judul, satuan, tahun, sumber" (Interpretabilitas Data).
 *
 * Pure TypeScript with zero UI/framework imports.
 */

export const TOTAL_SCREENS = 5;

export type DiscoveryChoiceId = "incomplete" | "clear";
export type StampSlotId = "judul" | "satuan" | "tahun" | "sumber";
export type MissingLabelChoiceId = "sumber" | "satuan" | "tahun" | "judul";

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
  readonly prompt: string;
  readonly tableTitle: string;
  readonly valueColumnLabel: string;
  readonly rows: readonly TableRowDatum[];
  readonly footerText: string | null;
  readonly choices: readonly MissingLabelChoice[];
  readonly correctId: MissingLabelChoiceId;
  readonly whyOnRight: string;
  readonly whyOnMiss: string;
  readonly primaryCtaWhenSolved: string;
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
  "Lengkapi kerangka tabel ini dengan menempelkan empat keterangan pada tempatnya.";

export const STAMP_BUILDER_SUBPROMPT =
  "Seret stempel ke slot kosong, atau ketuk stempel lalu ketuk slot tujuan.";

export const STAMP_ROWS: readonly TableRowDatum[] = DISCOVERY_ROWS;

export const STAMP_SLOTS: readonly StampSlotDef[] = [
  { id: "judul", placeholder: "Judul", areaLabel: "Slot Judul tabel" },
  { id: "satuan", placeholder: "Satuan", areaLabel: "Slot Satuan angka" },
  { id: "tahun", placeholder: "Tahun", areaLabel: "Slot Tahun data" },
  { id: "sumber", placeholder: "Sumber", areaLabel: "Slot Sumber instansi" },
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

// Non-spoiling guidance unlocked only after the 2nd miss on the same stamp chip.
const STAMP_MISS_WHY: Readonly<Record<StampSlotId, string>> = {
  judul:
    "Frasa ini merangkum isi pokok seluruh baris tabel, bukan bentuk ukuran atau penanda waktu.",
  satuan:
    "Keterangan dalam tanda kurung ini memperjelas ukuran angka di setiap baris kecamatan.",
  tahun:
    "Angka empat digit ini menandai periode kapan data tersebut berlaku atau dicatat.",
  sumber:
    "Nama instansi diletakkan di bagian bawah sebagai penanggung jawab data, bukan sebagai topik utama tabel.",
};

export function getStampMissFeedback(
  chipId: StampSlotId,
  missCount: number
): StampPlacementEvaluation {
  if (missCount >= 2) {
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
  prompt:
    "Pembaca ingin memastikan asal data jalan ini, tetapi tidak tahu instansi mana yang membuatnya. Keterangan apa yang masih kurang?",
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
    "Periksa lagi bagian atas tabel: topik jalan, ukuran kilometer, dan periode waktu sudah lengkap tertulis. Tanpa keterangan asal pembuat ini, pembaca tidak tahu instansi mana yang harus dihubungi saat memverifikasi angka.",
  primaryCtaWhenSolved: "Lanjut",
};

/* --------------------------------------------------------------------------
   Screen 4: Transfer on Health Sector — Missing Unit (explicit_commit)
   -------------------------------------------------------------------------- */
export const MISSING_UNIT_CASE: MissingLabelCaseConfig = {
  prompt:
    "Satu kasus lagi dari kesehatan. Pembaca bingung apakah angka 1,4 berarti ribu orang atau kali kunjungan. Keterangan apa yang wajib ditambahkan?",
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
    "Judul (Kunjungan Puskesmas), tahun (2025), dan sumber (Dinas Kesehatan Solok Selatan) sudah lengkap. Tanpa satuan, pembaca bisa salah paham besarannya sampai seribu kali lipat.",
  whyOnMiss:
    "Lihat bagian atas dan bawah tabel: topik kunjungan, tahun, dan instansi pembuat sudah tertulis jelas. Tanpa penjelasan ukuran angka, pembaca dapat salah menafsirkan skala kunjungan secara jauh.",
  primaryCtaWhenSolved: "Lihat ringkasan",
};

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
  return {
    isCorrect: false,
    locked: true,
    attempts,
    feedbackLabel: "Belum tepat.",
    showWhy: attempts >= 2,
    whyText: attempts >= 2 ? config.whyOnMiss : undefined,
  };
}

/* --------------------------------------------------------------------------
   Screen 5: Compact Editorial Summary Card
   -------------------------------------------------------------------------- */
export const SUMMARY_CONTENT = {
  conceptTitle: "Interpretabilitas Data",
  ruleText:
    "Setiap tabel selalu butuh empat keterangan dasar: Judul, Satuan, Tahun, dan Sumber.",
  conceptNote:
    "Keempat keterangan yang tadi kamu lengkapi dan periksa menjaga interpretabilitas data, yaitu kemudahan orang lain memahami angka dengan benar tanpa perlu menebak.",
} as const;
