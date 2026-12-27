import type { IlaHint } from "./hint";

/**
 * ROMANTIK. The learner compares three plans of their office with five plans of other offices, puts six jobs
 * in order and runs them week by week, and decides for six plans whether BPS has to hear of them. Basis:
 * `docs/kurikulum/modul-05-sistem-statistik-nasional.md` 3.1 (three duties, what a duplicate is, the way of a
 * form) and `modul-03-proses-bisnis-statistik.md` 3.2.1.1 (the number that has to stand on the questionnaire; every
 * survey needs a recommendation, Kompromin does not). BPS confirmed on 2026-12-25 that a survey for the own evaluation
 * needs one as well: `docs/research/bps-answers-2026-12.md`.
 * To join another office is our own reading: the modules only ask to avoid duplicates.
 * Card: `docs/content/v3/28-romantik.md`.
 */

export const LESSON_81_TOTAL_STEPS = 3;

/** What happened, for the result card. */
export interface Outcome {
  readonly label: string;
  readonly why: string;
}

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/* ---------- Screen 1: three plans of this office, five of other offices ---------- */

export interface Plan {
  readonly title: string;
  readonly who: string;
  readonly where: string;
  readonly when: string;
  readonly about: string;
}

export interface OtherPlan extends Plan {
  readonly office: string;
}

export type TopicArt =
  | "speaker" | "snacks" | "pedicab" | "books" | "sluice" | "lamp"
  | "goal" | "bus" | "sprayer" | "stall" | "truck" | "feed";
export type Guest = "hen" | "cat" | "goat" | "duck";
export type Chase = "hens" | "geese" | "hose";

/** A door at which two teams with the same question knock. */
export interface Door {
  readonly name: string;
  /** Who opens the door, for the drawing. */
  readonly woman: boolean;
  /** What the first team got, and the second one if another office comes here with another question. */
  readonly gifts: readonly [string, string?];
  readonly chase: Chase;
  readonly met: string;
  /** What the office did with an answer that nobody wanted to give any more. */
  readonly bored: string;
}

export interface OwnPlan extends Plan {
  /** The position of the same survey in the list of the other offices. */
  readonly twin: number | null;
  readonly door?: Door;
  /** What came of it when the answers of another survey were used, whichever that was. */
  readonly lost: Outcome & { readonly art: TopicArt; readonly guest: Guest };
}

export interface PlanCase {
  readonly own: readonly OwnPlan[];
  readonly others: readonly OtherPlan[];
  readonly done: string;
}

