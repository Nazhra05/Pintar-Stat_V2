export const TOTAL_STEPS = 5;

export interface RouteCard {
  readonly id: string;
  readonly label: string;
  readonly correctRoute: string;
  readonly rightWhy: string;
  readonly wrongWhyHint: string;
}

export interface RouteEvaluation {
  readonly isCorrect: boolean;
  readonly feedbackText: string;
}

export interface ChoiceOption {
  readonly id: string;
  readonly label: string;
  readonly isCorrect: boolean;
  readonly explanation: string;
}

export interface ChoiceEvaluation {
  readonly isCorrect: boolean;
  readonly explanation: string;
}

export interface RomantikStage {
  readonly id: string;
  readonly order: 1 | 2 | 3 | 4;
  readonly label: string;
  readonly rightWhy: string;
  readonly wrongWhy: string;
}

export interface SequencePickEvaluation {
  readonly isCorrect: boolean;
  readonly nextPlacedCount: number;
  readonly expectedOrder: number;
  readonly feedbackText: string;
}

export interface TerritoryBriefRow {
  readonly label: string;
  readonly value: string;
}

export const ACTIVITY_CARDS: readonly RouteCard[] = [
  {
    id: "survei-puskesmas",
    label: "Survei Kepuasan Layanan Puskesmas ke 300 warga",
    correctRoute: "bps",
    rightWhy:
      "Survei ke 300 warga merupakan kegiatan statistik sektoral baru, sehingga rancangannya diberitahukan ke BPS lewat ROMANTIK sebelum pengumpulan data dimulai.",
    wrongWhyHint:
      "Bayangkan jika dinas lain juga sedang menyurvei warga yang sama. Apakah kegiatan ini sekadar catatan rutin kantor atau menghasilkan data statistik sektoral?",
  },
  {
    id: "daftar-hadir",
    label: "Daftar hadir rapat internal bulanan dinas",
    correctRoute: "internal",
    rightWhy:
      "Daftar hadir rapat hanya catatan administrasi internal kantor, bukan kegiatan statistik sektoral yang memerlukan rekomendasi BPS.",
    wrongWhyHint:
      "Perhatikan tujuan pencatatannya. Apakah kegiatan ini dirancang sebagai pengumpulan data statistik untuk perencanaan pembangunan atau hanya arsip rapat kantor?",
  },
  {
    id: "survei-kopi",
    label: "Survei Ekonomi Petani Kopi di 7 Kecamatan",
    correctRoute: "bps",
    rightWhy:
      "Survei ekonomi lintas 7 kecamatan ini termasuk statistik sektoral baru, sehingga rancangannya perlu diperiksa BPS agar tidak duplikasi dan hasilnya dapat dipertanggungjawabkan.",
    wrongWhyHint:
      "Kegiatan ini mengumpulkan data primer dari lapangan di banyak kecamatan. Pikirkan risiko duplikasi jika kegiatan seperti ini berjalan tanpa pemeriksaan rancangan.",
  },
  {
    id: "inventaris-kursi",
    label: "Catatan inventaris kursi ruang rapat",
    correctRoute: "internal",
    rightWhy:
      "Mencatat jumlah kursi ruang rapat adalah urusan pengelolaan sarana kantor sehari-hari, bukan rancangan kegiatan statistik sektoral.",
    wrongWhyHint:
      "Lihat objek yang dicatat: hanya kursi di ruang rapat dinas. Apakah kegiatan ini membutuhkan pemeriksaan metode statistik dan pencegahan duplikasi survei?",
  },
];

/** Last screen: ROMANTIK controls the plan beforehand, metadata reports the activity (BPS, 2026-12-24). */
export const DOCUMENT_CARDS: readonly RouteCard[] = [
  {
    id: "jadwal-nyata",
    label: "Mencatat jadwal sebenarnya setelah petugas selesai di lapangan",
    correctRoute: "metadata",
    rightWhy:
      "Metadata melaporkan kegiatan apa adanya, dari awal sampai akhir, supaya pemakai tahu bagaimana datanya dihasilkan.",
    wrongWhyHint: "Petugas sudah selesai di lapangan. Masih adakah rancangan yang bisa dicegah kesalahannya?",
  },
  {
    id: "periksa-metode",
    label: "Meminta BPS memeriksa metode sebelum petugas turun",
    correctRoute: "romantik",
    rightWhy:
      "ROMANTIK adalah kontrol di awal: BPS memastikan rancangan sesuai prosedur sebelum kegiatan berjalan.",
    wrongWhyHint: "Lihat waktunya: petugas belum turun, jadi belum ada kegiatan yang bisa dilaporkan.",
  },
  {
    id: "cek-serupa",
    label: "Memastikan belum ada OPD lain yang membuat survei serupa",
    correctRoute: "romantik",
    rightWhy: "Survei ganda hanya bisa dicegah sebelum dimulai, lewat pemeriksaan rancangan.",
    wrongWhyHint: "Kalau baru diketahui setelah survei selesai, biayanya sudah terpakai. Kapan ini harus dipastikan?",
  },
  {
    id: "arti-kolom",
    label: "Menjelaskan arti setiap kolom kepada pemakai data",
    correctRoute: "metadata",
    rightWhy: "Pemakai data membaca metadata untuk memahami isi tabel tanpa harus bertanya ke OPD.",
    wrongWhyHint: "Lihat siapa yang memerlukannya: pemeriksa rancangan, atau orang yang memakai hasilnya?",
  },
];

