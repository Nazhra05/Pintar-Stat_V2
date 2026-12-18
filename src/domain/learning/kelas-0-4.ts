// Content and checks for Kelas 0 Langkah 0.4 (docs/content/kelas-0/langkah-4.md). Numbers are illustrative.

export type Reading = { label: string; value: number };
export type PickRule = "lowest" | "highest";

export type Dataset = {
  title: string;
  /** The fixed decision rule, always shown above the chart. */
  rule: string;
  pick: PickRule;
  /** Bars are drawn from 0 to this value. */
  scaleMax: number;
  /** A target line on the chart (health only). */
  target?: { value: number; label: string };
  rows: Reading[];
};

export const COVERAGE: Dataset = {
  title: "Cakupan imunisasi dasar lengkap menurut kecamatan (%)",
  rule: "Tambahan jadwal posyandu keliling diberikan ke kecamatan dengan cakupan terendah.",
  pick: "lowest",
  scaleMax: 100,
  target: { value: 80, label: "Target contoh 80%" },
  rows: [
    { label: "Sangir", value: 88 },
    { label: "Sungai Pagu", value: 90 },
    { label: "Koto Parik Gadang Diateh", value: 83 },
    { label: "Sangir Jujuan", value: 81 },
    { label: "Sangir Batang Hari", value: 68 },
    { label: "Pauh Duo", value: 84 },
    { label: "Sangir Balai Janggo", value: 79 },
  ],
};

const DROPOUT: Dataset = {
  title: "Angka putus sekolah SD (%)",
  rule: "Beasiswa diberikan ke kecamatan dengan angka putus sekolah SD tertinggi.",
  pick: "highest",
  scaleMax: 4,
  rows: [
    { label: "Sangir", value: 2.1 },
    { label: "Sungai Pagu", value: 1.4 },
    { label: "Sangir Jujuan", value: 2.8 },
    { label: "Pauh Duo", value: 3.6 },
  ],
};

export type TypoCase = {
  dataset: Dataset;
  typo: { label: string; typed: number };
  /** The consequence line: the reason shown behind "Kenapa?" after any answer. */
  consequence: string;
};

export const TYPO_CASES: TypoCase[] = [
  {
    dataset: COVERAGE,
    typo: { label: "Sangir Batang Hari", typed: 86 },
    consequence:
      "Setelah 68 menjadi 86, yang terendah kini Sangir Balai Janggo. Tambahan jadwal pindah dari kecamatan yang paling butuh.",
  },
  {
    dataset: COVERAGE,
    typo: { label: "Sangir", typed: 80 },
    consequence: "Sangir tetap jauh di atas 68. Terendah masih Sangir Batang Hari, jadi keputusan tidak bergeser.",
  },
  {
    dataset: COVERAGE,
    typo: { label: "Pauh Duo", typed: 48 },
    consequence:
      "Setelah 84 menjadi 48, Pauh Duo tampak terendah. Tambahan jadwal pergi ke kecamatan yang sebenarnya baik-baik saja.",
  },
  {
    dataset: DROPOUT,
    typo: { label: "Sungai Pagu", typed: 1.7 },
    consequence: "Sungai Pagu tetap jauh di bawah Pauh Duo. Tertinggi masih Pauh Duo, jadi keputusan tidak bergeser.",
  },
];

/** The transfer case always comes last. */
export const TRANSFER_CASE = TYPO_CASES.length - 1;

export const CHOICE_SAME = "Ya, sasarannya sama";
export const CHOICE_SHIFT = "Tidak, sasarannya bergeser";

/** The kecamatan the fixed rule picks. */
export function recipientOf(rows: Reading[], pick: PickRule): string {
  const best = rows.reduce((a, b) => ((pick === "lowest" ? b.value < a.value : b.value > a.value) ? b : a));
  return best.label;
}

/** The rows as the recap shows them: the typo'd value in place of the true one. */
export function typoRows(c: TypoCase): Reading[] {
  return c.dataset.rows.map((r) => (r.label === c.typo.label ? { ...r, value: c.typo.typed } : r));
}

export function typoShiftsDecision(c: TypoCase): boolean {
  return recipientOf(typoRows(c), c.dataset.pick) !== recipientOf(c.dataset.rows, c.dataset.pick);
}

export function isRightChoice(c: TypoCase, choice: string): boolean {
  return choice === (typoShiftsDecision(c) ? CHOICE_SHIFT : CHOICE_SAME);
}

/** Decimal comma, as the sources write it. */
export function formatValue(value: number): string {
  return String(value).replace(".", ",");
}

export const KASUS_04 = {
  question:
    "Dinas Kesehatan akan menambah jadwal posyandu keliling di satu kecamatan, sesuai aturan di atas. Kecamatan mana yang mendapat tambahan?",
  reveal: "Sangir Batang Hari, 68%, yang terendah. Angka rekap dari mejamu menentukan ke mana layanan pergi.",
} as const;

export const TYPO_QUESTION =
  "Angka ini salah ketik. Setelah rekap dipakai, apakah kecamatan penerima tambahan jadwal tetap yang semula?";

/** The transfer case comes from another sector, so its recipient gets a scholarship, not extra schedules. */
export const TRANSFER_QUESTION =
  "Satu lagi, dari sekolah: angka ini salah ketik. Setelah rekap dipakai, apakah kecamatan penerima beasiswa tetap yang semula?";

export const PATH_STOPS = ["Puskesmas", "Kamu, di Dinas Kesehatan", "Diskominfo (walidata)", "Perencana dan pimpinan"] as const;
export const PATH_QUESTION = "Sebelum angka itu pergi dari mejamu, siapa yang masih bisa mencocokkannya dengan buku register?";
export const PATH_ANSWER = "Kamu, di Dinas Kesehatan";
export const PATH_WRONG =
  "Pihak ini hanya menerima angka rekapmu, bukan buku registernya. Salah ketik paling mudah ketahuan di mejamu.";
export const PATH_WHY =
  "Produsen data menyampaikan data ke walidata, dan walidata memeriksa kesesuaiannya dengan prinsip Satu Data Indonesia. Buku register ada di tanganmu, jadi cek di mejamu dulu.";

export type Term04 = "Statistik sektoral" | "Pemanfaatan data";

/** Namai: wording follows ringkasan-pembelajaran-pss.md:34 and modul-05:423; only "disebut" is added in the sentence. */
export const DEFINITIONS_04: { term: Term04; text: string; mistake: string }[] = [
  {
    term: "Statistik sektoral",
    text: "Statistik yang dibuat instansi pemerintah untuk memenuhi kebutuhan tugas pemerintahan dan pembangunan instansi itu.",
    mistake: "Itu menyebut dipakai untuk apa, bukan siapa yang membuat angkanya.",
  },
  {
    term: "Pemanfaatan data",
    text: "Statistik itu dipakai untuk perencanaan, monitoring, evaluasi, dan penyusunan kebijakan.",
    mistake: "Itu menyebut siapa yang membuat angkanya, bukan dipakai untuk apa.",
  },
];
