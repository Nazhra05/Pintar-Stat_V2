// Kelas 8: 8.1 (two kabupaten), 8.2 (evidence, review before update) and 8.3 (the last case).
// Run from `up --state course-done`.
export default async function kelas8({ page, expect, step, shot }) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const btn = (name) => page.getByRole("button", { name, exact: true });
  const see = async (name) => {
    await page.waitForTimeout(250);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), name).toBeLessThanOrEqual(0);
    await shot(name, { fullPage: false });
  };
  const open = async (langkah) => {
    step(`8.${langkah}`);
    await page.goto(`/belajar/kelas-8/langkah-${langkah}`);
    await page.waitForLoadState("networkidle");
  };
  const wrong = async (name) => {
    await page.getByRole("radio", { name }).click();
    await btn("Periksa").click();
    await expect(page.getByText("Belum tepat.")).toBeVisible();
    await expect(page.getByRole("region", { name: "Penjelasan" })).toBeVisible();
    await btn("Coba lagi").click();
  };
  const right = async (name) => {
    await page.getByRole("radio", { name }).click();
    await btn("Periksa").click();
    await expect(page.getByText("Tepat!")).toBeVisible();
    await expect(page.getByRole("region", { name: "Penjelasan" })).toBeVisible();
  };

  await open(1);
  const route = (card, name) => page.locator(".k81-activity-card", { hasText: card }).getByRole("button", { name }).click();
  await route("Puskesmas", /BPS/); await route("Kopi", /BPS/); await route("Daftar hadir", /Internal/); await route("inventaris", /Internal/);
  await btn("Lanjut").click(); await right(/^Sebelum pengumpulan/); await btn("Lanjut").click();
  for (const stage of ["Cek duplikasi", "Walidata memeriksa", "BPS memeriksa", "Jalankan survei"]) await page.locator(".k81-stage-tile", { hasText: stage }).click();
  await btn("Lanjut").click(); await wrong("BPS Kabupaten Solok Selatan"); await see("81-area"); await right("BPS Provinsi Sumatera Barat");

  await open(2);
  await page.getByRole("button", { name: /^Pemutakhiran SOP/ }).click();
  await expect(page.getByText("Belum bisa.")).toBeVisible();
  await page.getByRole("button", { name: /^Reviu dan evaluasi/ }).click();
  await page.getByRole("button", { name: /^Pemutakhiran SOP/ }).click();
  await btn("Lanjut").click(); await wrong(/^Petugas datanya/); await see("82-evidence"); await right(/^SOP-nya tidak pernah/);

  await open(3);
  for (const band of await page.locator(".l83-band-btn").all()) await band.click();
  await see("83-map"); await btn("Lanjut").click();
  for (const [task, band] of [["Menelepon", /Pemeriksaan/], ["Menjawab", /Penyebarluasan/], ["Menyepakati", /Perencanaan/], ["Meminta", /Pengumpulan/]]) {
    await page.locator(".l83-task-tile", { hasText: task }).click();
    await page.locator(".l83-slot").filter({ hasText: band }).click();
  }
  await see("83-tasks"); await btn("Lanjut").click();
  await wrong("Analisis"); await right("Evaluasi"); await btn("Lanjut").click();
  await wrong(/^Daftar nama dan NIK/); await see("83-case-1"); await right(/^Rekap penerima/); await btn("Lanjut").click();
  await wrong("Sangir"); await see("83-case-2"); await right("Pauh Duo"); await btn("Lanjut").click();
  await wrong(/^Tahun datanya/); await right(/^Yang dihitung/); await btn("Lanjut").click();
  await wrong(/^Tabelnya tanpa baris/); await see("83-case-4"); await right(/^Tabelnya, dengan catatan/); await btn("Lihat ringkasan").click();
  await expect(page.getByText("Peta Besar Proses Bisnis Statistik (GSBPM)")).toBeVisible();
  await see("83-summary");
}
