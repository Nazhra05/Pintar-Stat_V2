// 8.2 Reviu Data: the careless way on every screen, then the thoughtful one, up to the saved summary.
// Run from any `up` state in which 8.2 is open: saving leaves exactly one row, also when it was done before.
// The sheet is compared with the town on the screen; for photos and files below stands only what belongs together.

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";
/** A photo, and the line of the instruction that it contradicts. The other photos contradict nothing. */
const AGAINST = [
  [/ruang tamu/, /telepon rumah/], [/Gapura/, /daftar tahun 2009/], [/faks/, /lewat faks/],
  [/Dapur/, /punya warung/], [/Papan harga/, /empat kotak/], [/Studio Cahaya/, /Studio Cahaya/],
  [/meja peminjaman/, /kartu pinjam kertas/], [/Pintu perpustakaan/, /hari Minggu/], [/Mesin tik/, /mesin tik/],
];
const FIGURE = /^(Lapangan voli|Taman bermain|Halte bus)$/;
const RULE = /^(Tempat cetak foto|Tempat menonton film|Sekolah yang punya komputer)$/;
const FITS = "Masih cocok", FIGURE_NOT = "Angkanya tidak cocok", RULE_NOT = "Aturannya tidak cocok";

export default async function reviuData({ page, expect, step, shot, db, fillCard }) {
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
  const framed = () => page.locator(".l82-here");
  const drag = async (from, to) => {
    await from.scrollIntoViewIfNeeded();
    const [a, b] = [await from.boundingBox(), await to.boundingBox()];
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 12 });
    await page.mouse.up();
  };

  /* ---------- Screen 1 ---------- */
  const rows = page.locator(".l82-sheet li");
  const names = () => page.locator(".l82-sheet li strong").evaluateAll((all) => all.map((one) => one.textContent.replace(/^\d\. /, "")));
  const mark = (name) => button(`Tidak cocok: ${name}`).click();
  /** Goes to every place and says for each row whether the sheet still tells what is there. */
  const compare = async () => {
    await expect(page.locator(".l82-map button")).toHaveCount(6);
    const found = [];
    for (const [at, name] of (await names()).entries()) {
      await button(`Datangi titik ${at + 1}`).click();
      await expect(button(`Datangi titik ${at + 1}`)).toHaveAttribute("aria-pressed", "true");
      const [title, keeper, hours] = await page.locator(".l82-visit figcaption > *").allTextContents();
      const [listedKeeper, listedHours] = await rows.nth(at).locator("p span").allTextContents();
      found.push({
        name,
        fits: title === name
          && keeper.includes(`Saya ${listedKeeper.replace("Penjaga ", "")},`)
          && hours.includes(listedHours.replace("Nyala ", "")),
      });
    }
    return found;
  };

  /* ---------- Screen 2 ---------- */
  const tray = group("Lima foto").getByRole("button");
  const lines = page.getByRole("button", { name: /^Baris: / });
  const labels = (all) => all.evaluateAll((some) => some.map((one) => one.getAttribute("aria-label")));
  const pairs = async () => {
    await expect(tray).toHaveCount(5);
    const [photos, texts] = [await labels(tray), await labels(lines)];
    const against = photos.map((photo) => {
      const rule = AGAINST.find(([about]) => about.test(photo))?.[1];
      return { photo, line: rule ? texts.find((text) => rule.test(text)) : undefined };
    });
    return { texts, proof: against.filter(({ line }) => line), idle: against.filter(({ line }) => !line).map(({ photo }) => photo) };
  };
  const stick = async (photo, line) => {
    await button(photo).click();
    await expect(button(photo)).toHaveAttribute("aria-pressed", "true");
    await button(line).click();
    await expect(button(line)).toHaveAttribute("aria-pressed", "true");
  };

  /* ---------- Screen 3 ---------- */
  const files = page.locator(".l82-files [role=group]");
  const judge = async (choose) => {
    await expect(files).toHaveCount(4);
    for (const name of await labels(files)) {
      const text = await page.locator(".l82-files > li").filter({ has: group(name) }).textContent();
      const answer = group(name).getByRole("button", { name: choose(name, text), exact: true });
      await answer.click();
      await expect(answer).toHaveAttribute("aria-pressed", "true");
    }
  };

  const saves = () =>
    db("select count(*)::int as n from step_completions sc join course_steps cs on cs.id = sc.step_id where cs.name = 'Reviu Data'");
  const before = await saves();

  step("the sheet: signed at once, then everything marked, then one that only got new paint");
  await page.goto("/belajar/kelas-8/langkah-2");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("dialog", { name: /Selesaikan lembar/ })).toBeVisible();
  await page.waitForTimeout(1500); await shot("instruction", { fullPage: false });
  await start(/Selesaikan lembar/);
  await view("sheet");
  const first = await names();
  expect(first[1]).toBe("Warung Bu Ros"); // the case of the card
  await dock("Paraf").click(); // possible from the start
  await says("PR anak-anak basah kuyup."); await says("sekarang cuci motor");
  await expect(framed()).toHaveCount(1);
  await expect(button("Tidak cocok: Warung Bu Ros")).toBeDisabled();
  await page.mouse.move(5, 5); // the pointer rests on the button after the click
  await expect(dock("Coba daftar lain")).toHaveCSS("background-color", AMBER);
  await view("sheet-signed-blindly");
  await again("Coba daftar lain");
  await expect(rows.first()).not.toContainText(first[0]);
  for (const name of await names()) await mark(name);
  await view("sheet-all-marked");
  await dock("Paraf").click();
  await says("Dua minggu tidak ada wifi di mana pun."); await view("sheet-roof");
  await again("Coba daftar lain");
  await expect(rows.first()).toContainText("Kedai Jamu");
  let found = await compare();
  for (const { name, fits } of found) if (!fits) await mark(name);
  await mark("Kantor Pos"); // only painted
  await dock("Paraf").click();
  await says("Teknisi membongkar wifi yang baik-baik saja."); await says("cuma catnya yang baru"); await view("sheet-technician");

  step("the sheet: every place compared with its row");
  await again("Coba daftar lain");
  await expect(rows.first()).toContainText("Toko Kue");
  await button("Datangi titik 3").click();
  await view("sheet-visit");
  await button("Datangi titik 3").click();
  await expect(page.locator(".l82-visit")).toHaveCount(0);
  found = await compare();
  const fitting = found.find(({ fits }) => fits).name;
  await mark(fitting); await mark(fitting); // taken back
  await expect(button(`Tidak cocok: ${fitting}`)).toHaveAttribute("aria-pressed", "false");
  for (const { name, fits } of found) if (!fits) await mark(name);
  await view("sheet-compared");
  await dock("Paraf").click();
  await says("Reviu"); await expect(framed()).toHaveCount(0);
  await expect(dock("Lanjut")).not.toHaveCSS("background-color", AMBER);
  await view("sheet-right"); await dock("Lanjut").click();

  step("the instruction: nothing stuck, then one photo too many");
  await start(/Baca petunjuknya/); await view("guide");
  await dock("Kirim catatan").click();
  await says("Kantor membeli gong untuk memanggil warga."); await expect(framed()).toHaveCount(1);
  await view("guide-gong");
  await again("Baca petunjuk lain");
  let { proof, idle, texts } = await pairs();
  expect(proof).toHaveLength(3);
  for (const { photo, line } of proof) await stick(photo, line);
  await stick(idle[0], texts[1]);
  await view("guide-one-too-many");
  await dock("Kirim catatan").click();
  await says("Rapat dua jam habis untuk satu foto."); await says(idle[0].replace("Foto: ", "")); await view("guide-meeting");

  step("the instruction: three photos on the lines they contradict, one dragged and one taken off");
  await again("Baca petunjuk lain");
  ({ proof, idle, texts } = await pairs());
  await drag(button(proof[0].photo), button(proof[0].line));
  await expect(button(proof[0].line)).toHaveAttribute("aria-pressed", "true");
  const off = button(proof[0].photo.replace("Foto:", "Lepaskan foto:"));
  await expect(off).toBeVisible();
  await off.click();
  await expect(off).toHaveCount(0);
  await stick(proof[0].photo, texts.find((text) => text !== proof[0].line)); // moves on below
  for (const { photo, line } of proof) await stick(photo, line);
  await expect(page.locator(".l82-pinned")).toHaveCount(3);
  await view("guide-ready");
  await dock("Kirim catatan").click();
  await says("masing-masing dengan buktinya"); await expect(framed()).toHaveCount(0);
  await view("guide-right"); await dock("Lanjut").click();

  step("four files: everything as it was, then the old and the sunken ones as suspects");
  await start(/Reviu empat berkas/); await view("files");
  await expect(dock("Kirim keempatnya")).toBeDisabled();
  await judge(() => FITS);
  await expect(page.locator(".ila-result")).toHaveCount(0); // nothing is judged before it is sent
  await dock("Kirim keempatnya").click();
  await says("Keempat berkas kembali ke lemari apa adanya.");
  await expect(page.locator(".l82-outcome--wrong")).toHaveCount(2);
  await expect(page.locator(".l82-outcomes").getByText("Yang pas")).toHaveCount(2);
  await view("files-all-fit");
  await again("Buka berkas lain");
  await judge((_, text) => (text.includes("tahun lalu") ? FIGURE_NOT : /dari 19/.test(text) ? RULE_NOT : FITS));
  await dock("Kirim keempatnya").click();
  await says("Empat berkas berakhir kacau."); await view("files-old-suspects");

  step("four files: judged by what somebody saw today");
  await again("Buka berkas lain");
  await judge((name) => (FIGURE.test(name) ? FIGURE_NOT : RULE.test(name) ? RULE_NOT : FITS));
  const last = files.last().locator("[aria-pressed=true]");
  const chosen = await last.textContent();
  await last.click();
  await expect(dock("Kirim keempatnya")).toBeDisabled(); // taken back
  await files.last().getByRole("button", { name: chosen, exact: true }).click();
  await view("files-chosen");
  await dock("Kirim keempatnya").click();
  await says("Yang tua belum tentu usang"); await expect(page.locator(".l82-outcome--right")).toHaveCount(4);
  await view("files-right");

  step("the summary saves the Langkah once");
  const saved = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/belajar/kelas-8/langkah-2"));
  await dock("Lihat ringkasan").click();
  expect((await saved).ok()).toBe(true);
  await expect(page.getByRole("heading", { name: "Reviu Data", exact: true })).toBeVisible();
  await fillCard();
  await expect(page.locator(".ila-summary")).toContainText("Paling sedikit setahun sekali");
  await expect(page.getByText("Hasil belajar belum tersimpan.")).toHaveCount(0);
  await view("summary");
  const after = await saves();
  expect(before[0].n).toBeLessThanOrEqual(1); // 0 the first time
  expect(after[0].n).toBe(1);

  step("Ulangi starts again, with an unsigned sheet");
  await button("Ulangi").click();
  await start(/Selesaikan lembar/);
  await expect(rows).toHaveCount(6);
  await expect(page.locator(".l82-sheet [aria-pressed=true]")).toHaveCount(0);
  await expect(dock("Paraf")).toBeEnabled();
}
