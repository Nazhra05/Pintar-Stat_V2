import type { DatakuState } from "./dataku-store";

export const TOTAL_STEPS = 4;

/** One part of the package the walidata sent back. Three of them have to be repaired. */
export interface PackagePart {
  readonly id: string;
  readonly name: string;
  readonly value: string;
  /** What the learner writes instead; absent when the part is fine. */
  readonly repair?: string;
  readonly why: string;
}

export const RETURNED_PACKAGE: readonly PackagePart[] = [
  {
    id: "judul",
    name: "Judul",
    value: "Panjang Jalan Rusak Ringan menurut Kecamatan, 2025",
    why: "Judulnya sudah menyebut isi, wilayah, dan tahun.",
  },
  {
    id: "berkas",
    name: "Berkas",
    value: "jalan_rusak_2025_scan.pdf",
    repair: "jalan_rusak_2025.csv",
    why: "Hasil pindai adalah gambar. Walidata harus mengetik ulang setiap angka sebelum bisa menggabungkannya.",
  },
  {
    id: "sangir",
    name: "Sangir",
    value: "12,4 km",
    why: "Baris ini memakai satuan yang sama dengan kebanyakan baris lain.",
  },
  {
    id: "sungai-pagu",
    name: "Sungai Pagu",
    value: "8.400 m",
    repair: "8,4 km",
    why: "Baris lain memakai km. Kalau dijumlahkan begitu saja, 8.400 terbaca sebagai 8.400 km.",
  },
  {
    id: "kolom",
    name: "Keterangan kolom pjg_rr",
    value: "(kosong)",
    repair: "Panjang jalan kabupaten yang rusak ringan, dalam km",
    why: "Orang di luar dinasmu tidak bisa menebak arti pjg_rr.",
  },
  {
    id: "sumber",
    name: "Sumber",
    value: "Dinas Pekerjaan Umum dan Penataan Ruang",
    why: "Sumbernya jelas, jadi pembaca tahu harus bertanya ke mana.",
  },
];

export const DEFECT_COUNT = RETURNED_PACKAGE.filter((part) => part.repair).length;

export interface CommitQuestion {
  readonly id: string;
  readonly prompt: string;
  readonly options: readonly { readonly id: string; readonly label: string }[];
  readonly correctOptionId: string;
  readonly whyRight: string;
  readonly whyWrong: string;
}

// BPS returns metadata inside INDAH with this status; OPD have no account there (BPS, 2026-12-24).
export const RETURN_FLOW_QUESTION: CommitQuestion = {
  id: "return-flow",
  prompt: "Metadata datamu kembali dari BPS karena satu isian kosong. Apa langkahmu?",
  options: [
    { id: "wait-bps", label: "Menunggu BPS mengisinya, karena BPS yang menemukan kekurangannya" },
    { id: "ask-walidata-write", label: "Meminta walidata menulis interpretasi yang menurut mereka cocok" },
    { id: "write-and-return", label: "Menulis interpretasinya, lalu menyerahkannya ke walidata" },
    { id: "resend-table", label: "Mengirim ulang tabel angkanya supaya diperiksa sekali lagi" },
  ],
  correctOptionId: "write-and-return",
  whyRight:
    "OPD yang tahu arti angkanya, jadi OPD yang menulis. Walidata memasukkannya lagi ke INDAH, lalu BPS memeriksa ulang.",
  whyWrong:
    "Yang kosong adalah penjelasan arti angka. Siapa yang paling tahu artinya, dan siapa yang memegang akun INDAH?",
};

export const PRIORITY_DATA_QUESTION: CommitQuestion = {
  id: "priority-data",
  prompt:
    "Datamu termasuk Data Prioritas, yaitu data pilihan untuk rencana pembangunan. Setelah Walidata, siapa yang memeriksanya lagi, dan lewat siapa catatannya sampai kepadamu?",
  options: [
    { id: "bps-direct", label: "BPS memeriksa, dan catatannya langsung ke OPD" },
    { id: "bappeda", label: "Bappeda memeriksa, dan catatannya lewat Walidata" },
    { id: "bps-via-walidata", label: "BPS memeriksa, dan catatannya lewat Walidata" },
    { id: "walidata-twice", label: "Walidata memeriksa dua kali, tanpa pihak lain" },
  ],
  correctOptionId: "bps-via-walidata",
  whyRight:
    "BPS adalah Pembina Data. Hasil pemeriksaannya kembali ke Walidata, lalu diteruskan kepadamu, sehingga semua catatan ada di satu tempat.",
  whyWrong:
    "Ingat dua hal: siapa Pembina Data untuk statistik, dan siapa yang mengumpulkan data semua OPD di kabupaten.",
};

