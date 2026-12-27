// 0.3 Sensus, Survei, Kompromin: every mistake once, then the whole Langkah up to the summary.
// Run from `up --state course-done`.
const REQUEST_METHOD = {
  Sensus: /sepuluh tahun sekali|setiap usaha tani|setiap warung|setiap jorong|daftar lengkap/,
  Survei: /penumpang angkutan|harga beras|mencuci tangan|panen jagung|wisatawan/,
  Kompromin: /Puskesmas|izin usaha|siswa SD|penumpang terminal|beras bantuan/,
};

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";

export default async function sensusSurveiKompromin({ page, expect, step, shot }) {
  page.setDefaultTimeout(6000);
  const dock = (name) => page.locator(".ila-dock").getByRole("button", { name, exact: true });
  const house = (n) => page.getByRole("button", { name: new RegExp(`^Rumah ${n}, `) });
  const record = (text) => page.locator(".l03-record", { hasText: text });
  const says = (text) => expect(page.locator(".ila-dock")).toContainText(text);
  // The instruction covers the stage until it is read
  const start = async (task) => {
    const dialog = page.getByRole("dialog", { name: task });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Mulai" }).click();
    await expect(dialog).toBeHidden();
  };
  const next = async () => { await dock("Lanjut").click(); await page.waitForTimeout(600); };
  const view = async (name) => {
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await shot(name, { fullPage: true });
  };
  const ask = async (houses) => { for (const n of houses) await house(n).click(); };
  const dryAsked = () => page.locator('button[aria-label$="belum punya air"]').count();
  const spread = [2, 6, 11, 15, 17, 21, 28, 32, 34, 39];

  step("survei: houses in one corner, then an estimate that ignores them, then a spread sample");
  await page.goto("/belajar/kelas-0/langkah-3");
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1500); await shot("instruction", { fullPage: false });
  await start(/belum punya air bersih/);
  await ask([31, 32, 33, 34, 35, 36, 37, 38, 39, 40]);
  await house(1).click({ force: true }); // the eleventh house: time is up
  await expect(house(1)).toHaveAccessibleName(/belum ditanya/);
  // None of these ten is dry, so the estimate that follows is 0: the button waits until it is chosen
  await expect(dock("Kirim perkiraan")).toBeDisabled();
  await page.locator("#l03-estimate").focus(); await page.keyboard.press("ArrowRight"); await page.keyboard.press("ArrowLeft");
  await expect(page.locator(".l03-estimate output")).toHaveText("0 rumah");
  await dock("Kirim perkiraan").click();
  await says("Meleset jauh, sebenarnya 12 rumah.");
  await page.mouse.move(5, 5); // the pointer rests on the button after the click
  await expect(dock("Coba di nagari lain")).toHaveCSS("background-color", AMBER); await view("survei-corner");
  await dock("Coba di nagari lain").click();
  await expect(page.getByRole("dialog")).toBeHidden(); // same task: not told twice
  await page.getByRole("button", { name: "Lihat petunjuk" }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Lihat petunjuk" })).toBeFocused();
  await expect(dock("Kirim perkiraan")).toBeDisabled();
  await ask(spread);
  const estimate = (await dryAsked()) * 4;
  await expect(page.locator(".l03-estimate output")).toHaveText("? rumah");
  await page.locator("#l03-estimate").fill("5"); await dock("Kirim perkiraan").click();
  await says("Belum cocok dengan jawaban warga."); await dock("Ubah perkiraan").click();
  await page.locator("#l03-estimate").fill(String(estimate)); await dock("Kirim perkiraan").click();
  await says("Cara ini namanya Survei");
  await expect(dock("Lanjut")).not.toHaveCSS("background-color", AMBER); await view("survei"); await next();

  step("sensus: the closed houses are missing at first");
  await start(/petugas BPS/);
  for (const n of [1, 9, 17, 25, 33]) await house(n).click();
  await dock("Kirim hitungan").click(); await says("orang tidak ikut terhitung."); await view("sensus-missing");
  await dock("Lanjut mendata").click();
  const closed = page.getByRole("button", { name: /tidak ada orang/ });
  while (await closed.count()) await closed.first().click();
  await dock("Kirim hitungan").click(); await says("Cara ini namanya Sensus"); await view("sensus"); await next();

  step("Kompromin: from house to house first, then the books");
  await start(/kartu keluarga baru/); await view("places");
  await page.getByRole("button", { name: "Rumah warga" }).click(); await says("jawabannya belum ada."); await view("houses-too-slow");
  await dock("Cari di tempat lain").click();
  await page.getByRole("button", { name: "Buku loket di kantor" }).click();
  for (const row of await record("Kartu keluarga baru").all()) await row.click();
  await dock("Kirim jawaban").click(); await says("ikut terambil"); await dock("Perbaiki").click();
  for (const date of ["29 Mei", "1 Juli"]) await record(date).click();
  await dock("Kirim jawaban").click(); await says("Cara ini namanya Kompromin"); await view("kompromin"); await next();

  step("what the complaint book does not know");
  await start(/^Kata rekanmu/);
  const numbers = (texts) => texts.map((text) => Number(text.match(/\d+/)[0]));
  const inBook = numbers(await page.locator(".l03-complaints li").allTextContents());
  const dry = numbers(await page.locator('button[aria-label$="belum punya air"]').evaluateAll((all) => all.map((el) => el.getAttribute("aria-label"))));
  await house(inBook[0]).click(); await dock("Kirim").click(); await says(`Rumah ${inBook[0]} ada di buku keluhan.`);
  await dock("Perbaiki").click(); await house(inBook[0]).click();
  for (const n of dry.filter((n) => !inBook.includes(n))) await house(n).click();
  await dock("Kirim").click(); await says("Ada 7 rumah yang tidak tercatat."); await view("unrecorded"); await next();

  step("requests: the same answer every time, then the right ones");
  const answerAll = async (choose) => {
    while (await page.locator(".l03-letter--top").count()) {
      await page.getByRole("radio", { name: choose(await page.locator(".l03-letter--top p").innerText()) }).click();
      await dock("Kirim").click();
      const widest = await page.evaluate(async () => {
        let most = 0;
        for (const end = performance.now() + 650; performance.now() < end; ) {
          await new Promise(requestAnimationFrame);
          most = Math.max(most, document.documentElement.scrollWidth - document.documentElement.clientWidth);
        }
        return most;
      });
      expect(widest, "a letter that leaves does not widen the page").toBe(0);
    }
  };
  await start(/^Empat permintaan data masuk/); await view("pile");
  await answerAll(() => "Kompromin");
  await says("Ada yang belum terjawab"); await view("requests-wrong");
  await dock("Terima permintaan baru").click(); await start(/permintaan data baru masuk/);
  await answerAll((text) => Object.keys(REQUEST_METHOD).find((name) => REQUEST_METHOD[name].test(text)));
  await says("Semua permintaan terjawab."); await view("requests");
  await dock("Lihat ringkasan").click();
  await expect(page.getByRole("button", { name: "Ulangi" })).toBeVisible();

  step("the card: the words go back together, a hint after the third time, then Lanjut opens");
  const word = (name) => page.locator(".ila-bank").getByRole("button", { name, exact: true });
  const locked = page.locator("button.ila-summary-next");
  const cardHeight = () => page.locator(".ila-summary").evaluate((card) => card.offsetHeight);
  await page.waitForTimeout(2600);
  await expect(locked).toBeDisabled(); const height = await cardHeight(); await view("card-open");
  for (const order of [["Survei", "Kompromin", "Sensus"], ["Sensus", "Survei", "Kompromin"], ["Kompromin", "Survei", "Sensus"]]) {
    await expect(page.getByRole("button", { name: "Beri petunjuk" })).toHaveCount(0);
    for (const name of order) await word(name).click();
    await expect(page.locator(".ila-gap button")).toHaveCount(3);
    await expect(page.locator(".ila-bank li button")).toHaveCount(3);
    await expect(locked).toBeDisabled();
  }
  expect(await page.locator(".ila-word").evaluateAll((all) => all.filter((el) => { const t = document.createRange(); t.selectNodeContents(el); return t.getBoundingClientRect().width > el.clientWidth; }).length), "words that do not fit").toBe(0);
  await page.waitForTimeout(500); await view("card-hint-button");
  await page.getByRole("button", { name: "Beri petunjuk" }).click();
  await expect(page.getByText("atau membuka buku catatan?")).toBeVisible(); await view("card-hint");
  // A word is dragged into the second gap, taken back, and the rest is tapped
  const from = await word("Sensus").boundingBox(); const to = await page.locator(".ila-gap").nth(1).boundingBox();
  await page.mouse.move(from.x + 30, from.y + 18); await page.mouse.down();
  await page.mouse.move(to.x + 40, to.y + 18, { steps: 12 }); await page.mouse.up();
  await expect(page.locator(".ila-gap").nth(1).getByRole("button", { name: "Sensus" })).toBeVisible();
  await page.waitForTimeout(500); await view("card-one-word");
  await page.locator(".ila-gap").getByRole("button", { name: "Sensus" }).click(); await expect(word("Sensus")).toBeVisible();
  for (const name of ["Kompromin", "Sensus", "Survei"]) await word(name).click();
  await expect(page.locator("a.ila-summary-next")).toBeVisible();
  expect(await cardHeight()).toBe(height);
  await page.waitForTimeout(900); await view("summary");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

  step("Ulangi starts again in another nagari");
  await page.getByRole("button", { name: "Ulangi" }).click();
  await start(/belum punya air bersih/);
  await expect(dock("Kirim perkiraan")).toBeDisabled();
}
