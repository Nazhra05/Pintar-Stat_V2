import { requeueFirst } from "./practice-queue";

export const TOTAL_STEPS = 4;
export const LESSON_STORAGE_ID = "kelas-0-1";

export type BucketId = "mentah" | "ringkasan";
export type DiscoveryChoiceId = "bisa" | "belum";

export interface FeedbackMessage {
  readonly kind: "wrong" | "right" | "info";
  readonly label: string;
  readonly showWhy: boolean;
  readonly whyText: string;
}

export interface LicensingLogRow {
  readonly applicant: string;
  readonly kecamatan: string;
  readonly businessType: string;
}

export interface DiscoveryChoice {
  readonly id: DiscoveryChoiceId;
  readonly label: string;
}

export const DISCOVERY_LOG_ROWS: readonly LicensingLogRow[] = [
  { applicant: "Bpk. R", kecamatan: "Sangir", businessType: "Warung makan" },
  { applicant: "Ibu D", kecamatan: "Sungai Pagu", businessType: "Konveksi" },
  { applicant: "Bpk. A", kecamatan: "Koto Parik Gadang Diateh", businessType: "Bengkel motor" },
  { applicant: "Ibu S", kecamatan: "Sangir Jujuan", businessType: "Toko kelontong" },
  { applicant: "Bpk. M", kecamatan: "Pauh Duo", businessType: "Depot air minum" },
  { applicant: "Ibu N", kecamatan: "Sangir Batang Hari", businessType: "Kedai kopi" },
];

export const DISCOVERY_CHOICES: readonly DiscoveryChoice[] = [
  { id: "bisa", label: "Bisa, langsung terlihat" },
  { id: "belum", label: "Belum, masih catatan satu per satu" },
];

export function evaluateDiscoveryChoice(choice: DiscoveryChoiceId): FeedbackMessage {
  if (choice === "bisa") {
    return {
      kind: "info",
      label: "Perlu diolah dulu.",
      showWhy: true,
      whyText:
        "Daftar ini hanya memuat berkas harian satu per satu. Untuk tahu total izin usaha bulan ini, seluruh catatan harus dihimpun dan dihitung dulu.",
    };
  }

  return {
    kind: "info",
    label: "Pengamatan yang jeli.",
    showWhy: true,
    whyText:
      "Daftar ini memang masih berupa catatan per pemohon. Sebelum memberi gambaran bulanan, seluruh catatan harian perlu dihimpun dan diolah dulu.",
  };
}

export type TriagePreviewKind =
  | "hero_number"
  | "raw_weights"
  | "attendance_list"
  | "rank_list"
  | "single_stat"
  | "umkm_form";

export interface TriageCard {
  readonly id: string;
  readonly title: string;
  readonly shortLabel: string;
  readonly bucket: BucketId;
  readonly previewKind: TriagePreviewKind;
  readonly rightWhy: string;
  readonly wrongWhyNoSpoiler: string;
}

export const BUCKET_OPTIONS: readonly { readonly id: BucketId; readonly label: string }[] = [
  { id: "mentah", label: "Catatan mentah" },
  { id: "ringkasan", label: "Ringkasan" },
];

