// Work from the DDA and the answers of BPS: the wrong title in 3.3, the template in 4.1 and 4.2, the search for a
// standard in 5.3, the count of INDAH entries in 6.3, the return through INDAH in 8.1. Run from `up --state course-done`.
export default async function batch({ page, expect, step, shot }) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const btn = (n) => page.getByRole("button", { name: n, exact: true });
  const wide = async (at) => { const o = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); step(`${at}: page overflow ${o}`); expect(o).toBeLessThanOrEqual(0); };
  const go = async (k, l) => { step(`${k}.${l}`); await page.goto(`/belajar/kelas-${k}/langkah-${l}`); await page.waitForLoadState("networkidle"); };
  const see = async (name) => { await page.waitForTimeout(250); await wide(name); await shot(name, { fullPage: false }); };
  const pick = async (n) => { await page.getByRole("radio", { name: n }).click(); await btn("Periksa").click(); };
  // 3.3
  await go(3, 3); await page.getByRole("button", { name: /^Tidak bisa/ }).or(page.getByRole("radio", { name: /^Tidak bisa/ })).first().click(); await btn("Lanjut").click();
  for (const [chip, slot] of [["Jumlah Sekolah Dasar", 1], ["(unit)", 2], ["2025", 3], ["Dinas Pendidikan", 4]]) {
    await page.getByRole("button", { name: chip }).first().click(); await page.getByText(`Keterangan ${slot}`, { exact: true }).click(); await page.waitForTimeout(100);
  }
  await btn("Lanjut").click(); await pick("Sumber data"); await btn("Lanjut").click(); await pick("Satuan"); await btn("Lanjut").click();
  await see("33-s5"); await pick(/^Tahunnya/); await expect(page.getByText("Belum tepat.")).toBeVisible(); await btn("Coba lagi").click(); await pick(/^Judulnya milik/); await see("33-s5-right");
  await btn("Lihat ringkasan").click(); await expect(page.getByText("Interpretabilitas Data", { exact: true })).toBeVisible();
  // 4.1 and 4.2
  await go(4, 1); await page.locator(".l41-stop-btn").first().click(); await see("41-s1");
  await go(4, 2); for (const b of await page.locator(".l42-stage-name-btn").all()) await b.click(); await btn("Lanjut").click();
  for (const [stage, win] of [["Perencanaan", "Okt T-1 sampai Jan"], ["Pemeriksaan", "Jun sampai Jul"], ["Pengumpulan", "Feb sampai Jun"], ["Penyebarluasan", "Jun sampai Okt"]]) {
    await page.locator(".l42-stage-chip", { hasText: stage }).click(); await page.locator(".l42-slot-card", { hasText: win }).click(); await page.waitForTimeout(100);
  }
  await btn("Lanjut").click(); await see("42-s3"); await pick(/^Menunggu sampai Juni/); await expect(page.getByText(/Publikasinya sudah terbit/)).toBeVisible(); await btn("Coba lagi").click(); await pick(/^Mengisi angka tahun lalu/); await expect(btn("Lanjut")).toBeEnabled();
  // 5.3
  await go(5, 3); for (const n of ["Konsep", "Definisi", "Klasifikasi", "Ukuran", "Satuan"]) await page.getByRole("button", { name: `Buka komponen ${n}` }).click();
  await btn("Lanjut").click(); await see("53-s2");
  const c = (t) => page.locator(".l53-case", { hasText: t }); const act = (t, a) => c(t).getByRole("button", { name: a }).click();
  await expect(btn("Pakai standar ini")).toHaveCount(0);
  await act("pencari kerja", "Cari di"); await act("pencari kerja", "Tulis definisi"); await expect(page.getByText("Belum tepat.")).toBeVisible(); await act("pencari kerja", "Pakai standar");
  await act("menara", "Cari di"); await act("menara", "Tanya Diskominfo"); await act("Luas panen", "Cari di"); await see("53-s2-mid"); await expect(btn("Lanjut")).toBeDisabled(); await act("Luas panen", "Pakai standar");
  await btn("Lanjut").click(); await see("53-s3");
  await expect(page.getByRole("link", { name: "Cari standarnya di situs BPS" })).toHaveAttribute("href", "https://ms-sds.apps.bps.go.id/sds");
  for (const [n, v] of Object.entries({ Konsep: "Menara komunikasi", Definisi: "Bangunan khusus perangkat telekomunikasi yang berdiri di Solok Selatan pada akhir tahun", Klasifikasi: "Status: Aktif, Tidak Aktif", Ukuran: "Total", Satuan: "unit" })) await page.getByLabel(n, { exact: true }).fill(v);
  await page.getByRole("radio", { name: /^Ya, batasnya/ }).click(); await btn("Lanjut").click();
  await see("53-s4"); await act("jalan lainnya", "Klasifikasi"); await act("Balita", "Satuan"); await act("Balita", "Definisi"); await act("rusak ringan: 18", "Satuan"); await see("53-s4-done"); await btn("Lanjut").click();
  await pick(/^Memberikan masukan/); await btn("Lihat ringkasan").click(); await see("53-summary");
  // 6.3 preview
  await go(6, 3); for (const r of await page.getByRole("radio").all()) { await r.click(); await btn("Periksa").click(); if (await page.getByText("Tepat!").count()) break; await btn("Coba lagi").click(); }
  await btn("Lanjut").click(); await expect(page.locator(".l63-preview-count")).toHaveText(/^5 dari 13/); await page.locator(".l63-preview-sheet").scrollIntoViewIfNeeded(); await see("63-preview");
  // 8.1
  await go(8, 1); for (const n of ["Kirim CSV terbuka", "Lampirkan metadata variabel", "Samakan satuan sesuai kolom"]) await page.getByRole("button", { name: n }).click();
  await btn("Lanjut").click(); await see("81-s2"); await pick(/^Meminta walidata/); await expect(page.getByText("Belum tepat.")).toBeVisible(); await btn("Coba lagi").click(); await pick(/^Menulis interpretasinya/);
  await btn("Lanjut").click(); await pick(/^Pembina Data/); await btn("Lanjut").click(); await pick(/^Tabel terbuka disertai/); await see("81-s4");
}