const PLAN_CASES: readonly PlanCase[] = [
  {
    own: [
      {
        title: "Survei jam senam lansia", who: "Lansia", where: "Sangir", when: "Maret 2027", about: "Jam senam",
        twin: 2,
        door: {
          name: "Mak Ijah",
          woman: true,
          gifts: ["pisang goreng", "teh manis"],
          chase: "hens",
          met: "disambut ayam",
          bored: "Senamnya dijadwalkan menurut jawaban itu, dan lapangannya kosong.",
        },
        lost: {
          art: "speaker", guest: "hen",
          label: "Senamnya dimulai, dan yang datang cuma ayam.",
          why: "Jam itu lansia di Sangir masih di kebun.",
        },
      },
      {
        title: "Survei jajanan sekolah", who: "Anak SD", where: "Sungai Pagu", when: "April 2027", about: "Jajanan yang disukai",
        twin: null,
        lost: {
          art: "snacks", guest: "cat",
          label: "Jajanan barunya digelar, dan yang antre cuma kucing.",
          why: "Anak SD di Sungai Pagu tidak ada yang mau ikan pindang.",
        },
      },
      {
        title: "Survei jalan kaki ke pasar", who: "Pembeli di pasar", where: "Pauh Duo", when: "Mei 2027", about: "Cara datang ke pasar",
        twin: null,
        lost: {
          art: "pedicab", guest: "goat",
          label: "Becak gratisnya menunggu, dan yang naik cuma kambing.",
          why: "Pembeli di pasar Pauh Duo datang dengan motor.",
        },
      },
    ],
    others: [
      { office: "Kantor Camat Pauh Duo", title: "Survei jam senam lansia", who: "Lansia", where: "Pauh Duo", when: "Maret 2027", about: "Jam senam" },
      { office: "Dinas Pangan", title: "Survei jajanan anak sekolah", who: "Anak SMP", where: "Sungai Pagu", when: "April 2027", about: "Jajanan yang disukai" },
      { office: "Dinas Kesehatan", title: "Pendataan olahraga warga senior", who: "Lansia", where: "Sangir", when: "Maret 2027", about: "Mau senam pukul berapa" },
      { office: "Dinas Perhubungan", title: "Survei jalan kaki ke pasar", who: "Pembeli di pasar", where: "Pauh Duo", when: "Mei 2028", about: "Cara datang ke pasar" },
      { office: "Rumah Sakit Daerah", title: "Survei gigi lansia", who: "Lansia", where: "Sangir", when: "Maret 2027", about: "Sakit gigi" },
    ],
    done: "Mak Ijah cukup ditanyai sekali, dan pisang gorengnya untuk semua.",
  },
  {
    own: [
      {
        title: "Survei buku bacaan anak", who: "Anak SD", where: "Sangir", when: "Juni 2027", about: "Buku yang disukai",
        twin: null,
        lost: {
          art: "books", guest: "cat",
          label: "Perpustakaannya dibuka, dan yang masuk cuma kucing.",
          why: "Raknya penuh buku resep. Anak SD di Sangir pulang lagi.",
        },
      },
      {
        title: "Survei pengairan sawah", who: "Petani padi", where: "Sungai Pagu", when: "Juli 2027", about: "Hari mengairi sawah",
        twin: 3,
        door: {
          name: "Pak Buyung",
          woman: false,
          gifts: ["singkong rebus"],
          chase: "geese",
          met: "dikejar angsa",
          bored: "Airnya dialirkan menurut jawaban itu, dan yang basah cuma jalan desa.",
        },
        lost: {
          art: "sluice", guest: "duck",
          label: "Pintu airnya dibuka, dan yang senang cuma bebek.",
          why: "Hari itu petani di Sungai Pagu sedang menjemur padi.",
        },
      },
      {
        title: "Survei lampu jalan", who: "Pedagang malam", where: "Pauh Duo", when: "Agustus 2027", about: "Jalan yang gelap",
        twin: 0,
        door: {
          name: "penjual martabak",
          woman: false,
          gifts: ["martabak"],
          chase: "hose",
          met: "disiram air cucian",
          bored: "Lampunya dipasang menurut jawaban itu, dan sekarang menerangi kolam ikan.",
        },
        lost: {
          art: "lamp", guest: "goat",
          label: "Lampu barunya menyala, dan yang lewat cuma kambing.",
          why: "Pedagang malam di Pauh Duo pulang lewat jalan lain.",
        },
      },
    ],
    others: [
      { office: "Satpol PP", title: "Pendataan rasa aman malam hari", who: "Pedagang malam", where: "Pauh Duo", when: "Agustus 2027", about: "Jalan mana yang kurang terang" },
      { office: "Kantor Camat Sangir Jujuan", title: "Survei pengairan sawah", who: "Petani padi", where: "Sangir Jujuan", when: "Juli 2027", about: "Hari mengairi sawah" },
      { office: "Dinas Perpustakaan", title: "Survei buku bacaan anak", who: "Anak SD", where: "Sangir", when: "Juni 2028", about: "Buku yang disukai" },
      { office: "Dinas Pekerjaan Umum", title: "Kebiasaan petani di musim kering", who: "Petani padi", where: "Sungai Pagu", when: "Juli 2027", about: "Kapan sawahnya diberi air" },
      { office: "Dinas Perhubungan", title: "Survei lampu jalan", who: "Sopir truk", where: "Pauh Duo", when: "Agustus 2027", about: "Jalan yang gelap" },
    ],
    done: "Pak Buyung cukup ditanyai sekali, dan singkongnya untuk semua.",
  },
  {
    own: [
      {
        title: "Survei lapangan olahraga", who: "Pemain bola", where: "Sangir Jujuan", when: "September 2027", about: "Jam latihan",
        twin: null,
        lost: {
          art: "goal", guest: "goat",
          label: "Lapangannya dibuka, dan yang bermain cuma kambing.",
          why: "Jam itu pemain bola di Sangir Jujuan masih bekerja.",
        },
      },
      {
        title: "Survei angkutan sekolah", who: "Anak SMP", where: "Sangir", when: "Oktober 2027", about: "Jam pulang sekolah",
        twin: 4,
        door: {
          name: "rumah Dara, murid SMP",
          woman: true,
          gifts: ["kerupuk", "es teh"],
          chase: "hose",
          met: "disiram air cucian",
          bored: "Busnya berangkat menurut jawaban itu, tanpa satu murid pun.",
        },
        lost: {
          art: "bus", guest: "hen",
          label: "Bus sekolahnya datang, dan yang naik cuma ayam.",
          why: "Jam itu anak SMP di Sangir sudah lama pulang.",
        },
      },
      {
        title: "Survei kebun kopi", who: "Petani kopi", where: "Pauh Duo", when: "November 2027", about: "Hama di kebun",
        twin: null,
        lost: {
          art: "sprayer", guest: "cat",
          label: "Obat hamanya dibagikan, dan yang datang cuma kucing.",
          why: "Kebun kopi di Pauh Duo diganggu monyet, bukan ulat.",
        },
      },
    ],
    others: [
      { office: "Dinas Pendidikan", title: "Survei angkutan sekolah", who: "Anak SMP", where: "Sangir", when: "Oktober 2028", about: "Jam pulang sekolah" },
      { office: "Dinas Pemuda dan Olahraga", title: "Survei lapangan olahraga", who: "Pemain voli", where: "Sangir Jujuan", when: "September 2027", about: "Jam latihan" },
      { office: "Dinas Perhubungan", title: "Survei bus sekolah", who: "Anak SMP", where: "Sangir", when: "Oktober 2027", about: "Warna bus yang disukai" },
      { office: "Kantor Camat Sangir", title: "Survei kebun kopi", who: "Petani kopi", where: "Sangir", when: "November 2027", about: "Hama di kebun" },
      { office: "Dinas Perlindungan Anak", title: "Kegiatan remaja sesudah belajar", who: "Anak SMP", where: "Sangir", when: "Oktober 2027", about: "Pulang pukul berapa" },
    ],
    done: "Dara cukup ditanyai sekali, dan kerupuknya untuk semua.",
  },
  {
    own: [
      {
        title: "Survei pasar pagi", who: "Pedagang pasar", where: "Sungai Pagu", when: "Februari 2027", about: "Jam buka lapak",
        twin: 3,
        door: {
          name: "penjual lontong",
          woman: true,
          gifts: ["lontong sayur"],
          chase: "hens",
          met: "disambut ayam",
          bored: "Pasarnya dibuka menurut jawaban itu, dan pedagangnya masih tidur.",
        },
        lost: {
          art: "stall", guest: "hen",
          label: "Pasar paginya dibuka, dan yang menjaga lapak cuma ayam.",
          why: "Jam itu pedagang di Sungai Pagu masih memasak.",
        },
      },
      {
        title: "Survei sampah rumah", who: "Kepala keluarga", where: "Sangir Balai Janggo", when: "April 2027", about: "Hari buang sampah",
        twin: null,
        lost: {
          art: "truck", guest: "cat",
          label: "Truk sampahnya datang, dan yang menunggu cuma kucing.",
          why: "Hari itu di Sangir Balai Janggo belum ada yang membuang sampah.",
        },
      },
      {
        title: "Survei kolam ikan", who: "Peternak ikan", where: "Pauh Duo", when: "Juni 2027", about: "Pakan ikan",
        twin: 1,
        door: {
          name: "Pak Malin",
          woman: false,
          gifts: ["ikan bakar", "kopi"],
          chase: "geese",
          met: "dikejar angsa",
          bored: "Pakannya dibeli menurut jawaban itu, dan ikannya mogok makan.",
        },
        lost: {
          art: "feed", guest: "duck",
          label: "Pakan ikannya dibagikan, dan yang makan cuma bebek.",
          why: "Ikan di kolam Pauh Duo tidak mau menyentuhnya.",
        },
      },
    ],
    others: [
      { office: "Dinas Perdagangan", title: "Survei pasar pagi", who: "Pembeli di pasar", where: "Sungai Pagu", when: "Februari 2027", about: "Jam buka lapak" },
      { office: "Dinas Perikanan", title: "Pendataan usaha air tawar", who: "Peternak ikan", where: "Pauh Duo", when: "Juni 2027", about: "Apa yang dimakan ikannya" },
      { office: "Dinas Pangan", title: "Survei kolam ikan", who: "Peternak ikan", where: "Pauh Duo", when: "Juni 2027", about: "Harga jual ikan" },
      { office: "Dinas Koperasi", title: "Kebiasaan berjualan warga", who: "Pedagang pasar", where: "Sungai Pagu", when: "Februari 2027", about: "Mulai jualan pukul berapa" },
      { office: "Dinas Lingkungan Hidup", title: "Survei sampah rumah", who: "Kepala keluarga", where: "Sangir Batang Hari", when: "April 2027", about: "Hari buang sampah" },
    ],
    done: "Penjual lontong cukup ditanyai sekali, dan lontongnya untuk semua.",
  },
];

