/**
 * Reviu Data. The learner gets a yearly review sheet that is ready to be initialled, holds an old instruction
 * against photos of today, and judges four files at once. Basis: `docs/kurikulum/modul-02-kualitas-data.md`
 * chapter 4 (review at least once a year) and `modul-01` chapter 6 (standards, metadata and codes are reviewed
 * too). How it is done at a desk is our own reading. Card: `docs/content/v3/29-reviu-data.md`.
 */

export const LESSON_82_TOTAL_STEPS = 3;

/** What happened, for the result card, and the picture that shows it. Null stands for the right answer. */
export interface Outcome<Scene> {
  readonly label: string;
  readonly why: string;
  readonly scene: Scene;
}

/** The answer a learner gives by tapping: once to put it there, once more to take it back. */
export function toggle(all: readonly number[], one: number): readonly number[] {
  return all.includes(one) ? all.filter((other) => other !== one) : [...all, one];
}

const COUNT_WORDS = ["", "Satu", "Dua", "Tiga", "Empat"];

/* ---------- Screen 1: a sheet with six wifi points, and the town as it is today ---------- */

export type PlaceArt =
  | "book" | "cup" | "bike" | "log" | "bus" | "wrench" | "flag" | "scissors" | "bowl" | "goat"
  | "cross" | "bottle" | "durian" | "letter" | "basket" | "ball" | "bread" | "drum";

export type SheetScene = "wet" | "goat" | "durian" | "drum" | "fishing" | "night" | "queue" | "technician" | "roof";

/** The three things the sheet says about a point, and what it looks like. */
export interface Place {
  readonly art: PlaceArt;
  readonly wall: string;
  readonly name: string;
  readonly keeper: string;
  readonly hours: string;
}

export interface WifiPoint {
  readonly listed: Place;
  readonly today: Place;
  /** Something to see there that says nothing about the sheet. */
  readonly remark: string;
  /** What comes of it when the row stays as it is. Only for a row that no longer fits. */
  readonly trouble?: Outcome<SheetScene>;
}

const WALLS = { cream: "#FFE9C7", blue: "#BAE6FD", white: "#FFFFFF", mint: "#BFE9DE", purple: "#C7C0FA", pink: "#FFC4BF" };

const place = (art: PlaceArt, wall: keyof typeof WALLS, name: string, keeper: string, hours: string): Place =>
  ({ art, wall: WALLS[wall], name, keeper, hours });

const same = (listed: Place, remark: string): WifiPoint => ({ listed, today: listed, remark });

const repainted = (listed: Place, wall: keyof typeof WALLS, remark: string): WifiPoint =>
  ({ listed, today: { ...listed, wall: WALLS[wall] }, remark });

/** The same keeper and the same hours, but the place has become something else. */
const becameOther = (listed: Place, art: PlaceArt, name: string, remark: string, scene: SheetScene, label: string, why: string): WifiPoint =>
  ({ listed, today: { ...listed, art, name }, remark, trouble: { label, why, scene } });

const otherKeeper = (listed: Place, keeper: string, remark: string): WifiPoint => ({
  listed,
  today: { ...listed, keeper },
  remark,
  trouble: {
    scene: "fishing",
    label: `Wifi di ${listed.name} mati, dan yang ditelepon sedang memancing.`,
    why: `Di daftar penjaganya masih ${listed.keeper}. Yang memegang kuncinya sekarang ${keeper}.`,
  },
});

const otherHours = (listed: Place, hours: string, remark: string, scene: "night" | "queue"): WifiPoint => ({
  listed,
  today: { ...listed, hours },
  remark,
  trouble: {
    scene,
    label: scene === "night" ? "Murid-murid belajar dalam gelap, ditemani nyamuk." : "Sejak pagi orang antre di depan pintu yang tertutup.",
    why: `Di daftar wifi ${listed.name} nyala ${listed.hours}. Sekarang nyalanya ${hours}.`,
  },
});

