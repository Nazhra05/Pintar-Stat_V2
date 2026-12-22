export const TOTAL_STEPS = 4;

export type KecamatanId =
  | "sangir"
  | "sangir-jujuan"
  | "sangir-balai-janggo"
  | "sangir-batang-hari"
  | "sungai-pagu"
  | "pauh-duo"
  | "koto-parik-gadang-diateh";

export interface KecamatanRecord {
  readonly id: KecamatanId;
  readonly name: string;
  readonly reportedValue: number | null;
  readonly slot: "west" | "center-west" | "south-west" | "center" | "east" | "north-east" | "south-east";
}

export const KECAMATAN_RECORDS: readonly KecamatanRecord[] = [
  { id: "sangir", name: "Sangir", reportedValue: 215, slot: "center" },
  { id: "sangir-jujuan", name: "Sangir Jujuan", reportedValue: 118, slot: "east" },
  {
    id: "sangir-balai-janggo",
    name: "Sangir Balai Janggo",
    reportedValue: null,
    slot: "south-east",
  },
  {
    id: "sangir-batang-hari",
    name: "Sangir Batang Hari",
    reportedValue: 104,
    slot: "north-east",
  },
  { id: "sungai-pagu", name: "Sungai Pagu", reportedValue: 186, slot: "center-west" },
  { id: "pauh-duo", name: "Pauh Duo", reportedValue: 132, slot: "south-west" },
  {
    id: "koto-parik-gadang-diateh",
    name: "Koto Parik Gadang Diateh",
    reportedValue: null,
    slot: "west",
  },
] as const;

export const S3_LATE_SUBMISSION_ID: KecamatanId = "sangir-balai-janggo";
export const S3_LATE_SUBMISSION_VALUE = 148;
export const S3_OFFLINE_ID: KecamatanId = "koto-parik-gadang-diateh";

export const S4_EDU_CASE = {
  opd: "Dinas Pendidikan Kabupaten Solok Selatan",
  unitLabel: "SD negeri",
  totalUnits: 130,
  reportedUnits: 124,
  missingUnits: 6,
  responseRateLabel: "95,4%",
} as const;

export interface ExplicitOption {
  readonly id: string;
  readonly label: string;
}

export interface ExplicitQuestion {
  readonly id: string;
  readonly prompt: string;
  readonly subprompt: string;
  readonly options: readonly ExplicitOption[];
  readonly correctId: string;
  readonly rightWhy: string;
  readonly wrongWhyByOption: Readonly<Record<string, string>>;
}

export const S2_QUESTION: ExplicitQuestion = {
  id: "s2-perspective",
  prompt:
    "Jika petugas menjumlahkan 5 kecamatan yang sudah masuk lalu menamainya \"Total Kabupaten Solok Selatan\" tanpa catatan cakupan, apa yang dipahami pembaca tabel?",
  subprompt: "Perhatikan isi tabel berikut dari sudut pandang pembaca yang tidak menerima laporan mentah.",
  options: [
    {
      id: "auto-know",
      label:
        "Pembaca langsung tahu angka 755 hanya sementara dan otomatis mencari dua laporan yang hilang.",
    },
    {
      id: "underestimate",
      label:
        "Pembaca menganggap 755 adalah total seluruh 7 kecamatan sehingga angka kabupaten tampak lebih rendah dan wilayah kosong tersembunyi.",
    },
    {
      id: "sum-safe",
      label:
        "Tabel tetap aman dipakai karena penjumlahan lima angka yang masuk sudah benar secara hitungan.",
    },
  ],
  correctId: "underestimate",
  rightWhy:
    "Tanpa catatan cakupan, pembaca melihat label kabupaten dan mengira seluruh 7 kecamatan sudah terhitung, padahal dua wilayah belum masuk.",
  wrongWhyByOption: {
    "auto-know":
      "Tanpa baris kosong atau catatan cakupan, pembaca tabel tidak punya petunjuk bahwa ada wilayah yang belum mengirim laporan.",
    "sum-safe":
      "Hitungan yang benar tetap menyesatkan jika tidak mencakup seluruh wilayah yang dijanjikan oleh judul baris total.",
  },
};

