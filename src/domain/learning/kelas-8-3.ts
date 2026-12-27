import type { IlaHint } from "./hint";

/**
 * Pemutakhiran. The learner publishes a table whose counting rule has changed, decides who else has to
 * agree with three repairs, and settles four proposals, each with or without a note. Basis:
 * `docs/kurikulum/modul-02-kualitas-data.md` 4.2 (a revision comes with its time and its reason) and
 * 4.5.1 (users are told when a definition changes), `modul-01` 6.1 and 6.4 (together with the walidata,
 * codes are agreed on together). Card: `docs/content/v3/30-pemutakhiran.md`.
 */

export const LESSON_83_TOTAL_STEPS = 3;

/** What happened, for the result card. */
export interface Outcome {
  readonly label: string;
  readonly why: string;
}

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/* ---------- Screen 1: a table that is ready to be published ---------- */

export type TableArt = "phone" | "bicycle" | "exercise" | "shelter";

/** `change` tells what changed and why; the others are no use to a reader who sees the figures jump. */
export type NoteKind = "change" | "reversed" | "checked" | "source" | "vague";

export interface NoteSentence {
  readonly kind: NoteKind;
  readonly text: string;
}

export interface TableCase {
  readonly art: TableArt;
  readonly title: string;
  readonly unit: string;
  /** How many there are of them altogether. */
  readonly total: number;
  readonly years: readonly number[];
  readonly values: readonly number[];
  /** The place of the first year that was counted by the new rule. */
  readonly changed: number;
  readonly colleague: string;
  /** What the new rule is about, in the words of the colleague. */
  readonly subject: string;
  readonly sentences: readonly NoteSentence[];
  /** What the office does when it takes the jump for real. */
  readonly fooled: string;
  /** Those who are not in the last figure: the same people before and after. */
  readonly left: (count: number) => string;
  readonly done: Outcome;
}

const YEARS = [2023, 2024, 2025, 2026];

