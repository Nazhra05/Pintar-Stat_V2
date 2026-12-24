// R-14 part C: Kelas 4, 5 and 6, every changed Langkah from the first screen to the summary, with one mistake on
// each changed screen. Run from `up --state course-done`.
export default async function r14({ page, expect, step, shot }) {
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

  await go(4, 3);
  const desk = [["Balita dengan Berat", "Masuk Daftar Data"], ["Notulen rapat", "Bukan Daftar Data"], ["Catatan tempel", "Bukan Daftar Data"], ["jembatan milik", "Bukan Daftar Data"]];
  for (const [title, answer] of desk) { await page.locator(".l43-desk-item", { hasText: title }).click(); await btn(answer).click(); }
  await btn("Lanjut").click();
  await pick(/Daftar hadir orang tua/); await expect(page.getByText(/hanya bukti kegiatan/)).toBeVisible(); await see("43-s2");
  await btn("Coba lagi").click(); await pick(/Cakupan imunisasi/); await btn("Lanjut").click();
  await page.getByRole("radiogroup", { name: "Pilih Dataku" }).getByRole("radio").first().click(); await btn("Lanjut").click();
  await pick(/Walidata, dibantu/); await btn("Lihat Ringkasan").click();

  await go(4, 4);
  for (const name of ["Nama data", "Produsen Data", "Jadwal pemutakhiran"]) await btn(name).click();
  await see("44-s1"); await btn("Lanjut").click();
  await expect(page.getByText(/Dataku belum ada/)).toBeVisible();
  await page.locator("#l44-source").selectOption({ label: "Dikumpulkan sekali di akhir tahun" });
  await btn("Bulanan").click(); await expect(page.getByText(/lebih sering daripada/)).toBeVisible(); await expect(btn("Lanjut")).toBeDisabled();
  await see("44-s2"); await btn("Tahunan").click(); await btn("Lanjut").click();
  await miss(/jadwal yang sama dengan data siswa/); await see("44-s3"); await pick(/tidak punya acuan/); await btn("Lanjut").click();
  await miss("Bulanan"); await pick("Triwulanan"); await btn("Lihat ringkasan").click(); await see("44-summary");

  await go(5, 1);
  await radio(/Definisi B/).click(); await see("51-s1"); await btn("Lanjut").click();
  await miss(/terhapus/); await pick(/^Batas tentang siapa/); await btn("Lanjut").click();
  await miss(/persentase/); await see("51-s3"); await pick(/batas berbeda/); await btn("Lanjut").click();
  await miss(/rata-rata/); await pick(/^Samakan dulu/); await btn("Lihat ringkasan").click();

  await go(5, 2);
  await btn("4 Kelompok Spesifik").click(); await see("52-s1"); await btn("Lanjut").click();
  await miss(/^3 kelompok lebar/); await pick(/kunjungan balita terlihat/); await btn("Lanjut").click();
  await miss(/dijumlahkan per baris/); await see("52-s3"); await pick(/saling bersilang/); await btn("Lanjut").click();
  await miss(/^Definisi/); await pick(/^Klasifikasi/); await btn("Lihat ringkasan").click();

  await go(5, 3);
  for (const n of ["Konsep", "Definisi", "Klasifikasi", "Ukuran", "Satuan"]) await btn(`Buka komponen ${n}`).click();
  await btn("Lanjut").click();
  const card = (t) => page.locator(".l53-case", { hasText: t });
  const act = (t, a) => card(t).getByRole("button", { name: a }).click();
  for (const [data, action] of [["pencari kerja", "Pakai standar"], ["menara", "Tanya Diskominfo"], ["Luas panen", "Pakai standar"]]) { await act(data, "Cari di"); await act(data, action); }
  await btn("Lanjut").click(); await expect(page.getByText(/Dataku belum ada/)).toBeVisible(); await see("53-s3");
  for (const [n, v] of Object.entries({ Konsep: "Balita gizi kurang", Definisi: "Anak di bawah lima tahun yang berat badannya kurang menurut umur", Klasifikasi: "Jenis kelamin: Laki-laki, Perempuan", Ukuran: "Jumlah", Satuan: "orang" })) await page.getByLabel(n, { exact: true }).fill(v);
  await page.getByRole("radio", { name: /^Ya, batasnya/ }).click(); await btn("Lanjut").click();
  await act("jalan lainnya", "Klasifikasi"); await act("Balita", "Satuan"); await act("Balita", "Definisi"); await act("rusak ringan: 18", "Satuan"); await btn("Lanjut").click();
  await pick(/^Memberikan masukan/); await btn("Lihat ringkasan").click(); await see("53-summary");

  await go(5, 4);
  const row = (n) => page.getByRole("button", { name: new RegExp(`^Dinkes: ${n},`) }).click();
  await row("S\\. Pagu"); for (const n of ["Sangir", "Sangir Jujuan", "Pauh Duo"]) await row(n);
  await expect(page.locator(".l54-pair-chip--found")).toHaveCount(1);
  await row("Koto Parik G\\. D\\."); await row("Sangir B\\. J\\."); await see("54-s1"); await btn("Lanjutkan").click();
  const code = (c, v) => page.locator(`[id="l54-code-${c}"]`).selectOption(v);
  await code("13.11.02", "13.11.04"); await expect(page.getByText(/menyatu dengan data Sangir Jujuan/)).toBeVisible(); await see("54-s2-wrong");
  for (const c of ["13.11.02", "13.11.03", "13.11.07"]) await code(c, c);
  await btn("Gabungkan dua tabel").click(); await see("54-s2-joined"); await btn("Lanjutkan").click();
  await miss(/^Nama lengkap/); await see("54-s3"); await pick(/^NIK/); await btn("Lanjutkan").click();
  await miss(/terlihat rapi/); await see("54-s4"); await pick(/dikenali sama/); await btn("Lihat ringkasan").click();

  await go(6, 1);
  for (const n of ["Periode", "Periksa arti kolom A", "Periksa arti kolom B", "Satuan / Sumber"]) await btn(n).click();
  await see("61-s1"); await btn("Lanjut").click();
  await miss(/gagal dibuka/); await see("61-s2"); await pick(/ditebak keliru/); await btn("Lanjut").click();
  const chip = (t) => page.locator(".l61-chip", { hasText: t }).click();
  await chip("Warna header"); await expect(page.getByText(/sama membingungkannya/)).toBeVisible();
  for (const t of ["Referensi Waktu", "Definisi Kolom A", "Sumber Register"]) await chip(t);
  await expect(btn("Lanjut")).toBeDisabled(); await chip("Definisi Kolom B"); await see("61-s3"); await btn("Lanjut").click();
  await miss("Kode Referensi Wilayah"); await see("61-s4"); await pick("Metadata Statistik"); await btn("Lihat ringkasan").click();

  await go(6, 2);
  for (const b of await page.locator(".l62-layer-btn").all()) await b.click();
  await btn("Lanjut").click();
  const sort = async (t, i) => { await page.locator(".l62-question-tile", { hasText: t }).click(); await page.locator(".l62-slot").nth(i).click(); await page.waitForTimeout(150); };
  await sort("jumlah balita", 2); await expect(page.getByText(/^Belum tepat\./)).toBeVisible(); await expect(btn("Kenapa?")).toHaveCount(0); await see("62-s2");
  for (const [t, i] of [["bulan apa", 0], ["kotak umur", 1], ["membagi apa", 2], ["untuk apa", 0], ["jumlah balita", 1], ["naik dari 80%", 2]]) await sort(t, i);
  await btn("Lanjut").click(); await miss("Metadata Variabel"); await see("62-s3"); await pick("Metadata Indikator"); await btn("Lanjut").click();
  for (const t of [/^Dari 100 anak/, /makin besar bagian/, /belum menunjukkan kecamatan/]) await radio(t).click();
  await btn("Periksa").click(); await btn("Lanjut").click();

  await go(6, 3);
  await expect(page.getByText(/Dataku belum ada/)).toBeVisible();
  await miss(/lebih rapi/); await see("63-s1"); await pick(/angka mustahil/); await btn("Lanjut").click();
  const fill = async () => {
    await page.locator("#l63-nama-variabel").fill("jumlah_balita");
    for (const [group, option] of [["Referensi Waktu", "Bulan pelaporan"], ["Tipe Data", "Numerik (bilangan bulat)"], ["Aturan Validasi", /^Nilai >= 0/], ["Apakah Variabel dapat Diakses Umum?", /^Ya/]])
      await page.getByRole("radiogroup", { name: group, exact: true }).getByRole("radio", { name: option }).click();
  };
  await fill(); await btn("Periksa").click(); await btn("Lanjut").click();
  await miss(/^Ya, agar masyarakat/); await pick(/^Tidak, karena tabel/); await btn("Lanjut").click();
  const task = (t) => page.locator(".l63-path-tasks button", { hasText: t });
  const actor = (i) => page.locator(".l63-path-actor").nth(i);
  await task("Menulis arti").click(); await actor(1).click(); await expect(page.getByText(/harus ditebak/)).toBeVisible(); await see("63-s4");
  await actor(0).click();
  for (const [t, i] of [["Memasukkan", 1], ["Memeriksa", 2], ["Memperbaiki", 0]]) { await task(t).click(); await actor(i).click(); }
  await btn("Lanjut").click(); await expect(page.getByText("Metadata Variabel Dataku")).toBeVisible();

  step("6.3 again: the form starts empty, the stored one stays");
  await page.getByRole("button", { name: /Ulangi/ }).click();
  await pick(/angka mustahil/); await btn("Lanjut").click();
  await expect(page.locator("#l63-nama-variabel")).toHaveValue("");
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("pintar-stat:dataku")).metadataVariabel.namaVariabel);
  expect(stored).toBe("jumlah_balita");
  await see("63-s2-replay");
}