export function planCaseOf(round: number): PlanCase {
  return PLAN_CASES[round % PLAN_CASES.length];
}

/** The position of the office to join, or "alone" for "Jalan terus". */
export type Choice = number | "alone";
export type Choices = readonly (Choice | null)[];
export const NO_CHOICES: Choices = [null, null, null];

/** Everything that the stage shows after sending: one door or one event, never all three plans. */
export interface VisitResult extends Outcome {
  readonly kind: "together" | "twice" | "stray";
  readonly plan: OwnPlan;
  readonly joined: OtherPlan | null;
}

/** Why the answers of the other survey do not serve; the first difference that counts. */
function difference(own: Plan, other: Plan): string {
  if (other.about !== own.about) return `Survei itu soal ${lowerFirst(other.about)}, bukan ${lowerFirst(own.about)}.`;
  if (other.who !== own.who) return `Yang ditanyai ${lowerFirst(other.who)}, bukan ${lowerFirst(own.who)}.`;
  if (other.where !== own.where) return `Yang ditanyai orang ${other.where}, bukan orang ${own.where}.`;
  return `Survei itu baru jalan ${other.when}. Kantormu butuh jawabannya ${own.when}.`;
}

export function visitResult({ own, others, done }: PlanCase, choices: readonly Choice[]): VisitResult {
  const at = own.findIndex(({ twin }, i) => choices[i] !== (twin ?? "alone"));
  if (at < 0) {
    const plan = own.find(({ twin }) => twin !== null)!;
    return {
      kind: "together", plan, joined: others[plan.twin!], label: done,
      why: "Judulnya beda, tetapi yang dicari sama. Kedua kantor berangkat bersama, dengan satu kuesioner.",
    };
  }
  const plan = own[at];
  const choice = choices[at];
  if (choice === "alone") {
    // Only a plan with a twin goes wrong alone, and every one of those has a door
    const { name, gifts: [first, second], met, bored } = plan.door!;
    return {
      kind: "twice", plan, joined: null,
      label: `Di pintu ${name}, timmu ${met}.`,
      why: `Tim pertama dapat ${first}${second ? `, tim kedua ${second}` : ""}. Timmu menanyakan hal yang sama dengan tim pertama, dan dijawab “terserah”. ${bored}`,
    };
  }
  const joined = others[choice];
  const { label, why } = plan.lost;
  return { kind: "stray", plan, joined, label, why: `${difference(plan, joined)} ${why}` };
}

