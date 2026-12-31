// The hint after three wrong tries, on every screen of 0.1 (360 px wide on mobile): the button only at the third,
// and "?" tells the story again with the hint at its end. "?" also draws the eye once, after the first wrong try.
// For the Langkah with a result card: `hints-random.mjs`. Run from `up --state course-done`.
export default async function hints({ page, expect, step, shot }) {
  page.setDefaultTimeout(6000);
  if (page.viewportSize().width < 500) await page.setViewportSize({ width: 360, height: 640 });
  const dock = (name) => page.locator(".ila-dock").getByRole("button", { name, exact: true });
  const button = (name) => page.getByRole("button", { name });
  const hintButton = button("Beri petunjuk");
  const next = page.locator(".moment-next");
  const all = async () => { await page.locator(".moment-say").click({ force: true }); await expect(next).toBeVisible(); };
  // Through everything that is told, up to the work; returns the last text
  const listen = async () => {
    let text = "";
    for (;;) {
      await all(); text = await page.locator(".moment").innerText();
      const label = await next.innerText(); await next.click(); await page.waitForTimeout(450);
      if (label !== "Lanjut") return text;
    }
  };
  await page.addInitScript(() => {
    window.looks = 0;
    document.addEventListener("animationstart", (event) => { if (event.animationName === "ila-instruction-ring") window.looks += 1; });
  });
  const looks = () => page.evaluate(() => window.looks);
  const open = async (at) => {
    await page.goto("/belajar/kelas-0/langkah-1");
    await page.evaluate((v) => localStorage.setItem("ila-progress:kelas-0-1", v), String(at));
    await page.reload(); await page.waitForLoadState("networkidle"); await page.waitForTimeout(500);
    await listen();
  };
  // attempt(i) ends with a wrong result; `again` is the button for another try, `story` whether a new case is told
  const stuck = async (name, at, attempt, again, story) => {
    step(`${name}: two wrong tries without a button, the third with one`);
    await open(at);
    for (let i = 0; i < 3; i++) {
      await attempt(i);
      await expect(page.locator(".moments--wrong")).toBeVisible(); await all();
      while ((await next.innerText()) !== again) { await expect(hintButton).toHaveCount(0); await next.click(); await page.waitForTimeout(100); await all(); }
      if (i < 2) {
        await expect(hintButton).toHaveCount(0); expect(await looks()).toBe(i);
        await next.click(); await page.waitForTimeout(450);
        if (story) await listen();
        await expect.poll(looks).toBe(1);
      }
    }
    await expect(hintButton).toBeVisible(); await page.waitForTimeout(400); await shot(`${name}-button`, { fullPage: false });
    await hintButton.click(); await page.waitForTimeout(450); await all();
    await expect(hintButton).toHaveCount(0); await expect(next).toHaveText(again); await expect(next).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await page.waitForTimeout(400); await shot(`${name}-hint`, { fullPage: true });
    const hint = await page.locator(".moment-say").innerText();
    await next.click(); await page.waitForTimeout(450);
    if (story) await listen();
    await button("Lihat petunjuk").click(); await page.waitForTimeout(450);
    expect(await listen()).toContain(hint);
    await expect(page.locator(".l01-stage")).toBeVisible();
    await page.waitForTimeout(600); expect(await looks()).toBe(1);
  };
  const give = async (paper, guests) => {
    for (const guest of guests) { await button(paper).click(); await button(new RegExp(`^${guest},`)).click(); }
  };
  await stuck("01-guests", 0, async (i) => {
    await give(i === 2 ? "Daftar nama" : "Rekap jumlah", [["Kurir", "Kepala dinas"], ["Petugas loket", "Kurir"], ["Sopir truk", "Penyiar radio"]][i]);
    await dock("Serahkan").click();
  }, "Terima tamu lain", true);
  step("solved after the hint: the next screen counts from the start");
  await give("Rekap jumlah", ["Petugas gudang"]); await give("Daftar nama", ["Kepala dinas"]);
  await dock("Serahkan").click(); await expect(page.locator(".moments--right")).toBeVisible(); await all();
  await expect(hintButton).toHaveCount(0); await next.click(); await page.waitForTimeout(450); await listen();
  await button(/^Rata-rata di papan/).click(); await expect(page.locator(".moments--wrong")).toBeVisible(); await all(); await expect(hintButton).toHaveCount(0);
  await stuck("01-call", 1, async () => { await button(/^Rata-rata di papan/).click(); }, "Terima telepon lain", true);
  await stuck("01-board", 1, async (i) => {
    if (i === 0) { await button("Catatan Pak Andi, 246 kg").click(); await expect(page.locator(".moment")).toContainText("sudah betul"); await listen(); }
    await page.getByLabel("Total", { exact: true }).fill("5"); await page.getByLabel("Rata-rata", { exact: true }).fill("5");
    await dock("Tulis di papan").click();
  }, "Hitung lagi", false);
  const RESULT = /^(Suhu tertinggi|Jumlah per|Rata-rata berat|Peserta per|Total sebulan)/;
  await stuck("01-leak", 2, async () => {
    for (const doc of await page.locator(".l01-doc").all()) if (RESULT.test(await doc.getAttribute("aria-label"))) await doc.click();
    await dock("Bawa keluar").click();
  }, "Coba di lemari lain", true);
}
