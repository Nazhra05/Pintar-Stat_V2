// 0.3 Sensus, Survei, Kompromin in three moments (D-67): June and July at the office of the camat. Every mistake once,
// then the whole Langkah up to the summary. Run from `up --state course-done`.
const REQUEST_METHOD = {
  Sensus: /semua warung|jumlah pasti penduduk|setiap usaha tani/,
  Survei: /penumpang angkutan|harga beras|mencuci tangan/,
  Kompromin: /dari terminal|siswa SD|beras bantuan/,
};

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";

export default async function sensusSurveiKompromin({ page, expect, step, shot }) {
  page.setDefaultTimeout(6000);
  const dock = (name) => page.locator(".ila-dock").getByRole("button", { name, exact: true });
  const house = (n) => page.getByRole("button", { name: new RegExp(`^Rumah ${n}, `) });
  const record = (text) => page.locator(".l03-record", { hasText: text });
  const moment = page.locator(".moment");
  const next = page.locator(".moment-next");
  const task = (text) => expect(page.getByRole("heading", { level: 1, name: text })).toBeVisible();
  const view = async (name) => {
    await page.waitForTimeout(700);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await shot(name, { fullPage: true });
  };
  // What is told: nothing beside it, and the way on only after the last word. A tap shows all of it.
  const told = async (text, label, name) => {
    await expect(moment).toContainText(text);
    await expect(page.locator(".ila-dock")).toHaveCount(0);
    await expect(page.locator(".l03-stage, .l03-books, .l03-places")).toHaveCount(0);
    await page.waitForTimeout(350);
    if (!(await next.count())) await page.locator(".moment-say").click({ force: true });
    await expect(next).toHaveText(label); await expect(next).toBeFocused();
    if (name) await view(name);
    await next.click();
  };
  const ask = async (houses) => { for (const n of houses) await house(n).click(); };
  const dryAsked = () => page.locator('button[aria-label$="belum punya air"]').count();
  const spread = [2, 6, 11, 15, 17, 21, 28, 32, 34, 39];
  const slider = page.locator("#l03-estimate");

  step("survei: houses in one corner, then an estimate that ignores them, then a spread sample");
  await page.goto("/belajar/kelas-0/langkah-3");
  await told("memperpanjang pipa air di satu nagari.", "Lanjut", "story-pipe");
  await told("Kamu hanya sempat ke sepuluh rumah.", "Mulai", "story-camat");
  await task("Ketuk 10 rumah yang bisa mewakili seluruh nagari"); await view("nagari");
  await ask([31, 32, 33, 34, 35, 36, 37, 38, 39, 40]);
  await task(/^Geser untuk memperkirakan/);
  await house(1).click({ force: true }); // the eleventh house
  await expect(house(1)).toHaveAccessibleName(/belum ditanya/);
  // None of these ten is dry, so the estimate that follows is 0: no button until it is chosen
  await expect(dock("Kirim perkiraan")).toHaveCount(0);
  await slider.focus(); await page.keyboard.press("ArrowRight"); await page.keyboard.press("ArrowLeft");
  await expect(page.locator(".l03-estimate output")).toHaveText("0 rumah"); await view("estimate");
  await dock("Kirim perkiraan").click();
  await expect(house(1)).toHaveAccessibleName(/punya air/); await page.waitForTimeout(400); await shot("revealed", { fullPage: false });
  await expect(moment).toContainText("Perkiraanmu 0, sebenarnya 12 rumah.");
  await page.locator(".moment-say").click(); await expect(next).toHaveCSS("background-color", AMBER);
  await told("Kamu tidak bertanya ke satu rumah pun di sini.", "Coba di nagari lain", "survei-corner");
  await told("Camat juga bertanya tentang nagari lain.", "Mulai");
  await expect(dock("Kirim perkiraan")).toHaveCount(0);
  await ask(spread);
  const estimate = (await dryAsked()) * 4;
  await expect(page.locator(".l03-estimate output")).toHaveText("? rumah");
  await slider.fill("5"); await dock("Kirim perkiraan").click();
  await told("Kenapa dari 40 rumah perkiraanmu hanya 5?", "Ubah perkiraan", "survei-ignored");
  await slider.fill(String(estimate)); await dock("Kirim perkiraan").click();
  await told("Cara seperti ini disebut survei.", "Lanjut", "survei");

  step("sensus: a street and the closed houses are missing at first");
  await told("BPS memintamu menjadi petugas.", "Lanjut", "story-officer");
  await told("Satu orang pun tidak boleh terlewat.", "Mulai", "story-everybody");
  await task("Ketuk tiap jalan untuk menghitung penghuninya");
  for (const n of [1, 9, 17, 25]) await house(n).click();
  await dock("Kirim hitungan").click(); await page.waitForTimeout(500); await shot("sensus-framed", { fullPage: false });
  await told("Kami tinggal di jalan paling bawah.", "Lanjut menghitung", "sensus-street");
  await house(33).click(); await page.waitForTimeout(1000); await view("sensus-closed");
  await dock("Kirim hitungan").click(); await expect(moment).toContainText("orang belum terhitung.");
  await told("saya sedang di sawah.", "Lanjut menghitung", "sensus-missing");
  const closed = page.getByRole("button", { name: /tidak ada orang/ });
  await expect(closed).toHaveCount(2);
  while (await closed.count()) await closed.first().click();
  await dock("Kirim hitungan").click(); await told("Cara seperti ini disebut sensus,", "Lanjut", "sensus");

  step("Kompromin: from house to house first, then the books");
  await told("berapa kartu keluarga baru yang terbit bulan Juni.", "Lanjut", "story-cards");
  await told("jawabannya ditunggu sore ini.", "Mulai", "story-afternoon");
  await task("Pilih tempat mencari jawabannya"); await view("places");
  await page.getByRole("button", { name: "Rumah warga" }).click();
  await told("Kamu baru sempat ke 2 rumah.", "Cari di tempat lain", "houses-too-slow");
  await page.getByRole("button", { name: "Buku loket di kantor" }).click();
  await task("Ketuk semua kartu keluarga baru yang terbit bulan Juni");
  for (const row of await record("Kartu keluarga baru").all()) await row.click();
  await view("books"); await dock("Kirim jawaban").click(); await told("Yang ini terbit tanggal 29 Mei.", "Hitung lagi", "record-too-many");
  for (const date of ["29 Mei", "1 Juli", "24 Juni"]) await record(date).click();
  await dock("Kirim jawaban").click(); await told("Kartu keluarga saya terbit tanggal 24 Juni.", "Hitung lagi", "record-forgotten");
  await record("24 Juni").click(); await dock("Kirim jawaban").click(); await expect(moment).toContainText("5 kartu keluarga, selesai sebelum sore!");
  await told("Cara ini disebut Kompromin,", "Lanjut", "kompromin");

  step("what the complaint book does not know");
  await told("isinya hanya 5 rumah.", "Lanjut", "story-book");
  await told("lebih banyak rumah yang belum punya air.", "Mulai", "story-buckets");
  await task("Ketuk rumah tanpa air yang tidak tertulis di buku");
  const numbers = (texts) => texts.map((text) => Number(text.match(/\d+/)[0]));
  const inBook = numbers(await page.locator(".l03-complaints li").allTextContents());
  const dry = numbers(await page.locator('button[aria-label$="belum punya air"]').evaluateAll((all) => all.map((el) => el.getAttribute("aria-label"))));
  await house(inBook[0]).click(); await dock("Kirim daftar").click();
  await expect(page.locator(".l03-house--here")).toHaveCount(1);
  await told(`Rumah ${inBook[0]} sudah tertulis di buku keluhan.`, "Perbaiki daftar", "unrecorded-in-book");
  await house(inBook[0]).click(); await house(40).click(); await dock("Kirim daftar").click();
  await told("Air di rumah saya sudah lancar.", "Perbaiki daftar", "unrecorded-has-water"); await house(40).click();
  const missing = dry.filter((n) => !inBook.includes(n));
  await house(missing[1]).click(); await dock("Kirim daftar").click();
  await told(`Saya tinggal di rumah ${missing[0]}.`, "Perbaiki daftar", "unrecorded-forgotten");
  for (const n of missing.filter((_, i) => i !== 1)) await house(n).click();
  await view("unrecorded"); await dock("Kirim daftar").click(); await expect(moment).toContainText("7 rumah lagi mendapat pipa air!");
  await told("hanya mengenal yang pernah tercatat.", "Lanjut", "unrecorded-right");

  step("requests, one at a time: the same advice every time, then the right one");
  await told("Kamu sudah mencoba tiga cara mengumpulkan data.", "Lanjut", "story-visitors");
  // A new request, once what came of the one before has left
  const asks = page.locator(".moments:not(.moments--right, .moments--wrong) .moment-say");
  const hear = async (name) => { await expect(page.locator(".moments--right, .moments--wrong")).toHaveCount(0); const text = await asks.textContent(); await told("Pegawai", "Mulai", name); return text; };
  const advise = async (method, right, name) => {
    await task("Pilih cara yang cocok untuk permintaan ini");
    await expect(dock("Kirim saran")).toHaveCount(0);
    await page.getByRole("radio", { name: method }).click(); if (name) await view(`${name}-work`);
    await dock("Kirim saran").click(); await expect(page.locator(right ? ".moments--right" : ".moments--wrong")).toBeVisible();
    await page.locator(".moment-say").click(); if (name) await view(name);
  };
  const methodFor = (text) => Object.keys(REQUEST_METHOD).find((name) => REQUEST_METHOD[name].test(text));
  for (let i = 0; i < 4; i++) {
    const right = methodFor(await hear(i === 0 ? "request" : null)) === "Kompromin";
    await advise("Kompromin", right, i < 2 ? `advice-${i}` : null);
    await next.click();
  }
  for (let i = 0; ; i++) {
    expect(i, "requests until every method was right once").toBeLessThan(4);
    await advise(methodFor(await hear()), true, `advice-right-${i}`);
    const last = (await next.textContent()) === "Lihat ringkasan";
    const saved = last ? page.waitForRequest((r) => r.method() === "POST" && r.url().includes("/belajar/kelas-0/langkah-3")) : null;
    await next.click();
    if (!saved) continue;
    expect((await saved).postDataJSON()).toEqual([0, 3]);
    expect((await (await saved).response()).ok()).toBe(true);
    break;
  }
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

  step("Ulangi starts again in the first nagari");
  await page.getByRole("button", { name: "Ulangi" }).click();
  await told("memperpanjang pipa air", "Lanjut"); await told("sepuluh rumah.", "Mulai");
  await expect(page.locator('button[aria-label$="belum ditanya"]')).toHaveCount(40);
}
