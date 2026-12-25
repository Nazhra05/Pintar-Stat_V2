import type { DatakuSector, StandarDataFields } from "./dataku-store";

/**
 * A few entries of the Standar Data Statistik Nasional 2025, as they stand in the catalogue of BPS
 * (https://ms-sds.apps.bps.go.id/sds, read 2026-12-25). Every entry found there for "siswa" is here, so that
 * the search in 5.3 answers like the real one. One typing error of the source ("uum") is corrected.
 */
export const BPS_STANDARDS = {
  "luas panen": {
    konsep: "panen",
    definisi: "luas area tanaman yang telah diambil hasilnya setelah tanaman tersebut cukup umur",
    klasifikasi: "wilayah",
    ukuran: "luas",
    satuan: "meter persegi",
  },
  "jumlah produksi palawija": {
    konsep: "palawija; produksi",
    definisi: "kuantitas hasil budi daya tanaman palawija yang diukur berdasarkan luas panen dan produktivitas per hektare",
    klasifikasi: "wilayah",
    ukuran: "massa",
    satuan: "ton",
  },
  "total stok jagung": {
    konsep: "stok",
    definisi: "banyaknya seluruh persediaan jagung pipilan kering pada suatu waktu",
    klasifikasi: "wilayah",
    ukuran: "massa",
    satuan: "kilogram",
  },
  "jumlah peserta didik": {
    konsep: "peserta didik",
    definisi: "banyaknya orang yang berusaha mengembangkan potensi diri melalui proses pembelajaran yang tersedia pada jalur, jenjang, dan jenis pendidikan tertentu",
    klasifikasi: "status satuan pendidikan; jenis kelamin; wilayah; tingkat pendidikan",
    ukuran: "total",
    satuan: "orang",
  },
  "jumlah peserta didik mengulang kelas": {
    konsep: "peserta didik; mengulang kelas",
    definisi: "banyaknya peserta didik yang mengulang kelas pada suatu tingkatan kelas pendidikan dan tahun ajaran tertentu",
    klasifikasi: "tingkatan kelas pendidikan; status satuan pendidikan; jenis kelamin; wilayah",
    ukuran: "total",
    satuan: "orang",
  },
  "jumlah peserta didik putus sekolah": {
    konsep: "peserta didik; putus sekolah",
    definisi: "banyaknya peserta didik yang tidak mampu menyelesaikan pendidikan atau dikeluarkan dari satuan pendidikan sehingga tidak dapat melanjutkan pendidikan ke jenjang berikutnya",
    klasifikasi: "status satuan pendidikan; wilayah; tingkat pendidikan",
    ukuran: "total",
    satuan: "orang",
  },
  "persentase peserta didik yang menerima beasiswa/bantuan pendidikan": {
    konsep: "peserta didik; beasiswa",
    definisi: "bagian dari seluruh penduduk berumur 5 tahun ke atas yang masih bersekolah pada tahun ajaran sebelumnya yang menerima beasiswa/bantuan pendidikan",
    klasifikasi: "wilayah",
    ukuran: "proporsi",
    satuan: "persen",
  },
  "persentase siswa yang mengikuti kegiatan ekstrakurikuler": {
    konsep: "siswa; ekstrakurikuler",
    definisi: "bagian dari seluruh penduduk berusia 5 tahun ke atas yang masih bersekolah dan pernah atau sedang mengikuti kegiatan ekstrakurikuler",
    klasifikasi: "wilayah",
    ukuran: "proporsi",
    satuan: "persen",
  },
  "persentase siswa yang menggunakan sarana transportasi untuk pergi ke sekolah": {
    konsep: "siswa; transportasi; sekolah",
    definisi: "bagian dari populasi siswa yang menggunakan sarana transportasi, baik kendaraan pribadi maupun kendaraan umum, untuk pergi ke sekolah",
    klasifikasi: "wilayah",
    ukuran: "proporsi",
    satuan: "persen",
  },
  "rasio tingkat kunjungan guru dan siswa ke perpustakaan sekolah/madrasah per hari": {
    konsep: "perpustakaan; guru; siswa",
    definisi: "perbandingan jumlah kunjungan guru dan siswa per hari di perpustakaan sekolah/madrasah, baik secara luring maupun daring, terhadap jumlah guru dan siswa",
    klasifikasi: "wilayah",
    ukuran: "rasio",
    satuan: "kunjungan per orang",
  },
  "angka kesiapan sekolah": {
    konsep: "anak sekolah",
    definisi: "bagian dari seluruh siswa yang sedang duduk di kelas 1 SD sederajat dan pernah mengikuti pendidikan prasekolah sehingga dapat beradaptasi dengan tantangan belajar di jenjang berikutnya",
    klasifikasi: "wilayah",
    ukuran: "proporsi",
    satuan: "persen",
  },
  "jumlah civitas academica": {
    konsep: "civitas academica",
    definisi: "banyaknya masyarakat akademik yang terdiri atas dosen dan mahasiswa",
    klasifikasi: "wilayah",
    ukuran: "total",
    satuan: "orang",
  },
  "jumlah pengunjung objek wisata": {
    konsep: "wisatawan; objek wisata",
    definisi: "banyaknya orang yang mengunjungi lokasi atau segala sesuatu yang memiliki keunikan, keindahan, dan nilai yang berupa keanekaragaman kekayaan alam, budaya, dan hasil buatan manusia yang menjadi sasaran atau tujuan kunjungan wisatawan",
    klasifikasi: "wilayah",
    ukuran: "total",
    satuan: "orang",
  },
  "jumlah kunjungan wisatawan nusantara": {
    konsep: "wisata; wisatawan nusantara",
    definisi: "banyaknya perjalanan kurang dari enam bulan yang dilakukan oleh penduduk dalam wilayah Indonesia dengan tujuan bukan untuk sekolah atau bekerja, dengan mengunjungi objek wisata komersial, dan/atau menginap di akomodasi komersial, dan/atau jarak perjalanan lebih besar dari atau sama dengan 100 kilometer pergi-pulang",
    klasifikasi: "wilayah",
    ukuran: "total",
    satuan: "kunjungan",
  },
  "jumlah usaha pariwisata": {
    konsep: "usaha pariwisata",
    definisi: "banyaknya usaha yang menyediakan barang dan/atau jasa bagi pemenuhan kebutuhan wisatawan dan penyelenggaraan pariwisata",
    klasifikasi: "jenis usaha pariwisata; wilayah",
    ukuran: "total",
    satuan: "unit usaha",
  },
  "rata-rata lama kunjungan wisatawan": {
    konsep: "wisata; wisatawan",
    definisi: "rata-rata lamanya wisatawan bermalam dalam satu kali kunjungan",
    klasifikasi: "jenis kelamin; umur/usia; wilayah; jenis wisatawan",
    ukuran: "rata-rata",
    satuan: "malam",
  },
  "jumlah pencari kerja terdaftar": {
    konsep: "pencari kerja",
    definisi: "banyaknya orang yang sedang menganggur dan mencari pekerjaan maupun yang sudah bekerja tetapi ingin pindah atau alih pekerjaan, dengan mendaftarkan diri kepada pelaksana penempatan tenaga kerja atau secara langsung melamar pekerjaan kepada pemberi kerja",
    klasifikasi: "jenis kelamin; status disabilitas; wilayah",
    ukuran: "total",
    satuan: "orang",
  },
  "jumlah pencari kerja yang ditempatkan": {
    konsep: "pencari kerja; penempatan pekerja",
    definisi: "banyaknya pencari kerja yang telah ditempatkan di dalam hubungan kerja dan/atau di luar hubungan kerja untuk mengisi lowongan pekerjaan",
    klasifikasi: "wilayah; jenis kelamin",
    ukuran: "total",
    satuan: "orang",
  },
  "jumlah izin usaha yang diterbitkan": {
    konsep: "izin usaha",
    definisi: "banyaknya persetujuan berupa dokumen legal yang diberikan kepada pelaku usaha untuk memulai dan menjalankan kegiatan usaha pada bidang tertentu yang telah disahkan dan diterbitkan oleh instansi yang berwenang",
    klasifikasi: "wilayah",
    ukuran: "total",
    satuan: "dokumen",
  },
  "jumlah pendapatan daerah": {
    konsep: "pendapatan daerah",
    definisi: "jumlah penerimaan oleh bendahara umum daerah atau oleh entitas pemerintah lainnya yang menambah saldo anggaran dalam periode tahun anggaran yang bersangkutan yang menjadi hak pemerintah, dan tidak perlu dibayar kembali oleh pemerintah",
    klasifikasi: "wilayah",
    ukuran: "nilai",
    satuan: "rupiah",
  },
  "panjang jalan": {
    konsep: "jalan",
    definisi: "panjang prasarana transportasi yang digunakan untuk lalu lintas orang (kendaraan dan sebagainya)",
    klasifikasi: "wilayah",
    ukuran: "panjang",
    satuan: "meter",
  },
  "jumlah jembatan": {
    konsep: "jembatan",
    definisi: "banyaknya jalan atau titian besar yang berada di atas permukaan air dan/atau tanah",
    klasifikasi: "wilayah",
    ukuran: "total",
    satuan: "unit",
  },
} as const satisfies Record<string, StandarDataFields>;

export type BpsStandardName = keyof typeof BPS_STANDARDS;

/** The example datasets for which the catalogue has a standard. For the other sectors none was found. */
export const SECTOR_BPS_STANDARD: Partial<Record<DatakuSector, BpsStandardName>> = {
  pendidikan: "jumlah peserta didik",
  pertanian: "luas panen",
  perizinan: "jumlah izin usaha yang diterbitkan",
  ketenagakerjaan: "jumlah pencari kerja terdaftar",
  keuangan: "jumlah pendapatan daerah",
};
