// 7.2 Kerahasiaan: the careless way on every screen, then the thoughtful one, up to the saved summary.
// Run from any `up` state in which 7.2 is open: saving leaves exactly one row, also when it was done before.
// Every case is read from the screen, never from a list in here.

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";
const FEWEST = 5;

export default async function kerahasiaan({ page, expect, step, shot, db, fillCard }) {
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
  const framed = () => page.locator(".l72-pair > .l72-here");
  const drag = async (from, to) => {
    await from.scrollIntoViewIfNeeded();
    const [a, b] = [await from.boundingBox(), await to.boundingBox()];
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 12 });
    await page.mouse.up();
  };

  /* ---------- Screen 1 ---------- */
  const columns = () => group("Papan pengumuman").locator("thead th").allTextContents();
  const list = () => group("Papan pengumuman").locator("tbody tr").allTextContents();
  const remove = async (names) => { for (const name of names) await button(`Hapus kolom ${name}`).click(); };
  const needed = async () => {
    const plan = await page.locator(".l72-strip p").textContent();
    return [["kecamatan", "Kecamatan"], ["ukuran", "Ukuran"], ["hari apa", "Hari"], ["warna kotak", "Kotak"]]
      .find(([word]) => plan.includes(word))[1];
  };
  const others = async () => { const need = await needed(); return (await columns()).filter((name) => name !== need); };

  /* ---------- Screen 2 ---------- */
  const lines = () => page.locator(".l72-table--counts tbody tr").evaluateAll((all) => all.map((row) => ({
    name: row.querySelector(".l72-tile").textContent,
    count: Number(row.querySelector("td").textContent),
  })));
  const total = async () => Number(await page.locator(".l72-table--counts tfoot td").textContent());
  const cover = ({ name, count }) => button(`Tutup angka ${name}: ${count}`).click();
  const merge = async (a, b) => {
    await button(`Pegang baris ${a.name}`).click();
    await button(`Gabungkan dengan ${b.name}`).click();
  };

  /* ---------- Screen 3 ---------- */
  const visitors = () => page.locator(".l72-visitors li").evaluateAll((all) => all.map((one) => ({
    group: one.querySelector("[role=group]").getAttribute("aria-label"),
    text: one.querySelector("p").textContent,
  })));
  const hand = async (choose) => {
    for (const one of await visitors()) await group(one.group).getByRole("button", { name: choose(one.text), exact: true }).click();
  };
  const fitting = (text) => {
    if (/memasukkan datanya|menelepon mereka satu|mengantar giginya|memperbaiki nama|memasang giginya/.test(text)) return "Daftar lengkap";
    return /Berapa/.test(text) ? "Tabel gabungan" : "Tidak diberi";
  };

  const saves = () =>
    db("select count(*)::int as n from step_completions sc join course_steps cs on cs.id = sc.step_id where cs.name = 'Kerahasiaan'");
  const before = await saves();

  step("board: only the name and the NIK go, and somebody gets porridge");
  await page.goto("/belajar/kelas-7/langkah-2");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("dialog", { name: /Siapkan daftar ini/ })).toBeVisible();
  await page.waitForTimeout(1500); await shot("instruction", { fullPage: false });
  await start(/Siapkan daftar ini/);
  await view("board");
  const firstList = await list();
  await remove(["Nama", "NIK"]);
  await view("board-two-removed");
  await dock("Tempel di papan").click();
  await says("disuguhi"); await says("Di daftar itu cuma ada satu");
  await expect(framed()).toHaveCount(1);
  await page.mouse.move(5, 5); // the pointer rests on the button after the click
  await expect(dock("Coba daftar lain")).toHaveCSS("background-color", AMBER);
  await view("board-recognised");
  await again("Coba daftar lain");
  expect(await list()).not.toEqual(firstList);

  step("board: everything goes, then the needed column goes and the others stay");
  await remove(await columns());
  await view("board-empty");
  await dock("Tempel di papan").click();
  await says("Di papan tidak tertulis"); await expect(framed()).toHaveCount(1);
  await view("board-reader-lost");
  await again("Coba daftar lain");
  await remove([await needed()]);
  await dock("Tempel di papan").click();
  await says("disuguhi"); await says("Di papan tidak tertulis"); await expect(framed()).toHaveCount(2);
  await view("board-both");
  await again("Coba daftar lain");

  step("board: only what the reader needs stays, with a column taken back and one dragged");
  const [dragged, ...rest] = await others();
  await remove([await needed()]);
  await button(`Kembalikan kolom ${await page.locator(".l72-bin .l72-tile").textContent()}`).click();
  await expect(page.locator(".l72-bin .l72-tile")).toHaveCount(0); // everything can be taken back
  await drag(button(`Hapus kolom ${dragged}`), group("Tempat sampah"));
  await expect(button(`Kembalikan kolom ${dragged}`)).toBeVisible();
  await remove(rest);
  await view("board-ready");
  await dock("Tempel di papan").click();
  await says("Kerahasiaan"); await says("Tidak ada yang dikenali.");
  await expect(framed()).toHaveCount(0);
  await expect(dock("Lanjut")).not.toHaveCSS("background-color", AMBER);
  await view("board-right"); await dock("Lanjut").click();

  step("newspaper: the small figure is covered, and the reader works it out");
  await start(/Buat tabel ini aman/); await view("news");
  let table = await lines();
  const firstTable = table;
  const small = () => table.filter(({ count }) => count < FEWEST);
  const big = () => table.filter(({ count }) => count >= FEWEST);
  for (const one of small()) await cover(one);
  await view("news-covered");
  await dock("Kirim ke koran").click();
  const left = small().reduce((all, { count }) => all + count, 0);
  await says(`Pembaca koran menghitung ${[await total(), ...big().map(({ count }) => count)].join(" - ")}. Sisanya ${left}.`);
  await expect(framed()).toHaveCount(1);
  await view("news-worked-out");
  await again("Coba tabel lain");

  step("newspaper: sent as it is, then everything in one row");
  table = await lines();
  expect(table).not.toEqual(firstTable);
  await dock("Kirim ke koran").click();
  await says("cuma ada"); await says("sudah ketahuan");
  await view("news-untouched");
  await again("Coba tabel lain");
  while ((table = await lines()).length > 1) await merge(table[0], table[1]);
  await view("news-one-row");
  await dock("Kirim ke koran").click();
  await says("Dua mobil dokter gigi pergi ke tempat yang sama."); await expect(framed()).toHaveCount(1);
  await view("news-cars-together");
  await again("Coba tabel lain");

  step("newspaper: the small rows go to a bigger neighbour, one dragged, with a cover and a merge taken back");
  table = await lines();
  await cover(table[0]); await button(`Buka angka ${table[0].name}`).click();
  await button(`Pegang baris ${table[0].name}`).click(); await view("news-in-hand");
  await button(`Gabungkan dengan ${table[1].name}`).click();
  await page.getByRole("button", { name: /^Pisahkan / }).click();
  expect(await lines()).toEqual(table);
  const row = (name) => page.locator(".l72-table--counts tbody tr", { has: page.getByRole("button", { name: `Pegang baris ${name}`, exact: true }) });
  await drag(button(`Pegang baris ${small()[0].name}`), row(big()[0].name));
  await expect(page.locator(".l72-table--counts tbody tr")).toHaveCount(table.length - 1);
  while (table = await lines(), small().length > 0) await merge(small()[0], big()[0]);
  await view("news-merged");
  await dock("Kirim ke koran").click();
  await says("tidak ada yang ketahuan"); await says("tidak bisa dihitung lagi");
  await expect(framed()).toHaveCount(0);
  await view("news-right"); await dock("Lanjut").click();

  step("counter: the list for everybody, then for each what fits");
  await start(/Putuskan apa yang mereka terima/); await view("counter");
  await expect(dock("Kirim keempatnya")).toBeDisabled();
  const firstFour = await visitors();
  await hand(() => "Daftar lengkap");
  await view("counter-list-for-all");
  await expect(page.locator(".ila-result")).toHaveCount(0); // nothing is judged before it is sent
  await dock("Kirim keempatnya").click();
  await says("berakhir kacau.");
  const wrong = await page.locator(".l72-outcome--wrong").count();
  expect(wrong).toBeGreaterThan(0);
  await expect(page.locator(".l72-outcomes").getByText("Yang pas", { exact: true })).toHaveCount(wrong);
  await view("counter-wrong");
  await again("Layani orang lain");
  expect(await visitors()).not.toEqual(firstFour);
  await hand(() => "Tidak diberi");
  await dock("Kirim keempatnya").click();
  await says("berakhir kacau.");
  await view("counter-nothing");
  await again("Layani orang lain");
  await hand(fitting);
  await group((await visitors())[0].group).locator("[aria-pressed=true]").click();
  await expect(dock("Kirim keempatnya")).toBeDisabled(); // a choice can be taken back
  const [one] = await visitors();
  await group(one.group).getByRole("button", { name: fitting(one.text), exact: true }).click();
  await view("counter-decided");
  await dock("Kirim keempatnya").click();
  await says("Pihak yang berhak");
  await expect(page.locator(".l72-outcome--right")).toHaveCount(4);
  await view("counter-right");

  step("the summary saves the Langkah once");
  const saved = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/belajar/kelas-7/langkah-2"));
  await dock("Lihat ringkasan").click();
  expect((await saved).ok()).toBe(true);
  await expect(page.getByRole("heading", { name: "Kerahasiaan", exact: true })).toBeVisible();
  await fillCard();
  await expect(page.getByText("Hasil belajar belum tersimpan.")).toHaveCount(0);
  await view("summary");
  const after = await saves();
  expect(before[0].n).toBeLessThanOrEqual(1); // 0 the first time
  expect(after[0].n).toBe(1);

  step("Ulangi starts again, with another list and nothing removed");
  await button("Ulangi").click();
  await start(/Siapkan daftar ini/);
  await expect(page.locator(".l72-bin .l72-tile")).toHaveCount(0);
  await expect(group("Papan pengumuman").locator("thead th")).toHaveCount(5);
}
