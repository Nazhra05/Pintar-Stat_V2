export const TOTAL_STEPS = 4;

export interface ReturnNoteOption {
  readonly id: string;
  readonly label: string;
}

export interface ReturnNoteItem {
  readonly id: string;
  readonly title: string;
  readonly detail: string;
  readonly options: readonly [ReturnNoteOption, ReturnNoteOption];
  readonly correctOptionId: string;
  readonly whyRight: string;
  readonly whyWrong: string;
}

export interface CommitOption {
  readonly id: string;
  readonly label: string;
}

export interface CommitQuestion {
  readonly id: string;
  readonly options: readonly CommitOption[];
  readonly correctOptionId: string;
  readonly whyRight: string;
  readonly whyWrong: string;
}

export const SUMMARY_CONCEPT_TITLE = "Pemeriksaan Walidata";

export const SUMMARY_RULE_TEXT =
  "Data yang dikirim Produsen Data wajib disertai Standar Data dan metadata; Walidata memeriksa kesesuaian prinsip SDI dan mengembalikannya bila perlu diperbaiki.";

export const RETURN_NOTES: readonly ReturnNoteItem[] = [
  {
    id: "pdf-scan",
    title: "Format masih PDF pindai",
    detail: "Tabel hasil pindai tidak bisa langsung dibaca mesin atau diolah ulang oleh Walidata.",
    options: [
      { id: "keep-pdf", label: "Biarkan PDF agar rapi dicetak" },
      { id: "send-csv", label: "Kirim CSV terbuka" },
    ],
    correctOptionId: "send-csv",
    whyRight:
      "Berkas CSV terbuka memudahkan Walidata memeriksa angka, menggabungkan tabel, dan menerbitkannya kembali tanpa ketik ulang.",
    whyWrong:
      "Tampilan yang rapi saat dicetak tidak cukup bila angka di dalamnya tetap terkunci sebagai gambar dan tidak bisa diolah komputer.",
  },
  {
    id: "metadata-missing",
    title: "Metadata variabel belum terlampir",
    detail: "Nama kolom dan aturan pengisian belum dijelaskan di dalam paket kiriman.",
    options: [
      { id: "attach-meta", label: "Lampirkan metadata variabel" },
      { id: "meta-later", label: "Kirim angka dulu, keterangan menyusul" },
    ],
    correctOptionId: "attach-meta",
    whyRight:
      "Data yang dikirim Produsen Data wajib disertai metadata yang melekat agar arti variabel jelas sejak tahap pemeriksaan.",
    whyWrong:
      "Angka tanpa keterangan membuat pemeriksa menebak arti setiap kolom, sehingga risiko salah baca dan bolak-balik revisi meningkat.",
  },
  {
    id: "unit-mismatch",
    title: "Ada 1 baris satuan berbeda",
    detail: "Satu baris masih memakai satuan lama yang tidak seragam dengan baris lainnya.",
    options: [
      { id: "footnote-only", label: "Beri tanda bintang di catatan kaki saja" },
      { id: "align-unit", label: "Samakan satuan sesuai kolom" },
    ],
    correctOptionId: "align-unit",
    whyRight:
      "Menyamakan satuan sesuai kolom menjaga perhitungan jumlah maupun perbandingan antarwilayah tetap sah dan akurat.",
    whyWrong:
      "Catatan kaki tidak otomatis mengubah nilai di dalam kolom, sehingga penjumlahan dan pengolahan otomatis tetap bisa keliru.",
  },
] as const;

// BPS returns metadata inside INDAH with this status; OPD have no account there (BPS, 2026-12-24).
export const RETURN_FLOW_QUESTION: CommitQuestion = {
  id: "return-flow",
  options: [
    {
      id: "wait-bps",
      label: "Menunggu BPS mengisinya, karena BPS yang menemukan kekurangannya",
    },
    {
      id: "ask-walidata-write",
      label: "Meminta walidata menulis interpretasi yang menurut mereka cocok",
    },
    {
      id: "write-and-return",
      label: "Menulis interpretasinya, lalu menyerahkannya ke walidata",
    },
    {
      id: "resend-table",
      label: "Mengirim ulang tabel angkanya supaya diperiksa sekali lagi",
    },
  ],
  correctOptionId: "write-and-return",
  whyRight:
    "OPD yang tahu arti angkanya, jadi OPD yang menulis. Walidata memasukkannya lagi ke INDAH, lalu BPS memeriksa ulang.",
  whyWrong: "Yang kosong adalah penjelasan arti angka. Siapa yang paling tahu artinya, dan siapa yang memegang akun INDAH?",
};

