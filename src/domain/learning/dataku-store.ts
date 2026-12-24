import { useCallback, useSyncExternalStore } from "react";

export type DatakuSector =
  | "kesehatan"
  | "pendidikan"
  | "sosial"
  | "kependudukan"
  | "pertanian"
  | "pupr"
  | "kominfo"
  | "keluarga-berencana"
  | "perizinan"
  | "ketenagakerjaan"
  | "keuangan"
  | "perencanaan"
  | "umkm";

export interface StandarDataFields {
  readonly konsep: string;
  readonly definisi: string;
  readonly klasifikasi: string;
  readonly ukuran: string;
  readonly satuan: string;
}

export interface MetadataVariabelFields {
  readonly namaVariabel: string;
  readonly referensiWaktu: string;
  readonly tipeData: string;
  readonly aturanValidasi: string;
  readonly aksesUmum: "Ya" | "Tidak" | "";
}

export interface QualityCheckState {
  readonly akurasiChecked: boolean;
  readonly kelengkapanChecked: boolean;
  readonly kerahasiaanChecked: boolean;
  readonly formatTerbukaChecked: boolean;
}

export interface DatakuState {
  readonly sector: DatakuSector;
  readonly name: string;
  readonly producer: string;
  readonly schedule: string;
  readonly sampleUnit: string;
  readonly daftarDataFilled: boolean;
  readonly standarData: StandarDataFields;
  readonly metadataVariabel: MetadataVariabelFields;
  readonly qualityCheck: QualityCheckState;
  readonly packageSubmitted: boolean;
}

export const DATAKU_STORAGE_KEY = "pintar-stat:dataku";

// `producer` is the OPD name as registered on the server; 4.3 finds the agent's own dataset by it.
// The nine OPD of the trial use tables of the DDA (titles and column heads only).
export const DATAKU_SEEDS: Record<
  DatakuSector,
  Omit<
    DatakuState,
    "daftarDataFilled" | "standarData" | "metadataVariabel" | "qualityCheck" | "packageSubmitted"
  >
> = {
  kesehatan: {
    sector: "kesehatan",
    name: "Jumlah Balita dengan Berat Badan Kurang per Kecamatan",
    producer: "Dinas Kesehatan Kabupaten Solok Selatan",
    schedule: "Bulanan",
    sampleUnit: "anak",
  },
  pendidikan: {
    sector: "pendidikan",
    name: "Jumlah Siswa SD per Kecamatan",
    producer: "Dinas Pendidikan Kabupaten Solok Selatan",
    schedule: "Semesteran",
    sampleUnit: "siswa",
  },
  sosial: {
    sector: "sosial",
    name: "Jumlah Keluarga Penerima Bantuan Pangan per Kecamatan",
    producer: "Dinas Sosial Kabupaten Solok Selatan",
    schedule: "Triwulanan",
    sampleUnit: "keluarga",
  },
  kependudukan: {
    sector: "kependudukan",
    name: "Jumlah Kepemilikan Kartu Keluarga Menurut Kecamatan",
    producer: "Dinas Kependudukan dan Pencatatan Sipil Kabupaten Solok Selatan",
    schedule: "Semesteran",
    sampleUnit: "keluarga",
  },
  pertanian: {
    sector: "pertanian",
    name: "Luas Panen Jagung Menurut Kecamatan",
    producer: "Dinas Pertanian, Ketahanan Pangan dan Perikanan Kabupaten Solok Selatan",
    schedule: "Tahunan",
    sampleUnit: "hektare",
  },
  pupr: {
    sector: "pupr",
    name: "Panjang Jalan Rusak Ringan per Kecamatan",
    producer: "Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Solok Selatan",
    schedule: "Tahunan",
    sampleUnit: "km",
  },
  kominfo: {
    sector: "kominfo",
    name: "Jumlah Menara Komunikasi Menurut Kecamatan",
    producer: "Dinas Komunikasi dan Informatika Kabupaten Solok Selatan",
    schedule: "Tahunan",
    sampleUnit: "unit",
  },
  "keluarga-berencana": {
    sector: "keluarga-berencana",
    name: "Jumlah Peserta KB Baru Menurut Kecamatan",
    producer:
      "Dinas Pengendalian Penduduk, Keluarga Berencana, Pemberdayaan Perempuan dan Perlindungan Anak Kabupaten Solok Selatan",
    schedule: "Tahunan",
    sampleUnit: "orang",
  },
  perizinan: {
    sector: "perizinan",
    name: "Jumlah Izin Usaha yang Diterbitkan Menurut Jenis Izin",
    producer: "Dinas Penanaman Modal dan Pelayanan Terpadu Satu Pintu Kabupaten Solok Selatan",
    schedule: "Semesteran",
    sampleUnit: "dokumen",
  },
  ketenagakerjaan: {
    sector: "ketenagakerjaan",
    name: "Jumlah Pencari Kerja Terdaftar Menurut Pendidikan",
    producer: "Dinas Tenaga Kerja dan Transmigrasi Kabupaten Solok Selatan",
    schedule: "Tahunan",
    sampleUnit: "orang",
  },
  keuangan: {
    sector: "keuangan",
    name: "Realisasi Pendapatan Menurut Jenis Pendapatan",
    producer: "Badan Pengelolaan Keuangan Daerah Kabupaten Solok Selatan",
    schedule: "Tahunan",
    sampleUnit: "ribu rupiah",
  },
  perencanaan: {
    sector: "perencanaan",
    name: "Jarak ke Ibu Kota Kabupaten Menurut Kecamatan",
    producer: "Badan Perencanaan Pembangunan, Riset dan Inovasi Daerah Kabupaten Solok Selatan",
    schedule: "Tahunan",
    sampleUnit: "km",
  },
  umkm: {
    sector: "umkm",
    name: "Jumlah Usaha Mikro, Kecil, dan Menengah Menurut Kecamatan",
    producer:
      "Dinas Perindustrian, Perdagangan, Koperasi, Usaha Kecil dan Menengah Kabupaten Solok Selatan",
    schedule: "Tahunan",
    sampleUnit: "unit",
  },
};

