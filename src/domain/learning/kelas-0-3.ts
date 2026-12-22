export type CollectionMethod = "all" | "sample" | "records";

export interface MethodOption {
  readonly id: CollectionMethod;
  readonly label: string;
  readonly officialName: string;
  readonly explorerCaption: string;
  readonly counterLabel: string;
}

export interface RoleEntry {
  readonly method: string;
  readonly users: string;
}

export interface CasePrompt {
  readonly id: "case-1" | "case-2" | "case-3" | "case-4";
  readonly sector: string;
  readonly prompt: string;
  readonly answer: CollectionMethod;
  readonly rightWhy: string;
  readonly wrongWhy: Readonly<Record<CollectionMethod, string>>;
  readonly showsRoleTable?: boolean;
  readonly primaryNextLabel: string;
}

export interface ExplorerState {
  readonly activeMethod: CollectionMethod | null;
  readonly explored: readonly CollectionMethod[];
}

export interface CaseState {
  readonly selected: CollectionMethod | null;
  readonly checkedMethod: CollectionMethod | null;
  readonly attempts: number;
  readonly status: "idle" | "wrong" | "right";
  readonly whyOpen: boolean;
}

export const TOTAL_HOUSEHOLDS = 36;

export const SAMPLE_DOT_INDICES: readonly number[] = [1, 4, 8, 13, 17, 21, 24, 29, 32];

export const LESSON_03_TOTAL_STEPS = 5;

export const COLLECTION_METHODS: readonly MethodOption[] = [
  {
    id: "all",
    label: "Datangi semua",
    officialName: "Sensus",
    explorerCaption:
      "Setiap rumah tangga di wilayah ini didatangi satu per satu agar seluruh warga tercatat.",
    counterLabel: "rumah tangga didatangi",
  },
  {
    id: "sample",
    label: "Tanya sebagian",
    officialName: "Survei",
    explorerCaption:
      "Cukup 9 rumah tangga yang tersebar dipilih untuk memperkirakan kondisi seluruh 36 rumah tangga.",
    counterLabel: "rumah tangga ditanya",
  },
  {
    id: "records",
    label: "Ambil dari arsip",
    officialName: "Kompromin",
    explorerCaption:
      "Berkas yang sudah masuk di register layanan langsung dihimpun menjadi rekap. Cepat untuk data rutin, tetapi hanya mencakup yang tercatat di layanan tersebut.",
    counterLabel: "berkas di arsip layanan",
  },
];

export function getMethodBridgeLabel(officialName: string): string {
  const match = COLLECTION_METHODS.find((item) => item.officialName === officialName);
  return match ? `${match.officialName} (${match.label})` : officialName;
}

export const METHOD_ROLE_TABLE: readonly RoleEntry[] = [
  { method: "Sensus", users: "BPS" },
  { method: "Survei", users: "BPS dan OPD" },
  { method: "Kompromin", users: "BPS dan OPD" },
];

