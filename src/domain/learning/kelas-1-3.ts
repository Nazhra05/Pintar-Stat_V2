export type RegionCode =
  | "13.11.01"
  | "13.11.02"
  | "13.11.03"
  | "13.11.04"
  | "13.11.06";

export interface DiscoveryBar {
  readonly id: string;
  readonly label: string;
  readonly value: number;
  readonly group: "sangir" | "sungai-pagu";
}

export interface LessonChoice {
  readonly id: string;
  readonly label: string;
}

export interface CodeBucket {
  readonly code: Exclude<RegionCode, "13.11.02">;
  readonly name: string;
}

export interface MatcherEntry {
  readonly id: string;
  readonly rawLabel: string;
  readonly count: number;
  readonly targetCode: Exclude<RegionCode, "13.11.02">;
  readonly whyRight: string;
  readonly whyMiss: string;
}

export interface BaselineChartRow {
  readonly code: RegionCode;
  readonly name: string;
  readonly value: number;
}

export interface LiveChartRow {
  readonly code: RegionCode;
  readonly name: string;
  readonly value: number;
  readonly baselineValue: number;
  readonly addedValue: number;
  readonly matchedCount: number;
  readonly overtookBaseline: boolean;
}

export interface MatcherDropResult {
  readonly correct: boolean;
  readonly missCount: number;
  readonly showWhy: boolean;
  readonly whyText?: string;
}

export interface ExplicitChoiceResult {
  readonly status: "right" | "wrong";
  readonly attempts: number;
  readonly showWhy: boolean;
  readonly whyText?: string;
}

export interface MiniTableRow {
  readonly name: string;
  readonly value: number;
}

export interface TransferChoice {
  readonly id: string;
  readonly caption: string;
  readonly headers: readonly [string, string];
  readonly rows: readonly MiniTableRow[];
}

export const LESSON_TOTAL_STEPS = 5;

// Screen 1: Open discovery (zero pre-highlights before Periksa)
export const DISCOVERY_BARS: readonly DiscoveryBar[] = [
  { id: "bar-sangir-title", label: "Sangir", value: 18, group: "sangir" },
  { id: "bar-sangir-kec", label: "Kec. Sangir", value: 14, group: "sangir" },
  { id: "bar-sangir-upper", label: "SANGIR", value: 15, group: "sangir" },
  { id: "bar-sungai-pagu", label: "Sungai Pagu", value: 32, group: "sungai-pagu" },
];

export const DISCOVERY_REVEAL_TOTAL = 47;

export const DISCOVERY_CHOICES: readonly LessonChoice[] = [
  { id: "sungai-pagu-highest", label: "Sungai Pagu benar paling tinggi" },
  {
    id: "sangir-split",
    label: "Penulisan nama Sangir tidak seragam sehingga terpecah",
  },
  { id: "unsorted", label: "Datanya belum diurutkan" },
];

export const DISCOVERY_INFO_LABEL =
  "Tiga baris Sangir (18 + 14 + 15) sebenarnya berjumlah 47 penerima.";
export const DISCOVERY_INFO_WHY =
  "Karena ejaan dan huruf kapitalnya berbeda, aplikasi menganggap ketiganya tiga wilayah terpisah. Akibatnya Sungai Pagu (32) tampak paling tinggi padahal Sangir jauh lebih besar.";

export function evaluateStep13Discovery(choiceId: string): {
  readonly label: string;
  readonly whyText: string;
} {
  const lead =
    choiceId === "sangir-split"
      ? "Tebakanmu tepat!"
      : choiceId === "sungai-pagu-highest"
        ? "Ternyata bukan Sungai Pagu yang tertinggi."
        : "Masalahnya bukan pada urutan tabel.";
  return {
    label: `${lead} ${DISCOVERY_INFO_LABEL}`,
    whyText: DISCOVERY_INFO_WHY,
  };
}

// Screen 2: Direct-instant code-tag matcher + live merging chart
export const CODE_BUCKETS: readonly CodeBucket[] = [
  { code: "13.11.01", name: "Sangir" },
  { code: "13.11.03", name: "Koto Parik G. D." },
  { code: "13.11.04", name: "Sangir Jujuan" },
  { code: "13.11.06", name: "Pauh Duo" },
];

export const CODE_SYSTEM_PROMPT =
  "Pasangkan tiap catatan dengan kode wilayah dari Kementerian Dalam Negeri.";
export const CODE_SYSTEM_NOTE =
  "Di sistem ini Kabupaten Solok Selatan berkode 13.11. BPS memberi nomor lain untuk kabupaten yang sama, yaitu 1310.";

/** A kecamatan without coded records has no figure yet. That is not the same as zero. */
export function formatLiveValue(value: number): string {
  return value > 0 ? String(value) : "belum ada";
}

export const MATCHER_BASELINE_ROWS: readonly BaselineChartRow[] = [
  { code: "13.11.01", name: "Sangir", value: 18 },
  { code: "13.11.02", name: "Sungai Pagu", value: 32 },
];

