import type { QualityCheckState } from "./dataku-store";
import type { IlaHint } from "./hint";
import { spoken } from "./kelas-1-1";

/**
 * Format Terbuka. A machine prints shirts from one of four files with the same content, then from a table
 * that is too pretty. Four receivers each get a file they can use, and at the end the learner looks at the
 * own file. Basis: `docs/kurikulum/modul-01-satu-data-indonesia.md` 2.2.3.
 * Card: `docs/content/v3/27-format-terbuka.md`.
 */

export const LESSON_73_TOTAL_STEPS = 4;

/** What happened, for the result card. Null stands for the right answer. */
export interface Outcome {
  readonly label: string;
  readonly why: string;
}

const COUNT_WORDS = ["", "Satu", "Dua", "Tiga", "Empat"];

/* ---------- Screen 1: four files for a shirt machine ---------- */

export type FileKind = "photo" | "scan" | "pdf" | "csv" | "sentence" | "xlsx" | "pasted" | "screenshot" | "word" | "poster";

/** `seen` is what the file is for a machine. */
type Misprint = Outcome & { readonly seen: string };

interface FileStory {
  readonly name: string;
  readonly file: string;
  /** What five shirts look like. Null when the machine finds the rows and columns. */
  readonly printed: Misprint | null;
}

export const FILES: Readonly<Record<FileKind, FileStory>> = {
  photo: {
    name: "Foto dari WA",
    file: "IMG-WA0012.jpg",
    printed: {
      label: "Lima kaus bergambar foto tabel.",
      why: "Di sudut setiap kaus ada jempol yang ikut terfoto. Penonton mengira itu nama timnya.",
      seen: "satu foto utuh, dengan jempol di sudutnya",
    },
  },
  scan: {
    name: "Pindaian bertanda tangan",
    file: "pesanan_resmi_ttd.pdf",
    printed: {
      label: "Lima kaus bergambar surat.",
      why: "Tanda tangan dan stempelnya ikut tercetak. Timnya tampak sangat resmi, tetapi pelatihnya tidak tahu siapa yang sedang berlari.",
      seen: "satu gambar surat, dengan tanda tangan dan stempelnya",
    },
  },
  pdf: {
    name: "PDF yang rapi",
    file: "Daftar_Kaus_FINAL.pdf",
    printed: {
      label: "Satu halaman penuh di setiap punggung.",
      why: "Di setiap kaus ada nama kelima pemain. Wasitnya harus membaca dulu sebelum meniup peluit.",
      seen: "satu halaman utuh, dengan judul besarnya",
    },
  },
  csv: { name: "Berkas CSV", file: "Book1.csv", printed: null },
  /** A CSV file too, but nobody made rows and columns of it. */
  sentence: {
    name: "Berkas CSV",
    file: "pesanan_kaus.csv",
    printed: {
      label: "Lima kaus bertulisan satu kalimat panjang.",
      why: "Kalimatnya dimulai dengan “Tolong”, jadi penonton berlari ke lapangan untuk menolong.",
      seen: "satu kalimat panjang di satu kotak",
    },
  },
  xlsx: { name: "Berkas Excel", file: "Book2.xlsx", printed: null },
  /** An Excel file too, but the table is only a picture on it. */
  pasted: {
    name: "Berkas Excel",
    file: "Kaus_Rapi_Sekali.xlsx",
    printed: {
      label: "Lima kaus bergambar lembar Excel.",
      why: "Kotak-kotaknya kosong, dan tabelnya cuma foto yang ditempel di atasnya. Dari tribun kausnya mirip buku matematika.",
      seen: "lembar kosong dengan satu foto di atasnya",
    },
  },
  screenshot: {
    name: "Tangkapan layar",
    file: "Screenshot_1041.png",
    printed: {
      label: "Lima kaus bergambar layar ponsel.",
      why: "Jam dan baterainya ikut tercetak. Penonton menyuruh para pemain mengisi baterai.",
      seen: "satu gambar ponsel, dengan jam dan baterainya",
    },
  },
  word: {
    name: "Surat dari Word",
    file: "Surat_Pesanan_Kaus.docx",
    printed: {
      label: "Lima kaus bergambar surat.",
      why: "Di tengah suratnya ada gambar tabel, kecil sekali. Pemain lawan mendekat untuk membacanya.",
      seen: "satu surat utuh, dan tabelnya cuma gambar di tengahnya",
    },
  },
  poster: {
    name: "Poster tim",
    file: "poster_keren.png",
    printed: {
      label: "Lima kaus bergambar poster.",
      why: "Bola dan bintangnya bagus. Di setiap punggung ada nama kelima pemain, jadi semua menoleh waktu dipanggil.",
      seen: "satu gambar utuh, dengan bola dan bintangnya",
    },
  },
};

