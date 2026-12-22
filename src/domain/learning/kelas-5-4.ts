export const TOTAL_STEPS_5_4 = 4;

export type JoinMode = "nama_bebas" | "kode_wilayah";

export interface KecamatanJoinRecord {
  readonly code: string;
  readonly officialName: string;
  readonly dinkesName: string;
  readonly disdikName: string;
  readonly posyanduCount: number;
  readonly sdCount: number;
  readonly exactNameMatch: boolean;
  readonly mismatchNote?: string;
}

export const SOLOK_SELATAN_KECAMATAN: readonly KecamatanJoinRecord[] = [
  {
    code: "13.11.01",
    officialName: "Sangir",
    dinkesName: "Sangir",
    disdikName: "Sangir",
    posyanduCount: 38,
    sdCount: 29,
    exactNameMatch: true,
  },
  {
    code: "13.11.02",
    officialName: "Sungai Pagu",
    dinkesName: "S. Pagu",
    disdikName: "Sungai Pagu",
    posyanduCount: 31,
    sdCount: 24,
    exactNameMatch: false,
    mismatchNote:
      'Dinkes menulis "S. Pagu", sedangkan Disdik menulis "Sungai Pagu". Sistem membacanya sebagai dua wilayah berbeda sehingga baris tidak menyatu.',
  },
  {
    code: "13.11.03",
    officialName: "Koto Parik Gadang Diateh",
    dinkesName: "Koto Parik G. D.",
    disdikName: "KPGD",
    posyanduCount: 27,
    sdCount: 21,
    exactNameMatch: false,
    mismatchNote:
      'Dinkes menyingkat menjadi "Koto Parik G. D.", sedangkan Disdik menulis akronim "KPGD". Penggabungan teks bebas gagal menyatukan keduanya.',
  },
  {
    code: "13.11.04",
    officialName: "Sangir Jujuan",
    dinkesName: "Sangir Jujuan",
    disdikName: "Sangir Jujuan",
    posyanduCount: 16,
    sdCount: 14,
    exactNameMatch: true,
  },
  {
    code: "13.11.05",
    officialName: "Sangir Batang Hari",
    dinkesName: "Sangir Batang Hari",
    disdikName: "Sangir Batang Hari",
    posyanduCount: 19,
    sdCount: 17,
    exactNameMatch: true,
  },
  {
    code: "13.11.06",
    officialName: "Pauh Duo",
    dinkesName: "Pauh Duo",
    disdikName: "Pauh Duo",
    posyanduCount: 18,
    sdCount: 15,
    exactNameMatch: true,
  },
  {
    code: "13.11.07",
    officialName: "Sangir Balai Janggo",
    dinkesName: "Sangir B. J.",
    disdikName: "Sangir Balai Janggo",
    posyanduCount: 21,
    sdCount: 16,
    exactNameMatch: false,
    mismatchNote:
      'Dinkes menulis "Sangir B. J.", sedangkan Disdik menulis "Sangir Balai Janggo". Tanpa kode bersama, baris ini terlewat atau muncul ganda.',
  },
] as const;

export const MISMATCHED_KECAMATAN_CODES: readonly string[] =
  SOLOK_SELATAN_KECAMATAN.filter((row) => !row.exactNameMatch).map((row) => row.code);

export function isDiscoveryComplete(inspectedCodes: readonly string[]): boolean {
  const inspectedSet = new Set(inspectedCodes);
  return MISMATCHED_KECAMATAN_CODES.every((code) => inspectedSet.has(code));
}

export interface JoinedKecamatanRow {
  readonly code: string;
  readonly officialName: string;
  readonly dinkesName: string;
  readonly disdikName: string;
  readonly posyanduCount: number;
  readonly sdCount: number;
  readonly matched: boolean;
  readonly joinKeyUsed: string;
}

export interface JoinEvaluationResult {
  readonly mode: JoinMode;
  readonly totalCount: number;
  readonly matchedCount: number;
  readonly unmatchedCount: number;
  readonly rows: readonly JoinedKecamatanRow[];
}

