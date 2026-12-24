// Metadata in practice: the interpretation in 6.1, the path to INDAH in 6.2, ROMANTIK beside metadata in 8.2.
// Plays each Langkah to its summary. Run from `up --state course-done`.
export default async function meta({ page, expect, step, shot }) {
  const btn = (n) => page.getByRole("button", { name: n, exact: true });
  const wide = async (at) => { const o = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); step(`${at}: page overflow ${o}`); expect(o).toBeLessThanOrEqual(0); };
  // 6.1, played from the first screen
  step("6.1 from the start"); await page.goto("/belajar/kelas-6/langkah-1"); await page.waitForLoadState("networkidle");
  for (const b of await page.locator(".l61-layer-btn").all()) await b.click();
  await btn("Lanjut").click();
  const kinds = { "bulan apa": 0, "kotak umur": 1, "membagi apa": 2, "untuk apa": 0, "jumlah balita": 1, "naik dari 80%": 2 };
  for (const [t, i] of Object.entries(kinds)) { await page.locator(".l61-question-tile", { hasText: t }).click(); await page.locator(".l61-slot").nth(i).click(); await page.waitForTimeout(150); }
  await btn("Lanjut").click();
  await page.getByRole("radio", { name: "Metadata Indikator" }).click(); await btn("Periksa").click(); await btn("Lanjut").click();
  await page.waitForTimeout(600); await wide("6.1 s4"); await shot("61-s4", { fullPage: false });
  const pick = (t) => page.getByRole("radio", { name: t }).click();
  await expect(btn("Periksa")).toBeDisabled();
  await pick(/^Dari 100 penduduk/); await pick(/makin besar bagian/); await pick(/semua kecamatan/); await btn("Periksa").click();
  await expect(page.getByText("Belum tepat. Periksa Arti angkanya.")).toBeVisible(); await expect(btn("Kenapa?")).toHaveCount(0);
  await page.waitForTimeout(700); await expect(page.locator("#l61-part-arti")).toBeInViewport(); await expect(page.getByRole("radio", { name: /^Dari 100 penduduk/ })).toHaveClass(/--wrong/); await expect(page.getByRole("radio", { name: /makin besar bagian/ })).toHaveClass(/--right/); await shot("61-s4-wrong", { fullPage: false });
  await btn("Coba lagi").click();
  await expect(page.getByRole("radio", { name: /makin besar bagian/ })).toHaveAttribute("aria-checked", "true");
  await expect(page.getByRole("radio", { checked: true })).toHaveCount(1);
  await pick(/^Dari 100 anak/); await pick(/semua kecamatan/); await btn("Periksa").click();
  await expect(page.getByText("Belum tepat. Periksa Batas bacanya.")).toBeVisible(); await btn("Kenapa?").click();
  await expect(page.getByText(/menutupi kecamatan/)).toBeVisible(); await btn("Coba lagi").click();
  await pick(/belum menunjukkan kecamatan/); await btn("Periksa").click(); await expect(page.getByText("Tepat!")).toBeVisible();
  await page.waitForTimeout(400); await shot("61-s4-right", { fullPage: false });
  await btn("Lanjut").click(); await expect(page.getByText("Tiga Jenis Metadata Statistik")).toBeVisible(); await shot("61-summary", { fullPage: false });
  // 6.2
  step("6.2 from the start"); await page.goto("/belajar/kelas-6/langkah-2"); await page.waitForLoadState("networkidle");
  for (const r of await page.getByRole("radio").all()) { await r.click(); await btn("Periksa").click(); if (await page.getByText("Tepat!").count()) break; await btn("Coba lagi").click(); }
  await btn("Lanjut").click(); await page.waitForTimeout(500);
  const isi = page.locator("#l62-nama-variabel"); if (!(await isi.inputValue())) await isi.fill("Jumlah laporan masuk");
  for (const f of ["referensiWaktu", "tipeData", "aturanValidasi", "aksesUmum"]) await page.locator(`#l62-field-${f} [role=radio]`).first().click();
  const ask = page.getByRole("radiogroup").last(); if (await page.locator("#l62-personal-question").count()) await ask.getByRole("radio").last().click();
  await btn("Periksa").click(); await btn("Lanjut").click();
  await page.getByRole("radio", { name: /^Tidak, karena tabel/ }).click(); await btn("Periksa").click(); await btn("Lanjut").click();
  await page.waitForTimeout(600); await wide("6.2 s4"); await shot("62-s4", { fullPage: false });
  const task = (t) => page.locator(".l62-path-tasks button", { hasText: t }); const actor = (i) => page.locator(".l62-path-actor").nth(i);
  await task("Menulis arti").click(); await actor(1).click(); await expect(page.getByText("Belum tepat.")).toBeVisible(); await expect(btn("Kenapa?")).toHaveCount(0);
  await expect(page.getByText(/harus ditebak/)).toBeVisible(); await actor(2).click(); await expect(page.getByText(/Tidak ada yang bisa diperiksa/)).toBeVisible(); await expect(btn("Kenapa?")).toHaveCount(0); await shot("62-s4-wrong", { fullPage: false });
  await actor(0).click(); await expect(btn("Lanjut")).toBeDisabled();
  await task("Memasukkan").click(); await actor(1).click(); await task("Memeriksa").click(); await actor(2).click(); await task("Memperbaiki").click(); await actor(0).click();
  await page.waitForTimeout(300); await shot("62-s4-done", { fullPage: false });
  await btn("Lanjut").click(); await expect(page.getByText("Metadata Variabel Dataku")).toBeVisible();
  // 8.2
  step("8.2 from the start"); await page.goto("/belajar/kelas-8/langkah-2"); await page.waitForLoadState("networkidle");
  const route = async (t, r) => page.locator(".k82-activity-card", { hasText: t }).getByRole("button", { name: r }).click();
  await route("Puskesmas", /Internal/); await expect(page.getByText("Belum tepat.")).toBeVisible();
  await route("Puskesmas", /BPS/); await route("Kopi", /BPS/); await route("Daftar hadir", /Internal/); await route("inventaris", /Internal/); await btn("Lanjut").click();
  await page.getByRole("radio", { name: /^Sebelum pengumpulan/ }).click(); await btn("Periksa").click(); await btn("Lanjut").click();
  for (const t of ["Cek duplikasi", "Walidata memeriksa", "BPS memeriksa", "Jalankan survei"]) await page.locator(".k82-stage-tile", { hasText: t }).click();
  await btn("Lanjut").click();
  await page.getByRole("radio", { name: "BPS Provinsi Sumatera Barat" }).click(); await btn("Periksa").click(); await btn("Lanjut").click();
  await page.waitForTimeout(600); await wide("8.2 s5"); await shot("82-s5", { fullPage: false });
  await route("jadwal sebenarnya", "ROMANTIK"); await expect(page.getByRole("region", { name: "Penjelasan" })).toBeVisible();
  await route("jadwal sebenarnya", "Metadata"); await route("memeriksa metode", "ROMANTIK"); await route("survei serupa", "ROMANTIK"); await expect(btn("Lihat ringkasan")).toBeDisabled(); await route("arti setiap kolom", "Metadata");
  await page.waitForTimeout(400); await shot("82-s5-done", { fullPage: false });
  await btn("Lihat ringkasan").click(); await expect(page.getByText("Rekomendasi Kegiatan Statistik dan ROMANTIK")).toBeVisible(); await page.waitForTimeout(400); await shot("82-summary", { fullPage: false });
}