const TABLE_CASES: readonly TableCase[] = [
  {
    art: "phone",
    title: "Rumah yang bisa dihubungi",
    unit: "rumah",
    total: 100,
    years: YEARS,
    values: [5, 4, 3, 92],
    changed: 3,
    colleague: "Mulai 2026 HP ikut dihitung, karena telepon rumah sudah jarang. Tabelnya tinggal terbit.",
    subject: "HP",
    sentences: [
      { kind: "source", text: "Angkanya didapat dengan mendatangi 100 rumah satu per satu, dari Januari sampai Maret, waktu penghuninya ada." },
      { kind: "vague", text: "Aturannya disesuaikan dengan keadaan sekarang." },
      { kind: "change", text: "Mulai tahun ini HP ikut dihitung, karena telepon rumah sudah jarang. Sebelumnya hanya telepon rumah." },
      { kind: "checked", text: "Data sudah diperbaiki dan diperiksa dua kali." },
      { kind: "reversed", text: "Mulai tahun ini telepon rumah tidak dihitung lagi, karena sudah jarang. Sebelumnya HP dan telepon rumah." },
    ],
    fooled: "Kuenya dipotong, dan uang menara sinyal dipakai untuk pesta.",
    left: (count) => `Penghuni ${count} rumah masih memanjat pohon kelapa untuk menelepon.`,
    done: {
      label: "Tidak ada kue. Menara sinyalnya jadi dibangun.",
      why: "Pembaca tahu HP baru ikut dihitung. 8 rumah yang belum bisa dihubungi tidak terlupakan.",
    },
  },
  {
    art: "bicycle",
    title: "Anak yang bisa bersepeda",
    unit: "anak",
    total: 100,
    years: YEARS,
    values: [60, 64, 21, 22],
    changed: 2,
    colleague: "Mulai 2025 yang memakai roda bantu tidak dihitung lagi, karena mereka masih belajar. Tabelnya tinggal terbit.",
    subject: "roda bantu",
    sentences: [
      { kind: "change", text: "Mulai tahun ini roda bantu tidak dihitung lagi, karena anaknya masih belajar. Sebelumnya ikut dihitung." },
      { kind: "checked", text: "Data sudah diperbaiki, dibaca ulang oleh dua orang, lalu dicocokkan sekali lagi dengan semua catatan aslinya." },
      { kind: "reversed", text: "Mulai tahun ini roda bantu ikut dihitung, karena anaknya sudah belajar. Sebelumnya tidak dihitung." },
      { kind: "vague", text: "Cara menghitungnya dibuat lebih tepat." },
      { kind: "source", text: "Angkanya didapat di lapangan, dari 100 anak yang datang dengan sepedanya." },
    ],
    fooled: "Kantormu berkabung, dan kursus sepedanya ditutup.",
    left: (count) => `Sekarang ${count} anak yang masih belajar berputar-putar tanpa pelatih.`,
    done: {
      label: "Tidak ada yang berkabung. Kursus sepedanya jalan terus.",
      why: "Pembaca tahu roda bantu tidak dihitung lagi. Anak-anaknya tidak lupa cara bersepeda.",
    },
  },
  {
    art: "exercise",
    title: "Pegawai yang rutin berolahraga",
    unit: "orang",
    total: 100,
    years: YEARS,
    values: [12, 81, 82, 83],
    changed: 1,
    colleague: "Mulai 2024 jalan kaki ke kantor ikut dihitung, karena itu juga olahraga. Tabelnya tinggal terbit.",
    subject: "jalan kaki",
    sentences: [
      { kind: "vague", text: "Aturan lama diganti dengan aturan yang lebih baik, supaya hasilnya cocok dengan keadaan di lapangan sekarang." },
      { kind: "reversed", text: "Mulai tahun ini jalan kaki tidak dihitung lagi, karena bukan olahraga. Sebelumnya ikut dihitung." },
      { kind: "source", text: "Angkanya didapat dengan menanyai 100 pegawai di pintu masuk." },
      { kind: "checked", text: "Data sudah diperbaiki dan tidak ada yang terlewat." },
      { kind: "change", text: "Mulai tahun ini jalan kaki ikut dihitung, karena itu juga olahraga. Sebelumnya hanya anggota klub." },
    ],
    fooled: "Pialanya sudah dipesan, dan senam pagi dihapus.",
    left: (count) => `Masih ada ${count} orang yang ngos-ngosan naik satu tangga.`,
    done: {
      label: "Tidak ada piala. Senam paginya jalan terus.",
      why: "Pembaca tahu jalan kaki baru ikut dihitung. 17 orang yang masih ngos-ngosan diajak senam.",
    },
  },
  {
    art: "shelter",
    title: "Halte yang punya atap",
    unit: "halte",
    total: 40,
    years: YEARS,
    values: [30, 31, 8, 9],
    changed: 2,
    colleague: "Mulai 2025 pohon rindang tidak dihitung sebagai atap lagi, karena pohon bocor. Tabelnya tinggal terbit.",
    subject: "pohon",
    sentences: [
      { kind: "checked", text: "Data sudah diperbaiki, dan semua angkanya sudah dijumlahkan dua kali oleh dua orang dari ruangan yang berbeda." },
      { kind: "change", text: "Mulai tahun ini pohon tidak dihitung sebagai atap, karena bocor. Sebelumnya pohon ikut dihitung." },
      { kind: "vague", text: "Aturannya diperbarui supaya lebih jelas." },
      { kind: "source", text: "Angkanya didapat dengan mendatangi 40 halte naik sepeda motor." },
      { kind: "reversed", text: "Mulai tahun ini pohon dihitung sebagai atap, karena rindang. Sebelumnya pohon tidak dihitung." },
    ],
    fooled: "Tim pencari berangkat mencari atap yang hilang.",
    left: (count) => `Di ${count} halte orang masih menunggu bus sambil kehujanan.`,
    done: {
      label: "Tidak ada yang mencari atap. Atap barunya dipasang.",
      why: "Pembaca tahu pohon tidak dihitung lagi. Di 31 halte orang tidak perlu menunggu dengan kepala basah.",
    },
  },
];

export function tableCaseOf(round: number): TableCase {
  return TABLE_CASES[round % TABLE_CASES.length];
}

/** Which sentence hangs at which year. */
export interface StuckNote {
  readonly sentence: number;
  readonly year: number;
}

/** How far the figure went in the year of the new rule; negative when it fell. */
export function jumpOf({ values, changed }: TableCase): number {
  return values[changed] - values[changed - 1];
}

/** What is written on the banner of the office. */
export function bannerOf(current: TableCase): string {
  const jump = jumpOf(current);
  return `${jump > 0 ? "Naik" : "Turun"} ${Math.abs(jump)}!`;
}

function misread({ years, values, changed, sentences }: TableCase, note: StuckNote | null, rises: boolean): string {
  if (note === null) return `Yang membaca cuma melihat ${values[changed - 1]}, lalu ${values[changed]}.`;
  const { kind } = sentences[note.sentence];
  if (kind === "checked") return "Menurut catatanmu datanya sudah diperbaiki, jadi semua makin yakin.";
  if (kind === "source") return "Catatanmu bercerita dari mana angkanya didapat, jadi semua makin percaya.";
  if (note.year !== changed) {
    return `Menurut catatanmu aturannya berganti tahun ${years[note.year]}. ${rises ? "Kenaikan" : "Penurunan"} tahun ${years[changed]} dikira sungguhan.`;
  }
  if (kind === "vague") return "Menurut catatanmu aturannya berganti. Tidak ada yang tahu apanya.";
  return rises
    ? "Menurut catatanmu yang dihitung malah berkurang, jadi naiknya terlihat makin hebat."
    : "Menurut catatanmu yang dihitung malah bertambah, jadi turunnya terlihat makin parah.";
}

