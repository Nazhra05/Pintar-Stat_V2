import type { DatakuState } from "./dataku-store";

export const KELAS_7_4_TOTAL_STEPS = 4;

export type ParserFileId =
  | "rekap_scan_ttd.pdf"
  | "foto_tabel_wa.jpg"
  | "rekap_data.csv";

export interface ParserFileItem {
  readonly id: ParserFileId;
  readonly label: string;
  readonly formatLabel: string;
  readonly sizeLabel: string;
  readonly machineReadable: boolean;
}

export interface KecamatanRow {
  readonly name: string;
  readonly value: number;
}

export interface ParserResult {
  readonly fileId: ParserFileId;
  readonly machineReadable: boolean;
  readonly rowCount: number;
  readonly total: number | null;
  readonly headline: string;
  readonly detail: string;
}

export const SOLSEL_KECAMATAN_ROWS: readonly KecamatanRow[] = [
  { name: "Sangir", value: 142 },
  { name: "Sangir Jujuan", value: 58 },
  { name: "Sangir Batang Hari", value: 74 },
  { name: "Sangir Balai Janggo", value: 63 },
  { name: "Sungai Pagu", value: 118 },
  { name: "Pauh Duo", value: 69 },
  { name: "Koto Parik Gadang Diateh", value: 96 },
];

export const PARSER_FILES: readonly ParserFileItem[] = [
  {
    id: "rekap_scan_ttd.pdf",
    label: "rekap_scan_ttd.pdf",
    formatLabel: "Dokumen pindai",
    sizeLabel: "2,4 MB",
    machineReadable: false,
  },
  {
    id: "foto_tabel_wa.jpg",
    label: "foto_tabel_wa.jpg",
    formatLabel: "Gambar kamera",
    sizeLabel: "1,8 MB",
    machineReadable: false,
  },
  {
    id: "rekap_data.csv",
    label: "rekap_data.csv",
    formatLabel: "Berkas CSV",
    sizeLabel: "4 KB",
    machineReadable: true,
  },
];

export function computeCsvSum(rows: readonly KecamatanRow[]): number {
  return rows.reduce((sum, row) => sum + row.value, 0);
}

export function computeMaxRowValue(rows: readonly KecamatanRow[]): number {
  return rows.reduce((max, row) => (row.value > max ? row.value : max), 0);
}

export function parseSampleFile(fileId: ParserFileId): ParserResult {
  if (fileId === "rekap_scan_ttd.pdf") {
    return {
      fileId,
      machineReadable: false,
      rowCount: 0,
      total: null,
      headline: "0 baris terbaca",
      detail:
        "Isi berkas berupa gambar hasil pindai dan piksel tanda tangan, bukan angka yang tersusun per kolom. Mesin tidak bisa menjumlahkan baris secara otomatis.",
    };
  }

  if (fileId === "foto_tabel_wa.jpg") {
    return {
      fileId,
      machineReadable: false,
      rowCount: 0,
      total: null,
      headline: "0 baris terbaca",
      detail:
        "Isi berkas berupa piksel foto dari kamera ponsel. Sistem hanya melihat titik warna, bukan kolom kecamatan atau angka yang siap dihitung.",
    };
  }

  const total = computeCsvSum(SOLSEL_KECAMATAN_ROWS);
  return {
    fileId,
    machineReadable: true,
    rowCount: SOLSEL_KECAMATAN_ROWS.length,
    total,
    headline: `${SOLSEL_KECAMATAN_ROWS.length} baris terbaca`,
    detail:
      "Kolom kecamatan dan angka tersusun rapi dalam format teks terbuka sehingga mesin langsung membaca seluruh baris dan menghitung jumlahnya.",
  };
}

export function isParserExplorationComplete(
  testedIds: readonly ParserFileId[]
): boolean {
  const unique = new Set(testedIds);
  const testedCsv = unique.has("rekap_data.csv");
  const testedNonOpen =
    unique.has("rekap_scan_ttd.pdf") || unique.has("foto_tabel_wa.jpg");
  return testedCsv && testedNonOpen;
}

export interface QuizOption {
  readonly id: string;
  readonly label: string;
  readonly correct: boolean;
  readonly why: string;
}

