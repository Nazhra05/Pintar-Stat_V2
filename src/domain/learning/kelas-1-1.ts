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
  const names = siblings.map((child) => child.name);
  const all = current.rows.length + siblings.length;
  const written = rows
    .map((row, i) => ({ row, at: String(i) }))
    .filter(({ row }) => MESSAGE_COLUMNS.some(({ id }) => row[id].length > 0));

  const sent = written.flatMap(({ row, at }) =>
    VACCINES.filter((vaccine) => isSent(current, row, vaccine)).map((vaccine) => ({ child: row.child, vaccine, at }))
  );
  const isClear = (child: readonly string[]) => child.length > 0 && child.every((word) => names.includes(word));
  const clear = sent.filter((message) => isClear(message.child));
  const unclear = sent.filter((message) => !isClear(message.child));
  const crossed = siblings.flatMap(({ name, needs }) =>
    clear
      .filter((message) => message.child.includes(name) && message.vaccine !== needs)
      .map((message) => ({ name, needs, ...message }))
  );
  const rightMessages = ({ name, needs }: MessageCase["siblings"][number]) =>
    clear.filter((message) => message.child.includes(name) && message.vaccine === needs);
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

/** What the three people make of the table: a name card and a parcel per row, a meal per counted child. */
export function usesOf(current: KaderCase, table: readonly KaderRow[]): readonly Use[] {
  const { kaders } = current;
  const rows = table
    .map((row) => ({ posyandu: cellText(row.posyandu), name: cellText(row.kader), children: cellText(row.children) }))
    .filter((row) => row.posyandu !== "" || row.name !== "" || row.children !== "");
  // "Dewi dan Siska" are two kaders; "Nur" and "Aini" are parts of the name of one
  const isPart = (name: string, kader: Kader) => kader.name.includes(" ") && kader.name.split(" ").includes(name);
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
