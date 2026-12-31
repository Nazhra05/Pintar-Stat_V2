import type { IlaHint } from "./hint";

/**
 * Kode Referensi. The learner hands out glasses from two lists, loads a van by searching a list,
 * sends boxes between two offices that each have their own codes, then addresses three packets.
 * Definitions: `modul-01` 2.2.4. Card: `docs/content/v3/07-kode-referensi.md`.
 */

export const LESSON_13_TOTAL_STEPS = 4;

/** What happened, for the result card. Null stands for the right answer. */
export interface Outcome {
  readonly label: string;
  readonly why: string;
}

function caseOf<T>(cases: readonly T[], round: number): T {
  return cases[round % cases.length];
}

function sum(numbers: readonly number[]): number {
  return numbers.reduce((a, b) => a + b, 0);
}

/** "Sangir, Pauh Duo dan Sungai Pagu" */
function spoken(words: readonly string[]): string {
  return words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} dan ${words[words.length - 1]}`;
}

/* ---------- Screen 1: hand out the glasses ---------- */

export interface Pupil {
  readonly name: string;
  /** An invented pupil number of three digits: NIK is personal data. */
  readonly number: string;
}

export interface GlassesCase {
  /** From the eye test: every pair was made for one pupil. */
  readonly glasses: readonly Pupil[];
  /** From the school. One of them has healthy eyes and no glasses. */
  readonly children: readonly Pupil[];
}

const pupils = (...list: readonly (readonly [string, string])[]): readonly Pupil[] =>
  list.map(([name, number]) => ({ name, number }));

/**
 * In every case two pupils share a name, and the glasses of a third carry exactly the name of
 * somebody else. No two numbers of a case look like a typing error of each other.
 */
export const GLASSES_CASES: readonly GlassesCase[] = [
  {
    glasses: pupils(["Rizki Ananda", "417"], ["Nayla Sari", "205"], ["Nayla Sari", "362"], ["Fajar", "318"]),
    children: pupils(
      ["Nayla Sari", "362"],
      ["Nayla Sari", "205"],
      ["Rizki Ananda", "153"],
      ["Riski Ananda", "417"],
      ["Fajar", "318"]
    ),
  },
  {
    glasses: pupils(["Dinda Putri", "746"], ["Kevin", "126"], ["Syifa Amelia", "589"], ["Dinda Putri", "830"]),
    children: pupils(
      ["Syifa Amelia", "274"],
      ["Dinda Putri", "830"],
      ["Kevin", "126"],
      ["Dinda Putri", "746"],
      ["Shifa Amelia", "589"]
    ),
  },
  {
    glasses: pupils(["Laras", "691"], ["Alif Pratama", "340"], ["Alif Pratama", "508"], ["Fikri Hamdani", "275"]),
    children: pupils(
      ["Fikry Hamdani", "275"],
      ["Laras", "691"],
      ["Alif Pratama", "508"],
      ["Fikri Hamdani", "914"],
      ["Alif Pratama", "340"]
    ),
  },
  {
    glasses: pupils(["Intan Lestari", "863"], ["Aisyah Nabila", "102"], ["Intan Lestari", "427"], ["Yoga", "359"]),
    children: pupils(
      ["Yoga", "359"],
      ["Aisyah Nabila", "746"],
      ["Intan Lestari", "427"],
      ["Aisya Nabila", "102"],
      ["Intan Lestari", "863"]
    ),
  },
];

export function glassesCaseOf(round: number): GlassesCase {
  return caseOf(GLASSES_CASES, round);
}

/** Per pair of glasses the child that wears it, or null while it lies on the table. */
export type Handout = readonly (number | null)[];
export const NOTHING_HANDED_OUT: Handout = [null, null, null, null];

/** A child wears one pair: the pair it had goes back to the table. Null takes the pair back. */
export function handOut(handout: Handout, pair: number, child: number | null): Handout {
  return handout.map((other, i) => (i === pair ? child : other === child ? null : other));
}

export function seesClearly({ glasses, children }: GlassesCase, handout: Handout, child: number): boolean {
  const wears = handout.indexOf(child);
  const made = glasses.findIndex(({ number }) => number === children[child].number);
  return wears === made;
}

/** The pairs that are not with their owner; first the ones that somebody with the same name wears. */
function strayedPairs({ glasses, children }: GlassesCase, handout: Handout) {
  const strayed = glasses.flatMap((pair, i) => {
    const child = handout[i];
    const wearer = child === null ? null : children[child];
    return wearer?.number === pair.number ? [] : [{ pair, wearer }];
  });
  const isNamesake = ({ pair, wearer }: (typeof strayed)[number]) => wearer?.name === pair.name;
  return [...strayed.filter(isNamesake), ...strayed.filter((one) => !isNamesake(one))];
}

export function glassesOutcome(current: GlassesCase, handout: Handout): Outcome | null {
  const { glasses } = current;
  const strayed = strayedPairs(current, handout);
  if (strayed.length === 0) return null;
  const arrived = glasses.length - strayed.length;
  const label =
    arrived === 0
      ? "Tidak satu pun kacamata sampai ke pemiliknya."
      : `Baru ${arrived} dari ${glasses.length} kacamata sampai ke pemiliknya.`;

  const [{ pair, wearer }] = strayed;
  if (wearer?.name === pair.name) {
    return {
      label,
      why: `Kacamata ${pair.name} dipakai anak lain yang namanya sama persis. Pemiliknya masih belum bisa membaca papan.`,
    };
  }
  return {
    label,
    why: `Kacamata ${pair.name} ${wearer === null ? "belum dipakai siapa pun" : `dipakai ${wearer.name}`}. Pemiliknya masih belum bisa membaca papan.`,
  };
}

/** About the pair of the result card. The number decides in every class, so the hint shows it and asks. */
export function glassesHint(current: GlassesCase, handout: Handout): IlaHint {
  const [{ pair, wearer }] = strayedPairs(current, handout);
  // Nothing can be sent before every pair has a wearer
  const { name, number } = wearer!;
  const owner = current.children.find((child) => child.number === pair.number)!;
  const ask = "Di kelas berikutnya, tulisan mana yang hanya cocok dengan satu anak?";
  if (name !== pair.name) {
    return {
      explain: `Kacamata ${pair.name} yang tertulis ${pair.number} kamu berikan ke ${name}, yang tertulis ${number}. Namanya beda dan nomornya juga beda.`,
      ask,
    };
  }
  if (owner.name === pair.name) {
    return {
      explain: `Di kelas ada dua anak bernama ${name}, yang satu tertulis ${pair.number} dan yang lain ${number}. Kacamata yang tertulis ${pair.number} kamu berikan ke anak yang tertulis ${number}.`,
      ask,
    };
  }
  return {
    explain: `Di bawah ${name} tertulis ${number}, sedangkan di kacamatanya ${pair.number}. Angka ${pair.number} ada di bawah ${owner.name}, yang namanya beda satu huruf.`,
    ask: "Di kelas berikutnya, kalau nama dan nomor menunjuk anak lain, mana yang kamu ikuti?",
  };
}

/* ---------- Kecamatan and their codes ---------- */

/** The codes of Kemendagri: Kepmendagri 100.1.1-6117 Tahun 2022. */
export const KECAMATAN = {
  "13.11.01": "Sangir",
  "13.11.02": "Sungai Pagu",
  "13.11.03": "Koto Parik Gadang Diateh",
  "13.11.04": "Sangir Jujuan",
  "13.11.05": "Sangir Batang Hari",
  "13.11.06": "Pauh Duo",
  "13.11.07": "Sangir Balai Janggo",
} as const;
export type KecamatanCode = keyof typeof KECAMATAN;

/* ---------- Screen 2: load the van ---------- */

export interface ListRow {
  /** The kecamatan as somebody happened to write it. */
  readonly written: string;
  readonly code: KecamatanCode;
  readonly glasses: number;
}

export interface VanCase {
  readonly target: KecamatanCode;
  readonly rows: readonly ListRow[];
}

const vanCase = (target: KecamatanCode, ...rows: readonly (readonly [string, KecamatanCode, number])[]): VanCase => ({
  target,
  rows: rows.map(([written, code, glasses]) => ({ written, code, glasses })),
});

/** In no case is there a piece of a name that brings up exactly the rows of the target. */
export const VAN_CASES: readonly VanCase[] = [
  vanCase(
    "13.11.01",
    ["Sangir", "13.11.01", 8],
    ["Sangir Jujuan", "13.11.04", 6],
    ["Kec. Sangir", "13.11.01", 5],
    ["Sungai Pagu", "13.11.02", 9],
    ["Sangir Batang Hari", "13.11.05", 7],
    ["SGR", "13.11.01", 4]
  ),
  vanCase(
    "13.11.04",
    ["Kec. Sangir Jujuan", "13.11.04", 4],
    ["Sangir", "13.11.01", 9],
    ["SJ", "13.11.04", 6],
    ["Sangir Balai Janggo", "13.11.07", 5],
    ["Sangir Jujuan", "13.11.04", 7],
    ["Pauh Duo", "13.11.06", 8]
  ),
  vanCase(
    "13.11.03",
    ["Kec. Pauh Duo", "13.11.06", 7],
    ["KPGD", "13.11.03", 9],
    ["Sungai Pagu", "13.11.02", 8],
    ["Koto Parik Gadang Diateh", "13.11.03", 6],
    ["Sangir", "13.11.01", 4],
    ["Kec. Koto Parik", "13.11.03", 5]
  ),
  vanCase(
    "13.11.02",
    ["S. Pagu", "13.11.02", 5],
    ["Sangir", "13.11.01", 9],
    ["Sungai Pagu", "13.11.02", 8],
    ["Pauh Duo", "13.11.06", 6],
    ["SP", "13.11.02", 7],
    ["Kec. Sangir", "13.11.01", 4]
  ),
];

export function vanCaseOf(round: number): VanCase {
  return caseOf(VAN_CASES, round);
}

/** The rows in which the text occurs, in the name or in the code. All of them while nothing is typed. */
export function searchRows({ rows }: VanCase, text: string): readonly ListRow[] {
  const wanted = text.trim().toLowerCase();
  return rows.filter(({ written, code }) => written.toLowerCase().includes(wanted) || code.includes(wanted));
}

export function countGlasses(rows: readonly ListRow[]): number {
  return sum(rows.map(({ glasses }) => glasses));
}

/** The rows of the van's own kecamatan that were not loaded. */
export function leftBehind({ target, rows }: VanCase, loaded: readonly ListRow[]): readonly ListRow[] {
  return rows.filter((row) => row.code === target && !loaded.includes(row));
}

export function vanOutcome(current: VanCase, loaded: readonly ListRow[]): Outcome | null {
  const place = KECAMATAN[current.target];
  const strays = loaded.filter(({ code }) => code !== current.target);
  const left = leftBehind(current, loaded);
  const written = spoken(left.map((row) => `"${row.written}"`));
  if (strays.length > 0) {
    const owners = spoken([...new Set(strays.map(({ code }) => KECAMATAN[code]))]);
    const behind =
      left.length > 0
        ? `, sedangkan ${countGlasses(left)} kacamata untuk ${place} tertinggal di baris ${written}`
        : ", dan anak-anak di sana masih menunggu";
    return {
      label: `${countGlasses(strays)} kacamata milik kecamatan lain ikut terbawa.`,
      why: `Itu untuk ${owners}${behind}.`,
    };
  }
  if (left.length > 0) {
    return {
      label: `${countGlasses(left)} kacamata untuk ${place} tertinggal.`,
      why: `Di daftar tertulis ${written}, jadi tidak ikut termuat.`,
    };
  }
  return null;
}

/** What was typed, and which rows it fits. The next try brings another list and another kecamatan. */
export function vanHint({ target, rows }: VanCase, search: string, loaded: readonly ListRow[]): IlaHint {
  const typed = `“${search.trim()}” yang kamu ketik`;
  const place = KECAMATAN[target];
  const strays = loaded.filter(({ code }) => code !== target);
  const own = rows.filter(({ code }) => code === target).map(({ written }) => `“${written}”`);
  const sameAsk = "Di daftar berikutnya, apa yang sama di semua baris kecamatan tujuan?";
  if (strays.length === 0) {
    return {
      explain: `${typed} hanya cocok dengan ${loaded.length === 1 ? "satu" : "dua"} baris. Kotak pencarian mencari huruf yang sama, sedangkan ${place} ditulis dengan tiga cara di daftar.`,
      ask: sameAsk,
    };
  }
  const isCode = strays.every(({ code }) => code.includes(search.trim()));
  if (isCode && loaded.length === rows.length) {
    return {
      explain: `${typed} ada di kode semua kecamatan di daftar. Kode ${place} lebih panjang, ${target}, dan dua angka terakhirnya yang membedakan.`,
      ask: "Di daftar berikutnya, sampai angka mana kode tujuannya harus kamu ketik?",
    };
  }
  if (isCode) {
    const [{ code }] = strays;
    return {
      explain: `${typed} hanya ada di kode ${KECAMATAN[code]}, ${code}. Mobilnya ke ${place}, dan di samping tujuannya tertulis ${target}.`,
      ask: "Di mobil berikutnya, kode apa yang tertulis di samping tujuannya?",
    };
  }
  return {
    explain: `${typed} ${strays.length < loaded.length ? "juga " : ""}ada di baris ${spoken(strays.map(({ written }) => `“${written}”`))}. Kecamatan ${place} sendiri ditulis dengan tiga cara: ${spoken(own)}.`,
    ask: sameAsk,
  };
}

/* ---------- Screen 3: two offices, two lists of codes ---------- */

/**
 * Example codes: every office numbered the same four kecamatan by itself, and no number means the
 * same place in two offices.
 */
export const OFFICE_CODES = {
  "Dinas Kesehatan": ["Sangir", "Sungai Pagu", "Pauh Duo", "Sangir Jujuan"],
  "Dinas Pendidikan": ["Pauh Duo", "Sangir", "Sangir Jujuan", "Sungai Pagu"],
  "Dinas Sosial": ["Sungai Pagu", "Sangir Jujuan", "Sangir", "Pauh Duo"],
  "Dinas Perhubungan": ["Sangir Jujuan", "Pauh Duo", "Sungai Pagu", "Sangir"],
} as const;
export type Office = keyof typeof OFFICE_CODES;

export const OFFICE_CODE_LIST = ["01", "02", "03", "04"] as const;

/** Undefined for a code that the office does not have. */
export function placeOf(office: Office, code: string): string | undefined {
  return OFFICE_CODES[office][Number(code) - 1];
}

export function codeOf(office: Office, place: string): string {
  return OFFICE_CODE_LIST[OFFICE_CODES[office].findIndex((other) => other === place)];
}

export interface BoxCase {
  /** Packed the boxes and wrote its own codes on them. */
  readonly from: Office;
  /** Drives them out and knows only its own codes. */
  readonly to: Office;
  /** Glasses per box; box 01 comes first. */
  readonly glasses: readonly number[];
}

export const BOX_CASES: readonly BoxCase[] = [
  { from: "Dinas Kesehatan", to: "Dinas Pendidikan", glasses: [14, 9, 12, 6] },
  { from: "Dinas Sosial", to: "Dinas Perhubungan", glasses: [8, 13, 7, 11] },
  { from: "Dinas Kesehatan", to: "Dinas Perhubungan", glasses: [10, 7, 15, 9] },
];

export function boxCaseOf(round: number): BoxCase {
  return caseOf(BOX_CASES, round);
}

/** "2" is read as "02". Empty while there is nothing to read. */
export function readCode(typed: string): string {
  return typed === "" ? "" : typed.padStart(2, "0");
}

export function boxArrives({ from, to }: BoxCase, box: number, sentTo: string): boolean {
  return placeOf(to, sentTo) === OFFICE_CODES[from][box];
}

export function boxOutcome(current: BoxCase, sentTo: readonly string[]): Outcome | null {
  const { from, to, glasses } = current;
  const strayed = glasses.flatMap((_, box) => (boxArrives(current, box, sentTo[box]) ? [] : [box]));
  if (strayed.length === 0) return null;
  const [box] = strayed;
  const code = sentTo[box];
  const place = placeOf(to, code);
  const meant = `Kotak ${OFFICE_CODE_LIST[box]} dari ${from} itu untuk ${OFFICE_CODES[from][box]}.`;
  return {
    label: `${sum(strayed.map((i) => glasses[i]))} kacamata tidak sampai ke kecamatannya.`,
    why: place
      ? `${meant} Di daftar ${to}, kode ${code} itu ${place}.`
      : `${meant} Kode ${code} tidak ada di daftar ${to}, jadi kotaknya dibawa pulang.`,
  };
}

/** About the box of the result card. The next try brings two other offices. */
export function boxHint(current: BoxCase, sentTo: readonly string[]): IlaHint {
  const { from, to } = current;
  const box = OFFICE_CODE_LIST.findIndex((_, i) => !boxArrives(current, i, sentTo[i]));
  const code = OFFICE_CODE_LIST[box];
  const place = OFFICE_CODES[from][box];
  return {
    explain:
      sentTo[box] === code
        ? `Kotak ${code} kamu kirim ke sekolah ${code}. Kedua dinas memberi nomor sendiri-sendiri, jadi ${place} bernomor ${code} di ${from} dan ${codeOf(to, place)} di ${to}.`
        : `Kotak ${code} berarti ${place} di daftar ${from}. Di daftar ${to}, ${place} ada di nomor ${codeOf(to, place)}, sedangkan kamu menulis ${sentTo[box]}.`,
    ask: "Kotak berikutnya untuk kecamatan apa, dan berapa kodenya di dinas yang mengantar?",
  };
}

/* ---------- Screen 4: three packets, sent together ---------- */

export type PacketId = "pupil" | "place" | "box";

/** What stands on a packet or on an address: the name in large, the code beside it. */
export interface Tag {
  readonly name: string;
  readonly code: string;
}

export interface Packet {
  readonly id: PacketId;
  readonly tag: Tag;
  readonly glasses: number;
  readonly addresses: readonly Tag[];
  readonly right: number;
  /** Only for the box, whose codes come from two offices. */
  readonly offices?: readonly [from: Office, to: Office];
}

interface PacketCase {
  readonly pupil: { readonly tag: Pupil; readonly addresses: readonly Pupil[] };
  readonly place: { readonly written: string; readonly code: KecamatanCode; readonly addresses: readonly KecamatanCode[]; readonly glasses: number };
  readonly box: { readonly round: number; readonly code: string; readonly glasses: number };
}

const PACKET_CASES: readonly PacketCase[] = [
  {
    pupil: {
      tag: { name: "Rizki Ananda", number: "126" },
      addresses: pupils(["Rizki Ananda", "340"], ["Riski A.", "126"], ["Rizki Amanda", "589"], ["Ananda Rizki", "274"]),
    },
    place: { written: "Sangir B.", code: "13.11.07", addresses: ["13.11.01", "13.11.05", "13.11.07", "13.11.04"], glasses: 5 },
    box: { round: 0, code: "03", glasses: 10 },
  },
  {
    pupil: {
      tag: { name: "Siti Zahra", number: "691" },
      addresses: pupils(["Siti Azzahra", "830"], ["Siti Zahra", "205"], ["Zahra Siti", "417"], ["St. Zahra", "691"]),
    },
    place: { written: "Sangir B.", code: "13.11.05", addresses: ["13.11.07", "13.11.05", "13.11.04", "13.11.01"], glasses: 8 },
    box: { round: 1, code: "04", glasses: 6 },
  },
  {
    pupil: {
      tag: { name: "Daffa Akbar", number: "508" },
      addresses: pupils(["Dafa A.", "508"], ["Daffa Akbar", "746"], ["Akbar Daffa", "362"], ["Daffa Abrar", "915"]),
    },
    place: { written: "Sangir J.", code: "13.11.07", addresses: ["13.11.04", "13.11.05", "13.11.01", "13.11.07"], glasses: 6 },
    box: { round: 2, code: "01", glasses: 9 },
  },
  {
    pupil: {
      tag: { name: "Wulan Dari", number: "274" },
      addresses: pupils(["Wulan Dari", "830"], ["Dara Wulan", "153"], ["Wulandari", "274"], ["Wulan Sari", "691"]),
    },
    place: { written: "SB", code: "13.11.07", addresses: ["13.11.07", "13.11.01", "13.11.05", "13.11.04"], glasses: 7 },
    box: { round: 0, code: "04", glasses: 8 },
  },
];
export const PACKET_ROUNDS = PACKET_CASES.length;

export function packetsOf(round: number): readonly Packet[] {
  const { pupil, place, box } = caseOf(PACKET_CASES, round);
  const { from, to } = boxCaseOf(box.round);
  const pupilTag = ({ name, number }: Pupil): Tag => ({ name, code: `nomor ${number}` });
  return [
    {
      id: "pupil",
      tag: pupilTag(pupil.tag),
      glasses: 1,
      addresses: pupil.addresses.map(pupilTag),
      right: pupil.addresses.findIndex(({ number }) => number === pupil.tag.number),
    },
    {
      id: "place",
      tag: { name: place.written, code: place.code },
      glasses: place.glasses,
      addresses: place.addresses.map((code) => ({ name: KECAMATAN[code], code })),
      right: place.addresses.indexOf(place.code),
    },
    {
      id: "box",
      tag: { name: box.code, code: from },
      glasses: box.glasses,
      addresses: OFFICE_CODE_LIST.map((code) => ({ name: code, code: to })),
      right: OFFICE_CODES[to].findIndex((name) => name === placeOf(from, box.code)),
      offices: [from, to],
    },
  ];
}

/** Where the packet ended up and, now that everything is over, where it belonged. */
export function packetResult(packet: Packet, chosen: number): { readonly arrived: string; readonly meant: string | null } {
  const { id, tag, glasses, addresses, right, offices } = packet;
  const address = addresses[chosen];
  const goal = addresses[right];
  const correct = chosen === right;
  if (offices) {
    const [from, to] = offices;
    const place = placeOf(from, tag.name);
    return {
      arrived: `${glasses} kacamata turun di ${placeOf(to, address.name)}.`,
      meant: correct ? null : `Kode ${tag.name} di ${from} itu ${place}. Di ${to}, ${place} berkode ${goal.name}.`,
    };
  }
  if (id === "pupil") {
    return {
      arrived: `Kacamatanya dipakai ${address.name}, ${address.code}.`,
      meant: correct ? null : `Pemiliknya ${goal.name}, ${goal.code}.`,
    };
  }
  return {
    arrived: `${glasses} kacamata turun di ${address.name}.`,
    meant: correct ? null : `Kode ${tag.code} itu ${goal.name}.`,
  };
}

/** About one packet that strayed. The next try brings three others. */
export function packetHint({ id, tag, addresses, offices }: Packet, chosen: number): IlaHint {
  const { name, code } = addresses[chosen];
  if (offices) {
    const [from, to] = offices;
    return name === tag.name
      ? {
          explain: `Kamu memilih ${name}, sama dengan tulisan di kotak. Kode di kotak dari ${from}, sedangkan kode alamatnya dari ${to}.`,
          ask: "Di kotak berikutnya, kedua kode itu dari daftar yang sama atau bukan?",
        }
      : {
          explain: `Kamu memilih ${name}, yang di ${to} berarti ${placeOf(to, name)}. Kode ${tag.name} di kotak dari ${from}, jadi artinya dicari di daftar ${from} dulu.`,
          ask: "Kotak berikutnya untuk kecamatan apa, menurut dinas yang mengemasnya?",
        };
  }
  if (id === "place") {
    return {
      explain: `“${tag.name}” itu singkatan, jadi bisa dibaca dengan beberapa cara. Di paketnya tertulis ${tag.code}, sedangkan ${name} yang kamu pilih berkode ${code}.`,
      ask: "Di paket berikutnya, alamat mana yang kodenya sama dengan di paket?",
    };
  }
  return {
    explain:
      name === tag.name
        ? `Kamu memilih ${name}, yang namanya persis seperti di paket. Di alamatnya tertulis ${code}, sedangkan di paket ${tag.code}. Dua anak bisa punya nama yang sama.`
        : `Nama ${name} memang mirip dengan ${tag.name} di paket. Di alamatnya tertulis ${code}, sedangkan di paket ${tag.code}, jadi itu anak lain.`,
    ask: "Di paket berikutnya, alamat mana yang nomornya sama dengan di paket?",
  };
}