export const TIMING_OPTIONS: readonly ChoiceOption[] = [
  {
    id: "after-publish",
    label: "Setelah hasil survei selesai dipublikasikan, agar BPS bisa menambahkan nomor arsip.",
    isCorrect: false,
    explanation:
      "Bila baru diberitahukan setelah terbit, rancangan survei tidak sempat diperiksa dan duplikasi dengan kegiatan lain sudah terlanjur terjadi.",
  },
  {
    id: "during-interview",
    label: "Saat wawancara di lapangan sedang berjalan, supaya tim bisa mengubah kuota responden.",
    isCorrect: false,
    explanation:
      "Ketika pengumpulan data sudah berjalan, metode dan populasi sudah dipakai sehingga pemeriksaan awal tidak bisa mencegah tumpang tindih.",
  },
  {
    id: "before-collection",
    label:
      "Sebelum pengumpulan data dimulai, agar rancangan diperiksa dan menghindari duplikasi kegiatan statistik.",
    isCorrect: true,
    explanation:
      "Pemberitahuan sebelum pengumpulan data memberi ruang bagi walidata dan BPS untuk memeriksa kelayakan rancangan serta menghindari duplikasi kegiatan statistik.",
  },
  {
    id: "end-of-year",
    label: "Di akhir tahun anggaran bersama laporan keuangan, bila masih ada sisa dana kegiatan.",
    isCorrect: false,
    explanation:
      "Laporan keuangan akhir tahun hanya mencatat belanja anggaran, bukan memastikan rancangan survei layak secara teknis dan bebas duplikasi sejak awal.",
  },
];

export const ROMANTIK_STAGES: readonly RomantikStage[] = [
  {
    id: "cek-duplikasi",
    order: 1,
    label: "Cek duplikasi dan isi formulir di ROMANTIK",
    rightWhy:
      "Produsen data memulai dengan mengecek duplikasi secara mandiri lalu mengisi formulir rancangan kegiatan statistik di aplikasi ROMANTIK melalui PST BPS.",
    wrongWhy:
      "Posisi ini belum sesuai dengan tahap tersebut. Pertimbangkan siapa yang harus mengawali pengajuan sebelum pihak lain dapat memeriksanya.",
  },
  {
    id: "walidata-periksa",
    order: 2,
    label: "Walidata memeriksa duplikasi kegiatan",
    rightWhy:
      "Formulir yang dikirim diteruskan ke walidata untuk memeriksa ada tidaknya duplikasi pada tujuan, data, wilayah, metode, populasi, dan jadwal.",
    wrongWhy:
      "Posisi ini belum cocok untuk tahap tersebut. Pikirkan pemeriksaan awal apa yang memastikan tidak ada kegiatan serupa sebelum diteruskan ke BPS.",
  },
  {
    id: "bps-rekomendasi",
    order: 3,
    label: "BPS memeriksa rancangan dan menerbitkan rekomendasi",
    rightWhy:
      "Setelah disetujui walidata, unit kerja BPS meneliti kelayakan teknis rancangan dan menerbitkan surat rekomendasi kegiatan statistik.",
    wrongWhy:
      "Posisi ini belum tepat untuk tahap tersebut. Pastikan kapan penilaian kelayakan rancangan dilakukan terhadap pemeriksaan awal dan pelaksanaan lapangan.",
  },
  {
    id: "jalankan-serahkan",
    order: 4,
    label: "Jalankan survei lalu serahkan hasil dan metadata",
    rightWhy:
      "Survei dilaksanakan sesuai rekomendasi BPS, kemudian hasil kegiatan beserta metadata statistik diserahkan kembali kepada BPS.",
    wrongWhy:
      "Posisi ini belum tepat untuk tahap tersebut. Pikirkan apakah pengumpulan data dan penyerahan hasil dapat dilakukan sebelum proses pemeriksaan selesai.",
  },
];

const ROMANTIK_SCRAMBLED_IDS: readonly string[] = [
  "bps-rekomendasi",
  "jalankan-serahkan",
  "walidata-periksa",
  "cek-duplikasi",
];

