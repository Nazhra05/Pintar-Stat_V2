# Audit pemakaian agent dan skill Pintar-Stat_V2

- **Tanggal audit:** 2026-12-31
- **Rentang data:** 17 sampai 31 Desember 2026
- **Sifat:** hanya-baca. Selama audit tidak ada kode, pengaturan, plugin, atau skill yang diubah.
- **Status usulan saat audit:** belum ada yang dikerjakan, menunggu keputusan owner.
- **Catatan sejarah:** laporan ini menggambarkan keadaan sebelum H-04. Aturan yang berlaku sekarang ada di `WORKFLOW.md`, bagian "Quality gate" (D-68, D-69).

## Ringkasan

Pemeriksaan otomatis (type-check, lint, test, journey di browser) hampir selalu dijalankan, tetapi review kode terpisah berhenti setelah 23 Desember. Kegagalan umumnya dilaporkan terbuka.

| Pertanyaan | Jawaban singkat |
|---|---|
| Task implementasi yang bisa dipetakan | 109 |
| Dikerjakan langsung oleh sesi utama | 72 (66%) |
| Task besar sejak D-41 yang melewati worker, designer, dan reviewer | 1 dari 45 |
| Task dengan bukti Deslop benar-benar dijalankan | 2 dari 109 |
| Perubahan besar yang mendapat Thermo | 3 dari 64, dan 0 dari 47 setelah UI-03 |
| Task UI dengan bukti browser | 97 dari 98 |
| Task auth yang direview agent terpisah | 1 dari 7 |

## 1. Metode

- **Sumber:** 43 sesi utama dan 161 transkrip subagent Claude Code dari folder kerja repository ini, dicocokkan dengan riwayat git. Repository dikenali dari remote `origin` (Pintar-Stat_V2). Sesi di luar repository ini dikeluarkan.
- **Satu task implementasi** adalah satu commit di `main` yang mengubah kode aplikasi, test, atau config, dan terbukti dibuat oleh sesi Claude lokal.
- **Tidak dihitung:**
  - commit merge, dan commit yang hanya berisi dokumen, gambar, atau journey;
  - 3 commit alat kerja: `ad28a7a`, `7681724`, `8ef32f6`;
  - 12 commit 21 dan 22 Desember yang tidak punya transkrip lokal, kemungkinan besar dibuat di Antigravity.
- **Task besar:** mengubah logika dan UI, minimal 300 baris. **Perubahan besar** (dipakai untuk Thermo): minimal 300 baris, jenis apa pun.
- Perintah yang sama di sesi hasil fork dihitung sekali.

### Aturan yang berlaku per periode

| Periode | Mulai (WIB) | Commit | Aturan utama |
|---|---|---|---|
| A | 17 Des, 08.29 | `c61ecd4` | Verifikasi lewat aplikasi nyata (W-12), ESLint; subagent hanya atas permintaan di luar alur router |
| B | 21 Des, 09.11 | `ad28a7a` | Pipeline kode: `deslop`, lalu Thermo, lalu Oxlint. UI: `impeccable` atau `anti-ui-slop`, lalu `better-interface` |
| C | 23 Des, 11.33 | `3e718e9` | D-41: task kecil oleh sesi utama; task besar lewat worker, designer, lalu reviewer |

Tambahan di periode C: D-47 (24 Desember) membolehkan Langkah dibangun subagent dengan model sesi utama. D-47 tidak menghapus tahap review.

### Arti status bukti

| Status | Arti |
|---|---|
| Configured | Tertulis di aturan atau di definisi agent |
| Available | Muncul di daftar skill sesi |
| Preloaded | Teks skill masuk otomatis saat agent mulai |
| Explicitly invoked | Dipanggil lewat Skill tool |
| Directly read | Berkas `SKILL.md` dibuka langsung |
| Evidence of application | Ada jejak hasil: temuan, perubahan, atau perintah yang dijalankan |
| Unverified | Tidak ada jejak yang membuktikan atau membantah |

Nama skill yang hanya disebut dalam percakapan tidak dihitung sebagai pemakaian.

## 2. Pemakaian agent

