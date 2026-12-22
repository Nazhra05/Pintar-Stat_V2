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

export interface RelationalJoinOutputRow {
  readonly rowKey: string;
  readonly code: string;
  readonly officialName: string;
  readonly source: "both" | "dinkes_only" | "disdik_only";
  readonly joinKeyUsed: string;
  readonly posyanduCount: number | null;
  readonly sdCount: number | null;
  readonly matched: boolean;
}

export interface JoinEvaluationResult {
  readonly mode: JoinMode;
  readonly totalCount: number;
  readonly matchedCount: number;
  readonly unmatchedCount: number;
  readonly rows: readonly JoinedKecamatanRow[];
  readonly joinedRows: readonly RelationalJoinOutputRow[];
}

export function buildRelationalJoinRows(mode: JoinMode): readonly RelationalJoinOutputRow[] {
  if (mode === "kode_wilayah") {
    return SOLOK_SELATAN_KECAMATAN.map((record) => ({
      rowKey: `both-${record.code}`,
      code: record.code,
      officialName: record.officialName,
      source: "both",
      joinKeyUsed: record.code,
      posyanduCount: record.posyanduCount,
      sdCount: record.sdCount,
      matched: true,
    }));
  }

  const output: RelationalJoinOutputRow[] = [];
  for (const record of SOLOK_SELATAN_KECAMATAN) {
    if (record.exactNameMatch) {
      output.push({
        rowKey: `both-${record.code}`,
        code: record.code,
        officialName: record.officialName,
        source: "both",
        joinKeyUsed: record.dinkesName,
        posyanduCount: record.posyanduCount,
        sdCount: record.sdCount,
        matched: true,
      });
    } else {
      output.push({
        rowKey: `dinkes-${record.code}`,
        code: record.code,
        officialName: record.officialName,
        source: "dinkes_only",
        joinKeyUsed: record.dinkesName,
        posyanduCount: record.posyanduCount,
        sdCount: null,
        matched: false,
      });
      output.push({
        rowKey: `disdik-${record.code}`,
        code: record.code,
        officialName: record.officialName,
        source: "disdik_only",
        joinKeyUsed: record.disdikName,
        posyanduCount: null,
        sdCount: record.sdCount,
        matched: false,
      });
    }
  }
  return output;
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
    joinedRows: buildRelationalJoinRows(mode),
  };
}

export interface DiscoveryTapState {
  readonly inspectedCodes: readonly string[];
  readonly wrongTaps: number;
  readonly wasReset: boolean;
}

export const MAX_WRONG_DISCOVERY_TAPS = 3;

export function applyDiscoveryTap(
  state: DiscoveryTapState,
  code: string
): DiscoveryTapState {
  const record = SOLOK_SELATAN_KECAMATAN.find((item) => item.code === code);
  if (!record) return { ...state, wasReset: false };

  if (record.exactNameMatch) {
    const nextWrong = state.wrongTaps + 1;
    if (nextWrong >= MAX_WRONG_DISCOVERY_TAPS) {
      return {
        inspectedCodes: [],
        wrongTaps: 0,
        wasReset: true,
      };
    }
    return {
      inspectedCodes: state.inspectedCodes,
      wrongTaps: nextWrong,
      wasReset: false,
    };
  }

  return {
    inspectedCodes: state.inspectedCodes.includes(code)
      ? state.inspectedCodes
      : [...state.inspectedCodes, code],
    wrongTaps: state.wrongTaps,
    wasReset: false,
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
  readonly wrongFeedbackByOption: Readonly<Record<string, string>>;
  readonly whyText: string;
}

export const JOIN_KEY_QUESTION: ChoiceQuestion = {
  id: "join-key-nik",
  prompt:
    "Dinas Kesehatan dan Dinas Sosial ingin menggabungkan data penerima manfaat per individu warga agar tidak terjadi bantuan ganda. Kunci mana yang wajib dipakai?",
  subprompt: "Pilih satu Kode Referensi penduduk yang bersifat unik.",
  options: [
    { id: "nama", label: "Nama lengkap warga sesuai kartu keluarga" },
    { id: "nik", label: "NIK (Nomor Induk Kependudukan) resmi" },
    { id: "telepon", label: "Nomor telepon seluler yang aktif dipakai" },
    { id: "alamat", label: "Alamat rumah beserta nomor RT dan RW" },
  ],
  correctOptionId: "nik",
  rightFeedback: "Tepat. NIK menjadi referensi tunggal penduduk agar data tidak ganda.",
  wrongFeedback: "Pilihan itu belum unik untuk satu warga. Coba periksa kunci lain.",
  wrongFeedbackByOption: {
    nama: "Banyak warga memiliki nama lengkap yang sama persis sehingga mudah tertukar.",
    telepon: "Nomor telepon bisa berganti atau dipakai bersama oleh anggota keluarga.",
    alamat: "Satu alamat RT/RW dapat dihuni beberapa warga atau keluarga berbeda.",
  },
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
        "Agar setiap OPD bebas memakai singkatan nama lokal sesuai kebiasaan unit kerjanya.",
    },
    {
      id: "separate_server",
      label:
        "Agar setiap OPD menyimpan salinan data terpisah tanpa perlu saling dihubungkan.",
    },
    {
      id: "identitas_unik",
      label:
        "Agar objek yang sama dikenali unik sehingga data lintas OPD terhubung tanpa ganda.",
    },
    {
      id: "only_bps_use",
      label:
        "Agar hanya Pembina Data pusat yang boleh membaca daftar wilayah dan kependudukan.",
    },
  ],
  correctOptionId: "identitas_unik",
  rightFeedback:
    "Benar. Identitas unik memudahkan penggabungan data lintas OPD secara akurat.",
  wrongFeedback:
    "Alasan itu belum menjawab tujuan utama Kode Referensi dan Data Induk.",
  wrongFeedbackByOption: {
    bebas_singkat:
      "Singkatan bebas justru memecah baris saat digabung, seperti S. Pagu dan Sungai Pagu.",
    separate_server:
      "Tujuan Satu Data justru menghubungkan data lintas OPD agar dapat dipakai bersama.",
    only_bps_use:
      "Kode Referensi dipakai bersama oleh seluruh OPD Produsen Data dan Walidata, bukan tertutup.",
  },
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
    feedback: isCorrect
      ? question.rightFeedback
      : (question.wrongFeedbackByOption[selectedOptionId] ?? question.wrongFeedback),
    showWhy: isCorrect || attempts >= 2,
  };
}
