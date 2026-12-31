// The end of the first Langkah (FR-02, D-56): its summary leads to the page where the nine Kelas light up.
// Run from `up` (state new); afterwards 0.1 is done, so a second run needs a new `up`.
const RAW = /^(Suhu tiap pagi|Laporan warga|Formulir pemilik),/;

export default async function allOpen({ page, expect, step, shot, snap, fillCard }) {
  const main = page.getByRole("main");

  step("before 0.1 is done the page leads to Kelas 0");
  await page.goto("/belajar/semua-terbuka");
  await expect(page).toHaveURL("/belajar/kelas-0");

  step("finish 0.1, from its last screen on");
  await page.evaluate(() => localStorage.setItem("ila-progress:kelas-0-1", "2"));
  await page.goto("/belajar/kelas-0/langkah-1");
  // A tap on what is told shows all of it, and then the button
  const told = async (label) => {
    await page.locator(".moment-say").click({ force: true });
    await page.locator(".moment-next", { hasText: label }).click();
  };
  await told("Mulai");
  await expect(page.locator(".l01-doc")).toHaveCount(6);
  for (const doc of await page.locator(".l01-doc").all()) {
    if (RAW.test(await doc.getAttribute("aria-label"))) await doc.click();
  }
  await page.getByRole("button", { name: "Bawa keluar" }).click();
  await expect(page.locator(".moment")).toContainText("Semua data mentahnya selamat!");
  await told("Lihat ringkasan");
  const onward = page.getByRole("link", { name: "Lanjut", exact: true });
  await fillCard();
  await onward.click();
  await expect(page).toHaveURL("/belajar/semua-terbuka");

  step("nine Kelas, each a link, and the way on; everything fits the screen");
  const next = main.getByRole("link", { name: "Lanjut: Mengolah Data" });
  await page.waitForTimeout(1300);
  await shot("lighting-up", { fullPage: false });
  await expect(next).toBeVisible();
  await page.waitForTimeout(900);
  await expect(main.getByRole("listitem").getByRole("link")).toHaveCount(9);
  await expect(page.getByRole("heading", { name: "Semua Kelas terbuka" })).toBeInViewport({ ratio: 1 });
  await expect(next).toBeInViewport({ ratio: 1 });
  await expect(page.locator(".ao-lock").first()).toHaveCSS("opacity", "0");
  await expect(page.locator(".ao-grey").first()).toHaveCSS("opacity", "0");
  await snap("open");
  await shot("open", { fullPage: false });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

  step("a picture leads to its Kelas, where the first Langkah can be started");
  await main.getByRole("link", { name: "Rutin Tiap Tahun" }).click();
  await expect(page).toHaveURL("/belajar/kelas-8");
  await expect(page.locator(".bd-action").getByRole("link")).toHaveText("Mulai");

  step("360 px, reduced motion: everything is there at once");
  await page.setViewportSize({ width: 360, height: 740 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/belajar/semua-terbuka");
  await expect(next).toBeVisible();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await shot("360-reduced");

  step("replaying 0.1 does not come back here");
  await next.click();
  await expect(page).toHaveURL("/belajar/kelas-0/langkah-2");
  await page.goto("/belajar/kelas-0/langkah-1");
  await expect(page.locator("body")).not.toContainText("semua-terbuka");
}