const COLUMNS = [["who", "Siapa"], ["where", "Di mana"], ["when", "Kapan"], ["about", "Soal apa"]] as const;
const listed = (all: readonly string[]) => (all.length > 1 ? `${all.slice(0, -1).join(", ")} dan ${all[all.length - 1]}` : all[0]);

/** The plan of the result card: which columns differ, and which office does fit. Null when all three went well. */
export function planHint({ own, others }: PlanCase, choices: readonly Choice[]): IlaHint | null {
  const at = own.findIndex(({ twin }, i) => choices[i] !== (twin ?? "alone"));
  if (at < 0) return null;
  const plan = own[at];
  const choice = choices[at];
  const title = lowerFirst(plan.title);
  const twin = plan.twin === null ? null : others[plan.twin];
  const alike = twin && `“${twin.about}” sama maksudnya dengan “${plan.about}”`;
  const ask = `Untuk rencana berikutnya, ${twin ? "kantor mana" : "adakah kantor"} yang cocok di keempat kolom?`;
  if (choice === "alone") {
    // Only a plan with a twin goes wrong alone
    const { office, who, where, when } = twin!;
    return {
      explain: `Kamu memilih “Jalan terus” untuk ${title}. ${office} juga menanyai ${lowerFirst(who)} di ${where} pada ${when}. ${alike}, jadi jawabannya bisa dipakai.`,
      ask,
    };
  }
  const joined = others[choice];
  const differing = listed(COLUMNS.filter(([key]) => joined[key] !== plan[key]).map(([, head]) => `“${head}”`));
  return {
    explain: [
      `Untuk ${title} kamu bergabung dengan ${joined.office}, padahal isi kolom ${differing} berbeda.`,
      twin
        ? `${twin.office} cocok di semua kolom, karena ${alike}.`
        : "Tidak ada kantor lain yang cocok di semua kolom, jadi rencana itu jalan terus.",
    ].join(" "),
    ask,
  };
}

/* ---------- Screen 2: six jobs, six weeks ---------- */

export type Job = "send" | "fix" | "print" | "train" | "ask" | "hand";

export const JOB_NAMES: Readonly<Record<Job, string>> = {
  send: "Kirim rancangan ke BPS lewat ROMANTIK",
  fix: "Perbaiki menurut catatan BPS",
  print: "Cetak 300 kuesioner",
  train: "Latih petugas",
  ask: "Tanyai warga",
  hand: "Serahkan hasilnya ke BPS",
};

/** What BPS changes, and the number that has to stand on the questionnaire. */
export interface Note {
  readonly number: string;
  readonly old: string;
  readonly fresh: string;
  /** What people say to the old question. */
  readonly reply: string;
}

export interface JobCase {
  /** How the cards lie on the desk. */
  readonly desk: readonly Job[];
  readonly note: Note;
}

const JOB_CASES: readonly JobCase[] = [
  {
    desk: ["print", "ask", "send", "train", "hand", "fix"],
    note: {
      number: "27-014", old: "Apakah Ibu sering senam?", fresh: "Berapa kali Ibu senam minggu lalu?",
      reply: "Sering itu seberapa?",
    },
  },
  {
    desk: ["train", "fix", "hand", "print", "send", "ask"],
    note: {
      number: "27-031", old: "Ibu sudah tua?", fresh: "Tahun berapa Ibu lahir?",
      reply: "Siapa yang tua?",
    },
  },
  {
    desk: ["ask", "hand", "print", "fix", "train", "send"],
    note: {
      number: "27-058", old: "Ibu suka senam dan jalan kaki?", fresh: "Ibu suka senam? Ibu suka jalan kaki?",
      reply: "Senam suka, jalan kaki tidak. Jadi jawab apa?",
    },
  },
  {
    desk: ["hand", "train", "ask", "send", "fix", "print"],
    note: {
      number: "27-076", old: "Rumah Ibu jauh?", fresh: "Berapa menit jalan kaki dari rumah Ibu ke lapangan?",
      reply: "Jauh dari mana?",
    },
  },
];

export function jobCaseOf(round: number): JobCase {
  return JOB_CASES[round % JOB_CASES.length];
}

/** One job for every week; null is a week without one. */
export type Weeks = readonly (Job | null)[];
export const NO_WEEKS: Weeks = [null, null, null, null, null, null];

