// The focus ring belongs to the keyboard: with a mouse or a finger no button may show it, also when
// the app moves the focus itself (a dialog opens or closes, a pressed button is switched off).
// With the keyboard it must always show. Run from `up --state course-done`.
export default async function focusRing({ page, expect, step }) {
  page.setDefaultTimeout(6000);
  const ringed = () =>
    page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body || el.matches("input, textarea, select")) return null;
      const css = getComputedStyle(el);
      return css.outlineStyle !== "none" && css.outlineWidth !== "0px"
        ? `${el.tagName} ${el.getAttribute("aria-label") ?? el.textContent.trim().slice(0, 30)}`
        : null;
    });
  const noRing = async (where) => { await page.waitForTimeout(250); const found = await ringed(); step(`${where}: ${found ?? "no ring"}`); failures.push(...(found ? [`${where}: ${found}`] : [])); };
  const failures = [];
  const open = async (url) => { await page.goto(url); await page.waitForLoadState("networkidle"); await page.waitForTimeout(400); };
  const button = (name) => page.getByRole("button", { name, exact: true });

  step("pointer only");
  await open("/belajar/kelas-1/langkah-1"); await noRing("1.1 instruction on load");
  await button("Mulai").click(); await noRing("1.1 after Mulai");
  await button("Lihat petunjuk").click(); await noRing("1.1 instruction again");
  await button("Mulai").click(); await noRing("1.1 back on the question mark");
  const told = async (label) => { await page.locator(".moment-say").click({ force: true }); await button(label).click(); };
  await open("/belajar/kelas-0/langkah-3"); await page.locator(".moment-say").click(); await noRing("0.3 story with its button");
  await told("Lanjut"); await told("Mulai"); await noRing("0.3 after Mulai");
  for (const n of [2, 6, 11, 15, 17, 21, 28, 32, 34, 39]) await page.getByRole("button", { name: new RegExp(`^Rumah ${n}, `) }).click();
  await page.locator("#l03-estimate").fill("12"); await button("Kirim perkiraan").click();
  await page.locator(".moment-say").click(); await noRing("0.3 result");
  await open("/belajar/kelas-0"); await button("Yang akan kamu kuasai").click(); await noRing("Kelas dialog");
  await button("Tutup").click(); await noRing("Kelas dialog closed");
  await open("/pustaka"); await page.locator("main button").first().click(); await noRing("Pustaka");

  step("keyboard");
  await open("/belajar/kelas-1/langkah-1"); await page.keyboard.press("Tab"); await page.keyboard.press("Shift+Tab");
  expect(await ringed(), "the ring shows with the keyboard").not.toBeNull();
  await page.keyboard.press("Enter"); await page.waitForTimeout(300); await page.keyboard.press("Tab");
  expect(await ringed(), "and on the page behind the dialog").not.toBeNull();

  expect(failures).toEqual([]);
}
