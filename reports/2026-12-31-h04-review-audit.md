# Audit review H-04 dan pemakaian token

Tanggal: 2026-12-31. Diminta oleh owner. Sumber: transkrip lokal satu sesi Claude Code dan tiga subagent-nya, dibaca dengan skrip yang hanya mengeluarkan angka, nama tool dan nama file. Tidak ada isi percakapan atau data pribadi di sini.

## Ringkasan
- **Angka 250 ribu token itu salah tafsir.** 254.005 adalah *puncak konteks* reviewer di akhir putaran 3. Pemakaian kumulatif reviewer 3.348.930 token, 87% di antaranya baca-cache.
- **Kedua penolakan beralasan.** Dari 27 temuan tidak ada yang terbukti salah dan tidak ada yang di luar cakupan. Tidak semuanya perlu memblokir.
- **Biaya terbesar bukan review, melainkan sesi utama:** 31,1 juta token kumulatif, 81% dari biaya berbobot.
- **Pemborosan review yang terukur:** putaran 2 membaca ulang 80% teks yang tidak berubah, putaran 3 97%.
- Perbaikannya sudah dipasang dan dicoba pada perubahan ini sendiri: review ulang terakhir memakai 477 ribu token kumulatif, bukan 1,2 sampai 1,3 juta.

## 1. Garis waktu
Satu reviewer yang sama (role `reviewer`, model yang sama dengan sesi utama, sesuai aturan tier risiko) dipakai tiga kali dengan membangunkannya kembali. Skill: `thermo-nuclear-code-quality-review`, dimuat di putaran 1 dan sekali lagi di putaran 2 karena rumus ID tugas berubah di antaranya.

| Review round | Tokens (kumulatif) | Findings | Blocking | Resolved | Repeated findings |
|---|---:|---:|---:|---:|---:|
| 1, 13:00 sampai 13:04 UTC, tolak | 806.517 | 16 | 7 | 14 di putaran 2, sisanya di putaran 3 | 0 |
| 2, 13:13 sampai 13:15 UTC, tolak | 1.331.813 | 7 | 2 | 7 di putaran 3 | 2 (nomor 5 dan 12, baru tertutup sebagian) |
| 3, 13:17 sampai 13:18 UTC, lulus | 1.210.600 | 4 | 0 | 0, masuk Inbox | 0 |

- **Cakupan:** seluruh diff kode di setiap putaran (6, 6 dan 7 halaman). Putaran 1 juga membaca `control.mjs` utuh, kepala semua journey, dan diff `WORKFLOW.md` dan `AGENTS.md`. Putaran 2 dan 3 hanya menambah beberapa pencarian.
- **Pemeriksaan independen:** reviewer memeriksa setiap perbaikan dari kode. Ia tidak menjalankan tes; tes dijalankan sesi utama.
- **Alasan tolak 1:** pengurai shell buta terhadap komentar dan path `/c/`, setiap commit membuat agen dianggap penulis, `control.mjs` rusak tetap "lulus", penolakan palsu, dan amend tanpa jalan keluar.
- **Alasan tolak 2:** `rm -r` tidak lagi dikenali, dan `status; uninstall` mematikan gerbang.

## 2. Temuan
Path tanpa folder ada di `tools/ps-qa/`; baris menurut revisi saat ditemukan. "Blokir" adalah penilaian audit ini.

