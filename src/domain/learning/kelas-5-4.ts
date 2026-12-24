export const TOTAL_STEPS_5_4 = 4;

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

/** Keeps every pair already found, also after a tap on a row that is written the same. */
export function applyDiscoveryTap(inspectedCodes: readonly string[], code: string): readonly string[] {
  if (!MISMATCHED_KECAMATAN_CODES.includes(code) || inspectedCodes.includes(code)) return inspectedCodes;
  return [...inspectedCodes, code];
}

/** The rows whose names did not meet; the learner gives each a code from the reference list. */
export const PROBLEM_ROWS = SOLOK_SELATAN_KECAMATAN.filter((row) => !row.exactNameMatch);

/** What the chosen code would do to this row, or null when the code is the right one. */
export function describeCodeMistake(rowCode: string, chosenCode: string): string | null {
  if (chosenCode === rowCode) return null;
  const row = SOLOK_SELATAN_KECAMATAN.find((item) => item.code === rowCode);
  const other = SOLOK_SELATAN_KECAMATAN.find((item) => item.code === chosenCode);
  if (!row || !other) return null;
  return `Dengan kode ${chosenCode}, baris "${row.dinkesName}" akan menyatu dengan data ${other.officialName}.`;
}

export function hasCodedAllRows(codes: Readonly<Record<string, string>>): boolean {
  return PROBLEM_ROWS.every((row) => codes[row.code] === row.code);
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
  subprompt: "Kedua tabel memuat keempat isian di bawah. Pilih satu sebagai penghubung.",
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
      id: "rapi",
      label: "Agar ejaan di tabel tiap OPD terlihat rapi dan seragam di kantornya.",
    },
    {
      id: "kode_sendiri",
      label: "Agar tiap OPD bisa menyusun daftar kodenya sendiri dengan teratur.",
    },
    {
      id: "identitas_unik",
      label: "Agar satu objek dikenali sama oleh semua OPD saat data digabung.",
    },
    {
      id: "tanpa_periksa",
      label: "Agar isi tabel semua OPD pasti benar tanpa perlu diperiksa lagi.",
    },
  ],
  correctOptionId: "identitas_unik",
  rightFeedback:
    "Benar. Identitas unik memudahkan penggabungan data lintas OPD secara akurat.",
  wrongFeedback:
    "Alasan itu belum menjawab tujuan utama Kode Referensi dan Data Induk.",
  wrongFeedbackByOption: {
    rapi: "Tabel yang rapi belum tentu bisa digabung. Dua kantor bisa sama-sama rapi dengan ejaan berbeda.",
    kode_sendiri: "Kode buatan sendiri hanya dikenal di kantor itu, sehingga tabel OPD lain tidak bertemu.",
    tanpa_periksa: "Kode hanya menandai objeknya. Angka di baris itu tetap bisa salah.",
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
