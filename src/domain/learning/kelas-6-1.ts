/**
 * Domain model and interaction state machine for Langkah 6.1 ("Tabel tanpa keterangan").
 * Grounded in Modul 01 Satu Data Indonesia section 2.2.2 (Metadata Statistik,
 * Peraturan BPS Nomor 5 Tahun 2020).
 */

export const TOTAL_STEPS = 4;

export type HotspotId = "periode" | "kolomA" | "kolomB" | "satuanSumber";
export type MetadataChipId = HotspotId | "warnaHeader";

export interface TableRow {
  readonly wilayah: string;
  readonly a: number;
  readonly b: number;
  readonly total: number;
}

export interface MetadataHotspot {
  readonly id: HotspotId;
  readonly label: string;
  readonly missingQuestion: string;
  readonly whyText: string;
}

export interface MetadataChip {
  readonly id: MetadataChipId;
  readonly targetSlot: HotspotId | null;
  readonly label: string;
  readonly value: string;
  readonly whyText: string;
}

export interface ChoiceOption {
  readonly id: string;
  readonly label: string;
}

export interface ExplicitChoiceQuestion {
  readonly prompt: string;
  readonly subprompt: string;
  readonly options: readonly ChoiceOption[];
  readonly correctOptionId: string;
  /** What happens if the chosen option is taken at its word; never names the right one. */
  readonly wrongByOption: Readonly<Record<string, string>>;
  readonly rightWhyText: string;
}

export interface PuprRoadRow {
  readonly ruas: string;
  readonly panjang: string;
  readonly kondisi: string;
}

export interface StepFeedback {
  readonly kind: "right" | "wrong";
  readonly label: string;
  readonly showWhy: boolean;
  readonly whyText: string;
}

export interface HotspotInspectResult {
  readonly inspectedIds: HotspotId[];
  readonly allInspected: boolean;
  readonly feedback: StepFeedback;
}

export interface ChipAttachResult {
  readonly attachedIds: HotspotId[];
  readonly distractorMissCount: number;
  readonly isValid: boolean;
  readonly complete: boolean;
  readonly feedback: StepFeedback;
}

export interface ExplicitCommitState {
  readonly selectedId: string | null;
  readonly status: "idle" | "wrong" | "right";
  readonly locked: boolean;
}

export interface ExplicitCommitResult {
  readonly state: ExplicitCommitState;
  readonly isCorrect: boolean;
  readonly feedback: StepFeedback;
}

export const BARE_TABLE_TITLE = "rekap_2026_final.xlsx";

export const BARE_TABLE_ROWS: readonly TableRow[] = [
  { wilayah: "Sangir", a: 42, b: 18, total: 60 },
  { wilayah: "Sungai Pagu", a: 27, b: 11, total: 38 },
  { wilayah: "Pauh Duo", a: 19, b: 9, total: 28 },
  { wilayah: "Koto Parik Gadang Diateh", a: 34, b: 14, total: 48 },
];

export const S1_HOTSPOTS: readonly MetadataHotspot[] = [
  {
    id: "periode",
    label: "Judul / Periode",
    missingQuestion: "Kapan data ini dikumpulkan?",
    whyText:
      "Nama berkas seperti rekap_2026_final.xlsx belum tentu menyatakan periode data; bisa saja isinya data akhir 2025 yang baru disimpan pada 2026.",
  },
  {
    id: "kolomA",
    label: "Arti Kolom A",
    missingQuestion: "Apa yang dihitung pada kolom A?",
    whyText:
      "Tanpa definisi variabel, pegawai baru tidak tahu apakah kolom A berarti fasilitas aktif, jumlah usulan, atau laporan yang sudah selesai.",
  },
  {
    id: "kolomB",
    label: "Arti Kolom B",
    missingQuestion: "Apa yang dihitung pada kolom B?",
    whyText:
      "Kolom B ikut masuk ke Total. Tanpa artinya, pembaca tidak tahu apa sebenarnya yang dijumlahkan.",
  },
  {
    id: "satuanSumber",
    label: "Satuan / Sumber",
    missingQuestion: "Apa satuan angka dan dari mana asalnya?",
    whyText:
      "Tanpa satuan dan sumber data, angka 60 bisa keliru dibaca sebagai jumlah orang, unit, atau paket dari pendataan yang berbeda.",
  },
];