/** Puts a job in a week. What lay there goes to where the job came from, or back to the desk. */
export function placeJob(weeks: Weeks, job: Job, week: number): Weeks {
  const from = weeks.indexOf(job);
  return weeks.map((one, i) => (i === week ? job : i === from ? weeks[week] : one));
}

export function takeJob(weeks: Weeks, job: Job): Weeks {
  return weeks.map((one) => (one === job ? null : one));
}

export type Trouble = "noNote" | "peanuts" | "oldScript" | "late" | "unread" | "emptyHands" | "untrained" | "emptyFolder";

/** How far the weeks go: up to the first trouble, or through all six. */
export interface Run {
  /** The week in which it stopped, or the last one. */
  readonly last: number;
  readonly trouble: Trouble | null;
}

function troubleIn(job: Job, did: ReadonlySet<Job>): Trouble | null {
  switch (job) {
    case "send":
      return did.has("ask") ? "late" : null;
    case "fix":
      if (!did.has("send")) return "noNote";
      if (did.has("print")) return "peanuts";
      return did.has("train") ? "oldScript" : null;
    case "ask":
      if (!did.has("print")) return "emptyHands";
      if (!did.has("train")) return "untrained";
      // Without a letter to BPS nobody knows yet that a question is odd; that comes out when it is sent
      return did.has("send") && !did.has("fix") ? "unread" : null;
    case "hand":
      return did.has("ask") ? null : "emptyFolder";
    default:
      return null;
  }
}

export function runWeeks(jobs: readonly Job[]): Run {
  const did = new Set<Job>();
  for (const [week, job] of jobs.entries()) {
    const trouble = troubleIn(job, did);
    if (trouble) return { last: week, trouble };
    did.add(job);
  }
  return { last: jobs.length - 1, trouble: null };
}

export function runOutcome({ trouble }: Run, { old, fresh, reply }: Note): Outcome | null {
  switch (trouble) {
    case null:
      return null;
    case "noNote":
      return { label: "Kotak suratnya kosong, cuma ada laba-laba.", why: "BPS belum menerima rancanganmu, jadi belum ada catatan yang bisa diikuti." };
    case "peanuts":
      return { label: "300 kuesioner jadi bungkus kacang.", why: "BPS mengganti satu pertanyaan, dan nomor rekomendasinya belum ada di kertas yang sudah dicetak. Penjual kacangnya senang sekali." };
    case "oldScript":
      return { label: "Petugasmu hafal pertanyaan yang sudah diganti.", why: `Mereka berlatih “${old}” Sekarang bunyinya “${fresh}” Burung beo kantor juga ikut hafal.` };
    case "late":
      return { label: "Catatan BPS datang waktu warga sudah selesai ditanyai.", why: `“${old}” ternyata membingungkan, dan 300 kertasnya sudah terisi semua.` };
    case "unread":
      return { label: `“${reply}” kata warga.`, why: `Petugasmu menanyakan “${old}” Catatan BPS soal pertanyaan itu masih di bawah gelas kopimu.` };
    case "emptyHands":
      return { label: "Petugasmu datang dengan tangan kosong.", why: "Kuesionernya belum dicetak. Mereka cuma minta segelas air, lalu pulang." };
    case "untrained":
      return { label: "Petugasmu membaca kuesionernya terbalik.", why: "Mereka belum dilatih. Sebelum pertanyaan kedua, warganya sudah tertidur." };
    case "emptyFolder":
      return { label: "Map yang sampai di BPS isinya cuma satu klip.", why: "Warga belum ditanyai, jadi belum ada hasil yang bisa diserahkan." };
  }
}

/** For every trouble the job that came too early, the one it needs, and what passes between them. */
const NEEDS: Readonly<Record<Trouble, readonly [Job, Job, string]>> = {
  noNote: ["fix", "send", "Catatannya baru ditulis sesudah BPS membaca rancanganmu."],
  peanuts: ["print", "fix", "Catatan BPS bisa mengubah pertanyaan, dan kertas yang sudah dicetak tidak ikut berubah."],
  oldScript: ["train", "fix", "Petugas menghafal pertanyaan yang ada waktu mereka dilatih."],
  late: ["ask", "send", "BPS baru membaca pertanyaannya waktu rancangan dikirim."],
  unread: ["ask", "fix", "Warga mendengar pertanyaan yang ada waktu mereka ditanyai."],
  emptyHands: ["ask", "print", "Jawaban warga ditulis di kuesioner."],
  untrained: ["ask", "train", "Cara bertanya dipelajari waktu latihan."],
  emptyFolder: ["hand", "ask", "Hasilnya terkumpul dari jawaban warga."],
};

/** Only the pair where it stopped, because the learner goes on with the same order. Null when all six weeks went well. */
export function weeksHint(jobs: readonly Job[]): IlaHint | null {
  const { trouble } = runWeeks(jobs);
  if (!trouble) return null;
  const [early, needed, why] = NEEDS[trouble];
  const week = (job: Job) => jobs.indexOf(job) + 1;
  return {
    explain: `Di rencanamu, “${JOB_NAMES[early]}” ada di minggu ${week(early)}, sedangkan “${JOB_NAMES[needed]}” baru di minggu ${week(needed)}. ${why}`,
    ask: "Mana yang harus lebih dulu, dan adakah pekerjaan lain yang juga harus menunggu?",
  };
}