export const S3_QUESTION: ExplicitQuestion = {
  id: "s3-deadline",
  prompt:
    "Besok tenggat pengiriman, tetapi Koto Parik Gadang Diateh belum melapor. Tindakan mana yang paling tepat sebelum tabel dikirim?",
  subprompt: "Sangir Balai Janggo baru mengirim laporan 148 keluarga.",
  options: [
    {
      id: "fill-zero",
      label:
        "Masukkan 148 untuk Sangir Balai Janggo dan isi 0 untuk Koto Parik Gadang Diateh agar kolom tidak kosong.",
    },
    {
      id: "copy-last-year",
      label:
        "Masukkan 148 untuk Sangir Balai Janggo dan salin angka tahun lalu untuk Koto Parik Gadang Diateh tanpa keterangan.",
    },
    {
      id: "blank-with-note",
      label:
        "Masukkan 148 untuk Sangir Balai Janggo, biarkan Koto Parik Gadang Diateh kosong, dan beri catatan cakupan 6 dari 7 kecamatan.",
    },
    {
      id: "drop-row",
      label:
        "Masukkan 148 lalu hapus baris Koto Parik Gadang Diateh supaya tabel terlihat rapi saat dikirim.",
    },
  ],
  correctId: "blank-with-note",
  rightWhy:
    "Membiarkan sel tetap kosong dan mencatat cakupan 6 dari 7 kecamatan menjaga agar data sementara tidak dikira nol, tidak memakai angka lama secara diam-diam, dan tetap mudah ditindaklanjuti.",
  wrongWhyByOption: {
    "fill-zero":
      "Angka 0 berarti tidak ada keluarga penerima di wilayah itu, bukan laporan yang belum masuk karena kendala jaringan.",
    "copy-last-year":
      "Menyalin angka tahun lalu tanpa keterangan membuat pembaca mengira angka tersebut adalah kondisi periode berjalan.",
    "drop-row":
      "Menghapus baris menyembunyikan wilayah yang belum melapor sehingga total sementara kembali tampak seperti total penuh kabupaten.",
  },
};

export const S4_QUESTION: ExplicitQuestion = {
  id: "s4-transfer",
  prompt:
    "Pada rekap Dinas Pendidikan, baru 124 dari 130 SD negeri yang melapor sebelum tenggat. Cara pelaporan mana yang paling sesuai?",
  subprompt: "Nilai cakupan saat ini 95,4% karena 6 sekolah belum mengirim laporan.",
  options: [
    {
      id: "fill-zero-schools",
      label:
        "Isi 6 SD yang belum melapor dengan angka 0 agar seluruh 130 baris tampak terisi penuh.",
    },
    {
      id: "omit-schools",
      label:
        "Hapus 6 SD yang belum melapor dari daftar lalu tulis total 124 SD sebagai seluruh SD negeri kabupaten.",
    },
    {
      id: "copy-prev-semester",
      label:
        "Salin data semester lalu untuk 6 SD tersebut tanpa penanda agar tingkat respons terlihat 100%.",
    },
    {
      id: "mark-blank-and-note",
      label:
        "Biarkan 6 SD tersebut kosong, catat cakupan 124 dari 130 SD negeri (6 belum melapor), dan tindak lanjuti pengumpulannya.",
    },
  ],
  correctId: "mark-blank-and-note",
  rightWhy:
    "Mencatat cakupan 124 dari 130 SD negeri dan membiarkan 6 baris kosong membuat batas data jelas bagi pengguna serta membantu memantau tindak lanjut pengumpulan.",
  wrongWhyByOption: {
    "fill-zero-schools":
      "Mengisi 0 mengubah sekolah yang belum melapor seolah-olah tidak memiliki data sama sekali.",
    "omit-schools":
      "Menghapus 6 sekolah dari daftar membuat laporan tampak lengkap padahal sebagian unit pelapor belum masuk.",
    "copy-prev-semester":
      "Memakai data semester lalu tanpa keterangan menyamarkan status laporan yang sebenarnya belum diterima.",
  },
};

export function countReportedKecamatan(
  records: readonly KecamatanRecord[]
): number {
  return records.reduce(
    (count, record) => count + (record.reportedValue !== null ? 1 : 0),
    0
  );
}

export function countMissingKecamatan(
  records: readonly KecamatanRecord[]
): number {
  return records.length - countReportedKecamatan(records);
}

export function sumReportedKecamatan(
  records: readonly KecamatanRecord[]
): number {
  return records.reduce(
    (total, record) => total + (record.reportedValue ?? 0),
    0
  );
}

