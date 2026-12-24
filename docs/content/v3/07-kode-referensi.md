# Kartu rancangan: Kode Referensi (materi 7)

Status: belum dilihat owner, sudah dibangun, belum dicoba owner. Dasar: `modul-01` 2.2.4 dan 6.4. Cara menggabungkan tabel: praktik meja.

**Setelah ini agen bisa:** memakai kode supaya dua tabel bisa digabung.

1. **Yang salah di tempat kerja:** hasil periksa mata (Dinas Kesehatan) dan daftar anak (Dinas Pendidikan) digabung lewat nama. Kacamata Rizki jatuh ke anak lain. Rizki tetap tidak bisa membaca papan.
2. **Peserta membuatnya sendiri:** nama yang sama persis ada di kedua daftar. Nomornya terlihat, tanpa peringatan.
3. **Akibatnya:** papan tulis tetap buram, kacamata terbawa ke kecamatan lain.
4. **Hitungan di kepala:** 8 + 5 + 4 = 17 kacamata.
5. **Asal tekan gagal:** peluang layar 1 satu dari 120, layar 2 diketik, layar 3 satu dari 256, layar 4 satu dari 64. Salah: kasus baru.

| Layar | Yang dikerjakan | Cara asal dan akibatnya | Yang jadi diketahui |
|---|---|---|---|
| 1. Bagikan kacamata | Hubungkan 4 kacamata (Rizki Ananda 417, Nayla Sari 205, Nayla Sari 362, Fajar 318) ke 5 anak (Nayla Sari 362, Nayla Sari 205, Rizki Ananda 153, Riski Ananda 417, Fajar 318). | Lewat nama, dari atas: hanya Fajar bisa membaca. Dua Nayla tertukar, kacamata Rizki dipakai anak bermata sehat. | Nama bisa kembar atau beda ejaan. Nomor menunjuk satu anak |
| 2. Muat mobil Sangir (13.11.01) | Ketik kata pencarian, baris yang cocok naik. Sangir 8, Kec. Sangir 5, SGR 4 (ketiganya 13.11.01), Sangir Jujuan 6 (13.11.04), Sangir Batang Hari 7 (13.11.05), Sungai Pagu 9 (13.11.02). | "Sangir": 26 naik, 13 milik kecamatan lain, 4 dari SGR tertinggal. Kodenya: pas 17. | Tulisan berubah-ubah, kodenya tetap |
| 3. Dua daftar kode | Kotak berkode Kesehatan, isi kode Pendidikannya. Kesehatan: 01 Sangir 14, 02 Sungai Pagu 9, 03 Pauh Duo 12, 04 Sangir Jujuan 6. Pendidikan: 01 Pauh Duo, 02 Sangir, 03 Sangir Jujuan, 04 Sungai Pagu. Daftarnya bisa dibuka. | 01 disalin ke 01: semua 41 kacamata salah alamat. Seharusnya 02, 04, 01, 03. | Kode berguna kalau kedua pihak memakainya bersama. Isiannya jadi tabel penghubung (bridging) |
| 4. Tiga paket | Pilih satu dari 4 tujuan per paket, kirim sekaligus: Rizki Ananda 126, "Sangir B." 13.11.07, kotak 03 Kesehatan. | Ke Rizki Ananda 340, Sangir Batang Hari, 03 Pendidikan: semua meleset. Seharusnya Riski A. 126, Sangir Balai Janggo, 01. | Kode sama: langsung gabung. Kode beda: pakai penghubung |

**Dibandingkan 1.3 dan 5.4 sekarang**
- **Tetap:** nama Sangir yang mirip. Di ringkasan: NIK, data induk, kode tidak membuat angkanya benar.
- **Lebih lemah dari 0.3:** kartu dicocokkan sampai pas, lalu pilihan ganda.
- **Lebih baik:** peserta menggabungkan sendiri, korbannya terlihat.

**Belum pasti**
- NIK rujukan tunggal penduduk, tetapi data pribadi. Dipakai nomor siswa contoh, tiga angka.
- Kode 01 sampai 04 karangan. Contoh nyata untuk layar 3: Solok Selatan 13.11 di Kemendagri, 1310 di BPS. Di BPS, 1311 itu Dharmasraya. Penghubungnya di sig.bps.go.id.
- Untuk BPS: kode wilayah mana yang dipakai OPD di templat?