export interface Player {
  readonly name: string;
  readonly number: number;
}

export interface ShirtOrder {
  readonly team: string;
  readonly players: readonly Player[];
  readonly files: readonly FileKind[];
}

const TEAMS: readonly Omit<ShirtOrder, "files">[] = [
  {
    team: "Harimau Sangir",
    players: [{ name: "Dodi", number: 1 }, { name: "Arif", number: 5 }, { name: "Joni", number: 8 }, { name: "Budi", number: 11 }, { name: "Eko", number: 20 }],
  },
  {
    team: "Elang Pauh Duo",
    players: [{ name: "Rini", number: 2 }, { name: "Maya", number: 6 }, { name: "Upik", number: 9 }, { name: "Dewi", number: 13 }, { name: "Yuni", number: 21 }],
  },
  {
    team: "Badak Sungai Pagu",
    players: [{ name: "Hasan", number: 3 }, { name: "Iwan", number: 4 }, { name: "Tono", number: 7 }, { name: "Zaki", number: 12 }, { name: "Malik", number: 18 }],
  },
  {
    team: "Kancil Jujuan",
    players: [{ name: "Ayu", number: 1 }, { name: "Lili", number: 10 }, { name: "Neni", number: 14 }, { name: "Siska", number: 15 }, { name: "Ratna", number: 22 }],
  },
  {
    team: "Kerbau Janggo",
    players: [{ name: "Agus", number: 2 }, { name: "Feri", number: 8 }, { name: "Nanda", number: 16 }, { name: "Oki", number: 19 }, { name: "Rizal", number: 25 }],
  },
];

/** The file that works lies in another place every round, and neither the CSV nor the Excel file always works. */
const FILE_ORDERS: readonly (readonly FileKind[])[] = [
  ["photo", "scan", "csv", "pdf"],
  ["xlsx", "screenshot", "sentence", "poster"],
  ["poster", "pasted", "photo", "csv"],
  ["word", "xlsx", "sentence", "pdf"],
];

export function shirtOrderOf(round: number): ShirtOrder {
  return { ...TEAMS[round % TEAMS.length], files: FILE_ORDERS[round % FILE_ORDERS.length] };
}

/** For a file that only people can read. The hint tells what to look for, not which kind of file has it. */
export function fileHint({ players: [first, second] }: ShirtOrder, name: string, { seen }: Misprint): IlaHint {
  return {
    explain: `Berkas “${name}” yang kamu masukkan memang terbaca oleh orang. Bagi mesin, itu ${seen}. Mesin tidak bisa menemukan di mana ${first.name}, nomor ${first.number}, selesai dan ${second.name} mulai.`,
    ask: "Di tiap berkas untuk tim berikutnya, apa lagi yang ada selain nama dan nomor?",
  };
}

/* ---------- Screen 2: a table that is too pretty ---------- */

export type MarkId = "sleeve" | "size" | "band" | "color";

interface Mark {
  readonly id: MarkId;
  /** The color of the marked names on the sheet, and the note that tells what it means. */
  readonly highlight: string;
  readonly note: string;
  /** The column in which the meaning can be written, with its two values. */
  readonly column: string;
  readonly plain: string;
  readonly marked: string;
  readonly missed: (who: string, many: boolean) => string;
  readonly overdone: (who: string) => string;
}