export function computeS3Records(
  records: readonly KecamatanRecord[]
): readonly KecamatanRecord[] {
  return records.map((record) =>
    record.id === S3_LATE_SUBMISSION_ID
      ? { ...record, reportedValue: S3_LATE_SUBMISSION_VALUE }
      : record
  );
}

export function computeResponseRatePercent(
  reported: number,
  total: number
): number {
  if (total <= 0) return 0;
  return Math.round((reported / total) * 1000) / 10;
}

export interface S1TapResult {
  readonly flaggedIds: readonly KecamatanId[];
  readonly missCounts: Readonly<Partial<Record<KecamatanId, number>>>;
  readonly isCorrect: boolean;
  readonly isComplete: boolean;
  readonly feedbackKind: "right" | "wrong";
  readonly feedbackLabel: string;
  readonly showWhy: boolean;
  readonly whyText?: string;
}

export function evaluateS1Tap(
  records: readonly KecamatanRecord[],
  currentFlagged: readonly KecamatanId[],
  currentMissCounts: Readonly<Partial<Record<KecamatanId, number>>>,
  tappedId: KecamatanId
): S1TapResult {
  const target = records.find((record) => record.id === tappedId);
  const totalMissing = countMissingKecamatan(records);

  if (!target) {
    return {
      flaggedIds: currentFlagged,
      missCounts: currentMissCounts,
      isCorrect: false,
      isComplete: currentFlagged.length >= totalMissing,
      feedbackKind: "wrong",
      feedbackLabel: "Belum tepat.",
      showWhy: false,
    };
  }

  if (target.reportedValue === null) {
    const alreadyFlagged = currentFlagged.includes(tappedId);
    const nextFlagged = alreadyFlagged
      ? currentFlagged
      : [...currentFlagged, tappedId];
    const isComplete = nextFlagged.length >= totalMissing;

    return {
      flaggedIds: nextFlagged,
      missCounts: currentMissCounts,
      isCorrect: true,
      isComplete,
      feedbackKind: "right",
      feedbackLabel: "Tepat!",
      showWhy: true,
      whyText: isComplete
        ? "Keduanya belum melapor. Sebelum mengirim tabel, total sementara ini baru mencakup 5 dari 7 kecamatan."
        : `${target.name} belum mengirim laporan. Cari satu wilayah lagi yang masih belum memiliki angka.`,
    };
  }

  const nextMissCount = (currentMissCounts[tappedId] ?? 0) + 1;
  const nextMissCounts = {
    ...currentMissCounts,
    [tappedId]: nextMissCount,
  };

  return {
    flaggedIds: currentFlagged,
    missCounts: nextMissCounts,
    isCorrect: false,
    isComplete: currentFlagged.length >= totalMissing,
    feedbackKind: "wrong",
    feedbackLabel: "Belum tepat.",
    showWhy: nextMissCount >= 2,
    whyText:
      nextMissCount >= 2
        ? `${target.name} sudah mengirim angka ${target.reportedValue}. Periksa kotak yang belum menampilkan angka.`
        : undefined,
  };
}

export interface ExplicitCommitResult {
  readonly isCorrect: boolean;
  readonly wrongAttempts: number;
  readonly locked: boolean;
  readonly feedbackKind: "right" | "wrong";
  readonly feedbackLabel: string;
  readonly showWhy: boolean;
  readonly whyText?: string;
}

export function evaluateExplicitCommit(
  question: ExplicitQuestion,
  selectedId: string,
  previousWrongAttempts: number
): ExplicitCommitResult {
  if (selectedId === question.correctId) {
    return {
      isCorrect: true,
      wrongAttempts: previousWrongAttempts,
      locked: true,
      feedbackKind: "right",
      feedbackLabel: "Tepat!",
      showWhy: true,
      whyText: question.rightWhy,
    };
  }

  const nextWrongAttempts = previousWrongAttempts + 1;
  const showWhy = nextWrongAttempts >= 2;
  const targetedHint = question.wrongWhyByOption[selectedId];

  return {
    isCorrect: false,
    wrongAttempts: nextWrongAttempts,
    locked: true,
    feedbackKind: "wrong",
    feedbackLabel: "Belum tepat.",
    showWhy,
    whyText: showWhy ? targetedHint : undefined,
  };
}