export const MATCHER_ENTRIES: readonly MatcherEntry[] = [
  {
    id: "sangir-upper",
    rawLabel: "SANGIR",
    count: 15,
    targetCode: "13.11.01",
    whyRight:
      "Teks huruf kapital penuh tetap merujuk ke kecamatan yang sama, sehingga Sangir langsung naik menjadi 33 dan melampaui Sungai Pagu.",
    whyMiss:
      "Abaikan perbedaan huruf besar atau kecil. Periksa nama inti wilayah yang tertulis pada kartu ini.",
  },
  {
    id: "sangir-kec",
    rawLabel: "Kec. Sangir",
    count: 14,
    targetCode: "13.11.01",
    whyRight:
      "Tambahan awalan Kec. tidak mengubah identitas wilayahnya. Dengan satu kode resmi, total Sangir menyatu menjadi 47.",
    whyMiss:
      "Awalan Kec. hanya penanda tingkat wilayah, bukan nama kecamatan yang berbeda.",
  },
  {
    id: "sangir-jujuan",
    rawLabel: "Sangir Jujuan",
    count: 11,
    targetCode: "13.11.04",
    whyRight:
      "Meski sama-sama memuat kata Sangir, Sangir Jujuan adalah kecamatan berbeda sehingga memakai kode referensi tersendiri.",
    whyMiss:
      "Hati-hati dengan nama yang mirip. Pastikan seluruh nama kecamatan cocok dengan label kartu ini.",
  },
  {
    id: "kpgd-abbr",
    rawLabel: "KPGD",
    count: 9,
    targetCode: "13.11.03",
    whyRight:
      "Singkatan bebas seperti KPGD langsung terbaca sebagai satu wilayah yang sama begitu dipasangkan ke kode resminya.",
    whyMiss:
      "Perhatikan huruf awal setiap kata pada singkatan tersebut lalu cocokkan dengan nama kecamatan.",
  },
  {
    id: "pauh-duo",
    rawLabel: "Pauh Duo",
    count: 12,
    targetCode: "13.11.06",
    whyRight:
      "Nama yang sudah rapi tetap diberi kode resmi agar tidak pecah saat digabung dengan tabel dari OPD lain.",
    whyMiss:
      "Cari nama kecamatan yang sama persis dengan teks yang tampil pada kartu aktif.",
  },
];

const CHART_REGION_ORDER: readonly { readonly code: RegionCode; readonly name: string }[] = [
  { code: "13.11.01", name: "Sangir" },
  { code: "13.11.02", name: "Sungai Pagu" },
  { code: "13.11.04", name: "Sangir Jujuan" },
  { code: "13.11.03", name: "Koto Parik G. D." },
  { code: "13.11.06", name: "Pauh Duo" },
];

export function computeLiveChartRows(matchedIds: readonly string[]): readonly LiveChartRow[] {
  const matchedSet = new Set(matchedIds);
  const baselineMap = new Map<RegionCode, number>();
  for (const row of MATCHER_BASELINE_ROWS) {
    baselineMap.set(row.code, row.value);
  }
  const sungaiBaseline = baselineMap.get("13.11.02") ?? 32;

  return CHART_REGION_ORDER.map((region) => {
    const baselineValue = baselineMap.get(region.code) ?? 0;
    let addedValue = 0;
    let matchedCount = 0;
    for (const entry of MATCHER_ENTRIES) {
      if (entry.targetCode === region.code && matchedSet.has(entry.id)) {
        addedValue += entry.count;
        matchedCount += 1;
      }
    }
    const value = baselineValue + addedValue;
    return {
      code: region.code,
      name: region.name,
      value,
      baselineValue,
      addedValue,
      matchedCount,
      overtookBaseline: region.code === "13.11.01" && value > sungaiBaseline,
    };
  });
}

export function isMatcherComplete(matchedIds: readonly string[]): boolean {
  const matchedSet = new Set(matchedIds);
  return MATCHER_ENTRIES.every((entry) => matchedSet.has(entry.id));
}

export function evaluateMatcherDrop(
  entryId: string,
  bucketCode: Exclude<RegionCode, "13.11.02">,
  wrongCounts: Readonly<Record<string, number>>
): MatcherDropResult {
  const entry = MATCHER_ENTRIES.find((item) => item.id === entryId);
  if (!entry) {
    return { correct: false, missCount: 0, showWhy: false };
  }
  if (entry.targetCode === bucketCode) {
    return {
      correct: true,
      missCount: wrongCounts[entryId] ?? 0,
      showWhy: true,
      whyText: entry.whyRight,
    };
  }
  const nextMissCount = (wrongCounts[entryId] ?? 0) + 1;
  return {
    correct: false,
    missCount: nextMissCount,
    showWhy: nextMissCount >= 2,
    whyText: nextMissCount >= 2 ? entry.whyMiss : undefined,
  };
}

// Screen 3: Misled-system consequence (explicit_commit)
export const MISLED_OPD_A_ROWS: readonly MiniTableRow[] = [
  { name: "Koto Parik Gadang Diateh", value: 14 },
  { name: "Pauh Duo", value: 9 },
];

export const MISLED_OPD_B_ROWS: readonly MiniTableRow[] = [
  { name: "KPGD", value: 11 },
  { name: "Pauh Duo", value: 7 },
];