const SHEET_CASES: readonly (readonly WifiPoint[])[] = [
  [
    same(place("book", "blue", "Perpustakaan Nagari", "Uni Lis", "08.00 sampai 16.00"), "Seekor kucing tidur di atas rak."),
    becameOther(
      place("cup", "cream", "Warung Bu Ros", "Bu Ros", "08.00 sampai 20.00"), "bike", "Cuci Motor Bu Ros",
      "Busanya sampai ke jalan.", "wet", "PR anak-anak basah kuyup.",
      "Di daftar masih tertulis Warung Bu Ros, jadi anak-anak belajar di sana. Tempatnya sekarang cuci motor."
    ),
    repainted(place("log", "white", "Pos Ronda", "Da Iwan", "18.00 sampai 23.00"), "purple", "Dindingnya ungu, dan catnya masih basah."),
    otherKeeper(place("bus", "mint", "Terminal", "Pak Wen", "06.00 sampai 18.00"), "Da Eri", "Tiga sopir sedang main catur."),
    same(place("wrench", "pink", "Bengkel Da Man", "Da Man", "08.00 sampai 17.00"), "Radionya memutar lagu dangdut."),
    otherHours(place("flag", "cream", "Balai Nagari", "Bu Yet", "08.00 sampai 21.00"), "08.00 sampai 15.00", "Halamannya baru disapu.", "night"),
  ],
  [
    otherKeeper(place("bus", "blue", "Halte Pasar", "Uni Rat", "07.00 sampai 17.00"), "Da Boy", "Bangkunya penuh belanjaan."),
    repainted(place("scissors", "cream", "Salon Uni Mel", "Uni Mel", "09.00 sampai 18.00"), "pink", "Temboknya baru jadi merah muda."),
    same(place("ball", "white", "SD Bukit Hijau", "Pak Zal", "07.00 sampai 14.00"), "Bola tersangkut di atap."),
    same(place("bowl", "mint", "Soto Pak Dar", "Pak Dar", "08.00 sampai 20.00"), "Uap sotonya sampai ke jalan."),
    becameOther(
      place("book", "purple", "Taman Baca Da Ison", "Da Ison", "10.00 sampai 17.00"), "goat", "Kandang Kambing Da Ison",
      "Ada lima ekor, semuanya lapar.", "goat", "Buku pelajaran habis dimakan kambing.",
      "Di daftar masih tertulis Taman Baca Da Ison, jadi murid-murid belajar di sana. Tempatnya sekarang kandang kambing."
    ),
    same(place("cross", "white", "Puskesmas", "Bu Dian", "08.00 sampai 16.00"), "Seorang anak keluar membawa permen."),
  ],
  [
    becameOther(
      place("bottle", "mint", "Kedai Jamu Uni Sari", "Uni Sari", "09.00 sampai 19.00"), "durian", "Gudang Durian Uni Sari",
      "Baunya tercium dari ujung jalan.", "durian", "Kursus bahasa Inggris berjalan dengan jepitan di hidung.",
      "Di daftar masih tertulis Kedai Jamu Uni Sari, jadi kursusnya di sana. Tempatnya sekarang gudang durian."
    ),
    repainted(place("letter", "white", "Kantor Pos", "Pak Anto", "08.00 sampai 15.00"), "blue", "Tukang catnya masih di atas tangga."),
    otherKeeper(place("basket", "pink", "Pasar Pagi", "Da Rul", "05.00 sampai 12.00"), "Uni Wati", "Penjual cabai sedang bernyanyi."),
    otherHours(place("ball", "blue", "Gedung Olahraga", "Bu Tati", "08.00 sampai 20.00"), "13.00 sampai 20.00", "Netnya baru dipasang.", "queue"),
    same(place("bread", "cream", "Toko Roti Da Pen", "Da Pen", "07.00 sampai 18.00"), "Rotinya baru keluar dari oven."),
    otherHours(place("flag", "purple", "Balai Pemuda", "Da Hen", "09.00 sampai 22.00"), "09.00 sampai 16.00", "Benderanya baru dicuci.", "night"),
  ],
  [
    same(place("bread", "pink", "Toko Kue Bu Elok", "Bu Elok", "08.00 sampai 19.00"), "Kue lapisnya setinggi anak kecil."),
    otherKeeper(place("flag", "white", "Kantor Camat", "Pak Jon", "08.00 sampai 16.00"), "Bu Nita", "Tamannya baru ditanami mawar."),
    becameOther(
      place("cup", "blue", "Kedai Kopi Da Jef", "Da Jef", "10.00 sampai 21.00"), "drum", "Latihan Drum Da Jef",
      "Kaca jendelanya ikut bergetar.", "drum", "Rapat lewat video cuma terdengar dung dung dung.",
      "Di daftar masih tertulis Kedai Kopi Da Jef, jadi rapatnya di sana. Tempatnya sekarang untuk latihan drum."
    ),
    repainted(place("wrench", "cream", "Bengkel Pak Sam", "Pak Sam", "08.00 sampai 17.00"), "mint", "Dindingnya hijau muda, ban bekasnya juga."),
    otherHours(place("book", "purple", "Rumah Baca", "Uni Vera", "08.00 sampai 18.00"), "14.00 sampai 18.00", "Raknya baru dirapikan.", "queue"),
    same(place("bus", "cream", "Pangkalan Angkot", "Da Win", "06.00 sampai 18.00"), "Seekor ayam duduk di kursi sopir."),
  ],
];