// `pertanian`, `perizinan` and `ketenagakerjaan` are entries of the Standar Data Statistik Nasional 2025
// (ms-sds.apps.bps.go.id/sds, read 2026-12-23). No entry was found for the others: example wording.
const SECTOR_STANDAR_PRESETS: Record<DatakuSector, StandarDataFields> = {
  kesehatan: {
    konsep: "Balita dengan berat badan kurang",
    definisi: "Anak usia 0 sampai 59 bulan dengan berat badan menurut umur di bawah ambang standar gizi pada bulan pelaporan.",
    klasifikasi: "Kelompok umur: 0-11 bulan, 12-23 bulan, 24-59 bulan",
    ukuran: "Total",
    satuan: "anak",
  },
  pendidikan: {
    konsep: "Siswa Sekolah Dasar",
    definisi: "Peserta didik aktif yang terdaftar pada satuan pendidikan SD negeri maupun swasta pada awal semester berjalan.",
    klasifikasi: "Status sekolah: Negeri, Swasta",
    ukuran: "Total",
    satuan: "siswa",
  },
  sosial: {
    konsep: "Keluarga penerima bantuan pangan",
    definisi: "Keluarga yang tercatat menerima penyaluran bantuan pangan daerah sesuai daftar penetapan triwulan berjalan.",
    klasifikasi: "Jenis bantuan: Beras, Paket Pangan Pokok",
    ukuran: "Total",
    satuan: "keluarga",
  },
  kependudukan: {
    konsep: "Kepemilikan kartu keluarga",
    definisi: "Keluarga berdomisili di Solok Selatan yang sudah memiliki kartu keluarga terbitan Dukcapil pada akhir semester.",
    klasifikasi: "Kecamatan",
    ukuran: "Total",
    satuan: "keluarga",
  },
  pertanian: {
    konsep: "panen",
    definisi: "luas area tanaman yang telah diambil hasilnya setelah tanaman tersebut cukup umur",
    klasifikasi: "wilayah",
    ukuran: "luas",
    satuan: "meter persegi",
  },
  pupr: {
    konsep: "Jalan rusak ringan",
    definisi: "Ruas jalan kewenangan kabupaten dengan kerusakan permukaan ringan namun masih dapat dilalui kendaraan roda empat.",
    klasifikasi: "Kondisi jalan: Baik, Sedang, Rusak Ringan, Rusak Berat",
    ukuran: "Panjang",
    satuan: "km",
  },
  kominfo: {
    konsep: "Menara komunikasi",
    definisi: "Bangunan khusus untuk perangkat telekomunikasi yang berdiri di Solok Selatan pada akhir tahun pelaporan, baik aktif maupun tidak aktif.",
    klasifikasi: "Status: Aktif, Tidak Aktif",
    ukuran: "Total",
    satuan: "unit",
  },
  "keluarga-berencana": {
    konsep: "Peserta KB baru",
    definisi: "Peserta yang pertama kali memakai alat kontrasepsi dalam tahun pelaporan, tidak termasuk peserta yang berganti cara.",
    klasifikasi: "Jenis kontrasepsi: Spiral, Media Operasi, Implan, Suntik, Pil",
    ukuran: "Total",
    satuan: "orang",
  },
  perizinan: {
    konsep: "izin usaha",
    definisi: "banyaknya persetujuan berupa dokumen legal yang diberikan kepada pelaku usaha untuk memulai dan menjalankan kegiatan usaha pada bidang tertentu yang telah disahkan dan diterbitkan oleh instansi yang berwenang",
    klasifikasi: "wilayah",
    ukuran: "total",
    satuan: "dokumen",
  },
  ketenagakerjaan: {
    konsep: "pencari kerja",
    definisi: "banyaknya orang yang sedang menganggur dan mencari pekerjaan maupun yang sudah bekerja tetapi ingin pindah atau alih pekerjaan, dengan mendaftarkan diri kepada pelaksana penempatan tenaga kerja atau secara langsung melamar pekerjaan kepada pemberi kerja",
    klasifikasi: "jenis kelamin; status disabilitas; wilayah",
    ukuran: "total",
    satuan: "orang",
  },
  keuangan: {
    konsep: "Realisasi pendapatan daerah",
    definisi: "Uang yang benar-benar diterima kas daerah Solok Selatan selama satu tahun anggaran, bukan angka target.",
    klasifikasi: "Jenis pendapatan: Pendapatan Asli Daerah, Pendapatan Transfer, Lain-lain Pendapatan yang Sah",
    ukuran: "Nilai",
    satuan: "ribu rupiah",
  },
  perencanaan: {
    konsep: "Jarak ke ibu kota kabupaten",
    definisi: "Panjang jalan yang ditempuh dari kantor camat ke ibu kota kabupaten melalui rute darat terpendek.",
    klasifikasi: "Kecamatan",
    ukuran: "Jarak",
    satuan: "km",
  },
  umkm: {
    konsep: "Usaha mikro, kecil, dan menengah",
    definisi: "Usaha perorangan atau badan usaha skala mikro, kecil, atau menengah yang beroperasi di Solok Selatan pada akhir tahun pelaporan.",
    klasifikasi: "Skala usaha: Mikro, Kecil, Menengah",
    ukuran: "Total",
    satuan: "unit",
  },
};

