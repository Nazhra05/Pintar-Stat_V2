import type { ReactNode } from "react";
import type { StepKey } from "@/domain/learning/kelas-meta";
import { STEP_ICONS_PART_A } from "./step-icons-part-a";
import { STEP_ICONS_PART_B, StepIconFallback } from "./step-icons-part-b";

export interface StepIconManifestEntry {
  readonly key: StepKey;
  readonly kelas: number;
  readonly langkah: number;
  readonly title: string;
  readonly metaphor: string;
  readonly primaryColor: string;
}

export const STEP_ICON_MANIFEST: readonly StepIconManifestEntry[] = [
  { key: "0.1", kelas: 0, langkah: 1, title: "Data atau statistik?", metaphor: "Tumpukan catatan kertas miring di balik layar ringkasan Sky Azure 2.5D dengan grafik batang multi-warna.", primaryColor: "#009FE3" },
  { key: "0.2", kelas: 0, langkah: 2, title: "Mengolah data jadi statistik", metaphor: "Tabel mentah mengalir ke tiga balok statistik 2.5D berwarna Sky, Indigo, dan Warm Yellow.", primaryColor: "#009FE3" },
  { key: "0.3", kelas: 0, langkah: 3, title: "Dari mana datanya?", metaphor: "Triad 3 ubin sumber: Sensus titik, Survei lup Coral, dan map arsip Kompromin Sky Azure.", primaryColor: "#009FE3" },
  { key: "0.4", kelas: 0, langkah: 4, title: "Siapa yang memakai angkamu", metaphor: "Peta isometrik berlapis dengan pin layanan Coral, jalur putus-putus, dan titik pergeseran Yellow.", primaryColor: "#009FE3" },
  { key: "1.1", kelas: 1, langkah: 1, title: "Satu sel, satu nilai", metaphor: "Kisi spreadsheet 2.5D dengan satu sel angka Teal terangkat rapi dan koin centang Yellow.", primaryColor: "#36B9A0" },
  { key: "1.2", kelas: 1, langkah: 2, title: "Satuan yang sama", metaphor: "Penggaris miring Yellow menyelaraskan blok satuan kecil Sky dan blok Teal dengan panah konversi.", primaryColor: "#36B9A0" },
  { key: "1.3", kelas: 1, langkah: 3, title: "Satu nama untuk satu wilayah", metaphor: "Tag kode wilayah Teal 2.5D menyatukan variasi ejaan catatan Coral dan Sky.", primaryColor: "#36B9A0" },
  { key: "1.4", kelas: 1, langkah: 4, title: "Tidak melapor bukan nol", metaphor: "Sel kosong putus-putus berpenanda peringatan Coral di samping kubus angka nol Teal 2.5D.", primaryColor: "#36B9A0" },
  { key: "2.1", kelas: 2, langkah: 1, title: "Total yang cocok", metaphor: "Tabel Violet 2.5D tempat jalur jumlah baris dan kolom bertemu di sudut centang Teal.", primaryColor: "#6758E8" },
  { key: "2.2", kelas: 2, langkah: 2, title: "Persen dari apa?", metaphor: "Batang proporsi Violet di atas penyebut Cyan lengkap dengan irisan pai dan pembagi Yellow.", primaryColor: "#6758E8" },
  { key: "2.3", kelas: 2, langkah: 3, title: "Rata-rata atau median", metaphor: "Jungkat-jungkit 2.5D bertumpu segitiga Violet dengan klaster Cyan dan satu pencilan Coral.", primaryColor: "#6758E8" },
  { key: "2.4", kelas: 2, langkah: 4, title: "Naik berapa?", metaphor: "Dua pilar tahun Cyan dan Violet terhubung panah tren naik Coral serta lencana selisih Yellow.", primaryColor: "#6758E8" },
  { key: "3.1", kelas: 3, langkah: 1, title: "Grafik untuk pertanyaan", metaphor: "Kipas 3 papan grafik 2.5D: garis Sky, batang utama Coral, dan lingkaran Yellow-Violet.", primaryColor: "#FF7970" },
  { key: "3.2", kelas: 3, langkah: 2, title: "Grafik yang menipu", metaphor: "Grafik batang Coral dengan potongan sumbu zig-zag dan lup angka nol Yellow 2.5D.", primaryColor: "#FF7970" },
  { key: "3.3", kelas: 3, langkah: 3, title: "Judul, satuan, tahun, sumber", metaphor: "Lembar tabel 2.5D dikelilingi 4 pil label keterangan Coral, Sky, Yellow, dan Violet.", primaryColor: "#FF7970" },
  { key: "4.1", kelas: 4, langkah: 1, title: "Dari mejamu ke portal", metaphor: "Paket data Indigo meluncur di rel serah terima dari meja OPD menuju globe Cyan Portal SDI.", primaryColor: "#5869E8" },
  { key: "4.2", kelas: 4, langkah: 2, title: "Kalender setahun", metaphor: "Kalender cincin Indigo 2.5D dengan 4 blok tahapan SDI berwarna Indigo, Cyan, Yellow, dan Teal.", primaryColor: "#5869E8" },
  { key: "4.3", kelas: 4, langkah: 3, title: "Pilih Dataku", metaphor: "Map folder Indigo terangkat di atas tumpukan data dengan bintang pilihan Yellow.", primaryColor: "#5869E8" },
  { key: "4.4", kelas: 4, langkah: 4, title: "Isi satu baris Daftar Data", metaphor: "Baris formulir 3 kolom Indigo-Cyan-Teal dengan pena miring Yellow aktif.", primaryColor: "#5869E8" },
  { key: "5.1", kelas: 5, langkah: 1, title: "Definisi mengubah angka", metaphor: "Saklar aturan Yellow 2.5D di atas dua kartu angka kontras Violet dan Teal.", primaryColor: "#FFC857" },
  { key: "5.2", kelas: 5, langkah: 2, title: "Kelompok mengubah cerita", metaphor: "Dua kelompok batang Sky-Teal dan Violet-Yellow terpisah garis klasifikasi tegas.", primaryColor: "#FFC857" },
  { key: "5.3", kelas: 5, langkah: 3, title: "Kartu Standar Data Dataku", metaphor: "Kartu spesifikasi 2.5D berisi 5 pita warna standar dan segel centang Teal.", primaryColor: "#FFC857" },
  { key: "5.4", kelas: 5, langkah: 4, title: "Menggabung dengan kode", metaphor: "Dua tabel Sky dan Violet terhubung oleh jembatan kunci kode referensi Yellow (#).", primaryColor: "#FFC857" },
] as const;

const STEP_ICON_RENDERERS: Record<StepKey, () => ReactNode> = {
  ...STEP_ICONS_PART_A,
  ...STEP_ICONS_PART_B,
};

export interface StepIconProps {
  readonly stepKey: StepKey | string | null | undefined;
  readonly size?: number;
  readonly className?: string;
  readonly muted?: boolean;
  readonly title?: string;
}

export function StepIcon({
  stepKey,
  size = 80,
  className,
  muted = false,
  title,
}: StepIconProps) {
  const renderArt =
    stepKey && Object.prototype.hasOwnProperty.call(STEP_ICON_RENDERERS, stepKey)
      ? STEP_ICON_RENDERERS[stepKey as StepKey]
      : StepIconFallback;

  const decorative = !title;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      className={className}
      style={{
        flexShrink: 0,
        display: "block",
        ...(muted ? { filter: "grayscale(0.85)", opacity: 0.52 } : null),
      }}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : title}
      aria-hidden={decorative ? true : undefined}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      {renderArt()}
    </svg>
  );
}
