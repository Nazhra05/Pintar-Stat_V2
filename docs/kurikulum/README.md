# Indeks Kurikulum & Bahan Ajar Resmi: PINTAR-STAT

Folder ini menyimpan seluruh bahan ajar resmi Pembinaan Statistik Sektoral (PSS) / Seri EPSS dari BPS, ditambah dua sumber aturan (UU 28/2026 tentang SDI dan pedoman LAN tentang konten pembelajaran), dalam dua lapisan:
- **Versi Markdown terstruktur** di `docs/kurikulum/*.md` (hemat token, bisa dicari cepat dengan grep/read berdasarkan bab atau penanda `<!-- Hal. N -->`).
- **Arsip PDF asli** di `docs/kurikulum/sumber-pdf/` (tidak perlu dibaca ulang kecuali untuk mengecek bagan/gambar visual asli).

## Peta Dokumen Kurikulum

| File Markdown | Sumber PDF Asli | Cakupan & Bobot IPS | Isi Utama (Peta Cepat) |
|---|---|---|---|
| `kam-pembinaan-statistik-sektoral.md` | `sumber-pdf/KAM - Pembinaan Statistik Sektoral (1).pdf` (1 hal) | Kerangka Acuan 2 JP (7 topik, 10 soal, lulus >= 70) | Tujuan pembelajaran, 7 mata pelajaran pokok, evaluasi, syarat E-Sertifikat |
| `ringkasan-pembelajaran-pss.md` | `sumber-pdf/Ringkasan Pembelajaran Pembinaan Statistik Sektoral.pdf` (41 hal) | Ringkasan utuh 7 bab + tabel 5 Domain / 19 Aspek / 38 Indikator IPS | Pengantar Data & Statistik, PSS & EPSS, 5 Domain IPS, 8 Fase GSBPM, SSN & ROMANTIK |
| `modul-01-satu-data-indonesia.md` | `sumber-pdf/Modul 1 Satu Data Indonesia.pdf` (78 hal) | **Domain 1: Prinsip SDI (`28%`)** | Pengertian & 4 Prinsip SDI, Penyelenggara Pusat/Daerah, Penyelenggaraan SDI, Daftar Data & Data Prioritas, **Bab 6 Indikator Kematangan SDI** |
| `modul-02-kualitas-data.md` | `sumber-pdf/Modul 2 Kualitas Data.pdf` (78 hal) | **Domain 2: Kualitas Data (`24%`)** | Konsep Penjaminan Kualitas, **Bab 3 Menyusun Quality Gates** & Dimensi Kualitas, **Bab 4 Indikator Kematangan Penjaminan Kualitas Data** |
| `modul-03-proses-bisnis-statistik.md` | `sumber-pdf/Modul 3 Proses Bisnis Statistik.pdf` (126 hal) | **Domain 3: Proses Bisnis Statistik / GSBPM (`19%`)** | Konsep GSBPM, Perencanaan Data, Pengumpulan Data, Pemeriksaan Data, Penyebarluasan Data, **Bab 7 Indikator Kematangan Proses Bisnis** |
| `modul-04-kelembagaan.md` | `sumber-pdf/Modul 4 Kelembagaan.pdf` (66 hal) | **Domain 4: Kelembagaan (`17%`)** | 6 Prinsip Kelembagaan, SDM Statistik & Manajemen Data, Koordinasi & Kolaborasi / Forum SDI, **Bab 5 Indikator Kematangan Kelembagaan** |
| `modul-05-sistem-statistik-nasional.md` | `sumber-pdf/Modul 5 Sistem Statistik Nasional.pdf` (52 hal) | **Domain 5: Statistik Nasional (`12%`)** | Tatanan SSN & KISS, Penyelenggaraan Kegiatan Statistik & Rekomendasi ROMANTIK, **Bab 4 Indikator Kematangan Perwujudan SSN** |
| `uu-28-2026-satu-data-indonesia.md` | `sumber-pdf/UU Nomor 28 Tahun 2026.pdf` (86 hal, hasil pindai) | Dasar hukum SDI yang berlaku; mencabut Perpres 39/2019 (Pasal 139 dan Penjelasannya) | Definisi (Pasal 1), Siklus SDI, Pembina Data Statistik (Pasal 40), Produsen Data Statistik (Pasal 44 dan 45), Wali Data, Standar Data dan Metadata (BAB VII), peralihan, Penjelasan |
| `pedoman-lan-konten-pembelajaran.md` | `sumber-pdf/567. Keputusan Kepala LAN tentang Pedoman Teknis Pengelolaan Konten Pembelajaran-3.pdf` (38 hal) | Aturan JP untuk konten pembelajaran ASN (bukan bahan IPS) | Microlearning (paling banyak 3 JP) dan macrolearning, KAP, struktur aktivitas, **BAB IV rumus konversi JP** |

## Cara Cepat Mengambil Konten (Hemat Token)
1. Untuk gambaran cepat semua topik, bobot IPS, atau daftar 38 indikator: baca `ringkasan-pembelajaran-pss.md` (`326` baris).
2. Untuk menyusun skenario nyata OPD, soal latihan, ceklis *Reward Vault*, atau bukti dukung tingkat kematangan EPSS: baca bagian **Peta Bagian Utama** di 50 baris pertama file `modul-01` sampai `modul-05`, lalu baca langsung rentang baris bab yang dibutuhkan (misalnya bab **Indikator Kematangan** di akhir setiap modul).
3. Jangan membaca ulang file di `sumber-pdf/` kecuali butuh memeriksa detail visual diagram tertentu.
4. Untuk dasar hukum (UU 28/2026) atau aturan JP (pedoman LAN): baca **Peta Bagian Utama** di awal file, yang mencantumkan halaman dan rentang Pasal, lalu baca bab yang dibutuhkan. Bahan modul yang masih merujuk Perpres 39/2019 perlu dicocokkan dengan UU 28/2026.