const SECTOR_METADATA_PRESETS: Record<DatakuSector, MetadataVariabelFields> = {
  kesehatan: {
    namaVariabel: "jumlah_balita_bb_kurang",
    referensiWaktu: "Bulan pelaporan",
    tipeData: "Numerik (bilangan bulat)",
    aturanValidasi: "Nilai >= 0, sel kosong wajib diberi catatan",
    aksesUmum: "Ya",
  },
  pendidikan: {
    namaVariabel: "jumlah_siswa_sd",
    referensiWaktu: "Akhir semester",
    tipeData: "Numerik (bilangan bulat)",
    aturanValidasi: "Nilai >= 0, sel kosong wajib diberi catatan",
    aksesUmum: "Ya",
  },
  sosial: {
    namaVariabel: "jumlah_keluarga_penerima_pangan",
    referensiWaktu: "Triwulan berjalan",
    tipeData: "Numerik (bilangan bulat)",
    aturanValidasi: "Nilai >= 0, sel kosong wajib diberi catatan",
    aksesUmum: "Ya",
  },
  kependudukan: {
    namaVariabel: "jumlah_kepemilikan_kk",
    referensiWaktu: "Akhir semester",
    tipeData: "Numerik (bilangan bulat)",
    aturanValidasi: "Nilai >= 0, sel kosong wajib diberi catatan",
    aksesUmum: "Ya",
  },
  pertanian: {
    namaVariabel: "luas_panen_jagung",
    referensiWaktu: "Tahun berjalan",
    tipeData: "Numerik (desimal)",
    aturanValidasi: "Nilai >= 0, sel kosong wajib diberi catatan",
    aksesUmum: "Ya",
  },
  pupr: {
    namaVariabel: "panjang_jalan_rusak_ringan",
    referensiWaktu: "Tahun berjalan",
    tipeData: "Numerik (desimal)",
    aturanValidasi: "Nilai >= 0, sel kosong wajib diberi catatan",
    aksesUmum: "Ya",
  },
  kominfo: {
    namaVariabel: "jumlah_menara",
    referensiWaktu: "Tahun berjalan",
    tipeData: "Numerik (bilangan bulat)",
    aturanValidasi: "Nilai >= 0, sel kosong wajib diberi catatan",
    aksesUmum: "Ya",
  },
  "keluarga-berencana": {
    namaVariabel: "jumlah_peserta_kb_baru",
    referensiWaktu: "Tahun berjalan",
    tipeData: "Numerik (bilangan bulat)",
    aturanValidasi: "Nilai >= 0, sel kosong wajib diberi catatan",
    aksesUmum: "Ya",
  },
  perizinan: {
    namaVariabel: "jumlah_izin_usaha",
    referensiWaktu: "Akhir semester",
    tipeData: "Numerik (bilangan bulat)",
    aturanValidasi: "Nilai >= 0, sel kosong wajib diberi catatan",
    aksesUmum: "Ya",
  },
  ketenagakerjaan: {
    namaVariabel: "jumlah_pencari_kerja",
    referensiWaktu: "Tahun berjalan",
    tipeData: "Numerik (bilangan bulat)",
    aturanValidasi: "Nilai >= 0, sel kosong wajib diberi catatan",
    aksesUmum: "Ya",
  },
  keuangan: {
    namaVariabel: "realisasi_pendapatan",
    referensiWaktu: "Tahun berjalan",
    tipeData: "Numerik (desimal)",
    aturanValidasi: "Nilai >= 0, sel kosong wajib diberi catatan",
    aksesUmum: "Ya",
  },
  perencanaan: {
    namaVariabel: "jarak_ke_ibu_kota",
    referensiWaktu: "Tahun berjalan",
    tipeData: "Numerik (desimal)",
    aturanValidasi: "Nilai >= 0, sel kosong wajib diberi catatan",
    aksesUmum: "Ya",
  },
  umkm: {
    namaVariabel: "jumlah_umkm",
    referensiWaktu: "Tahun berjalan",
    tipeData: "Numerik (bilangan bulat)",
    aturanValidasi: "Nilai >= 0, sel kosong wajib diberi catatan",
    aksesUmum: "Ya",
  },
};

