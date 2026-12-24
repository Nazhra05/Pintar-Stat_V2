// /belajar (FR-02): three Jalur, the one with the suggested next Langkah open, the others folded.
// Works from three seed states, told apart by the database: `up` (new), `up --state kelas-1`, `up --state course-done`.
const JALUR = ["Kenal Data", "Olah dan Sajikan Data", "Kerjaku sebagai Agen"];
const STATES = {
  0: { open: "Kenal Data", locked: 2, row: /^Datamu Sudah Statistik ?, berikutnya$/ },
  4: { open: "Olah dan Sajikan Data", locked: 0, row: /^Tabel yang Rapi ?, berikutnya$/ },
  32: { open: "Kerjaku sebagai Agen", locked: 0, row: /^Peranmu di Satu Data ?, selesai$/ },
};

export default async function belajar({ page, expect, step, shot, snap, db }) {
  const [{ n }] = await db(
    "select count(*)::int as n from step_completions c join users u on u.id = c.user_id where u.email = 'rahmi@pintar-stat.local'",
  );
  const state = STATES[n];
  if (!state) throw new Error(`Run from up (new), kelas-1 or course-done (Rahmi has ${n} completions).`);
  const toggle = (name) => page.getByRole("button", { name, exact: true });

  step(`only ${state.open} is open at the start`);
  await page.goto("/belajar");
  for (const name of JALUR) await expect(toggle(name)).toHaveAttribute("aria-expanded", String(name === state.open));
  await expect(page.getByRole("main").getByRole("listitem").getByRole("link")).not.toHaveCount(0);
  await expect(page.getByRole("link", { name: state.row })).toBeVisible();
  await expect(page.getByText("Terbuka setelah Kenal Data selesai.")).toHaveCount(state.locked);
  await snap("start");
  await shot("start");

  step("keyboard: folded rows are skipped, Enter opens a Jalur, more than one stays open");
  const folded = JALUR.filter((name) => name !== state.open);
  for (const name of folded) {
    await toggle(name).focus();
    await page.keyboard.press("Enter");
    await expect(toggle(name)).toHaveAttribute("aria-expanded", "true");
  }
  for (const name of JALUR) await expect(toggle(name)).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("link", { name: /^Satu Arti untuk Satu Angka/ })).toBeVisible();
  await page.waitForTimeout(300); // the folds and chevrons finish moving
  await snap("all-open");
  await shot("all-open");
  await page.keyboard.press("Enter");
  await expect(toggle(folded.at(-1))).toHaveAttribute("aria-expanded", "false");
  if (folded.at(-1) === "Kerjaku sebagai Agen") {
    await expect(page.getByRole("link", { name: /^Peranmu di Satu Data/ })).toBeHidden();
    await page.keyboard.press("Tab");
    await expect(page.locator(".bd-jalur-fold a:focus")).toHaveCount(0);
  }

  step("reduced motion: no opening transition");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".bd-jalur-fold").first()).toHaveCSS("transition-property", "none");

  step("360 px: no horizontal scrolling with every Jalur open");
  const size = page.viewportSize();
  await page.setViewportSize({ width: 360, height: size.height });
  await toggle(folded.at(-1)).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await shot("360");
  await page.setViewportSize(size);

  step("keyboard: a Kelas row leads to its Kelas page");
  await page.getByRole("link", { name: /^Satu Arti untuk Satu Angka/ }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/belajar/kelas-5");
}