| Pelaku | Task | Dari 109 |
|---|---|---|
| Sesi utama langsung | 72 | 66% |
| Subagent `general-purpose` sebagai pembuat kode | 30 | 28% |
| `worker` | 6 | 6% |
| `designer` | 2 | 2% |
| `reviewer` | 11 | 10% |

- UI-03 (halaman Belajar, `62dc09f`) memakai worker dan designer sekaligus, sehingga jumlah pembuat kode lebih satu dari 109. Reviewer dihitung terpisah.
- Dari 11 task dengan reviewer, 8 berupa review mutu atau review tiket. Tiga lainnya (`1510c9a`, `cd20f62`, `b9ef98b`) hanya "pembacaan buta" atas gambar layar.
- Ketiga peran baru tersedia di Claude Code sejak 23 Desember. Sebelum itu semua pembuat kode bertipe `general-purpose`.
- Sejak D-41 ada 45 task besar. Hanya UI-03 yang melewati rantai lengkap.

### Transkrip subagent

| Tipe | Transkrip | Catatan |
|---|---|---|
| `general-purpose` | 104 | pembuat kode, kartu desain, petunjuk, riset, review |
| `worker` | 18 | 1 di antaranya uji muat |
| `reviewer` | 17 | 1 di antaranya uji muat |
| `web-fetch` | 13 | membaca halaman web |
| `designer` | 9 | 1 di antaranya uji muat |

## 3. Pemakaian skill per agent

Angka adalah jumlah panggilan lewat Skill tool, termasuk uji muat 23 Desember.

| Skill | Utama | general-purpose | worker | designer | reviewer |
|---|---|---|---|---|---|
| `interactive-learning-architect` | 12 | 12 | 9 | 0 | 0 |
| `better-interface` | 5 | 3 | 0 | 0 | 4 |
| 7 `better-*` lain, masing-masing | 3 sampai 4 | 1 | 0 | 0 | 2 sampai 3 |
| `impeccable` | 4 | 0 | 0 | 6 | 0 |
| `emil-design-eng` | 2 | 6 | 0 | 5 | 0 |
| `verify-pintar-stat` | 1 | 0 | 0 | 3 | 2 |
| `independent-interactive-learning-reviewer` | 2 | 5 | 0 | 0 | 0 |
| `thermo-nuclear-code-quality-review` | 0 (1 gagal dimuat) | 0 | 0 | 0 | 4 |
| `deslop` | 0 | 1 | 0 (18 preload) | 0 | 0 |

### Status bukti

| Status | Temuan |
|---|---|
| Configured | `deslop` untuk worker; `impeccable` dan `emil-design-eng` untuk designer; Thermo dan `better-interface` untuk reviewer |
| Available | 69 sampai 100 skill terdaftar per sesi |
| Preloaded | Hanya `deslop`, pada 18 dari 18 worker |
| Explicitly invoked | Tabel di atas |
| Directly read | `interactive-learning-architect` 45 kali, `verify-pintar-stat` 45 kali, `router` 12 kali; sebagian mungkin dibaca untuk disunting |
| Evidence of application | Laporan reviewer dengan temuan; journey yang benar-benar dijalankan |
| Unverified | Penerapan `deslop` oleh 17 worker yang bekerja sungguhan |

Tentang `deslop` pada worker: tidak satu pun dari 17 laporan menyebut `deslop`, dan hanya 6 worker yang terlihat membaca isi diff setelah perubahan terakhir. Ini tidak membuktikan bahwa `deslop` tidak diterapkan.

## 4. Review Deslop dan Thermo

### Deslop

| Bukti | Task |
|---|---|
| Dijalankan, ada laporannya (2 dari 109) | `517adeb` (pilot Kelas 0, tidak ada yang perlu dibersihkan), `0bbe156` (S-01, ada yang dibersihkan) |
| Hanya preload pada worker (6 dari 109) | `62dc09f`, `ef02280`, `23a3099`, `1510c9a`, `cd20f62`, `b9ef98b` |
| Tidak ada jejak (101 dari 109) | sisanya |

### Thermo Nuclear Code Quality Review

