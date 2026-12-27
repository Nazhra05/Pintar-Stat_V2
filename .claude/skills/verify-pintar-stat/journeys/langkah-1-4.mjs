// 1.4 Data Kosong dan Nol: the careless way on every screen, then the thoughtful one, up to the saved summary.
// The figures are read from the screen, because every new try brings another case.
// Run from any `up` state in which 1.4 is open: saving leaves exactly one row, also when it was done before.

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";

export default async function dataKosongDanNol({ page, expect, step, shot, db, fillCard }) {
  page.setDefaultTimeout(6000);
  const dock = (name) => page.locator(".ila-dock").getByRole("button", { name, exact: true });
  const says = (text) => expect(page.locator(".ila-result").last()).toContainText(text);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const field = (name) => page.getByLabel(name, { exact: true });
  // The name of a cell ends with its state
  const cell = (place) => page.getByLabel(new RegExp(`^Rumah terendam di ${place}, `));
  const texts = (selector) => page.locator(selector).allInnerTexts();
  const sum = (numbers) => numbers.reduce((a, b) => a + b, 0);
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
      const places = [...document.querySelectorAll(".ila-result, main section, main img, main svg g")]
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
    await expect(field(name)).toHaveValue(result);
  };
  // { Sangir: 12, "Pauh Duo": 0 } from the radio or from the message book
  const messages = async () => {
    const found = {};
    for (const line of await texts(".l14-radio li")) {
      const [, place, words] = /(?:\d\d\.\d\d\s+)?(.+?):\s*(.+)/s.exec(line) ?? [];
      if (place) found[place.trim()] = Number(/^\d+/.exec(words)?.[0] ?? 0);
    }
    return found;
  };
  const boardNames = () => texts(".l14-board tbody th");

  const rows = () =>
    db("select count(*)::int as n from step_completions sc join course_steps cs on cs.id = sc.step_id where cs.name = 'Data Kosong dan Nol'");
  const before = await rows();

  step("the board: a 0 for who is silent, then an empty row for the true 0, then what was heard");
  await page.goto("/belajar/kelas-1/langkah-4");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("dialog", { name: /Isi papan/ })).toBeVisible();
  await page.waitForTimeout(1500); await shot("instruction", { fullPage: false });
  await start(/Isi papan/);
  await view("night");
  // Listens to the end and writes down what was heard, except in the rows that are skipped
  const listen = async (skip = () => false) => {
    while (await dock("Tunggu kabar berikutnya").count()) await dock("Tunggu kabar berikutnya").click();
    await expect(page.locator(".l14-radio li").last()).toContainText("Radio sepi");
    const reports = await messages();
    for (const [place, houses] of Object.entries(reports)) {
      if (!skip(houses)) await cell(place).fill(String(houses));
    }
    return { reports, silent: (await boardNames()).find((place) => !(place in reports)) };
  };
  const crewAsks = page.getByText("Papannya masih ada yang kosong, sudah bisa berangkat?");
  const first = await listen();
  await expect(crewAsks).toBeVisible();
  await expect(cell(first.silent)).toHaveAccessibleName(/belum diisi$/);
  await view("night-asked");
  await cell(first.silent).fill("0");
  await expect(cell(first.silent)).toHaveAccessibleName(/tertulis 0$/);
  await expect(crewAsks).toHaveCount(0);
  await dock("Serahkan papan").click();
  await says(`Di ${first.silent}`); await says("rumah menunggu sampai pagi."); await says("Regu membaca 0 di papanmu");
  await page.mouse.move(5, 5); // the pointer rests on the button after the click
  await expect(dock("Isi papan malam lain")).toHaveCSS("background-color", AMBER);
  await view("night-zero");
  await dock("Isi papan malam lain").click();
  await expect(page.getByRole("dialog")).toBeHidden(); // same task: not told twice
  const second = await listen((houses) => houses === 0);
  expect(second.silent).not.toBe(first.silent); // another night
  await dock("Serahkan papan").click(); // no further warning
  await says(`Di ${second.silent}`); await says("masih kosong"); await view("night-dry-visit");
  await dock("Isi papan malam lain").click();
  const third = await listen();
  await cell(third.silent).fill("0"); await cell(third.silent).fill("");
  await expect(cell(third.silent)).toHaveAccessibleName(/dikosongkan$/);
  await expect(crewAsks).toBeVisible(); // also when the empty row is right
  await dock("Serahkan papan").click();
  await says("Semua yang terendam didatangi perahu."); await says("Missing value");
  await view("night-right"); await dock("Lanjut").click();

  step("breakfast: the total copied, then true but nobody called, then the absent names called");
  await start(/Berapa pengungsi/); await view("breakfast");
  const PEOPLE = "Jumlah pengungsi";
  const COVERAGE = "Jumlah kecamatan yang sudah lapor";
  const total = async () => (await texts(".l14-recap tfoot td"))[0];
  await expect(dock("Kirim ke dapur")).toBeDisabled();
  await field(PEOPLE).fill(await total()); await field(COVERAGE).fill("7");
  await dock("Kirim ke dapur").click();
  await says("80 orang tidak kebagian sarapan."); await view("breakfast-short");
  await dock("Ambil rekap malam lain").click();
  await expect(field(PEOPLE)).toHaveValue("");
  const present = await texts(".l14-recap tbody th");
  await field(PEOPLE).fill(await total()); await field(COVERAGE).fill(String(present.length));
  await dock("Kirim ke dapur").click();
  await says("Dapur bertanya siapa yang belum lapor."); await view("breakfast-asked");
  await dock("Lanjutkan rekap").click();
  await expect(field(PEOPLE)).toHaveValue(await total()); // their own recap, to go on with
  await button("Buku telepon kecamatan").click();
  const absent = (await texts(".l14-book li > span")).filter((name) => !present.includes(name));
  for (const name of absent.slice(0, 2)) await button(`Telepon ${name}`).click();
  await expect(page.getByText("Waktu untuk menelepon sudah habis.")).toBeVisible();
  await expect(button(`Telepon ${present[0]}`)).toHaveAttribute("aria-disabled", "true");
  await view("breakfast-called");
  const answers = (await texts(".l14-said")).flatMap((said) => /Di sini (\d+)/.exec(said)?.[1] ?? []);
  const known = Number(await total()) + sum(answers.map(Number));
  await count([await total(), ...answers].join("+"), PEOPLE, String(known));
  await field(COVERAGE).fill(String(present.length + answers.length));
  await dock("Kirim ke dapur").click();
  await says("Semua pengungsi kebagian sarapan."); await says("Response rate");
  await view("breakfast-right"); await dock("Lanjut").click();

  step("the pump: silent counted as 0, then the true 0 left out, then a guess, then who has reported");
  await start(/Ke mana pompanya/); await view("pump");
  const gauged = async () => {
    const places = [];
    for (const place of await page.locator(".l14-gauged-place").all()) {
      const shown = await place.locator("li > span[aria-hidden]").allInnerTexts();
      places.push({ name: await place.getByRole("heading").innerText(), shown, heard: shown.filter((one) => one !== "?").map(Number) });
    }
    return places;
  };
  const average = (numbers, by = numbers.length) => sum(numbers) / by;
  const sendAverages = async (places, howTo) => {
    for (const place of places) {
      const typed = String(Math.round(howTo(place) * 100) / 100).replace(".", ",");
      await field(`Rata-rata tinggi air di ${place.name} dalam cm`).fill(typed);
    }
    await dock("Kirim pompa").click();
  };
  const isSilent = ({ shown }) => shown.includes("?");
  const hasZero = ({ heard }) => heard.includes(0);
  let places = await gauged();
  await expect(dock("Kirim pompa")).toBeDisabled();
  await sendAverages(places, ({ heard }) => average(heard, 4));
  await says(`Pompanya ke ${places.find(hasZero).name}. ${places.find(isSilent).name} masih tergenang.`);
  await says("ikut terhitung sebagai 0");
  await expect(field(`Rata-rata tinggi air di ${places.find(isSilent).name} dalam cm`)).toHaveClass(/ila-amount--here/);
  await view("pump-silent-as-zero");
  await dock("Ukur tempat lain").click();
  places = await gauged();
  await sendAverages(places, ({ heard }) => average(heard.filter((one) => one > 0)));
  await says(`Pompanya ke ${places.find(hasZero).name}.`); await says("tidak ikut dihitung");
  await view("pump-zero-left-out");
  await dock("Ukur tempat lain").click();
  places = await gauged();
  await sendAverages(places, (place) => average(place.heard) + (hasZero(place) ? 5 : 0)); // the right place all the same
  await says("Regu bertanya soal angkamu."); await view("pump-doubted");
  await dock("Ukur tempat lain").click();
  places = await gauged();
  await openCalculator();
  await page.getByRole("button", { name: "Cara menghitung" }).click();
  await expect(page.locator(".ila-calculator-paper")).toContainText("banyaknya angka");
  await view("pump-paper");
  await sendAverages(places, ({ heard }) => average(heard));
  await says(`Pompanya bekerja di ${places.find(isSilent).name}.`);
  await expect(dock("Lanjut")).not.toHaveCSS("background-color", AMBER);
  await view("pump-right"); await dock("Lanjut").click();

  step("the board of a colleague: sent as it was found, then repaired with the message book");
  await start(/Gantikan teman jagamu/); await view("handover");
  const TOTAL = "Total rumah terendam";
  const ALL = "Jumlah semua kecamatan";
  await expect(dock("Kirim papan")).toBeDisabled();
  const found = await page.locator(".l14-board input").evaluateAll((inputs) => inputs.map(({ value }) => Number(value)));
  await field(TOTAL).fill(String(sum(found)));
  await field(COVERAGE).fill(String(found.length)); await field(ALL).fill(String(found.length));
  await expect(page.locator(".ila-result")).toHaveCount(0); // nothing is judged before it is sent
  await dock("Kirim papan").click();
  await says("Masih ada yang belum cocok.");
  await expect(page.locator(".l14-outcome--wrong")).toHaveCount(5);
  await expect(page.locator(".l14-outcomes")).toContainText("Itu angka tahun lalu, malam ini 40 rumah.");
  await expect(page.locator(".l14-outcomes")).toContainText("Namanya tidak ada di papan");
  await view("handover-as-found");
  await dock("Terima papan lain").click();
  await expect(page.getByRole("dialog")).toBeHidden();
  const book = await messages();
  await button("Daftar kecamatan").click();
  const everybody = (await texts(".l14-book li > span")).length;
  for (const place of await boardNames()) await cell(place).fill(place in book ? String(book[place]) : "");
  await field(TOTAL).fill(String(sum(Object.values(book))));
  await field(COVERAGE).fill(String(Object.keys(book).length)); await field(ALL).fill(String(everybody));
  await view("handover-repaired");
  await dock("Kirim papan").click();
  await says("Yang belum berkabar pun ditengok.");
  await expect(page.locator(".l14-outcome--wrong")).toHaveCount(0);
  await view("handover-right");

  step("the summary saves the Langkah once");
  const saved = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/belajar/kelas-1/langkah-4"));
  await dock("Lihat ringkasan").click();
  expect((await saved).ok()).toBe(true);
  await expect(page.getByRole("heading", { name: "Data Kosong dan Nol", exact: true })).toBeVisible();
  await expect(page.getByText("Hasil belajar belum tersimpan.")).toHaveCount(0);
  await view("summary");
  await fillCard();
  await expect(page.locator(".ila-summary")).toContainText("hasilnya masih sementara");
  const after = await rows();
  expect(before[0].n).toBeLessThanOrEqual(1); // 0 the first time
  expect(after[0].n).toBe(1);

  step("Ulangi starts again with an untouched board");
  await button("Ulangi").click();
  await start(/Isi papan/);
  for (const place of await boardNames()) await expect(cell(place)).toHaveAccessibleName(/belum diisi$/);
}
