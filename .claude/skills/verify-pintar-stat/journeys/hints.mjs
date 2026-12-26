// The hint after three wrong tries, on every screen of 0.1 (360 px wide on mobile): the button only at the third,
// the hint above the dock, and "?" shows it again. "?" also draws the eye once, after the first wrong try. Run from `up --state course-done`.
export default async function hints({ page, expect, step, shot }) {
  page.setDefaultTimeout(6000);
  const phone = page.viewportSize().width < 500;
  if (phone) await page.setViewportSize({ width: 360, height: 740 });
  const dock = (name) => page.locator(".ila-dock").getByRole("button", { name, exact: true });
  const button = (name) => page.getByRole("button", { name });
  const hintButton = page.locator(".ila-dock").getByRole("button", { name: "Beri petunjuk" });
  const card = page.locator(".ila-result");
  const mulai = async () => {
    const b = page.locator("dialog[open]").getByRole("button", { name: "Mulai" });
    if (await page.locator("dialog[open]").count()) { await b.click(); await expect(page.locator("dialog[open]")).toHaveCount(0); }
  };
  await page.addInitScript(() => {
    window.looks = 0;
    document.addEventListener("animationstart", (event) => { if (event.animationName === "ila-instruction-ring") window.looks += 1; });
  });
  const looks = () => page.evaluate(() => window.looks);
  const open = async (langkah, at) => {
    await page.goto(`/belajar/kelas-0/langkah-${langkah}`);
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [`ila-progress:kelas-0-${langkah}`, String(at)]);
    await page.reload(); await page.waitForLoadState("networkidle");
    await expect(page.locator("dialog[open]")).toBeVisible(); await mulai();
  };
  // attempt(i) ends with a wrong result; `again` is the button for another try
  const stuck = async (name, langkah, at, attempt, again) => {
    step(`${name}: two wrong tries without a button, the third with one`);
    await open(langkah, at);
    for (let i = 0; i < 3; i++) {
      await mulai();
      await attempt(i);
      await expect(card).toHaveClass(/ila-result--wrong/);
      if (i < 2) {
        await expect(hintButton).toHaveCount(0); expect(await looks()).toBe(i);
        await dock(again).click(); await expect(card).toHaveCount(0);
        if (await page.locator("dialog[open]").count()) { step("a new task: \"?\" waits for its instruction to close"); expect(await looks()).toBe(i); await mulai(); }
        await expect.poll(looks).toBe(1);
        if (i === 0) {
          // Held in the middle, or the picture comes too late
          await page.locator(".ila-instruction-open--look").evaluate((look) => look.getAnimations({ subtree: true }).forEach((a) => { a.pause(); a.currentTime = 850; }));
          await shot(`${name}-look`, { fullPage: false });
        }
      }
    }
    await expect(hintButton).toBeVisible();
    await page.waitForTimeout(500); await shot(`${name}-button`, { fullPage: false });
    await hintButton.click();
    await expect(card.locator(".ila-hint")).toBeVisible(); await expect(hintButton).toHaveCount(0);
    await expect(dock(again)).toBeFocused();
    await page.waitForTimeout(450);
    const box = await card.boundingBox(); const top = await page.locator(".ila-topbar").boundingBox();
    step(`card ${Math.round(box.y)}..${Math.round(box.y + box.height)} of ${page.viewportSize().height}`);
    expect(box.y).toBeGreaterThan(top.y + top.height);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await shot(`${name}-hint`, { fullPage: false });
    const ask = await card.locator(".ila-hint-ask").innerText();
    await dock(again).click(); await expect(card).toHaveCount(0);
    if (await page.locator("dialog[open]").count()) { await expect(page.locator("dialog[open] .ila-hint")).toHaveCount(0); await mulai(); }
    await button("Lihat petunjuk").click();
    await expect(page.locator("dialog[open]")).toContainText(ask);
    await page.waitForTimeout(550); await shot(`${name}-question-mark`, { fullPage: false });
    await mulai();
    await page.waitForTimeout(600); expect(await looks()).toBe(1);
  };
  await stuck("01-guests", 1, 0, async (i) => {
    const paper = i === 2 ? /^Daftar \d+/ : /^Rekap penerima/;
    const guests = [["Kurir", "Kepala dinas"], ["Petugas loket", "Kurir"], ["Sopir truk", "Penyiar radio"]][i];
    for (const guest of guests) { await button(paper).click(); await button(new RegExp(`^${guest},`)).click(); }
    await dock("Serahkan").click();
  }, "Terima tamu lain");
  step("solved after the hint: the next screen counts from the start");
  for (const [paper, guest] of [[/^Rekap penerima/, "Petugas gudang"], [/^Daftar \d+/, "Kepala dinas"]]) { await button(paper).click(); await button(new RegExp(`^${guest},`)).click(); }
  await dock("Serahkan").click(); await expect(card).toHaveClass(/ila-result--right/); await expect(hintButton).toHaveCount(0);
  await dock("Lanjut").click(); await expect(page.locator("dialog[open]")).toBeVisible(); await mulai();
  await button(/^Rata-rata di papan/).click(); await expect(card).toHaveClass(/ila-result--wrong/); await expect(hintButton).toHaveCount(0);
  await stuck("01-call", 1, 1, async () => { await button(/^Rata-rata di papan/).click(); }, "Terima telepon lain");
  await stuck("01-board", 1, 1, async (i) => {
    if (i === 0) await button("Catatan Pak Andi, 246 kg").click();
    await page.getByLabel("Total", { exact: true }).fill("5"); await page.getByLabel("Rata-rata", { exact: true }).fill("5");
    await dock("Tulis di papan").click();
  }, "Hitung lagi");
  const RESULT = /^Map (Suhu tertinggi|Jalan rusak per|Banyaknya|Rata-rata berat|Grafik|Peserta pelatihan per|Total hujan|Rumah rusak per)/;
  await stuck("01-leak", 1, 2, async () => {
    for (const f of await page.locator(".l01-folder").all()) if (RESULT.test(await f.getAttribute("aria-label"))) await f.click();
    await dock("Bawa keluar").click();
  }, "Coba di lemari lain");
}
