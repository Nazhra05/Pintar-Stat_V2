import {
  DATAKU_SEEDS,
  EMPTY_METADATA_VARIABEL,
  EMPTY_QUALITY_CHECK,
  EMPTY_STANDAR_DATA,
  type DatakuSector,
  type DatakuState,
} from "./dataku-store";

/** Choosing a Dataku and its schedule. Used by 4.2, and by 0.4 for the figures of the own office. */

const REJECTED_NAME_PHRASES = new Set([
  "data laporan",
  "data sekolah",
  "laporan",
  "belum diisi",
  "kosong",
  "tidak ada",
]);

function hasRepeatingCharsOnly(text: string): boolean {
  const letters = text.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (letters.length === 0) return true;
  return new Set(letters).size < 2;
}

const MIN_DATAKU_NAME_LENGTH = 5;

export const DATAKU_SECTOR_ORDER: readonly DatakuSector[] = [
  "kesehatan",
  "pendidikan",
  "sosial",
  "kependudukan",
  "pertanian",
  "pupr",
  "kominfo",
  "keluarga-berencana",
  "perizinan",
  "ketenagakerjaan",
  "keuangan",
  "perencanaan",
  "umkm",
];

export const SECTOR_LABELS: Record<DatakuSector, string> = {
  kesehatan: "Kesehatan",
  pendidikan: "Pendidikan",
  sosial: "Sosial",
  kependudukan: "Kependudukan",
  pertanian: "Pertanian",
  pupr: "PUPR",
  kominfo: "Komunikasi dan Informatika",
  "keluarga-berencana": "Keluarga Berencana",
  perizinan: "Perizinan Usaha",
  ketenagakerjaan: "Tenaga Kerja",
  keuangan: "Keuangan Daerah",
  perencanaan: "Perencanaan Daerah",
  umkm: "UMKM",
};

/** The dataset of the agent's own OPD, or null when that OPD has none or the learner is of no OPD. */
export function findOwnSector(opdName: string | null): DatakuSector | null {
  return DATAKU_SECTOR_ORDER.find((sector) => DATAKU_SEEDS[sector].producer === opdName) ?? null;
}

export function isValidDatakuName(name: string): boolean {
  const normalized = name.trim().replace(/\s+/g, " ");
  if (normalized.length < MIN_DATAKU_NAME_LENGTH) return false;
  if (hasRepeatingCharsOnly(normalized)) return false;
  if (REJECTED_NAME_PHRASES.has(normalized.toLowerCase())) return false;
  return true;
}

/** A fresh Dataku. It replaces everything the learner filled in before (see hasDatakuWork). */
export function buildDatakuSelection(sector: DatakuSector): DatakuState {
  return {
    ...DATAKU_SEEDS[sector],
    schedule: "",
    daftarDataFilled: false,
    standarData: EMPTY_STANDAR_DATA,
    metadataVariabel: EMPTY_METADATA_VARIABEL,
    qualityCheck: EMPTY_QUALITY_CHECK,
  };
}

/** True when choosing another dataset would erase something the learner wrote. */
export function hasDatakuWork(dataku: DatakuState): boolean {
  const written = [...Object.values(dataku.standarData), ...Object.values(dataku.metadataVariabel)];
  return (
    dataku.daftarDataFilled ||
    dataku.name.trim() !== DATAKU_SEEDS[dataku.sector].name ||
    written.some((value) => value.trim().length > 0) ||
    Object.values(dataku.qualityCheck).some(Boolean)
  );
}

export function buildDatakuRenamed(
  current: DatakuState,
  name: string
): DatakuState {
  return {
    ...current,
    name,
  };
}

/** Real update frequencies, most frequent first. The last one has no period. */
export const SCHEDULE_CHIPS = [
  "Harian",
  "Mingguan",
  "Bulanan",
  "Triwulanan",
  "Semesteran",
  "Tahunan",
  "Sesuai permintaan",
] as const;

export type ScheduleChip = (typeof SCHEDULE_CHIPS)[number];

/** How the figures of a dataset come into being, said as work and not as a frequency. */
export const DATA_SOURCE_OPTIONS: readonly { readonly schedule: ScheduleChip; readonly label: string }[] = [
  { schedule: "Tahunan", label: "Dikumpulkan sekali di akhir tahun" },
  { schedule: "Bulanan", label: "Direkap dari laporan yang masuk tiap akhir bulan" },
  { schedule: "Sesuai permintaan", label: "Baru dihitung kalau ada yang meminta" },
  { schedule: "Semesteran", label: "Didata dua kali setahun" },
  { schedule: "Harian", label: "Dicatat dan dijumlahkan tiap hari kerja" },
  { schedule: "Triwulanan", label: "Dihitung setelah kegiatan yang berjalan tiap tiga bulan" },
  { schedule: "Mingguan", label: "Direkap tiap akhir pekan kerja" },
];

/** What goes wrong when the chosen schedule does not follow how the figures are made, or null when it fits. */
export function describeScheduleMismatch(madeEvery: ScheduleChip | null, schedule: string): string | null {
  const chosen = SCHEDULE_CHIPS.find((chip) => chip === schedule);
  if (!madeEvery || !chosen || chosen === madeEvery) return null;
  if (madeEvery === "Sesuai permintaan") {
    return "Angka ini baru ada saat diminta. Pada jadwal tetap, kamu akan sering tidak punya angka baru untuk dikirim.";
  }
  if (chosen === "Sesuai permintaan") {
    return "Angka barumu datang secara rutin. Dengan jadwal ini, angkanya baru diperbarui kalau ada yang meminta.";
  }
  return SCHEDULE_CHIPS.indexOf(chosen) < SCHEDULE_CHIPS.indexOf(madeEvery)
    ? "Jadwal ini lebih sering daripada angka barunya ada. Sebagian pembaruan hanya akan berisi angka lama."
    : "Jadwal ini lebih jarang daripada angka barunya ada. Angka yang sudah jadi akan tertahan lama.";
}