/** Null when the reader learns at the right year what changed and why. */
export function tableOutcome(current: TableCase, note: StuckNote | null): Outcome | null {
  const { sentences, changed, values, total, fooled, left } = current;
  if (note !== null && note.year === changed && sentences[note.sentence].kind === "change") return null;
  return {
    label: `“${bannerOf(current)}” ${fooled}`,
    why: `${misread(current, note, jumpOf(current) > 0)} ${left(total - values[values.length - 1])}`,
  };
}

/**
 * What the colleague said, beside what the reader of the table gets. Without a note it stops before the answer,
 * because that is the same for every table. Null when the reader learns what changed.
 */
export function tableHint(current: TableCase, note: StuckNote | null): IlaHint | null {
  if (tableOutcome(current, note) === null) return null;
  const { years, values, changed, colleague, subject, sentences } = current;
  const said = `“${colleague.split(",")[0]}”`;
  const [before, after] = [values[changed - 1], values[changed]];
  if (note === null) {
    return {
      explain: `Rekanmu berkata: ${said}. Itu hanya terdengar di mejamu. Di tabel yang terbit, pembaca melihat ${before} di ${years[changed - 1]}, lalu ${after} di ${years[changed]}.`,
      ask: "Di tabel berikutnya, dari mana pembaca tahu apa yang hanya kamu dengar dari rekanmu?",
    };
  }
  const { kind, text } = sentences[note.sentence];
  let explain = `Rekanmu berkata: ${said}. Kalimat yang kamu tempel berbunyi sebaliknya: “${text.split(",")[0]}”. Angka ${after} jadi tidak bisa dijelaskan dengan catatanmu.`;
  if (kind === "checked" || kind === "source" || (kind === "vague" && note.year === changed)) {
    explain = `Rekanmu berkata: ${said}. Kalimat yang kamu tempel di ${years[note.year]} tidak menyebut ${subject}. Jadi pembaca melihat ${before}, lalu ${after}, tanpa tahu apa yang berubah.`;
  } else if (note.year !== changed) {
    explain = `Kamu menempel catatannya di ${years[note.year]}, sedangkan rekanmu berkata: ${said}. Angkanya juga melompat di ${years[changed]}, dari ${before} ke ${after}. Pembaca mencocokkan catatan dengan angka di sebelahnya.`;
  }
  return { explain, ask: "Di tabel berikutnya, tahukah pembaca apa yang berubah, mulai kapan, dan kenapa?" };
}

/* ---------- Screens 2 and 3: what to do with a finding or a proposal ---------- */

export type Action = "change" | "talk" | "leave";
export const ACTIONS: readonly Action[] = ["change", "talk", "leave"];
export const ACTION_NAMES: Readonly<Record<Action, string>> = {
  change: "Ubah dan kirim ulang",
  talk: "Bicarakan lewat Diskominfo",
  leave: "Biarkan",
};

/** What is drawn at the top of the stage after sending. */
export type Scene =
  | "meeting" | "truck" | "clash" | "clerks" | "reader" | "searcher"
  | "pingpong" | "slide" | "carpet" | "cake" | "vitamin" | "letter"
  | "laundry" | "pans" | "takraw" | "stump" | "salon"
  | "sketch" | "waiting" | "cat" | "pots";

export type Cargo = "pingpong" | "slide" | "carpet" | "cake" | "vitamin" | "letter";

export interface Mishap extends Outcome {
  readonly scene: Scene;
  /** What lies on the truck. */
  readonly cargo?: Cargo;
  /** What two people read in two places. */
  readonly figures?: readonly [string, string];
}

export type TopicArt =
  | "shop" | "code" | "house" | "waterfall" | "pan" | "ball" | "tree" | "bowl" | "durian" | "fan"
  | "pond" | "photo" | "bridge" | "vitamin" | "drum" | "scooter" | "playground" | "park";

interface Topic {
  readonly art: TopicArt;
  readonly name: string;
  readonly text: string;
}

/** Twelve people for something that nobody else had to decide. */
const meeting = (about: string): Mishap => ({
  scene: "meeting",
  label: "Dua belas orang rapat sampai sore, lengkap dengan nasi kotak.",
  why: `Yang dibicarakan cuma ${about}.`,
});

