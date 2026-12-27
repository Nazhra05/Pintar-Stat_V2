// 4.2 Daftar Data: the careless way on every screen, then the thoughtful one, then the learner's own Dataku,
// up to the saved summary. Needs `up --state course-done` (Rahmi, Dinas Komunikasi dan Informatika).
// Every case is read from the screen, never from a list in here.

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";
const OWN = "Jumlah Menara Komunikasi Menurut Kecamatan";
const OTHER = "Jumlah Usaha Mikro, Kecil, dan Menengah Menurut Kecamatan";
const RHYTHMS = { 12: "Bulanan", 4: "Triwulanan", 2: "Semesteran", 1: "Tahunan" };
const EVERY = { "tiap bulan": "Bulanan", "tiap tiga bulan": "Triwulanan", "dua kali setahun": "Semesteran", "sekali setahun": "Tahunan" };

export default async function daftarData({ page, expect, step, shot, db, fillCard, setDataku, storedDataku }) {
  page.setDefaultTimeout(6000);
  const dock = (name) => page.locator(".ila-dock").getByRole("button", { name, exact: true });
  const primary = page.locator(".ila-dock-actions .ila-cta").last();
  const card = page.locator(".ila-result").last();
  const says = (text) => expect(card).toContainText(text);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const desk = page.getByRole("group", { name: "Meja", exact: true });
  const list = page.getByRole("group", { name: "Daftar", exact: true });
  const troubles = page.locator(".l42-row--trouble");
  const start = async (task) => {
    const dialog = page.getByRole("dialog", { name: task });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Mulai" }).click();
    await expect(dialog).toBeHidden();
  };
  // Waits until everything that moves has come to rest
  const view = async (name, options = { fullPage: true }) => {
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
    await shot(name, options);
  };
  const skipAhead = async () => {
    await dock("Kirim daftarnya").click();
    await dock("Lewati").click();
    await expect(card).toBeVisible();
  };
  const again = async (label) => {
    await page.mouse.move(5, 5); // the pointer rests on the button after the click
    await expect(dock(label)).toHaveCSS("background-color", AMBER);
    await dock(label).click();
    await expect(page.locator(".l42-opened")).toHaveCount(0);
    await expect(page.getByRole("dialog")).toBeHidden(); // same task: not told twice
  };
  const schedule = (name, value) =>
    page.getByRole("group", { name: `Jadwal ${name}`, exact: true }).getByRole("button", { name: value, exact: true }).click();

  /** The files on the desk: { label, name, own }. */
  const files = async () => {
    const labels = await desk.getByRole("button").evaluateAll((all) => all.map((one) => one.getAttribute("aria-label")));
    return labels.map((label) => {
      const [, name, front] = /^Taruh (.+) di daftar, (.+)$/.exec(label);
      return { label, name, own: front === "dicatat petugasmu" };
    });
  };
  /** Looks through every pile: { name, rhythm }. */
  const piles = async () => {
    const names = await page.locator(".l42-pile-head h2").allTextContents();
    const found = [];
    for (const name of names) {
      await button(`Formulir ${name}`).click();
      const forms = page.getByRole("list", { name: `Formulir ${name} tahun lalu`, exact: true }).getByRole("listitem");
      found.push({ name, rhythm: RHYTHMS[await forms.count()] });
    }
    return found;
  };
  // A row that went wrong also tells what came of it
  const tile = (name) => page.getByRole("button", { name: new RegExp(`^${name}(,|$)`) });
  /** Does what these notes on the desk say. */
  const followNotes = async (notes) => {
    for (const note of notes) {
      const moved = /^(.+) sekarang dicatat dinas lain\.$/.exec(note);
      const changed = /^(.+) sekarang dicatat (.+)\.$/.exec(note);
      const ended = /^Program (.+) sudah selesai\.$/.exec(note);
      const added = /^Mulai tahun ini petugasmu mencatat (.+), (.+)\.$/.exec(note);
      const named = (name) => name[0].toUpperCase() + name.slice(1);
      if (moved) await tile(`Keluarkan ${moved[1]} dari daftar`).click();
      else if (changed) await schedule(changed[1], EVERY[changed[2]]);
      else if (ended) await tile(`Keluarkan ${named(ended[1])} dari daftar`).click();
      else {
        await tile(`Taruh ${named(added[1])} di daftar`).click();
        await expect(dock("Kirim daftarnya")).toBeDisabled(); // a row needs a schedule
        await schedule(named(added[1]), EVERY[added[2]]);
      }
    }
  };
  const rows = () =>
    db("select count(*)::int as n from step_completions sc join course_steps cs on cs.id = sc.step_id where cs.name = 'Daftar Data'");
  const before = await rows();

  step("the desk: everything on the list, and people open it one by one");
  await page.goto("/belajar/kelas-4/langkah-2");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("dialog", { name: /Susun daftar data/ })).toBeVisible();
  await page.waitForTimeout(1500); await shot("instruction", { fullPage: false });
  await start(/Susun daftar data/);
  await view("desk");
  await expect(dock("Kirim daftarnya")).toBeDisabled();
  const first = await files();
  expect(first).toHaveLength(6);
  for (const { label } of first) await button(label).click();
  await expect(desk.getByRole("button")).toHaveCount(0);
  await view("desk-all-listed");
  await dock("Kirim daftarnya").click();
  await expect(page.getByRole("list", { name: "Daftar yang kamu kirim" })).toBeVisible();
  await page.waitForTimeout(2200); // two of them have been there
  await shot("desk-running", { fullPage: false });
  await expect(page.locator(".ila-result")).toHaveCount(0); // nothing is judged while the list is open
  await expect(dock("Coba dengan meja baru")).toBeVisible({ timeout: 9000 });
  await says("1.000 orang tidak kebagian air.");
  await expect(troubles).toHaveCount(first.filter(({ own }) => !own).length);
  await view("desk-copies", { fullPage: false });
  await view("desk-copies-full");

  step("a new desk: own files left out");
  await again("Coba dengan meja baru");
  const second = await files();
  expect(second).not.toEqual(first);
  await button(second.find(({ own }) => !own).label).click();
  await skipAhead();
  await says("tidak menemukannya");
  await expect(page.locator(".l42-opened")).toContainText("tidak ada di daftar");
  await view("desk-missing");

  step("a new desk: only what the own officers record, one dragged and one taken back");
  await again("Coba dengan meja baru");
  const third = await files();
  const own = third.filter(({ own: mine }) => mine);
  const drag = async (from, to) => {
    await from.scrollIntoViewIfNeeded();
    const [a, b] = [await from.locator(".l42-art").boundingBox(), await to.boundingBox()];
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2, b.y + 20, { steps: 12 });
    await page.mouse.up();
  };
  await drag(button(own[0].label), list);
  await expect(button(`Keluarkan ${own[0].name} dari daftar`)).toBeVisible();
  await button(`Keluarkan ${own[0].name} dari daftar`).click();
  await expect(button(own[0].label)).toBeVisible();
  for (const { label } of own) await button(label).click();
  await view("desk-own");
  await skipAhead();
  await says("Semua yang mencari langsung menemukan."); await says("Produsen Data");
  await expect(troubles).toHaveCount(0);
  await expect(dock("Lanjut")).not.toHaveCSS("background-color", AMBER);
  await view("desk-right"); await dock("Lanjut").click();

  step("schedules: everything Tahunan, then everything Bulanan, then as often as there are forms");
  await start(/Tentukan jadwal/); await view("piles");
  const names = await page.locator(".l42-pile-head h2").allTextContents();
  await expect(dock("Kirim daftarnya")).toBeDisabled();
  await button(`Formulir ${names[0]}`).click(); await view("piles-open");
  for (const name of names) await schedule(name, "Tahunan");
  await skipAhead();
  await says("Kantormu sudah punya angka yang lebih baru");
  await expect(page.locator(".l42-opened")).toContainText("Desember tahun lalu");
  await view("piles-seldom");
  await again("Coba data yang lain");
  const other = await page.locator(".l42-pile-head h2").allTextContents();
  expect(other).not.toEqual(names);
  for (const name of other) await schedule(name, "Bulanan");
  await skipAhead();
  await says("Kirimanmu tidak dibuka lagi."); await says("Dari 12 kiriman setahun");
  await view("piles-often");
  await again("Coba data yang lain");
  for (const { name, rhythm } of await piles()) await schedule(name, rhythm);
  await skipAhead();
  await says("Angka di daftar selalu yang terbaru."); await says("Jadwal pemutakhiran");
  await view("piles-right"); await dock("Lanjut").click();

  step("last year's list: sent as it is");
  await start(/Kirim daftar data/); await view("old-list", { fullPage: false }); await view("old-list-full");
  const notes = await page.locator(".l42-note").allTextContents();
  expect(notes).toHaveLength(4);
  await skipAhead();
  await expect(troubles).toHaveCount(4);
  await says("baris lagi yang ditandai");
  await view("old-list-unchanged");

  step("the same list comes back with four marks; what is repaired stays repaired");
  const marks = page.locator(".l42-file--marked");
  await again("Perbaiki daftarnya");
  expect(await page.locator(".l42-note").allTextContents()).toEqual(notes);
  await expect(marks).toHaveCount(4);
  await view("old-list-marked");
  await followNotes(notes.slice(0, 2));
  await expect(marks).toHaveCount(2);
  await skipAhead();
  await expect(troubles).toHaveCount(2);
  await again("Perbaiki daftarnya");
  await expect(marks).toHaveCount(2);
  await view("old-list-half");
  await followNotes(notes.slice(2));
  await expect(marks).toHaveCount(0);
  await view("old-list-changed");
  await skipAhead();
  await says("Daftarmu cocok dengan keadaan sekarang."); await says("Daftar Data");
  await expect(troubles).toHaveCount(0);
  await view("old-list-right"); await dock("Lanjut").click();

  step("the own office: only its own dataset, nothing chosen, and nothing of the examples stored");
  const cards = page.getByRole("radiogroup", { name: "Pilih Dataku" }).getByRole("radio");
  await setDataku(null);
  // From here without motion: the whole list is open at once
  await page.emulateMedia({ reducedMotion: "reduce" });
  const openPicker = async () => {
    await page.reload();
    await page.waitForLoadState("networkidle");
    await start(/Daftarkan satu data kantormu/);
  };
  await openPicker();
  expect(await storedDataku()).toBeNull();
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText(OWN);
  await expect(dock("Isi jadwalnya")).toBeDisabled();
  await view("own-first");
  await cards.first().click();
  await expect(dock("Isi jadwalnya")).toBeEnabled();

  step("nothing filled in yet: another dataset is taken at once");
  await button("Lihat data OPD lain").click();
  await expect(cards).toHaveCount(13);
  await view("own-all");
  await cards.filter({ hasText: OTHER }).click();
  await expect.poll(storedDataku).toMatchObject({ name: OTHER });
  await cards.filter({ hasText: OWN }).click();
  const nameField = page.getByRole("textbox", { name: "Nama data" });
  await nameField.fill("data");
  await expect(dock("Isi jadwalnya")).toBeDisabled();
  await nameField.fill(OWN);

  step("with work in it: the app asks first, and keeping it keeps everything");
  await expect.poll(storedDataku).toMatchObject({ name: OWN });
  const chosen = await storedDataku();
  await setDataku({ ...chosen, schedule: "Tahunan", daftarDataFilled: true, standarData: { ...chosen.standarData, konsep: "Menara" } });
  await openPicker();
  const kept = { name: OWN, schedule: "Tahunan", daftarDataFilled: true, standarData: { konsep: "Menara" } };
  await expect(cards.first()).toHaveAttribute("aria-checked", "true");
  await cards.first().click();
  await expect.poll(storedDataku).toMatchObject(kept);
  await button("Lihat data OPD lain").click();
  await cards.filter({ hasText: "Jumlah Siswa SD" }).click(); // a card at the top, far from the question on a phone
  await expect(page.getByText("Ganti Dataku?")).toBeInViewport();
  await expect(dock("Isi jadwalnya")).toBeDisabled();
  await shot("own-ask", { fullPage: false });
  await button("Tetap pakai yang sekarang").click();
  await expect.poll(storedDataku).toMatchObject(kept);

  step("a schedule that does not fit what the learner said, then one that does");
  await dock("Isi jadwalnya").click();
  await expect(dock("Kirim daftarnya")).toBeDisabled(); // how the figures are made is not known yet
  await button("Direkap dari laporan yang masuk tiap akhir bulan").click();
  await view("own-schedule");
  await dock("Kirim daftarnya").click(); // still Tahunan
  await says("Kantor lain memakai angka lama."); await says("lebih jarang");
  await view("own-seldom");
  await expect.poll(storedDataku).toMatchObject(kept);
  await dock("Ubah isianku").click();
  await button("Harian").click(); await dock("Kirim daftarnya").click();
  await says("Kirimanmu tidak dibuka lagi."); await view("own-often");
  await dock("Ubah isianku").click();
  await button("Bulanan").click(); await dock("Kirim daftarnya").click();
  await says("Yang mencari datamu menemukan angka terbaru.");
  await view("own-right");

  step("the summary saves the Langkah once, and the rest of Dataku stays");
  const saved = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/belajar/kelas-4/langkah-2"));
  await dock("Lihat ringkasan").click();
  expect((await saved).ok()).toBe(true);
  await expect.poll(storedDataku).toMatchObject({ ...kept, schedule: "Bulanan" });
  await expect(page.getByRole("heading", { name: "Daftar Data", exact: true })).toBeVisible();
  await fillCard();
  await expect(page.locator(".ila-summary")).toContainText("Jadwal Rilis");
  await expect(page.getByText("Hasil belajar belum tersimpan.")).toHaveCount(0);
  await view("summary");
  expect(before[0].n).toBeLessThanOrEqual(1); // 0 the first time
  expect((await rows())[0].n).toBe(1);

  step("Ulangi starts again with another desk, and Dataku stays");
  await button("Ulangi").click();
  await start(/Susun daftar data/);
  await expect(list.getByRole("button")).toHaveCount(0);
  expect(await files()).not.toEqual(first);
  await expect(primary).toBeDisabled();
  await expect.poll(storedDataku).toMatchObject({ ...kept, schedule: "Bulanan" });

  step("replacing starts empty");
  await page.evaluate(() => localStorage.setItem("ila-progress:kelas-4-2", "3"));
  await openPicker();
  await button("Lihat data OPD lain").click();
  await cards.filter({ hasText: OTHER }).click();
  await button(`Ganti ke ${OTHER}`).click();
  await expect.poll(storedDataku).toMatchObject({ name: OTHER, schedule: "", daftarDataFilled: false, standarData: { konsep: "" } });
}