export const S2_QUESTION: ExplicitChoiceQuestion = {
  prompt:
    "Jika staf baru hanya membaca tabel tanpa keterangan di atas lalu melaporkannya ke pimpinan, risiko apa yang langsung muncul?",
  subprompt: "Nilailah hanya dari informasi yang terlihat pada berkas rekap_2026_final.xlsx.",
  options: [
    {
      id: "rumus",
      label: "Angka di kolom Total bisa keliru karena belum dihitung ulang.",
    },
    {
      id: "format",
      label: "Berkas berformat .xlsx bisa gagal dibuka di komputer pimpinan.",
    },
    {
      id: "salah_tafsir",
      label: "Arti, periode, atau satuan angkanya bisa ditebak keliru.",
    },
    {
      id: "hukum",
      label: "Data keempat kecamatan menjadi tidak sah dan harus didata ulang.",
    },
  ],
  correctOptionId: "salah_tafsir",
  wrongByOption: {
    rumus: "Kamu menghitung ulang dan jumlahnya cocok. Pimpinan tetap bertanya A itu apa, dan kamu tidak bisa menjawab.",
    format: "Berkasnya terbuka lancar di komputer pimpinan. Ia tetap tidak tahu angka 60 itu jumlah apa.",
    hukum: "Pendataan ulang memakan waktu, padahal tabel baru akan sama membingungkannya.",
  },
  rightWhyText:
    "Pegawai pengganti hanya bisa menebak arti angka jika keterangan tidak disertakan, sehingga laporan ke pimpinan rawan keliru ditafsirkan.",
};

export const S3_CHIPS: readonly MetadataChip[] = [
  {
    id: "periode",
    targetSlot: "periode",
    label: "Referensi Waktu",
    value: "Triwulan IV 2025",
    whyText:
      "Referensi waktu memastikan pembaca tahu kapan kondisi di dalam tabel benar-benar terjadi.",
  },
  {
    id: "warnaHeader",
    targetSlot: null,
    label: "Warna header tabel",
    value: "Biru tua",
    whyText:
      "Gaya tampilan seperti warna header tidak menjelaskan arti angka, asal data, maupun waktu pendataannya.",
  },
  {
    id: "kolomA",
    targetSlot: "kolomA",
    label: "Definisi Kolom A",
    value: "Fasilitas aktif",
    whyText:
      "Definisi variabel mencegah pegawai baru menebak arti singkatan seperti huruf A.",
  },
  {
    id: "kolomB",
    targetSlot: "kolomB",
    label: "Definisi Kolom B",
    value: "Fasilitas tidak aktif",
    whyText:
      "Dengan arti kolom B, pembaca tahu bahwa Total adalah semua fasilitas, aktif dan tidak aktif.",
  },
  {
    id: "satuanSumber",
    targetSlot: "satuanSumber",
    label: "Sumber Register",
    value: "Pendataan OPD, satuan unit",
    whyText:
      "Sumber register dan satuan menjelaskan ukuran angka sekaligus asal pengumpulannya.",
  },
];

export const S3_VALID_CHIP_COUNT = 4;

export const S4_ROAD_ROWS: readonly PuprRoadRow[] = [
  { ruas: "Padang Aro ke Lubuk Gadang", panjang: "12,4", kondisi: "Baik" },
  { ruas: "Sungai Pagu ke Pauh Duo", panjang: "8,7", kondisi: "Sedang" },
  { ruas: "Sangir ke Bidar Alam", panjang: "15,2", kondisi: "Rusak ringan" },
];

export const S4_QUESTION: ExplicitChoiceQuestion = {
  prompt:
    "Dinas PUPR menerima tabel panjang jalan tanpa satuan dan tahun survei. Keterangan terstruktur apa yang wajib dilengkapi agar data tidak salah ditafsirkan?",
  subprompt: "Pilih istilah baku untuk dokumentasi penjelas yang menyertai sebuah data.",
  options: [
    { id: "kode", label: "Kode Referensi Wilayah" },
    { id: "metadata", label: "Metadata Statistik" },
    { id: "standar", label: "Standar Data Statistik" },
    { id: "daftar", label: "Daftar Data Daerah" },
  ],
  correctOptionId: "metadata",
  wrongByOption: {
    kode: "Ruasnya mendapat kode yang seragam, tetapi angka 12,4 masih tanpa satuan dan tahun.",
    standar: "Arti panjang jalan jadi seragam, tetapi tahun survei tabel ini tetap tidak tertulis.",
    daftar: "Tabel ini tercatat sebagai data yang akan dikumpulkan. Isinya masih tidak bisa dibaca.",
  },
  rightWhyText:
    "Metadata Statistik adalah dokumentasi terstruktur tentang data, termasuk satuan, waktu, dan definisinya, supaya siapa pun memakainya dengan tepat.",
};