/* ---------- Screen 3: six plans on the desk ---------- */

export type Route = "romantik" | "direct" | "existing";
export const ROUTES: readonly Route[] = ["romantik", "direct", "existing"];
export const ROUTE_NAMES: Readonly<Record<Route, string>> = {
  romantik: "Lewat ROMANTIK",
  direct: "Langsung kerjakan",
  existing: "Pakai data yang ada",
};

export type ItemArt =
  | "phone" | "coffee" | "counter" | "stage" | "reports" | "crowd"
  | "bed" | "wheel" | "corn" | "tent" | "map" | "ticket"
  | "breakfast" | "tap" | "bus" | "cake" | "lamp" | "mountain";

export interface Item {
  readonly art: ItemArt;
  readonly name: string;
  readonly text: string;
  readonly fits: Route;
  /** What came of each of the three ways. */
  readonly acts: Readonly<Record<Route, string>>;
}

const ITEM_CASES: readonly (readonly Item[])[] = [
  [
    {
      art: "phone", name: "Angket online", text: "Tanya 300 warga soal rute bus. Hasilnya terbit di situs kabupaten.", fits: "romantik",
      acts: {
        romantik: "Satu pertanyaan jadi lebih jelas berkat catatan BPS, dan 300 warga menjawabnya.",
        direct: "Minggu itu kantor lain mengirim angket yang sama. Warga membalas dengan stiker ayam.",
        existing: "Datanya belum ada. Rutenya ditebak, dan busnya berhenti di kandang kambing.",
      },
    },
    {
      art: "stage", name: "Survei lokasi panggung", text: "Cari lapangan yang cukup untuk panggung 17 Agustus.", fits: "direct",
      acts: {
        romantik: "BPS menerima formulir tentang lapangan rumput. Sampai 17 Agustus panggungnya belum berdiri.",
        direct: "Timmu mengukur tiga lapangan, dan sorenya panggung sudah berdiri.",
        existing: "Datanya tidak ada. Panggungnya berdiri di tengah sawah.",
      },
    },
    {
      art: "coffee", name: "Keliling warung", text: "Tanya 80 dari 400 warung soal harga kopi. Hasilnya masuk buku tahunan.", fits: "romantik",
      acts: {
        romantik: "BPS memberi saran cara memilih 80 warungnya. Harga di buku itu dipercaya orang.",
        direct: "Yang ditanyai cuma warung langganan timmu. Bukunya terbit, dan 320 pemilik warung protes.",
        existing: "Datanya belum ada. Harga di bukunya ditebak dari satu gelas kopi.",
      },
    },
    {
      art: "crowd", name: "Pendataan penduduk", text: "Kamu butuh jumlah penduduk tiap kecamatan untuk pidato besok.", fits: "existing",
      acts: {
        romantik: "Kamu mengajukan rencana untuk angka yang sudah terbit. Pidatonya keburu lewat.",
        direct: "Semalaman kamu mengetuk pintu. Paginya baru sampai di rumah ketujuh.",
        existing: "Angkanya sudah terbit. Pidatonya selesai sebelum makan siang.",
      },
    },
    {
      art: "reports", name: "Pendataan kunjungan", text: "Susun tabel kunjungan dari laporan bulanan 8 Puskesmas. Tabelnya belum pernah dibuat.", fits: "direct",
      acts: {
        romantik: "BPS membalas: rekap laporan rutin tidak perlu rekomendasi. Tabelnya telat seminggu.",
        direct: "Delapan laporan jadi satu tabel, dan kamu pulang sebelum hujan.",
        existing: "Tabelnya memang belum ada. Kamu mengirim foto map kosong.",
      },
    },
    {
      art: "counter", name: "Obrolan di loket", text: "Tanya 100 dari 1.200 pengunjung loket, puas atau tidak. Hasilnya cuma untuk rapat kantormu.", fits: "romantik",
      acts: {
        romantik: "BPS menyarankan bertanya di semua jam buka. Ternyata yang kecewa datang waktu makan siang.",
        direct: "Yang ditanyai cuma yang sedang tersenyum. Menurut rapatnya semua puas, dan antreannya sampai ke jalan.",
        existing: "Datanya belum ada. Rapatnya menebak, dan loketnya dicat ulang.",
      },
    },
  ],
  [
    {
      art: "tent", name: "Survei harga tenda", text: "Telepon 3 tukang tenda, cari sewa termurah untuk acara kantor.", fits: "direct",
      acts: {
        romantik: "BPS menerima rancangan untuk menelepon tiga orang. Acaranya berjalan tanpa tenda.",
        direct: "Tiga telepon, satu tenda, beres sebelum sore.",
        existing: "Yang ada cuma harga lima tahun lalu. Tukang tendanya tertawa di telepon.",
      },
    },
    {
      art: "wheel", name: "Obrolan di terminal", text: "Tanya 60 dari 350 sopir angkot soal jam ramai. Hasilnya masuk buku tahunan.", fits: "romantik",
      acts: {
        romantik: "Dua pertanyaan dihapus menurut catatan BPS. Satu sopir cukup lima menit.",
        direct: "Sopir bertanya mana nomor rekomendasinya. Timmu tidak punya, dan angkotnya berangkat.",
        existing: "Datanya belum ada. Di bukunya tertulis: ramainya kira-kira siang.",
      },
    },
    {
      art: "map", name: "Pengukuran kecamatan", text: "Kamu butuh luas tiap kecamatan untuk peta dinding.", fits: "existing",
      acts: {
        romantik: "Kamu mengajukan rencana untuk angka yang sudah terbit. Dindingnya masih kosong.",
        direct: "Timmu berjalan dengan meteran. Sesudah seminggu, baru dapat satu kebun.",
        existing: "Angkanya sudah terbit. Petanya terpasang hari itu juga.",
      },
    },
    {
      art: "corn", name: "Survei kebun jagung", text: "Tanya 120 dari 800 petani jagung soal hama. Hasilnya tampil di koran daerah.", fits: "romantik",
      acts: {
        romantik: "BPS menyarankan petani dari semua kecamatan. Hama terbesarnya ternyata monyet.",
        direct: "Yang ditanyai cuma petani di pinggir jalan. Petani lain membaca korannya sambil geleng kepala.",
        existing: "Datanya belum ada. Korannya menebak ulat, padahal monyet.",
      },
    },
    {
      art: "bed", name: "Kotak suara pasien", text: "Tanya 90 dari 700 pasien Puskesmas, ramah atau tidak petugasnya. Hasilnya cuma untuk evaluasi sendiri.", fits: "romantik",
      acts: {
        romantik: "Satu pertanyaan diganti menurut catatan BPS. Pasiennya menjawab tanpa berbisik.",
        direct: "Petugasnya sendiri yang bertanya, “Saya ramah, kan?” Semua pasien mengangguk.",
        existing: "Datanya belum ada. Evaluasinya ditebak dari jumlah permen di meja.",
      },
    },
    {
      art: "ticket", name: "Pemeriksaan pasar", text: "Susun tabel pedagang dari catatan karcis 12 pasar. Tabelnya belum pernah dibuat.", fits: "direct",
      acts: {
        romantik: "Formulirnya minta jumlah orang yang ditanyai. Kamu menulis nol, dan BPS mengembalikannya.",
        direct: "Catatan dua belas pasar jadi satu tabel. Penjaga karcisnya ikut bangga.",
        existing: "Tabelnya belum ada. Rapatnya menatap layar kosong selama sepuluh menit.",
      },
    },
  ],
  [
    {
      art: "mountain", name: "Pengukuran gunung", text: "Kamu butuh tinggi Gunung Kerinci untuk spanduk lomba lari.", fits: "existing",
      acts: {
        romantik: "Kamu mengajukan rencana untuk angka yang sudah terbit. Pelarinya lewat di bawah spanduk polos.",
        direct: "Timmu mendaki dengan meteran. Waktu turun, pelarinya sudah pulang.",
        existing: "Angkanya sudah terbit. Spanduknya terpasang sore itu.",
      },
    },
    {
      art: "breakfast", name: "Kuis sarapan", text: "Kirim 10 pertanyaan ke 500 dari 7.000 orang tua soal sarapan anak. Hasilnya terbit di situs kabupaten.", fits: "romantik",
      acts: {
        romantik: "Satu pertanyaan diganti menurut catatan BPS. Hasilnya dibaca semua kantin sekolah.",
        direct: "Hari itu kantor lain mengirim kuis yang sama. Orang tua cuma membalas dengan jempol.",
        existing: "Datanya belum ada. Di situsnya tertulis: sarapannya enak.",
      },
    },
    {
      art: "lamp", name: "Pengecekan lampu jalan", text: "Susun tabel lampu mati dari buku pengaduan 7 kecamatan. Tabelnya belum pernah dibuat.", fits: "direct",
      acts: {
        romantik: "BPS membalas: buku pengaduan tidak perlu ditanyai. Sementara itu lampunya masih mati.",
        direct: "Tujuh buku jadi satu tabel. Besoknya tukang lampu tahu harus ke mana.",
        existing: "Tabelnya belum ada. Tukang lampunya berkeliling membawa lilin.",
      },
    },
    {
      art: "tap", name: "Keliling kampung", text: "Tanya 90 dari 600 rumah soal air minum. Hasilnya masuk buku tahunan.", fits: "romantik",
      acts: {
        romantik: "Kuesionernya bernomor rekomendasi, dan warga tahu siapa yang bertanya.",
        direct: "Kuesionernya tidak bernomor. Warga mengira timmu berjualan galon.",
        existing: "Datanya belum ada. Bukunya terbit dengan satu halaman kosong.",
      },
    },
    {
      art: "cake", name: "Survei toko kue", text: "Cicipi kue di 4 toko untuk ulang tahun kantor.", fits: "direct",
      acts: {
        romantik: "Rancangannya masih diperiksa BPS. Lilinnya ditiup di atas kerupuk.",
        direct: "Empat potong kue, satu pemenang. Semua rekan mau ikut lagi.",
        existing: "Datanya tidak ada. Kuenya dipilih dari foto, dan rasanya seperti kardus.",
      },
    },
    {
      art: "bus", name: "Pesan untuk penumpang", text: "Kirim 5 pertanyaan ke 200 dari 2.500 penumpang bus sekolah, puas atau tidak. Hasilnya tidak diterbitkan.", fits: "romantik",
      acts: {
        romantik: "BPS menyarankan memilih penumpang dari semua rute. Satu rute ternyata selalu telat.",
        direct: "Yang ditanyai cuma yang duduk di depan. Yang di belakang masih berdiri.",
        existing: "Datanya belum ada. Busnya diberi bantal, padahal yang kurang kursinya.",
      },
    },
  ],
];

