// A learner who never reads: presses whatever can be pressed, at random, for LANGKAH (for example 0-3).
// PASS means that this did not get them to the summary within 300 presses. Run from `up --state course-done`:
//   LANGKAH=0-3 node .../control.mjs drive .../lazy-learner.mjs --viewport mobile
const PRESSES = 300;

export default async function lazyLearner({ page, step, shot, expect }) {
  page.setDefaultTimeout(1500);
  const [kelas, langkah] = (process.env.LANGKAH ?? "").split("-");
  expect(langkah, "set LANGKAH, for example 0-3").toBeTruthy();
  const any = (n) => Math.floor(Math.random() * n);
  await page.goto(`/belajar/kelas-${kelas}/langkah-${langkah}`);
  await page.waitForLoadState("networkidle");

  let screen = null;
  let presses = 0;
  for (; presses < PRESSES; presses++) {
    if (await page.getByRole("button", { name: "Ulangi", exact: true }).count()) break;
    const now = await page.getByRole("progressbar").first().getAttribute("aria-valuenow").catch(() => screen);
    if (now !== screen) step(`screen ${(screen = now)} after ${presses} presses`);
    const start = page.locator("dialog[open]").getByRole("button").last();
    if (await start.count()) { await start.click().catch(() => {}); continue; }
    // What is told (D-67): a tap shows all of it, and then its button
    if (await page.locator(".moment").count()) {
      await page.locator(".moment-say").click({ force: true, timeout: 600 }).catch(() => {});
      await page.locator(".moment-next").click({ timeout: 900 }).catch(() => {});
      continue;
    }
    for (const field of await page.locator("main input:enabled").all()) {
      const range = (await field.getAttribute("type")) === "range";
      await field.fill(String(range ? any(Number(await field.getAttribute("max")) + 1) : any(100))).catch(() => {});
    }
    const targets = page.locator("main button:enabled:not([aria-disabled=true])");
    const primary = page.locator(".ila-dock .ila-cta").last();
    const count = await targets.count();
    const press = count > 0 && ((await primary.count()) === 0 || (await primary.isDisabled().catch(() => true)) || Math.random() < 0.6);
    await (press ? targets.nth(any(count)) : primary).click({ timeout: 600 }).catch(() => {});
    await page.waitForTimeout(40);
  }
  await shot("end");
  step(presses < PRESSES ? `finished after ${presses} presses without reading` : `stuck on screen ${screen}`);
  expect(presses, "the Langkah can be passed without reading").toBe(PRESSES);
}