/** Whether something is wrong with the topic, and who uses it: the same for a finding and for a proposal. */
function choiceHint(topic: Topic & { readonly right: Action; readonly reason?: string }, yours: Action, next: string): IlaHint {
  const { name, text, right, reason } = topic;
  let because = yours === "talk"
    ? "Datanya buatan kantormu, dan kantor lain tidak ikut berubah kalau isinya diperbaiki. Jadi tidak ada yang harus setuju dulu."
    : "Isinya sudah tidak cocok dengan keadaan sebenarnya. Datanya buatan kantormu, jadi tidak ada kantor lain yang akan memperbaikinya.";
  if (right === "talk") {
    const list = `Di keterangannya ada ${text.match(/daftar kode semua OPD|(standar|kelompok usaha dari) BPS/)?.[0]}`;
    because = yours === "change"
      ? `${list}, dan itu dipakai kantor lain juga. Kalau hanya tabelmu yang berubah, isinya jadi berbeda dengan punya mereka.`
      : `${list}, jadi kamu tidak bisa memperbaikinya sendiri. Kalau tidak ada yang membicarakannya, kantor lain juga tidak tahu.`;
  } else if (right === "leave") {
    because = reason
      ? `Alasannya hanya “${reason}”, dan tidak ada yang keliru di tabelmu. Pembaca sudah mengenal isinya.`
      : `Padahal ${lowerFirst(text.split(". ")[1])} Reviu boleh selesai tanpa mengubah apa pun.`;
  }
  return {
    explain: `Soal ${lowerFirst(name)}, kamu memilih “${ACTION_NAMES[yours]}”. ${because}`,
    ask: `Di ${next} berikutnya, adakah yang keliru, dan siapa saja yang memakainya?`,
  };
}

/* ---------- Screen 2: three repairs ---------- */

export interface Repair extends Topic {
  readonly right: Action;
  /** What becomes of the two other ways. */
  readonly mishaps: Readonly<Partial<Record<Action, Mishap>>>;
}

/** Only this office uses it. */
const own = (topic: Topic, about: string, leave: Mishap): Repair => ({
  ...topic,
  right: "change",
  mishaps: { talk: meeting(about), leave },
});

/** Others use it as well. */
const shared = (topic: Topic, change: Mishap, leave: Mishap): Repair => ({ ...topic, right: "talk", mishaps: { change, leave } });

/** The review found that it is still right. */
const fine = (topic: Topic, figure: string, about: string, resent: string): Repair => ({
  ...topic,
  right: "leave",
  mishaps: {
    change: { scene: "reader", figures: [figure, figure], label: "Pembaca mencari bedanya sampai malam.", why: resent },
    talk: meeting(about),
  },
});

export interface RepairCase {
  /** What arrives where it should when all three are settled well. */
  readonly delivery: "pingpong" | "slide" | "takraw" | "carpet";
  readonly repairs: readonly Repair[];
  readonly done: Outcome;
  /** The official name of what was shared. */
  readonly term: { readonly lead: string; readonly name: string };
}

const CODE_TERM = { lead: "Daftar kode yang dipakai bersama semua instansi, itu namanya", name: "Kode Referensi" };
const STANDARD_TERM = { lead: "Arti dan kelompok yang dipakai bersama semua instansi, itu bagian dari", name: "Standar Data" };