export function itemCaseOf(round: number): readonly Item[] {
  return ITEM_CASES[round % ITEM_CASES.length];
}

export type Decisions = readonly (Route | null)[];
export const NO_DECISIONS: Decisions = [null, null, null, null, null, null];

/** What went wrong, for the drawing. Null when it was right. */
export type Mishap = "unannounced" | "guessed" | "paperwork" | "outdated" | "counting";

export interface ItemResult {
  readonly item: Item;
  readonly yours: Route;
  readonly mishap: Mishap | null;
}

function mishapOf(fits: Route, yours: Route): Mishap | null {
  if (yours === fits) return null;
  if (yours === "romantik") return "paperwork";
  if (yours === "direct") return fits === "romantik" ? "unannounced" : "counting";
  return fits === "romantik" ? "guessed" : "outdated";
}

export function itemResults(items: readonly Item[], decisions: readonly Route[]): readonly ItemResult[] {
  return items.map((item, i) => ({ item, yours: decisions[i], mishap: mishapOf(item.fits, decisions[i]) }));
}

const COUNT_WORDS = ["", "Satu", "Dua", "Tiga", "Empat", "Lima", "Enam"];
/** A name in the middle of a sentence. */
const inside = ({ item: { name } }: ItemResult) => lowerFirst(name);

