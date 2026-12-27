// 3.3 Keterangan Tabel: the careless way on every screen, then the thoughtful one, up to the saved summary.
// Run from any `up` state in which 3.3 is open: saving leaves exactly one row, also when it was done before.
// Every case is read from the screen, never from a list in here.

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";

export default async function keteranganTabel({ page, expect, step, shot, db, fillCard }) {
  page.setDefaultTimeout(6000);
  const dock = (name) => page.locator(".ila-dock").getByRole("button", { name, exact: true });
  const says = (text) => expect(page.locator(".ila-result").last()).toContainText(text);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const start = async (task) => {
    const dialog = page.getByRole("dialog", { name: task });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Mulai" }).click();
    await expect(dialog).toBeHidden();
  };
  // Waits until everything that moves has come to rest
  const view = async (name) => {
    await page.evaluate(() => { window.lastPlaces = null; });
    await page.waitForFunction(() => {
      for (let el = document.querySelector("main .ila-card, .ila-summary"); el; el = el.parentElement) {
        if (getComputedStyle(el).opacity !== "1") return false;
      }
      const places = [...document.querySelectorAll(".ila-result, main section, main svg, main img")]
        .map((one) => one.getBoundingClientRect()).map(({ x, y }) => `${Math.round(x)} ${Math.round(y)}`).join();
      const still = places === window.lastPlaces && document.getAnimations().every((one) => one.playState !== "running");
      window.lastPlaces = places;
      return still;
    }, null, { polling: 120 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await shot(name, { fullPage: true });
  };

  /** The table on the stage: the letters above its columns and, per row, the name and the numbers. */
  const table = () =>
    page.locator(".l33-sheet table").evaluate((one) => ({
      letters: [...one.querySelectorAll("thead th")].slice(1).map((th) => th.textContent),
      rows: [...one.querySelectorAll("tbody tr")].map((tr) => ({
        name: tr.querySelector("th").textContent,
        cells: [...tr.querySelectorAll("td")].map((td) => Number(td.textContent)),
      })),
    }));
  const sendCrew = async ({ letters, rows }, letter) => {
    const column = letters.indexOf(letter);
    const most = rows.reduce((best, row) => (row.cells[column] > best.cells[column] ? row : best));
    await button(`Kirim tukang ke ${most.name}`).click();
    await expect(button(`Kirim tukang ke ${most.name}`)).toHaveAttribute("aria-pressed", "true");
    return most.name;
  };
  const write = (words) => button(`Tulis di tabel: ${words}`);
  const erase = (words) => button(`Hapus dari tabel: ${words}`);
  /** The words of the learner's own note that can still be put on the table. */
  const notes = () =>
    page.locator(".l33-note .l33-phrase").evaluateAll((all) => all.map((one) => one.textContent));
  const ask = (question) => page.locator(".l33-question", { hasText: question }).click();

  const rows = () =>
    db("select count(*)::int as n from step_completions sc join course_steps cs on cs.id = sc.step_id where cs.name = 'Keterangan Tabel'");
  const before = await rows();

  step("crew: R read as rusak, then the letter that was the worst a moment ago, then the note");
  await page.goto("/belajar/kelas-3/langkah-3");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("dialog", { name: /Kirim tukang/ })).toBeVisible();
  await page.waitForTimeout(1500); await shot("instruction", { fullPage: false });
  await start(/Kirim tukang/);
  await view("crew");
  await expect(dock("Kirim tukang")).toBeDisabled();
  const first = await table();
  await sendCrew(first, "R");
  await view("crew-chosen");
  await dock("Kirim tukang").click();
  await says("yang lepas cuma baut."); await says("Di kecamatan lain");
  await page.mouse.move(5, 5); // the pointer rests on the button after the click
  await expect(dock("Coba tabel lain")).toHaveCSS("background-color", AMBER);
  await expect(page.locator(".l33-row.l33-here")).toHaveCount(1);
  await view("crew-bolt");
  await dock("Coba tabel lain").click();
  await expect(page.getByRole("dialog")).toBeHidden(); // same task: not told twice
  let now = await table();
  expect(now).not.toEqual(first);
  await sendCrew(now, "B");
  await dock("Kirim tukang").click();
  await says("jembatannya baik-baik saja."); await view("crew-goat");
  await dock("Coba tabel lain").click();
  now = await table();
  await button("Buka catatan petugas").click();
  const note = await page.getByRole("region", { name: "Dari buku petugas" }).textContent();
  await view("crew-note");
  const found = /berat kutulis di (\w)|\b(\w) (?:untuk yang )?(?:kritis|sangat parah|awas putus)/.exec(note);
  await sendCrew(now, found[1] ?? found[2]);
  await dock("Kirim tukang").click();
  await says("Tukang tiba sebelum talinya putus.");
  await expect(dock("Lanjut")).not.toHaveCSS("background-color", AMBER);
  await view("crew-right"); await dock("Lanjut").click();

  step("your own table: sent bare, then half told, then complete");
  await start(/Kirim tabel lampu jalanmu/); await view("lamps");
  await dock("Kirim tabelnya").click(); // usable at once
  await says("Tiga orang menebak sendiri.");
  await expect(page.locator(".l33-readers .l33-here")).toHaveCount(3);
  await view("lamps-bare");
  await dock("Perbaiki tabelmu").click();
  await expect(page.locator(".ila-result")).toHaveCount(0); // the page gets shorter when the card has gone
  const [time, source, what, unit, extra] = await notes();
  await write(what).click();
  await expect(erase(what)).toBeVisible();
  // Dragged this time, not tapped
  await write(unit).hover(); // waits until the table has grown
  const to = await page.locator("[data-sheet]").boundingBox();
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 12 });
  await page.mouse.up();
  await expect(erase(unit)).toBeVisible();
  await view("lamps-half-told");
  await dock("Kirim tabelnya").click();
  await says("Satu orang menebak sendiri.");
  await expect(page.locator(".l33-readers")).toContainText("kira-kira tahun lalu, kata teman");
  await view("lamps-report-back");
  await dock("Perbaiki tabelmu").click();
  await expect(erase(what)).toBeVisible(); // what was written stays
  await write(time).focus(); await page.keyboard.press("Enter");
  await write(source).click();
  await write(extra).click();
  await expect(erase(extra)).toBeVisible();
  await view("lamps-told");
  await erase(extra).click(); // everything can be taken off again
  await expect(write(extra)).toBeVisible();
  await dock("Kirim tabelnya").click();
  await says("Tiga orang paham tanpa bertanya."); await says("referensi waktu");
  await view("lamps-right"); await dock("Lanjut").click();

  step("old file: sent as it is, then with everything replaced, then by the note");
  await start(/Kirim tabel ke pemadam/); await view("copy");
  const part = (i) => page.locator(".l33-part").nth(i); // subject, unit, time, source
  const oldTable = await table();
  await dock("Kirim tabelnya").click();
  await says("Mobil baru parkir di Pauh Duo."); await view("copy-parked");
  await dock("Coba tabel lain").click();
  await expect.poll(table).not.toEqual(oldTable);
  for (const i of [0, 1, 2, 3]) await part(i).click();
  await expect(page.locator(".l33-part--new")).toHaveCount(4);
  await view("copy-all-new");
  await dock("Kirim tabelnya").click();
  await expect(dock("Coba tabel lain")).toBeVisible();
  await expect(page.locator(".l33-part.l33-here")).not.toHaveCount(0);
  await view("copy-all-new-sent");
  await dock("Coba tabel lain").click();
  await expect(page.locator(".l33-part--new")).toHaveCount(0);
  const counted = (await page.getByRole("region", { name: "Catatan hitungan" }).textContent()).toLowerCase();
  for (const i of [0, 1, 2, 3]) {
    const text = (await part(i).textContent()).toLowerCase().replace(/^sumber: |[()]/g, "");
    const word = i === 0 ? text.split(" ").at(-1) : text; // the subject is told by its last word
    if (text !== "unit" && !counted.includes(word)) await part(i).click();
  }
  await view("copy-checked");
  await dock("Kirim tabelnya").click();
  await expect(dock("Lanjut")).toBeVisible();
  await says("Keterangan yang lama lengkap, tetapi");
  await view("copy-right"); await dock("Lanjut").click();

  step("Pak Hendra: three questions that help nobody");
  await start(/Tanyai Pak Hendra/); await view("ask");
  await expect(dock("Tanyakan")).toBeDisabled();
  const firstTrees = await table();
  await ask("Siapa yang mengetik"); await ask("Berkasnya disimpan"); await ask("H itu artinya");
  await expect(page.locator(".l33-question:disabled")).toHaveCount(5);
  await ask("H itu artinya"); // can be taken back
  await expect(dock("Tanyakan")).toBeDisabled();
  await ask("untuk rapat apa");
  await view("ask-chosen");
  await dock("Tanyakan").click();
  await expect(page.locator(".l33-answer")).toHaveCount(3);
  await expect(page.locator(".ila-result")).toHaveCount(0); // nothing is judged before the year has passed
  await view("ask-answered");
  await dock("Lihat setahun lagi").click();
  await says("Tiga orang harus menebak."); await says("tidak dipakai siapa pun");
  await expect(page.locator(".l33-readers")).toContainText("Jalannya tinggal 6 pohon.");
  await view("ask-bare-street");

  step("another table: only what is not on it yet");
  await dock("Terima tabel lain").click();
  await expect(dock("Tanyakan")).toBeVisible();
  expect(await table()).not.toEqual(firstTrees);
  const sheet = await page.locator(".l33-sheet").textContent();
  const needs = [
    ["Yang dihitung ini apa", /Pohon peneduh/], ["Satuannya apa", /\(batang\)/], ["Ini dihitung kapan", / 2026/],
    ["Angkanya dari mana", /Sumber:/], ["H itu artinya", /H = /],
  ];
  const missing = needs.filter(([, there]) => !there.test(sheet)).map(([question]) => question);
  expect(missing).toHaveLength(3);
  for (const question of missing) await ask(question);
  await dock("Tanyakan").click(); await view("ask-again-answered");
  await dock("Lihat setahun lagi").click();
  await says("Tidak ada yang perlu menebak."); await says("interpretabilitas");
  await expect(page.locator(".l33-readers .l33-here")).toHaveCount(0);
  await view("ask-right");

  step("the summary saves the Langkah once");
  const saved = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/belajar/kelas-3/langkah-3"));
  await dock("Lihat ringkasan").click();
  expect((await saved).ok()).toBe(true);
  await expect(page.getByRole("heading", { name: "Keterangan Tabel", exact: true })).toBeVisible();
  await fillCard();
  await expect(page.locator(".ila-summary")).toContainText("metadata");
  await expect(page.getByText("Hasil belajar belum tersimpan.")).toHaveCount(0);
  await view("summary");
  const after = await rows();
  expect(before[0].n).toBeLessThanOrEqual(1); // 0 the first time
  expect(after[0].n).toBe(1);

  step("Ulangi starts again, with another table and nothing chosen");
  await button("Ulangi").click();
  await start(/Kirim tukang/);
  expect(await table()).not.toEqual(first);
  await expect(dock("Kirim tukang")).toBeDisabled();
}