| Task | Isi | Pelaku |
|---|---|---|
| `0bbe156` | S-01, polish semua halaman | `general-purpose`, membaca `SKILL.md` |
| `7f76d7e` | S-02, layar login dan pendaftaran | `reviewer` |
| `0f68834`, `f126b6d` | R-10 sampai R-13, perbaikan dari review belajar | `reviewer`, satu review untuk keduanya |
| `62dc09f` | UI-03, halaman Belajar dan Kelas | `reviewer` dengan model utama |

Dari 64 perubahan besar, 3 mendapat Thermo (`7f76d7e`, `f126b6d`, `62dc09f`). Setelah UI-03: 0 dari 47.

## 5. Kepatuhan verifikasi

| Pemeriksaan | Perintah yang memuatnya | Task yang menjalankannya | Setelah perubahan terakhir |
|---|---|---|---|
| ESLint | 544 | 105 dari 109 (96%) | 102 (94%) |
| TypeScript | 653 | 106 dari 109 (97%) | 100 (92%) |
| Vitest | 607 | 104 dari 109 (95%) | 92 (84%) |
| Oxlint (wajib sejak 21 Des) | 289 | 84 dari 91 (92%) | 76 (84%) |
| Playwright E2E | 76 | 51 dari 109 (47%) | 41 (38%) |
| Browser, untuk task UI | 635 journey | 97 dari 98 (99%), termasuk cara browser lain | minimal 84 (86%) |
| Build production | 8 langsung, 408 lewat `control.mjs up` | tidak dihitung per task | tidak dihitung |

- Angka ini batas bawah, karena sebagian pemeriksaan berjalan lewat skrip pembungkus.
- Satu task UI tanpa bukti browser sendiri adalah `ff37a48`, dasar bersama untuk `ef02280`.
- Lima task tanpa Vitest yang terdeteksi: `88098ad`, `bfd7476`, `12a29c2`, `41001ae`, `565dd35`. Dua yang pertama dilaporkan lolos 242 dari 242 lewat skrip pembungkus. Tiga lainnya perubahan tampilan.

## 6. Nasib kegagalan

| Status | Temuan |
|---|---|
| Diselesaikan | Pada contoh yang ditelusuri, kegagalan type-check, lint, dan journey diperbaiki sebelum commit |
| Dibiarkan sementara, tetapi dicatat | Test "ranks Diskominfo 7 of 10" merah di 55 dari 63 task antara 23 dan 27 Desember, karena database dev berisi akun nyata. Tercatat di `HANDOFF.md` dan Inbox. Selesai di `9c587ff` |
| Kegagalan lama yang menutupi bug | `e2e/foundation.spec.ts` merah dari 23 sampai 27 Desember. Setelah test dibetulkan, terlihat bug nyata: garis fokus keyboard terlambat muncul. Selesai di `d40c364` |
| Dilewati paksa | Tidak ditemukan `--no-verify`, force-push, atau test yang dimatikan agar lolos |

Batas waktu test dinaikkan dari 5 ke 15 detik di `cb19136`. Alasannya ditulis di commit, dan test yang lambat juga dipercepat.

## 7. Klaim selesai tanpa bukti cukup

- **`df8b7cb`:** di-push sebelum hasil test dibaca, padahal satu file test gagal. Agent mengakuinya di pesan berikutnya. Semua test lolos setelah server uji dimatikan.
- **`cf3e6b1`:** di-commit dengan satu test gagal, lalu diperbaiki sebelum push menjadi `ff37a48`.
- **Penyebab yang terlihat:** test, commit, dan push pernah dirangkai dalam satu perintah tanpa syarat lolos. Pola ini juga ada di `cb19136`, yang kebetulan lolos.
- Pada contoh yang diperiksa tidak ditemukan klaim "lolos" yang ternyata palsu.

## 8. Quality gate yang hilang

1. **Review kode dan UI setelah 23 Desember.** Aturannya menunggu owner melihat versi pertama, lalu tidak ada yang memicunya lagi. Agent beberapa kali menulis "belum direview" (`ef02280`, `eee9285`, `0750b19`, `c143c93`).
2. **Review auth.** Dari 7 task auth, hanya `7f76d7e` yang direview agent terpisah.

   | Task auth | Reviewer terpisah | Mutation check |
   |---|---|---|
   | `01d111d` login Google dan persetujuan admin | tidak | ya |
   | `7f76d7e` layar login dan pendaftaran | ya | tidak ditemukan |
   | `c8696c9` pilihan agen dan admin | tidak | ya |
   | `f045225` lebih dari satu admin | tidak | ya |
   | `0750b19` pendaftaran BPS dan umum | tidak, tetapi dibaca ulang sesi utama berikutnya | ya |
   | `17d6205` akun umum mendaftar ke OPD atau BPS | tidak | ya |
   | `0a0b193` pindah OPD | tidak | ya |

   Pembacaan ulang `0750b19` menemukan 2 hal, yang diperbaiki di `17d6205`.
