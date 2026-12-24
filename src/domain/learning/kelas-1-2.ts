/**
 * Kelas 1 Langkah 2: "Satuan yang sama"
 * Focused on column unit consistency and its effect on totals and charts.
 */

export interface UnitBarRow {
  readonly id: string;
  readonly region: string;
  readonly value: number;
  readonly focus?: boolean;
}

export interface UnitChartProjection {
  readonly header: string;
  readonly rows: readonly UnitBarRow[];
  readonly total: number;
  readonly maxValue: number;
}

export interface UnitEvalResult {
  readonly correct: boolean;
  readonly whyText: string;
}

export type Screen1ChoiceId = "short" | "unit" | "incomplete";

export const SCREEN_1_OPTIONS: readonly { readonly id: Screen1ChoiceId; readonly label: string }[] = [
  { id: "short", label: "Jalannya memang sangat pendek" },
  { id: "unit", label: "Angkanya ditulis dalam satuan berbeda dari judul kolom" },
  { id: "incomplete", label: "Datanya belum selesai diketik" },
] as const;

export function evaluateStep12Screen1(choiceId: Screen1ChoiceId): {
  readonly revealText: string;
} {
  const prefix =
    choiceId === "unit"
      ? "Tebakan yang tepat."
      : "Kemungkinan utamanya bukan itu.";
  return {
    revealText: `${prefix} Di catatan lapangan, panjang jalan Pauh Duo adalah 52,6 km, tetapi dimasukkan ke kolom berjudul meter sehingga terlihat seperti 52,6 meter.`,
  };
}

/** `choice` is what the learner put in the Pauh Duo cell; `null` is the table as it arrived. */
export function projectRoadChart(choice: Screen2ChoiceId | null): UnitChartProjection {
  const rows: UnitBarRow[] = [
    { id: "sangir", region: "Sangir", value: 118400 },
    { id: "sungai-pagu", region: "Sungai Pagu", value: 96700 },
    { id: "sangir-jujuan", region: "Sangir Jujuan", value: 64200 },
    {
      id: "pauh-duo",
      region: "Pauh Duo",
      value: Number(choice ?? "52.6"),
      focus: true,
    },
    { id: "kpgd", region: "Koto Parik G. D.", value: 47300 },
  ];
  return {
    header: "Panjang jalan baik (m)",
    rows,
    total: rows.reduce((sum, r) => sum + r.value, 0),
    maxValue: Math.max(...rows.map((r) => r.value)),
  };
}

export type Screen2ChoiceId = "52.6" | "5260" | "52600";

export const SCREEN_2_OPTIONS: readonly { readonly id: Screen2ChoiceId; readonly label: string }[] = [
  { id: "52.6", label: "52,6" },
  { id: "5260", label: "5.260" },
  { id: "52600", label: "52.600" },
] as const;

export function evaluateStep12Screen2(choiceId: Screen2ChoiceId): UnitEvalResult {
  if (choiceId === "52600") {
    return {
      correct: true,
      whyText:
        "Dalam kolom meter, 52,6 km ditulis sebagai 52.600. Batang Pauh Duo langsung terlihat sebanding dengan kecamatan lain dan totalnya kembali wajar.",
    };
  }
  if (choiceId === "52.6") {
    return {
      correct: false,
      whyText:
        "Jika dibiarkan 52,6 di kolom meter, batang Pauh Duo tetap hampir tidak terlihat di grafik dan total jalan baik kurang puluhan kilometer.",
    };
  }
  return {
    correct: false,
    whyText:
      "Angka 5.260 masih terbaca jauh lebih pendek dari panjang jalan sebenarnya di lapangan, sehingga peringkat Pauh Duo tetap keliru.",
  };
}

export const DAMAGED_ROAD_ROWS: readonly UnitBarRow[] = [
  { id: "sangir", region: "Sangir", value: 14.2 },
  { id: "sungai-pagu", region: "Sungai Pagu", value: 9.6 },
  { id: "sangir-jujuan", region: "Sangir Jujuan", value: 6.1 },
  { id: "sangir-balai-janggo", region: "Sangir Balai Janggo", value: 0.8, focus: true },
] as const;

export type Screen3ChoiceId = "0.8" | "800" | "0.0008";

export const SCREEN_3_OPTIONS: readonly { readonly id: Screen3ChoiceId; readonly label: string }[] = [
  { id: "0.8", label: "Tetap 0,8, tidak perlu diubah" },
  { id: "800", label: "Ubah menjadi 800" },
  { id: "0.0008", label: "Ubah menjadi 0,0008" },
] as const;

