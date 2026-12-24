export type Takeaway = { title: string; rule: string; learned: string };

// Langkah that exist in the app (D-33 pilot), keyed "<kelas>.<langkah>".
// Text from docs/content/kelas-<K>/, section "Takeaway card" (Kelas 1: "Screens", Simpan).
// `skill` is what the agent can do afterwards, listed under "Yang akan kamu kuasai" on the Kelas page.
const BUILT: Record<string, { skill: string; takeaway: Takeaway }> = {
  "0.1": {
    skill: "Membedakan data mentah dan statistik di pekerjaanmu",
    takeaway: {
      title: "Data dan Statistik",
      rule: "Data mentah adalah catatan satu per satu. Statistik adalah data yang sudah diolah, hasilnya berupa angka.",
      learned: "membedakan data mentah dan statistik di pekerjaanmu sehari-hari.",
    },
  },
  "0.2": {
    skill: "Mengolah catatan menjadi angka yang menjawab pertanyaan",
    takeaway: {
      title: "Mengolah Data",
      rule: "Mengolah data berarti mengubah banyak catatan menjadi rekap (tabulasi) yang menjawab pertanyaan.",
      learned: "mengolah data mentah menjadi statistik yang bisa dibaca orang lain.",
    },
  },
  "0.3": {
    skill: "Memilih cara mendapat data: sensus, survei, atau Kompromin",
    takeaway: {
      title: "Sensus, Survei, Kompromin",
      rule: "Sensus mendata semua, survei menanya sebagian untuk memperkirakan semuanya, Kompromin merangkum catatan yang sudah ada. OPD memakai survei atau Kompromin.",
      learned: "memilih cara mendapat data sesuai kebutuhan, dan bahwa pekerjaanmu termasuk statistik.",
    },
  },
  "0.4": {
    skill: "Mengenali data mana yang dikerjakan kantormu dan mana yang diminta",
    takeaway: {
      title: "Statistik Dasar, Sektoral, Khusus",
      rule: "Statistik dasar dibuat BPS untuk keperluan luas. Statistik sektoral dibuat instansi pemerintah untuk tugasnya. Statistik khusus dibuat lembaga atau masyarakat untuk kebutuhannya sendiri.",
      learned: "tiga jenis statistik, dan bahwa rekap yang kamu susun di OPD adalah statistik sektoral.",
    },
  },
  "1.1": {
    skill: "Mengisi tabel supaya tidak ada baris yang terlewat",
    takeaway: {
      title: "Tabel Rapi",
      rule: "Satu baris untuk satu hal, satu sel untuk satu nilai. Satuannya ditulis di judul kolom, dan setiap baris lengkap sendiri.",
      learned: "tabel rapi, dan interoperabilitas data.",
    },
  },
  "1.2": {
    skill: "Menyamakan satuan sebelum menjumlahkan",
    takeaway: {
      title: "Satuan",
      rule: "Satu kolom, satu satuan, tertulis di judul kolom. Samakan dulu satuannya sebelum menjumlahkan, dan tanyakan kalau isinya belum jelas.",
      learned: "satuan dan ukuran, serta menyamakan satuan sebelum menjumlahkan.",
    },
  },
  "1.3": {
    skill: "Menggabungkan dua tabel lewat kode, bukan lewat nama",
    takeaway: {
      title: "Kode Referensi",
      rule: "Gabungkan tabel lewat kode, bukan lewat nama. Kodenya harus dari daftar yang sama. Kalau daftarnya beda, pakai tabel penghubung.",
      learned: "kode referensi dan data induk, serta menghubungkan dua daftar kode.",
    },
  },
  "1.4": {
    skill: "Membedakan angka nol dan data yang belum dilaporkan",
    takeaway: {
      title: "Data Kosong dan Nol",
      rule: "Angka 0 hanya untuk yang melapor nol. Yang belum melapor dibiarkan kosong dengan catatan, dan total selalu menyebut berapa yang sudah melapor.",
      learned: "missing value dan kelengkapan data.",
    },
  },
  "2.1": {
    skill: "Menemukan angka yang membuat total tidak cocok",
    takeaway: {
      title: "Konsistensi Total",
      rule: "Kalau total tidak cocok, jangan ganti totalnya supaya pas. Telusuri baris dan kolomnya, lalu kembali ke sumber datanya. Total yang cocok pun belum tentu isinya benar.",
      learned: "konsistensi total baris dan kolom.",
    },
  },
  "2.2": {
    skill: "Menentukan persentase itu dari berapa",
    takeaway: {
      title: "Persentase",
      rule: "Persen baru berarti kalau tahu dari berapa. Sebutkan jumlah pembaginya, dan hitung ulang dari jumlahnya kalau beberapa kelompok digabung.",
      learned: "persentase dan pembaginya.",
    },
  },
  "2.3": {
    skill: "Memilih angka yang mewakili data: rata-rata atau median",
    takeaway: {
      title: "Rata-rata dan Median",
      rule: "Kalau yang dicari jatah yang sama besar, pakai rata-rata. Kalau yang dicari kebiasaan dan ada angka yang jauh sendiri, periksa dulu angka itu, lalu pakai median.",
      learned: "rata-rata dan median.",
    },
  },
  "2.4": {
    skill: "Menghitung perubahan sebagai jumlah dan sebagai persen",
    takeaway: {
      title: "Pertumbuhan",
      rule: "Pertumbuhan dihitung dari keadaan sebelumnya. Tulis selisihnya dan persennya, dan sebutkan dibanding kapan.",
      learned: "pertumbuhan dan waktu pembandingnya.",
    },
  },
  "3.1": {
    skill: "Memilih grafik yang cocok dengan pertanyaannya",
    takeaway: {
      title: "Grafik untuk pertanyaan",
      rule: "Pilih grafik batang untuk membandingkan wilayah, garis untuk tren waktu, dan lingkaran untuk porsi 100%.",
      learned: "jenis grafik.",
    },
  },
  "3.2": {
    skill: "Mengenali grafik yang membesar-besarkan perbedaan",
    takeaway: {
      title: "Grafik yang menipu",
      rule: "Mulai sumbu tegak grafik batang dari 0 agar perbandingan tinggi batang tetap jujur.",
      learned: "sumbu dan interpretasi grafik.",
    },
  },
  "3.3": {
    skill: "Melengkapi tabel dengan judul, satuan, tahun, dan sumber",
    takeaway: {
      title: "Judul, satuan, tahun, sumber",
      rule: "Setiap tabel minimal punya judul, satuan, tahun, dan sumber yang cocok dengan isinya. Keterangan lainnya ditulis di metadata.",
      learned: "interpretabilitas data.",
    },
  },
  "4.1": {
    skill: "Menjelaskan siapa yang memeriksa datamu sebelum terbit",
    takeaway: {
      title: "Penyelenggara Satu Data Indonesia",
      rule: "Produsen Data menghasilkan data dan metadata, Walidata memeriksa dan menyebarluaskan di Portal SDI, Pembina Data menetapkan standar dan membina.",
      learned: "peran Produsen Data, Walidata, dan Pembina Data di daerah.",
    },
  },
  "4.2": {
    skill: "Mengurutkan empat tahapan kerja data dalam setahun",
    takeaway: {
      title: "Empat Tahapan Satu Data Indonesia",
      rule: "Perencanaan (Okt sampai Jan), Pengumpulan (Feb sampai Jun), Pemeriksaan (Jun sampai Jul), dan Penyebarluasan (Jun sampai Okt).",
      learned: "kalender tahunan penyelenggaraan Satu Data Indonesia.",
    },
  },
  "4.3": {
    skill: "Memilih satu data yang dihasilkan OPD-mu",
    takeaway: {
      title: "Daftar Data",
      rule: "Daftar Data memuat data yang dihasilkan unit kerja sesuai tugas dan fungsinya untuk dikumpulkan pada tahun berikutnya.",
      learned: "cara memilih data resmi untuk Daftar Data daerah.",
    },
  },
  "4.4": {
    skill: "Mengisi satu baris Daftar Data dengan lengkap",
    takeaway: {
      title: "Format Daftar Data",
      rule: "Di Daftar Data, isi lebih dulu nama data, Produsen Data, dan jadwal pemutakhiran. Jadwalnya mengikuti cara angka itu dibuat.",
      learned: "tiga kolom Daftar Data yang diisi lebih dulu.",
    },
  },
  "5.1": {
    skill: "Menjelaskan mengapa beda definisi menghasilkan angka yang berbeda",
    takeaway: {
      title: "Definisi dalam Standar Data",
      rule: "Definisi memberi batas jelas cakupan data sehingga angka dari catatan yang sama punya arti yang sama.",
      learned: "pengaruh definisi terhadap angka dan perbandingan lintas OPD.",
    },
  },
  "5.2": {
    skill: "Memilih pengelompokan yang baku supaya tabel bisa dibandingkan",
    takeaway: {
      title: "Klasifikasi dalam Standar Data",
      rule: "Klasifikasi mengelompokkan data secara sistematis dengan kriteria baku agar pola penting terlihat dan tabel bisa digabung.",
      learned: "cara pengelompokan usia dan kondisi memengaruhi cerita data.",
    },
  },
  "5.3": {
    skill: "Mencari Standar Data yang sudah ada dan memakainya untuk Dataku",
    takeaway: {
      title: "Standar Data Statistik",
      rule: "Cari dulu standar yang sudah ada di BPS. Isinya lima komponen: konsep, definisi, klasifikasi, ukuran, dan satuan.",
      learned: "lima komponen Standar Data Statistik sesuai Perpres 39 Tahun 2019.",
    },
  },
  "5.4": {
    skill: "Menggabungkan dua tabel dengan kode referensi",
    takeaway: {
      title: "Penggabungan dengan Kode Referensi",
      rule: "Gunakan kode referensi unik seperti kode wilayah 13.11.xx atau NIK agar tabel lintas OPD bisa digabung tanpa salah cocok.",
      learned: "penggabungan data memakai kode referensi dan data induk.",
    },
  },
  "6.1": {
    skill: "Menemukan keterangan yang hilang dari sebuah tabel",
    takeaway: {
      title: "Metadata Statistik",
      rule: "Metadata menjelaskan asal, waktu, definisi, dan batas data agar pegawai baru atau pengguna tidak salah menafsirkan angka.",
      learned: "mengapa metadata wajib menyertai tabel, terutama saat terjadi rotasi pegawai.",
    },
  },
  "6.2": {
    skill: "Membedakan tiga jenis metadata dan menyusun interpretasi indikator",
    takeaway: {
      title: "Tiga Jenis Metadata Statistik",
      rule: "Metadata kegiatan menjelaskan penyelenggaraan, metadata variabel menjelaskan kolom data, dan metadata indikator menjelaskan cara membaca serta rumus angka ringkasan.",
      learned: "membedakan metadata kegiatan, metadata variabel, dan metadata indikator.",
    },
  },
  "6.3": {
    skill: "Menyusun metadata variabel untuk Dataku",
    takeaway: {
      title: "Metadata Variabel Dataku",
      rule: "Nama, referensi waktu, tipe data, aturan validasi, akses umum, dan lima komponen Standar Data adalah 10 dari 13 isian metadata variabel di INDAH.",
      learned: "menyusun metadata variabel untuk Dataku OPD-mu.",
    },
  },
  "7.1": {
    skill: "Menemukan angka yang tidak wajar dibanding periode lalu",
    takeaway: {
      title: "Akurasi dan Validasi Data",
      rule: "Bandingkan angka terbaru dengan periode sebelumnya. Perubahan yang tidak biasa dan belum ada penjelasannya ditanyakan ke sumbernya sebelum dikirim.",
      learned: "memeriksa akurasi dan memvalidasi kewajaran data antarperiode.",
    },
  },
  "7.2": {
    skill: "Menemukan wilayah yang belum masuk ke tabel",
    takeaway: {
      title: "Kelengkapan Data",
      rule: "Pastikan seluruh cakupan wilayah atau unit pelapor tercatat lengkap dan kosongnya laporan ditandai jelas sebelum tabel dikompilasi.",
      learned: "memeriksa kelengkapan cakupan wilayah sebelum pengiriman data.",
    },
  },
  "7.3": {
    skill: "Menjaga supaya orang tidak bisa dikenali dari datamu",
    takeaway: {
      title: "Kerahasiaan Data Statistik",
      rule: "Hapus identitas langsung seperti nama atau NIK dan kelompokkan sel kecil yang masih bisa menyingkap individu sebelum data dipublikasikan.",
      learned: "menjaga kerahasiaan data agar individu tidak teridentifikasi langsung maupun tidak langsung.",
    },
  },
  "7.4": {
    skill: "Memilih format file yang bisa langsung diolah",
    takeaway: {
      title: "Format Terbuka dan Interoperabilitas",
      rule: "Kirim tabel dalam format terbuka seperti CSV atau XLSX, dengan nama kolom dan nama wilayah yang seragam. PDF dan foto hanya menjadi lampiran.",
      learned: "format terbuka dan penamaan seragam agar data memenuhi kaidah interoperabilitas.",
    },
  },
  "8.1": {
    skill: "Mengirim Dataku lengkap dan memperbaiki yang dikembalikan",
    takeaway: {
      title: "Pemeriksaan Walidata",
      rule: "Data yang dikirim Produsen Data wajib disertai Standar Data dan metadata; Walidata memeriksa kesesuaian prinsip SDI dan mengembalikannya bila perlu diperbaiki.",
      learned: "alur serah terima paket Dataku dan perbaikan hasil pemeriksaan Walidata.",
    },
  },
  "8.2": {
    skill: "Meminta rekomendasi BPS sebelum OPD membuat survei",
    takeaway: {
      title: "Rekomendasi Kegiatan Statistik dan ROMANTIK",
      rule: "Beritahukan rancangan survei ke BPS lewat ROMANTIK sebelum pengumpulan data. Metadata berbeda: isinya melaporkan kegiatan dari awal sampai akhir.",
      learned: "kapan dan bagaimana mengajukan rekomendasi kegiatan statistik melalui ROMANTIK.",
    },
  },
  "8.3": {
    skill: "Menjadwalkan reviu data setiap tahun",
    takeaway: {
      title: "Kualitas Berkelanjutan dalam EPSS",
      rule: "Satu aturan untuk semua unit baru tingkat 3 dari 5. Reviu berkala membawa ke tingkat 4, dan perbaikan dari hasil reviu ke tingkat 5.",
      learned: "lima tingkat kematangan statistik sektoral dalam EPSS.",
    },
  },
  "8.4": {
    skill: "Menempatkan pekerjaanmu di delapan fase proses statistik",
    takeaway: {
      title: "Peta Besar Proses Bisnis Statistik (GSBPM)",
      rule: "Delapan fase GSBPM memetakan perjalanan data dari identifikasi kebutuhan hingga evaluasi dan selaras dengan empat tahapan Satu Data Indonesia.",
      learned: "mengenali posisi pekerjaan harian agen di peta besar delapan fase GSBPM.",
    },
  },
};

export function builtLangkah(kelas: number, langkah: number) {
  return BUILT[`${kelas}.${langkah}`] ?? null;
}

export function parseLangkahSlug(kelasSlug: string, langkahSlug: string) {
  const k = /^kelas-(0|[1-9]\d*)$/.exec(kelasSlug);
  const l = /^langkah-([1-9]\d*)$/.exec(langkahSlug);
  return k && l ? { kelas: Number(k[1]), langkah: Number(l[1]) } : null;
}

export function langkahHref(kelas: number, langkah: number) {
  return `/belajar/kelas-${kelas}/langkah-${langkah}`;
}
