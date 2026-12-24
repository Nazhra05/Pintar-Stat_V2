// 6.2 screen 2 (DK-2, DK-3): the metadata form judges known datasets and never opens personal data.
const NON_NEGATIVE = "Nilai >= 0, sel kosong wajib diberi catatan";

export default async function langkah62({ page, step, shot, expect }) {
  const primary = page.locator(".ila-dock-actions .ila-cta").last();
  const label = page.locator(".ila-feedback-label");
  const openForm = async () => {
    await page.goto("/belajar/kelas-6/langkah-2");
    await page.waitForLoadState("networkidle");
    await page.getByRole("radio", { name: /angka mustahil/ }).click();
    await primary.click();
    await primary.click();
    await expect(page.locator("#l62-nama-variabel")).toBeVisible();
  };
  const pick = (group, option) =>
    page.getByRole("radiogroup", { name: group, exact: true }).getByRole("radio", { name: option }).click();
  const fill = async (name, tipe, aturan, akses) => {
    await page.locator("#l62-nama-variabel").fill(name);
    await pick("Referensi Waktu", "Bulan pelaporan");
    await pick("Tipe Data", tipe);
    await pick("Aturan Validasi", aturan);
    await pick("Apakah Variabel dapat Diakses Umum?", akses);
  };
  await page.emulateMedia({ reducedMotion: "reduce" });

  step("known dataset: a count as text is refused, the fitting form is right");
  await openForm();
  await fill("jumlah_balita", "Teks / Kategori", "Mengikuti kode wilayah resmi", /^Ya/);
  await primary.click();
  await expect(label).toHaveText("Belum tepat. Periksa Tipe Data.");
  await expect(page.getByRole("radiogroup", { name: "Tipe Data", exact: true })).toBeInViewport();
  await shot("known-wrong");
  await primary.click();
  await fill("jumlah_balita", "Numerik (bilangan bulat)", NON_NEGATIVE, /^Ya/);
  await primary.click();
  await expect(label).toHaveText("Tepat!");

  step("renamed in 4.3: public access asks for personal data, Tidak passes without Tepat");
  await page.evaluate(() => {
    const key = "pintar-stat:dataku";
    const dataku = JSON.parse(localStorage.getItem(key));
    localStorage.clear();
    localStorage.setItem(key, JSON.stringify({ ...dataku, name: "Daftar Nama dan NIK Penerima Bantuan", metadataVariabel: undefined }));
  });
  await openForm();
  await fill("nik_penerima", "Teks / Kategori", "Jumlah digit tetap, sel kosong wajib diberi catatan", /^Ya/);
  await expect(primary).toBeDisabled();
  await page.getByRole("radio", { name: "Ada", exact: true }).click();
  await primary.click();
  await expect(label).toHaveText("Belum tepat. Periksa Akses Umum.");
  await primary.click();
  await pick("Apakah Variabel dapat Diakses Umum?", /^Tidak/);
  await primary.click();
  await expect(label).toHaveText("Isian tersimpan.");
  await shot("renamed-closed");
}