const MARKS: Readonly<Record<MarkId, Mark>> = {
  sleeve: {
    id: "sleeve",
    highlight: "kuning",
    note: "Kuning = kiper, lengan panjang",
    column: "Lengan",
    plain: "pendek",
    marked: "panjang",
    missed: (who) => `Kaus ${who} berlengan pendek, dan kipernya kedinginan.`,
    overdone: (who) => `${who} kepanasan dengan lengan panjang.`,
  },
  size: {
    id: "size",
    highlight: "hijau",
    note: "Hijau = ukuran XL",
    column: "Ukuran",
    plain: "M",
    marked: "XL",
    missed: (who) => `Kaus ${who} berukuran M, dan hanya sampai di pusar.`,
    overdone: (who) => `${who} tenggelam di kaus XL.`,
  },
  band: {
    id: "band",
    highlight: "biru",
    note: "Biru = kapten, pakai pita",
    column: "Pita",
    plain: "tidak",
    marked: "ya",
    missed: (who) => `Kaus ${who} tanpa pita, dan wasitnya mencari kaptennya.`,
    overdone: (who) => `${who} memakai pita kapten, dan ikut memberi perintah.`,
  },
  color: {
    id: "color",
    highlight: "merah muda",
    note: "Merah muda = kiper, kausnya merah",
    column: "Warna kaus",
    plain: "biru",
    marked: "merah",
    missed: (who, many) => `Kaus ${who} biru, jadi ${many ? "mereka" : "ia"} dikira bukan kiper.`,
    overdone: (who) => `${who} berkaus merah, dan dikira kiper.`,
  },
};

export interface SheetRow {
  readonly kind: "title" | "header" | "player" | "extra";
  readonly name: string;
  readonly number: number | null;
  /** The name stands in the color. */
  readonly marked: boolean;
}

export interface SheetCase {
  readonly mark: Mark;
  readonly rows: readonly SheetRow[];
  /** About the shirt of the row that somebody worked out. */
  readonly joke: string;
}

const title = (name: string): SheetRow => ({ kind: "title", name, number: null, marked: false });
const HEADER: SheetRow = { kind: "header", name: "Nama", number: null, marked: false };
const extra = (name: string, number: number | null = null): SheetRow => ({ kind: "extra", name, number, marked: false });
const player = (name: string, number: number, marked = false): SheetRow => ({ kind: "player", name, number, marked });

const SHEET_CASES: readonly SheetCase[] = [
  {
    mark: MARKS.sleeve,
    rows: [
      title("DAFTAR KAUS TIM FUTSAL RUSA"),
      HEADER,
      player("Rafi", 1, true),
      player("Doni", 4),
      player("Ilham", 7),
      player("Yusuf", 10),
      player("Bayu", 23),
      extra("TOTAL", 45),
      extra("Mengetahui, Kepala Bidang"),
    ],
    joke: "Kaus TOTAL bernomor 45, dan tidak ada yang mau memakainya.",
  },
  {
    mark: MARKS.size,
    rows: [
      title("KAUS TIM FUTSAL PUTRI MERPATI"),
      extra("Dibuat oleh Rina, hari Senin"),
      HEADER,
      player("Wati", 3),
      player("Nisa", 6, true),
      player("Elsa", 9),
      player("Tari", 12),
      player("Lena", 20, true),
      extra("RATA-RATA", 10),
    ],
    joke: "Kaus RATA-RATA bernomor 10, dan tidak ada yang mengaku punya.",
  },
  {
    mark: MARKS.band,
    rows: [
      title("TIM FUTSAL BANTENG HARUS JUARA"),
      HEADER,
      extra("JUMLAH PEMAIN", 5),
      player("Gilang", 8),
      player("Fajar", 11),
      player("Roni", 14),
      player("Andi", 2, true),
      player("Heri", 17),
      extra("Catatan: jangan sampai luntur"),
    ],
    joke: "Kaus JUMLAH PEMAIN bernomor 5. Pemain itu tidak pernah datang latihan.",
  },
  {
    mark: MARKS.color,
    rows: [
      title("PESANAN KAUS TIM FUTSAL KUTILANG"),
      HEADER,
      player("Mega", 5),
      player("Sari", 1, true),
      player("Putri", 16),
      extra("Sudah dibayar separuh"),
      player("Desi", 19),
      player("Intan", 24, true),
      extra("NOMOR PALING BESAR", 24),
    ],
    joke: "Kaus NOMOR PALING BESAR bernomor 24, dan punggungnya penuh tulisan.",
  },
];