const REPAIR_CASES: readonly RepairCase[] = [
  {
    delivery: "pingpong",
    repairs: [
      own(
        { art: "shop", name: "Wifi di warung Bu Ros", text: "Warungnya pindah ke seberang pasar. Di daftar wifi buatan kantormu alamatnya masih yang lama." },
        "satu warung yang pindah",
        { scene: "laundry", label: "Anak-anak masih mengerjakan PR di tempat cuci motor.", why: "Di daftarmu wifinya masih di sana. Bukunya basah lagi." }
      ),
      shared(
        { art: "code", name: "Nomor untuk nagari baru", text: "Nagari Talang Baru belum ada di daftar kode semua OPD. Di lembarmu nomor 14 masih kosong." },
        { scene: "pingpong", label: "Meja pingpongnya sampai di nagari sebelah, dan dimainkan kakek-kakek.", why: "Kamu memberi nomor 14. Di kantor lain nomor 14 sudah milik nagari sebelah." },
        { scene: "truck", cargo: "pingpong", label: "Meja pingpongnya berputar-putar di atas truk.", why: "Nagari barunya tidak punya nomor, jadi sopirnya tidak tahu harus ke mana." }
      ),
      shared(
        { art: "house", name: "Arti “rumah tangga”", text: "Kamu memakai arti dari standar BPS. Untuk rumah panjang dengan 14 penghuni dan tiga kompor, rasanya kurang pas." },
        { scene: "clash", figures: ["1", "3"], label: "Satu rumah panjang, dua jawaban.", why: "Di tabelmu isinya satu rumah tangga, di tabel kantor lain tiga. Sekarang keduanya tidak bisa dibandingkan." },
        { scene: "clerks", figures: ["1", "3"], label: "Petugasmu berdebat di depan tiga kompor.", why: "Yang satu menulis satu rumah tangga, yang lain tiga. BPS tidak pernah mendengar soal ini." }
      ),
    ],
    done: {
      label: "Meja pingpongnya sampai di Talang Baru.",
      why: "Warungnya kamu perbaiki sendiri. Nomor dan artinya disepakati dulu, karena kantor lain memakainya juga.",
    },
    term: CODE_TERM,
  },
  {
    delivery: "slide",
    repairs: [
      shared(
        { art: "code", name: "Nomor untuk TK baru", text: "Gedungnya belum ada di daftar kode semua OPD. Di lembarmu nomor 27 masih kosong." },
        { scene: "slide", label: "Perosotannya sampai di kantor keuangan, dan pegawainya antre meluncur.", why: "Kamu memberi nomor 27. Di kantor lain nomor 27 sudah milik kantor keuangan." },
        { scene: "truck", cargo: "slide", label: "Perosotannya berputar-putar di atas truk.", why: "TK barunya tidak punya nomor, jadi sopirnya tidak tahu harus ke mana." }
      ),
      fine(
        { art: "waterfall", name: "Jumlah air terjun", text: "Di tabel buatan kantormu ada 9. Minggu ini dihitung lagi, dan tetap 9." },
        "9",
        "sembilan air terjun yang tetap sembilan",
        "Kamu mengirim ulang tabel air terjun. Isinya 9, sama seperti kemarin."
      ),
      own(
        { art: "pan", name: "Jadwal kelas memasak", text: "Kelasnya pindah ke hari Rabu. Di jadwal buatan kantormu masih hari Senin." },
        "satu kelas memasak yang pindah hari",
        { scene: "pans", label: "Hari Senin orang datang membawa wajan. Pintunya terkunci.", why: "Jadwalmu masih menulis hari Senin." }
      ),
    ],
    done: {
      label: "Perosotannya sampai di TK baru.",
      why: "Nomornya disepakati dulu, karena kantor lain memakainya juga. Jadwalnya kamu perbaiki sendiri, dan air terjunnya memang masih 9.",
    },
    term: CODE_TERM,
  },
  {
    delivery: "takraw",
    repairs: [
      own(
        { art: "ball", name: "Lapangan takraw di peta", text: "Di peta buatan kantormu lapangannya tergambar di tengah danau. Seharusnya di tepinya." },
        "satu lapangan yang tergambar di danau",
        { scene: "takraw", label: "Tim takraw datang memakai pelampung.", why: "Di petamu lapangannya masih di tengah danau." }
      ),
      shared(
        { art: "bowl", name: "Jenis usaha penjahit bakso", text: "Ada penjahit yang juga menjual bakso. Di kelompok usaha dari BPS tidak ada tempat yang terasa pas." },
        { scene: "clash", figures: ["1", "0"], label: "Kamu membuat jenis usaha baru: jahit bakso.", why: "Kantor lain tidak mengenalnya. Di tabel gabungan usahanya hilang." },
        { scene: "clerks", figures: ["Jahit", "Bakso"], label: "Petugasmu berdebat di depan semangkuk bakso.", why: "Yang satu menulis jahit, yang lain menulis bakso. BPS tidak pernah mendengar soal ini." }
      ),
      own(
        { art: "tree", name: "Pohon tertinggi", text: "Pohon nomor satu di daftar buatan kantormu tumbang bulan lalu." },
        "satu pohon yang sudah tumbang",
        { scene: "stump", label: "Rombongan fotografer memotret tunggul.", why: "Di daftarmu pohonnya masih yang tertinggi." }
      ),
    ],
    done: {
      label: "Tim takraw bertanding tanpa pelampung.",
      why: "Peta dan daftar pohon kamu perbaiki sendiri. Kelompok usahanya dibicarakan dulu, karena kantor lain memakainya juga.",
    },
    term: STANDARD_TERM,
  },
  {
    delivery: "carpet",
    repairs: [
      fine(
        { art: "durian", name: "Tinggi tugu durian", text: "Di tabel buatan kantormu 6 meter. Kemarin diukur lagi, dan tetap 6 meter." },
        "6",
        "tugu durian yang tingginya tetap 6 meter",
        "Kamu mengirim ulang tabel tugu. Isinya 6 meter, sama seperti kemarin."
      ),
      own(
        { art: "fan", name: "Bengkel kipas angin", text: "Di daftar buatan kantormu masih ada. Tempatnya sekarang jadi salon." },
        "satu bengkel yang jadi salon",
        { scene: "salon", label: "Orang datang membawa kipas angin, dan pulang dengan rambut keriting.", why: "Di daftarmu tempatnya masih bengkel." }
      ),
      shared(
        { art: "code", name: "Nama Nagari Talang Jaya", text: "Di daftar kode semua OPD namanya tertulis dengan dua cara: Talang Jaya dan Talangjaya." },
        { scene: "carpet", label: "Karpet untuk Talang Jaya dipotong dua.", why: "Kamu mengganti namanya di kantormu saja. Kantor lain mengira ada dua nagari." },
        { scene: "truck", cargo: "carpet", label: "Karpetnya berputar-putar di atas truk.", why: "Sopirnya mencari dua nagari, padahal cuma ada satu." }
      ),
    ],
    done: {
      label: "Karpetnya sampai utuh di Talang Jaya.",
      why: "Namanya disepakati dulu, karena kantor lain memakainya juga. Bengkelnya kamu perbaiki sendiri, dan tugunya memang masih 6 meter.",
    },
    term: CODE_TERM,
  },
];