export function sheetCaseOf(round: number): readonly WifiPoint[] {
  return SHEET_CASES[round % SHEET_CASES.length];
}

/** One thing that went wrong, never the list of rows. */
export function sheetOutcome(points: readonly WifiPoint[], marked: readonly number[]): Outcome<SheetScene> | null {
  if (marked.length === points.length) {
    return {
      scene: "roof",
      label: "Dua minggu tidak ada wifi di mana pun.",
      why: "Semua baris kamu tandai, jadi teknisi membongkar keenamnya. Murid-murid naik ke atap mencari sinyal.",
    };
  }
  const missed = points.filter(({ trouble }, at) => trouble && !marked.includes(at));
  const worst = missed.find(({ listed, today }) => listed.name !== today.name) ?? missed[0];
  if (worst?.trouble) return worst.trouble;
  const intact = points.find(({ trouble }, at) => !trouble && marked.includes(at));
  if (!intact) return null;
  const { listed, today } = intact;
  return {
    scene: "technician",
    label: "Teknisi membongkar wifi yang baik-baik saja.",
    why: listed.wall === today.wall
      ? `Tempat, penjaga, dan jam nyala ${listed.name} sama dengan di daftar.`
      : `Di ${listed.name} cuma catnya yang baru. Tempat, penjaga, dan jam nyalanya sama dengan di daftar.`,
  };
}

/* ---------- Screen 2: an old instruction, and five photos of today ---------- */

export type PhotoArt =
  | "phones" | "gate" | "fax" | "sandals" | "locked"
  | "kitchen" | "price" | "salon" | "satay" | "shut"
  | "card" | "sunday" | "typewriter" | "torn" | "cupboard";

export type GuideScene =
  | "gong" | "lake" | "nest" | "trucks" | "cheap" | "ribbon" | "gym" | "visitor" | "petals" | "meeting";

export interface Photo {
  readonly art: PhotoArt;
  readonly caption: string;
}

export interface GuideLine {
  readonly text: string;
  /** For a line that no longer holds: the photo that contradicts it, and what comes of the line. */
  readonly against?: PhotoArt;
  readonly trouble?: Outcome<GuideScene>;
}

export interface GuideCase {
  readonly title: string;
  readonly year: number;
  readonly lines: readonly GuideLine[];
  readonly photos: readonly Photo[];
}

const holds = (text: string): GuideLine => ({ text });
const outdated = (text: string, against: PhotoArt, scene: GuideScene, label: string, why: string): GuideLine =>
  ({ text, against, trouble: { label, why, scene } });

