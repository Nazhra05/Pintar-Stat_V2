# Kartu rancangan: Metadata Variabel (materi 22)

Status: disetujui owner pada 2026-12-25. Dasar: `modul-03` Tabel 4 (atribut metadata variabel), `modul-01` 6.2 (berguna waktu petugas berganti), jawaban BPS tentang INDAH. Cerita dan angka rekaan.

**Setelah ini agen bisa:** mengisi metadata variabel untuk data kantornya.

1. **Yang salah di tempat kerja:** kolom nomor telepon disimpan sebagai angka. Nol di depannya hilang, dan 40 keluarga tidak bisa dihubungi waktu bantuannya datang.
2. **Peserta membuatnya sendiri:** nomor telepon isinya angka, jadi wajar dipilih "angka".
3. **Akibatnya:** telepon tidak tersambung, bayi dan nenek tertahan di pintu, petugas baru menebak.
4. **Hitungan di kepala:** batas umur, dari 0 sampai yang masih mungkin.
5. **Asal tekan gagal:** layar 1 diketik, layar 2 satu dari 81, layar 3 satu dari 729. Salah: kolom baru.

| Layar | Yang dikerjakan | Cara asal dan akibatnya | Yang jadi diketahui |
|---|---|---|---|
| 1. Penjaga pintu | Kolom umur di formulir punya penjaga. Tentukan angka terkecil dan terbesar yang boleh masuk, lalu buka pintunya. Datang bayi 0 tahun, nenek 87, "250", "-3". | 1 sampai 60: bayi dan nenek menangis di luar. 0 sampai 999: "250" masuk, dan kuenya dipesan dengan 250 lilin. | **Aturan Validasi** menahan yang mustahil, bukan yang jarang |
| 2. Angka atau teks | Empat kolom masuk ke komputer: nomor telepon, jumlah anak, kode kecamatan, tanggal lahir. Pilih angka, teks, atau tanggal, lalu simpan. | Telepon jadi angka: 0812 menjadi 812, tidak tersambung. Jumlah anak jadi teks: tidak bisa dijumlahkan. | **Tipe Data**: yang tidak pernah dijumlahkan disimpan sebagai teks |
| 3. Tari menggantikanmu | Besok kamu pindah kantor. Isi kartu untuk tiga kolom sewa perahu dari buku catatanmu: waktunya dan aturannya. Sebulan kemudian Tari mengisi tabel hanya dari kartu itu. | Dikosongkan: Tari menebak. Ia menulis "lima", memakai angka tahun lalu, dan mengisi 0 waktu dermaganya tutup. | **Referensi Waktu** dan aturan membuat orang lain mengisi hal yang sama |
| 4. Datamu sendiri | Isi lima bagian untuk Dataku. Lima isian Standar Data dari pelajaran sebelumnya sudah masuk. Lalu Tari mengisi dua baris contoh menurut kartumu. | Tipe teks untuk jumlah: totalnya tidak keluar. "Boleh dibuka umum": ditanya dulu apakah ada nama, NIK, atau alamat. | 10 dari 13 isian di INDAH sudah siap |

**Dibandingkan 6.2 sekarang**
- **Tetap:** lima isian Dataku dan bentuk simpanannya, pertanyaan tentang data pribadi, 10 dari 13 isian. Siapa menulis (OPD), memasukkan (operator walidata), dan memeriksa (BPS) menjadi satu kalimat di ringkasan.
- **Lebih lemah dari 0.3:** formulir diisi tanpa akibat, lalu memasangkan tugas.
- **Lebih baik:** tiap isian punya akibat yang kelihatan.

**Belum pasti**
- Layar 4 tidak bisa dinilai benar atau salah untuk data yang namanya diganti. Ujiannya di layar 3.
- Alur INDAH tidak lagi dilatih, karena materi 16 sudah melatih mengirim dan memperbaiki yang kembali (disetujui owner pada 2026-12-25).
- Apakah INDAH meminta tipe data dengan istilah komputer (Integer, String)? Modul 3 menulisnya begitu. Usul: "angka" dan "teks", istilah aslinya di ringkasan.