export function sheetCaseOf(round: number): SheetCase {
  return SHEET_CASES[round % SHEET_CASES.length];
}

/** What the learner did with the table: rows taken out, and the rows with the marked value in the new column. */
export interface SheetWork {
  readonly removed: readonly number[];
  readonly column: readonly number[] | null;
}
export const UNTOUCHED: SheetWork = { removed: [], column: null };

/** Puts a row on the list, or takes it off again. */
export function toggled(list: readonly number[], row: number): readonly number[] {
  return list.includes(row) ? list.filter((one) => one !== row) : [...list, row];
}

export interface Shirt {
  readonly kind: SheetRow["kind"];
  readonly name: string;
  readonly number: string;
  /** Printed with the marked value: long sleeves, XL and so on. */
  readonly special: boolean;
  /** Something about it is not as the team needs it. */
  readonly odd: boolean;
}

/** The machine takes the first row for the names of the columns, and prints a shirt for every other row. */
export function printSheet({ rows }: SheetCase, { removed, column }: SheetWork) {
  const kept = rows.map((row, at) => ({ ...row, at })).filter(({ at }) => !removed.includes(at));
  const [heading, ...printed] = kept;
  const readsColumn = column !== null && heading?.kind === "header";
  const shirts = printed.map(({ kind, name, number, marked, at }): Shirt => {
    const special = readsColumn && column.includes(at);
    return {
      kind,
      name,
      number: kind === "header" ? "Nomor" : number === null ? "" : String(number),
      special,
      odd: kind !== "player" || special !== marked,
    };
  });
  return {
    shirts,
    /** The new column counts only when the row with the names of the columns comes first. */
    readsColumn,
    /** The player whose row was taken for the names of the columns. */
    swallowed: heading?.kind === "player" ? heading.name : null,
    thrown: rows.filter(({ kind }, at) => kind === "player" && removed.includes(at)).map(({ name }) => name),
  };
}

export function sheetOutcome(current: SheetCase, work: SheetWork): Outcome | null {
  const { mark, joke } = current;
  const { shirts, readsColumn, swallowed, thrown } = printSheet(current, work);
  if (shirts.length === 0) {
    return { label: "Mesinnya tidak mencetak satu kaus pun.", why: "Tidak ada baris yang tersisa untuk dicetak." };
  }
  const strangers = shirts.filter(({ kind }) => kind !== "player");
  const offMark = (special: boolean) =>
    shirts.filter((shirt) => shirt.kind === "player" && shirt.odd && shirt.special === special).map(({ name }) => name);
  const [missed, overdone] = [offMark(false), offMark(true)];
  const facts: string[] = [];
  if (strangers.length > 0) {
    facts.push(`Ada kaus bertulisan ${spoken(strangers.map(({ name }) => `“${name}”`))}.`);
    facts.push(strangers.some(({ kind, number }) => kind === "extra" && number !== "") ? joke : "Tidak ada pemain dengan nama itu.");
  }
  if (swallowed) facts.push(`Mesinnya mengira ${swallowed} itu judul kolom, jadi ia tidak dapat kaus.`);
  if (thrown.length > 0) facts.push(`${spoken(thrown)} ikut terbuang, jadi tidak dapat kaus.`);
  if (missed.length > 0) {
    facts.push(mark.missed(spoken(missed), missed.length > 1));
    if (work.column === null) facts.push("Mesinnya tidak melihat warna.");
    else if (!readsColumn) facts.push(`Kolom ${mark.column} tidak dikenali mesinnya.`);
  }
  if (overdone.length > 0) facts.push(mark.overdone(spoken(overdone)));
  if (facts.length === 0) return null;
  const [label, ...why] = facts;
  return { label, why: why.slice(0, 3).join(" ") || "Yang lain sudah pas." };
}

