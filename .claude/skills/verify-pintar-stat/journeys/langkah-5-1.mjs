// 5.1 Definisi: the careless way on every screen, then the thoughtful one, up to the saved summary.
// Run from any `up` state in which 5.1 is open: saving leaves exactly one row, also when it was done before.
// Every case is read from the screen, never from a list in here.

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";

export default async function definisi({ page, expect, step, shot, db, fillCard }) {
  page.setDefaultTimeout(6000);
  const dock = (name) => page.locator(".ila-dock").getByRole("button", { name, exact: true });
  const says = (text) => expect(page.locator(".ila-result").last()).toContainText(text);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const group = (name) => page.getByRole("group", { name, exact: true });
  const start = async (task) => {
    const dialog = page.getByRole("dialog", { name: task });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Mulai" }).click();
    await expect(dialog).toBeHidden();
  };
  // Waits until everything that moves has come to rest; the rain never does
  const view = async (name) => {
    await page.evaluate(() => { window.lastPlaces = null; });
    await page.waitForFunction(() => {
      for (let el = document.querySelector("main .ila-card, .ila-summary"); el; el = el.parentElement) {
        if (getComputedStyle(el).opacity !== "1") return false;
      }
      const places = [...document.querySelectorAll(".ila-result, main section, main svg, main img:not(.l51-rain)")]
        .map((one) => one.getBoundingClientRect()).map(({ x, y }) => `${Math.round(x)} ${Math.round(y)}`).join();
      const still = places === window.lastPlaces
        && document.getAnimations().every((one) => one.playState !== "running" || one.animationName === "l51-rain");
      window.lastPlaces = places;
      return still;
    }, null, { polling: 120 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await shot(name, { fullPage: true });
  };
  // Presses the button for another try; the same task is not told twice
  const again = async (name) => {
    await dock(name).click();
    await expect(page.locator(".ila-result")).toHaveCount(0);
    await expect(page.getByRole("dialog")).toBeHidden();
  };

  /* ---------- Screen 1 ---------- */
  const spots = () => page.locator(".l51-market > li");
  const tag = (i) => spots().nth(i).locator(".l51-tag");
  const looks = () => page.locator(".l51-spot").evaluateAll((all) => all.map((one) => one.getAttribute("aria-label").split(", ")[1]));
  /** Taps on everybody; the seller of every spot, or null when nobody sells there. */
  const askEverybody = async () => {
    const sellers = [];
    for (let i = 0; i < (await spots().count()); i++) {
      await spots().nth(i).locator(".l51-spot").click();
      const info = await spots().nth(i).locator(".l51-info p").textContent();
      sellers.push(info.match(/^(.+?) (?:juga )?menjual/)?.[1] ?? null);
    }
    return sellers;
  };
  const stalls = () => page.locator(".l51-stalls > li");
  const outside = () => page.locator(".l51-outside > li");

  /* ---------- Screen 2 ---------- */
  const offered = (text) => group("Kalimat untuk memomu").getByRole("button", { name: text, exact: true });
  /** What the memo has to say about each group on the sketches. */
  const sentenceFor = {
    "di tikar": "Yang berjualan di tikar ikut dihitung.",
    "dengan gerobak": "Yang berjualan dengan gerobak ikut dihitung.",
    "kios tutup hari itu": "Yang kiosnya tutup hari itu ikut dihitung.",
    pembantu: "Pembantu penjual tidak dihitung.",
    pemasok: "Pemasok yang mengantar barang tidak dihitung.",
  };
  /** Both sketches: { place, rows: [{ size, caption }] }. */
  const sketches = () => page.locator(".l51-sketch").evaluateAll((all) => all.map((one) => ({
    place: one.querySelector("h2").textContent,
    rows: [...one.querySelectorAll("li")].map((row) => {
      const [, size, caption] = row.textContent.match(/^(\d+) (.+)$/);
      return { size: Number(size), caption };
    }),
  })));
  const neededFor = ([first]) => first.rows.flatMap(({ caption }) => sentenceFor[caption] ?? []);
  const sizeOf = ({ rows }, includes) => rows.reduce((sum, { size, caption }) => sum + (includes(caption) ? size : 0), 0);
  const counted = () => page.locator(".l51-officer strong").allTextContents().then((all) => all.map(Number));

  /* ---------- Screen 3 ---------- */
  const covers = () => page.locator(".l51-cover");
  const amount = () => page.getByRole("textbox", { name: "Berapa ekor" });
  const report = async (change) => {
    await group("Dibanding tahun lalu").getByRole("button", { name: change > 0 ? "Naik" : change < 0 ? "Turun" : "Sama", exact: true }).click();
    if (change !== 0) await amount().fill(String(Math.abs(change)));
    await dock("Kirim jawabannya").click();
  };
  const totals = async () => (await covers().allTextContents()).map((text) => Number(text.match(/(\d+) ekor/)[1]));

  /* ---------- Screen 4 ---------- */
  const field = (name) => page.getByRole("textbox", { name, exact: true });
  const register = () => page.locator(".l51-register tbody tr").evaluateAll((all) => all.map((row) => {
    const [, name, blood, first] = [...row.children].map((cell) => cell.textContent);
    return { name, taken: blood === "diambil", first: first === "ya" };
  }));
  const fill = async (figures) => {
    for (const [i, name] of ["Kantong darah", "Pendonor", "Pendonor baru"].entries()) await field(name).fill(String(figures[i]));
  };

  const rows = () =>
    db("select count(*)::int as n from step_completions sc join course_steps cs on cs.id = sc.step_id where cs.name = 'Definisi'");
  const before = await rows();

  step("market: everything with a roof or a table, then one seller forgotten");
  await page.goto("/belajar/kelas-5/langkah-1");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("dialog", { name: /Bagikan nomor/ })).toBeVisible();
  await page.waitForTimeout(1500); await shot("instruction", { fullPage: false });
  await start(/Bagikan nomor/);
  await view("market");
  await expect(spots()).toHaveCount(10);
  await expect(dock("Kirim nomornya")).toBeDisabled();
  let market = await looks();
  for (const [i, look] of market.entries()) if (/kios|meja/.test(look)) await tag(i).click();
  await view("market-roofs");
  await dock("Kirim nomornya").click();
  await says("Tiga penjual berdiri kehujanan di luar."); await says("dapat dua");
  await expect(outside()).toHaveCount(3);
  await expect(page.locator(".l51-stalls > .l51-here")).toHaveCount(2);
  await page.mouse.move(5, 5); // the pointer rests on the button after the click
  await expect(dock("Coba di pasar lain")).toHaveCSS("background-color", AMBER);
  await view("market-rain");
  await again("Coba di pasar lain");
  expect(await looks()).not.toEqual(market);
  await spots().nth(0).locator(".l51-spot").click(); await view("market-asked-left");
  await spots().nth(4).locator(".l51-spot").click(); await view("market-asked-fifth");
  await expect(page.locator(".l51-info p")).toHaveCount(1);
  let sellers = await askEverybody();
  const oneEach = () => sellers.flatMap((seller, i) => (seller && sellers.indexOf(seller) === i ? [i] : []));
  for (const i of oneEach().slice(1)) await tag(i).click();
  await dock("Kirim nomornya").click();
  await says(`${sellers[oneEach()[0]]} berdiri kehujanan di luar.`); await expect(outside()).toHaveCount(1);
  await view("market-one-outside");
  await again("Coba di pasar lain");

  step("market: a number for everything, then one for every seller, with a mistake taken back");
  for (let i = 0; i < 10; i++) await tag(i).click();
  await dock("Kirim nomornya").click();
  await says("Tiga tempat tidak dipakai berjualan."); await expect(stalls()).toHaveCount(10);
  await expect(outside()).toHaveCount(0);
  await view("market-all");
  await again("Coba di pasar lain");
  market = await looks();
  await tag(0).click(); await tag(0).click();
  await expect(dock("Kirim nomornya")).toBeDisabled(); // everything can be taken back
  sellers = await askEverybody();
  for (const i of oneEach()) await tag(i).click();
  await view("market-numbers");
  await dock("Kirim nomornya").click();
  await says("Setiap penjual dapat satu tempat."); await expect(stalls()).toHaveCount(7);
  await expect(dock("Lanjut")).not.toHaveCSS("background-color", AMBER);
  await view("market-right"); await dock("Lanjut").click();

  step("memo: the bare one, then carefulness, then one sentence short");
  await start(/Tulis memo/); await view("memo");
  let markets = await sketches();
  await dock("Kirim memonya").click();
  await says(`Toiletnya dibangun di ${markets[0].place}.`);
  expect(await counted()).toEqual([sizeOf(markets[0], () => true), sizeOf(markets[1], (caption) => caption === "kios buka")]);
  await expect(page.locator(".l51-sketch").first().locator(".l51-toilet img")).toBeVisible();
  await view("memo-bare");
  await again("Coba di dua pasar lain");
  const old = markets;
  markets = await sketches();
  expect(markets).not.toEqual(old);
  await offered("Hitung dengan teliti.").click(); await offered("Periksa sekali lagi hitungan kalian.").click();
  await offered(neededFor(markets)[0]).click();
  await expect(group("Kalimat untuk memomu").getByRole("button").first()).toBeDisabled(); // the memo is full
  await view("memo-careful");
  await dock("Kirim memonya").click();
  await says(`Toiletnya dibangun di ${markets[0].place}.`); await says("Keduanya memang teliti");
  await view("memo-careful-sent");
  await again("Coba di dua pasar lain");
  markets = await sketches();
  for (const sentence of neededFor(markets).slice(0, 2)) await offered(sentence).click();
  await dock("Kirim memonya").click();
  await says(`Toiletnya dibangun di ${markets[0].place}.`);
  await view("memo-one-short");
  await again("Coba di dua pasar lain");

  step("memo: a sentence taken out again, then all three limits");
  markets = await sketches();
  await offered("Hitung dengan teliti.").click();
  await group("Memo untuk Rudi dan Sari").getByRole("button", { name: /Hitung dengan teliti/ }).click();
  await expect(offered("Hitung dengan teliti.")).toBeVisible();
  for (const sentence of neededFor(markets)) await offered(sentence).click();
  await view("memo-written");
  await dock("Kirim memonya").click();
  await says(`Toiletnya dibangun di ${markets[1].place}`); await says("Definisi");
  const [rudi, sari] = await counted();
  expect(sari).toBeGreaterThan(rudi);
  await view("memo-right"); await dock("Lanjut").click();

  step("rabies: the totals compared, then an amount from nowhere, then only the dogs");
  await start(/Jawab pertanyaan/); await view("rabies");
  await expect(dock("Kirim jawabannya")).toBeDisabled();
  let [last, now] = await totals();
  await report(now - last);
  await says("Petugas vaksinnya dikurangi."); await says("Tahun lalu kucing tidak dicatat.");
  await view("rabies-totals");
  await again("Buka dua buku lain");
  expect(await totals()).not.toEqual([last, now]);
  await report(-30);
  await says("Petugas tambahan datang"); await says("tidak sampai ke angka itu");
  await view("rabies-nowhere");
  await again("Buka dua buku lain");
  await covers().nth(0).click(); await covers().nth(1).click();
  await expect(page.locator(".l51-page")).toHaveCount(2);
  await view("rabies-books");
  const dogs = (i) => page.locator(".l51-page").nth(i).getByRole("img", { name: "anjing", exact: true }).count();
  [last, now] = [await dogs(0), await dogs(1)];
  await report(now - last);
  await says("Anjing dicatat di kedua tahun"); await says("definisinya berubah");
  await view("rabies-right"); await dock("Lanjut").click();

  step("donors: ten everywhere, then every column by its definition");
  await start(/Isi tiga kolom/); await view("donors");
  await expect(page.locator(".l51-register td:empty")).toHaveCount(0); // an empty cell would mean "not known"
  await expect(dock("Kirim ketiganya")).toBeDisabled();
  const names = (await register()).map(({ name }) => name);
  await fill([10, 10, 10]); await view("donors-ten");
  await expect(page.locator(".ila-result")).toHaveCount(0); // nothing is judged before it is sent
  await dock("Kirim ketiganya").click();
  await says("Tiga angka membuat repot.");
  await expect(page.locator(".l51-outcome--wrong")).toHaveCount(3);
  await expect(page.locator(".l51-outcomes")).toContainText("Operasi Pak Syaf ditunda sampai besok.");
  await view("donors-ten-sent");
  await again("Terima buku baru");
  const visits = await register();
  expect(visits.map(({ name }) => name)).not.toEqual(names);
  await expect(field("Pendonor")).toHaveValue("");
  const taken = visits.filter((visit) => visit.taken);
  await fill([taken.length, new Set(taken.map(({ name }) => name)).size, taken.filter((visit) => visit.first).length]);
  await dock("Kirim ketiganya").click();
  await says("Satu buku, tiga angka yang cocok.");
  await expect(page.locator(".l51-outcome--right")).toHaveCount(3);
  await view("donors-right");

  step("the summary saves the Langkah once");
  const saved = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/belajar/kelas-5/langkah-1"));
  await dock("Lihat ringkasan").click();
  expect((await saved).ok()).toBe(true);
  await expect(page.getByRole("heading", { name: "Definisi", exact: true })).toBeVisible();
  await fillCard();
  await expect(page.locator(".ila-summary")).toContainText("lihat dulu apakah BPS sudah punya");
  await expect(page.getByText("Hasil belajar belum tersimpan.")).toHaveCount(0);
  await view("summary");
  const after = await rows();
  expect(before[0].n).toBeLessThanOrEqual(1); // 0 the first time
  expect(after[0].n).toBe(1);

  step("Ulangi starts again, with another market and no numbers");
  await button("Ulangi").click();
  await start(/Bagikan nomor/);
  await expect(dock("Kirim nomornya")).toBeDisabled();
  expect(await looks()).not.toEqual(market);
}
