// Kelas 6, every changed Langkah from the first screen to the summary, with one mistake on
// each changed screen. Run from `up --state course-done`.
export default async function kelas6({ page, expect, step, shot }) {
  page.setDefaultTimeout(6000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const btn = (n) => page.getByRole("button", { name: n, exact: true });
  const radio = (n) => page.getByRole("radio", { name: n });
  const pick = async (n) => { await radio(n).click(); await btn("Periksa").click(); };
  // One mistake: the consequence shows, the reason stays closed.
  const miss = async (n) => {
    await pick(n);
    await expect(btn("Coba lagi")).toBeVisible();
    await expect(btn("Kenapa?")).toHaveCount(0);
    await btn("Coba lagi").click();
  };
  const wide = async (at) => {
    const o = await page.evaluate(() => Math.max(
      document.documentElement.scrollWidth - innerWidth,
      ...[...document.querySelectorAll(".ila-table-wrap, .l61-table-scroll")].map((e) => e.scrollWidth - e.clientWidth),
    ));
    step(`${at}: overflow ${o}`);
    expect(o).toBeLessThanOrEqual(1);
  };
  const see = async (name) => { await page.waitForTimeout(300); await wide(name); await shot(name); };
  const go = async (k, l) => {
    step(`${k}.${l}`);
    await page.goto(`/belajar/kelas-${k}/langkah-${l}`);
    await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
    await page.reload();
    await page.waitForLoadState("networkidle");
  };

  await go(6, 1);
  for (const b of await page.locator(".l61-layer-btn").all()) await b.click();
  await btn("Lanjut").click();
  const sort = async (t, i) => { await page.locator(".l61-question-tile", { hasText: t }).click(); await page.locator(".l61-slot").nth(i).click(); await page.waitForTimeout(150); };
  await sort("jumlah balita", 2); await expect(page.getByText(/^Belum tepat\./)).toBeVisible(); await expect(btn("Kenapa?")).toHaveCount(0); await see("61-s2");
  for (const [t, i] of [["bulan apa", 0], ["kotak umur", 1], ["membagi apa", 2], ["untuk apa", 0], ["jumlah balita", 1], ["naik dari 80%", 2]]) await sort(t, i);
  await btn("Lanjut").click(); await miss("Metadata Variabel"); await see("61-s3"); await pick("Metadata Indikator"); await btn("Lanjut").click();
  for (const t of [/^Dari 100 anak/, /makin besar bagian/, /belum menunjukkan kecamatan/]) await radio(t).click();
  await btn("Periksa").click(); await btn("Lanjut").click();

  step("6.2 counts the five parts of the Standar Data written in 5.3");
  await page.goto("/belajar/kelas-6/langkah-2");
  await page.evaluate(() => localStorage.setItem("pintar-stat:dataku", JSON.stringify({
    sector: "kominfo", daftarDataFilled: true, schedule: "Tahunan",
    standarData: { konsep: "Menara komunikasi", definisi: "Bangunan khusus perangkat telekomunikasi yang berdiri pada akhir tahun", klasifikasi: "Status: Aktif, Tidak Aktif", ukuran: "Total", satuan: "unit" },
  })));
  await page.reload();
  await page.waitForLoadState("networkidle");
  await pick(/angka mustahil/); await btn("Lanjut").click();
  await expect(page.locator(".l62-preview-count")).toHaveText(/^5 dari 13/);
  await page.locator(".l62-preview-sheet").scrollIntoViewIfNeeded(); await see("62-preview");

  await go(6, 2);
  await expect(page.getByText(/Dataku belum ada/)).toBeVisible();
  await miss(/lebih rapi/); await see("62-s1"); await pick(/angka mustahil/); await btn("Lanjut").click();
  const fill = async () => {
    await page.locator("#l62-nama-variabel").fill("jumlah_balita");
    for (const [group, option] of [["Referensi Waktu", "Bulan pelaporan"], ["Tipe Data", "Numerik (bilangan bulat)"], ["Aturan Validasi", /^Nilai >= 0/], ["Apakah Variabel dapat Diakses Umum?", /^Ya/]])
      await page.getByRole("radiogroup", { name: group, exact: true }).getByRole("radio", { name: option }).click();
  };
  await fill(); await btn("Periksa").click(); await btn("Lanjut").click();
  await miss(/^Ya, agar masyarakat/); await pick(/^Tidak, karena tabel/); await btn("Lanjut").click();
  const task = (t) => page.locator(".l62-path-tasks button", { hasText: t });
  const actor = (i) => page.locator(".l62-path-actor").nth(i);
  await task("Menulis arti").click(); await actor(1).click(); await expect(page.getByText(/harus ditebak/)).toBeVisible(); await see("62-s4");
  await actor(0).click();
  for (const [t, i] of [["Memasukkan", 1], ["Memeriksa", 2], ["Memperbaiki", 0]]) { await task(t).click(); await actor(i).click(); }
  await btn("Lanjut").click(); await expect(page.getByText("Metadata Variabel Dataku")).toBeVisible();

  step("6.2 again: the form starts empty, the stored one stays");
  await page.getByRole("button", { name: /Ulangi/ }).click();
  await pick(/angka mustahil/); await btn("Lanjut").click();
  await expect(page.locator("#l62-nama-variabel")).toHaveValue("");
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("pintar-stat:dataku")).metadataVariabel.namaVariabel);
  expect(stored).toBe("jumlah_balita");
  await see("62-s2-replay");
}