/** For a table that was not right: about the fact that `sheetOutcome` names first. */
export function sheetHint(current: SheetCase, work: SheetWork): IlaHint {
  const { mark, rows } = current;
  const { shirts, readsColumn, swallowed, thrown } = printSheet(current, work);
  const kept = rows.filter((_, at) => !work.removed.includes(at));
  const players = rows.filter(({ kind }) => kind === "player");
  const names = spoken(players.map(({ name }) => name));
  const askFirst = "Di tabel berikutnya, baris mana yang harus menjadi baris pertama?";
  const askPlayer = "Di tabel berikutnya, baris mana yang berisi satu pemain?";
  if (shirts.length === 0) {
    return {
      explain: `Kamu menyisakan ${kept.length} dari ${rows.length} baris. Baris pertama dibaca sebagai judul kolom, dan sesudah itu tidak ada pemain lagi. Pemainnya ${names}.`,
      ask: askPlayer,
    };
  }
  if (shirts.some(({ kind }) => kind === "header")) {
    return {
      explain: `Baris pertama di tabelmu “${kept[0].name}”, jadi mesin memakainya sebagai judul kolom. Baris “Nama” dan “Nomor” ada di bawahnya, jadi ikut menjadi kaus.`,
      ask: askFirst,
    };
  }
  const extras = shirts.filter(({ kind }) => kind === "extra");
  if (extras.length > 0) {
    return {
      explain: `Baris ${spoken(extras.map(({ name }) => `“${name}”`))} masih ada waktu kamu mencetak. Mesin tidak tahu itu bukan pemain, ada angkanya atau tidak. Pemainnya hanya ${names}.`,
      ask: "Di tabel berikutnya, baris mana yang tidak boleh menjadi kaus?",
    };
  }
  if (swallowed) {
    return {
      explain: `Kamu membuang baris “Nama” dan “Nomor”, jadi baris pertama yang tersisa ${swallowed}. Mesin selalu memakai baris pertama sebagai judul kolom, siapa pun yang ada di situ.`,
      ask: askFirst,
    };
  }
  if (thrown.length > 0) {
    const { name, number } = players.find((one) => one.name === thrown[0])!;
    return {
      explain: `Baris ${name} kamu buang, padahal isinya nama orang dan nomor kausnya, ${number}. Pemainnya ada lima: ${names}.`,
      ask: askPlayer,
    };
  }
  const askColor = "Di tabel berikutnya, apa arti warnanya, dan di mana mesin bisa membacanya?";
  const colored = spoken(players.filter(({ marked }) => marked).map(({ name }) => name));
  const missed = shirts.find(({ odd, special }) => odd && !special);
  if (!missed) {
    return {
      explain: `Di baris ${shirts.find(({ odd }) => odd)!.name} kamu menulis “${mark.marked}”, padahal namanya tidak berwarna. Warna ${mark.highlight} hanya ada di ${colored}.`,
      ask: askColor,
    };
  }
  if (work.column === null) {
    return {
      explain: `Di atas tabel tertulis “${mark.note}”, dan nama ${colored} berwarna ${mark.highlight}. Yang terbaca mesin di baris ${missed.name} hanya nama dan nomornya, sama seperti ${players.find(({ marked }) => !marked)!.name}. Artinya perlu ditulis dalam kolom baru.`,
      ask: askColor,
    };
  }
  if (!readsColumn) {
    return {
      explain: `Baris “Nama” dan “Nomor” kamu buang, dan judul kolom ${mark.column} ikut hilang. Baris pertama yang tersisa “${kept[0].name}”, jadi mesin tidak tahu untuk apa isi kolommu.`,
      ask: askFirst,
    };
  }
  return {
    explain: `Kolom ${mark.column} sudah kamu tambahkan, tetapi di baris ${missed.name} masih tertulis “${mark.plain}”. Namanya berwarna ${mark.highlight}, jadi di situ perlu tertulis “${mark.marked}”. Ketuk tulisannya untuk mengganti.`,
    ask: askColor,
  };
}

/* ---------- Screen 3: four receivers ---------- */

export type Format = "csv" | "pdf" | "image";
export const FORMATS: readonly Format[] = ["csv", "pdf", "image"];
export const FORMAT_NAMES: Readonly<Record<Format, string>> = { csv: "CSV", pdf: "PDF", image: "Gambar" };

export type MachineArt = "monitor" | "phone" | "scale" | "bell" | "map" | "robot" | "speaker" | "printer";