export const PRIORITY_DATA_QUESTION: CommitQuestion = {
  id: "priority-data",
  options: [
    {
      id: "portal-direct",
      label: "Portal SDI memeriksa ulang dan langsung menghubungi pimpinan OPD tanpa lewat Walidata",
    },
    {
      id: "bps-via-walidata",
      label: "Pembina Data (BPS) memeriksa ulang lalu mengembalikan ke Walidata untuk diteruskan ke Produsen Data",
    },
    {
      id: "opd-self-close",
      label: "Produsen Data memeriksa sendiri hasil akhirnya lalu menutup catatan tanpa Walidata",
    },
    {
      id: "wait-next-forum",
      label: "Menunggu Forum SDI tahun depan tanpa mengirim perbaikan kepada Walidata",
    },
  ],
  correctOptionId: "bps-via-walidata",
  whyRight:
    "Untuk Data Prioritas, Pembina Data (BPS) melakukan pemeriksaan ulang dan mengembalikan hasilnya kepada Walidata untuk diteruskan ke Produsen Data.",
  whyWrong:
    "Jalur pemeriksaan Data Prioritas tetap melalui peran Pembina Data dan koordinasi Walidata agar perbaikan tercatat dengan utuh.",
};

export const FINAL_PACKAGE_QUESTION: CommitQuestion = {
  id: "final-package",
  options: [
    {
      id: "pdf-summary-only",
      label: "Tabel rekap PDF pindai tanpa Standar Data karena angka sudah dijumlahkan",
    },
    {
      id: "raw-with-nik",
      label: "Tabel terbuka bersama draf angka mentah yang masih memuat nama dan NIK",
    },
    {
      id: "missing-metadata",
      label: "Tabel terbuka dengan Standar Data tetapi metadata variabel belum dilampirkan",
    },
    {
      id: "complete-compliant",
      label: "Tabel terbuka disertai Standar Data, metadata variabel, serta sudah dicek kelengkapan dan kerahasiaan",
    },
  ],
  correctOptionId: "complete-compliant",
  whyRight:
    "Paket lengkap dalam format terbuka yang disertai Standar Data, metadata, serta sudah dicek kelengkapan dan kerahasiaannya memenuhi syarat pengiriman ke Walidata.",
  whyWrong:
    "Jika ada komponen wajib yang tertinggal atau data pribadi ikut terbawa, Walidata akan mengembalikan paket untuk diperbaiki sebelum disebarluaskan.",
};

export function evaluateReturnNoteChoice(
  noteId: string,
  optionId: string
): {
  readonly isCorrect: boolean;
  readonly note: ReturnNoteItem | undefined;
  readonly option: ReturnNoteOption | undefined;
} {
  const note = RETURN_NOTES.find((item) => item.id === noteId);
  const option = note?.options.find((item) => item.id === optionId);
  if (!note || !option) {
    return { isCorrect: false, note, option };
  }
  return {
    isCorrect: option.id === note.correctOptionId,
    note,
    option,
  };
}

export function countResolvedNotes(resolved: Readonly<Record<string, boolean>>): number {
  return RETURN_NOTES.reduce((count, note) => (resolved[note.id] ? count + 1 : count), 0);
}

export function areAllNotesResolved(resolved: Readonly<Record<string, boolean>>): boolean {
  return countResolvedNotes(resolved) === RETURN_NOTES.length;
}

export function packageStatusLabel(
  resolvedCount: number,
  totalCount: number,
  submitted = false
): string {
  if (submitted) {
    return "Siap diserahkan ke Walidata";
  }
  if (resolvedCount >= totalCount && totalCount > 0) {
    return `Siap kirim ulang (${resolvedCount}/${totalCount})`;
  }
  return `Perlu perbaikan (${resolvedCount}/${totalCount})`;
}

export function evaluateCommitChoice(
  question: CommitQuestion,
  optionId: string | null
): boolean {
  if (!optionId) return false;
  return optionId === question.correctOptionId;
}

export function nextNoteMissState(prevMisses: number): {
  readonly misses: number;
  readonly showWhy: boolean;
} {
  const misses = prevMisses + 1;
  return {
    misses,
    showWhy: misses >= 2,
  };
}

export function nextCommitWrongState(prevAttempts: number): {
  readonly attempts: number;
  readonly locked: boolean;
  readonly showWhy: boolean;
} {
  const attempts = prevAttempts + 1;
  return {
    attempts,
    locked: true,
    showWhy: attempts >= 2,
  };
}
