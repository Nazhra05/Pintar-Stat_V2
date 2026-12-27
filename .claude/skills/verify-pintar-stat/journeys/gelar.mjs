// The page after the last Langkah of a Kelas (FR-11, D-58). Run from `up --state step-4`: 0.4 is open, so its Gelar is
// not earned yet; or from `up --state course-done`: every Gelar is. How 0.4 leads here: langkah-0-4.mjs from step-4.
export default async function gelar({ page, expect, step, shot, snap, db }) {
  const [{ n }] = await db("select count(*)::int as n from step_completions c join users u on u.id = c.user_id where u.email = 'rahmi@pintar-stat.local'");
  const wide = page.viewportSize().width > 500;
  if (!wide) await page.setViewportSize({ width: 390, height: 664 });

  if (n < 30) {
    step("a Gelar that is not earned leads back to its Kelas");
    await page.goto("/belajar/kelas-0/gelar");
    await expect(page).toHaveURL("/belajar/kelas-0");
    return;
  }

  step("the moment: grey first, then the name");
  const title = page.getByRole("heading", { name: "Pengolah Data" });
  const onward = page.getByRole("main").getByRole("link");
  await page.goto("/belajar/kelas-0/gelar");
  await page.waitForTimeout(900);
  await expect(page.locator(".gm-color").first()).toHaveCSS("opacity", "0");
  await expect(onward).toBeHidden();
  await shot("grey", { fullPage: false });

  step("a tap goes to the end, and everything fits the screen");
  await page.locator(".gm-scene").click();
  await expect(onward).toBeVisible();
  await expect(page.locator(".gm-color").last()).toHaveCSS("opacity", "1");
  await expect(page.getByText("Agen Statistik Sektoral Dinas Komunikasi dan Informatika")).toBeVisible();
  await snap("end");
  for (let kelas = 0; kelas < 9; kelas++) {
    await page.goto(`/belajar/kelas-${kelas}/gelar`);
    await page.locator(".gm--ready .gm-scene").click();
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport({ ratio: 1 });
    await expect(onward).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await shot(`kelas-${kelas}`, { fullPage: false });
  }

  step("reduced motion: everything is there at once");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/belajar/kelas-0/gelar");
  await expect(title).toBeVisible();
  await expect(onward).toBeVisible();
  // They last 0.01 ms, but count until the next frame; at full length the paper sails for more than four seconds
  await expect.poll(() => page.evaluate(() => document.getAnimations().length), { timeout: 1000 }).toBe(0);

  step("a Kelas that does not exist has no Gelar");
  expect((await page.request.get("/belajar/kelas-9/gelar")).status()).toBe(404);
}
