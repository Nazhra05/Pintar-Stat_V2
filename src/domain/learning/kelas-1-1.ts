import type { IlaHint } from "./hint";

/**
 * Tabel Rapi. The learner fills in and uses four tables, and lives with what is untidy in them:
 * a row for two children, words between the numbers, a village post that is only written once.
 * Design card: `docs/content/v3/05-tabel-rapi.md`. Desk practice; the modules do not teach it.
 */

export const LESSON_11_TOTAL_STEPS = 4;

/** "Reza", "Reza dan Hana", "Putri, Ilham dan Salsa". */
export function spoken(items: readonly string[]): string {
  return items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} dan ${items.at(-1)}`;
}

/** Null when the table did what it was needed for. `at` names the rows that the text is about. */
export interface Consequence {
  readonly label: string;
  readonly why: string;
  readonly at: readonly string[];
}

/* ---------- Screen 1: a row for each child ---------- */

export const VACCINES = ["campak", "polio"] as const;
export type Vaccine = (typeof VACCINES)[number];

export type MessageColumn = "child" | "parent" | "vaccine";
export const MESSAGE_COLUMNS: readonly { readonly id: MessageColumn; readonly name: string }[] = [
  { id: "child", name: "Anak" },
  { id: "parent", name: "Orang tua" },
  { id: "vaccine", name: "Vaksin" },
];

/** A cell holds the words in the order in which they were written into it. */
export type MessageRow = Readonly<Record<MessageColumn, readonly string[]>>;

export interface MessageCase {
  readonly rows: readonly { readonly child: string; readonly parent: string; readonly vaccine: Vaccine }[];
  readonly siblings: readonly { readonly name: string; readonly needs: Vaccine }[];
  readonly parent: string;
  /** How the note calls the parent. */
  readonly parentIs: "ibunya" | "ayahnya";
}

export const MESSAGE_CASES: readonly MessageCase[] = [
  {
    rows: [
      { child: "Aulia", parent: "Bu Rani", vaccine: "campak" },
      { child: "Bima", parent: "Bu Siti", vaccine: "polio" },
      { child: "Dafa", parent: "Bu Wati", vaccine: "campak" },
    ],
    siblings: [
      { name: "Reza", needs: "campak" },
      { name: "Hana", needs: "polio" },
    ],
    parent: "Bu Nila",
    parentIs: "ibunya",
  },
  {
    rows: [
      { child: "Citra", parent: "Pak Hendri", vaccine: "polio" },
      { child: "Arif", parent: "Bu Yuni", vaccine: "campak" },
      { child: "Nadia", parent: "Bu Lina", vaccine: "polio" },
    ],
    siblings: [
      { name: "Kirana", needs: "polio" },
      { name: "Farel", needs: "campak" },
    ],
    parent: "Pak Yusuf",
    parentIs: "ayahnya",
  },
  {
    rows: [
      { child: "Fikri", parent: "Bu Ema", vaccine: "campak" },
      { child: "Tiara", parent: "Pak Doni", vaccine: "campak" },
      { child: "Rafi", parent: "Bu Yanti", vaccine: "polio" },
    ],
    siblings: [
      { name: "Laras", needs: "campak" },
      { name: "Vino", needs: "polio" },
    ],
    parent: "Bu Ratna",
    parentIs: "ibunya",
  },
];

export function messageCase(round: number): MessageCase {
  return MESSAGE_CASES[round % MESSAGE_CASES.length];
}

export const EMPTY_ROW: MessageRow = { child: [], parent: [], vaccine: [] };
export const MOST_NEW_ROWS = 3;

export function writeWord(
  rows: readonly MessageRow[],
  at: number,
  column: MessageColumn,
  word: string
): readonly MessageRow[] {
  return rows.map((row, i) =>
    i !== at || row[column].includes(word) ? row : { ...row, [column]: [...row[column], word] }
  );
}

export function eraseWord(
  rows: readonly MessageRow[],
  at: number,
  column: MessageColumn,
  word: string
): readonly MessageRow[] {
  return rows.map((row, i) =>
    i === at ? { ...row, [column]: row[column].filter((other) => other !== word) } : row
  );
}

function holdsOnly(cell: readonly string[], word: string): boolean {
  return cell.length === 1 && cell[0] === word;
}

/** The app takes a row when its cell holds exactly the vaccine, and writes to the parent in that row. */
function isSent(current: MessageCase, row: MessageRow, vaccine: Vaccine): boolean {
  return holdsOnly(row.vaccine, vaccine) && holdsOnly(row.parent, current.parent);
}

/** Only names of the children in the note, and at least one. */
function isClear(current: MessageCase, child: readonly string[]): boolean {
  return child.length > 0 && child.every((word) => current.siblings.some(({ name }) => name === word));
}

/** The row sends the message with which this child comes for its own vaccine. */
function brings(current: MessageCase, row: MessageRow, { name, needs }: MessageCase["siblings"][number]): boolean {
  return isSent(current, row, needs) && isClear(current, row.child) && row.child.includes(name);
}

/** Who gets the message about a vaccine, in the order of the table. */
export function messageReceivers(
  current: MessageCase,
  rows: readonly MessageRow[],
  vaccine: Vaccine
): readonly string[] {
  return [
    ...current.rows.filter((row) => row.vaccine === vaccine).map((row) => row.parent),
    ...rows.filter((row) => isSent(current, row, vaccine)).map(() => current.parent),
  ];
}

export function judgeMessages(current: MessageCase, rows: readonly MessageRow[]): Consequence | null {
  const { siblings, parent } = current;
  const all = current.rows.length + siblings.length;
  const written = rows
    .map((row, i) => ({ row, at: String(i) }))
    .filter(({ row }) => MESSAGE_COLUMNS.some(({ id }) => row[id].length > 0));

  const sent = written.flatMap(({ row, at }) =>
    VACCINES.filter((vaccine) => isSent(current, row, vaccine)).map((vaccine) => ({ child: row.child, vaccine, at }))
  );
  const clear = sent.filter((message) => isClear(current, message.child));
  const unclear = sent.filter((message) => !isClear(current, message.child));
  const crossed = siblings.flatMap(({ name, needs }) =>
    clear
      .filter((message) => message.child.includes(name) && message.vaccine !== needs)
      .map((message) => ({ name, needs, ...message }))
  );
  const rightMessages = (child: MessageCase["siblings"][number]) =>
    written.filter(({ row }) => brings(current, row, child));
  const missing = siblings.filter((child) => rightMessages(child).length === 0);

  if (missing.length > 0) {
    // Two children with the same story share one text
    const stories = new Map<string, { children: string[]; at: string[]; tell: (who: string, they: string) => string }>();
    const story = (key: string, name: string, at: string | null, tell: (who: string, they: string) => string) => {
      const known = stories.get(key) ?? { children: [], at: [], tell };
      known.children.push(name);
      if (at !== null && !known.at.includes(at)) known.at.push(at);
      stories.set(key, known);
    };
    for (const { name, needs } of missing) {
      const wrong = crossed.find((message) => message.name === name);
      const confusing = unclear.find((message) => message.child.includes(name));
      const own = written.filter(({ row }) => row.child.includes(name));
      const line = own.find(({ row }) => row.vaccine.includes(needs)) ?? own[0];
      if (wrong) {
        story(`crossed ${name}`, name, wrong.at, () =>
          `${parent} diminta membawa ${name} untuk vaksin ${wrong.vaccine}, padahal ${name} menunggu ${needs}.`
        );
      } else if (confusing) {
        const text = spoken(confusing.child);
        story(`unclear ${text}`, name, confusing.at, (who) =>
          `${parent} mendapat pesan untuk membawa “${text}” dan tidak mengerti maksudnya, jadi ${who} tidak datang.`
        );
      } else if (!line) {
        story("unwritten", name, null, (who) =>
          `${who} tidak tertulis di kolom Anak, jadi tidak ada pesan yang menyebut namanya.`
        );
      } else if (line.row.vaccine.length === 0) {
        story("no vaccine", name, line.at, (who, they) =>
          `Sel vaksin untuk ${who} kosong, jadi dilewati oleh kedua pesan dan ${they} tidak datang.`
        );
      } else if (!VACCINES.some((vaccine) => holdsOnly(line.row.vaccine, vaccine))) {
        const text = spoken(line.row.vaccine);
        story(`vaccine ${text}`, name, line.at, (who, they) =>
          `Sel “${text}” dilewati oleh kedua pesan. ${parent} tidak mendapat pesan untuk ${who}, jadi ${they} tidak datang.`
        );
      } else if (line.row.parent.length === 0) {
        story("no parent", name, line.at, (who, they) =>
          `Nama orang tua ${who} kosong, jadi pesannya tidak terkirim ke siapa pun dan ${they} tidak datang.`
        );
      } else {
        const text = spoken(line.row.parent);
        story(`parent ${text}`, name, line.at, (who, they) =>
          `Di kolom Orang tua untuk ${who} tertulis “${text}”. Tidak ada orang tua dengan nama itu, jadi pesannya tidak terkirim dan ${they} tidak datang.`
        );
      }
    }
    const told = [...stories.values()];
    return {
      label: `${all - missing.length} dari ${all} anak mendapat vaksinnya.`,
      why: told
        .map(({ children, tell }) => tell(spoken(children), children.length > 1 ? "mereka" : "ia"))
        .join(" "),
      at: told.flatMap(({ at }) => at),
    };
  }

  const label = `Semua ${all} anak datang, tetapi tabelnya belum beres.`;
  if (crossed.length > 0) {
    const [{ name, needs, vaccine, at }] = crossed;
    return { label, why: `${parent} juga diminta membawa ${name} untuk vaksin ${vaccine}, padahal ${name} hanya menunggu ${needs}.`, at: [at] };
  }
  if (unclear.length > 0) {
    const [{ child, at }] = unclear;
    const about = child.length === 0 ? "tanpa nama anak" : `untuk membawa “${spoken(child)}”`;
    return { label, why: `${parent} juga mendapat pesan ${about}, dan tidak mengerti maksudnya.`, at: [at] };
  }
  const twice = siblings.find((child) => rightMessages(child).length > 1);
  if (twice) {
    return {
      label,
      why: `${parent} mendapat pesan yang sama lebih dari sekali, karena ${twice.name} tertulis di lebih dari satu baris.`,
      at: rightMessages(twice).map((message) => message.at),
    };
  }
  const idle = written.filter(({ at }) => !sent.some((message) => message.at === at));
  return idle.length > 0
    ? { label, why: "Ada baris yang tidak menghasilkan pesan untuk siapa pun.", at: idle.map(({ at }) => at) }
    : null;
}

/** About the first story of the result card. The next try brings another note. */
export function messageHint(current: MessageCase, rows: readonly MessageRow[], { at }: Consequence): IlaHint {
  const { siblings, parent, parentIs } = current;
  const both = spoken(siblings.map((child) => child.name));
  const missing = siblings.find((child) => !rows.some((row) => brings(current, row, child)));
  // The first story has a row, unless its child is not written anywhere
  const row = missing && !rows.some(({ child }) => child.includes(missing.name)) ? EMPTY_ROW : rows[Number(at[0])];
  const sent = VACCINES.find((vaccine) => isSent(current, row, vaccine));
  const who = spoken(row.child);

  if (sent && !isClear(current, row.child)) {
    return {
      explain: `Pesannya menyalin isi kolom Anak begitu saja, dan ${
        who === "" ? "di satu baris kolom itu kosong" : `di kolom itu kamu menulis “${who}”`
      }. Di baris ${current.rows[0].child}, nama dan vaksinnya ada di kolom sendiri-sendiri.`,
      ask: "Di catatan berikutnya, kata mana yang masuk kolom Anak, dan mana yang tidak?",
    };
  }
  if (!missing) {
    if (!sent) {
      return {
        explain: `Pesan untuk ${both} sudah terkirim dari baris lain. Baris ke-${current.rows.length + Number(at[0]) + 1} di tabelmu tidak mengirim apa-apa, karena pesan butuh satu vaksin dan satu orang tua di kolomnya.`,
        ask: "Di tabel berikutnya, baris mana yang tidak dibutuhkan pesan mana pun?",
      };
    }
    const own = siblings.filter((child) => row.child.includes(child.name));
    const twice = own.find((child) => child.needs !== sent) ?? own[0];
    return {
      explain: `${twice.name} kamu tulis di lebih dari satu baris, padahal di catatan namanya hanya sekali. Tiap baris yang vaksinnya cocok mengirim pesan sendiri ke ${parent}.`,
      ask: "Di catatan berikutnya, tiap anak cukup ditulis di berapa baris?",
    };
  }

  const { name, needs } = missing;
  const rowsAsk = "Di catatan berikutnya, satu baris cukup untuk berapa anak?";
  const vaccineAsk = "Di catatan berikutnya, vaksin apa yang tertulis setelah nama tiap anak?";
  if (sent) {
    return {
      explain: `Di catatan tertulis “${name} ${needs}”, tetapi di baris ${who} kamu menulis ${sent}. Pesan dikirim menurut tabelmu, dan tidak ada yang mencocokkannya lagi dengan catatan.`,
      ask: row.child.length > 1 ? rowsAsk : vaccineAsk,
    };
  }
  if (row.vaccine.length === 0) {
    return {
      explain: `Di catatan tertulis “${name} ${needs}”, tetapi di tabelmu belum ada baris dengan ${name} di kolom Anak dan ${needs} di kolom Vaksin. Kalau barisnya kurang, tombol “Tambah baris” membuat yang baru.`,
      ask: "Di catatan berikutnya, apakah tiap anak sudah punya baris dengan nama dan vaksinnya?",
    };
  }
  if (!VACCINES.some((vaccine) => holdsOnly(row.vaccine, vaccine))) {
    const shared = siblings.every((child) => row.child.includes(child.name) && row.vaccine.includes(child.needs));
    const example = current.rows.find(({ vaccine }) => vaccine === needs)!.child;
    return {
      explain: `${
        shared ? `${both} kamu tulis di satu baris, jadi sel vaksinnya` : `Di baris ${who}, sel vaksinnya`
      } berisi “${spoken(row.vaccine)}”. Pesan ${needs} hanya mencari sel yang isinya “${needs}” saja, seperti di baris ${example}.`,
      ask: shared ? rowsAsk : vaccineAsk,
    };
  }
  return {
    explain: `Di catatan, “${parentIs} ${parent}” hanya tertulis sekali, untuk ${both}. Di baris ${who}, kolom Orang tua ${
      row.parent.length === 0 ? "kamu biarkan kosong" : `berisi “${spoken(row.parent)}”`
    }. Pesannya hanya membaca baris itu, tidak melihat baris lain.`,
    ask: "Di catatan berikutnya, nama orang tuanya berlaku untuk berapa anak?",
  };
}

/* ---------- Cells of which words can be crossed out (screens 2 and 4) ---------- */

export interface Cell {
  readonly words: readonly string[];
  readonly crossed: readonly number[];
  /** Two values in one cell, written with "dan" between them. */
  readonly pair: boolean;
}

export function cellOf(text: string): Cell {
  const pair = text.includes(" dan ");
  return { words: text === "" ? [] : text.split(pair ? " dan " : " "), crossed: [], pair };
}

/** Crossing out a second time brings the word back. */
export function crossWord(cell: Cell, word: number): Cell {
  const crossed = cell.crossed.includes(word)
    ? cell.crossed.filter((other) => other !== word)
    : [...cell.crossed, word];
  return { ...cell, crossed };
}

/** What still counts as written in the cell. */
export function cellText(cell: Cell): string {
  return cell.words.filter((_, i) => !cell.crossed.includes(i)).join(cell.pair ? " dan " : " ");
}

const isNumber = (text: string) => /^\d+$/.test(text);

/** Adds like a spreadsheet: a cell with anything but a number is passed over, without a warning. */
export function sheetTotal(cells: readonly Cell[]): number {
  return cells
    .map(cellText)
    .filter(isNumber)
    .reduce((sum, text) => sum + Number(text), 0);
}

/* ---------- Screen 2: words between the numbers ---------- */

export interface OrderCase {
  readonly rows: readonly { readonly posyandu: string; readonly children: number; readonly text: string }[];
}

export const ORDER_CASES: readonly OrderCase[] = [
  {
    rows: [
      { posyandu: "Melati", children: 12, text: "12" },
      { posyandu: "Mawar", children: 9, text: "9 anak" },
      { posyandu: "Kenanga", children: 8, text: "8" },
      { posyandu: "Anggrek", children: 11, text: "11 anak" },
    ],
  },
  {
    rows: [
      { posyandu: "Dahlia", children: 6, text: "6 anak" },
      { posyandu: "Cempaka", children: 14, text: "14" },
      { posyandu: "Teratai", children: 10, text: "10 anak" },
      { posyandu: "Seroja", children: 5, text: "5" },
    ],
  },
  {
    rows: [
      { posyandu: "Flamboyan", children: 6, text: "6" },
      { posyandu: "Bougenvil", children: 13, text: "13 anak" },
      { posyandu: "Tulip", children: 7, text: "7 anak" },
      { posyandu: "Kamboja", children: 4, text: "4" },
    ],
  },
];

export function orderCase(round: number): OrderCase {
  return ORDER_CASES[round % ORDER_CASES.length];
}

export function orderCells(current: OrderCase): readonly Cell[] {
  return current.rows.map((row) => cellOf(row.text));
}

export function childrenIn(current: OrderCase): number {
  return current.rows.reduce((sum, row) => sum + row.children, 0);
}

export function judgeOrder(current: OrderCase, cells: readonly Cell[], order: number): Consequence | null {
  const children = childrenIn(current);
  if (order === children) return null;
  const label =
    order < children ? `${children - order} anak tidak kebagian makanan.` : `${order - children} porsi tidak ada yang makan.`;
  if (order !== sheetTotal(cells)) {
    return {
      label,
      why: `Anaknya ${spoken(current.rows.map((row) => String(row.children)))}, semuanya ${children}.`,
      at: [],
    };
  }
  const lost = cells.map((cell) => cell.crossed.includes(0));
  const passed = cells.map((cell, i) => !lost[i] && !isNumber(cellText(cell)));
  const parts: string[] = [];
  if (passed.includes(true)) {
    const texts = cells.filter((_, i) => passed[i]).map((cell) => `“${cellText(cell)}”`);
    parts.push(`Sel ${spoken(texts)} berisi kata, jadi tidak ikut dijumlah. Tabelnya tidak memberi peringatan.`);
  }
  if (lost.includes(true)) {
    parts.push(`Angka ${spoken(cells.filter((_, i) => lost[i]).map((cell) => cell.words[0]))} kamu coret, jadi tidak ikut dijumlah.`);
  }
  return {
    label,
    why: parts.join(" "),
    at: current.rows.filter((_, i) => passed[i] || lost[i]).map((row) => row.posyandu),
  };
}

/** Which rows are in the total of the table. The next try brings another table. */
export function orderHint({ rows }: OrderCase, cells: readonly Cell[], order: number): IlaHint {
  const total = sheetTotal(cells);
  const counted = rows.filter((_, i) => isNumber(cellText(cells[i])));
  const others = rows.filter((row) => !counted.includes(row));
  const ask = "Di tabel berikutnya, baris mana yang belum masuk ke total?";
  if (others.length === 0) {
    return {
      explain: `Setelah kamu mencoret katanya, semua sel tinggal berisi angka dan totalnya sudah ${total}. Kamu memesan ${order}, jadi angka itu bukan dari total.`,
      ask,
    };
  }
  const crossed = others.every(({ posyandu }) => cells[rows.findIndex((row) => row.posyandu === posyandu)].crossed.includes(0));
  if (order === total && crossed) {
    const [{ posyandu, children }] = others;
    return {
      explain: `Di baris ${posyandu} kamu mencoret ${children}, jadi angkanya tidak ada lagi di sel itu. Kamu memesan ${order} menurut total, padahal ${children} anak di ${posyandu} tetap mau makan.`,
      ask: "Di tabel berikutnya, mana yang dibutuhkan total: angkanya atau katanya?",
    };
  }
  const inTotal =
    counted.length === 0
      ? "Total itu belum memuat satu baris pun."
      : `Total itu baru ${counted.map(({ children }) => children).join(" + ")}, dari ${spoken(counted.map(({ posyandu }) => posyandu))}.`;
  return {
    explain:
      order === total
        ? `Kamu memesan ${order}, sama dengan total di tabel. ${inTotal} ${spoken(others.map(({ posyandu, children }) => `${posyandu} dengan ${children} anak`))} belum masuk.`
        : `Kamu memesan ${order}, sedangkan total di tabel menunjukkan ${total}. ${inTotal} Kalau ${spoken(others.map(({ posyandu, children }) => `${children} dari ${posyandu}`))} ikut, jadinya ${rows.reduce((sum, { children }) => sum + children, 0)}.`,
    ask,
  };
}

/* ---------- Screen 3: every row complete by itself ---------- */

export interface AgeRow {
  readonly child: string;
  readonly months: number;
  /** Where the child belongs; written in the table only for the first child of each posyandu. */
  readonly posyandu: string;
  readonly written: boolean;
}

function ageCase(groups: Readonly<Record<string, Readonly<Record<string, number>>>>): readonly AgeRow[] {
  return Object.entries(groups).flatMap(([posyandu, children]) =>
    Object.entries(children).map(([child, months], i) => ({ child, months, posyandu, written: i === 0 }))
  );
}

export const AGE_CASES: readonly (readonly AgeRow[])[] = [
  ageCase({ Melati: { Zahra: 14, Ilham: 9, Salsa: 20 }, Mawar: { Gilang: 11, Putri: 7 } }),
  ageCase({ Kenanga: { Alif: 16, Tika: 8 }, Anggrek: { Rafa: 12, Sinta: 6, Yoga: 19 } }),
  ageCase({ Dahlia: { Bayu: 10, Cinta: 18, Denis: 5 }, Cempaka: { Elsa: 13, Fahmi: 8 } }),
];

export function agesCase(round: number): readonly AgeRow[] {
  return AGE_CASES[round % AGE_CASES.length];
}

export function youngestFirst(rows: readonly AgeRow[]): readonly AgeRow[] {
  return [...rows].sort((a, b) => a.months - b.months);
}

/** The posyandu that the learner wrote into an empty cell, by child. */
export type Filled = Readonly<Record<string, string>>;

export function judgeCards(rows: readonly AgeRow[], filled: Filled): Consequence | null {
  const open = rows.filter((row) => !row.written);
  const without = open.filter((row) => !filled[row.child]);
  const astray = open.filter((row) => filled[row.child] && filled[row.child] !== row.posyandu);
  if (without.length === 0 && astray.length === 0) return null;
  const parts = astray.map(
    (row) => `Kartu ${row.child} sampai di ${filled[row.child]}, padahal ia terdaftar di ${row.posyandu}.`
  );
  if (without.length > 0) {
    parts.push("Sel kosong tadi berarti “sama dengan atasnya”. Setelah diurutkan, urutan barisnya berubah dan artinya hilang.");
  }
  return {
    label:
      without.length > 0
        ? `${without.length} dari ${rows.length} kartu tidak punya alamat.`
        : `${astray.length} dari ${rows.length} kartu sampai di posyandu lain.`,
    why: parts.join(" "),
    at: [...without, ...astray].map((row) => row.child),
  };
}

/** About one child: an empty cell first, as the result card does. The next try brings other children. */
export function cardHint(rows: readonly AgeRow[], filled: Filled): IlaHint {
  const sorted = youngestFirst(rows);
  const above = (order: readonly AgeRow[], row: AgeRow): AgeRow | undefined => order[order.indexOf(row) - 1];
  const empty = rows.filter((row) => !row.written && !filled[row.child]);
  if (empty.length > 0) {
    // A child that ended up below somebody of the other posyandu shows it best
    const row = empty.find((one) => above(sorted, one) && above(sorted, one)?.posyandu !== one.posyandu) ?? empty[0];
    const { child, posyandu } = row;
    const after = above(sorted, row);
    const story =
      after?.posyandu === posyandu
        ? `Di atasnya kebetulan masih ada ${after.child} dari ${posyandu}, tetapi alamat kartu hanya dibaca dari baris ${child}.`
        : `Sebelum diurutkan, di atasnya ada ${above(rows, row)?.child} dari ${posyandu}. Setelah diurutkan, ${
            after ? `di atasnya ada ${after.child}, dan ${after.child} bukan anak ${posyandu}` : "di atasnya tidak ada siapa-siapa"
          }.`;
    return {
      explain: `Di baris ${child}, kolom Posyandu kamu biarkan kosong. ${story}`,
      ask: "Di tabel berikutnya, baris siapa yang tidak menyebut posyandunya sendiri?",
    };
  }
  const { child, posyandu } = rows.find((row) => !row.written && filled[row.child] !== row.posyandu)!;
  const other = filled[child];
  const headOf = (place: string) => rows.findIndex((row) => row.posyandu === place);
  return {
    explain: `Di baris ${child} kamu menulis ${other}. Di urutan awal, nama posyandu terdekat di atas ${child} itu ${posyandu}, di baris ${rows[headOf(posyandu)].child}. ${other} ${
      headOf(other) > headOf(posyandu) ? "baru muncul di bawahnya" : "ada lebih jauh di atas"
    }.`,
    ask: "Di tabel berikutnya, sebelum diurutkan, posyandu mana yang terdekat di atas tiap sel kosong?",
  };
}

/* ---------- Screen 4: one table, three people who use it ---------- */

export interface Kader {
  readonly posyandu: string;
  readonly name: string;
  readonly children: number;
}

export type KaderColumn = "posyandu" | "kader" | "children";
export const KADER_COLUMNS: readonly { readonly id: KaderColumn; readonly name: string }[] = [
  { id: "posyandu", name: "Posyandu" },
  { id: "kader", name: "Kader" },
  { id: "children", name: "Jumlah anak" },
];

export interface KaderRow extends Readonly<Record<KaderColumn, Cell>> {
  readonly id: string;
  readonly isCopy: boolean;
}

export interface KaderCase {
  readonly texts: readonly (readonly [posyandu: string, kader: string, children: string])[];
  /** Who there really is. */
  readonly kaders: readonly Kader[];
}

export const KADER_CASES: readonly KaderCase[] = [
  {
    texts: [
      ["Melati", "Rina", "7"],
      ["", "Yanti", "5 anak"],
      ["Mawar", "Dewi dan Siska", "6 dan 4"],
      ["Kenanga", "Nur Aini", "8"],
    ],
    kaders: [
      { posyandu: "Melati", name: "Rina", children: 7 },
      { posyandu: "Melati", name: "Yanti", children: 5 },
      { posyandu: "Mawar", name: "Dewi", children: 6 },
      { posyandu: "Mawar", name: "Siska", children: 4 },
      { posyandu: "Kenanga", name: "Nur Aini", children: 8 },
    ],
  },
  {
    texts: [
      ["Anggrek", "Lila dan Wati", "4 dan 6"],
      ["Dahlia", "Siti Aminah", "9"],
      ["", "Erna", "5"],
      ["Cempaka", "Yuli", "8 anak"],
    ],
    kaders: [
      { posyandu: "Anggrek", name: "Lila", children: 4 },
      { posyandu: "Anggrek", name: "Wati", children: 6 },
      { posyandu: "Dahlia", name: "Siti Aminah", children: 9 },
      { posyandu: "Dahlia", name: "Erna", children: 5 },
      { posyandu: "Cempaka", name: "Yuli", children: 8 },
    ],
  },
  {
    texts: [
      ["Teratai", "Mira", "9 anak"],
      ["Tulip", "Ani dan Reni", "5 dan 7"],
      ["Seroja", "Sri Rahayu", "4"],
      ["", "Tuti", "3"],
    ],
    kaders: [
      { posyandu: "Teratai", name: "Mira", children: 9 },
      { posyandu: "Tulip", name: "Ani", children: 5 },
      { posyandu: "Tulip", name: "Reni", children: 7 },
      { posyandu: "Seroja", name: "Sri Rahayu", children: 4 },
      { posyandu: "Seroja", name: "Tuti", children: 3 },
    ],
  },
];

export function kaderCase(round: number): KaderCase {
  return KADER_CASES[round % KADER_CASES.length];
}

export function kaderRows(current: KaderCase): readonly KaderRow[] {
  return current.texts.map(([posyandu, kader, children], i) => ({
    id: `r${i + 1}`,
    isCopy: false,
    posyandu: cellOf(posyandu),
    kader: cellOf(kader),
    children: cellOf(children),
  }));
}

export function posyandusIn(current: KaderCase): readonly string[] {
  return [...new Set(current.kaders.map((kader) => kader.posyandu))];
}

export function changeCell(
  rows: readonly KaderRow[],
  id: string,
  column: KaderColumn,
  change: (cell: Cell) => Cell
): readonly KaderRow[] {
  return rows.map((row) => (row.id === id ? { ...row, [column]: change(row[column]) } : row));
}

const copyId = (id: string) => `${id}-copy`;

export function hasCopy(rows: readonly KaderRow[], id: string): boolean {
  return rows.some((row) => row.id === copyId(id));
}

/** A second row with the same content, right below. One per row. */
export function copyRow(rows: readonly KaderRow[], id: string): readonly KaderRow[] {
  if (hasCopy(rows, id)) return rows;
  return rows.flatMap((row) => (row.id === id ? [row, { ...row, id: copyId(id), isCopy: true }] : [row]));
}

export interface Use {
  readonly id: "cards" | "meals" | "tools";
  readonly fine: boolean;
  readonly result: string;
  readonly why: string;
}

/** "Dewi dan Siska" are two kaders; "Nur" and "Aini" are parts of the name of one. */
function isPart(name: string, kader: Kader): boolean {
  return kader.name.includes(" ") && kader.name.split(" ").includes(name);
}

/** What the three people make of the table: a name card and a parcel per row, a meal per counted child. */
export function usesOf(current: KaderCase, table: readonly KaderRow[]): readonly Use[] {
  const { kaders } = current;
  const rows = table
    .map((row) => ({ posyandu: cellText(row.posyandu), name: cellText(row.kader), children: cellText(row.children) }))
    .filter((row) => row.posyandu !== "" || row.name !== "" || row.children !== "");
  const whoIs = (name: string) =>
    kaders.filter((kader) => name.split(" dan ").includes(kader.name) || isPart(name, kader));

  const cardProblems: string[] = [];
  for (const kader of kaders) {
    const own = rows.filter((row) => row.name === kader.name).length;
    const parts = [...new Set(rows.map((row) => row.name).filter((name) => isPart(name, kader)))];
    if (own > 1) cardProblems.push(`${kader.name} mendapat dua kartu.`);
    if (parts.length > 1) {
      cardProblems.push(`Ada kartu untuk “${parts[0]}” dan untuk “${parts[1]}”, dua orang yang tidak ada. Yang ada hanya ${kader.name}.`);
    } else if (parts.length === 1) {
      cardProblems.push(`Ada kartu bertulis “${parts[0]}”, padahal namanya ${kader.name}.`);
    }
    if (!rows.some((row) => whoIs(row.name).includes(kader))) cardProblems.push(`${kader.name} tidak mendapat kartu.`);
  }
  const shared = rows.find((row) => row.name.includes(" dan "));
  if (shared) cardProblems.unshift(`Ada kartu bertulis “${shared.name}”, padahal mereka dua orang.`);
  if (rows.some((row) => row.name === "")) cardProblems.push("Ada kartu yang tercetak tanpa nama.");

  const needed = kaders.reduce((sum, kader) => sum + kader.children, 0);
  const meals = sheetTotal(table.map((row) => row.children));
  const passed = [...new Set(rows.map((row) => row.children).filter((text) => text !== "" && !isNumber(text)))];
  let mealProblem = "";
  if (meals > needed) mealProblem = "Ada anak yang terhitung dua kali.";
  else if (meals < needed && passed.length > 0) {
    mealProblem = `Sel ${spoken(passed.map((text) => `“${text}”`))} tidak ikut dijumlah.`;
  } else if (meals < needed) mealProblem = "Ada angka yang ikut tercoret.";

  const toolProblems = rows.flatMap((row) => {
    const parcel = row.name === "" ? "Paket tanpa nama" : `Paket untuk ${row.name}`;
    const who = whoIs(row.name);
    if (row.posyandu === "") return [`${parcel} tidak punya alamat.`];
    if (who.length > 0 && who[0].posyandu !== row.posyandu) {
      return [`${parcel} sampai di ${row.posyandu}, padahal seharusnya ke ${who[0].posyandu}.`];
    }
    if (row.children === "") return [`${parcel} kosong, karena jumlah anaknya tidak tertulis.`];
    if (who.length === 1 && isNumber(row.children) && Number(row.children) !== who[0].children) {
      return [`${parcel} cukup untuk ${row.children} anak, padahal anaknya ${who[0].children}.`];
    }
    return [];
  });

  return [
    {
      id: "cards",
      fine: cardProblems.length === 0,
      result: `${rows.length} kartu nama untuk ${kaders.length} kader`,
      why: cardProblems.slice(0, 2).join(" "),
    },
    { id: "meals", fine: mealProblem === "", result: `${meals} porsi untuk ${needed} anak`, why: mealProblem },
    {
      id: "tools",
      fine: toolProblems.length === 0,
      result: toolProblems.length === 0 ? "Semua paket alat sampai" : "Ada paket alat yang bermasalah",
      why: toolProblems.slice(0, 2).join(" "),
    },
  ];
}

/** About the first of the three results that is not fine. The next try brings another table. */
export function kaderHint(current: KaderCase, table: readonly KaderRow[]): IlaHint {
  const { kaders, texts } = current;
  const names = table.map((row) => cellText(row.kader));
  const [, pairNames, pairFigures] = texts.find(([, kader]) => kader.includes(" dan "))!;
  const [first, second] = pairNames.split(" dan ");
  const partners = new Map([[first, second], [second, first]]);
  const leftAsk = "Di tabel berikutnya, apa yang tersisa di tiap sel setelah kamu mencoret?";
  const ownRowAsk = "Di tabel berikutnya, siapa yang belum punya baris sendiri?";

  // The name cards: one for every row
  const shared = table.find((_, i) => names[i] === pairNames);
  if (shared) {
    return {
      explain: `Kamu membiarkan “${pairNames}” di satu baris. Satu baris menjadi satu kartu nama.${
        cellText(shared.children) === pairFigures ? ` Total juga melewati “${pairFigures}”, karena isinya bukan satu angka.` : ""
      }`,
      ask: "Di tabel berikutnya, baris mana yang berisi lebih dari satu orang?",
    };
  }
  for (const kader of kaders) {
    const partner = partners.get(kader.name);
    const parts = [...new Set(names.filter((name) => isPart(name, kader)))];
    const own = names.filter((name) => name === kader.name).length;
    if (own > 1) {
      return {
        explain: `Kamu menyalin satu baris, dan di kedua barisnya sekarang tertulis ${kader.name}. Satu baris menjadi satu kartu nama. ${
          partner ? `${partner}, yang tadinya sebaris dengan ${kader.name}, tidak tertulis lagi.` : "Salinan berguna untuk baris yang berisi dua orang."
        }`,
        ask: partner ? ownRowAsk : "Di tabel berikutnya, baris mana yang memang perlu disalin?",
      };
    }
    if (parts.length > 0) {
      const pieces = parts.map((part) => `“${part}”`);
      return {
        explain: `${
          parts.length > 1 ? `“${kader.name}” kamu pisah menjadi ${spoken(pieces)}` : `Dari “${kader.name}” kamu hanya menyisakan ${pieces[0]}`
        }. Barisnya tadi hanya punya satu angka, ${kader.children}, jadi orangnya juga satu. “${pairNames}” berbeda: angkanya dua, “${pairFigures}”.`,
        ask: "Di tabel berikutnya, nama mana yang milik satu orang, dan mana yang dua?",
      };
    }
    if (own === 0) {
      return {
        explain: `Kamu mencoret ${kader.name}, dan tidak ada baris lain dengan namanya. ${
          partner
            ? `Ia tadinya sebaris dengan ${partner}. Tombol di ujung baris bisa membuat salinan sebelum kamu mencoret.`
            : "Di barisnya hanya ada satu orang, jadi tidak ada nama lain yang tersisa."
        }`,
        ask: partner ? ownRowAsk : leftAsk,
      };
    }
  }

  // From here every kader has one row; only rows without a name can be too many
  const rows = table.flatMap((row, i) => {
    const kader = kaders.find(({ name }) => name === names[i]);
    return kader ? [{ kader, cell: row.posyandu, posyandu: cellText(row.posyandu), children: cellText(row.children) }] : [];
  });
  if (table.some((row, i) => names[i] === "" && cellText(row.posyandu) + cellText(row.children) !== "")) {
    return {
      explain: "Semua nama di satu baris kamu coret, tetapi isi lainnya masih ada. Satu baris menjadi satu kartu nama, jadi baris itu juga mendapat kartu.",
      ask: leftAsk,
    };
  }

  // The meals: every figure on its own
  const eaten = sheetTotal(table.map((row) => row.children));
  const needed = kaders.reduce((sum, { children }) => sum + children, 0);
  const differs = ({ kader, children }: (typeof rows)[number]) => children !== String(kader.children);
  const uncounted = ({ children }: (typeof rows)[number]) => !isNumber(children);
  let wrong = rows.find((row) => row.posyandu !== row.kader.posyandu || differs(row))!;
  if (eaten > needed) wrong = rows.find(({ kader, children }) => Number(children) > kader.children)!;
  else if (eaten < needed) {
    wrong = rows.find((row) => uncounted(row) && row.children !== "") ?? rows.find(uncounted) ?? rows.find(differs)!;
  }
  const { kader, cell, posyandu, children } = wrong;
  const { name } = kader;
  if (eaten !== needed || posyandu === kader.posyandu) {
    if (/\d/.test(children)) {
      if (isNumber(children)) {
        const [firstFigure, secondFigure] = pairFigures.split(" dan ");
        return {
          explain: `Baris aslinya berisi “${pairNames}” dan “${pairFigures}”. Urutannya sama, jadi ${firstFigure} milik ${first} dan ${secondFigure} milik ${second}. Di tabelmu ${name} mendapat ${children}.`,
          ask: "Di tabel berikutnya, angka mana yang milik nama pertama?",
        };
      }
      return {
        explain: `Di baris ${name} masih tertulis “${children}”, dan total hanya menjumlah sel yang isinya satu angka. ${
          children === pairFigures ? "Di sana ada angka milik dua orang." : "Kata “anak” sudah ada di judul kolomnya."
        }`,
        ask: "Di tabel berikutnya, sel jumlah anak mana yang isinya bukan satu angka saja?",
      };
    }
    const word = texts.find(([, , text]) => text.includes("anak"))![2];
    return {
      explain: `Di baris ${name} kamu mencoret ${kader.children}, jadi jumlah anaknya hilang dari tabel. Yang mengganggu total hanya katanya, seperti “anak” di “${word}”.`,
      ask: leftAsk,
    };
  }

  // The parcels: every row with its own address
  const at = texts.findIndex(([, text]) => text.includes(name));
  const wasEmpty = texts[at][0] === "";
  let explain = `Di baris ${name} kamu menulis ${posyandu}. ${
    wasEmpty
      ? `Selnya tadinya kosong, dan nama posyandu terdekat di atasnya ${kader.posyandu}, di baris ${texts[at - 1][1]}.`
      : `Waktu tabelnya datang, di sel itu tertulis ${kader.posyandu}.`
  }`;
  if (posyandu === "") {
    explain =
      cell.words.length === 0
        ? `Di baris ${name}, kolom Posyandu kamu biarkan kosong. Di atasnya memang ada ${kader.posyandu}, tetapi alamat paket hanya dibaca dari baris ${name}.`
        : `Di baris ${name} kamu mencoret ${cell.words.join(" ")}, jadi kolom Posyandu kosong. Alamat paket hanya dibaca dari baris ${name}.`;
  }
  return { explain, ask: "Di tabel berikutnya, baris siapa yang belum menyebut posyandunya sendiri?" };
}