export const DIAGNOSTIC_OPTIONS: readonly QuizOption[] = [
  {
    id: "a",
    label:
      "Ukuran berkas PDF bertanda tangan selalu melebihi batas unggahan portal daerah.",
    correct: false,
    why: "Ukuran berkas bukan kendala utamanya. Sistem mampu menerima berkas besar, namun tetap perlu struktur tabel yang bisa dibaca otomatis.",
  },
  {
    id: "b",
    label:
      "Hasil pindai tidak terbaca mesin untuk diolah otomatis; PDF bertanda tangan sebaiknya jadi lampiran pengantar, bukan pengganti tabel data.",
    correct: true,
    why: "Interoperabilitas menuntut data disimpan dalam format terbuka yang mudah dibaca sistem elektronik, sedangkan surat bertanda tangan cukup menyertai sebagai bukti pengesahan.",
  },
  {
    id: "c",
    label:
      "Tanda tangan pejabat daerah tidak boleh dicantumkan dalam dokumen resmi pengiriman data.",
    correct: false,
    why: "Pengesahan pejabat tetap penting sebagai pertanggungjawaban resmi. Yang perlu dievaluasi adalah apakah isi tabel di dalamnya bisa diproses langsung oleh sistem.",
  },
];

export const TRANSFER_OPTIONS: readonly QuizOption[] = [
  {
    id: "a",
    label: "Kerahasiaan Data Individu",
    correct: false,
    why: "Kerahasiaan berfokus melindungi identitas perorangan agar tidak terbuka ke publik. Kasus ini membahas kemudahan sistem elektronik membaca dan menyatukan tabel.",
  },
  {
    id: "b",
    label: "Pengumpulan Data Berulang",
    correct: false,
    why: "Satu Data Indonesia justru mencegah pekerjaan ulang atau mengetik ulang tabel yang sama. Penggabungan otomatis terjadi karena sifat berkas yang dipakai.",
  },
  {
    id: "c",
    label: "Interoperabilitas Data dan Format Terbuka",
    correct: true,
    why: "Menurut prinsip Satu Data Indonesia, interoperabilitas tercapai saat struktur data konsisten dan disimpan dalam format terbuka sehingga sistem elektronik bisa bertukar data otomatis.",
  },
];

export interface ExplicitCommitState {
  readonly selectedId: string | null;
  readonly locked: boolean;
  readonly status: "idle" | "wrong" | "right";
  readonly wrongAttempts: number;
  readonly showWhy: boolean;
  readonly whyText: string | null;
}

export function createExplicitCommitState(): ExplicitCommitState {
  return {
    selectedId: null,
    locked: false,
    status: "idle",
    wrongAttempts: 0,
    showWhy: false,
    whyText: null,
  };
}

export function evaluateExplicitCommit(
  state: ExplicitCommitState,
  options: readonly QuizOption[],
  selectedId: string
): ExplicitCommitState {
  const chosen = options.find((option) => option.id === selectedId);
  if (!chosen) return state;

  if (chosen.correct) {
    return {
      selectedId: chosen.id,
      locked: true,
      status: "right",
      wrongAttempts: state.wrongAttempts,
      showWhy: true,
      whyText: chosen.why,
    };
  }

  const nextWrongAttempts = state.wrongAttempts + 1;
  return {
    selectedId: chosen.id,
    locked: true,
    status: "wrong",
    wrongAttempts: nextWrongAttempts,
    showWhy: nextWrongAttempts >= 2,
    whyText: nextWrongAttempts >= 2 ? chosen.why : null,
  };
}

export function resetExplicitCommitAttempt(
  state: ExplicitCommitState
): ExplicitCommitState {
  return {
    selectedId: null,
    locked: false,
    status: "idle",
    wrongAttempts: state.wrongAttempts,
    showWhy: false,
    whyText: null,
  };
}

export type TrayFileId =
  | "foto_tabel_wa.jpg"
  | "dataku_2026.csv"
  | "scan_angka_saja.pdf"
  | "metadata_variabel.xlsx";

export interface TrayFileItem {
  readonly id: TrayFileId;
  readonly label: string;
  readonly formatLabel: string;
  readonly extension: "JPG" | "CSV" | "PDF" | "XLSX";
  readonly isOpenFormat: boolean;
  readonly why: string;
}

