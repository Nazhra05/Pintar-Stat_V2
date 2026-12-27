/** What the agents of an OPD have finished so far. */
export interface OpdProgress {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly agents: number;
  /** Langkah finished by all of them together. */
  readonly done: number;
  /** When the last of these was finished: the moment the OPD reached its score. */
  readonly lastAt: number | null;
}

export interface OpdStanding extends OpdProgress {
  /** Langkah per agent. A placeholder until the BPS ranking weights exist (FR-04). */
  readonly score: number;
  /** Null while nobody of the OPD has finished a Langkah. */
  readonly rank: number | null;
}

/** The highest score first; with the same score, the OPD that reached it first. */
export function rankOpds(opds: readonly OpdProgress[]): readonly OpdStanding[] {
  return opds
    .map((opd) => ({ ...opd, score: opd.agents === 0 ? 0 : opd.done / opd.agents }))
    .sort((a, b) => b.score - a.score || (a.lastAt ?? 0) - (b.lastAt ?? 0) || a.name.localeCompare(b.name, "en"))
    .map((opd, i) => ({ ...opd, rank: opd.score > 0 ? i + 1 : null }));
}

export interface Chase {
  readonly own: OpdStanding;
  /** The OPD right above; null at the top, or when nobody has begun. */
  readonly ahead: OpdStanding | null;
  /** How many Langkah the agents of the own OPD have not finished yet, all together. */
  readonly left: number;
  /**
   * How many Langkah more bring the own OPD past it. An equal score is not enough: the other was first.
   * Null when more are needed than are left.
   */
  readonly steps: number | null;
}

/** `langkah`: how many there are for each agent. */
export function chase(standings: readonly OpdStanding[], opdId: string, langkah: number): Chase | null {
  const own = standings.find(({ id }) => id === opdId);
  if (!own) return null;
  const ahead = standings.filter(({ rank }) => rank !== null && rank < (own.rank ?? Infinity)).at(-1) ?? null;
  const steps = ahead ? Math.floor((ahead.done * own.agents) / ahead.agents) - own.done + 1 : 1;
  const left = own.agents * langkah - own.done;
  return { own, ahead, left, steps: steps > left ? null : steps };
}