export const TRIAGE_CARDS: readonly TriageCard[] = [
  {
    id: "bibit-sangir",
    title: "Total penerima bantuan bibit di Sangir: 164 kelompok",
    shortLabel: "Total bantuan bibit (164)",
    bucket: "ringkasan",
    previewKind: "hero_number",
    rightWhy:
      "Angka 164 kelompok sudah merangkum seluruh catatan penerima bantuan bibit di Sangir menjadi satu gambaran.",
    wrongWhyNoSpoiler:
      "Ini bukan lagi catatan satu per satu tiap kelompok. Semua penerima sudah dihitung menjadi satu angka total.",
  },
  {
    id: "timbangan-gabah",
    title: "Struk timbangan gabah petani: 420 kg, 385 kg, 510 kg, 290 kg",
    shortLabel: "Struk timbangan gabah",
    bucket: "mentah",
    previewKind: "raw_weights",
    rightWhy:
      "Meski berisi angka kilogram, setiap baris masih berupa hasil timbangan per petani yang belum diolah.",
    wrongWhyNoSpoiler:
      "Deretan angka ini belum dihitung atau digabung. Kamu masih perlu mengolahnya agar tampak gambaran utuhnya.",
  },
  {
    id: "absen-rapat",
    title: "Daftar absen kehadiran peserta rapat pagi ini",
    shortLabel: "Daftar absen rapat",
    bucket: "mentah",
    previewKind: "attendance_list",
    rightWhy:
      "Setiap baris mencatat kehadiran satu peserta rapat secara langsung, belum dihitung menjadi total atau persentase.",
    wrongWhyNoSpoiler:
      "Daftar ini hanya merekam siapa saja yang hadir satu per satu, belum memberi gambaran total atau pola kehadiran.",
  },
  {
    id: "urutan-jalan",
    title: "Urutan kecamatan menurut banyaknya laporan jalan rusak bulan ini",
    shortLabel: "Urutan laporan jalan",
    bucket: "ringkasan",
    previewKind: "rank_list",
    rightWhy:
      "Walau tanpa angka jumlah, urutan ini lahir dari menghitung semua laporan jalan rusak per kecamatan lalu membandingkannya.",
    wrongWhyNoSpoiler:
      "Daftar ini bukan satu laporan jalan rusak. Semua laporan sudah dihitung per kecamatan lalu diurutkan.",
  },
  {
    id: "perbaikan-jalan",
    title: "Rata-rata lama perbaikan jalan kabupaten tahun ini: 18 hari",
    shortLabel: "Rata-rata perbaikan (18 hr)",
    bucket: "ringkasan",
    previewKind: "single_stat",
    rightWhy:
      "Rata-rata 18 hari berasal dari pengolahan banyak catatan durasi perbaikan jalan menjadi satu ukuran utama.",
    wrongWhyNoSpoiler:
      "Angka 18 hari tidak merekam satu ruas jalan saja. Ini hasil perhitungan gabungan dari berbagai pekerjaan jalan.",
  },
  {
    id: "formulir-umkm",
    title: "Formulir isian pendaftaran UMKM baru (Bpk. H)",
    shortLabel: "Formulir UMKM (Bpk. H)",
    bucket: "mentah",
    previewKind: "umkm_form",
    rightWhy:
      "Satu formulir ini menyimpan fakta awal milik satu pendaftar saja sebelum digabungkan dengan pendaftar lain.",
    wrongWhyNoSpoiler:
      "Formulir tunggal ini belum digabung atau diolah bersama pendaftar lain sehingga belum menggambarkan keseluruhan UMKM.",
  },
];

export interface TriageState {
  readonly queue: readonly string[];
  readonly placed: {
    readonly mentah: readonly string[];
    readonly ringkasan: readonly string[];
  };
  readonly missesByCard: Readonly<Record<string, number>>;
  readonly feedback: FeedbackMessage | null;
  readonly wrongAttemptTick: number;
}

export function createInitialTriageState(): TriageState {
  return {
    queue: TRIAGE_CARDS.map((card) => card.id),
    placed: {
      mentah: [],
      ringkasan: [],
    },
    missesByCard: {},
    feedback: null,
    wrongAttemptTick: 0,
  };
}

export const INITIAL_TRIAGE_STATE: TriageState = createInitialTriageState();

export function isTriageComplete(state: TriageState): boolean {
  return state.queue.length === 0;
}

export function getActiveTriageCard(state: TriageState): TriageCard | null {
  const activeId = state.queue[0];
  if (!activeId) return null;
  return TRIAGE_CARDS.find((card) => card.id === activeId) ?? null;
}

