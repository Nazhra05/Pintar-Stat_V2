// 7.4 Relevansi dan Aktualitas: the careless way on every screen, then the thoughtful one, up to the saved summary.
// Run from any `up` state in which 7.4 is open: saving leaves exactly one row, also when it was done before.
// Figures, places, days and tables are read from the screen; below stands only which words belong together.

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";
const ANSWERING_TABLE = /^(Anak yang belum bisa berenang|Jarak ke tukang cukur|Hari hujan|Padi dimakan burung)$/;
const EVERY_DAY = /tawon|air sungai|sirkus|Harga/;
/** What a request of the last screen is about, and the title that a table about it has. */
const ABOUT = [
  [/teleponnya bisu/, "Kampung tanpa sinyal"], [/bisa makan/, "Rumah makan"], [/monyet/, "Kebun dimasuki monyet"], [/air terjun/, "Letak air terjun"],
  [/menjahit/, "Penjahit"], [/Angkot/, "Angkot mogok"], [/ular/, "Tempat ular muncul"],
  [/kunang/, "Tempat kunang-kunang"], [/sate/, "Penjual sate"], [/Ayunan/, "Ayunan rusak"], [/gua/, "Panjang gua"],
  [/lebah/, "Peternak lebah"], [/meronda/, "Pos ronda"], [/mengajar musik/, "Guru musik"], [/madu/, "Penjual madu"],
];