| ID | Tempat | Temuan | Jenis | Blokir? |
|---|---|---|---|---|
| R1-1 | `shell.cjs:40` | komentar dan kutip menyembunyikan perintah Git | penegakan | ya |
| R1-2 | `repo.cjs:31` | path `/c/...` dianggap di luar repo | penegakan | ya |
| R1-3 | `gate.cjs:242` | commit menandai agen sebagai penulis | fungsi | ya |
| R1-4 | `verify.cjs:19` | helper `control.mjs` tidak ikut diuji | penegakan | ya |
| R1-5 | `shell.cjs:87` | argumen dibaca sebagai file; tesnya menegaskan hasil yang salah | fungsi, tes | ya |
| R1-6 | `git-checks.cjs:26` | amend berakhir buntu tanpa petunjuk | fungsi, dokumen | ya, brief melarang jalan buntu |
| R1-7 | `verify.cjs:160` | `--quick` terblokir oleh journey | fungsi | cukup catatan |
| R1-8 | `setup.cjs:22` | konfigurasi ada dua kali: file dan generator | arsitektur | tidak, tetapi menghapus kode |
| R1-9 | `.gitattributes` | hook bisa menjadi CRLF, semua commit ditolak | fungsi | ya, PLAUSIBLE |
| R1-10 | `verify.cjs:146` | server yang tidak berhenti tetap lulus | fungsi | ya |
| R1-11 | `gate.cjs:245` | reviewer bisa dianggap penulis | fungsi | tidak |
| R1-12 | `shell.cjs:91` | dua uji berbeda untuk `sed -i` | maintainability | tidak |
| R1-13, 14 | `inspect.cjs:31`, `gate.cjs:20` | emoji terpotong; pola motion kurang | fungsi kecil | tidak |
| R1-15 | `gate.cjs` | nilai disimpan tetapi tidak pernah dibaca | slop | tidak |
| R1-16 | `verify.cjs` | kunci lepas setelah proses dimatikan | fungsi, PLAUSIBLE | tidak |
| R2-A | `shell.cjs:17` | `rm -r` menelan nama folder | penegakan | ya |
| R2-B | `shell.cjs:180` | hanya panggilan gerbang pertama yang dilihat | penegakan | ya |
| R2-C, D, E | `shell.cjs:20, 99, 136` | alias PowerShell, `perl -0pi`, path dengan variabel | fungsi | tidak |
| R2-F, G | `verify.cjs`, `checks.test.cjs` | pesan kunci; tes bisa goyah | dokumen, tes | tidak |
| R3-1 sampai 4 | `shell.cjs`, `gate.cjs`, tes | empat catatan kecil | fungsi kecil | tidak, di Inbox |

Selera gaya: 0. Terbukti salah: 0. Di luar cakupan: 0. Tidak ada temuan yang menambah syarat yang tidak pernah diminta; R1-8 paling dekat ke usulan rancangan, dan hasilnya kode lebih sedikit. R1-9 dan R1-16 tidak pernah direproduksi.

**Seharusnya ditemukan lebih awal:** R2-E dan R3-1 sudah ada di putaran 1. **Lahir dari perbaikan:** R2-A, B, D, F, G, sebagian R2-C, dan R3-2 sampai 4. Jadi sebagian besar temuan sesudah putaran 1 adalah regresi perbaikan, bukan sisa yang terlewat.

## 3. Akar masalah
1. **Satu file rapuh.** 10 dari 27 temuan ada di `shell.cjs`, yang menebak maksud perintah shell. Setiap kasus baru membuka kasus tetangga.
2. **Perbaikan tanpa mencari saudara kesalahannya.** Tesnya punya `rm -rf`, bukan `rm -r`.
3. **Reviewer dipanggil sebelum penulis selesai membaca.** Di putaran 1 dan 2 `self` masih terbuka. R2-A saya temukan sendiri, setelah putaran 2 sudah berjalan.
4. **Tes yang melewati jalur sebenarnya.** Commit di tes dijalankan langsung oleh Git, bukan lewat klien, sehingga R1-3 tak terlihat.
5. **Temuan hanya ada di laporan bebas**, jadi hanya reviewer lama yang tahu isinya.

| Pencegah | Bisa mencegah |
|---|---|
| Deslop | R1-15; tidak untuk cacat perilaku |
| Lint yang ada | tidak satu pun |
| Tes otomatis | R1-1 sampai 7, 10 dan 12, dan R2-A sampai E: semuanya kini punya tes. Tes putaran 2 terbukti merah dulu; tes putaran 1 ditulis bersama perbaikannya dan sebagian diuji dengan mutasi |
| Brief lebih baik | R1-6 sudah tersirat; selebihnya tidak |

