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
