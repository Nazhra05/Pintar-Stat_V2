// 8.1 ROMANTIK: the careless way on every screen, then the thoughtful one, up to the saved summary.
// Run from any `up` state in which 8.1 is open: saving leaves exactly one row, also when it was done before.

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";
/** The office that plans the same survey; the other plans have none. */
const TWINS = {
  "Survei jam senam lansia": "Dinas Kesehatan",
  "Survei pengairan sawah": "Dinas Pekerjaan Umum",
  "Survei lampu jalan": "Satpol PP",
  "Survei angkutan sekolah": "Dinas Perlindungan Anak",
  "Survei pasar pagi": "Dinas Koperasi",
  "Survei kolam ikan": "Dinas Perikanan",
};
const SEND = "Kirim rancangan ke BPS lewat ROMANTIK", FIX = "Perbaiki menurut catatan BPS", PRINT = "Cetak 300 kuesioner";
const TRAIN = "Latih petugas", ASK = "Tanyai warga", HAND = "Serahkan hasilnya ke BPS";
const ROMANTIK = "Lewat ROMANTIK", DIRECT = "Langsung kerjakan", EXISTING = "Pakai data yang ada";
/** What the last screen asks for: a survey asks a part of many people, also when the result stays in the office. */
const routeOf = (text) => (/^.*Tanya \d+ warga|\d+ dari [\d.]+/.test(text) ? ROMANTIK : /Kamu butuh/.test(text) ? EXISTING : DIRECT);