export const REQUIRED_TRAY_COUNT = 2;

export const TRAY_FILES: readonly TrayFileItem[] = [
  {
    id: "foto_tabel_wa.jpg",
    label: "foto_tabel_wa.jpg",
    formatLabel: "Foto kamera",
    extension: "JPG",
    isOpenFormat: false,
    why: "Gambar kamera hanya menyimpan titik warna, bukan kolom angka terstruktur. Sistem Walidata tidak bisa menarik nilainya otomatis tanpa mengetik ulang.",
  },
  {
    id: "dataku_2026.csv",
    label: "dataku_2026.csv",
    formatLabel: "Berkas CSV",
    extension: "CSV",
    isOpenFormat: true,
    why: "Berkas CSV menyimpan nilai dalam teks berpemisah koma yang ringan, terbuka, dan mudah dibaca langsung oleh sistem elektronik.",
  },
  {
    id: "scan_angka_saja.pdf",
    label: "scan_angka_saja.pdf",
    formatLabel: "PDF hasil pindai",
    extension: "PDF",
    isOpenFormat: false,
    why: "Hasil pindai mengunci tabel sebagai gambar datar. Sistem penerima tidak dapat menyaring, memeriksa, atau menggabungkannya dengan tabel OPD lain.",
  },
  {
    id: "metadata_variabel.xlsx",
    label: "metadata_variabel.xlsx",
    formatLabel: "Berkas XLSX",
    extension: "XLSX",
    isOpenFormat: true,
    why: "Berkas XLSX menjaga struktur baris dan kolom tetap rapi sehingga mudah dibuka, diperiksa, dan diproses lintas perangkat sesuai standar format data.",
  },
];

export interface TrayState {
  readonly packedIds: readonly TrayFileId[];
  readonly missCounts: Readonly<Record<string, number>>;
  readonly lastFileId: TrayFileId | null;
  readonly lastOutcome: "idle" | "packed" | "rejected" | "already_packed";
  readonly showWhy: boolean;
  readonly whyText: string | null;
}

export function createTrayState(): TrayState {
  return {
    packedIds: [],
    missCounts: {},
    lastFileId: null,
    lastOutcome: "idle",
    showWhy: false,
    whyText: null,
  };
}

export function evaluateTrayTap(state: TrayState, fileId: TrayFileId): TrayState {
  const file = TRAY_FILES.find((item) => item.id === fileId);
  if (!file) return state;

  if (state.packedIds.includes(fileId)) {
    return {
      ...state,
      lastFileId: fileId,
      lastOutcome: "already_packed",
    };
  }

  if (file.isOpenFormat) {
    return {
      ...state,
      packedIds: [...state.packedIds, fileId],
      lastFileId: fileId,
      lastOutcome: "packed",
      showWhy: true,
      whyText: file.why,
    };
  }

  const nextMissCount = (state.missCounts[fileId] ?? 0) + 1;
  return {
    ...state,
    missCounts: {
      ...state.missCounts,
      [fileId]: nextMissCount,
    },
    lastFileId: fileId,
    lastOutcome: "rejected",
    showWhy: nextMissCount >= 2,
    whyText: nextMissCount >= 2 ? file.why : null,
  };
}

export function isTrayComplete(packedIds: readonly TrayFileId[]): boolean {
  return packedIds.length === REQUIRED_TRAY_COUNT;
}

export function markFormatTerbukaChecked(state: DatakuState): DatakuState {
  return {
    ...state,
    qualityCheck: {
      ...state.qualityCheck,
      formatTerbukaChecked: true,
    },
  };
}

export const SUMMARY_CONTENT = {
  conceptTitle: "Format Terbuka dan Interoperabilitas",
  ruleText:
    "Simpan dan kirim data dalam format terbuka yang terbaca mesin seperti CSV atau XLSX, bukan hasil pindai PDF atau foto tabel.",
  conceptNote:
    "Anda telah menguji berkas pada mesin kompilasi Walidata dan memilih berkas tabel terbuka yang siap digabungkan otomatis lintas OPD.",
} as const;
