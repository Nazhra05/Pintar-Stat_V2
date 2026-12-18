// Numbers as Indonesian Excel shows them: a dot for thousands and a comma for decimals.
export function parseIdNumber(text: string): number | null {
  const t = text.trim();
  if (!/^-?(\d{1,3}(\.\d{3})+|\d+)(,\d+)?$/.test(t)) return null;
  return Number(t.replace(/\./g, "").replace(",", "."));
}