export function evaluateStep12Screen3(choiceId: Screen3ChoiceId): UnitEvalResult {
  if (choiceId === "0.8") {
    return {
      correct: true,
      whyText:
        "Angka kecil belum tentu salah satuan. Catatan lapangan memang sudah dalam km, sama dengan judul kolom, jadi nilainya tidak perlu diubah.",
    };
  }
  if (choiceId === "800") {
    return {
      correct: false,
      whyText:
        "Mengubahnya menjadi 800 membuat Sangir Balai Janggo terbaca 800 km, jauh melampaui gabungan tiga kecamatan lainnya.",
    };
  }
  return {
    correct: false,
    whyText:
      "Mengubahnya menjadi 0,0008 berarti membagi lagi nilai yang sudah dalam kilometer, sehingga panjang jalan itu terbaca kurang dari satu meter (0,8 meter) dan tidak sesuai catatan lapangan.",
  };
}

export type Screen4ChoiceId = "header-only" | "one-row" | "all";

export const SCREEN_4_OPTIONS: readonly { readonly id: Screen4ChoiceId; readonly label: string }[] = [
  { id: "header-only", label: "Cukup ganti judul kolom menjadi km" },
  { id: "one-row", label: "Ubah judul kolom dan satu baris yang paling kecil saja" },
  { id: "all", label: "Ubah judul kolom dan sesuaikan semua angka di kolom itu ke km" },
] as const;

export function evaluateStep12Screen4(choiceId: Screen4ChoiceId): UnitEvalResult {
  if (choiceId === "all") {
    return {
      correct: true,
      whyText:
        "Saat judul kolom berubah ke km, seluruh baris ikut menyesuaikan sehingga bentuk perbandingan grafik tetap sama persis dengan sebelumnya.",
    };
  }
  if (choiceId === "header-only") {
    return {
      correct: false,
      whyText:
        "Jika hanya judul yang diganti, Sangir akan terbaca 118.400 km, jauh melebihi panjang jalan yang masuk akal di satu kabupaten.",
    };
  }
  return {
    correct: false,
    whyText:
      "Jika hanya satu baris yang disesuaikan, isi kolom kembali bercampur antara meter dan kilometer sehingga grafik tidak bisa dipercaya.",
  };
}

/** The road table after the chosen change. `null` is the table still in meters. */
export function projectRoadUnitView(choice: Screen4ChoiceId | null): UnitChartProjection {
  const meters: UnitBarRow[] = [
    { id: "sangir", region: "Sangir", value: 118400 },
    { id: "sungai-pagu", region: "Sungai Pagu", value: 96700 },
    { id: "sangir-jujuan", region: "Sangir Jujuan", value: 64200 },
    { id: "pauh-duo", region: "Pauh Duo", value: 52600 },
    { id: "kpgd", region: "Koto Parik G. D.", value: 47300 },
  ];
  const smallest = Math.min(...meters.map((r) => r.value));
  const rows = meters.map((r) =>
    choice === "all" || (choice === "one-row" && r.value === smallest)
      ? { ...r, value: r.value / 1000 }
      : r
  );
  return {
    header: choice === null ? "Panjang jalan baik (m)" : "Panjang jalan baik (km)",
    rows,
    total: rows.reduce((sum, r) => sum + r.value, 0),
    maxValue: Math.max(...rows.map((r) => r.value)),
  };
}

export function projectPuskesmasChart(choice: Screen5ChoiceId | null): UnitChartProjection {
  const rows: UnitBarRow[] = [
    { id: "sangir", region: "Sangir", value: 2.4 },
    { id: "sungai-pagu", region: "Sungai Pagu", value: 3.1 },
    { id: "sangir-jujuan", region: "Sangir Jujuan", value: 1.8 },
    {
      id: "pauh-duo",
      region: "Pauh Duo",
      value: Number(choice ?? "850"),
      focus: true,
    },
  ];
  return {
    header: "Jarak rata-rata ke Puskesmas (km)",
    rows,
    total: rows.reduce((sum, r) => sum + r.value, 0),
    maxValue: Math.max(...rows.map((r) => r.value)),
  };
}

export type Screen5ChoiceId = "0.85" | "850" | "850000";

export const SCREEN_5_OPTIONS: readonly { readonly id: Screen5ChoiceId; readonly label: string }[] = [
  { id: "0.85", label: "0,85" },
  { id: "850", label: "850" },
  { id: "850000", label: "850.000" },
] as const;

export function evaluateStep12Screen5(choiceId: Screen5ChoiceId): UnitEvalResult {
  if (choiceId === "0.85") {
    return {
      correct: true,
      whyText:
        "Di kolom berjudul km, jarak 850 meter ditulis sebagai 0,85. Sekarang perbandingan antar kecamatan di grafik langsung terlihat jelas.",
    };
  }
  if (choiceId === "850") {
    return {
      correct: false,
      whyText:
        "Membiarkan 850 di kolom km membuat Pauh Duo seolah berjarak 850 km dari Puskesmas, menutupi jarak kecamatan lain di grafik.",
    };
  }
  return {
    correct: false,
    whyText:
      "Angka 850.000 justru memperbesar jarak secara keliru sehingga grafiknya makin jauh dari kenyataan lapangan.",
  };
}