const GUIDE_CASES: readonly GuideCase[] = [
  {
    title: "Petunjuk mencatat rumah yang bisa dihubungi",
    year: 2010,
    lines: [
      holds("Datangi rumahnya satu per satu."),
      outdated(
        "Rumah bisa dihubungi kalau punya telepon rumah.", "phones", "gong",
        "Kantor membeli gong untuk memanggil warga.",
        "Menurut catatan cuma 3 dari 100 rumah bisa dihubungi. Padahal semua orang sedang melihat HP."
      ),
      outdated(
        "Kode nagari diambil dari daftar tahun 2009.", "gate", "lake",
        "40 rumah tercatat berdiri di tengah danau.",
        "Nagari Baru tidak ada di daftar tahun 2009, jadi rumahnya memakai kode tempat lain."
      ),
      holds("Kalau rumahnya kosong, datang lagi besok."),
      holds("Lepas sandal sebelum masuk."),
      outdated(
        "Kirim hasilnya lewat faks kantor.", "fax", "nest",
        "Laporannya dierami ayam.",
        "Hasilnya dikirim lewat faks kantor. Mesin itu sekarang sarang ayam."
      ),
    ],
    photos: [
      { art: "sandals", caption: "Teras sebuah rumah" },
      { art: "fax", caption: "Mesin faks di kantor" },
      { art: "phones", caption: "Satu keluarga di ruang tamu" },
      { art: "locked", caption: "Rumah di ujung jalan" },
      { art: "gate", caption: "Gapura Nagari Baru, dibuka tahun 2024" },
    ],
  },
  {
    title: "Petunjuk mencatat penjual makanan",
    year: 2001,
    lines: [
      outdated(
        "Penjual dihitung kalau punya warung di pinggir jalan.", "kitchen", "trucks",
        "Kantor mendatangkan dua truk nasi bungkus.",
        "Menurut catatan cuma 4 orang yang menjual makanan. Padahal dapur Uni Mai penuh pesanan."
      ),
      holds("Tanyakan harga ke penjualnya, bukan ke pembelinya."),
      outdated(
        "Tulis harganya di empat kotak, satu angka satu kotak.", "price", "cheap",
        "Semua orang minta rendang seharga Rp2.500.",
        "Kotaknya cuma empat, jadi satu angka nol tidak ikut tertulis."
      ),
      outdated(
        "Cuci foto warungnya di Studio Cahaya.", "salon", "ribbon",
        "Petugas pulang membawa kucing berpita.",
        "Ia mengantar foto ke Studio Cahaya. Tempat itu sekarang salon kucing."
      ),
      holds("Datang sebelum warungnya tutup."),
      holds("Tulis juga jenis makanannya."),
    ],
    photos: [
      { art: "price", caption: "Papan harga di rumah makan" },
      { art: "kitchen", caption: "Dapur Uni Mai, jam makan siang" },
      { art: "shut", caption: "Warung pada pukul lima sore" },
      { art: "salon", caption: "Studio Cahaya, pagi ini" },
      { art: "satay", caption: "Petugas di depan penjual sate" },
    ],
  },
  {
    title: "Petunjuk menghitung pembaca perpustakaan",
    year: 2003,
    lines: [
      holds("Buku yang robek tetap dicatat."),
      outdated(
        "Pembaca dihitung dari kartu pinjam kertas.", "card", "gym",
        "Perpustakaannya jadi tempat latihan senam.",
        "Menurut catatan pembacanya tinggal 2 orang. Padahal anak-anak meminjam dengan kartu di HP."
      ),
      holds("Simpan catatannya di lemari yang terkunci."),
      outdated(
        "Hitung pada hari Minggu, waktu paling ramai.", "sunday", "visitor",
        "Yang tercatat datang cuma seekor kambing.",
        "Petugas menghitung pada hari Minggu. Hari itu perpustakaannya tutup."
      ),
      outdated(
        "Ketik laporannya di mesin tik ruang belakang.", "typewriter", "petals",
        "Laporannya berisi tanah dan tiga kelopak bunga.",
        "Petugas mengetik di mesin tik ruang belakang. Mesin itu sekarang pot bunga."
      ),
      holds("Anak kecil juga dihitung sebagai pembaca."),
    ],
    photos: [
      { art: "cupboard", caption: "Lemari di ruang petugas" },
      { art: "card", caption: "Anak-anak di meja peminjaman" },
      { art: "typewriter", caption: "Mesin tik di ruang belakang" },
      { art: "torn", caption: "Buku yang paling sering dipinjam" },
      { art: "sunday", caption: "Pintu perpustakaan" },
    ],
  },
];

