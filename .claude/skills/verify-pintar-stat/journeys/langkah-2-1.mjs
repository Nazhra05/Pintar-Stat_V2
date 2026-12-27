// 2.1 Konsistensi Total: the careless way on every screen, then the thoughtful one, up to the saved summary.
// Run from any `up` state in which 2.1 is open: saving leaves exactly one row, also when it was done before.
// Every case is read from the screen, never from a list in here.

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";
const sum = (numbers) => numbers.reduce((a, b) => a + b, 0);

export default async function konsistensiTotal({ page, expect, step, shot, db, fillCard }) {
  page.setDefaultTimeout(6000);
  const dock = (name) => page.locator(".ila-dock").getByRole("button", { name, exact: true });
  const says = (text) => expect(page.locator(".ila-result").last()).toContainText(text);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const field = (name) => page.locator(".l21-recap").getByLabel(name, { exact: true });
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
  // Counts on the calculator and taps the figure, without pressing "="
  const count = async (keys, name, result) => {
    await openCalculator();
    for (const key of keys) await page.locator(".ila-calculator-key", { hasText: key }).click();
    await field(name).click();
    await expect(field(name)).toHaveValue(String(result));
    await expect(page.locator(".ila-calculator-display strong")).toHaveText("0");
  };

  /** Every figure in the recap that is on the desk: { name: number } */
  const recap = () =>
    page.locator(".l21-recap input").evaluateAll((all) =>
      Object.fromEntries(all.map((one) => [one.getAttribute("aria-label"), Number(one.value)]))
    );
  const cellsIn = (figures) => Object.entries(figures).filter(([name]) => name !== "Total" && !name.startsWith("Jumlah "));
  /** What the row or the column misses, by the name behind "Jumlah". */
  const missing = (figures) =>
    Object.entries(figures).filter(([name]) => name.startsWith("Jumlah ")).map(([name, total]) => {
      const group = name.replace("Jumlah ", "");
      const under = cellsIn(figures).filter(([cell]) => cell.split(", ").includes(group)).map(([, value]) => value);
      return { group, gap: total - sum(under) };
    }).filter(({ gap }) => gap !== 0);
  /** The column with the figures as they came, which a list has once something is changed. */
  const oldFigures = () => page.locator(".l21-before").evaluateAll((all) => all.map((one) => Number(one.lastChild.textContent)));
  /** The recap with its bundles stands above the button, without scrolling and without the calculator. */
  const fitsOnScreen = async () => {
    const close = page.getByRole("button", { name: "Tutup kalkulator" });
    if (await close.count()) await close.click();
    await page.evaluate(() => scrollTo(0, 0));
    await expect.poll(async () => {
      const [shelf, bar] = [await page.locator(".l21-shelf").boundingBox(), await page.locator(".ila-dock").boundingBox()];
      return bar.y - shelf.y - shelf.height;
    }).toBeGreaterThanOrEqual(0);
  };
  /** Opens a bundle and reads how many tickets are in it. */
  const openBundle = async (name) => {
    await button(`Buka bundel tiket ${name}`).click();
    const opened = page.getByRole("button", { name: new RegExp(`^Bundel tiket ${name}: \\d+ tiket$`) });
    await expect(opened).toHaveAttribute("aria-disabled", "true");
    return Number((await opened.locator("strong").textContent()).replace(/\D/g, ""));
  };
  /** The tickets behind the cash in every box: { loket: number } */
  const boxes = async () => {
    const found = {};
    for (const loket of await page.locator(".l21-loket").all()) {
      const money = await loket.locator("strong").textContent();
      found[await loket.locator("h2").textContent()] = Number(money.replace(/\D/g, "")) / 10;
    }
    return found;
  };
  /** The repair for the crossing row and column, after opening that bundle only. */
  const repairCrossing = async () => {
    const figures = await recap();
    const off = missing(figures);
    expect(off).toHaveLength(2); // one row and one column
    const name = `${off[0].group}, ${off[1].group}`;
    const real = await openBundle(name);
    expect(real).toBe(figures[name] + off[0].gap);
    await count(`${figures[name]}+${off[0].gap}`, name, real);
  };
  const repairFromBoxes = async () => {
    const [figures, cash] = [await recap(), await boxes()];
    const wrong = Object.keys(cash).filter((loket) => cash[loket] !== figures[loket]);
    expect(wrong).toHaveLength(2);
    for (const loket of wrong) {
      expect(await openBundle(loket)).toBe(cash[loket]);
      await field(loket).fill(String(cash[loket]));
    }
  };

  const rows = () =>
    db("select count(*)::int as n from step_completions sc join course_steps cs on cs.id = sc.step_id where cs.name = 'Konsistensi Total'");
  const before = await rows();

  step("costumes: the total overwritten, then the odd figure changed, then the stubs");
  await page.goto("/belajar/kelas-2/langkah-1");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("dialog", { name: /Betulkan rekap ini/ })).toBeVisible();
  await page.waitForTimeout(1500); await shot("instruction", { fullPage: false });
  await start(/Betulkan rekap ini/);
  await view("costumes");
  let figures = await recap();
  let values = cellsIn(figures).map(([, value]) => value);
  const gap = figures.Total - sum(values);
  await expect(button("Kembalikan angka awal")).toBeHidden();
  await expect(page.locator(".l21-before")).toHaveCount(0);
  await count(values.join("+"), "Total", sum(values));
  await expect(button("Kembalikan angka awal")).toBeVisible();
  expect(await oldFigures()).toEqual(Object.values(figures)); // as they came, also the one that was replaced
  await expect(field("Total")).toHaveAccessibleDescription(`tadinya ${figures.Total}`);
  await view("costumes-total-overwritten");
  await dock("Kirim rekap").click();
  await says(`${gap} tamu tidak kebagian baju.`); await says("Padahal isi dan total di rekapmu cocok.");
  await expect(page.locator(".l21-loket--here")).toHaveCount(1);
  await page.mouse.move(5, 5); // the pointer rests on the button after the click
  await expect(dock("Coba rekap hari lain")).toHaveCSS("background-color", AMBER);
  await view("costumes-short");

  await dock("Coba rekap hari lain").click();
  await expect(page.getByRole("dialog")).toBeHidden(); // same task: not told twice
  const secondDay = await recap();
  expect(secondDay).not.toEqual(figures);
  values = cellsIn(secondDay).map(([, value]) => value);
  const [odd, oddValue] = cellsIn(secondDay).find(([, value]) => value === Math.min(...values));
  await field(odd).fill(String(oddValue + secondDay.Total - sum(values)));
  await dock("Kirim rekap").click();
  await says("tamu tidak kebagian baju."); await says(`Di ${odd} malah lebih`);
  await view("costumes-odd-changed");
  await dock("Coba rekap hari lain").click();

  figures = await recap();
  await field("Total").fill("7");
  await button("Kembalikan angka awal").click(); // everything can be taken back
  expect(await recap()).toEqual(figures);
  for (const [name, value] of cellsIn(figures)) {
    const real = await openBundle(name);
    if (real !== value) await count(String(real), name, real);
  }
  await view("costumes-stubs");
  await dock("Kirim rekap").click();
  await says("Semua tamu kebagian baju."); await says("Totalnya dari awal sudah pas.");
  await expect(dock("Lanjut")).not.toHaveCSS("background-color", AMBER);
  await view("costumes-right"); await dock("Lanjut").click();

  step("guides: the biggest figure opened, then the row and the column that are off");
  await start(/Pastikan semua tamu dapat pemandu/); await view("guides");
  figures = await recap();
  const [biggest, most] = cellsIn(figures).reduce((a, b) => (b[1] > a[1] ? b : a));
  expect(await openBundle(biggest)).toBe(most); // it says what the recap says
  await expect(page.getByRole("button", { name: /, tetap tersegel$/ })).toHaveCount(8);
  await view("guides-one-opened");
  await dock("Kirim rekap").click();
  await says("20 tamu tanpa pemandu."); await view("guides-short");
  await dock("Coba rekap hari lain").click();
  expect(await recap()).not.toEqual(figures);
  await repairCrossing();
  await view("guides-crossing");
  await dock("Kirim rekap").click();
  await says("Semua tamu dapat pemandu."); await says("Konsistensi total");
  await view("guides-right"); await dock("Lanjut").click();

  step("cash: the total fits, so it is sent; then the boxes next to the recap");
  await start(/Kirim rekap uang loket/); await view("cash");
  figures = await recap();
  expect(figures.Total).toBe(sum(cellsIn(figures).map(([, value]) => value)));
  await dock("Kirim rekap").click();
  await says(/di loket \S+ menombok Rp\d+ ribu\./); await says("Totalnya cocok, jadi tidak ada yang bertanya.");
  await view("cash-paid");
  await dock("Coba rekap hari lain").click();
  await repairFromBoxes();
  await view("cash-repaired");
  await dock("Kirim rekap").click();
  await says("Tidak ada yang menombok."); await view("cash-right"); await dock("Lanjut").click();

  step("three recaps: sent as they are after forcing the totals of the first");
  await start(/^Tiga rekap menunggu dikirim/); await view("last-umbrella");
  const onPhone = page.viewportSize().width < 720;
  if (onPhone) await fitsOnScreen();
  figures = await recap();
  for (const { group, gap: short } of missing(figures)) {
    await field(`Jumlah ${group}`).fill(String(figures[`Jumlah ${group}`] - short));
  }
  await field("Total").fill(String(sum(cellsIn(figures).map(([, value]) => value))));
  await dock("Buka rekap berikutnya").click();
  await expect(button("Air minum")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".l21-recap tbody tr").first().locator("th")).toHaveText(["Utara", "dewasa"]);
  await view("last-water");
  if (onPhone) await fitsOnScreen();
  await dock("Buka rekap berikutnya").click(); await view("last-cash");
  if (onPhone) await fitsOnScreen();
  await button("Payung").click(); // what was typed is still there
  expect(await recap()).not.toEqual(figures);
  await expect(page.locator(".ila-result")).toHaveCount(0); // nothing is judged before it is sent
  await dock("Kirim tiga rekap").click();
  await says("Tiga rekap belum pas.");
  await expect(page.locator(".l21-outcome--wrong")).toHaveCount(3);
  await expect(page.locator(".l21-outcomes")).toContainText("tamu kehujanan.");
  await expect(page.locator(".l21-outcomes")).toContainText("botol tidak ada yang minum, tetapi tetap dibayar.");
  await expect(page.locator(".l21-outcomes")).toContainText("menombok");
  await view("last-wrong");

  step("three new recaps: a cell, a total, and two that changed places");
  await dock("Terima tiga rekap baru").click();
  await start(/^Tiga rekap baru/);
  expect(await recap()).not.toEqual(figures);
  await repairCrossing();
  await dock("Buka rekap berikutnya").click();
  figures = await recap();
  expect(missing(figures)).toHaveLength(0);
  const guests = cellsIn(figures).map(([, value]) => value);
  expect(figures.Total).toBe(2 * sum(guests));
  await count(guests.join("+"), "Total", sum(guests));
  await view("last-water-repaired");
  await dock("Buka rekap berikutnya").click();
  await repairFromBoxes();
  await expect(page.locator(".l21-shelf")).toContainText("Masih sempat membuka 1 bundel tiket.");
  await view("last-cash-repaired");
  await dock("Kirim tiga rekap").click();
  await says("Ketiga rekap pas."); await expect(page.locator(".l21-outcome--right")).toHaveCount(3);
  await view("last-right");

  step("the summary saves the Langkah once");
  const saved = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/belajar/kelas-2/langkah-1"));
  await dock("Lihat ringkasan").click();
  expect((await saved).ok()).toBe(true);
  await expect(page.getByRole("heading", { name: "Konsistensi Total", exact: true })).toBeVisible();
  await expect(page.getByText("Hasil belajar belum tersimpan.")).toHaveCount(0);
  await view("summary");
  await fillCard();
  await expect(page.locator(".ila-summary")).toContainText("konsistensi statistik");
  const after = await rows();
  expect(before[0].n).toBeLessThanOrEqual(1); // 0 the first time
  expect(after[0].n).toBe(1);

  step("Ulangi starts again, with another recap and closed bundles");
  await button("Ulangi").click();
  await start(/Betulkan rekap ini/);
  await expect(page.getByRole("button", { name: /^Buka bundel tiket/ })).toHaveCount(4);
}
