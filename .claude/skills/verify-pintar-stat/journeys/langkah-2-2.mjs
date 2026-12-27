// 2.2 Persentase: the careless way on every screen, then the thoughtful one, up to the saved summary.
// Run from any `up` state in which 2.2 is open: saving leaves exactly one row, also when it was done before.
// Every case is read from the screen, never from a list in here.

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";
const sum = (numbers) => numbers.reduce((a, b) => a + b, 0);
const numberIn = (text) => Number(text.replace(/[^\d,]/g, "").replace(",", "."));
const typed = (value) => String(Math.round(value * 100) / 100).replace(".", ",");
const percentOf = ({ part, cattle }) => (part / cattle) * 100;

export default async function persentase({ page, expect, step, shot, db, fillCard }) {
  page.setDefaultTimeout(6000);
  const dock = (name) => page.locator(".ila-dock").getByRole("button", { name, exact: true });
  const says = (text) => expect(page.locator(".ila-result").last()).toContainText(text);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const field = (name) => page.locator("main").getByRole("textbox", { name, exact: true });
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
      const places = [...document.querySelectorAll(".ila-result, main section, main img, main svg")]
        .map((one) => one.getBoundingClientRect()).map(({ x, y }) => `${Math.round(x)} ${Math.round(y)}`).join();
      const still = places === window.lastPlaces && document.getAnimations().every((one) => one.playState !== "running");
      window.lastPlaces = places;
      return still;
    }, null, { polling: 120 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await shot(name, { fullPage: true });
  };
  // Closed until it is opened in the top bar; after that it is there again on every screen
  const openCalculator = async () => {
    const icon = page.getByRole("button", { name: "Buka kalkulator" });
    if (await icon.count()) await icon.click();
  };
  // Counts on the calculator and taps the field, without pressing "="
  const count = async (keys, name, result) => {
    await openCalculator();
    for (const key of keys) await page.locator(".ila-calculator-key", { hasText: key }).click();
    await field(name).click();
    await expect(field(name)).toHaveValue(typed(result));
    await expect(page.locator(".ila-calculator-display strong")).toHaveText("0");
  };

  const divider = page.getByRole("slider", { name: "Pembatas obat" });
  /** Both places with their percentage, without opening the notes. */
  const shownPlaces = async () => ({
    names: await page.locator(".l22-place h2").allTextContents(),
    percents: (await page.locator(".l22-big").allTextContents()).map(numberIn),
    doses: Number(await divider.getAttribute("max")),
  });
  const cattleInNotes = async () => {
    const text = await page.locator(".l22-notes p").textContent();
    return [...text.matchAll(/ada (\d+) sapi/g)].map(([, cattle]) => Number(cattle));
  };
  /** The rows of the table: the name and its two numbers of cattle. */
  const table = async (partColumn, cattleColumn) => {
    const rows = await page.locator(".l22-table tbody tr:not(.l22-sum)").evaluateAll((all) =>
      all.map((row) => [...row.cells].map((cell) => cell.textContent))
    );
    return rows.map((cells) => ({ name: cells[0], part: Number(cells[partColumn]), cattle: Number(cells[cattleColumn]) }));
  };
  const fewest = (places, value) => places.reduce((low, one) => (value(one) < value(low) ? one : low));
  const pensOnScreen = () =>
    page.locator(".l22-column .l22-place").evaluateAll((all) =>
      all.map((pen) => [...pen.querySelectorAll("p")].map((line) => Number(line.textContent.replace(/\D/g, ""))))
    ).then((all) => all.map(([cattle, percent]) => ({ cattle, percent, part: (cattle * percent) / 100 })));

  const rows = () =>
    db("select count(*)::int as n from step_completions sc join course_steps cs on cs.id = sc.step_id where cs.name = 'Persentase'");
  const before = await rows();

  step("doses: divided by percentage, then halved, then with the notes");
  await page.goto("/belajar/kelas-2/langkah-2");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("dialog", { name: "Bagi obat ke dua kecamatan." })).toBeVisible();
  await page.waitForTimeout(1500); await shot("instruction", { fullPage: false });
  await start("Bagi obat ke dua kecamatan.");
  await view("doses");
  let shown = await shownPlaces();
  const byPercent = Math.round((shown.doses * shown.percents[0]) / sum(shown.percents));
  // Drags the divider: its middle travels 14 px inside both ends
  const box = await divider.boundingBox();
  const at = (value) => box.x + 14 + ((box.width - 28) * value) / shown.doses;
  const y = box.y + box.height - 16;
  await page.mouse.move(at(Number(await divider.inputValue())), y);
  await page.mouse.down();
  await page.mouse.move(at(byPercent), y, { steps: 8 });
  await page.mouse.up();
  await expect(divider).toHaveValue(String(byPercent));
  await view("doses-by-percent");
  await dock("Kirim obat").click();
  await says("tidak kebagian obat."); await says("dosis tersisa.");
  await expect(page.locator(".l22-place--here")).toHaveCount(1);
  await page.mouse.move(5, 5); // the pointer rests on the button after the click
  await expect(dock("Bagi kiriman berikutnya")).toHaveCSS("background-color", AMBER);
  await view("doses-short");

  await dock("Bagi kiriman berikutnya").click();
  await expect(page.getByRole("dialog")).toBeHidden(); // same task: not told twice
  expect(await shownPlaces()).not.toEqual(shown);
  await dock("Kirim obat").click(); // half each, as it stands
  await says("tidak kebagian obat."); await view("doses-halved");
  await dock("Bagi kiriman berikutnya").click();

  shown = await shownPlaces();
  await button("Catatan petugas").click();
  const cattle = await cattleInNotes();
  const sick = cattle.map((all, i) => (all * shown.percents[i]) / 100);
  expect(sum(sick)).toBe(shown.doses);
  await divider.focus();
  await page.keyboard.press("Home");
  await expect(button(`Tambah satu dosis untuk ${shown.names[1]}`)).toBeDisabled(); // all of them are there already
  for (let i = 0; i < sick[0]; i++) await button(`Tambah satu dosis untuk ${shown.names[0]}`).click();
  await expect(divider).toHaveValue(String(sick[0]));
  await view("doses-notes");
  await dock("Kirim obat").click();
  await says("Semua sapi yang sakit dapat obat."); await says("Persen baru berarti kalau kamu tahu dari berapa.");
  await expect(dock("Lanjut")).not.toHaveCSS("background-color", AMBER);
  await view("doses-right"); await dock("Lanjut").click();

  step("back to the lowest percentage: divided by all treated animals, then by the animals of the place");
  await start("Ke mana petugas harus kembali?"); await view("return");
  let places = await table(1, 2);
  const treated = sum(places.map(({ part }) => part));
  await expect(dock("Kirim petugas")).toBeDisabled();
  for (const { name, part } of places) {
    await count(`${part}÷${treated}×100`, `Persen ${name}`, (part / treated) * 100);
  }
  await view("return-by-all-treated");
  await dock("Kirim petugas").click();
  const visited = fewest(places, ({ part }) => part);
  const needed = fewest(places, percentOf);
  expect(visited.name).not.toBe(needed.name);
  await says(`Petugas ke ${visited.name}. Di ${needed.name} ${needed.cattle - needed.part} sapi masih menunggu.`);
  await says(`Itu bagian dari ${treated} sapi yang sudah diobati di semua tempat.`);
  await expect(page.locator(".l22-place--here h2")).toHaveText(needed.name);
  await view("return-elsewhere");
  await dock("Kunjungan berikutnya").click();

  expect(await table(1, 2)).not.toEqual(places);
  places = await table(1, 2);
  // The officer gets there, but one figure in the report is off
  for (const one of places) await field(`Persen ${one.name}`).fill(typed(percentOf(one)));
  const high = places.reduce((most, one) => (percentOf(one) > percentOf(most) ? one : most));
  await field(`Persen ${high.name}`).fill("99");
  await dock("Kirim petugas").click();
  await says("tetapi laporanmu dikembalikan."); await says(`Di ${high.name} tertulis 99%`);
  await view("return-figure-off");
  await dock("Kunjungan berikutnya").click();

  places = await table(1, 2);
  await openCalculator();
  await page.getByRole("button", { name: "Cara menghitung" }).click();
  for (const one of places) await count(`${one.part}÷${one.cattle}×100`, `Persen ${one.name}`, percentOf(one));
  await view("return-by-own");
  await dock("Kirim petugas").click();
  await says(`Petugas sampai di ${fewest(places, percentOf).name}.`); await says("Persentase");
  await view("return-right"); await dock("Lanjut").click();

  step("the market: the average opens it, the percentage of all animals does not");
  await start("Berapa persen sapi yang sudah diobati?"); await view("market");
  let pens = await pensOnScreen();
  await count(`${pens[0].percent}+${pens[1].percent}÷2`, "Persen kedua kandang", (pens[0].percent + pens[1].percent) / 2);
  await view("market-average");
  await dock("Kirim ke panitia").click();
  const untreated = sum(pens.map((pen) => pen.cattle - pen.part));
  await says(`Pasar dibuka. ${untreated} sapi yang belum diobati ikut masuk.`); await says("tengah-tengah");
  await view("market-open");
  await dock("Hitung pasar berikutnya").click();
  const nextPens = await pensOnScreen();
  expect(nextPens).not.toEqual(pens);
  pens = nextPens;
  const together = (sum(pens.map(({ part }) => part)) / sum(pens.map((pen) => pen.cattle))) * 100;
  await count(`${pens[0].part}+${pens[1].part}÷${sum(pens.map((pen) => pen.cattle))}×100`, "Persen kedua kandang", together);
  await dock("Kirim ke panitia").click();
  await says("Pasar tetap tutup. Belum separuh sapi diobati."); await says("tidak bisa langsung dirata-rata");
  await view("market-right"); await dock("Lanjut").click();

  step("three requests: doses by percentage, the pen by number, the average");
  await start("Tiga permintaan masuk bersamaan."); await view("last");
  places = await table(2, 1);
  const [one, two] = places;
  await expect(dock("Kirim ketiganya")).toBeDisabled();
  await field(`Dosis untuk ${one.name}`).fill(typed(percentOf(one)));
  await field(`Dosis untuk ${two.name}`).fill(typed(percentOf(two)));
  const most = one.part > two.part ? one : two;
  await button(`Tutup kandang ${most.name}`).click();
  await expect(button(`Tutup kandang ${most.name}`)).toHaveAttribute("aria-pressed", "true");
  await button(`Tutup kandang ${most.name}`).click(); // everything can be taken back
  await expect(dock("Kirim ketiganya")).toBeDisabled();
  await button(`Tutup kandang ${most.name}`).click();
  await count(`${percentOf(one)}+${percentOf(two)}÷2`, "Persen kedua kandang", (percentOf(one) + percentOf(two)) / 2);
  await expect(page.locator(".ila-result")).toHaveCount(0); // nothing is judged before it is sent
  await view("last-filled");
  await dock("Kirim ketiganya").click();
  await says("Tiga permintaan belum pas.");
  await expect(page.locator(".l22-outcome--wrong")).toHaveCount(3);
  await expect(page.locator(".l22-outcomes")).toContainText("dosis tersisa.");
  await expect(page.locator(".l22-outcomes")).toContainText("tetap buka.");
  await expect(page.locator(".l22-outcomes")).toContainText("tengah-tengah");
  await view("last-wrong");

  step("three new requests: the number, the percentage, and a new percentage");
  await dock("Terima permintaan baru").click();
  await start("Tiga permintaan baru masuk bersamaan.");
  const nextPlaces = await table(2, 1);
  expect(nextPlaces).not.toEqual(places);
  for (const { name, part } of nextPlaces) await field(`Dosis untuk ${name}`).fill(String(part));
  await button(`Tutup kandang ${nextPlaces.find((pen) => percentOf(pen) > 50).name}`).click();
  const [parts, all] = [nextPlaces.map(({ part }) => part), sum(nextPlaces.map((pen) => pen.cattle))];
  await count(`${parts[0]}+${parts[1]}÷${all}×100`, "Persen kedua kandang", (sum(parts) / all) * 100);
  await view("last-thoughtful");
  await dock("Kirim ketiganya").click();
  await says("Ketiga permintaan pas."); await expect(page.locator(".l22-outcome--right")).toHaveCount(3);
  await view("last-right");

  step("the summary saves the Langkah once");
  const saved = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/belajar/kelas-2/langkah-2"));
  await dock("Lihat ringkasan").click();
  expect((await saved).ok()).toBe(true);
  await expect(page.getByRole("heading", { name: "Persentase", exact: true })).toBeVisible();
  await expect(page.getByText("Hasil belajar belum tersimpan.")).toHaveCount(0);
  await view("summary");
  await fillCard();
  await expect(page.locator(".ila-summary")).toContainText("Persen satuannya");
  const after = await rows();
  expect(before[0].n).toBeLessThanOrEqual(1); // 0 the first time
  expect(after[0].n).toBe(1);

  step("Ulangi starts again, with other places and closed notes");
  await button("Ulangi").click();
  await start("Bagi obat ke dua kecamatan.");
  await expect(button("Catatan petugas")).toHaveAttribute("aria-expanded", "false");
}