export default async function romantik({ page, expect, step, shot, db, fillCard }) {
  page.setDefaultTimeout(6000);
  const dock = (name) => page.locator(".ila-dock").getByRole("button", { name, exact: true });
  const says = (text) => expect(page.locator(".ila-result").last()).toContainText(text, { timeout: 10_000 }); // six weeks take 6 seconds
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
    // .ila-viewport cuts off what is too wide, so the stage is measured as well; inside a picture nothing counts
    expect(await page.evaluate(() => [...document.querySelectorAll("main *")]
      .filter((one) => !one.ownerSVGElement && one.getBoundingClientRect().right > innerWidth + 1).map((one) => one.className?.baseVal ?? one.className))).toEqual([]);
    await shot(name, { fullPage: true });
  };
  // Presses the button for another try; the same task is not told twice
  const again = async (name) => {
    await dock(name).click();
    await expect(page.locator(".ila-result")).toHaveCount(0);
    await expect(page.getByRole("dialog")).toBeHidden();
  };
  const framed = () => page.locator(".l81-here");

  /* ---------- Screen 1 ---------- */
  const own = group("Tiga rencana kantormu").getByRole("button");
  const offices = page.locator(".l81-plans button");
  const titles = async () => {
    await expect(own).toHaveCount(3);
    return page.locator(".l81-own strong").allTextContents();
  };
  /** `choose` gets the title of a plan and the names of the five buttons, and gives the name of one or "Jalan terus". */
  const decideAll = async (choose) => {
    const names = await titles();
    for (const [at, title] of names.entries()) {
      await own.nth(at).click();
      await expect(group(`Pilihan untuk ${title}`)).toBeVisible();
      await expect(offices).toHaveCount(5);
      const labels = await offices.evaluateAll((all) => all.map((one) => one.getAttribute("aria-label")));
      await button(choose(title, labels)).click();
      await expect(own.nth(at)).toContainText(/Jalan terus|Bergabung/);
    }
  };
  const alike = (title, labels) => labels.find((label) => label.includes(`: ${title}. `)) ?? "Jalan terus";
  const thoughtful = (title, labels) =>
    title in TWINS ? labels.find((label) => label.startsWith(`Bergabung dengan ${TWINS[title]}: `)) : "Jalan terus";

  /* ---------- Screen 2 ---------- */
  const weeks = page.locator(".l81-weeks > li");
  const put = async (...jobs) => {
    for (const job of jobs) {
      await button(`Taruh: ${job}`).click();
      await expect(button(`Taruh: ${job}`)).toHaveCount(0);
    }
  };
  const clear = async () => {
    const placed = weeks.getByRole("button");
    for (let left = await placed.count(); left > 0; left--) {
      await placed.first().click();
      await expect(placed).toHaveCount(left - 1);
    }
  };
  const drag = async (from, to) => {
    await from.scrollIntoViewIfNeeded();
    const a = await from.boundingBox(), b = await to.boundingBox();
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 12 });
    await page.mouse.up();
  };

  /* ---------- Screen 3 ---------- */
  const items = page.locator(".l81-items > li");
  const routeAll = async (choose) => {
    await expect(items).toHaveCount(6);
    for (const item of await items.all()) {
      await item.getByRole("button", { name: choose(await item.locator("p").textContent()), exact: true }).click();
    }
  };

  const saves = () =>
    db("select count(*)::int as n from step_completions sc join course_steps cs on cs.id = sc.step_id where cs.name = 'ROMANTIK'");
  const before = await saves();

  step("three plans: all of them on their own");
  await page.goto("/belajar/kelas-8/langkah-1");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("dialog", { name: /Putuskan tiga rencana/ })).toBeVisible();
  await page.waitForTimeout(1500); await shot("instruction", { fullPage: false });
  await start(/Putuskan tiga rencana/);
  await view("plans");
  const first = await titles();
  expect(first[0]).toBe("Survei jam senam lansia"); // the case of the card
  await expect(dock("Jalankan ketiganya")).toBeDisabled();
  await decideAll(() => "Jalan terus");
  await button("Jalan terus").click();
  await expect(dock("Jalankan ketiganya")).toBeDisabled(); // everything can be taken back
  await button("Jalan terus").click();
  await view("plans-chosen");
  await dock("Jalankan ketiganya").click();
  await says("Di pintu Mak Ijah, timmu disambut ayam."); await says("pisang goreng"); await says("terserah");
  await expect(framed()).toHaveCount(1);
  await page.mouse.move(5, 5); // the pointer rests on the button after the click
  await expect(dock("Putuskan yang lain")).toHaveCSS("background-color", AMBER);
  await view("plans-hens");

  step("three plans: joined by the title that looks alike");
  await again("Putuskan yang lain");
  expect(await titles()).not.toEqual(first);
  await decideAll(alike);
  await dock("Jalankan ketiganya").click();
  await says("yang masuk cuma kucing"); await says("Survei itu baru jalan Juni 2028.");
  await expect(framed()).toHaveCount(1);
  await view("plans-other-year");

  step("three plans: people, place, time and purpose compared");
  await again("Putuskan yang lain");
  await decideAll(thoughtful);
  await view("plans-ready");
  await dock("Jalankan ketiganya").click();
  await says("cukup ditanyai sekali"); await says("Duplikasi"); await expect(framed()).toHaveCount(0);
  await expect(dock("Lanjut")).not.toHaveCSS("background-color", AMBER);
  await view("plans-right"); await dock("Lanjut").click();

  step("six weeks: printed first, for the discount");
  await start(/Atur enam pekerjaan/); await view("weeks");
  await expect(dock("Jalankan")).toBeDisabled();
  await expect(page.locator(".l81-offer")).toContainText("Diskon 30% sampai Jumat!");
  await drag(button(`Taruh: ${PRINT}`), weeks.first());
  await expect(button(`Ambil kembali dari minggu 1: ${PRINT}`)).toBeVisible();
  await put(SEND, FIX, TRAIN, ASK);
  await expect(dock("Jalankan")).toBeDisabled();
  await put(HAND);
  await view("weeks-chosen");
  await dock("Jalankan").click();
  await expect(dock("Sedang berjalan")).toBeDisabled();
  await expect(page.locator(".ila-result")).toHaveCount(0); // nothing is judged while it runs
  await says("300 kuesioner jadi bungkus kacang.");
  await expect(page.locator(".l81-form")).toContainText("Nomor rekomendasi: belum ada");
  await expect(page.locator(".l81-stopped")).toHaveCount(1); await expect(page.locator(".l81-ahead")).toHaveCount(3);
  await expect(framed()).toHaveCount(1);
  await view("weeks-peanuts");

  step("six weeks: BPS hears of it last");
  await again("Atur ulang");
  await expect(weeks.getByRole("button")).toHaveCount(6); // the learner repairs their own order
  await clear();
  await put(PRINT, TRAIN, ASK, HAND, SEND, FIX);
  await dock("Jalankan").click();
  await says("Catatan BPS datang waktu warga sudah selesai ditanyai."); await view("weeks-late");

  step("six weeks: told before, followed, handed in");
  await again("Atur ulang");
  await drag(button(`Ambil kembali dari minggu 5: ${SEND}`), weeks.nth(0)); // changes places with printing
  await expect(button(`Ambil kembali dari minggu 1: ${SEND}`)).toBeVisible();
  await expect(button(`Ambil kembali dari minggu 5: ${PRINT}`)).toBeVisible();
  await clear();
  await put(SEND, FIX, TRAIN, PRINT, ASK, HAND);
  await dock("Jalankan").click();
  await says("300 kuesioner terpakai semua."); await says("Rekomendasi Kegiatan Statistik");
  await expect(page.locator(".l81-form")).toContainText(/Nomor rekomendasi: 27-\d+/);
  await expect(framed()).toHaveCount(0);
  await view("weeks-right"); await dock("Lanjut").click();

  step("six plans: everything to BPS, then only what is called a survei");
  await start(/Putuskan enam rencana/); await view("items");
  await expect(dock("Kirim keenamnya")).toBeDisabled();
  await routeAll(() => ROMANTIK);
  await expect(page.locator(".ila-result")).toHaveCount(0); // nothing is judged before it is sent
  await dock("Kirim keenamnya").click();
  await says("Rancangan yang penting tertimbun di bawah survei lokasi panggung.");
  await expect(page.locator(".l81-outcome--wrong")).toHaveCount(3);
  await expect(page.locator(".l81-outcomes").getByText("Yang pas")).toHaveCount(3);
  await view("items-all-sent");
  const names = await page.locator(".l81-outcomes h2").allTextContents();
  await again("Putuskan yang lain");
  await expect(items.first()).not.toContainText(names[0]);
  await routeAll((text) => (text.startsWith("Survei") ? ROMANTIK : DIRECT));
  await dock("Kirim keenamnya").click();
  await says("BPS menerima formulir survei harga tenda, tetapi tidak tahu soal"); await view("items-by-name");

  step("six plans: looked at what is done, not at the name");
  await again("Putuskan yang lain");
  await routeAll(routeOf);
  const pressed = items.first().locator("[aria-pressed=true]");
  const chosen = await pressed.textContent();
  await pressed.click();
  await expect(dock("Kirim keenamnya")).toBeDisabled(); // taken back
  await items.first().getByRole("button", { name: chosen, exact: true }).click();
  await view("items-chosen");
  await dock("Kirim keenamnya").click();
  await says("Di meja BPS cuma ada yang perlu dibaca BPS.");
  await expect(page.locator(".l81-outcome--right")).toHaveCount(6);
  await view("items-right");

  step("the summary saves the Langkah once");
  const saved = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/belajar/kelas-8/langkah-1"));
  await dock("Lihat ringkasan").click();
  expect((await saved).ok()).toBe(true);
  await expect(page.getByRole("heading", { name: "ROMANTIK", exact: true })).toBeVisible();
  await fillCard();
  await expect(page.locator(".ila-summary")).toContainText("walidata mengecek apakah ada yang sama, lalu BPS memeriksa");
  await expect(page.getByText("Hasil belajar belum tersimpan.")).toHaveCount(0);
  await view("summary");
  const after = await saves();
  expect(before[0].n).toBeLessThanOrEqual(1); // 0 the first time
  expect(after[0].n).toBe(1);

  step("Ulangi starts again, with other plans and nothing chosen");
  await button("Ulangi").click();
  await start(/Putuskan tiga rencana/);
  expect(await titles()).not.toEqual(first);
  await expect(page.locator(".l81-decided")).toHaveCount(0);
  await expect(dock("Jalankan ketiganya")).toBeDisabled();
}