3. **Deslop untuk pembuat Langkah.** 15 task sejak 23 Desember dibangun `general-purpose`, yang tidak mendapat preload `deslop`.

## 9. Context yang berulang

- **Delapan skill `better-*`** (sekitar 19.000 token) dimuat pada 31 Desember untuk review 0.1, lalu terbawa lagi setelah dua kali compact, padahal pekerjaannya sudah berganti ke 0.2. Pola yang sama terjadi pada 17 Desember.
- **`HANDOFF.md`** dibaca 87 kali di 38 sesi utama, paling banyak 6 kali dalam satu sesi.
- **28 skill Blender** (sekitar 1.700 token per daftar skill) tidak pernah dipakai di proyek ini.
- **`interactive-learning-architect`** dimuat oleh tiap pembuat Langkah. Ini bukan pemborosan, karena context mereka terpisah.

Jumlah token adalah perkiraan dari panjang teks, empat karakter per token.

## 10. Aturan yang sering tidak diikuti

| Aturan | Kenyataan |
|---|---|
| Task besar lewat tiga peran (D-41) | 1 dari 45 |
| Pipeline periode B | `01d111d` tanpa `deslop`, Thermo, dan `better-interface`; diakui agent pada 23 Desember |
| Ringkasan maksimal 8 sampai 10 baris | 237 dari 393 pesan penutup sejak 23 Desember (60%) lebih dari 10 baris |
| Maksimal 2 subagent (`WORKFLOW.md`) | sering 3, sekali 4; D-47 membolehkan 3, jadi aturannya bertentangan |
| Reviewer tidak menjalankan test | dilanggar sekali, pada review R-10 sampai R-13 |
| Worker menjalankan Oxlint | 2 dari 17 tidak |

Yang dipatuhi baik: format Conventional Commits (192 dari 192) dan panjang judul commit (188 dari 192). Tidak ditemukan subagent yang melakukan commit.

## 11. Usulan perbaikan harness

| No | Usulan | Menjawab |
|---|---|---|
| 1 | Satu perintah pemeriksaan yang menghentikan commit kalau ada yang gagal | bagian 7 |
| 2 | Pemicu review yang jelas: auth selalu direview, task besar dicatat "menunggu review" di `HANDOFF.md` | bagian 8 |
| 3 | Pembuat Langkah memakai `worker` dengan model utama, supaya `deslop` ikut termuat | bagian 4 dan 8 |
| 4 | Laporan worker wajib memuat satu baris hasil `deslop` | bagian 3 |
| 5 | Samakan batas subagent, dan ganti `npm run lint` di aturan peran, karena perintah itu gagal akibat skrip lama di `.verify-runs/` | bagian 10 |
| 6 | Muat hanya `better-*` yang relevan, dan matikan plugin Blender di proyek ini | bagian 9 |
| 7 | Longgarkan batas ringkasan 8 sampai 10 baris, atau tegakkan | bagian 10 |

Usulan 1 sampai 3 paling berpengaruh.

## 12. Keterbatasan

- Tidak ada transkrip sebelum 17 Desember. Sesi Antigravity dan sesi cloud tidak ikut.
- Pembagian task ke agent memakai jejak perubahan file, dan hasil lolos atau gagal dibaca dari teks keluaran. Keduanya bisa meleset di beberapa task.
- Skill yang termuat tidak membuktikan skill itu diterapkan. Tidak adanya catatan panggilan juga tidak membuktikan sebaliknya.
- Puluhan contoh diperiksa secara rinci, bukan semua 109 task.
- Pengambilan keputusan yang terjadi di luar sesi, misalnya izin lisan owner untuk melewati review, tidak terlihat di data ini.