export function repairCaseOf(round: number): RepairCase {
  return REPAIR_CASES[round % REPAIR_CASES.length];
}

/** One thing that went wrong, the first on the list; null when all three were settled well. */
export function repairOutcome({ repairs }: RepairCase, actions: readonly Action[]): (Mishap & { readonly at: number }) | null {
  for (const [at, { mishaps }] of repairs.entries()) {
    const mishap = mishaps[actions[at]];
    if (mishap) return { ...mishap, at };
  }
  return null;
}

/** The finding that the result card talks about; null when all three were settled well. */
export function repairHint(current: RepairCase, actions: readonly Action[]): IlaHint | null {
  const outcome = repairOutcome(current, actions);
  return outcome && choiceHint(current.repairs[outcome.at], actions[outcome.at], "temuan");
}

/* ---------- Screen 3: four proposals, each with a sheet for a note ---------- */

export interface Proposal extends Topic {
  readonly right: Action;
  /** What the note says: what changes, and why. */
  readonly what: string;
  readonly reason: string;
  readonly mishaps: Readonly<Partial<Record<Action, Mishap>>>;
  /** What the reader sees when a figure or a rule changed and nobody wrote it down. Only for those. */
  readonly silent?: Mishap;
  readonly done: string;
}

/** A figure or a rule of this office that the review has found to be wrong or too old. */
function repaired(
  topic: Topic,
  { before, after, reason, about, leave, silent, done }: {
    readonly before: string;
    readonly after: string;
    readonly reason: string;
    readonly about: string;
    readonly leave: Mishap;
    readonly silent: string;
    readonly done: string;
  }
): Proposal {
  return {
    ...topic,
    right: "change",
    what: `${before} jadi ${after}`,
    reason,
    mishaps: { talk: meeting(about), leave },
    silent: { scene: "reader", figures: [before, after], label: `“Di sini ${before}, di portal ${after}. Yang mana?”`, why: silent },
    done,
  };
}

const together = (
  topic: Topic,
  note: Pick<Proposal, "what" | "reason">,
  cargo: "cake" | "vitamin" | "letter",
  change: Outcome,
  leave: Outcome,
  done: string
): Proposal => ({
  ...topic,
  ...note,
  right: "talk",
  mishaps: { change: { scene: cargo, ...change }, leave: { scene: "truck", cargo, ...leave } },
  done,
});

/** Nobody found anything wrong with it. */
const whim = (topic: Topic, note: Pick<Proposal, "what" | "reason">, about: string, change: Mishap, done: string): Proposal => ({
  ...topic,
  ...note,
  right: "leave",
  mishaps: { change, talk: meeting(about) },
  done,
});