interface Receiver {
  readonly who: string;
  readonly plan: string;
  /** Null for people. */
  readonly machine: MachineArt | null;
  readonly fits: readonly Format[];
  /** What happens with each format. */
  readonly happens: Readonly<Record<Format, string>>;
}

export interface ReceiverCase {
  /** What all four are waiting for. */
  readonly content: string;
  readonly receivers: readonly [Receiver, Receiver, Receiver, Receiver];
}

const machine = (who: string, art: MachineArt, plan: string, csv: string, pdf: string, image: string): Receiver => ({
  who,
  plan,
  machine: art,
  fits: ["csv"],
  happens: { csv, pdf, image },
});
const person = (who: string, plan: string, csv: string, pdf: string, image: string): Receiver => ({
  who,
  plan,
  machine: null,
  fits: ["pdf", "image"],
  happens: { csv, pdf, image },
});
const pictureOnly = (...story: Parameters<typeof person>): Receiver => ({ ...person(...story), fits: ["image"] });

/** One to three machines, never in the places of the round before. */
const RECEIVER_CASES: readonly ReceiverCase[] = [
  {
    content: "jadwal imunisasi",
    receivers: [
      machine(
        "Mesin portal Diskominfo",
        "monitor",
        "Mesinnya memasang jadwal itu di internet.",
        "Jadwalnya langsung tampil di portal.",
        "Petugas portal mengetik ulang isinya sampai malam.",
        "Petugas portal mengetik ulang dari gambarnya sampai malam.",
      ),
      person(
        "Kepala kantor",
        "Beliau mau membaca jadwalnya, lalu menandatanganinya.",
        "Kepala kantor mencari tempat tanda tangan di antara koma.",
        "Kepala kantor membacanya, lalu tanda tangan.",
        "Kepala kantor mencetak gambarnya, lalu tanda tangan.",
      ),
      person(
        "Grup WA warga",
        "Para ibu mau melihat jadwalnya sambil menggendong anak.",
        "Satu grup bertanya, “Ini kode apa, Pak?”",
        "Para ibu membuka jadwalnya dan mencatat tanggalnya.",
        "Para ibu melihat jadwalnya dan mencatat tanggalnya.",
      ),
      machine(
        "Aplikasi kantor sebelah",
        "phone",
        "Dari jadwal itu, aplikasinya mengirim pesan pengingat sendiri.",
        "Semua ibu mendapat pesan sehari sebelumnya.",
        "Aplikasinya tidak menemukan satu tanggal pun. Tidak ada pesan yang terkirim.",
        "Aplikasinya hanya melihat gambar. Tidak ada pesan yang terkirim.",
      ),
    ],
  },
  {
    content: "harga sayur hari ini",
    receivers: [
      person(
        "Bu Eli",
        "Bu Eli mau menempel daftarnya di papan pengumuman.",
        "Di papan tertempel “cabai,40000,bayam,3000”. Warga mengira itu sandi.",
        "Warga membaca harganya di papan, lalu ke pasar.",
        "Warga melihat harganya di papan, lalu ke pasar.",
      ),
      pictureOnly(
        "Nek Ijah",
        "Ponselnya sudah tua. Yang bisa dibuka cuma foto.",
        "Ponsel Nek Ijah diam saja. Nek Ijah membeli bayam dengan harga kemarin.",
        "PDF-nya tidak bisa dibuka. Nek Ijah membeli bayam dengan harga kemarin.",
        "Nek Ijah membesarkan fotonya, lalu menawar dengan yakin.",
      ),
      machine(
        "Timbangan pintar di pasar",
        "scale",
        "Timbangannya mengambil harga dari daftar itu, tanpa petugas.",
        "Timbangannya langsung memakai harga hari ini.",
        "Timbangannya tidak menemukan harga. Semua sayur jadi nol rupiah.",
        "Timbangannya tidak mengenali gambarnya. Semua sayur jadi nol rupiah.",
      ),
      person(
        "Pak Camat",
        "Pak Camat mau membacanya di kertas, sambil minum kopi.",
        "Kertasnya penuh koma. Kopinya dingin sebelum Pak Camat sampai di harga cabai.",
        "Pak Camat selesai membaca sebelum kopinya dingin.",
        "Pak Camat mencetak gambarnya, dan selesai sebelum kopinya dingin.",
      ),
    ],
  },
  {
    content: "jadwal perpustakaan keliling",
    receivers: [
      machine(
        "Bel otomatis di sekolah",
        "bell",
        "Belnya berbunyi sendiri waktu mobil bukunya datang.",
        "Belnya berbunyi tepat waktu mobilnya masuk gerbang.",
        "Belnya tidak menemukan satu jam pun. Mobilnya datang, dan semua masih di kelas.",
        "Belnya tidak mengenali gambarnya. Mobilnya datang, dan semua masih di kelas.",
      ),
      person(
        "Bu Kepala Sekolah",
        "Beliau mau membaca jadwalnya, lalu menandatanganinya.",
        "Bu Kepala Sekolah menandatangani sebuah koma.",
        "Bu Kepala Sekolah membacanya, lalu tanda tangan.",
        "Bu Kepala Sekolah mencetak gambarnya, lalu tanda tangan.",
      ),
      machine(
        "Program peta Diskominfo",
        "map",
        "Programnya menggambar rute mobilnya dari jadwal itu.",
        "Rute mobilnya langsung tergambar di peta.",
        "Petanya kosong. Petugasnya menaruh titiknya satu per satu sampai malam.",
        "Petanya tertutup satu gambar besar. Rutenya tidak ada.",
      ),
      machine(
        "Robot penjawab pesan",
        "robot",
        "Robotnya menjawab warga yang bertanya kapan mobilnya datang.",
        "Robotnya menjawab semua warga dengan jam yang tepat.",
        "Robotnya menjawab semua warga, “Maaf, saya tidak tahu.”",
        "Robotnya menjawab semua warga, “Fotonya bagus.”",
      ),
    ],
  },
  {
    content: "daftar lomba di lapangan",
    receivers: [
      person(
        "Pak Wen",
        "Pak Wen mau menempel daftarnya di pintu tenda panitia.",
        "Para peserta berdiri di depan tenda dan mengeja komanya.",
        "Para peserta membaca daftarnya, lalu bersiap.",
        "Para peserta melihat daftarnya, lalu bersiap.",
      ),
      machine(
        "Pengeras suara otomatis",
        "speaker",
        "Alatnya memanggil peserta satu per satu dari daftar itu.",
        "Semua peserta dipanggil pada gilirannya.",
        "Alatnya diam. Peserta balap karung menunggu di dalam karungnya.",
        "Alatnya hanya berkata “gambar”. Peserta balap karung menunggu di dalam karungnya.",
      ),
      machine(
        "Mesin nomor dada",
        "printer",
        "Mesinnya mencetak satu nomor untuk tiap peserta.",
        "Tiap peserta mendapat nomornya sendiri.",
        "Di tiap nomor dada tercetak satu halaman penuh.",
        "Di tiap nomor dada tercetak gambar daftarnya.",
      ),
      person(
        "Ibu-ibu arisan",
        "Mereka mau membaca daftarnya di ponsel.",
        "Arisannya berhenti. Semua menebak arti komanya.",
        "Ibu-ibu membacanya, lalu mendaftar tarik tambang.",
        "Ibu-ibu melihatnya, lalu mendaftar tarik tambang.",
      ),
    ],
  },
  {
    content: "daftar lampu jalan yang mati",
    receivers: [
      machine(
        "Aplikasi tukang lampu",
        "phone",
        "Aplikasinya menyusun rute sendiri dari daftar itu.",
        "Tukang lampunya langsung tahu jalan yang pertama.",
        "Aplikasinya tidak menemukan satu alamat pun. Tukang lampunya berputar-putar sampai malam.",
        "Aplikasinya hanya melihat gambar. Tukang lampunya berputar-putar sampai malam.",
      ),
      person(
        "Pak Wali Nagari",
        "Pak Wali Nagari mau membacakannya di rapat.",
        "Pak Wali Nagari membaca, “Jalan koma tiang koma mati.” Rapatnya hening.",
        "Pak Wali Nagari membacakannya dengan lancar.",
        "Pak Wali Nagari memperbesar gambarnya, dan membacakannya dengan lancar.",
      ),
      pictureOnly(
        "Ketua pemuda",
        "Ia mau memasangnya sebagai foto profil grup pemuda.",
        "Berkasnya tidak bisa jadi foto profil. Foto grupnya tetap seekor kucing.",
        "PDF-nya tidak bisa jadi foto profil. Foto grupnya tetap seekor kucing.",
        "Daftarnya jadi foto profil, dan para pemuda membawa senter.",
      ),
      person(
        "Bu Ros",
        "Bu Ros mau membacanya, lalu menandatanganinya.",
        "Bu Ros mengira printernya rusak, lalu memanggil tukang servis.",
        "Bu Ros membacanya, lalu tanda tangan.",
        "Bu Ros mencetak gambarnya, lalu tanda tangan.",
      ),
    ],
  },
];