export const SUMMARY_CONTENT = {
  conceptTitle: "Metadata Statistik",
  ruleText:
    "Metadata menjelaskan asal, waktu, definisi, dan batas data agar pegawai baru atau pengguna tidak salah menafsirkan angka.",
  conceptNote:
    "Tadi kamu membuka empat tanda tanya pada tabel tanpa keterangan, lalu memasang informasi kunci agar angkanya bisa dibaca dengan aman.",
} as const;

export function computeBareTableTotals(rows: readonly TableRow[]): {
  totalA: number;
  totalB: number;
  totalAll: number;
} {
  return rows.reduce(
    (acc, row) => ({
      totalA: acc.totalA + row.a,
      totalB: acc.totalB + row.b,
      totalAll: acc.totalAll + row.total,
    }),
    { totalA: 0, totalB: 0, totalAll: 0 }
  );
}

export function inspectHotspot(
  inspectedIds: readonly HotspotId[],
  targetId: HotspotId
): HotspotInspectResult {
  const hotspot = S1_HOTSPOTS.find((item) => item.id === targetId);
  if (!hotspot) {
    throw new Error(`Unknown hotspot: ${targetId}`);
  }
  const nextIds = inspectedIds.includes(targetId)
    ? [...inspectedIds]
    : [...inspectedIds, targetId];
  const allInspected = nextIds.length === S1_HOTSPOTS.length;

  return {
    inspectedIds: nextIds,
    allInspected,
    feedback: {
      kind: "right",
      label: "Tepat!",
      showWhy: true,
      whyText: hotspot.whyText,
    },
  };
}

export function attachMetadataChip(
  attachedIds: readonly HotspotId[],
  distractorMissCount: number,
  chipId: MetadataChipId
): ChipAttachResult {
  const chip = S3_CHIPS.find((item) => item.id === chipId);
  if (!chip) {
    throw new Error(`Unknown metadata chip: ${chipId}`);
  }

  if (chip.targetSlot === null) {
    const nextMissCount = distractorMissCount + 1;
    return {
      attachedIds: [...attachedIds],
      distractorMissCount: nextMissCount,
      isValid: false,
      complete: attachedIds.length === S3_VALID_CHIP_COUNT,
      feedback: {
        kind: "wrong",
        label: "Belum tepat. Warna header tidak memberi tahu arti angkanya. Tabelnya masih sama membingungkannya.",
        showWhy: false,
        whyText: "",
      },
    };
  }

  const nextAttached = attachedIds.includes(chip.targetSlot)
    ? [...attachedIds]
    : [...attachedIds, chip.targetSlot];

  return {
    attachedIds: nextAttached,
    distractorMissCount,
    isValid: true,
    complete: nextAttached.length === S3_VALID_CHIP_COUNT,
    feedback: {
      kind: "right",
      label: "Tepat!",
      showWhy: true,
      whyText: chip.whyText,
    },
  };
}

export function createInitialCommitState(): ExplicitCommitState {
  return {
    selectedId: null,
    status: "idle",
    locked: false,
  };
}

export function selectExplicitOption(
  state: ExplicitCommitState,
  optionId: string
): ExplicitCommitState {
  if (state.locked) return state;
  return {
    ...state,
    selectedId: optionId,
  };
}

export function checkExplicitOption(
  state: ExplicitCommitState,
  question: ExplicitChoiceQuestion
): ExplicitCommitResult {
  const isCorrect = state.selectedId === question.correctOptionId;
  if (isCorrect) {
    const nextState: ExplicitCommitState = {
      ...state,
      status: "right",
      locked: true,
    };
    return {
      state: nextState,
      isCorrect: true,
      feedback: {
        kind: "right",
        label: "Tepat!",
        showWhy: true,
        whyText: question.rightWhyText,
      },
    };
  }

  return {
    state: { ...state, status: "wrong", locked: true },
    isCorrect: false,
    feedback: {
      kind: "wrong",
      label: `Belum tepat. ${question.wrongByOption[state.selectedId ?? ""]}`,
      showWhy: false,
      whyText: "",
    },
  };
}

export function retryExplicitOption(state: ExplicitCommitState): ExplicitCommitState {
  return {
    ...state,
    selectedId: null,
    status: "idle",
    locked: false,
  };
}
