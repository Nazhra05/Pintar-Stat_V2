// The texts of every screen of LANGKAH (for example 1-3). Right after "Mulai": a shot (<k><l>-<at>-0) and the sentence that
// stays on the stage. Then it presses at random until a screen was wrong three times, opens the hint, checks that it fits above
// the dock (360 px wide on mobile) and that "?" shows it again. STEPS=0,2 for some screens.
// Run from `up --state course-done`.
export default async function hintsRandom({ page, expect, step: say, shot }) {
  page.setDefaultTimeout(4000);
  if (page.viewportSize().width < 500) await page.setViewportSize({ width: 360, height: 740 });
  const [k, l] = process.env.LANGKAH.split("-");
  const any = (n) => Math.floor(Math.random() * n);
  const card = page.locator(".ila-result").last(); const dialog = page.locator("dialog[open]");
  const hint = page.locator(".ila-dock").getByRole("button", { name: "Beri petunjuk" });
  const primary = page.locator(".ila-dock .ila-dock-actions .ila-cta").last();
  const failures = [];
  const words = (text) => text.split(/\s+/).filter((word) => /[\p{L}\d]/u.test(word)).length;
  await page.goto(`/belajar/kelas-${k}/langkah-${l}`);
  const total = Number(await page.getByRole("progressbar").first().getAttribute("aria-valuemax"));
  for (const at of process.env.STEPS?.split(",").map(Number) ?? Array.from({ length: total }, (_, i) => i)) {
    const begin = Date.now(); let done = false;
    const open = async () => {
      await page.goto(`/belajar/kelas-${k}/langkah-${l}`);
      await page.evaluate(([a, b]) => localStorage.setItem(a, b), [`ila-progress:kelas-${k}-${l}`, String(at)]);
      await page.reload(); await page.waitForLoadState("networkidle");
    };
    await open(); let wrong = 0;
    await dialog.getByRole("button", { name: "Mulai" }).click(); await expect(dialog).toHaveCount(0);
    const onStage = page.locator(".ila-on-stage"); await expect(onStage).toBeVisible(); await page.waitForTimeout(900);
    const decides = await onStage.innerText(); say(`screen ${at}, on the stage: ${decides}`);
    expect(words(decides)).toBeLessThanOrEqual(12); await shot(`${k}${l}-${at}-0`, { fullPage: true });
    while (Date.now() - begin < 45000 && !done) {
      if (await dialog.count()) { await dialog.getByRole("button", { name: "Mulai" }).click().catch(() => {}); continue; }
      if (await card.count()) {
        const cls = (await card.getAttribute("class").catch(() => "")) ?? "";
        const retry = ((await primary.getAttribute("class").catch(() => "")) ?? "").includes("ila-cta--retry"); // else the card is on its way out
        if (cls.includes("--wrong") && !retry) continue;
        if (cls.includes("--wrong")) {
          wrong++;
          if (wrong < 3 && await hint.count()) throw new Error(`screen ${at}: button after ${wrong}`);
          if (wrong < 3) { await primary.click(); await expect(page.locator(".ila-result")).toHaveCount(0); continue; }
          await expect(hint).toBeVisible(); await page.waitForTimeout(450);
          const title = (await card.innerText()).split("\n")[0];
          await shot(`${k}${l}-${at}-a`, { fullPage: false }); await hint.click(); await page.waitForTimeout(450);
          const box = await card.boundingBox(); const bar = await page.locator(".ila-topbar").boundingBox();
          say(`screen ${at}: "${title}" card top ${Math.round(box.y)}, bar ends ${Math.round(bar.y + bar.height)}`);
          expect(box.y).toBeGreaterThan(bar.y + bar.height);
          expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
          await shot(`${k}${l}-${at}-b`, { fullPage: false });
          const ask = await card.locator(".ila-hint-ask").innerText();
          const explain = await card.locator(".ila-hint p").first().innerText();
          say(`screen ${at}, hint: ${explain} / ${ask}`); expect(words(explain)).toBeLessThanOrEqual(40);
          await primary.click(); await expect(page.locator(".ila-result")).toHaveCount(0);
          await page.waitForTimeout(300); if (await dialog.count()) await dialog.getByRole("button", { name: "Mulai" }).click();
          await page.getByRole("button", { name: "Lihat petunjuk" }).click(); await expect(dialog).toContainText(ask);
          done = true; break;
        }
        if (cls.includes("--right")) { await open(); wrong = 0; continue; }
      }
      for (const field of await page.locator("main input:enabled").all()) {
        if (/\p{L}/u.test(await field.inputValue().catch(() => ""))) continue; // a name that is filled in: a number would block the button
        const range = (await field.getAttribute("type").catch(() => "")) === "range";
        await field.fill(String(range ? any(Number(await field.getAttribute("max")) + 1) : 1 + any(30)), { timeout: 500 }).catch(() => {});
      }
      const open_ = "main button:enabled:not([aria-disabled=true]):not([aria-label^=\"Ambil kembali\"]):not([aria-pressed=true])"; const giveTo = page.locator("main button:enabled[aria-label^=\"Berikan ke\"]"); const targets = (await giveTo.count()) && Math.random() < 0.8 ? giveTo : page.locator(open_); const n = await targets.count();
      const off = await primary.isDisabled().catch(() => true);
      if (off && n === 0) { await page.waitForTimeout(100); continue; } // a click that waits would land on the retry button, uncounted
      const press = n > 0 && (off || Math.random() < 0.5);
      await (press ? targets.nth(any(n)) : primary).click({ timeout: 400 }).catch(() => {});
      await page.waitForTimeout(30);
    }
    say(`screen ${at}: ${done ? "done" : `ONLY ${wrong} wrong`} in ${Math.round((Date.now() - begin) / 1000)}s`);
    if (!done) failures.push(at);
  }
  expect(failures, "screens not reached").toEqual([]);
}