export default async function relevansiAktualitas({ page, expect, step, shot, db, fillCard }) {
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
  const framed = () => page.locator(".l74-here");

  /* ---------- Screen 1 ---------- */
  const rack = group("Lima tabel di rak");
  const titles = async () => {
    await expect(rack.getByRole("button")).toHaveCount(5);
    return rack.getByRole("button").allTextContents();
  };
  const open = async (title) => {
    await rack.getByRole("button", { name: title, exact: true }).click();
    const rows = group(`Tabel: ${title}`).getByRole("button");
    await expect(rows).toHaveCount(4);
    return (await rows.evaluateAll((all) => all.map((one) => one.getAttribute("aria-label")))).map((label) => {
      const [, place, value] = label.match(/^Ke (.+): ([\d.]+) /);
      return { label, place, value: Number(value.replaceAll(".", "")) };
    });
  };
  const largest = (rows) => rows.toSorted((a, b) => b.value - a.value)[0];
  /** The place that the answering table points to: the most, or for rain the least. */
  const waiting = (title, rows) => (title === "Hari hujan" ? rows.toSorted((a, b) => a.value - b.value)[0] : largest(rows));
  const answering = async () => {
    const title = (await titles()).find((one) => ANSWERING_TABLE.test(one));
    return { title, rows: await open(title) };
  };

  /* ---------- Screen 2 ---------- */
  const OLD = "Tabel 5 tahun lalu", NEW = "Tabel tahun ini", TODAY = "Catat hari ini";
  const things = async () => {
    await expect(page.locator(".l74-things li")).toHaveCount(3);
    return page.locator(".l74-things [role=group]").evaluateAll((all) => all.map((one) => one.getAttribute("aria-label")));
  };
  const take = (thing, source) => group(thing).getByRole("button", { name: source, exact: true }).click();

  /* ---------- Screen 3 ---------- */
  const strip = () => page.locator(".l74-strip p").textContent();
  const today = async () => (await page.locator(".l74-week").getAttribute("aria-label")).replace("Hari ini ", "");
  const wait = page.getByRole("button", { name: /^Tunggu sampai / });
  const waitFor = async (day) => {
    while ((await today()) !== day && (await wait.count())) {
      const next = (await wait.textContent()).replace("Tunggu sampai ", "");
      await wait.click();
      await expect(page.locator(".l74-week")).toHaveAttribute("aria-label", `Hari ini ${next}`);
    }
  };
  const nagari = (missing) => page.locator(".l74-reports button").evaluateAll((all, wanted) =>
    all.filter((one) => one.textContent.includes("belum ada") === wanted).map((one) => one.firstElementChild.textContent), missing);
  const name = (one) => group("Laporan tujuh nagari").getByRole("button", { name: new RegExp(`^${one} `) }).click();
  const deadline = async () => (await strip()).match(/paling lambat (\S+)\./)[1];

  /* ---------- Screen 4 ---------- */
  const askers = group("Empat penanya").getByRole("button");
  const answerAll = async (choose) => {
    await expect(askers).toHaveCount(4);
    for (let at = 0; at < 4; at++) {
      await askers.nth(at).click();
      await expect(askers.nth(at)).toHaveAttribute("aria-pressed", "true");
      const ask = await page.locator(".l74-ask").textContent();
      const labels = await page.locator(".l74-rack .l74-sheet").evaluateAll((all) => all.map((one) => one.getAttribute("aria-label")));
      await page.locator(".l74-rack").getByRole("button", { name: choose(ask, labels), exact: true }).click();
      await expect(askers.nth(at)).toHaveAttribute("aria-label", /jawabanmu: /);
    }
  };
  /** Content, area and year, or nothing at all. */
  const thoughtful = (ask, labels) => {
    const question = ask.match(/“(.+)”/)[1];
    const title = ABOUT.find(([about]) => about.test(question))[1];
    const [, area] = question.match(/ di (\p{Lu}[\p{L} ]+?)(?: yang| pada| tahun|\?)/u);
    return labels.find((label) => label.startsWith(`${title}, ${area}, `) && (!question.includes("2026") || label.endsWith("2026"))) ?? "Belum ada";
  };

  const saves = () =>
    db("select count(*)::int as n from step_completions sc join course_steps cs on cs.id = sc.step_id where cs.name = 'Relevansi dan Aktualitas'");
  const before = await saves();

  step("the coach: the most children, then a wrong table with the right place, then the right table with a wrong place");
  await page.goto("/belajar/kelas-7/langkah-4");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("dialog", { name: /Jawab satu permintaan/ })).toBeVisible();
  await page.waitForTimeout(1500); await shot("instruction", { fullPage: false });
  await start(/Jawab satu permintaan/);
  await view("errand");
  const first = await titles();
  expect(first[0]).toBe("Jumlah anak"); // the case of the card
  const children = await open("Jumlah anak");
  await expect(dock("Berangkat")).toBeDisabled(); // a table alone is no answer
  await button(largest(children).label).click();
  await expect(dock("Berangkat")).toBeEnabled();
  await button(largest(children).label).click();
  await expect(dock("Berangkat")).toBeDisabled(); // everything can be taken back
  await button(largest(children).label).click();
  await view("errand-chosen");
  await dock("Berangkat").click();
  await says("Di Sangir pelatihnya malah diajari gaya kupu-kupu."); await says("cuma 50 anak");
  await expect(framed()).toHaveCount(1);
  await page.mouse.move(5, 5); // the pointer rests on the button after the click
  await expect(dock("Bantu yang lain")).toHaveCSS("background-color", AMBER);
  await view("errand-most-children");
  await again("Bantu yang lain");
  expect(await titles()).not.toEqual(first);
  let found = await answering();
  const goal = waiting(found.title, found.rows).place;
  const wrong = (await titles()).find((one) => !ANSWERING_TABLE.test(one));
  await button((await open(wrong)).find(({ place }) => place === goal).label).click();
  await dock("Berangkat").click();
  await says("cuma kebetulan"); await view("errand-luck");
  await again("Bantu yang lain");
  found = await answering();
  const right = waiting(found.title, found.rows);
  await button(found.rows.find((row) => row !== right).label).click();
  await dock("Berangkat").click();
  await says("Angka itu ada di tabelmu."); await expect(framed()).toHaveCount(1);
  await view("errand-wrong-place");

  step("the coach: the table that answers, and the place it points to");
  await again("Bantu yang lain");
  found = await answering();
  await button(waiting(found.title, found.rows).label).click();
  await dock("Berangkat").click();
  await says("Relevansi"); await expect(framed()).toHaveCount(0);
  await expect(dock("Lanjut")).not.toHaveCSS("background-color", AMBER);
  await view("errand-right"); await dock("Lanjut").click();

  step("how old: the day goes to the bridge, then everything from old tables");
  await start(/Layani tiga permintaan/); await view("ages");
  await expect(dock("Kirim ketiganya")).toBeDisabled();
  let three = await things();
  const [daily, yearly, lasting] = three; // the card begins in this order
  await take(yearly, TODAY);
  await take(lasting, TODAY); // takes the day over
  await expect(page.locator(".l74-strip")).toContainText(`${yearly} tidak jadi dicatat hari ini.`);
  await expect(group(yearly).locator("[aria-pressed=true]")).toHaveCount(0);
  await take(daily, NEW);
  await expect(dock("Kirim ketiganya")).toBeDisabled();
  await take(yearly, NEW);
  await view("ages-chosen");
  await dock("Kirim ketiganya").click();
  await says("Satu permintaan berakhir kacau."); await says("Harimu habis untuk sesuatu yang sudah ada di tabel.");
  await expect(page.locator(".l74-outcome--wrong").first()).toContainText("tepat di atas kepala petugasnya");
  await expect(page.locator(".l74-outcome--wrong")).toHaveCount(2);
  await view("ages-bridge");
  await again("Coba permintaan lain");
  expect(await things()).not.toEqual(three);
  for (const thing of await things()) await take(thing, OLD);
  await dock("Kirim ketiganya").click();
  await says("Hari ini tidak ada yang kamu catat."); await view("ages-all-old");

  step("how old: today, this year, and an old table for what never changes");
  await again("Coba permintaan lain");
  three = await things();
  for (const thing of three) await take(thing, EVERY_DAY.test(thing) ? TODAY : thing.startsWith("Jumlah") ? NEW : OLD);
  await dock("Kirim ketiganya").click();
  await says("seberapa cepat hal itu berubah"); await expect(page.locator(".l74-outcome--right")).toHaveCount(3);
  await view("ages-right"); await dock("Lanjut").click();

  step("reports: waiting for everything, then in time without a note, then too early");
  await start(/Kirim jumlahnya/); await view("reports");
  expect(await nagari(false)).toHaveLength(3); // the case of the card
  await waitFor("Rabu");
  expect(await nagari(true)).toHaveLength(1);
  await view("reports-wednesday");
  await waitFor("Minggu"); // never comes: all reports are in before
  expect(await today()).toBe("Sabtu");
  await view("reports-complete");
  await dock("Kirim hari ini").click();
  await says("Es buah datang hari Sabtu. Pawai sudah selesai hari Jumat."); await expect(framed()).toHaveCount(1);
  await view("reports-late");
  await again("Coba acara lain");
  await waitFor(await deadline());
  const [counted] = await nagari(false);
  await name(counted); // named although it is in the figure
  await expect(page.locator(".l74-letter")).toContainText(`Belum termasuk ${counted}.`);
  await view("reports-wrong-note");
  await dock("Kirim hari ini").click();
  await says("tidak ada di catatanmu"); await says(`${counted} datang dua kali`);
  await view("reports-forgotten");
  await again("Coba acara lain");
  for (const one of await nagari(true)) await name(one);
  await dock("Kirim hari ini").click();
  await says("harus menebak"); await view("reports-early");

  step("reports: as late as possible, with the missing ones in the note");
  await again("Coba acara lain");
  await waitFor(await deadline());
  const missing = await nagari(true);
  for (const one of missing) await name(one);
  await name(missing[0]);
  await expect(page.locator(".l74-letter")).not.toContainText(missing[0]); // taken back
  await name(missing[0]);
  await view("reports-ready");
  await dock("Kirim hari ini").click();
  await says("Aktualitas"); await says(missing[0]); await expect(framed()).toHaveCount(0);
  await view("reports-right"); await dock("Lanjut").click();

  step("four requests: nothing for anybody, then the first table for everybody");
  await start(/Jawab empat permintaan/); await view("shelf");
  await expect(dock("Kirim keempatnya")).toBeDisabled();
  const who = await askers.allTextContents();
  await answerAll(() => "Belum ada");
  await expect(page.locator(".ila-result")).toHaveCount(0); // nothing is judged before it is sent
  await view("shelf-none");
  await dock("Kirim keempatnya").click();
  await says("Semua pulang dengan tangan kosong, padahal rakmu penuh.");
  await expect(page.locator(".l74-outcomes").getByText("Yang pas")).toHaveCount(await page.locator(".l74-outcome--wrong").count());
  await view("shelf-none-sent");
  await again("Jawab yang lain");
  await expect(askers.first()).not.toHaveText(who[0]);
  await answerAll((_, labels) => labels[0]);
  await dock("Kirim keempatnya").click();
  await says("penanya berangkat dengan tabel yang bukan untuknya."); await view("shelf-first-table");

  step("four requests: content, area and year looked at");
  await again("Jawab yang lain");
  await answerAll(thoughtful);
  const pressed = page.locator(".l74-rack [aria-pressed=true]");
  const chosen = (await pressed.getAttribute("aria-label")) ?? "Belum ada";
  await pressed.click();
  await expect(dock("Kirim keempatnya")).toBeDisabled(); // taken back
  await page.locator(".l74-rack").getByRole("button", { name: chosen, exact: true }).click();
  await view("shelf-chosen");
  await dock("Kirim keempatnya").click();
  await says("Tidak ada yang berangkat ke tempat yang keliru.");
  await expect(page.locator(".l74-outcome--right")).toHaveCount(4);
  await view("shelf-right");

  step("the summary saves the Langkah once");
  const saved = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/belajar/kelas-7/langkah-4"));
  await dock("Lihat ringkasan").click();
  expect((await saved).ok()).toBe(true);
  await expect(page.getByRole("heading", { name: "Relevansi dan Aktualitas", exact: true })).toBeVisible();
  await fillCard();
  await expect(page.locator(".ila-summary")).toContainText("jeda antara akhir periode data dan hari terbitnya");
  await expect(page.getByText("Hasil belajar belum tersimpan.")).toHaveCount(0);
  await view("summary");
  const after = await saves();
  expect(before[0].n).toBeLessThanOrEqual(1); // 0 the first time
  expect(after[0].n).toBe(1);

  step("Ulangi starts again, with an empty desk");
  await button("Ulangi").click();
  await start(/Jawab satu permintaan/);
  await expect(rack.getByRole("button")).toHaveCount(5);
  await expect(page.locator(".l74-open")).toHaveCount(0);
  await expect(dock("Berangkat")).toBeDisabled();
}
