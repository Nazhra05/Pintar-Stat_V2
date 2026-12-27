/** A rule with gaps: text and gaps after each other. A gap holds the word that belongs there. */
export type RulePart = { readonly text: string } | { readonly gap: number; readonly word: string };

/** Cuts the words out of the rule, where each stands at most once. One that is not in it is there to be left over. */
export function cutRule(rule: string, words: readonly string[]): readonly RulePart[] {
  const found = words.filter((word) => rule.includes(word)).sort((a, b) => rule.indexOf(a) - rule.indexOf(b));
  const parts: RulePart[] = [];
  let from = 0;
  found.forEach((word, gap) => {
    const at = rule.indexOf(word, from);
    if (at > from) parts.push({ text: rule.slice(from, at) });
    parts.push({ gap, word });
    from = at + word.length;
  });
  parts.push({ text: rule.slice(from) });
  return parts;
}

/** The word in each gap, null while it is empty. */
export type Filled = readonly (string | null)[];

/** Into the given gap, or the first empty one. A word that lay there goes back; one from another gap leaves it. */
export function putWord(filled: Filled, word: string, gap: number | null): Filled {
  const at = gap ?? filled.indexOf(null);
  if (at < 0) return filled;
  return filled.map((held, i) => (i === at ? word : held === word ? null : held));
}

/** Null until every gap is filled, so that a single word never tells whether it is right. */
export function ruleHolds(parts: readonly RulePart[], filled: Filled): boolean | null {
  if (filled.includes(null)) return null;
  return parts.every((part) => !("gap" in part) || filled[part.gap] === part.word);
}