Deslop dimuat dan dipakai; ia memang tidak dimaksudkan untuk mencari kasus tepi.

## 4. Pemakaian token
**Cara hitung.** Satu respons API ditulis sebagai beberapa baris dengan ID pesan yang sama, jadi tiap ID dihitung sekali. Transkrip subagent terpisah dari induk dan tidak ada ID yang muncul di keduanya. Tidak ada kompaksi atau fork. Batas waktu: laporan pertama H-04 (13:24 UTC). "Berbobot" memakai rasio harga API resmi model yang dipakai terhadap input: output 5, tulis-cache 5 menit 1,25, tulis-cache 1 jam 2, baca-cache 0,05.

| Terukur | Input | Output | Tulis cache | Baca cache | Kumulatif | Berbobot | Puncak konteks |
|---|---:|---:|---:|---:|---:|---:|---:|
| Sesi utama, sekaligus pelaksana | 160 | 194.895 | 542.548 | 30.379.059 | 31.116.662 | 3.578.684 | 612.427 |
| Reviewer putaran 1 | 20 | 24.804 | 140.468 | 641.225 | 806.517 | 331.686 | 142.635 |
| Reviewer putaran 2 | 18 | 8.660 | 201.351 | 1.121.784 | 1.331.813 | 351.096 | 202.930 |
| Reviewer putaran 3 | 12 | 3.544 | 51.724 | 1.155.320 | 1.210.600 | 140.153 | 254.005 |
| **Jumlah** | 210 | 231.903 | 936.091 | 33.297.388 | 34.465.592 | 4.401.619 | |

Tidak ada agen `worker` atau `designer`; sesi utama yang menulis. **Kuota langganan: tidak terverifikasi.** Transkrip tidak mencatatnya, dan bobot harga API bukan rumus kuota.

**Menurut sumber (perkiraan** dari jumlah karakter; termasuk penalaran yang tidak terlihat):

| Sesi utama | Dimuat | Reviewer, tiga putaran | Dimuat |
|---|---:|---|---:|
| Kode dan perintah yang ditulis | 145 ribu | Halaman diff | 151 ribu |
| Halaman diff untuk self-review | 97 ribu | Perintah lain, termasuk journey dan diff dokumen | 35 ribu |
| Keluaran verifikasi, lint, dan helper | 66 ribu | `control.mjs`, aturan peran, panduan, tiket | 17 ribu |
| Dokumentasi hook dari web | 59 ribu | Pesan dan skill | 15 ribu |
| Dokumen proyek | 43 ribu | | |
| Keluaran tes | 12 ribu | | |

## 5. Pemborosan konteks terbesar
1. **Konteks sesi utama yang terus dibawa.** Bahan awal (dokumentasi hook, dokumen proyek) dibaca ulang dari cache di setiap langkah sampai akhir.
2. **Membaca ulang yang tidak berubah:** sekitar 180 ribu karakter di putaran 2 dan 3, kira-kira 80 ribu token (perkiraan).
3. **Membangunkan reviewer setelah 8,5 menit.** Cache 5 menit sudah habis: panggilan pertama putaran 2 menulis ulang 143.325 token (terukur), setengah biaya berbobot putaran itu.
4. **Self-review hampir penuh dua kali** di sesi utama.

Tidak boros: `control.mjs` dibaca utuh, tetapi menghasilkan R1-4 dan R1-10. Kepala semua journey (25 ribu karakter) tidak menghasilkan temuan.

**Nilai per putaran.** Putaran 1 paling bernilai: 16 temuan. Putaran 2 perlu, karena dua celah baru benar-benar ada, tetapi terlalu mahal untuk 19 ribu karakter teks baru. Putaran 3 hanya memeriksa 3 ribu karakter baru dengan membaca 103 ribu.