export function guideCaseOf(round: number): GuideCase {
  return GUIDE_CASES[round % GUIDE_CASES.length];
}

/** For every photo the line it is stuck to, or null while it lies on the desk. */
export type Pins = readonly (number | null)[];
export const NO_PINS: Pins = [null, null, null, null, null];

/** Sticks a photo to a line, moves it there from another one, or takes it off the line it is on. */
export function pinPhoto(pins: Pins, photo: number, line: number): Pins {
  return pins.map((at, i) => (i !== photo ? at : at === line ? null : line));
}

/** One thing that went wrong. A line stays in use unless the photo that contradicts it is stuck to it. */
export function guideOutcome({ lines, photos }: GuideCase, pins: Pins): Outcome<GuideScene> | null {
  const noted = (line: number) => photos.some(({ art }, photo) => pins[photo] === line && lines[line].against === art);
  const missed = lines.find(({ trouble }, line) => trouble && !noted(line));
  if (missed?.trouble) return missed.trouble;
  const stray = photos.findIndex(({ art }, photo) => {
    const line = pins[photo];
    return line !== null && lines[line].against !== art;
  });
  if (stray < 0) return null;
  return {
    scene: "meeting",
    label: "Rapat dua jam habis untuk satu foto.",
    why: `“${photos[stray].caption}” kamu tempel di baris “${lines[pins[stray] ?? 0].text}” Foto itu tidak membantah baris itu.`,
  };
}

/* ---------- Screen 3: four files, sent at once ---------- */

export type Verdict = "fits" | "figure" | "rule";
export const VERDICTS: readonly Verdict[] = ["fits", "figure", "rule"];
export const VERDICT_NAMES: Readonly<Record<Verdict, string>> = {
  fits: "Masih cocok",
  figure: "Angkanya tidak cocok",
  rule: "Aturannya tidak cocok",
};

export type FileArt =
  | "waterfall" | "volleyball" | "photo" | "pottery"
  | "film" | "leak" | "bridge" | "slide"
  | "stop" | "cave" | "cassette" | "computer";

export interface DataFile {
  readonly art: FileArt;
  readonly name: string;
  readonly count: number;
  /** Last year's figure, where it was another one. */
  readonly before?: number;
  readonly ruleYear: number;
  readonly counted: string;
  /** What somebody saw there today. */
  readonly seen: string;
  readonly truth: Verdict;
  /** What comes of every answer. */
  readonly happens: Readonly<Record<Verdict, string>>;
}

