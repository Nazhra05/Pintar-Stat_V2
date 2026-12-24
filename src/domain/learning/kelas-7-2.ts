import type { ChoiceQuestion, SelfCheck } from "./kelas-7-choice";

export const TOTAL_STEPS = 5;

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
}

export const KECAMATAN_RECORDS: readonly KecamatanRecord[] = [
  { id: "sangir", name: "Sangir", reportedValue: 215 },
  { id: "sangir-jujuan", name: "Sangir Jujuan", reportedValue: 118 },
  {
    id: "sangir-balai-janggo",
    name: "Sangir Balai Janggo",
    reportedValue: null,
  },
  {
    id: "sangir-batang-hari",
    name: "Sangir Batang Hari",
    reportedValue: 104,
  },
  { id: "sungai-pagu", name: "Sungai Pagu", reportedValue: 186 },
  { id: "pauh-duo", name: "Pauh Duo", reportedValue: 132 },
  {
    id: "koto-parik-gadang-diateh",
    name: "Koto Parik Gadang Diateh",
    reportedValue: null,
  },
] as const;

export const S3_LATE_SUBMISSION_ID: KecamatanId = "sangir-balai-janggo";
export const S3_LATE_SUBMISSION_VALUE = 148;

export const S2_QUESTION: ChoiceQuestion = {
  id: "s2-reader",
  prompt: "Tabel ini diberi baris total kabupaten tanpa catatan. Apa yang dipahami pembacanya?",
  subprompt: "Pembaca hanya menerima tabel ini, tanpa laporan dari kecamatan.",
  options: [
    {
      id: "temporary",
      label: "755 baru angka sementara yang masih akan bertambah.",
      whyWrong:
        "Tidak ada tanda apa pun di tabel bahwa masih ada laporan yang ditunggu, jadi pembaca tidak akan bertanya.",
    },
    {
      id: "none-there",
      label: "Dua kecamatan lainnya tidak punya keluarga penerima bantuan.",
      whyWrong:
        "Nama dua kecamatan itu tidak muncul sama sekali. Yang dilihat pembaca hanya satu total kabupaten.",
    },
    { id: "full-total", label: "755 adalah jumlah seluruh keluarga penerima di kabupaten." },
  ],
  correctId: "full-total",
  rightWhy:
    "Judul barisnya menyebut kabupaten, jadi pembaca mengira ketujuh kecamatan sudah dihitung. Padahal dua belum masuk.",
};

export const S3_QUESTION: ChoiceQuestion = {
  id: "s3-deadline",
  prompt: "Besok batas kirim, tetapi Koto Parik Gadang Diateh belum melapor. Apa yang kamu lakukan?",
  subprompt: "Sangir Balai Janggo baru saja mengirim angka 148 keluarga.",
  options: [
    {
      id: "blank-with-note",
      label: "Masukkan 148, biarkan satu sel kosong, dan catat cakupan 6 dari 7.",
    },
    {
      id: "fill-zero",
      label: "Masukkan 148 dan tulis 0 untuk Koto Parik Gadang Diateh agar penuh.",
      whyWrong:
        "Angka 0 dibaca sebagai tidak ada keluarga penerima di sana, bukan sebagai laporan yang belum masuk.",
    },
    {
      id: "copy-last-year",
      label: "Masukkan 148 dan pakai angka tahun lalu untuk Koto Parik Gadang Diateh.",
      whyWrong: "Pembaca mengira angka lama itu keadaan tahun ini, karena tidak ada tandanya.",
    },
    {
      id: "drop-row",
      label: "Masukkan 148 lalu hapus baris Koto Parik Gadang Diateh agar rapi.",
      whyWrong: "Kecamatan itu lenyap dari tabel dan totalnya kembali tampak seperti total penuh.",
    },
  ],
  correctId: "blank-with-note",
  rightWhy:
    "Sel kosong dengan catatan cakupan memberi tahu pembaca bahwa angkanya sementara, dan kamu tahu siapa yang masih harus ditagih.",
};

export interface DropoutRow {
  readonly id: KecamatanId;
  readonly value: number;
  /** null: the report has not arrived, so the 0 beside it is not a result. */
  readonly receivedOn: string | null;
}

export const S4_ROWS: readonly DropoutRow[] = [
  { id: "sangir", value: 4, receivedOn: "12 Januari" },
  { id: "sangir-jujuan", value: 3, receivedOn: "11 Januari" },
  { id: "sangir-balai-janggo", value: 2, receivedOn: "14 Januari" },
  { id: "sangir-batang-hari", value: 1, receivedOn: "10 Januari" },
  { id: "pauh-duo", value: 0, receivedOn: "10 Januari" },
  { id: "sungai-pagu", value: 0, receivedOn: null },
  { id: "koto-parik-gadang-diateh", value: 2, receivedOn: "13 Januari" },
];

export function kecamatanName(id: KecamatanId): string {
  return KECAMATAN_RECORDS.find((record) => record.id === id)!.name;
}

export function judgeS4Pick(id: KecamatanId) {
  const row = S4_ROWS.find((item) => item.id === id)!;
  if (row.receivedOn === null) {
    return {
      isCorrect: true,
      whyText:
        "Sungai Pagu belum mengirim laporan, jadi selnya dikosongkan dan cakupannya ditulis 6 dari 7. Angka 0 Pauh Duo tetap, karena laporannya sudah masuk.",
    };
  }
  return {
    isCorrect: false,
    whyText: `Laporan ${kecamatanName(id)} sudah masuk ${row.receivedOn}, jadi angka ${row.value} itu memang hasil dari sana. Kalau dikosongkan, hasilnya hilang.`,
  };
}

export const SELF_CHECK: SelfCheck = {
  flag: "kelengkapanChecked",
  prompt: "Kecamatan mana yang belum masuk di Dataku?",
  options: [
    { id: "ok", label: "Tidak ada, sudah kucocokkan dengan daftar kecamatan.", passes: true },
    { id: "missing", label: "Masih ada kecamatan yang belum masuk.", passes: false },
    { id: "not-yet", label: "Belum kucocokkan dengan daftar kecamatan.", passes: false },
  ],
};

export function sumReportedKecamatan(records: readonly KecamatanRecord[]): number {
  return records.reduce((total, record) => total + (record.reportedValue ?? 0), 0);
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

export function evaluateS1Tap(
  records: readonly KecamatanRecord[],
  found: readonly KecamatanId[],
  tappedId: KecamatanId
) {
  const target = records.find((record) => record.id === tappedId)!;
  const missing = records.filter((record) => record.reportedValue === null).length;

  if (target.reportedValue !== null) {
    return {
      found,
      isCorrect: false,
      isComplete: false,
      label: "Belum tepat.",
      whyText: `${target.name} ada di tabel dengan ${target.reportedValue} keluarga. Cocokkan lagi nama demi nama.`,
    };
  }

  const nextFound = found.includes(tappedId) ? found : [...found, tappedId];
  const isComplete = nextFound.length === missing;
  return {
    found: nextFound,
    isCorrect: true,
    isComplete,
    label: isComplete ? "Tepat!" : "Tepat! Masih ada yang lain.",
    whyText: isComplete
      ? "Baris yang tidak ada tidak meninggalkan jejak di tabel. Ia baru terlihat setelah kamu cocokkan dengan daftar lengkap."
      : undefined,
  };
}