export function receiverCaseOf(round: number): ReceiverCase {
  return RECEIVER_CASES[round % RECEIVER_CASES.length];
}

/** The format for each receiver. */
export type Parcels = readonly (Format | null)[];
export const NO_PARCELS: Parcels = [null, null, null, null];

export interface ReceiverResult {
  readonly receiver: Receiver;
  readonly yours: Format;
  readonly right: boolean;
  readonly act: string;
  /** What this receiver can use: "CSV", "PDF atau gambar". */
  readonly usable: string;
}

export function receiverResults({ receivers }: ReceiverCase, parcels: readonly Format[]): readonly ReceiverResult[] {
  return receivers.map((receiver, i) => ({
    receiver,
    yours: parcels[i],
    right: receiver.fits.includes(parcels[i]),
    act: receiver.happens[parcels[i]],
    usable: receiver.fits.length > 1 ? "PDF atau gambar" : FORMAT_NAMES[receiver.fits[0]],
  }));
}

export function receiversMissed(results: readonly ReceiverResult[]): string | null {
  const missed = results.filter(({ right }) => !right).length;
  return missed === 0 ? null : `${COUNT_WORDS[missed]} kiriman tidak bisa dipakai.`;
}

/** For a format that did not fit. What a machine needs is the same every round, so the hint stops before it. */
export function receiverHint({ content }: ReceiverCase, { receiver, yours }: ReceiverResult): IlaHint {
  const { who, plan, machine: device, fits } = receiver;
  if (device === null && fits.length === 1) {
    return {
      explain: `Tentang ${who} tertulis: “${plan}” Kamu mengirim ${FORMAT_NAMES[yours]}, dan itu bukan foto.`,
      ask: "Untuk penerima berikutnya, apa yang bisa dibuka atau dipakainya?",
    };
  }
  return {
    explain: device
      ? `${who} mengambil isinya sendiri, tanpa orang yang membacakan. Kamu mengirim ${yours === "pdf" ? "PDF, dan bagi alat itu satu halaman utuh" : "gambar, dan bagi alat itu satu gambar utuh"}. Tidak ada baris dan kolom tempat ia bisa mencari isi ${content}.`
      : `Kirimanmu untuk ${who} dilihat orang, bukan diambil alat. Di CSV, ${content} hanya berupa tulisan yang dipisah koma, tanpa garis tabel. Mata orang mencari halaman atau gambar.`,
    ask: "Untuk penerima berikutnya, isinya dibaca orang atau diambil alat?",
  };
}

/* ---------- Screen 4: the own file, without a right answer ---------- */

export type CheckId = keyof QualityCheckState;

export const OWN_CHECKS: readonly { readonly id: CheckId; readonly question: string }[] = [
  { id: "akurasiChecked", question: "Sudah dibandingkan dengan tahun lalu?" },
  { id: "kelengkapanChecked", question: "Semua kecamatan sudah masuk?" },
  { id: "kerahasiaanChecked", question: "Sudah bersih dari nama dan NIK?" },
  { id: "formatTerbukaChecked", question: "Formatnya terbaca mesin, seperti CSV atau XLSX?" },
];

/** True for "Sudah", false for "Belum". */
export type OwnAnswers = Readonly<Partial<Record<CheckId, boolean>>>;

export function isAnswered(answers: OwnAnswers): answers is QualityCheckState {
  return OWN_CHECKS.every(({ id }) => answers[id] !== undefined);
}
