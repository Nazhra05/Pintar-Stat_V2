// 5.3: search the standard first (screen 2); the card never confirms free text and refuses a swapped Ukuran and
// Satuan (screen 3, DK-1).
export default async function langkah53({ page, step, shot, expect }) {
  const primary = page.locator(".ila-dock-actions .ila-cta").last();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/belajar/kelas-5/langkah-3");
  await page.waitForLoadState("networkidle");
  for (const name of ["Konsep", "Definisi", "Klasifikasi", "Ukuran", "Satuan"]) {
    await page.getByRole("button", { name: `Buka komponen ${name}` }).click();
  }
  await primary.click();

  step("a standard that exists is used, a missing one goes to Diskominfo");
  for (const [data, action] of [["pencari kerja", "Pakai standar ini"], ["menara", "Tanya Diskominfo"], ["Luas panen", "Pakai standar ini"]]) {
    const item = page.locator(".l53-case", { hasText: data });
    await item.getByRole("button", { name: "Cari di Standar Data BPS" }).click();
    await item.getByRole("button", { name: "Tulis definisi sendiri" }).click();
    await expect(page.getByText("Belum tepat.")).toBeVisible();
    await item.getByRole("button", { name: action }).click();
  }
  await primary.click();
  const fill = async (values) => {
    for (const [name, value] of Object.entries(values)) await page.getByLabel(name, { exact: true }).fill(value);
  };

  step("nonsense with Ukuran and Satuan swapped");
  await fill({ Konsep: "abcd", Definisi: "tidak tahu apa definisi datanya", Klasifikasi: "km dan meter", Ukuran: "orang", Satuan: "Jumlah" });
  await expect(page.getByText('"orang" adalah satuan.')).toBeVisible();
  await expect(page.getByText('"Jumlah" adalah ukuran.')).toBeVisible();
  await expect(primary).toBeDisabled();
  await shot("swapped");

  step("a sensible card waits for the learner's own check of the Definisi");
  await fill({ Konsep: "Balita dengan berat badan kurang", Definisi: "Anak usia 0 sampai 59 bulan yang ditimbang di posyandu", Klasifikasi: "Baik, Kurang", Ukuran: "Jumlah", Satuan: "anak" });
  await expect(primary).toBeDisabled();
  await page.getByRole("radio", { name: "Belum tentu, masih bisa ditafsirkan berbeda" }).click();
  await expect(primary).toBeDisabled();
  await page.getByRole("radio", { name: "Ya, batasnya sudah jelas bagi keduanya" }).click();
  await expect(primary).toBeEnabled();
  await shot("ready");

  step("the card is kept in Pustaka");
  await page.goto("/pustaka");
  await page.getByText("Dataku OPD").first().click();
  await expect(page.getByText("Balita dengan berat badan kurang", { exact: true })).toBeVisible();
  await shot("pustaka");
}