export const LESSON_03_CASES: readonly CasePrompt[] = [
  {
    id: "case-1",
    sector: "Ketenagakerjaan",
    prompt:
      "BPS perlu mengetahui jumlah seluruh warga usia kerja di Kabupaten Solok Selatan secara menyeluruh untuk setiap rumah tangga. Cara mana yang paling tepat?",
    answer: "all",
    rightWhy:
      "Kebutuhan datanya menyeluruh hingga setiap rumah tangga, sehingga pencacahan lengkap oleh BPS menjadi pilihan yang sesuai.",
    wrongWhy: {
      all: "",
      sample:
        "Menanya sebagian rumah tangga hanya menghasilkan perkiraan, sedangkan kebutuhan ini menuntut seluruh rumah tangga tercatat lengkap.",
      records:
        "Catatan administrasi layanan tidak selalu mencakup seluruh warga usia kerja di setiap rumah tangga, sehingga masih berisiko ada yang luput.",
    },
    primaryNextLabel: "Lanjut",
  },
  {
    id: "case-2",
    sector: "Perhubungan",
    prompt:
      "Dinas Perhubungan ingin mengetahui tingkat kepuasan penumpang angkutan umum di Solok Selatan. Penumpangnya ribuan, sedangkan waktu pengumpulan hanya 5 hari. Cara mana yang paling tepat?",
    answer: "sample",
    rightWhy:
      "Saat jumlah penumpang ribuan dan waktu hanya 5 hari, menanya sebagian penumpang secara terencana sudah mampu memperkirakan gambaran kepuasan.",
    wrongWhy: {
      all: "Mendatangi ribuan penumpang satu per satu sulit dituntaskan hanya dalam 5 hari pengumpulan.",
      sample: "",
      records:
        "Pendapat tentang kepuasan penumpang tidak otomatis tersimpan di buku layanan rutin dinas, sehingga tidak bisa sekadar ditarik dari berkas lama.",
    },
    primaryNextLabel: "Lanjut",
  },
  {
    id: "case-3",
    sector: "Kependudukan",
    prompt:
      "Dinas Kependudukan butuh jumlah akta kelahiran yang terbit bulan ini. Setiap kecamatan sudah mencatat setiap penerbitan pada register loket harian. Cara mana yang paling tepat?",
    answer: "records",
    rightWhy:
      "Setiap penerbitan sudah terekam rapi pada register loket kecamatan, sehingga tinggal dihimpun menjadi data bulanan.",
    wrongWhy: {
      all: "Mendatangi seluruh rumah tangga lagi akan mengulang pekerjaan padahal tiap penerbitan sudah tercatat di kantor kecamatan.",
      sample:
        "Menanya sebagian warga hanya memberi perkiraan, padahal jumlah lengkap penerbitan bulan ini sudah tersedia dan tidak perlu diperkirakan.",
      records: "",
    },
    primaryNextLabel: "Lanjut",
  },
  {
    id: "case-4",
    sector: "Pendidikan",
    prompt:
      "Kasus baru dari pendidikan: Dinas Pendidikan butuh jumlah sekolah yang memiliki perpustakaan aktif semester ini, dan laporan rutin sekolah sudah masuk ke dinas. Cara mana yang paling tepat?",
    answer: "records",
    rightWhy:
      "Laporan rutin sekolah merupakan catatan administrasi yang sudah masuk ke dinas, sehingga bisa langsung dihimpun menjadi data semester.",
    wrongWhy: {
      all: "Mendatangi ulang seluruh sekolah satu per satu menguras waktu padahal laporan rutin semester ini sudah ada di dinas.",
      sample:
        "Memilih sebagian sekolah hanya memberi perkiraan, bukan jumlah pasti dari laporan yang sebenarnya sudah lengkap terkumpul.",
      records: "",
    },
    showsRoleTable: true,
    primaryNextLabel: "Lihat ringkasan",
  },
];

const SAMPLE_SET = new Set<number>(SAMPLE_DOT_INDICES);

export function createInitialExplorerState(): ExplorerState {
  return {
    activeMethod: null,
    explored: [],
  };
}

export function exploreMethod(state: ExplorerState, method: CollectionMethod): ExplorerState {
  const explored = state.explored.includes(method) ? state.explored : [...state.explored, method];
  return {
    activeMethod: method,
    explored,
  };
}

export function isExplorerReady(state: ExplorerState): boolean {
  return COLLECTION_METHODS.every((item) => state.explored.includes(item.id));
}

export function createInitialCaseState(): CaseState {
  return {
    selected: null,
    checkedMethod: null,
    attempts: 0,
    status: "idle",
    whyOpen: false,
  };
}

export function selectCaseMethod(state: CaseState, method: CollectionMethod): CaseState {
  if (state.status !== "idle") return state;
  return {
    ...state,
    selected: method,
  };
}

export function submitCaseAnswer(state: CaseState, caseItem: CasePrompt): CaseState {
  if (state.status !== "idle" || state.selected === null) return state;
  if (state.selected === caseItem.answer) {
    return {
      ...state,
      checkedMethod: state.selected,
      status: "right",
      whyOpen: false,
    };
  }
  return {
    ...state,
    checkedMethod: state.selected,
    attempts: state.attempts + 1,
    status: "wrong",
    whyOpen: false,
  };
}

export function retryCase(state: CaseState): CaseState {
  if (state.status !== "wrong") return state;
  return {
    ...state,
    selected: null,
    status: "idle",
    whyOpen: false,
  };
}

export function shouldShowWhyButton(state: CaseState): boolean {
  return state.status === "right" || state.status === "wrong";
}

export function getCaseWhyText(state: CaseState, caseItem: CasePrompt): string | null {
  if (!shouldShowWhyButton(state)) return null;
  if (state.status === "right") return caseItem.rightWhy;
  if (state.checkedMethod === null) return null;
  return caseItem.wrongWhy[state.checkedMethod];
}

export function toggleCaseWhy(state: CaseState, caseItem: CasePrompt): CaseState {
  if (!getCaseWhyText(state, caseItem)) return state;
  return {
    ...state,
    whyOpen: !state.whyOpen,
  };
}

export function isDotActive(index: number, method: CollectionMethod | null): boolean {
  if (method === null) return false;
  if (method === "sample") return SAMPLE_SET.has(index);
  return true;
}

export function getMethodCounterValue(method: CollectionMethod | null): number {
  if (method === null) return 0;
  if (method === "sample") return SAMPLE_DOT_INDICES.length;
  return TOTAL_HOUSEHOLDS;
}