export function evaluateTriageDrop(state: TriageState, bucket: BucketId): TriageState {
  const card = getActiveTriageCard(state);
  if (!card) {
    return state;
  }

  if (card.bucket === bucket) {
    return {
      ...state,
      queue: state.queue.slice(1),
      placed: {
        mentah: bucket === "mentah" ? [...state.placed.mentah, card.id] : state.placed.mentah,
        ringkasan:
          bucket === "ringkasan" ? [...state.placed.ringkasan, card.id] : state.placed.ringkasan,
      },
      feedback: {
        kind: "right",
        label: "Tepat!",
        showWhy: true,
        whyText: card.rightWhy,
      },
    };
  }

  const nextMissCount = (state.missesByCard[card.id] ?? 0) + 1;
  return {
    ...state,
    queue: requeueFirst([...state.queue]),
    missesByCard: {
      ...state.missesByCard,
      [card.id]: nextMissCount,
    },
    feedback: {
      kind: "wrong",
      label: "Belum tepat.",
      showWhy: true,
      whyText: card.wrongWhyNoSpoiler,
    },
    wrongAttemptTick: state.wrongAttemptTick + 1,
  };
}

export interface VaccineTempLog {
  readonly day: string;
  readonly temp: string;
}

export const TRANSFER_LOGS: readonly VaccineTempLog[] = [
  { day: "Senin", temp: "4,2°C" },
  { day: "Selasa", temp: "4,5°C" },
  { day: "Rabu", temp: "3,9°C" },
  { day: "Kamis", temp: "4,1°C" },
  { day: "Jumat", temp: "4,4°C" },
  { day: "Sabtu", temp: "4,0°C" },
  { day: "Minggu", temp: "4,3°C" },
];

export const TRANSFER_CHOICES: readonly { readonly id: BucketId; readonly label: string }[] = [
  { id: "mentah", label: "Catatan mentah" },
  { id: "ringkasan", label: "Ringkasan" },
];

const TRANSFER_ANSWER: BucketId = "mentah";
const TRANSFER_RIGHT_WHY =
  "Meski penuh angka desimal, setiap baris masih merupakan rekaman suhu harian yang belum diolah menjadi rata-rata atau simpulan mingguan.";
const TRANSFER_WRONG_WHY_NO_SPOILER =
  "Baris suhu ini masih tercatat per hari apa adanya. Belum ada rata-rata, nilai tertinggi, atau rentang yang memadatkan tujuh hari tersebut.";

export interface TransferState {
  readonly selected: BucketId | null;
  readonly locked: boolean;
  readonly solved: boolean;
  readonly attempts: number;
  readonly feedback: FeedbackMessage | null;
}

export const INITIAL_TRANSFER_STATE: TransferState = {
  selected: null,
  locked: false,
  solved: false,
  attempts: 0,
  feedback: null,
};

export function selectTransferChoice(state: TransferState, choice: BucketId): TransferState {
  if (state.locked || state.solved) {
    return state;
  }
  return {
    ...state,
    selected: choice,
  };
}

export function submitTransfer(state: TransferState): TransferState {
  if (state.selected === null || state.locked || state.solved) {
    return state;
  }

  if (state.selected === TRANSFER_ANSWER) {
    return {
      ...state,
      locked: true,
      solved: true,
      attempts: state.attempts + 1,
      feedback: {
        kind: "right",
        label: "Tepat!",
        showWhy: true,
        whyText: TRANSFER_RIGHT_WHY,
      },
    };
  }

  const nextAttempts = state.attempts + 1;
  return {
    ...state,
    locked: true,
    solved: false,
    attempts: nextAttempts,
    feedback: {
      kind: "wrong",
      label: "Belum tepat.",
      showWhy: true,
      whyText: TRANSFER_WRONG_WHY_NO_SPOILER,
    },
  };
}

export function retryTransfer(state: TransferState): TransferState {
  if (state.solved) {
    return state;
  }
  return {
    ...state,
    selected: null,
    locked: false,
    feedback: null,
  };
}