const PROPOSAL_CASES: readonly (readonly Proposal[])[] = [
  [
    repaired(
      { art: "pond", name: "Kolam pancing tahun lalu", text: "Di tabelmu ada 14. Dua kolam terhitung dua kali, jadi seharusnya 12." },
      {
        before: "14", after: "12", reason: "dua kolam terhitung dua kali", about: "dua kolam yang terhitung dua kali",
        leave: { scene: "searcher", label: "Rombongan pemancing mencari dua kolam sampai magrib.", why: "Di tabelmu masih ada 14 kolam. Dua di antaranya tidak pernah ada." },
        silent: "Warga membawa buku tahun lalu, dan tidak ada yang bisa menjelaskan ke mana dua kolamnya.",
        done: "Pembaca tahu ke mana dua kolam yang lain.",
      }
    ),
    repaired(
      { art: "photo", name: "Tempat cetak foto", text: "Tabelmu hanya menghitung yang punya kamar gelap: 0. Usulnya, 11 kios yang mencetak foto dari HP ikut dihitung." },
      {
        before: "0", after: "11", reason: "foto dari HP sekarang ikut dihitung", about: "kios yang mencetak foto dari HP",
        leave: { scene: "sketch", label: "Pasangan pengantin menggambar fotonya sendiri.", why: "Menurut tabelmu tidak ada satu pun tempat cetak foto." },
        silent: "Warga mengira sebelas kios buka dalam semalam.",
        done: "Pembaca tahu kenapa dulu tertulis 0.",
      }
    ),
    together(
      { art: "code", name: "Nama nagari", text: "Warga Nagari Talang Baru sepakat memakai nama Talang Jaya. Di daftar kode semua OPD masih nama lama." },
      { what: "Talang Baru jadi Talang Jaya", reason: "warganya sudah sepakat" },
      "cake",
      { label: "Kue ulang tahun nagarinya datang dua.", why: "Di kantormu namanya Talang Jaya, di kantor lain masih Talang Baru. Orang mengira ada dua nagari." },
      { label: "Kue untuk Talang Jaya berputar-putar di atas truk.", why: "Di daftar kode nama itu tidak ada, jadi sopirnya tidak tahu harus ke mana." },
      "Semua OPD memakai nama barunya mulai hari yang sama."
    ),
    whim(
      { art: "shop", name: "Kata “warung”", text: "Rekan baru ingin menggantinya dengan “outlet kuliner” di tabelmu, supaya segar." },
      { what: "“warung” jadi “outlet kuliner”", reason: "supaya segar" },
      "kata “outlet kuliner”",
      { scene: "searcher", label: "Bu Ros mencari warungnya di tabel, dan tidak ketemu.", why: "Yang ia cari kata “warung”. Tidak ada yang keliru dengan kata itu." },
      "Bu Ros langsung menemukan warungnya."
    ),
  ],
  [
    whim(
      { art: "bridge", name: "Kata “jembatan”", text: "Seorang rekan ingin menggantinya dengan “konektor antarwilayah” di tabelmu, supaya keren." },
      { what: "“jembatan” jadi “konektor antarwilayah”", reason: "supaya keren" },
      "kata “konektor antarwilayah”",
      { scene: "searcher", label: "Tukang cat jembatan pulang lagi membawa catnya.", why: "Di tabelmu ia tidak menemukan satu pun jembatan. Tidak ada yang keliru dengan kata itu." },
      "Tukang cat langsung menemukan jembatannya."
    ),
    together(
      { art: "vitamin", name: "Nomor untuk Puskesmas baru", text: "Di daftar kode semua OPD belum ada. Usulnya diisi 08, karena di lembarmu nomor itu kosong." },
      { what: "nomor 08 untuk Puskesmas baru", reason: "Puskesmasnya belum punya nomor" },
      "vitamin",
      { label: "Vitamin untuk Puskesmas sampai di kandang rusa.", why: "Di kantormu nomor 08 itu Puskesmas. Di kantor lain nomor 08 sudah milik kandang rusa." },
      { label: "Vitamin untuk Puskesmas berputar-putar di atas truk.", why: "Puskesmas barunya tidak punya nomor, jadi sopirnya tidak tahu harus ke mana." },
      "Semua OPD memakai nomor yang sama, dan vitaminnya sampai."
    ),
    repaired(
      { art: "drum", name: "Grup rebana tahun lalu", text: "Di tabelmu ada 81. Angkanya terbalik waktu diketik, seharusnya 18." },
      {
        before: "81", after: "18", reason: "angkanya terbalik waktu diketik", about: "satu angka yang terbalik",
        leave: { scene: "waiting", label: "Panitia menunggu 63 grup rebana sampai tengah malam.", why: "Di tabelmu masih ada 81 grup. Yang datang 18." },
        silent: "Warga membawa buku tahun lalu, dan mengira 63 grup sudah bubar.",
        done: "Pembaca tahu tidak ada grup yang bubar.",
      }
    ),
    repaired(
      { art: "scooter", name: "Warung pesan antar", text: "Tabelmu hanya menghitung yang punya motor sendiri: 3. Usulnya, yang dijemput ojek ikut dihitung, jadi 40." },
      {
        before: "3", after: "40", reason: "yang dijemput ojek sekarang ikut dihitung", about: "warung yang pesanannya dijemput ojek",
        leave: { scene: "waiting", label: "Tamu kantormu makan malam dengan kerupuk.", why: "Menurut tabelmu cuma 3 warung yang bisa mengantar, dan ketiganya sudah tutup." },
        silent: "Warga mengira 37 warung membeli motor dalam semalam.",
        done: "Pembaca tahu kenapa dulu cuma 3.",
      }
    ),
  ],
  [
    together(
      { art: "code", name: "Dua nagari jadi satu", text: "Talang Baru dan Talang Jaya bergabung. Di daftar kode semua OPD nomornya masih dua." },
      { what: "dua nomor jadi satu", reason: "nagarinya sudah bergabung" },
      "letter",
      { label: "Undangan pestanya datang dua, untuk hari yang berbeda.", why: "Di kantormu nagarinya satu, di kantor lain masih dua." },
      { label: "Undangan pestanya berputar-putar di atas truk.", why: "Alamatnya nagari yang sudah tidak ada." },
      "Semua OPD memakai satu nomor mulai hari yang sama."
    ),
    repaired(
      { art: "playground", name: "Perosotan umum tahun lalu", text: "Di tabelmu ada 9. Satu lagi tertutup semak dan tidak terhitung, jadi seharusnya 10." },
      {
        before: "9", after: "10", reason: "satu perosotan tertutup semak", about: "satu perosotan di balik semak",
        leave: { scene: "cat", label: "Sembilan perosotan dicat. Yang kesepuluh jadi rumah kucing.", why: "Di tabelmu tetap ada 9, jadi tidak ada yang mencari yang di balik semak." },
        silent: "Warga membawa buku tahun lalu, dan mencari perosotan baru yang ternyata sudah berkarat.",
        done: "Pembaca tahu yang kesepuluh bukan perosotan baru.",
      }
    ),
    whim(
      { art: "park", name: "Jumlah taman", text: "Di tabelmu tertulis 7, dan memang 7. Seorang rekan ingin menulisnya 7,00 supaya tampak teliti." },
      { what: "7 jadi 7,00", reason: "supaya tampak teliti" },
      "dua angka nol di belakang koma",
      { scene: "pots", label: "Tukang bunga datang membawa 700 pot.", why: "Angka 7,00 dibacanya 700. Tidak ada yang keliru dengan angka 7." },
      "Tukang bunga datang membawa 7 pot."
    ),
    repaired(
      { art: "scooter", name: "Kendaraan umum", text: "Tabelmu hanya menghitung bus dan angkot: 12. Usulnya, 48 ojek ikut dihitung, jadi 60." },
      {
        before: "12", after: "60", reason: "ojek sekarang ikut dihitung", about: "ojek yang belum dihitung",
        leave: { scene: "waiting", label: "Orang menunggu bus sampai tertidur, dan 48 ojek lewat di depannya.", why: "Menurut tabelmu yang bisa ditumpangi cuma 12 bus dan angkot." },
        silent: "Warga mengira 48 bus baru sudah datang.",
        done: "Pembaca tahu yang bertambah itu ojek, bukan bus.",
      }
    ),
  ],
];