const FILE_CASES: readonly (readonly DataFile[])[] = [
  [
    {
      art: "waterfall", name: "Air terjun", count: 9, ruleYear: 1998, counted: "air yang jatuh dari tebing",
      seen: "Minggu ini pemandu wisata mengantar tamu ke kesembilannya.", truth: "fits",
      happens: {
        fits: "Berkasnya dibiarkan. Umurnya tua, tetapi air terjunnya masih di tempat yang sama.",
        figure: "Petugas menghitung ulang sampai basah kuyup. Jumlahnya tetap 9.",
        rule: "Rapat tiga hari mengganti arti air terjun. Sekarang talang yang bocor ikut dihitung.",
      },
    },
    {
      art: "volleyball", name: "Lapangan voli", count: 6, ruleYear: 2021, counted: "lapangan yang bisa dipakai bertanding",
      seen: "Satu lapangan sudah setahun jadi tempat jemur padi. Netnya untuk menggantung ikan asin.", truth: "figure",
      happens: {
        fits: "Tim voli dikirim ke sana, lalu bertanding di atas jemuran padi. Ayamnya marah.",
        figure: "Kamu menulis lapangan mana yang sudah berubah. Timnya bertanding di lapangan lain, dan padinya kering.",
        rule: "Rapat tiga hari mengganti arti lapangan voli. Angkanya tetap 6, dan timnya bertanding di atas jemuran padi.",
      },
    },
    {
      art: "photo", name: "Tempat cetak foto", count: 0, ruleYear: 2004, counted: "tempat yang punya kamar gelap",
      seen: "Di pasar ada tiga toko yang mencetak foto dari HP. Lima menit jadi.", truth: "rule",
      happens: {
        fits: "Kantor memanggil pelukis untuk pas foto pegawai. Sekarang semua pegawai berkumis.",
        figure: "Petugas mencari kamar gelap dari toko ke toko. Hasilnya tetap 0, dan lututnya terantuk meja.",
        rule: "Kamu menulis bahwa toko sekarang mencetak foto dari HP, tanpa kamar gelap. Pas fotonya jadi dalam lima menit.",
      },
    },
    {
      art: "pottery", name: "Pengrajin gerabah", count: 3, before: 12, ruleYear: 2019, counted: "orang yang membuat gerabah untuk dijual",
      seen: "Petugas mendatangi semua alamatnya. Sembilan orang sekarang beternak lele.", truth: "fits",
      happens: {
        fits: "Angkanya dibiarkan. Yang membuat gerabah memang tinggal tiga orang.",
        figure: "Petugas mencari sembilan pengrajin lainnya sekali lagi. Ia pulang membawa sembilan ember lele.",
        rule: "Aturannya diganti supaya angkanya naik. Sekarang penjual ember plastik ikut dihitung.",
      },
    },
  ],
  [
    {
      art: "film", name: "Tempat menonton film", count: 0, ruleYear: 2003, counted: "gedung yang menjual karcis bioskop",
      seen: "Tiap Sabtu malam 200 orang menonton film di halaman balai nagari.", truth: "rule",
      happens: {
        fits: "Kantor mengira warga tidak punya tontonan, lalu mengirim badut. Badutnya ikut menonton film.",
        figure: "Petugas mencari gedung bioskop sekali lagi. Hasilnya tetap 0, dan filmnya keburu selesai.",
        rule: "Kamu menulis bahwa orang sekarang menonton di halaman, tanpa karcis. Kantor mengirim jagung rebus.",
      },
    },
    {
      art: "leak", name: "Rumah bocor", count: 6, before: 40, ruleYear: 2020, counted: "rumah yang lantainya basah waktu hujan",
      seen: "34 rumah baru dipasangi atap. Waktu hujan kemarin lantainya kering.", truth: "fits",
      happens: {
        fits: "Angkanya dibiarkan. 34 keluarga tidur tanpa ember di sebelah bantal.",
        figure: "Petugas menunggu hujan sekali lagi di 40 rumah, sambil memegang ember. Yang bocor tetap 6.",
        rule: "Aturannya diganti supaya angkanya naik. Sekarang kamar mandi ikut dihitung bocor.",
      },
    },
    {
      art: "bridge", name: "Jembatan gantung", count: 4, ruleYear: 1995, counted: "jembatan yang tergantung pada tali baja",
      seen: "Minggu ini pengantar surat melewati keempatnya. Semuanya bergoyang.", truth: "fits",
      happens: {
        fits: "Berkasnya dibiarkan. Umurnya tua, tetapi jembatannya masih empat dan masih bergoyang.",
        figure: "Petugas menghitung ulang sambil bergoyang. Jumlahnya tetap 4, dan ia mabuk jembatan.",
        rule: "Rapat tiga hari mengganti arti jembatan gantung. Sekarang ayunan di sekolah ikut dihitung.",
      },
    },
    {
      art: "slide", name: "Taman bermain", count: 5, ruleYear: 2022, counted: "taman dengan perosotan yang bisa dipakai",
      seen: "Satu taman sudah jadi kolam lele. Perosotannya berujung di tengah kolam.", truth: "figure",
      happens: {
        fits: "Anak-anak datang dengan baju baru, meluncur, lalu mendarat di antara lele.",
        figure: "Kamu menulis taman mana yang sudah berubah. Anak-anak bermain di taman lain, dan baju barunya kering.",
        rule: "Rapat tiga hari mengganti arti taman bermain. Angkanya tetap 5, dan anak-anak mendarat di antara lele.",
      },
    },
  ],
  [
    {
      art: "stop", name: "Halte bus", count: 7, ruleYear: 2021, counted: "tempat beratap untuk menunggu bus",
      seen: "Sejak Maret ada satu halte baru di depan pasar, lengkap dengan atap dan penumpangnya.", truth: "figure",
      happens: {
        fits: "Di daftar sopir cuma ada 7 halte. Penumpang di depan pasar melambai sampai pegal.",
        figure: "Kamu menulis halte mana yang belum terhitung. Besoknya bus berhenti di depan pasar.",
        rule: "Rapat tiga hari mengganti arti halte. Angkanya tetap 7, dan penumpang di depan pasar melambai sampai pegal.",
      },
    },
    {
      art: "cave", name: "Gua", count: 5, ruleYear: 1993, counted: "lubang di bukit yang bisa dimasuki orang",
      seen: "Minggu lalu pencinta alam masuk ke kelimanya, dan keluar lagi.", truth: "fits",
      happens: {
        fits: "Berkasnya dibiarkan. Umurnya tua, tetapi guanya tidak pindah ke mana-mana.",
        figure: "Petugas menghitung ulang dalam gelap. Guanya tetap 5, dan ada kelelawar di topinya.",
        rule: "Rapat tiga hari mengganti arti gua. Sekarang lubang tikus ikut dihitung.",
      },
    },
    {
      art: "cassette", name: "Penyewaan kaset film", count: 1, before: 14, ruleYear: 2018, counted: "tempat yang menyewakan kaset film",
      seen: "Petugas mendatangi semua alamatnya. Tiga belas sudah jadi warung pecel.", truth: "fits",
      happens: {
        fits: "Angkanya dibiarkan. Memang tinggal satu, dan pemiliknya senang ada yang datang.",
        figure: "Petugas mencari 13 tempat lainnya sekali lagi. Ia pulang kekenyangan pecel.",
        rule: "Aturannya diganti supaya angkanya naik. Sekarang tempat sewa sepeda ikut dihitung.",
      },
    },
    {
      art: "computer", name: "Sekolah yang punya komputer", count: 0, ruleYear: 2002, counted: "sekolah dengan komputer yang memakai disket",
      seen: "Murid di tiga sekolah mengetik tugasnya di laptop.", truth: "rule",
      happens: {
        fits: "Kantor mengirim mesin tik bekas ke semua sekolah. Murid-murid mencari tombol hapusnya.",
        figure: "Petugas berkeliling lagi membawa disket. Tidak ada yang muat, jadi hasilnya tetap 0.",
        rule: "Kamu menulis bahwa laptop sekarang tidak memakai disket. Murid-murid lanjut mengetik.",
      },
    },
  ],
];

export function fileCaseOf(round: number): readonly DataFile[] {
  return FILE_CASES[round % FILE_CASES.length];
}

export type Verdicts = readonly (Verdict | null)[];
export const NO_VERDICTS: Verdicts = [null, null, null, null];

export interface FileResult {
  readonly file: DataFile;
  readonly yours: Verdict;
  readonly right: boolean;
  readonly act: string;
}

export function fileResults(files: readonly DataFile[], verdicts: readonly Verdict[]): readonly FileResult[] {
  return files.map((file, i) => ({
    file,
    yours: verdicts[i],
    right: file.truth === verdicts[i],
    act: file.happens[verdicts[i]],
  }));
}

/** What the result card says. Null when all four were judged rightly. */
export function filesOutcome(results: readonly FileResult[]): string | null {
  const wrong = results.filter(({ right }) => !right).length;
  if (wrong === 0) return null;
  if (results.every(({ yours }) => yours === "fits")) return "Keempat berkas kembali ke lemari apa adanya.";
  return `${COUNT_WORDS[wrong]} berkas berakhir kacau.`;
}