export const EMPTY_STANDAR_DATA: StandarDataFields = {
  konsep: "",
  definisi: "",
  klasifikasi: "",
  ukuran: "",
  satuan: "",
};

export const EMPTY_METADATA_VARIABEL: MetadataVariabelFields = {
  namaVariabel: "",
  referensiWaktu: "",
  tipeData: "",
  aturanValidasi: "",
  aksesUmum: "",
};

export const EMPTY_QUALITY_CHECK: QualityCheckState = {
  akurasiChecked: false,
  kelengkapanChecked: false,
  kerahasiaanChecked: false,
  formatTerbukaChecked: false,
};

export const DEFAULT_DATAKU: DatakuState = {
  ...DATAKU_SEEDS.kesehatan,
  schedule: "",
  daftarDataFilled: false,
  standarData: EMPTY_STANDAR_DATA,
  metadataVariabel: EMPTY_METADATA_VARIABEL,
  qualityCheck: EMPTY_QUALITY_CHECK,
  packageSubmitted: false,
};

function isDatakuSector(value: unknown): value is DatakuSector {
  return (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(DATAKU_SEEDS, value)
  );
}

function readString(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim().length > 0 ? value : fallback;
}

function readStandarField(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

export function getSectorStandarPresets(sector: DatakuSector): StandarDataFields {
  return { ...SECTOR_STANDAR_PRESETS[sector] };
}

export function getSectorMetadataPresets(sector: DatakuSector): MetadataVariabelFields {
  return { ...SECTOR_METADATA_PRESETS[sector] };
}

function readAksesUmum(value: unknown): MetadataVariabelFields["aksesUmum"] {
  return value === "Ya" || value === "Tidak" ? value : "";
}

export function serializeDataku(state: DatakuState): string {
  return JSON.stringify(state);
}

export function parseDataku(raw: string | null): DatakuState {
  if (!raw) return DEFAULT_DATAKU;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return DEFAULT_DATAKU;
    }
    const obj = parsed as Record<string, unknown>;
    const sector = isDatakuSector(obj.sector) ? obj.sector : null;
    if (!sector) {
      return DEFAULT_DATAKU;
    }
    const rawStandar =
      obj.standarData && typeof obj.standarData === "object" && !Array.isArray(obj.standarData)
        ? (obj.standarData as Record<string, unknown>)
        : {};
    const rawMetadata =
      obj.metadataVariabel &&
      typeof obj.metadataVariabel === "object" &&
      !Array.isArray(obj.metadataVariabel)
        ? (obj.metadataVariabel as Record<string, unknown>)
        : {};
    const rawQuality =
      obj.qualityCheck && typeof obj.qualityCheck === "object" && !Array.isArray(obj.qualityCheck)
        ? (obj.qualityCheck as Record<string, unknown>)
        : {};

    const sectorSeed = DATAKU_SEEDS[sector];
    const schedule =
      typeof obj.schedule === "string"
        ? obj.schedule
        : obj.daftarDataFilled === true
          ? sectorSeed.schedule
          : "";

    return {
      sector,
      name: readString(obj.name, sectorSeed.name),
      producer: readString(obj.producer, sectorSeed.producer),
      schedule,
      sampleUnit: readString(obj.sampleUnit, sectorSeed.sampleUnit),
      daftarDataFilled: obj.daftarDataFilled === true,
      standarData: {
        konsep: readStandarField(rawStandar.konsep, DEFAULT_DATAKU.standarData.konsep),
        definisi: readStandarField(rawStandar.definisi, DEFAULT_DATAKU.standarData.definisi),
        klasifikasi: readStandarField(
          rawStandar.klasifikasi,
          DEFAULT_DATAKU.standarData.klasifikasi
        ),
        ukuran: readStandarField(rawStandar.ukuran, DEFAULT_DATAKU.standarData.ukuran),
        satuan: readStandarField(rawStandar.satuan, DEFAULT_DATAKU.standarData.satuan),
      },
      metadataVariabel: {
        namaVariabel: readStandarField(rawMetadata.namaVariabel, EMPTY_METADATA_VARIABEL.namaVariabel),
        referensiWaktu: readStandarField(
          rawMetadata.referensiWaktu,
          EMPTY_METADATA_VARIABEL.referensiWaktu
        ),
        tipeData: readStandarField(rawMetadata.tipeData, EMPTY_METADATA_VARIABEL.tipeData),
        aturanValidasi: readStandarField(
          rawMetadata.aturanValidasi,
          EMPTY_METADATA_VARIABEL.aturanValidasi
        ),
        aksesUmum: readAksesUmum(rawMetadata.aksesUmum),
      },
      qualityCheck: {
        akurasiChecked: rawQuality.akurasiChecked === true,
        kelengkapanChecked: rawQuality.kelengkapanChecked === true,
        kerahasiaanChecked: rawQuality.kerahasiaanChecked === true,
        formatTerbukaChecked: rawQuality.formatTerbukaChecked === true,
      },
      packageSubmitted: obj.packageSubmitted === true,
    };
  } catch {
    return DEFAULT_DATAKU;
  }
}