export const MISLED_CORRECT_ID = "split-two-rows";

export const MISLED_CHOICES: readonly LessonChoice[] = [
  { id: "auto-merge", label: "Otomatis dikenali sebagai wilayah yang sama" },
  { id: MISLED_CORRECT_ID, label: "Terpecah menjadi dua baris terpisah" },
  { id: "deleted", label: "Angkanya langsung terhapus" },
];

export const MISLED_WHY_RIGHT =
  "Tanpa kode referensi, komputer hanya membandingkan rangkaian huruf. Teks lengkap dan singkatannya dibaca sebagai dua objek berbeda sehingga terpecah menjadi dua baris.";
export const MISLED_WHY_WRONG =
  "Komputer tidak menebak singkatan tanpa kode acuan dan tidak langsung menghapus baris yang berbeda. Pikirkan bagaimana pencocokan teks biasa memperlakukan dua ejaan yang tidak persis sama.";

// Screen 4: Transfer on health sector (explicit_commit)
export const TRANSFER_RAW_ROWS: readonly MiniTableRow[] = [
  { name: "Sungai Pagu", value: 21 },
  { name: "Kec. Sungai Pagu", value: 14 },
  { name: "Pauh Duo", value: 18 },
];

export const TRANSFER_CORRECT_ID = "official-codes";

export const TRANSFER_CHOICES: readonly TransferChoice[] = [
  {
    id: "mixed-text",
    caption: "Nama lengkap dan awalan",
    headers: ["Wilayah", "Kasus"],
    rows: [
      { name: "Sungai Pagu", value: 21 },
      { name: "Kec. Sungai Pagu", value: 14 },
      { name: "Pauh Duo", value: 18 },
    ],
  },
  {
    id: "abbreviations",
    caption: "Singkatan wilayah",
    headers: ["Wilayah", "Kasus"],
    rows: [
      { name: "S. Pagu", value: 35 },
      { name: "PD", value: 18 },
    ],
  },
  {
    id: TRANSFER_CORRECT_ID,
    caption: "Kode wilayah",
    headers: ["Kode Wilayah", "Kasus"],
    rows: [
      { name: "13.11.02", value: 35 },
      { name: "13.11.06", value: 18 },
    ],
  },
];

export const TRANSFER_WHY_RIGHT =
  "Kode wilayah membuat tiap kecamatan hanya punya satu tanda. Tabel OPD lain bisa digabung kalau memakai sistem kode yang sama, misalnya sama-sama kode Kementerian Dalam Negeri.";
export const TRANSFER_WHY_WRONG =
  "Jumlah yang tampak rapi belum cukup jika kuncinya masih bergantung pada kebiasaan menulis di satu unit kerja. Pilih susunan yang identitas wilayahnya unik dan diakui lintas OPD.";

const MISLED_WHY_BY_OPTION: Readonly<Record<string, string>> = {
  "auto-merge":
    "Komputer tidak menebak singkatan tanpa kode acuan; teks 'Koto Parik Gadang Diateh' dan 'KPGD' dianggap berbeda sehingga tidak otomatis menyatu.",
  deleted:
    "Nilai yang tidak cocok teksnya tidak langsung dihapus. Setiap penulisan teks yang berbeda tetap disimpan sebagai barisnya sendiri.",
};

const TRANSFER_WHY_BY_OPTION: Readonly<Record<string, string>> = {
  "mixed-text":
    "Penulisan 'Sungai Pagu' dan 'Kec. Sungai Pagu' membuat satu kecamatan masih terpecah dua baris saat digabung dengan tabel lain.",
  abbreviations:
    "Singkatan seperti 'S. Pagu' dan 'PD' bergantung pada kebiasaan satu unit kerja dan bisa berbeda di OPD lain.",
};

export function evaluateExplicitChoice(
  selectedId: string,
  correctId: string,
  previousAttempts: number,
  whyWrongText: string,
  whyRightText: string
): ExplicitChoiceResult {
  const attempts = previousAttempts + 1;
  if (selectedId === correctId) {
    return {
      status: "right",
      attempts,
      showWhy: true,
      whyText: whyRightText,
    };
  }
  return {
    status: "wrong",
    attempts,
    showWhy: true,
    whyText: whyWrongText,
  };
}

export function evaluateStep13Misled(
  selectedId: string,
  previousAttempts: number
): ExplicitChoiceResult {
  return evaluateExplicitChoice(
    selectedId,
    MISLED_CORRECT_ID,
    previousAttempts,
    MISLED_WHY_BY_OPTION[selectedId] ?? MISLED_WHY_WRONG,
    MISLED_WHY_RIGHT
  );
}

export function evaluateStep13Transfer(
  selectedId: string,
  previousAttempts: number
): ExplicitChoiceResult {
  return evaluateExplicitChoice(
    selectedId,
    TRANSFER_CORRECT_ID,
    previousAttempts,
    TRANSFER_WHY_BY_OPTION[selectedId] ?? TRANSFER_WHY_WRONG,
    TRANSFER_WHY_RIGHT
  );
}