export function proposalCaseOf(round: number): readonly Proposal[] {
  return PROPOSAL_CASES[round % PROPOSAL_CASES.length];
}

/** What the learner decided for one proposal; `noted` when a note goes with it. */
export interface Decision {
  readonly action: Action | null;
  readonly noted: boolean;
}

export const NO_DECISION: Decision = { action: null, noted: false };

/** What stands on the sheet. It follows the decision, so that it never tells something that did not happen. */
export function noteText({ what, reason }: Proposal, action: Action): string {
  if (action === "change") return `Mulai hari ini: ${what}. Alasannya: ${reason}.`;
  return action === "talk" ? `Dibicarakan dulu: ${what}.` : `Tidak jadi diubah: ${what}.`;
}

export interface ProposalResult {
  readonly proposal: Proposal;
  readonly mishap: Mishap | null;
  readonly yours: string;
  readonly fits: string;
}

const inWords = (action: Action, noted: boolean) =>
  action === "change" ? `${ACTION_NAMES.change}, ${noted ? "dengan" : "tanpa"} catatan` : ACTION_NAMES[action];

/** A note is needed for a figure or a rule that changes; with everything else it does no harm. */
export function proposalResults(
  proposals: readonly Proposal[],
  decisions: readonly { readonly action: Action; readonly noted: boolean }[]
): readonly ProposalResult[] {
  return proposals.map((proposal, i) => {
    const { action, noted } = decisions[i];
    const unexplained = action === "change" && !noted ? proposal.silent : undefined;
    return {
      proposal,
      mishap: proposal.mishaps[action] ?? unexplained ?? null,
      yours: inWords(action, noted),
      fits: inWords(proposal.right, true),
    };
  });
}

/** The proposal that the result card talks about; null when all four were settled well. */
export function proposalHint(
  proposals: readonly Proposal[],
  decisions: readonly { readonly action: Action; readonly noted: boolean }[]
): IlaHint | null {
  const at = proposalResults(proposals, decisions).findIndex(({ mishap }) => mishap !== null);
  if (at < 0) return null;
  const { name, right, reason, silent } = proposals[at];
  const { action } = decisions[at];
  if (action !== right || !silent?.figures) return choiceHint(proposals[at], action, "usul");
  const [before, after] = silent.figures;
  return {
    explain: `Soal ${lowerFirst(name)}, kamu mengubah tabelnya dari ${before} jadi ${after} tanpa catatan. Alasannya: ${reason}. Itu hanya kamu yang tahu, sedangkan warga masih memegang angka yang lama.`,
    ask: "Di usul berikutnya, dari mana warga tahu kenapa angkanya berubah?",
  };
}
