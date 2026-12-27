import type { OpdKind } from "@/domain/account/registration";

export const NAV_ITEMS = [
  { key: "beranda", label: "Beranda", href: "/beranda" },
  { key: "belajar", label: "Belajar", href: "/belajar" },
  { key: "pustaka", label: "Pustaka", href: "/pustaka" },
  { key: "peringkat", label: "Peringkat", href: "/peringkat" },
  { key: "profil", label: "Profil", href: "/profil" },
] as const;

export type NavItem = (typeof NAV_ITEMS)[number];
export type NavKey = NavItem["key"];

export function initialsOf(fullName: string): string {
  return fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

// OPD name without the regency suffix every OPD shares.
export function shortOpdName(name: string): string {
  return name.replace(/ Kabupaten Solok Selatan$/, "");
}

/** Below a name or a Gelar: only somebody of an OPD is an agent. */
export function originLine(kind: OpdKind, name: string): string {
  return kind === "opd" ? `Agen Statistik Sektoral ${shortOpdName(name)}` : name;
}

/** For the podium, where a third of a phone has to hold it: a long name ends after its first field. */
export function briefOpdName(name: string): string {
  const short = shortOpdName(name);
  return short.length <= 35 ? short : short.split(/, | dan /)[0];
}