export const TERRITORY_BRIEF: readonly TerritoryBriefRow[] = [
  { label: "Penyelenggara", value: "Dinas Pertanian Kabupaten Solok Selatan" },
  { label: "Cakupan wilayah", value: "1 kabupaten (Solok Selatan saja)" },
  { label: "Kegiatan", value: "Survei petani (statistik sektoral)" },
];

export const TERRITORY_OPTIONS: readonly ChoiceOption[] = [
  {
    id: "bps-provinsi",
    label: "BPS Provinsi Sumatera Barat",
    isCorrect: false,
    explanation:
      "BPS Provinsi menerima pemberitahuan bila kegiatan mencakup satu provinsi atau beberapa kabupaten/kota dalam satu provinsi.",
  },
  {
    id: "bps-kabupaten",
    label: "BPS Kabupaten Solok Selatan",
    isCorrect: true,
    explanation:
      "Bila cakupan survei sektoral hanya meliputi satu kabupaten atau kota, pemberitahuan melalui ROMANTIK disampaikan ke BPS Kabupaten/Kota di wilayah yang bersangkutan.",
  },
  {
    id: "bps-pusat",
    label: "Direktorat Diseminasi Statistik BPS Pusat",
    isCorrect: false,
    explanation:
      "Direktorat Diseminasi Statistik BPS Pusat menangani survei lintas provinsi atau yang diselenggarakan instansi pemerintah pusat di daerah.",
  },
  {
    id: "diskominfo-saja",
    label: "Diskominfo Kabupaten Solok Selatan saja tanpa BPS",
    isCorrect: false,
    explanation:
      "Walidata memang memeriksa duplikasi kegiatan, tetapi rekomendasi kelayakan rancangan survei tetap diterbitkan oleh BPS sesuai cakupan wilayah.",
  },
];

export const SUMMARY_CONTENT = {
  conceptTitle: "Rekomendasi Kegiatan Statistik dan ROMANTIK",
  ruleText:
    "Beritahukan rancangan survei ke BPS lewat ROMANTIK sebelum pengumpulan data. Metadata berbeda: isinya melaporkan kegiatan dari awal sampai akhir.",
  conceptNote:
    "Kamu sudah memilah survei sektoral dari catatan internal, menyusun alur pemeriksaan walidata hingga rekomendasi BPS di ROMANTIK, menentukan unit BPS sesuai cakupan wilayah, serta membedakan ROMANTIK dari metadata.",
} as const;

export function shouldUnlockWhy(missCount: number): boolean {
  return missCount >= 2;
}

export function evaluateRoute(
  cards: readonly RouteCard[],
  cardId: string,
  chosenRoute: string
): RouteEvaluation {
  const card = cards.find((item) => item.id === cardId);
  if (!card) {
    return {
      isCorrect: false,
      feedbackText: "Kegiatan ini belum ditemukan. Pilih kegiatan yang tersedia.",
    };
  }
  const isCorrect = card.correctRoute === chosenRoute;
  return {
    isCorrect,
    feedbackText: isCorrect ? card.rightWhy : card.wrongWhyHint,
  };
}

export function evaluateTimingChoice(optionId: string): ChoiceEvaluation {
  const option = TIMING_OPTIONS.find((item) => item.id === optionId);
  if (!option) {
    return { isCorrect: false, explanation: "Pilih salah satu jawaban terlebih dahulu." };
  }
  return { isCorrect: option.isCorrect, explanation: option.explanation };
}

export function getScrambledRomantikStages(): readonly RomantikStage[] {
  return ROMANTIK_SCRAMBLED_IDS.map((id) =>
    ROMANTIK_STAGES.find((stage) => stage.id === id)
  ).filter((stage): stage is RomantikStage => Boolean(stage));
}

export function evaluateSequencePick(
  placedCount: number,
  pickedStageId: string
): SequencePickEvaluation {
  const expectedOrder = placedCount + 1;
  const stage = ROMANTIK_STAGES.find((item) => item.id === pickedStageId);
  if (!stage) {
    return {
      isCorrect: false,
      nextPlacedCount: placedCount,
      expectedOrder,
      feedbackText: "Tahap ini tidak dikenali. Pilih salah satu tahap yang tersisa.",
    };
  }
  const isCorrect = stage.order === expectedOrder;
  return {
    isCorrect,
    nextPlacedCount: isCorrect ? placedCount + 1 : placedCount,
    expectedOrder,
    feedbackText: isCorrect ? stage.rightWhy : stage.wrongWhy,
  };
}

export function evaluateTerritoryChoice(optionId: string): ChoiceEvaluation {
  const option = TERRITORY_OPTIONS.find((item) => item.id === optionId);
  if (!option) {
    return { isCorrect: false, explanation: "Pilih salah satu unit terlebih dahulu." };
  }
  return { isCorrect: option.isCorrect, explanation: option.explanation };
}