export const SUMMARY_CONCEPT_TITLE = "Pemeriksaan Walidata";

export const SUMMARY_RULE_TEXT =
  "Data yang dikirim Produsen Data wajib disertai Standar Data dan metadata; Walidata memeriksa kesesuaian prinsip SDI dan mengembalikannya bila perlu diperbaiki.";

export interface PackageItem {
  readonly id: string;
  readonly label: string;
  readonly complete: boolean;
  /** What is stored, or what is still open. */
  readonly detail: string;
  /** The Langkah where the open part is filled in. */
  readonly href: string;
  readonly langkah: string;
}

const isFilled = (value: string) => value.trim().length > 0;

/** The learner's own package against the list of the walidata, from what is stored in Dataku. */
export function reviewOwnPackage(dataku: DatakuState): readonly PackageItem[] {
  const standar = Object.values(dataku.standarData).filter(isFilled).length;
  const metadata = Object.values(dataku.metadataVariabel).filter(isFilled).length;
  const checks = [
    { done: dataku.qualityCheck.akurasiChecked, name: "akurasi", href: "/belajar/kelas-7/langkah-1", langkah: "7.1" },
    { done: dataku.qualityCheck.kelengkapanChecked, name: "kelengkapan", href: "/belajar/kelas-7/langkah-1", langkah: "7.1" },
    { done: dataku.qualityCheck.kerahasiaanChecked, name: "kerahasiaan", href: "/belajar/kelas-7/langkah-2", langkah: "7.2" },
    { done: dataku.qualityCheck.formatTerbukaChecked, name: "format berkas", href: "/belajar/kelas-7/langkah-3", langkah: "7.3" },
  ];
  const open = checks.filter((check) => !check.done);
  const hasSchedule = isFilled(dataku.schedule);

  return [
    {
      id: "daftar-data",
      label: "Daftar Data",
      complete: hasSchedule,
      detail: hasSchedule ? `Jadwal ${dataku.schedule.toLowerCase()}` : "Jadwal pemutakhirannya belum diisi",
      href: "/belajar/kelas-4/langkah-4",
      langkah: "4.4",
    },
    {
      id: "standar-data",
      label: "Standar Data",
      complete: standar === 5,
      detail: standar === 5 ? "Kelima komponennya terisi" : `Baru ${standar} dari 5 komponen terisi`,
      href: "/belajar/kelas-5/langkah-3",
      langkah: "5.3",
    },
    {
      id: "metadata",
      label: "Metadata variabel",
      complete: metadata === 5,
      detail: metadata === 5 ? "Kelima isian pertamanya terisi" : `Baru ${metadata} dari 5 isian pertama terisi`,
      href: "/belajar/kelas-6/langkah-2",
      langkah: "6.2",
    },
    {
      id: "pemeriksaan",
      label: "Pemeriksaan isi",
      complete: open.length === 0,
      detail:
        open.length === 0
          ? "Keempat pemeriksaan sudah kamu lakukan"
          : `Belum kamu periksa: ${open.map((check) => check.name).join(", ")}`,
      href: open[0]?.href ?? checks[0].href,
      langkah: open[0]?.langkah ?? checks[0].langkah,
    },
  ];
}

export type PackageVerdict = "siap" | "belum";

export const PACKAGE_VERDICTS: readonly { readonly id: PackageVerdict; readonly label: string }[] = [
  { id: "siap", label: "Siap kuserahkan ke Walidata" },
  { id: "belum", label: "Belum, masih ada yang harus kulengkapi" },
];

/** Both verdicts can be right: it depends on what the learner has stored. */
export function judgePackage(
  items: readonly PackageItem[],
  verdict: PackageVerdict
): { readonly isCorrect: boolean; readonly whyText: string } {
  const open = items.filter((item) => !item.complete);
  const isCorrect = (open.length === 0) === (verdict === "siap");
  if (open.length === 0) {
    return {
      isCorrect,
      whyText: isCorrect
        ? "Semua bagian dalam daftar terisi. Walidata yang menilai isinya, jadi baca sekali lagi sebelum menyerahkannya."
        : "Baca lagi keempat bagiannya. Apakah masih ada yang tertulis belum?",
    };
  }
  return {
    isCorrect,
    whyText: isCorrect
      ? `Yang masih terbuka: ${open.map((item) => `${item.label} (Langkah ${item.langkah})`).join(", ")}. Lebih baik kamu yang menemukannya daripada Walidata.`
      : "Baca lagi keempat bagiannya. Paket yang belum lengkap akan kembali ke mejamu.",
  };
}
