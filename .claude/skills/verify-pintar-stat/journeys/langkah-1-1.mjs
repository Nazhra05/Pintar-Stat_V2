// 1.1 Tabel Rapi: the careless way on every screen, then the thoughtful one, up to the saved summary.
// Run from `up --state kelas-1`, in which 1.1 is the current Langkah and not completed yet.

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";

export default async function tabelRapi({ page, expect, step, shot, db, fillCard }) {
  page.setDefaultTimeout(6000);
  const dock = (name) => page.locator(".ila-dock").getByRole("button", { name, exact: true });
  const says = (text) => expect(page.locator(".ila-dock")).toContainText(text);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const sheet = page.locator(".l11-sheet");
  const start = async (task) => {
    const dialog = page.getByRole("dialog", { name: task });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Mulai" }).click();
    await expect(dialog).toBeHidden();
  };
  // Waits until nothing moves any more, then checks that the page does not scroll sideways
  const view = async (name) => {
    await page.evaluate(() => { window.lastSeen = null; });
    await page.waitForFunction(() => {
      for (let el = document.querySelector("main .l11-stage"); el; el = el.parentElement) {
        if (getComputedStyle(el).opacity !== "1") return false;
      }
      const seen = JSON.stringify([...document.querySelectorAll(".l11-row, .ila-result, main > div")].map((el) => {
        const { x, y } = el.getBoundingClientRect();
        return [x, y, getComputedStyle(el).opacity];
      }));
      const still = seen === window.lastSeen;
      window.lastSeen = seen;
      return still;
    }, null, { polling: 120 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await shot(name, { fullPage: true });
  };
  // Every button on the stage is at least 44px, and none sticks out of the screen
  const fits = async () => {
    const small = await page.locator(".l11-stage button").evaluateAll((all) =>
      all
        .map((el) => ({ name: el.getAttribute("aria-label") ?? el.textContent, box: el.getBoundingClientRect() }))
        .filter(({ box }) => box.width < 43.5 || box.height < 43.5 || box.left < 0 || box.right > innerWidth)
        .map(({ name, box }) => `${name} ${Math.round(box.width)}x${Math.round(box.height)}`)
    );
    expect(small).toEqual([]);
  };
  const write = async (word, place) => {
    await button(word).click();
    await button(`Tulis ${word} di ${place}`).click();
  };
  const middle = async (locator) => {
    const box = await locator.boundingBox();
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  };
  const drag = async (word, target) => {
    await word.scrollIntoViewIfNeeded();
    const from = await middle(word);
    const to = await middle(target);
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(from.x + 8, from.y + 12, { steps: 4 });
    await page.mouse.move(to.x, to.y, { steps: 10 });
    await page.mouse.up();
  };
  const completions = async () =>
    (await db("select count(*)::int as n from step_completions sc join course_steps cs on cs.id = sc.step_id where cs.name = 'Tabel Rapi'"))[0].n;
  step(`completions of 1.1 before: ${await completions()}`); // 0 on the first run after `up`

  step("messages: both children in the one empty row, both messages pass over it");
  await page.goto("/belajar/kelas-1/langkah-1");
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1500); await shot("instruction", { fullPage: false });
  await start(/^Salin catatan terakhir/);
  await expect(dock("Kirim pesan campak")).toBeDisabled();
  await view("messages");
  await button("Reza").click();
  await expect(button("Tulis Reza di Anak, baris 4")).toBeVisible();
  await view("word-in-hand");
  await button("Tulis Reza di Anak, baris 4").click();
  await write("Hana", "Anak, baris 4");
  await write("Bu Nila", "Orang tua, baris 4");
  await write("campak", "Vaksin, baris 4");
  await write("polio", "Vaksin, baris 4");
  await fits();
  await view("messages-one-row");
  await dock("Kirim pesan campak").click();
  await expect(page.locator(".l11-note")).toContainText("Pesan campak terkirim ke Bu Rani dan Bu Wati.");
  await view("message-campak");
  await dock("Kirim pesan polio").click();
  await says("3 dari 5 anak mendapat vaksinnya.");
  await says("Bu Nila tidak mendapat pesan untuk Reza dan Hana, jadi mereka tidak datang.");
  await page.mouse.move(5, 5);
  await expect(dock("Salin catatan lain")).toHaveCSS("background-color", AMBER);
  await view("messages-wrong");

  step("messages: another note, a word taken back, a word dragged, a row for each child");
  await dock("Salin catatan lain").click();
  await expect(page.getByRole("dialog")).toBeHidden(); // same task: not told twice
  await write("Farel", "Anak, baris 4");
  await button("Farel, Anak, baris 4, ambil kembali").click();
  await expect(dock("Kirim pesan campak")).toBeDisabled();
  await button("Tambah baris").click();
  await drag(button("Kirana"), page.locator('[data-target="0:child"]'));
  await expect(button("Kirana, Anak, baris 4, ambil kembali")).toBeVisible();
  // From one cell to another, and back
  await drag(button("Kirana, Anak, baris 4, ambil kembali"), page.locator('[data-target="1:child"]'));
  await expect(button("Kirana, Anak, baris 5, ambil kembali")).toBeVisible();
  await expect(button("Kirana, Anak, baris 4, ambil kembali")).toHaveCount(0);
  await write("Farel", "Anak, baris 4");
  await write("campak", "Vaksin, baris 4");
  await write("polio", "Vaksin, baris 5");
  await write("Pak Yusuf", "Orang tua, baris 4");
  await write("Pak Yusuf", "Orang tua, baris 5");
  await view("messages-two-rows");
  await dock("Kirim pesan campak").click();
  await dock("Kirim pesan polio").click();
  await says("Semua 5 anak mendapat vaksinnya.");
  await view("messages-right");
  await dock("Lanjut").click();

  step("meals: trust the total, then count every child");
  await start(/^Berapa porsi/);
  const total = page.locator(".l11-total .l11-cell--number");
  await expect(total).toHaveText("20");
  await expect(dock("Pesan")).toBeDisabled();
  await fits();
  await view("meals");
  await page.locator("#l11-order").fill("20");
  await dock("Pesan").click();
  await says("20 anak tidak kebagian makanan.");
  await says("Sel “9 anak” dan “11 anak” berisi kata");
  await expect(page.locator(".l11-row--here")).toHaveCount(2);
  await view("meals-wrong");
  await dock("Terima tabel lain").click();
  await expect(total).toHaveText("19");
  await button("anak, Dahlia").click();
  await expect(total).toHaveText("25");
  await button("anak, Dahlia, dicoret").click();
  await expect(total).toHaveText("19");
  await button("anak, Dahlia").click();
  await button("anak, Teratai").click();
  await expect(total).toHaveText("35");
  await page.locator("#l11-order").fill("35");
  await view("meals-crossed");
  await dock("Pesan").click();
  await says("35 porsi, semua anak kebagian.");
  await expect(sheet.getByRole("columnheader", { name: "Jumlah anak" })).toBeVisible();
  await view("meals-right");
  await dock("Lanjut").click();

  step("ages: sort at once, then fill in the empty cells first");
  await start(/^Kirim kartu ke setiap anak/);
  const names = () => sheet.getByRole("row").evaluateAll((rows) => rows.slice(1).map((row) => row.children[1].textContent));
  await expect(dock("Kirim kartu")).toBeDisabled();
  await fits();
  await view("ages");
  await button("Urutkan dari termuda").click();
  await expect.poll(names).toEqual(["Putri", "Ilham", "Gilang", "Zahra", "Salsa"]);
  await dock("Kirim kartu").click();
  await says("3 dari 5 kartu tidak punya alamat.");
  await expect(sheet.getByText("tanpa alamat")).toHaveCount(3);
  await view("ages-wrong");
  await dock("Terima tabel lain").click();
  await expect.poll(names).toEqual(["Alif", "Tika", "Rafa", "Sinta", "Yoga"]);
  await button("Urutkan dari termuda").click();
  await button("Kembalikan urutan").click();
  await expect.poll(names).toEqual(["Alif", "Tika", "Rafa", "Sinta", "Yoga"]);
  await write("Kenanga", "baris Tika");
  await write("Anggrek", "baris Sinta");
  await drag(button("Anggrek"), page.locator('[data-target="Yoga"]'));
  await expect(button("Anggrek, baris Yoga, ambil kembali")).toBeVisible();
  await view("ages-filled");
  await button("Urutkan dari termuda").click();
  await dock("Kirim kartu").click();
  await says("Semua 5 kartu sampai di posyandunya.");
  await view("ages-right");
  await dock("Lanjut").click();

  step("kader: sent as it is, then tidy but with a name split, then right");
  await start(/^Tiga orang mau memakai/);
  await fits();
  await view("kader");
  await dock("Kirim ke ketiganya").click();
  const uses = page.locator(".l11-uses");
  await expect(uses).toContainText("4 kartu nama untuk 5 kader");
  await expect(uses).toContainText("15 porsi untuk 30 anak");
  await expect(uses).toContainText("Paket untuk Yanti tidak punya alamat.");
  await expect(page.getByRole("table", { name: "Tabel yang rapi" })).toBeVisible();
  await view("kader-wrong");

  await dock("Terima tabel lain").click();
  const repairSecond = async () => {
    await button("Salin baris 1").click();
    for (const word of ["Wati, baris 1", "6, baris 1", "Lila, baris 2", "4, baris 2", "anak, baris 5"]) await button(word).click();
    await write("Dahlia", "Posyandu, baris 4");
  };
  await repairSecond();
  await button("Salin baris 3").click(); // Siti Aminah in two rows
  await button("Aminah, baris 3").click();
  await button("Siti, baris 4").click();
  await fits();
  await view("kader-name-split");
  await dock("Kirim ke ketiganya").click();
  await expect(uses).toContainText("Ada kartu untuk “Siti” dan untuk “Aminah”, dua orang yang tidak ada.");
  await expect(uses).toContainText("41 porsi untuk 32 anak");
  await view("kader-name-split-wrong");

  await dock("Terima tabel lain").click();
  await button("Salin baris 1").click();
  await button("Buang baris 2").click(); // a copy can be thrown away again
  await button("Salin baris 2").click();
  for (const word of ["Reni, baris 2", "7, baris 2", "Ani, baris 3", "5, baris 3", "anak, baris 1"]) await button(word).click();
  await write("Seroja", "Posyandu, baris 5");
  await fits();
  await view("kader-tidy");
  await dock("Kirim ke ketiganya").click();
  await says("Ketiganya beres.");
  await says("Tabel rapi");
  await expect(page.locator(".l11-use--fine")).toHaveCount(3);
  await view("kader-right");

  step("the summary saves the Langkah");
  await dock("Lihat ringkasan").click();
  await expect(page.getByRole("heading", { name: "Tabel Rapi" })).toBeVisible();
  await expect.poll(completions).toBe(1);
  await expect(page.getByText("Hasil belajar belum tersimpan.")).toHaveCount(0);
  await view("summary");
  await fillCard();

  step("Ulangi starts again with another note");
  await button("Ulangi").click();
  await start(/^Salin catatan terakhir/);
  await expect(button("Laras")).toBeVisible();
  await expect(dock("Kirim pesan campak")).toBeDisabled();
}