export function evaluateJoinByMode(mode: JoinMode): JoinEvaluationResult {
  const rows: JoinedKecamatanRow[] = SOLOK_SELATAN_KECAMATAN.map((record) => {
    const matched = mode === "kode_wilayah" ? true : record.exactNameMatch;
    const joinKeyUsed =
      mode === "kode_wilayah"
        ? record.code
        : record.exactNameMatch
          ? record.dinkesName
          : `${record.dinkesName} / ${record.disdikName}`;

    return {
      code: record.code,
      officialName: record.officialName,
      dinkesName: record.dinkesName,
      disdikName: record.disdikName,
      posyanduCount: record.posyanduCount,
      sdCount: record.sdCount,
      matched,
      joinKeyUsed,
    };
  });

  const matchedCount = rows.filter((row) => row.matched).length;

  return {
    mode,
    totalCount: rows.length,
    matchedCount,
    unmatchedCount: rows.length - matchedCount,
    rows,
  };
}

export interface ChoiceOption {
  readonly id: string;
  readonly label: string;
}

export interface ChoiceQuestion {
  readonly id: string;
  readonly prompt: string;
  readonly subprompt: string;
  readonly options: readonly ChoiceOption[];
  readonly correctOptionId: string;
  readonly rightFeedback: string;
  readonly wrongFeedback: string;
  readonly whyText: string;
}

export const JOIN_KEY_QUESTION: ChoiceQuestion = {
  id: "join-key-nik",
  prompt:
    "Dinas Kesehatan dan Dinas Sosial ingin menggabungkan data penerima manfaat per individu warga agar tidak terjadi bantuan ganda. Kunci mana yang wajib dipakai?",
  subprompt: "Pilih satu Kode Referensi penduduk yang bersifat unik.",
  options: [
    { id: "nama", label: "Nama lengkap warga" },
    { id: "nik", label: "NIK (Nomor Induk Kependudukan)" },
    { id: "telepon", label: "Nomor telepon seluler" },
    { id: "alamat", label: "Alamat RT dan RW" },
  ],
  correctOptionId: "nik",
  rightFeedback: "Tepat. NIK menjadi referensi tunggal penduduk agar data tidak ganda.",
  wrongFeedback: "Pilihan itu belum unik untuk satu warga. Coba periksa kunci lain.",
  whyText:
    "Dua warga bisa memiliki nama yang sama, nomor telepon bisa berganti, dan satu alamat dihuni banyak orang. Sesuai kesepakatan Forum Satu Data Indonesia, NIK adalah Kode Referensi tunggal untuk setiap penduduk.",
};

export const DATA_INDUK_QUESTION: ChoiceQuestion = {
  id: "data-induk-benefit",
  prompt:
    "Mengapa instansi pemerintah perlu memakai Kode Referensi dan Data Induk yang disepakati bersama?",
  subprompt: "Pilih manfaat utama sesuai prinsip Satu Data Indonesia.",
  options: [
    {
      id: "bebas_singkat",
      label:
        "Agar setiap OPD bebas membuat singkatan nama sendiri di tabel masing-masing.",
    },
    {
      id: "tidak_diperbarui",
      label:
        "Agar seluruh angka statistik tidak perlu diperbarui lagi setiap tahun.",
    },
    {
      id: "identitas_unik",
      label:
        "Agar identitas objek yang sama (wilayah, penduduk, fasilitas kesehatan) dikenali unik sehingga data lintas OPD bisa digabungkan tanpa duplikasi.",
    },
    {
      id: "warna_tabel",
      label:
        "Agar tampilan tabel di laporan bulanan memiliki warna dan ukuran huruf yang sama.",
    },
  ],
  correctOptionId: "identitas_unik",
  rightFeedback:
    "Benar. Identitas unik memudahkan penggabungan data lintas OPD secara akurat.",
  wrongFeedback:
    "Alasan itu belum menjawab tujuan utama Kode Referensi dan Data Induk.",
  whyText:
    "Kode Referensi memberi tanda identitas unik, sedangkan Data Induk merepresentasikan objek bersama seperti wilayah, penduduk, dan fasilitas pelayanan kesehatan. Ketika semua OPD merujuk pada standar yang sama, tabel lintas instansi dapat digabungkan tanpa salah cocok atau duplikasi.",
};

export interface ChoiceEvaluation {
  readonly isCorrect: boolean;
  readonly feedback: string;
  readonly showWhy: boolean;
}

export function evaluateChoice(
  question: ChoiceQuestion,
  selectedOptionId: string,
  attempts: number
): ChoiceEvaluation {
  const isCorrect = selectedOptionId === question.correctOptionId;
  return {
    isCorrect,
    feedback: isCorrect ? question.rightFeedback : question.wrongFeedback,
    showWhy: isCorrect || attempts >= 2,
  };
}
