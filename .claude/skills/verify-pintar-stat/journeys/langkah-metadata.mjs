// ROMANTIK beside metadata: 8.1 from the first screen to its summary. Run from `up --state course-done`.
export default async function meta({ page, expect, step, shot }) {
  const btn = (n) => page.getByRole("button", { name: n, exact: true });
  const wide = async (at) => { const o = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); step(`${at}: page overflow ${o}`); expect(o).toBeLessThanOrEqual(0); };
  step("8.1 from the start"); await page.goto("/belajar/kelas-8/langkah-1"); await page.waitForLoadState("networkidle");
  const route = async (t, r) => page.locator(".k81-activity-card", { hasText: t }).getByRole("button", { name: r }).click();
  await route("Puskesmas", /Internal/); await expect(page.getByText("Belum tepat.")).toBeVisible();
  await route("Puskesmas", /BPS/); await route("Kopi", /BPS/); await route("Daftar hadir", /Internal/); await route("inventaris", /Internal/); await btn("Lanjut").click();
  await page.getByRole("radio", { name: /^Sebelum pengumpulan/ }).click(); await btn("Periksa").click(); await btn("Lanjut").click();
  for (const t of ["Cek duplikasi", "Walidata memeriksa", "BPS memeriksa", "Jalankan survei"]) await page.locator(".k81-stage-tile", { hasText: t }).click();
  await btn("Lanjut").click();
  await page.getByRole("radio", { name: "BPS Provinsi Sumatera Barat" }).click(); await btn("Periksa").click(); await btn("Lanjut").click();
  await page.waitForTimeout(600); await wide("8.1 s5"); await shot("81-s5", { fullPage: false });
  await route("jadwal sebenarnya", "ROMANTIK"); await expect(page.getByRole("region", { name: "Penjelasan" })).toBeVisible();
  await route("jadwal sebenarnya", "Metadata"); await route("memeriksa metode", "ROMANTIK"); await route("survei serupa", "ROMANTIK"); await expect(btn("Lihat ringkasan")).toBeDisabled(); await route("arti setiap kolom", "Metadata");
  await page.waitForTimeout(400); await shot("81-s5-done", { fullPage: false });
  await btn("Lihat ringkasan").click(); await expect(page.getByText("Rekomendasi Kegiatan Statistik dan ROMANTIK")).toBeVisible(); await page.waitForTimeout(400); await shot("81-summary", { fullPage: false });
}
