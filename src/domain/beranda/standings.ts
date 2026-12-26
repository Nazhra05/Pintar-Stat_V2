/** What the agents of an OPD did this month. */
export interface OpdMonth {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly agents: number;
  /** Langkah finished by all of them together. */
  readonly done: number;
  /** When the last of these was finished: the moment the OPD reached its score. */
  readonly lastAt: number | null;
}

export interface OpdStanding extends OpdMonth {
  /** Langkah per agent. A placeholder until the BPS ranking weights exist (FR-04). */
  readonly score: number;
  /** Null while nobody of the OPD has finished a Langkah this month. */
  readonly rank: number | null;
}

/** The highest score first; with the same score, the OPD that reached it first. */
export function rankOpds(opds: readonly OpdMonth[]): readonly OpdStanding[] {
  return opds
    .map((opd) => ({ ...opd, score: opd.agents === 0 ? 0 : opd.done / opd.agents }))
    .sort((a, b) => b.score - a.score || (a.lastAt ?? 0) - (b.lastAt ?? 0) || a.name.localeCompare(b.name, "en"))
    .map((opd, i) => ({ ...opd, rank: opd.score > 0 ? i + 1 : null }));
}

export interface Chase {
  readonly own: OpdStanding;
  /** The OPD right above; null at the top, or when nobody has begun. */
  readonly ahead: OpdStanding | null;
  /** How many Langkah more bring the own OPD past it. An equal score is not enough: the other was first. */
  readonly steps: number;
}

export function chase(standings: readonly OpdStanding[], opdId: string): Chase | null {
  const own = standings.find(({ id }) => id === opdId);
  if (!own) return null;
  const ahead = standings.filter(({ rank }) => rank !== null && rank < (own.rank ?? Infinity)).at(-1) ?? null;
  return { own, ahead, steps: ahead ? Math.floor((ahead.done * own.agents) / ahead.agents) - own.done + 1 : 1 };
}
