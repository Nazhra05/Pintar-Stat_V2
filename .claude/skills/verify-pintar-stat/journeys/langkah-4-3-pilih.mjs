// 4.3 screen 3: the own OPD's dataset comes first, and filled work is never replaced without asking.
// Needs `up --state course-done` (Rahmi, Dinas Komunikasi dan Informatika).
const OWN = "Jumlah Menara Komunikasi Menurut Kecamatan";
const OTHER = "Jumlah Usaha Mikro, Kecil, dan Menengah Menurut Kecamatan";

export default async function pilihDataku({ page, expect, step, shot }) {
  const next = page.locator(".ila-dock-actions .ila-cta").last();
  const cards = page.getByRole("radiogroup", { name: "Pilih Dataku" }).getByRole("radio");
  const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem("pintar-stat:dataku")));
  const openPicker = async () => {
    await page.goto("/belajar/kelas-4/langkah-3");
    await page.evaluate(() => localStorage.setItem("ila-progress:kelas-4-3", "2"));
    await page.reload();
    await page.waitForLoadState("networkidle");
  };
  await page.emulateMedia({ reducedMotion: "reduce" });

  step("first visit: only the own dataset, nothing chosen yet");
  await openPicker();
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText(OWN);
  await expect(next).toBeDisabled();
  await cards.first().click();
  await expect(next).toBeEnabled();

  step("nothing filled in yet: another dataset is taken at once");
  await page.getByRole("button", { name: "Lihat data OPD lain" }).click();
  await expect(cards).toHaveCount(13);
  await shot("semua");
  await cards.filter({ hasText: OTHER }).click();
  expect((await stored()).name).toBe(OTHER);
  await cards.filter({ hasText: OWN }).click();

  step("with work in it: the app asks first, and keeping it keeps everything");
  await page.evaluate(() => {
    const key = "pintar-stat:dataku";
    const dataku = JSON.parse(localStorage.getItem(key));
    localStorage.setItem(key, JSON.stringify({ ...dataku, schedule: "Tahunan", daftarDataFilled: true }));
  });
  await openPicker();
  await expect(cards.first()).toHaveAttribute("aria-checked", "true");
  await cards.first().click();
  expect(await stored()).toMatchObject({ name: OWN, schedule: "Tahunan", daftarDataFilled: true });
  await page.getByRole("button", { name: "Lihat data OPD lain" }).click();
  await cards.filter({ hasText: "Jumlah Siswa SD" }).click(); // a card at the top, far from the question on a phone
  await expect(page.getByText("Ganti Dataku?")).toBeInViewport();
  await expect(next).toBeDisabled();
  await shot("tanya", { fullPage: false });
  await page.getByRole("button", { name: "Tetap pakai yang sekarang" }).click();
  expect(await stored()).toMatchObject({ name: OWN, schedule: "Tahunan", daftarDataFilled: true });

  step("going on keeps the schedule");
  await next.click();
  expect(await stored()).toMatchObject({ name: OWN, schedule: "Tahunan", daftarDataFilled: true });

  step("replacing starts empty");
  await openPicker();
  await page.getByRole("button", { name: "Lihat data OPD lain" }).click();
  await cards.filter({ hasText: OTHER }).click();
  await page.getByRole("button", { name: `Ganti ke ${OTHER}` }).click();
  expect(await stored()).toMatchObject({ name: OTHER, schedule: "", daftarDataFilled: false });
}
