// 7.1 Akurasi: the careless way on every screen, then the thoughtful one, up to the saved summary.
// Run from any `up` state in which 7.1 is open: saving leaves exactly one row, also when it was done before.
// Every case is read from the screen, never from a list in here.

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";

export default async function akurasi({ page, expect, step, shot, db, fillCard }) {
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

  /* ---------- Screen 1 ---------- */
  const rows = () => page.locator(".l71-table tbody").evaluateAll((all) => all.map((row) => ({
    place: row.querySelector("th").textContent,
    last: Number(row.querySelector("td").textContent),
    now: Number(row.querySelector("input").value),
  })));
  const isOdd = ({ last, now }) => Math.abs(now - last) > 10;
  const order = (place, pairs) => page.getByRole("textbox", { name: `Tahun ini di ${place}`, exact: true }).fill(String(pairs));
  const call = async (place) => {
    await button(`Telepon penyuluh di ${place}`).click();
    const row = page.locator(".l71-table tbody", { has: page.getByRole("rowheader", { name: place, exact: true }) });
    const said = await row.locator(".l71-said").textContent();
    return Number(said.match(/“(?:Bukan \d+, tapi|Benar, cuma|Benar,?) (\d+)/)[1]);
  };
  const framedFields = () => page.locator(".l71-fields > .l71-here");

  /* ---------- Screen 2 ---------- */
  const pens = async () => (await group("Lima kandang").getByRole("button").evaluateAll((all) => all.map((one) => one.getAttribute("aria-label"))))
    .map((label) => {
      const [, name, days, note] = label.match(/^(Kandang \S+)\. (.*?\d)\. ?(.*)$/);
      const milk = days.match(/\d+/g).map(Number);
      return { label, name, milk, note, steps: milk.slice(1).map((liters, i) => liters - milk[i]) };
    });
  const isNeat = ({ milk, steps }) => new Set(steps).size === 1 || milk.every((liters, i) => liters === milk[i % 2]);

  /* ---------- Screen 3 ---------- */
  const figures = () => page.locator(".l71-figures > div").evaluateAll((all) => all.map((one) => {
    const [last, now] = [...one.querySelectorAll("strong")].map((figure) => Number(figure.textContent.replace(/[.%]/g, "")));
    return { name: one.getAttribute("aria-label"), last, now, note: one.querySelector(".l71-figure-note")?.textContent ?? "" };
  }));
  const choose = async (choice) => {
    for (const figure of await figures()) await group(figure.name).getByRole("button", { name: choice(figure), exact: true }).click();
  };
  /** A note only helps when it tells of something that happened. */
  const thoughtful = ({ last, now, note }) => {
    if (note && !note.includes("tidak ada")) return "Kirim";
    return last === now || Math.abs(now - last) / last > 0.25 ? "Tanya dulu" : "Kirim";
  };

  const saves = () =>
    db("select count(*)::int as n from step_completions sc join course_steps cs on cs.id = sc.step_id where cs.name = 'Akurasi'");
  const before = await saves();

  step("boots: a zero taken away, then sent as it is, then last year's figures");
  await page.goto("/belajar/kelas-7/langkah-1");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("dialog", { name: /Pesan sepatu bot/ })).toBeVisible();
  await page.waitForTimeout(1500); await shot("instruction", { fullPage: false });
  await start(/Pesan sepatu bot/);
  await view("boots");
  const first = await rows();
  expect(first.map(({ now }) => now)).toEqual([62, 330, 48, 55]); // the case of the card
  await order(first[1].place, "");
  await expect(dock("Kirim pesanan")).toBeDisabled();
  await order(first[1].place, 33);
  await dock("Kirim pesanan").click();
  await says(`97 petani di ${first[1].place} turun ke sawah tanpa sepatu bot.`);
  await expect(framedFields()).toHaveCount(1);
  await page.mouse.move(5, 5); // the pointer rests on the button after the click
  await expect(dock("Buat pesanan lain")).toHaveCSS("background-color", AMBER);
  await view("boots-guessed");
  await again("Buat pesanan lain");
  expect(await rows()).not.toEqual(first);
  await dock("Kirim pesanan").click();
  await says("tidak ada kakinya"); await expect(framedFields()).toHaveCount(1);
  await view("boots-as-it-is");
  await again("Buat pesanan lain");
  for (const { place, last } of await rows()) await order(place, last);
  await dock("Kirim pesanan").click();
  await says("Di empat kecamatan jumlah sepatunya tidak pas."); await expect(framedFields()).toHaveCount(4);
  await view("boots-last-year");
  await again("Buat pesanan lain");

  step("boots: two calls, and what the source says is typed");
  const odd = (await rows()).filter(isOdd);
  expect(odd).toHaveLength(2);
  for (const { place, now } of odd) {
    const told = await call(place);
    // Nothing is filled in for the learner
    await expect(page.getByRole("textbox", { name: `Tahun ini di ${place}`, exact: true })).toHaveValue(String(now));
    await order(place, told);
  }
  await expect(page.locator(".l71-call:enabled")).toHaveCount(0);
  await expect(page.locator(".l71-said")).toHaveCount(2);
  await view("boots-called");
  await dock("Kirim pesanan").click();
  await says("cuma satu yang keliru"); await says("Akurasi");
  await expect(framedFields()).toHaveCount(0);
  await expect(dock("Lanjut")).not.toHaveCSS("background-color", AMBER);
  await view("boots-right"); await dock("Lanjut").click();

  step("goats: the sudden drop, then the pen without any milk, then the one that is too neat");
  await start(/Kunjungi satu kandang/); await view("goats");
  await expect(dock("Berangkat")).toBeDisabled();
  let all = await pens();
  const week = all.map(({ label }) => label);
  const drop = all.find(({ steps }) => Math.min(...steps) < -5);
  await button(drop.label).click(); await button(drop.label).click();
  await expect(dock("Berangkat")).toBeDisabled(); // everything can be taken back
  await button(drop.label).click();
  await view("goats-chosen");
  await dock("Berangkat").click();
  await says(`Di ${drop.name}`); await says("sudah tertulis di catatannya"); await says("tidak datang");
  await view("goats-fever");
  await again("Coba di minggu lain");
  all = await pens();
  expect(all.map(({ label }) => label)).not.toEqual(week);
  await button(all.find(({ milk }) => milk.every((liters) => liters === 0)).label).click();
  await dock("Berangkat").click();
  await says("bunting"); await view("goats-no-milk");
  await again("Coba di minggu lain");
  const neat = (await pens()).filter((pen) => isNeat(pen) && (!pen.note || /^Semua (aman|baik)/.test(pen.note)));
  expect(neat).toHaveLength(1);
  await button(neat[0].label).click();
  await dock("Berangkat").click();
  await says("Kandangnya kosong."); await says("terlalu rapi");
  await expect(page.locator(".l71-here")).toHaveCount(0);
  await view("goats-right"); await dock("Lanjut").click();

  step("six figures: everything asked, then everything sent");
  await start(/Kirim, atau tanya dulu/); await view("figures");
  await expect(dock("Jalankan semuanya")).toBeDisabled();
  const afternoon = await figures();
  await choose(() => "Tanya dulu");
  await view("figures-all-asked");
  await expect(page.locator(".ila-result")).toHaveCount(0); // nothing is judged before it is sent
  await dock("Jalankan semuanya").click();
  await says("Tidak ada lagi yang mengangkat teleponmu.");
  await expect(page.locator(".l71-outcomes").getByText("Yang pas")).toHaveCount(await page.locator(".l71-outcome--wrong").count());
  await view("figures-nobody-answers");
  await again("Coba sore lain");
  expect(await figures()).not.toEqual(afternoon);
  await choose(() => "Kirim");
  await dock("Jalankan semuanya").click();
  await says("terkirim tanpa ditanya.");
  await view("figures-all-sent");
  await again("Coba sore lain");

  step("six figures: asked only where something is odd and unexplained");
  await choose(thoughtful);
  const [{ name }] = await figures();
  const picked = group(name).locator('[aria-pressed="true"]');
  const label = await picked.textContent();
  await picked.click();
  await expect(dock("Jalankan semuanya")).toBeDisabled();
  await group(name).getByRole("button", { name: label, exact: true }).click();
  await view("figures-chosen");
  await dock("Jalankan semuanya").click();
  await says("Enam angka selesai"); await says("Kewajaran Data");
  await expect(page.locator(".l71-outcome--right")).toHaveCount(6);
  await view("figures-right");

  step("the summary saves the Langkah once");
  const saved = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/belajar/kelas-7/langkah-1"));
  await dock("Lihat ringkasan").click();
  expect((await saved).ok()).toBe(true);
  await expect(page.getByRole("heading", { name: "Akurasi", exact: true })).toBeVisible();
  await fillCard();
  await expect(page.locator(".ila-summary")).toContainText("belum tentu keliru");
  await expect(page.getByText("Hasil belajar belum tersimpan.")).toHaveCount(0);
  await view("summary");
  const after = await saves();
  expect(before[0].n).toBeLessThanOrEqual(1); // 0 the first time
  expect(after[0].n).toBe(1);

  step("Ulangi starts again, with other figures and nobody called");
  await button("Ulangi").click();
  await start(/Pesan sepatu bot/);
  expect(await rows()).not.toEqual(first);
  await expect(page.locator(".l71-said")).toHaveCount(0);
}
