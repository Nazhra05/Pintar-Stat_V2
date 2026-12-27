/**
 * Kerahasiaan. The learner hangs a list on a notice board, makes a table of counts safe for the
 * newspaper, and decides what four people at the counter may have. Whoever can be recognised gets
 * porridge while everybody else eats rendang.
 * Basis: `docs/kurikulum/modul-04-kelembagaan.md` 2.4: confidential is what lets a person be
 * identified, directly or indirectly, and it is only for those who are entitled to it.
 * Card: `docs/content/v3/25-kerahasiaan.md`.
 */

import type { IlaHint } from "./hint";

export const LESSON_72_TOTAL_STEPS = 3;

/** What happened, for the result card. */
export interface Outcome {
  readonly label: string;
  readonly why: string;
}

const COUNT_WORDS = ["", "Satu", "Dua", "Tiga", "Empat"];

const listed = (names: readonly string[]) =>
  names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} dan ${names[names.length - 1]}`;

/* ---------- Screen 1: a list for the notice board ---------- */

export type ReaderId = "dentist" | "maker" | "driver" | "wrapper";
export type Dish = "rendang" | "corn" | "peanuts" | "satay";

interface Clue {
  readonly column: number;
  /** Whom this column gives away. */
  readonly row: number;
  readonly text: string;
}

export interface BoardCase {
  readonly reader: ReaderId;
  readonly readerName: string;
  readonly plan: string;
  readonly columns: readonly string[];
  readonly rows: readonly (readonly string[])[];
  /** The columns with the names and with what the reader needs. */
  readonly nameColumn: number;
  readonly needed: number;
  /** One for each other column, the plainest first. */
  readonly clues: readonly Clue[];
  readonly feast: { readonly where: string; readonly dish: Dish; readonly dishName: string; readonly soft: string };
  readonly found: string;
  readonly lost: string;
  readonly missing: string;
  /** The columns that give somebody away without a name or a NIK. */
  readonly indirect: string;
}

const NAME_CLUE = "Namanya tertulis di papan.";
const NIK_CLUE = "Tukang fotokopi mengenali NIK-nya dari fotokopi KTP.";

const BOARD_CASES: readonly BoardCase[] = [
  {
    reader: "dentist",
    readerName: "Dokter gigi",
    plan: "Dokter gigi akan membaca papan ini. Ia mau tahu ke kecamatan mana saja ia harus datang.",
    columns: ["Nama", "NIK", "Kecamatan", "Pekerjaan", "Umur"],
    rows: [
      ["Pak Rusdi", "1311…42", "Pauh Duo", "Wali nagari", "61"],
      ["Nek Jamilah", "1311…17", "Sangir", "Petani", "94"],
      ["Pak Syafril", "1311…80", "Pauh Duo", "Petani", "58"],
      ["Bu Nurbaiti", "1311…35", "Sungai Pagu", "Pedagang", "67"],
      ["Pak Bakar", "1311…64", "Sangir", "Petani", "58"],
      ["Bu Ramlah", "1311…29", "Sungai Pagu", "Pedagang", "67"],
    ],
    nameColumn: 0,
    needed: 2,
    clues: [
      { column: 0, row: 0, text: NAME_CLUE },
      { column: 1, row: 0, text: NIK_CLUE },
      { column: 3, row: 0, text: "Di daftar itu cuma ada satu wali nagari." },
      { column: 4, row: 1, text: "Di daftar itu cuma satu orang yang berumur 94 tahun." },
    ],
    feast: { where: "Di pesta nikah", dish: "rendang", dishName: "rendang", soft: "bubur" },
    found: "Dokter gigi langsung berangkat ke tiga kecamatan.",
    lost: "Dokter gigi berputar-putar sampai sore.",
    missing: "Di papan tidak tertulis kecamatannya.",
    indirect: "Pekerjaan dan umur",
  },
  {
    reader: "maker",
    readerName: "Pembuat gigi",
    plan: "Da Ison akan membaca papan ini. Ia mau tahu ukuran gigi palsu yang harus ia buat.",
    columns: ["NIK", "Nama", "Umur", "Ukuran", "Alamat"],
    rows: [
      ["1311…15", "Bu Asni", "63", "Sedang", "Jl. Mawar 3"],
      ["1311…71", "Pak Munir", "70", "Besar", "Jl. Pasar 8"],
      ["1311…08", "Nek Saodah", "101", "Kecil", "Jl. Sawah 2"],
      ["1311…56", "Pak Leman", "63", "Besar", "Jl. Sungai 5"],
      ["1311…33", "Bu Tuti", "70", "Kecil", "Jl. Melati 9"],
      ["1311…92", "Pak Yusri", "63", "Sedang", "Jl. Bukit 4"],
    ],
    nameColumn: 1,
    needed: 3,
    clues: [
      { column: 1, row: 0, text: NAME_CLUE },
      { column: 0, row: 0, text: NIK_CLUE },
      { column: 4, row: 0, text: "Di Jalan Mawar 3 ia tinggal sendirian." },
      { column: 2, row: 2, text: "Di daftar itu cuma satu orang yang berumur 101 tahun." },
    ],
    feast: { where: "Waktu nonton bola bersama", dish: "corn", dishName: "jagung bakar", soft: "bubur jagung" },
    found: "Da Ison membuat dua gigi palsu untuk tiap ukuran.",
    lost: "Da Ison membuat enam gigi palsu sebesar piring.",
    missing: "Di papan tidak tertulis ukurannya.",
    indirect: "Umur dan alamat",
  },
  {
    reader: "driver",
    readerName: "Sopir jemputan",
    plan: "Pak Wen, sopir jemputan, akan membaca papan ini. Ia mau tahu hari apa saja ia harus datang.",
    columns: ["Hari", "Nama", "Pekerjaan", "NIK", "Hobi"],
    rows: [
      ["Senin", "Pak Zainal", "Petani", "1311…51", "Memancing"],
      ["Kamis", "Bu Halimah", "Kepala sekolah", "1311…26", "Berkebun"],
      ["Senin", "Pak Kasim", "Pedagang", "1311…73", "Main terompet"],
      ["Rabu", "Bu Murni", "Petani", "1311…09", "Berkebun"],
      ["Kamis", "Pak Anwar", "Pedagang", "1311…88", "Memancing"],
      ["Rabu", "Bu Ratih", "Petani", "1311…34", "Berkebun"],
    ],
    nameColumn: 1,
    needed: 0,
    clues: [
      { column: 1, row: 1, text: NAME_CLUE },
      { column: 3, row: 1, text: NIK_CLUE },
      { column: 2, row: 1, text: "Di daftar itu cuma ada satu kepala sekolah." },
      { column: 4, row: 2, text: "Di daftar itu cuma satu orang yang main terompet, dan satu nagari pernah mendengarnya." },
    ],
    feast: { where: "Waktu gotong royong", dish: "peanuts", dishName: "kacang goreng", soft: "bubur kacang hijau" },
    found: "Pak Wen datang hari Senin, Rabu, dan Kamis. Mobilnya selalu terisi.",
    lost: "Pak Wen datang hari Minggu. Tidak ada yang naik.",
    missing: "Di papan tidak tertulis harinya.",
    indirect: "Pekerjaan dan hobi",
  },
  {
    reader: "wrapper",
    readerName: "Pembungkus",
    plan: "Uni Lis akan membaca papan ini. Ia membungkus gigi palsunya, dan mau tahu warna kotak yang dipilih.",
    columns: ["Nama", "Anak", "NIK", "Pekerjaan", "Kotak"],
    rows: [
      ["Pak Heri", "2", "1311…62", "Petani", "Biru"],
      ["Bu Yanti", "3", "1311…05", "Sopir truk", "Merah"],
      ["Pak Tamrin", "11", "1311…47", "Petani", "Hijau"],
      ["Bu Melati", "2", "1311…90", "Pedagang", "Biru"],
      ["Pak Fauzan", "3", "1311…21", "Petani", "Merah"],
      ["Bu Santi", "2", "1311…78", "Pedagang", "Hijau"],
    ],
    nameColumn: 0,
    needed: 4,
    clues: [
      { column: 0, row: 1, text: NAME_CLUE },
      { column: 2, row: 1, text: NIK_CLUE },
      { column: 3, row: 1, text: "Di daftar itu cuma ada satu sopir truk." },
      { column: 1, row: 2, text: "Di daftar itu cuma satu orang yang anaknya 11." },
    ],
    feast: { where: "Di pesta panen", dish: "satay", dishName: "sate", soft: "sup bening" },
    found: "Uni Lis menyiapkan dua kotak untuk tiap warna.",
    lost: "Uni Lis membungkus semuanya dengan koran bekas.",
    missing: "Di papan tidak tertulis warna kotaknya.",
    indirect: "Pekerjaan dan jumlah anak",
  },
];

export function boardCaseOf(round: number): BoardCase {
  return BOARD_CASES[round % BOARD_CASES.length];
}

/** The columns that were taken off the list. */
export type Removed = readonly number[];

export function toggleColumn(removed: Removed, column: number): Removed {
  return removed.includes(column) ? removed.filter((one) => one !== column) : [...removed, column];
}

export interface BoardResult {
  /** The name of the one who gets something soft to eat. */
  readonly recognised: string | null;
  readonly readerLost: boolean;
  /** Null when the list was right. */
  readonly outcome: Outcome | null;
}

export function boardResult(current: BoardCase, removed: Removed): BoardResult {
  const { clues, rows, nameColumn, needed, feast, lost, missing } = current;
  const readerLost = removed.includes(needed);
  const clue = clues.find(({ column }) => !removed.includes(column));
  if (!clue) return { recognised: null, readerLost, outcome: readerLost ? { label: lost, why: missing } : null };
  const recognised = rows[clue.row][nameColumn];
  return {
    recognised,
    readerLost,
    outcome: {
      label: `${feast.where}, ${recognised} disuguhi ${feast.soft}.`,
      why: [`Yang lain mendapat ${feast.dishName}.`, clue.text, ...(readerLost ? [lost, missing] : [])].join(" "),
    },
  };
}

/** For a list that was not right. */
export function boardHint({ clues, columns, rows, nameColumn, needed, readerName }: BoardCase, removed: Removed): IlaHint {
  const ask = "Di daftar berikutnya, kolom mana yang dicari pembacanya, dan mana yang menunjuk ke satu orang?";
  const clue = clues.find(({ column }) => !removed.includes(column));
  if (!clue) {
    return {
      explain: `Kamu menghapus semua kolom, jadi tidak ada yang dikenali, tetapi ${readerName} pulang tanpa jawaban. Kolom ${columns[needed]} aman ditinggal: tiap isinya ada di dua baris, jadi tidak menunjuk ke satu orang.`,
      ask,
    };
  }
  const column = columns[clue.column];
  const recognised = rows[clue.row][nameColumn];
  const left = ["Nama", "NIK"].includes(column)
    ? `Kolom ${column} masih ada di papan, jadi ada yang tahu bahwa ${recognised} memakai gigi palsu.`
    : `Nama dan NIK sudah kamu hapus, tetapi kolom ${column} masih ada di papan. Orang yang kenal ${recognised} langsung mengenalinya dari “${rows[clue.row][clue.column].replace("Jl.", "Jalan")}”.`;
  const reader = removed.includes(needed)
    ? `Yang dibutuhkan ${readerName}, kolom ${columns[needed]}, malah kamu hapus.`
    : `${readerName} hanya butuh kolom ${columns[needed]}.`;
  return { explain: `${left} ${reader}`, ask };
}

/* ---------- Screen 2: a table of counts for the newspaper ---------- */

/** The rule of this office, as it stands on the stage. The modules give no number. */
export const FEWEST = 5;

export interface CountCase {
  readonly month: string;
  readonly places: readonly string[];
  readonly counts: readonly number[];
}

/** After the first one the small rows are still too small together: they need a bigger neighbour. */
const COUNT_CASES: readonly CountCase[] = [
  { month: "Januari", places: ["Sangir", "Sangir Jujuan", "Pauh Duo"], counts: [8, 1, 12] },
  { month: "Februari", places: ["Sungai Pagu", "Sangir", "Pauh Duo", "Sangir Balai Janggo"], counts: [13, 3, 9, 1] },
  {
    month: "Maret",
    places: ["Sangir Batang Hari", "Pauh Duo", "Sungai Pagu", "Sangir", "Sangir Jujuan"],
    counts: [1, 14, 1, 9, 2],
  },
  { month: "April", places: ["Pauh Duo", "Sangir Balai Janggo", "Sangir Jujuan", "Sungai Pagu"], counts: [10, 3, 12, 1] },
  {
    month: "Mei",
    places: ["Sangir", "Sungai Pagu", "Sangir Jujuan", "Pauh Duo", "Sangir Batang Hari"],
    counts: [15, 8, 1, 6, 3],
  },
];

export function countCaseOf(round: number): CountCase {
  return COUNT_CASES[round % COUNT_CASES.length];
}

const sum = (numbers: readonly number[]) => numbers.reduce((all, one) => all + one, 0);
export const totalOf = ({ counts }: CountCase) => sum(counts);

/** One line of the printed table: one place, or several together. */
export interface Line {
  readonly places: readonly number[];
  readonly covered: boolean;
}
export type Printed = readonly Line[];

export const lineName = ({ places }: CountCase, line: readonly number[]) => listed(line.map((place) => places[place]));
export const lineCount = ({ counts }: CountCase, line: readonly number[]) => sum(line.map((place) => counts[place]));

export const untouched = ({ places }: CountCase): Printed => places.map((_, place) => ({ places: [place], covered: false }));

const inOrder = (printed: Printed): Printed => [...printed].sort((a, b) => a.places[0] - b.places[0]);

export function toggleCover(printed: Printed, at: number): Printed {
  return printed.map((line, i) => (i === at ? { ...line, covered: !line.covered } : line));
}

/** The figure of the new line is another one, so it is in sight again. */
export function mergeLines(printed: Printed, a: number, b: number): Printed {
  if (a === b) return printed;
  const places = [...printed[a].places, ...printed[b].places].sort((x, y) => x - y);
  return inOrder([...printed.filter((_, i) => i !== a && i !== b), { places, covered: false }]);
}

export function splitLine(printed: Printed, at: number): Printed {
  const apart = printed[at].places.map((place) => ({ places: [place], covered: false }));
  return inOrder([...printed.filter((_, i) => i !== at), ...apart]);
}

export interface Known {
  readonly places: readonly number[];
  readonly count: number;
  /** Worked out from the total, not read. */
  readonly workedOut: boolean;
}

/**
 * What a reader can know: every figure in sight, and what is left of the total. One covered figure
 * is what is left; of two or more only their sum is known.
 */
export function knownFrom(current: CountCase, printed: Printed): readonly Known[] {
  const known = printed
    .filter(({ covered }) => !covered)
    .map(({ places }) => ({ places, count: lineCount(current, places), workedOut: false }));
  const hidden = printed.filter(({ covered }) => covered).flatMap(({ places }) => places);
  if (hidden.length === 0) return known;
  return [...known, { places: hidden, count: totalOf(current) - sum(known.map(({ count }) => count)), workedOut: true }];
}

/** The sum on the paper of the reader: the total minus every figure in sight. */
export function readerSum(current: CountCase, printed: Printed): string {
  const inSight = printed.filter(({ covered }) => !covered).map(({ places }) => lineCount(current, places));
  return [totalOf(current), ...inSight].join(" - ");
}

export interface PrintResult {
  /** The figure under the limit that the reader knows. */
  readonly small: Known | null;
  /** Nothing in the table tells one place from another. */
  readonly oneFigure: boolean;
  /** Null when the table was safe and still of use. */
  readonly outcome: Outcome | null;
}

const ALL_OF = ["", "orangnya", "keduanya", "ketiganya", "keempatnya"];

export function printResult(current: CountCase, printed: Printed): PrintResult {
  const known = knownFrom(current, printed);
  const small = known.find(({ count }) => count < FEWEST) ?? null;
  const oneFigure = known.length < 2;
  if (small) {
    const where = lineName(current, small.places);
    const found = `Sore itu ${ALL_OF[small.count]} sudah ketahuan.`;
    const hidden = printed.filter(({ covered }) => covered).length;
    return {
      small,
      oneFigure,
      outcome: small.workedOut
        ? {
            label: `Pembaca koran menghitung ${readerSum(current, printed)}. Sisanya ${small.count}.`,
            why: `${hidden === 1 ? `Angka ${where} ditutup, tapi totalnya tercetak.` : `Angka ${where} ditutup, tapi semuanya cuma ${small.count} orang.`} ${found}`,
          }
        : {
            label: `Di ${where} cuma ada ${small.count} orang.`,
            why: `Pembaca koran penasaran, lalu bertanya ke sana kemari. ${found}`,
          },
    };
  }
  if (oneFigure) {
    return {
      small,
      oneFigure,
      outcome: {
        label: "Dua mobil dokter gigi pergi ke tempat yang sama.",
        why: `Di koran cuma ada satu angka untuk semua kecamatan: ${totalOf(current)}. Tempat yang lain menunggu sampai malam.`,
      },
    };
  }
  return { small, oneFigure, outcome: null };
}

/** Why a safe table is safe: merged, covered together, or covered although it did not matter. */
export function safeReason(current: CountCase, printed: Printed): Outcome {
  const hidden = printed.filter(({ covered }) => covered).length;
  const left = knownFrom(current, printed).find(({ workedOut }) => workedOut);
  const label = "Semua orang membaca korannya, dan tidak ada yang ketahuan.";
  if (!left) return { label, why: "Baris kecil yang digabung tidak bisa dihitung lagi dari totalnya." };
  if (hidden === 1) {
    return {
      label,
      why: `Angka yang kamu tutup masih bisa dihitung: ${left.count}. Yang melindungi orangnya adalah baris yang digabung.`,
    };
  }
  return {
    label,
    why: `${COUNT_WORDS[hidden]} angka ditutup sekaligus, jadi pembaca cuma tahu jumlahnya: ${left.count}. Kalau barisnya digabung, tidak perlu ada angka yang ditutup.`,
  };
}

/** For a table that was not right. The way out it names: every small row together with the smallest neighbour that is big enough. */
export function printHint(current: CountCase, printed: Printed): IlaHint {
  const { places, counts } = current;
  const { small } = printResult(current, printed);
  const all = places.map((_, place) => place);
  const enough = all.filter((place) => counts[place] >= FEWEST).sort((a, b) => counts[a] - counts[b]);
  const merged = all.filter((place) => counts[place] < FEWEST || place === enough[0]);
  const names = lineName(current, merged);
  const count = lineCount(current, merged);
  if (!small) {
    const alone = enough[1];
    return {
      explain: `Tidak ada yang ketahuan, tetapi dengan satu angka dokter gigi tidak bisa membagi dua mobilnya. Cukup gabungkan ${names}, jadi ${count}. ${places[alone]} tetap punya angka sendiri, ${counts[alone]}.`,
      ask: "Di tabel berikutnya, kecamatan mana yang aman dibiarkan sendiri?",
    };
  }
  const where = lineName(current, small.places);
  const solved = `Kalau ${names} digabung, yang tercetak satu angka: ${count}.`;
  return {
    explain: small.workedOut
      ? `Angka ${where} kamu tutup, tetapi totalnya, ${totalOf(current)}, sudah diketahui orang. ${solved} Tidak ada yang tersisa untuk dihitung.`
      : `Di tabelmu masih tercetak ${small.count} orang untuk ${where}, kurang dari ${FEWEST}. ${solved}`,
    ask: "Di tabel berikutnya, angka berapa saja yang bisa diketahui pembaca koran?",
  };
}

/* ---------- Screen 3: four people at the counter ---------- */

export type Handout = "full" | "merged" | "nothing";
export const HANDOUTS: readonly Handout[] = ["full", "merged", "nothing"];
export const HANDOUT_NAMES: Readonly<Record<Handout, string>> = {
  full: "Daftar lengkap",
  merged: "Tabel gabungan",
  nothing: "Tidak diberi",
};
/** The two papers on the counter. The second is the safe table of the screen before. */
export const FULL_LIST = "Nama, NIK, alamat, dan nomor telepon 21 orang.";
export const MERGED_TABLE = "Sangir dan Sangir Jujuan 9, Pauh Duo 12. Sudah terbit di koran.";

export type ActArt = "phone" | "names" | "figures" | "eyes" | "work" | "stuck" | "bowl" | "calm" | "guess";
interface Act {
  readonly art: ActArt;
  readonly text: string;
}

/** Who needs nothing may have the table as well: everybody can read it in the newspaper. */
const FITS: Readonly<Record<Handout, readonly Handout[]>> = {
  full: ["full"],
  merged: ["merged"],
  nothing: ["nothing", "merged"],
};

export interface Visitor {
  readonly name: string;
  readonly who: string;
  readonly asks: string;
  /** What the data is for, after "mau" or "bertugas". */
  readonly wants: string;
  readonly need: Handout;
  readonly acts: Readonly<Record<Handout, Act>>;
  /** Stays under the result, whatever was given. */
  readonly note?: string;
}

const YES_OR_NO = "Dijawab “ada” atau “tidak ada” saja, rahasianya sudah terbuka.";
const act = (art: ActArt, text: string): Act => ({ art, text });

const COUNTER_CASES: readonly (readonly Visitor[])[] = [
  [
    {
      name: "Uni Eva",
      who: "wartawan",
      asks: "Berapa penerimanya di tiap kecamatan? Saya tulis untuk koran besok.",
      wants: "menulis untuk koran",
      need: "merged",
      acts: {
        full: act("names", "Besok paginya, 21 nama tercetak di halaman depan."),
        merged: act("figures", "Uni Eva menulis angkanya. Di korannya tidak ada satu nama pun."),
        nothing: act("guess", "Uni Eva menebak angkanya. Di koran tertulis 2.100 orang."),
      },
    },
    {
      name: "Pak Gun",
      who: "penjual lem gigi palsu",
      asks: "Minta nomor telepon mereka. Lem saya sedang diskon.",
      wants: "menjual lem",
      need: "nothing",
      acts: {
        full: act("phone", "21 orang ditelepon waktu makan siang. Semuanya tentang lem."),
        merged: act("calm", "Di tabel itu tidak ada nomor telepon. Pak Gun menjual lemnya di pasar."),
        nothing: act("calm", "Pak Gun menjual lemnya di pasar. Tidak ada yang ditelepon."),
      },
    },
    {
      name: "Bu Mia",
      who: "satu tim denganmu",
      asks: "Saya yang memasukkan datanya ke komputer. Baru sampai baris 6.",
      wants: "memasukkan data itu ke komputer",
      need: "full",
      acts: {
        full: act("work", "Bu Mia melanjutkan dari baris 7. Sore itu datanya selesai."),
        merged: act("stuck", "Di tabel itu tidak ada orangnya. Datanya berhenti di baris 6."),
        nothing: act("stuck", "Bu Mia menunggu sampai sore. Datanya berhenti di baris 6."),
      },
    },
    {
      name: "Deri",
      who: "seorang keponakan",
      asks: "Paman saya ada di daftar? Saya cuma penasaran.",
      wants: "tahu tentang pamannya",
      need: "nothing",
      acts: {
        full: act("eyes", "Waktu makan malam, seluruh keluarga menatap mulut pamannya."),
        merged: act("calm", "Deri membaca tabelnya, dan tetap tidak tahu apa-apa tentang pamannya."),
        nothing: act("calm", "Deri pulang tanpa tahu apa-apa tentang pamannya."),
      },
      note: YES_OR_NO,
    },
  ],
  [
    {
      name: "Rika",
      who: "petugas baru di Puskesmas",
      asks: "Saya yang menelepon mereka satu per satu, untuk jadwal pasang giginya.",
      wants: "menelepon mereka satu per satu",
      need: "full",
      acts: {
        full: act("work", "Rika menelepon semuanya. Semua orang datang di hari yang tepat."),
        merged: act("stuck", "Di tabel itu tidak ada nomor telepon. Dokternya menunggu di ruangan kosong."),
        nothing: act("stuck", "Rika tidak bisa menelepon siapa pun. Dokternya menunggu di ruangan kosong."),
      },
    },
    {
      name: "Pak Herman",
      who: "tamu penting",
      asks: "Saya kenal kepala kantormu. Coba saya lihat, siapa saja di daftar itu.",
      wants: "melihat siapa saja di daftar itu",
      need: "nothing",
      acts: {
        full: act("eyes", "Pak Herman menyebut nama-namanya di jamuan malam. Tiga pemilik nama itu sedang makan di sana."),
        merged: act("calm", "Pak Herman mengangguk-angguk melihat angkanya, lalu minum kopi."),
        nothing: act("calm", "Pak Herman minum kopi, lalu pulang."),
      },
    },
    {
      name: "Salsa",
      who: "mahasiswa",
      asks: "Saya menulis tentang gigi palsu. Berapa pemakainya di tiap kecamatan?",
      wants: "menulis tentang gigi palsu",
      need: "merged",
      acts: {
        full: act("names", "Tulisan Salsa punya lampiran: nama dan NIK 21 orang."),
        merged: act("figures", "Salsa menulis bahwa Pauh Duo punya 12 pemakai gigi palsu."),
        nothing: act("guess", "Salsa menebak. Menurut tulisannya, semua orang di Solok Selatan memakai gigi palsu."),
      },
    },
    {
      name: "Da Wira",
      who: "kurir dengan motor tua",
      asks: "Saya yang mengantar giginya ke rumah mereka sore ini.",
      wants: "mengantar giginya ke rumah mereka",
      need: "full",
      acts: {
        full: act("work", "Da Wira mengantar 21 gigi palsu ke rumah yang tepat."),
        merged: act("stuck", "Di tabel itu tidak ada alamat. Gigi palsunya masih bergoyang-goyang di motor."),
        nothing: act("stuck", "Da Wira tidak tahu harus ke mana. Gigi palsunya masih bergoyang-goyang di motor."),
      },
    },
  ],
  [
    {
      name: "Bu Ros",
      who: "tetangga kantor",
      asks: "Siapa saja yang giginya palsu? Saya mau membuat kejutan untuk mereka.",
      wants: "membuat kejutan",
      need: "nothing",
      acts: {
        full: act("bowl", "Bu Ros mengantar 21 mangkuk bubur, sambil memanggil nama mereka dari jalan."),
        merged: act("calm", "Di tabel itu tidak ada nama. Bu Ros membuat kejutan untuk suaminya saja."),
        nothing: act("calm", "Bu Ros membuat kejutan untuk suaminya saja."),
      },
    },
    {
      name: "Pak Jo",
      who: "penyiar radio",
      asks: "Berapa penerimanya di tiap kecamatan? Saya siaran lima menit lagi.",
      wants: "membacakan jumlahnya di radio",
      need: "merged",
      acts: {
        full: act("names", "Pak Jo membacakan daftarnya. Nama mereka terdengar sampai ke sawah."),
        merged: act("figures", "Pak Jo membacakan angkanya, lalu memutar lagu."),
        nothing: act("guess", "Pak Jo mengarang angkanya. Pendengarnya protes sampai malam."),
      },
    },
    {
      name: "Mas Budi",
      who: "pedagang bubur",
      asks: "Minta alamat mereka. Bubur saya pasti laku.",
      wants: "menjual bubur",
      need: "nothing",
      acts: {
        full: act("bowl", "Gerobak bubur berhenti di depan 21 rumah, sambil membunyikan lonceng."),
        merged: act("calm", "Di tabel itu tidak ada alamat. Mas Budi berjualan di pasar seperti biasa."),
        nothing: act("calm", "Mas Budi berjualan di pasar seperti biasa."),
      },
    },
    {
      name: "Rafli",
      who: "anak magang",
      asks: "Tugas saya memperbaiki nama yang salah ketik di daftar itu.",
      wants: "memperbaiki nama yang salah ketik",
      need: "full",
      acts: {
        full: act("work", "Rafli memperbaiki empat nama sebelum makan siang."),
        merged: act("stuck", "Di tabel itu tidak ada nama. Di ruang tunggu, empat orang tidak merasa dipanggil."),
        nothing: act("stuck", "Empat nama tetap salah ketik. Di ruang tunggu, empat orang tidak merasa dipanggil."),
      },
    },
  ],
  [
    {
      name: "Pak Syaf",
      who: "dulu kepala di kantor ini",
      asks: "Saya cuma mau lihat-lihat daftarnya, untuk kenangan.",
      wants: "melihat-lihat untuk kenangan",
      need: "nothing",
      acts: {
        full: act("eyes", "Di warung kopi, Pak Syaf bercerita siapa saja yang giginya baru."),
        merged: act("calm", "Pak Syaf membaca dua angka, lalu bercerita tentang zaman dulu."),
        nothing: act("calm", "Pak Syaf melihat-lihat foto di dinding, lalu pulang."),
      },
    },
    {
      name: "Bu Hilda",
      who: "datang dengan baju olahraga",
      asks: "Besok saya yang memasang giginya. Siapa saja pasien saya?",
      wants: "memasang giginya besok",
      need: "full",
      acts: {
        full: act("work", "Bu Hilda memasang tiap gigi di mulut yang tepat."),
        merged: act("stuck", "Bu Hilda tahu jumlahnya, bukan orangnya. Semua gigi tetap di kotaknya."),
        nothing: act("stuck", "Bu Hilda tidak tahu siapa pasiennya. Semua gigi tetap di kotaknya."),
      },
    },
    {
      name: "Pak Tam",
      who: "dari kantor sebelah",
      asks: "Kami menyiapkan kursi tunggu. Berapa orang di tiap tempat?",
      wants: "menyiapkan kursi tunggu",
      need: "merged",
      acts: {
        full: act("names", "Pak Tam menempel nama di tiap kursi. Semua yang lewat membacanya."),
        merged: act("figures", "Kursinya pas: 9 di satu tempat, 12 di tempat lain."),
        nothing: act("guess", "Pak Tam menebak. Ia meminjam 200 kursi, dan pasar kehabisan kursi."),
      },
    },
    {
      name: "Bu Neli",
      who: "calon mertua",
      asks: "Calon menantu saya ada di daftar? Jawab saja ya atau tidak.",
      wants: "tahu tentang calon menantunya",
      need: "nothing",
      acts: {
        full: act("eyes", "Waktu lamaran, seluruh keluarga menatap mulut calon menantunya."),
        merged: act("calm", "Bu Neli membaca tabelnya, dan tetap tidak tahu apa-apa tentang calon menantunya."),
        nothing: act("calm", "Bu Neli pulang tanpa tahu apa-apa tentang calon menantunya."),
      },
      note: YES_OR_NO,
    },
  ],
];

export function counterCaseOf(round: number): readonly Visitor[] {
  return COUNTER_CASES[round % COUNTER_CASES.length];
}

/** What each of the four gets. */
export type Handing = readonly (Handout | null)[];
export const NOTHING_DECIDED: Handing = [null, null, null, null];

export interface VisitorResult {
  readonly name: string;
  readonly right: boolean;
  readonly act: Act;
  readonly note?: string;
  readonly yours: string;
  readonly fits: string;
}

export function counterResults(visitors: readonly Visitor[], handing: Handing): readonly VisitorResult[] {
  return visitors.map(({ name, need, acts, note }, i) => {
    const yours = handing[i] ?? "nothing";
    return {
      name,
      right: FITS[need].includes(yours),
      act: acts[yours],
      note,
      yours: HANDOUT_NAMES[yours],
      fits: FITS[need].map((one) => HANDOUT_NAMES[one]).join(", atau "),
    };
  });
}

export function counterMissed(results: readonly VisitorResult[]): string | null {
  const missed = results.filter(({ right }) => !right).length;
  return missed === 0 ? null : `${COUNT_WORDS[missed]} keputusanmu berakhir kacau.`;
}

/** For somebody who got what does not fit. */
export function counterHint({ name, need, wants }: Visitor, yours: Handout): IlaHint {
  const gave = {
    full: `Kamu memberi ${name} daftar lengkap`,
    merged: `Kamu memberi ${name} tabel gabungan`,
    nothing: `Kamu tidak memberi ${name} apa-apa`,
  }[yours];
  if (need === "merged") {
    return {
      explain: `${name} mau ${wants} dan hanya menanyakan jumlah orangnya. Tabel gabungan sudah menjawabnya, tanpa satu nama pun. ${gave}, ${yours === "full" ? "jadi 21 nama ikut terbawa" : "padahal tabel itu sudah terbit di koran"}.`,
      ask: "Di antara empat orang berikutnya, siapa yang cukup tahu jumlahnya saja?",
    };
  }
  return {
    explain:
      need === "full"
        ? `${name} bertugas ${wants}. Untuk itu ia harus tahu tiap orangnya. ${gave}, ${yours === "merged" ? "dan di situ hanya ada jumlah" : "dan tanpa daftar itu ia tidak bisa menyelesaikannya"}.`
        : `${gave}, padahal ia mau ${wants}. Itu urusannya sendiri. Tanpa daftar itu pun gigi palsu para penerima tetap terurus.`,
    ask: "Di antara empat orang berikutnya, siapa yang pekerjaannya berhenti tanpa nama-nama itu?",
  };
}
