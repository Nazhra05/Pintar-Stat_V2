// 6.1 Jenis Metadata: the careless way on every screen, then the thoughtful one, up to the saved summary.
// Run from any `up` state in which 6.1 is open: saving leaves exactly one row, also when it was done before.
// Every case is read from the screen, never from a list in here.

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";
const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

export default async function jenisMetadata({ page, expect, step, shot, db, fillCard }) {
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
    // .ila-viewport cuts off what is too wide, so the stage is measured as well
    expect(await page.evaluate(() => [...document.querySelectorAll("main *")]
      .filter((one) => one.getBoundingClientRect().right > innerWidth + 1).map((one) => one.className?.baseVal ?? one.className))).toEqual([]);
    await shot(name, { fullPage: true });
  };
  // Presses the button for another try; the same task is not told twice
  const again = async (name) => {
    await dock(name).click();
    await expect(page.locator(".ila-result")).toHaveCount(0);
    await expect(page.getByRole("dialog")).toBeHidden();
  };
  /** Opens a folder, reads it and closes it again. */
  const read = async (name, picture) => {
    await button(name).click();
    const text = await page.locator(".l61-sheet").textContent();
    if (picture) await view(picture);
    await button(name).click();
    await expect(page.locator(".l61-sheet")).toHaveCount(0);
    return text;
  };
  /** The rows of the table on the stage: { name, figure }. */
  const rows = () => page.locator(".l61-table tbody tr").evaluateAll((all) => all.map((row) => ({
    name: row.querySelector("th").textContent,
    figure: Number(row.querySelector("td").textContent),
  })));
  const sorted = async () => (await rows()).sort((a, b) => a.figure - b.figure);

  /* ---------- Screen 1 ---------- */
  const helpTile = () => group("Yang dibagikan").getByRole("button").filter({ hasNotText: "piala" });
  const share = async (trophy, help) => {
    await button("Pegang piala").click();
    await button(`Kirim ke ${trophy.name}`).click();
    await helpTile().click();
    await button(`Kirim ke ${help.name}`).click();
  };

  const heads = (names) => expect(page.locator(".l61-table").getByRole("columnheader")).toHaveText(names);

  /* ---------- Screen 4 ---------- */
  /** One part is open at a time: a choice opens the next one. */
  const write = async (meaning, direction, limit) => {
    await group("Artinya").getByRole("button", { name: meaning }).click();
    await group("Arah yang baik").getByRole("button", { name: direction }).click();
    await group("Batasnya").getByRole("button", { name: limit }).click();
  };
  /** Broken things are better when there are few of them. */
  const goodDirection = async () => (/pecah|meletus/.test((await rows())[0].name) ? /Makin kecil/ : /Makin besar/);
  const misled = () => page.locator(".l61-readers > .l61-here");

  /* ---------- Screen 5 ---------- */
  const guests = () => group("Tamu yang menunggu").getByRole("button");
  const folderFor = (question) => {
    if (/film 2|K atau M|Wahana D|TP|tertulis 5|Rute 2/.test(question)) return "Arti kolomnya";
    if (/\d%/.test(question)) return "Cara menghitungnya";
    return "Cara mengumpulkannya";
  };
  const assignAll = async (choose) => {
    for (let left = await guests().count(); left > 0; left--) {
      const name = await guests().first().locator("strong").textContent();
      const question = (await guests().first().locator("span").textContent()).slice(name.length);
      await guests().first().click();
      await button(`Beri ${name} map ${choose(question)}`).click();
      await expect(guests()).toHaveCount(left - 1);
    }
  };

  const saves = () =>
    db("select count(*)::int as n from step_completions sc join course_steps cs on cs.id = sc.step_id where cs.name = 'Jenis Metadata'");
  const before = await saves();

  step("trophy: the biggest figure wins, then the smallest");
  await page.goto("/belajar/kelas-6/langkah-1");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("dialog", { name: /Bagikan satu piala/ })).toBeVisible();
  await page.waitForTimeout(1500); await shot("instruction", { fullPage: false });
  await start(/Bagikan satu piala/);
  await view("trophy");
  await expect(dock("Kirim keduanya")).toBeDisabled();
  await heads(["Kecamatan", "Murid per guru (orang)", "Kiriman"]);
  await expect(page.locator(".l61-sheet")).toHaveCount(0); // the folders are closed, and nothing says which one to open
  const first = await rows();
  let places = await sorted();
  await button("Pegang piala").click(); await view("trophy-in-hand");
  await button("Pegang piala").click();
  await share(places[3], places[0]);
  await view("trophy-shared");
  await dock("Kirim keduanya").click();
  await says(places[3].name); await says("memegang piala di jendela"); await says("36 murid");
  await expect(page.locator(".l61-schools > .l61-here")).toHaveCount(2);
  await page.mouse.move(5, 5); // the pointer rests on the button after the click
  await expect(dock("Coba di sekolah lain")).toHaveCSS("background-color", AMBER);
  await view("trophy-biggest");
  await again("Coba di sekolah lain");
  expect(await rows()).not.toEqual(first);
  places = await sorted();
  await share(places[3], places[0]);
  await dock("Kirim keduanya").click();
  await says(places[3].name); await says("sambil memegang piala"); // twice in a row the biggest is not the best
  await view("trophy-biggest-again");
  await again("Coba di sekolah lain");
  places = await sorted();
  await share(places[0], places[3]);
  await dock("Kirim keduanya").click();
  await says(places[0].name); await says("masih menunggu");
  await view("trophy-smallest");
  await again("Coba di sekolah lain");

  step("trophy: only the help goes elsewhere, then both where the folder tells, with a gift taken back and one dragged");
  const bestFirst = async (picture) => {
    const low = (await read("Cara menghitungnya", picture)).includes("Makin kecil, makin baik");
    const all = await sorted();
    return low ? all : all.reverse();
  };
  places = await bestFirst("trophy-folder");
  await share(places[0], places[1]);
  await dock("Kirim keduanya").click();
  await says("Pialanya sudah pas."); await expect(page.locator(".l61-schools > .l61-here")).toHaveCount(1);
  await view("trophy-help-elsewhere");
  await again("Coba di sekolah lain");
  places = await bestFirst();
  await share(places[1], places[3]);
  await button(`Ambil kembali piala dari ${places[1].name}`).click();
  await expect(dock("Kirim keduanya")).toBeDisabled(); // everything can be taken back
  await button("Pegang piala").scrollIntoViewIfNeeded();
  const from = await button("Pegang piala").boundingBox();
  const to = await page.locator(".l61-table tr", { has: page.getByRole("rowheader", { name: places[0].name, exact: true }) }).boundingBox();
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 12 });
  await page.mouse.up();
  await expect(button(`Ambil kembali piala dari ${places[0].name}`)).toBeVisible();
  await dock("Kirim keduanya").click();
  await says(`Piala untuk ${places[0].name}`); await says("Metadata indikator");
  await expect(page.locator(".l61-here")).toHaveCount(0);
  await expect(dock("Lanjut")).not.toHaveCSS("background-color", AMBER);
  await view("trophy-right"); await dock("Lanjut").click();

  step("cake: the highest figure, then a young one, then the oldest who is known");
  await start(/Antar kue/); await view("cake");
  await heads(["Nama", "Umur (tahun)", "Kue"]);
  await expect(dock("Kirim kuenya")).toBeDisabled();
  let people = await sorted();
  const residents = people.map(({ name }) => name);
  await button(`Antar kue ke ${people[7].name}`).click();
  await dock("Kirim kuenya").click();
  await says("Yang membuka pintu"); await says(`Di kuenya ada ${people[7].figure} lilin.`);
  await view("cake-highest");
  await again("Coba di jorong lain");
  people = await sorted();
  expect(people.map(({ name }) => name)).not.toEqual(residents);
  await button(`Antar kue ke ${people[0].name}`).click();
  await dock("Kirim kuenya").click();
  await says(`${people[0].name} meniup ${people[0].figure} lilin.`); await says("ada yang lebih tua");
  await view("cake-young");
  await again("Coba di jorong lain");
  const code = Number((await read("Arti kolomnya", "cake-folder")).match(/(\d+) berarti umurnya tidak diketahui/)[1]);
  people = (await sorted()).filter(({ figure }) => figure !== code);
  await button(`Antar kue ke ${people[0].name}`).click(); await button(`Antar kue ke ${people[0].name}`).click();
  await expect(dock("Kirim kuenya")).toBeDisabled();
  await button(`Antar kue ke ${people.at(-1).name}`).click();
  await view("cake-chosen");
  await dock("Kirim kuenya").click();
  await says("sampai habis"); await says("Metadata variabel"); await says(`${code} berarti umurnya tidak diketahui`);
  await view("cake-right"); await dock("Lanjut").click();

  step("trip: this month, then one month too late, then the month in which it was counted");
  const pickMonth = (month) => group("Bulan datangnya").getByRole("button", { name: month, exact: true }).click();
  const told = async (picture) => {
    const text = await read("Cara mengumpulkannya", picture);
    return MONTHS.findIndex((month) => text.includes(month));
  };
  await start(/Pilih bulan/); await view("trip");
  await heads(["Yang dihitung", "Jumlah (orang)"]);
  await expect(dock("Kirim kendaraannya")).toBeDisabled();
  const [thing] = await rows();
  const now = (await page.locator(".l61-strip p").textContent()).match(/Sekarang bulan (\S+)\./)[1];
  await pickMonth(now);
  await dock("Kirim kendaraannya").click();
  await says(`datang di bulan ${now}.`); await says("Seekor kucing tidur"); await says(`tidak selalu ${thing.figure}`);
  await view("trip-now");
  await again("Coba kiriman lain");
  expect((await rows())[0]).not.toEqual(thing);
  await pickMonth(MONTHS[((await told()) + 1) % 12]);
  await dock("Kirim kendaraannya").click();
  await says("tinggal"); await view("trip-too-late");
  await again("Coba kiriman lain");
  await pickMonth(MONTHS[await told("trip-folder")]);
  await view("trip-chosen");
  await dock("Kirim kendaraannya").click();
  await says("Metadata kegiatan"); await says("dicatat di bulan itu");
  await view("trip-right"); await dock("Lanjut").click();

  step("reading: three parts misread, then only the limit, then all three right");
  await start(/Tulis cara membaca/); await view("reading");
  await heads(["Yang dihitung", "Persentase (%)"]);
  await expect(page.locator(".l61-sentences")).toHaveCount(1);
  await expect(dock("Kirim tulisannya")).toBeDisabled();
  const [figure] = await rows();
  await write(/^Ada /, (await goodDirection()).source.includes("kecil") ? /Makin besar/ : /Makin kecil/, /setiap/);
  // Everything is chosen and the figure, the folders and the sentences fit on one screen
  await page.locator(".l61-table").scrollIntoViewIfNeeded();
  const [top, bottom] = await page.evaluate(() => [".l61-table", ".l61-note"].map((one) => document.querySelector(one).getBoundingClientRect())
    .map(({ top, bottom }, i) => (i === 0 ? top : bottom)));
  const room = await page.evaluate(() => document.querySelector(".ila-dock").getBoundingClientRect().top - document.querySelector(".ila-topbar").getBoundingClientRect().bottom);
  expect(bottom - top).toBeLessThanOrEqual(room);
  await view("reading-written");
  // A part that is done opens again and keeps what was chosen
  await page.locator(".l61-part", { hasText: "Artinya" }).click();
  await expect(group("Artinya").getByRole("button", { name: /^Ada / })).toHaveAttribute("aria-pressed", "true");
  await dock("Kirim tulisannya").click();
  await says("Tiga orang bertindak di luar dugaan."); await expect(misled()).toHaveCount(3);
  await view("reading-three");
  await again("Tulis untuk angka lain");
  expect((await rows())[0]).not.toEqual(figure);
  await write(/^Dari 100/, await goodDirection(), /terakhir/);
  await dock("Kirim tulisannya").click();
  await says("Satu orang bertindak di luar dugaan."); await expect(misled()).toHaveCount(1);
  await view("reading-limit");
  await again("Tulis untuk angka lain");
  expect(await read("Cara menghitungnya", "reading-folder")).toContain("Belum diisi.");
  await write(/^Dari 100/, await goodDirection(), /digabung/);
  await dock("Kirim tulisannya").click();
  await says("Interpretasi"); await expect(misled()).toHaveCount(0);
  await view("reading-right"); await dock("Lanjut").click();

  step("guests: one folder for all four, then the one with the answer for each");
  await start(/Beri tiap tamu/); await view("guests");
  await expect(dock("Kirim keempatnya")).toBeDisabled();
  const asked = await guests().allTextContents();
  await guests().first().click(); await view("guests-in-hand");
  await guests().first().click();
  await assignAll(() => "Cara menghitungnya");
  await view("guests-one-folder");
  await expect(page.locator(".ila-result")).toHaveCount(0); // nothing is judged before it is sent
  await dock("Kirim keempatnya").click();
  await says("tamu pulang tanpa jawabannya.");
  const wrong = await page.locator(".l61-outcome--wrong").count();
  expect(wrong).toBeGreaterThan(0);
  await expect(page.locator(".l61-outcomes").getByText("Jawabannya di")).toHaveCount(wrong);
  await view("guests-lost");
  await again("Terima tamu baru");
  expect(await guests().allTextContents()).not.toEqual(asked);
  await assignAll(folderFor);
  await page.locator(".l61-target .l61-tile").first().click();
  await expect(dock("Kirim keempatnya")).toBeDisabled();
  await assignAll(folderFor);
  await view("guests-assigned");
  await dock("Kirim keempatnya").click();
  await says("Keempat tamu pulang dengan jawabannya.");
  await expect(page.locator(".l61-outcome--right")).toHaveCount(4);
  await view("guests-right");

  step("the summary saves the Langkah once");
  const saved = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/belajar/kelas-6/langkah-1"));
  await dock("Lihat ringkasan").click();
  expect((await saved).ok()).toBe(true);
  await expect(page.getByRole("heading", { name: "Jenis Metadata", exact: true })).toBeVisible();
  await fillCard();
  await expect(page.locator(".ila-summary")).toContainText("Interpretasi");
  await expect(page.getByText("Hasil belajar belum tersimpan.")).toHaveCount(0);
  await view("summary");
  const after = await saves();
  expect(before[0].n).toBeLessThanOrEqual(1); // 0 the first time
  expect(after[0].n).toBe(1);

  step("Ulangi starts again, with other places and nothing shared");
  await button("Ulangi").click();
  await start(/Bagikan satu piala/);
  await expect(dock("Kirim keduanya")).toBeDisabled();
  expect(await rows()).not.toEqual(first);
}