## 6. Yang sudah diubah (D-69)
| Perubahan | Menjawab |
|---|---|
| Review ulang membaca selisih (`inspect --since`); review penuh lagi bila lebih dari separuh berubah atau titik awal bergeser | pemborosan 2 |
| Temuan tercatat dengan ID, `block` atau `note`, dan hanya reviewer yang menutupnya | akar 5 |
| Reviewer baru per putaran; pesan awalnya memuat selisih dan temuan terbuka | pemborosan 3 |
| Reviewer ditolak sebelum penulis mencatat `self` | akar 3 |
| Penulis juga boleh membaca selisih saja | pemborosan 4 |
| Aturan memperbaiki temuan: cari saudaranya, tes merah dulu, hapus bila bisa | akar 1, 2 |
| Perubahan kecil dan biasa cukup `self` dan pemeriksaan final; aplikasi inti, akses, data dan gerbang selalu direview | proporsi risiko |

Sengaja tidak dibuat: batas token atau putaran, ringkasan bukti baru, dan registry skill. Keluaran verifikasi sudah ringkas.

**Pembagian prinsip skill**
- **Semua penulis:** pakai logika yang sudah ada, tanpa lapisan spekulatif, tanpa kode mati, dan hapus sebelum menambah kasus (`WORKFLOW.md`, "Quality gate").
- **Mesin:** ESLint, Oxlint, type-check, tes, urutan review, ukuran dan jenis perubahan.
- **Reviewer:** struktur, batas modul, kasus tepi, dan pertanyaan apakah sebuah bagian bisa hilang.
- **Audit berkala (H-03):** file di atas 1.000 baris dan duplikasi antar-Langkah, bukan per perubahan.

## 7. Bukti pada perubahan ini
Aturan baru melewati alurnya sendiri, dengan dua reviewer baru.

| Terukur | Kumulatif | Berbobot | Puncak konteks | Hasil |
|---|---:|---:|---:|---|
| Review penuh | 1.426.488 | 379.485 | 169.041 | tolak: F1, F2, F3; lima catatan |
| Review ulang, selisih saja | 477.151 | 128.571 | 74.065 | lulus, F1 sampai F3 ditutup |

F1 dan F3 adalah celah nyata yang meloloskan perubahan tanpa review; F2 membuat agen macet. Review penuh yang mahal itu terbayar.

## 8. Perkiraan penghematan
Metode: biaya terukur review ulang baru dipakai untuk putaran 3; untuk putaran 2 ditambah selisih yang lebih besar dan keluaran yang lebih panjang.

| Review H-04 | Dulu, terukur | Dengan alur baru, perkiraan |
|---|---:|---:|
| Kumulatif | 3,35 juta | sekitar 1,9 juta (turun 45%) |
| Berbobot | 823 ribu | sekitar 630 ribu (turun 25%) |

Bobotnya turun lebih sedikit karena reviewer baru menulis cache dari nol: dibanding putaran 3 lama yang cache-nya masih hangat, hematnya hanya 8%. Hemat terbesar datang bila jeda antarputaran lebih dari 5 menit. Penghematan dari perubahan kecil tanpa reviewer tidak saya taksir, karena jumlahnya per minggu belum terukur.

## 9. Risiko dan batas
- Perubahan besar bisa dipecah menjadi potongan kecil. Gerbang tidak melihatnya; riwayat Git memperlihatkannya.
- Batas 40 baris dan 3 file adalah pilihan, belum teruji lama.
- Review inkremental percaya bahwa review pertama lengkap. Karena itu review pertama tidak dibatasi.
- `shell.cjs` tetap bagian yang paling rapuh. Usul: hapus tebakan file sasaran dan andalkan perbandingan kode sebelum dan sesudah perintah. Itu melonggarkan penolakan di muka, jadi keputusan owner.
- Biaya terbesar, konteks sesi utama, hanya turun bila sesi dipecah per tahap. Audit ini tidak mengubahnya.
- Pembagian per sumber dan bagian 8 adalah perkiraan. Kuota langganan tidak terverifikasi.
