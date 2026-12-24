import type { ChoiceQuestion, SelfCheck } from "./kelas-7-choice";

export const KELAS_7_3_TOTAL_STEPS = 5;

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

export const S2_QUESTION: ChoiceQuestion = {
  id: "s2-scan",
  prompt: "Apa akibatnya kalau saran rekanmu ini diikuti?",
  subprompt: "Walidata akan menyatukan angkamu dengan tabel OPD lain.",
  options: [
    {
      id: "too-big",
      label: "Berkasnya terlalu besar sehingga ditolak saat diunggah.",
      whyWrong: "Berkas 2,4 MB masih kecil. Yang membuat repot bukan besarnya, tetapi isinya.",
    },
    {
      id: "invalid-signature",
      label: "Tanda tangan di dalamnya membuat berkas itu tidak sah sebagai data.",
      whyWrong: "Tanda tangan tetap sah sebagai pengesahan. Soalnya, tabelnya ikut menjadi gambar.",
    },
    { id: "retype", label: "Walidata harus mengetik ulang angkanya sebelum dipakai." },
  ],
  correctId: "retype",
  rightWhy:
    "Hasil pindai hanya gambar. Kirim tabelnya dalam CSV atau XLSX, lalu lampirkan surat bertanda tangan sebagai pengantar.",
};

export type TrayFileId = "excel-pdf" | "dataku" | "short-names" | "other-xlsx";

export interface TrayFileItem {
  readonly id: TrayFileId;
  readonly label: string;
  readonly formatLabel: string;
  readonly extension: "CSV" | "PDF" | "XLSX";
  /** What the learner sees on opening the file. */
  readonly preview: readonly string[];
  readonly canCombine: boolean;
  readonly why: string;
}

export const REQUIRED_TRAY_COUNT = 2;

/** The learner's Dataku name as a file name. */
export function datakuFileName(name: string): string {
  return `${name.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "")}.csv`;
}

export function buildTrayFiles(datakuName: string): readonly TrayFileItem[] {
  return [
    {
      id: "excel-pdf",
      label: "rekap_dari_excel.pdf",
      formatLabel: "PDF yang disimpan dari Excel",
      extension: "PDF",
      preview: ["REKAP PER KECAMATAN", "Sangir Jujuan    58", "Halaman 1 dari 2"],
      canCombine: false,
      why: "Tulisannya bisa disalin, tetapi PDF menyimpan tampilan halaman, bukan baris dan kolom. Walidata harus menyusunnya ulang.",
    },
    {
      id: "dataku",
      label: datakuFileName(datakuName),
      formatLabel: "Berkas CSV",
      extension: "CSV",
      preview: ["kecamatan,jumlah", "Sangir Jujuan,58", "Sungai Pagu,118"],
      canCombine: true,
      why: "Nama kolom dan nama kecamatannya lengkap dan seragam, jadi barisnya langsung bertemu dengan tabel lain.",
    },
    {
      id: "short-names",
      label: "rekap_kec.csv",
      formatLabel: "Berkas CSV",
      extension: "CSV",
      preview: ["Kec,Jml_L,Jml_P", "Sgr Jjn,30,28", "S. Pagu,60,58"],
      canCombine: false,
      why: "Mesin bisa membacanya, tetapi S. Pagu dan Sungai Pagu dianggap dua wilayah, dan kolomnya tidak sama dengan tabel lain.",
    },
    {
      id: "other-xlsx",
      label: "rekap_bidang_lain.xlsx",
      formatLabel: "Berkas XLSX",
      extension: "XLSX",
      preview: ["kecamatan    jumlah", "Sangir Jujuan    41", "Sungai Pagu    77"],
      canCombine: true,
      why: "Kolomnya kecamatan dan jumlah, dengan nama kecamatan lengkap, jadi bisa langsung digabung.",
    },
  ];
}

export function evaluateTrayTap(
  files: readonly TrayFileItem[],
  packedIds: readonly TrayFileId[],
  fileId: TrayFileId
) {
  const file = files.find((item) => item.id === fileId)!;
  const nextPacked =
    file.canCombine && !packedIds.includes(fileId) ? [...packedIds, fileId] : packedIds;
  return { isCorrect: file.canCombine, packedIds: nextPacked, whyText: file.why };
}

export const S4_QUESTION: ChoiceQuestion = {
  id: "s4-principle",
  prompt:
    "Walidata menyatukan tabel dari 10 OPD tanpa mengetik ulang. Prinsip Satu Data Indonesia mana yang membuatnya bisa?",
  subprompt: "Pikirkan apa yang membuat tabel berbeda OPD bisa dipakai oleh satu sistem.",
  options: [
    {
      id: "standard",
      label: "Standar Data",
      whyWrong:
        "Standar Data menyamakan arti angka, seperti konsep dan satuan. Itu belum membuat berkasnya terbaca sistem.",
    },
    { id: "interoperability", label: "Interoperabilitas" },
    {
      id: "metadata",
      label: "Metadata Statistik",
      whyWrong:
        "Metadata menjelaskan isi data. Penjelasan saja belum membuat tabelnya bisa dibaca dan disatukan sistem.",
    },
  ],
  correctId: "interoperability",
  rightWhy:
    "Interoperabilitas berarti data bisa dipakai antar sistem. Syaratnya dua: bentuk, susunan, dan artinya konsisten, serta disimpan dalam format terbuka.",
};

export const SELF_CHECK: SelfCheck = {
  flag: "formatTerbukaChecked",
  prompt: "Berkas Dataku berformat apa?",
  options: [
    { id: "locked", label: "PDF, hasil pindai, atau foto.", passes: false },
    { id: "ok", label: "CSV atau XLSX dengan nama kolom yang rapi.", passes: true },
    { id: "unknown", label: "Aku belum tahu.", passes: false },
  ],
};

export const SUMMARY_CONTENT = {
  conceptTitle: "Format Terbuka dan Interoperabilitas",
  ruleText:
    "Kirim tabel dalam format terbuka seperti CSV atau XLSX, dengan nama kolom dan nama wilayah yang seragam.",
  conceptNote:
    "Berkas yang terbaca mesin belum tentu bisa digabung. PDF dan foto boleh menjadi lampiran, bukan pengganti tabelnya.",
} as const;