let cachedRaw: string | null | undefined;
let cachedSnapshot: DatakuState = DEFAULT_DATAKU;
const datakuListeners = new Set<() => void>();
// Set when the browser refuses to store: the snapshot in memory then holds for this visit.
let storageBlocked = false;

function readRawFromStorage(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(DATAKU_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function readDataku(): DatakuState {
  if (storageBlocked) return cachedSnapshot;
  const raw = readRawFromStorage();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedSnapshot = parseDataku(raw);
  }
  return cachedSnapshot;
}

export function writeDataku(next: DatakuState): void {
  const raw = serializeDataku(next);
  cachedRaw = raw;
  cachedSnapshot = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(DATAKU_STORAGE_KEY, raw);
      storageBlocked = false;
    } catch {
      storageBlocked = true;
    }
  }
  datakuListeners.forEach((listener) => listener());
}

function subscribeDataku(callback: () => void) {
  datakuListeners.add(callback);
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === DATAKU_STORAGE_KEY) {
      cachedRaw = undefined;
      callback();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    datakuListeners.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

export function useDataku(): readonly [DatakuState, (next: DatakuState) => void] {
  const state = useSyncExternalStore(subscribeDataku, readDataku, () => DEFAULT_DATAKU);
  const update = useCallback((next: DatakuState) => {
    writeDataku(next);
  }, []);
  return [state, update] as const;
}

/** Whether this browser holds a Dataku the learner chose; without one `useDataku` returns the example. */
export function useHasDataku(): boolean {
  return useSyncExternalStore(
    subscribeDataku,
    () => storageBlocked || readRawFromStorage() !== null,
    () => true
  );
}
