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

/** Households that ever used the service: the archive does not know the other eight. */
export const RECORDED_DOT_INDICES: readonly number[] = Array.from(
  { length: TOTAL_HOUSEHOLDS },
  (_, index) => index
).filter((index) => ![2, 7, 11, 16, 20, 27, 30, 35].includes(index));

export const LESSON_03_TOTAL_STEPS = 6;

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
      "Berkas di register layanan langsung dihimpun menjadi rekap. Cepat, tetapi rumah tangga yang tidak pernah datang ke layanan tidak ikut terhitung.",
    counterLabel: "rumah tangga punya berkas di arsip",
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

export interface NamingItem {
  readonly id: string;
  readonly short: string;
  readonly text: string;
  readonly answer: CollectionMethod;
}

export type NamingPicks = Readonly<Record<string, CollectionMethod | undefined>>;

export const NAMING_PROMPT = "Apa nama resmi cara yang dipakai pada tiap pekerjaan ini?";

export const NAMING_ITEMS: readonly NamingItem[] = [
  {
    id: "puskesmas",
    short: "rekap Puskesmas",
    text: "Dinas Kesehatan menjumlahkan laporan bulanan yang dikirim Puskesmas.",
    answer: "records",
  },
  {
    id: "penduduk",
    short: "pencatatan penduduk",
    text: "BPS mencatat penduduk dari rumah ke rumah tanpa melewati satu rumah pun.",
    answer: "all",
  },
  {
    id: "umkm",
    short: "wawancara UMKM",
    text: "Dinas Koperasi mewawancarai 100 pelaku UMKM yang dipilih dari ribuan pelaku.",
    answer: "sample",
  },
];

export const NAMING_RIGHT_WHY =
  "Rekap bulanan dari laporan yang sudah masuk adalah Kompromin. Ini pekerjaan yang paling sering kamu lakukan di OPD.";

const NAMING_MEANING: Readonly<Record<CollectionMethod, string>> = {
  all: "Sensus berarti semua didatangi dan dicatat satu per satu.",
  sample: "Survei berarti hanya sebagian yang ditanya untuk memperkirakan semuanya.",
  records: "Kompromin berarti memakai catatan yang sudah ada di kantor.",
};

export function findWrongNames(picks: NamingPicks): readonly NamingItem[] {
  return NAMING_ITEMS.filter((item) => picks[item.id] !== item.answer);
}

/** What the chosen term would claim about the first wrong work, without naming the right term. */
export function getNamingWhy(picks: NamingPicks): string {
  const [first] = findWrongNames(picks);
  const chosen = first ? picks[first.id] : undefined;
  if (!first || !chosen) return NAMING_RIGHT_WHY;
  return `${NAMING_MEANING[chosen]} Cocokkan lagi dengan cerita ${first.short}.`;
}

export const LESSON_03_CASES: readonly CasePrompt[] = [
  {
    id: "case-1",
    sector: "Kependudukan",
    prompt:
      "BPS akan menghitung jumlah penduduk Kabupaten Solok Selatan. Tidak boleh ada satu orang pun yang terlewat. Cara mana yang paling tepat?",
    answer: "all",
    rightWhy:
      "Semua orang harus terhitung, jadi setiap rumah didatangi.",
    wrongWhy: {
      all: "",
      sample:
        "Kalau hanya sebagian rumah yang ditanya, hasilnya perkiraan. Jumlah penduduk yang pasti tidak diperoleh.",
      records:
        "Warga yang tidak pernah mengurus layanan tidak ada di arsip. Mereka akan hilang dari hitungan.",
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
    sector: "Kesehatan",
    prompt:
      "Kasus baru: Dinas Kesehatan ingin memperkirakan persentase balita yang sudah diimunisasi lengkap. Register Puskesmas hanya mencatat balita yang pernah datang. Cara mana yang paling tepat?",
    answer: "sample",
    rightWhy:
      "Register saja tidak cukup karena tidak semua balita tercatat. Bertanya ke sebagian keluarga yang dipilih dengan benar ikut menjangkau balita di luar register.",
    wrongWhy: {
      all: "Mendatangi semua rumah untuk satu perkiraan persentase menghabiskan tenaga dan waktu yang sangat besar.",
      sample: "",
      records:
        "Balita yang tidak pernah datang tidak ada di register. Persentase dari register saja bisa menyesatkan.",
    },
    showsRoleTable: true,
    primaryNextLabel: "Lanjut",
  },
];

const SAMPLE_SET = new Set<number>(SAMPLE_DOT_INDICES);
const RECORDED_SET = new Set<number>(RECORDED_DOT_INDICES);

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
  if (method === "records") return RECORDED_SET.has(index);
  return true;
}

export function getMethodCounterValue(method: CollectionMethod | null): number {
  if (method === null) return 0;
  if (method === "sample") return SAMPLE_DOT_INDICES.length;
  if (method === "records") return RECORDED_DOT_INDICES.length;
  return TOTAL_HOUSEHOLDS;
}
