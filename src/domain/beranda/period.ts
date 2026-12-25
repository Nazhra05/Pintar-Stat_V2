export const MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

export function periodOf(now: Date): { monthName: string; daysLeft: number; daysInMonth: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    timeZone: "Asia/Jakarta",
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const year = get("year");
  const month = get("month");
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return { monthName: MONTHS[month - 1], daysLeft: daysInMonth - get("day") + 1, daysInMonth };
}