/** What the result card says. Null when all six went the right way. */
export function itemsOutcome(results: readonly ItemResult[]): Outcome | null {
  const wrong = results.filter(({ mishap }) => mishap !== null);
  if (wrong.length === 0) return null;
  const needless = results.find(({ mishap }) => mishap === "paperwork");
  const unheard = results.find(({ mishap }) => mishap === "unannounced" || mishap === "guessed");
  const why = `${COUNT_WORDS[wrong.length]} dari enam rencana berakhir lain dari yang kamu mau.`;
  if (results.every(({ yours }) => yours === "romantik")) {
    const top = results.find(({ item }) => item.fits === "direct")!;
    return { label: `Rancangan yang penting tertimbun di bawah ${inside(top)}.`, why };
  }
  if (needless && unheard) return { label: `BPS menerima formulir ${inside(needless)}, tetapi tidak tahu soal ${inside(unheard)}.`, why };
  if (unheard) return { label: `BPS tidak tahu apa-apa soal ${inside(unheard)}.`, why };
  if (needless) return { label: `Petugas BPS membaca formulir ${inside(needless)} sampai dua kali.`, why };
  return { label: "BPS dapat yang perlu, tetapi di kantormu ada yang kacau.", why };
}

/** The plan that the result card names, or the first one that went wrong. Null when all six went the right way. */
export function itemHint(results: readonly ItemResult[]): IlaHint | null {
  const everything = results.every(({ yours }) => yours === "romantik");
  const slip =
    (everything ? results.find(({ item }) => item.fits === "direct") : undefined) ??
    results.find(({ mishap }) => mishap === "paperwork") ??
    results.find(({ mishap }) => mishap === "unannounced" || mishap === "guessed") ??
    results.find(({ mishap }) => mishap !== null);
  if (!slip) return null;
  const { item: { text, fits }, yours } = slip;
  const nowhere = ", dan jawabannya belum ada di data mana pun.";
  const survey = "Di enam rencana berikutnya, mana yang menanyai sebagian orang untuk tahu keadaan semuanya?";
  let ask = "Di enam rencana berikutnya, angka mana yang sudah pernah terbit?";
  let because = ". Angka itu sudah pernah terbit, jadi tinggal dipakai.";
  if (fits === "romantik") {
    ask = survey;
    because = yours === "existing"
      ? `${nowhere} Sebagian orang mewakili semuanya, jadi itu survei.`
      : ", jadi sebagian orang mewakili semuanya. Itu survei, dan BPS membaca rancangannya dulu lewat ROMANTIK.";
  } else if (fits === "direct" && yours === "existing") {
    because = `${nowhere} Jadi harus dikerjakan sendiri.`;
  } else if (fits === "direct") {
    ask = survey;
    because = ", dan tidak ada yang ditanyai untuk mewakili semuanya. Jadi BPS tidak perlu membaca rancangannya.";
  }
  return {
    explain: `Soal ${inside(slip)}, kamu memilih “${ROUTE_NAMES[yours]}”. Isinya “${text.split(/\.\s|\.$/)[0]}”${because}`,
    ask,
  };
}
