// 0.4 Statistik Dasar, Sektoral, Khusus: the careless way on every screen, then the thoughtful one,
// up to the summary and the saved step. Run from `up --state step-4` (0.4 is current, so the save adds the
// row) or `course-done` (the row is there and stays single).

// Who makes a figure of the profile; everything else belongs to the agent's own office
const FROM_BPS = /^(Dari 100 |Indeks )/;
const FROM_OTHERS = /universitas|politeknik|hitung cepat/;

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";

export default async function statistikDasarSektoralKhusus({ page, expect, step, shot, db, fillCard }) {
  page.setDefaultTimeout(6000);
  const dock = (name) => page.locator(".ila-dock").getByRole("button", { name, exact: true });
  const says = (text) => expect(page.locator(".ila-result").last()).toContainText(text);
  const button = (name) => page.getByRole("button", { name });
  const start = async (task) => {
    const dialog = page.getByRole("dialog", { name: task });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Mulai" }).click();
    await expect(dialog).toBeHidden();
  };
  // Nothing moves any more: a shot shows the state and not the way to it
  const settled = async () => {
    await page.evaluate(() => { window.stillFrames = 0; });
    await page.waitForFunction(() => {
      for (let el = document.querySelector("main .ila-card, .ila-summary"); el; el = el.parentElement) {
        if (getComputedStyle(el).opacity !== "1") return false;
      }
      const now = [...document.querySelectorAll(".ila-main > *, .ila-result-slide, .ila-summary, .l04-officer")]
        .map((el) => { const box = el.getBoundingClientRect(); return [box.x, box.y, box.width, getComputedStyle(el).opacity]; })
        .join();
      window.stillFrames = now === window.lastFrame ? window.stillFrames + 1 : 0;
      window.lastFrame = now;
      const running = document.getAnimations().some((a) => a.playState === "running" && a.effect?.getComputedTiming().endTime !== Infinity);
      return window.stillFrames > 5 && !running;
    });
  };
  const view = async (name) => {
    await settled();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await shot(name, { fullPage: true });
  };
  // Rows of the learner for this Langkah: 0 before the first save, never more than 1
  const saved = async () => {
    const [{ n }] = await db(
      "select count(*)::int as n from step_completions c join users u on u.id = c.user_id join course_steps s on s.id = c.step_id where u.email = 'rahmi@pintar-stat.local' and s.name = 'Statistik Dasar, Sektoral, Khusus'"
    );
    return n;
  };

  const officer = (name) => button(new RegExp(`^Petugas ${name},`));
  const place = (name) => button(new RegExp(`^${name},`));
  const send = async (name, to) => { await officer(name).click(); await place(to).click(); };
  const field = (name) => page.getByLabel(name);
  const RATE = /^Dari 100 warga usia kerja/;
  const REGISTERED = /^Berapa pencari kerja/;

  step("officers: one goes round the houses and a counter stays closed");
  const before = await saved();
  await page.goto("/belajar/kelas-0/langkah-4");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("dialog")).toBeVisible(); await page.waitForTimeout(1500); await shot("instruction", { fullPage: false });
  await start(/^Bupati butuh dua angka/); await view("officers");
  await expect(dock("Mulai minggu ini")).toBeDisabled();
  await officer("Rina").click(); await expect(officer("Rina")).toHaveAttribute("aria-pressed", "true"); await view("officer-in-hand");
  await place("Loket Sangir").click();
  await expect(officer("Rina")).toHaveAccessibleName("Petugas Rina, loket sangir");
  // Taken back to the office, by a tap
  await officer("Rina").click(); await button("Kantor, taruh petugas kembali").click({ position: { x: 6, y: 6 } });
  await expect(officer("Rina")).toHaveAccessibleName("Petugas Rina, masih di kantor");
  await send("Rina", "Loket Sangir"); await send("Yusuf", "Loket Sungai Pagu"); await send("Mira", "Keliling rumah");
  await expect(page.locator(".l04-came")).toHaveCount(0); // no figures before the week
  await view("officers-placed");
  await dock("Mulai minggu ini").click();
  await says("Bupati memegang dua angka, 64 dan 70."); await says("7 pencari kerja pulang tanpa tercatat.");
  await expect(field(REGISTERED)).toHaveValue("23");
  await page.mouse.move(5, 5);
  await expect(dock("Coba minggu lain")).toHaveCSS("background-color", AMBER); await view("officers-wrong");

  step("officers: another week, dragged to the three counters, then a guessed paper");
  await dock("Coba minggu lain").click();
  await expect(page.getByRole("dialog")).toBeHidden(); // same task: not told twice
  const drag = async (name, to) => {
    await officer(name).scrollIntoViewIfNeeded(); await settled();
    const from = await officer(name).boundingBox();
    const box = to ? await place(to).boundingBox() : null;
    await page.mouse.move(from.x + 20, from.y + 20); await page.mouse.down();
    await page.mouse.move(from.x + 28, from.y + 8, { steps: 5 });
    await page.mouse.move(box ? box.x + box.width / 2 : 3, box ? box.y + box.height / 2 : from.y - 60, { steps: 10 });
  };
  await drag("Rina", null); await page.mouse.up(); // dropped beside every place
  await expect(officer("Rina")).toHaveAccessibleName("Petugas Rina, masih di kantor");
  await drag("Rina", "Loket Pauh Duo"); await expect(page.locator(".l04-target--over")).toHaveCount(1);
  await shot("dragging", { fullPage: false }); await page.mouse.up();
  await expect(officer("Rina")).toHaveAccessibleName("Petugas Rina, loket pauh duo");
  await drag("Yusuf", "Loket Sangir"); await page.mouse.up();
  await expect(officer("Yusuf")).toHaveAccessibleName("Petugas Yusuf, loket sangir");
  // The last one with the keyboard
  await officer("Mira").focus(); await page.keyboard.press("Enter");
  await place("Loket Sungai Pagu").focus(); await page.keyboard.press("Enter");
  await expect(officer("Mira")).toHaveAccessibleName("Petugas Mira, loket sungai pagu");
  await dock("Mulai minggu ini").click();
  await expect(page.locator(".l04-came")).toHaveText([/^12 mendaftar/, /^8 mendaftar/, /^6 mendaftar/]);
  await expect(page.locator(".ila-result")).toHaveCount(0); await view("week-played");
  await expect(dock("Kirim ke bupati")).toBeDisabled();
  await field(RATE).fill("50"); await field(REGISTERED).fill("26"); await dock("Kirim ke bupati").click();
  await says("Bupati bertanya dari mana angka 50 itu."); await view("paper-wrong");
  await dock("Perbaiki").click();
  await button("Buku BPS").click();
  await expect(page.locator("#l04-book-page")).toContainText("Dari 100 warga usia kerja, 68 bekerja"); await view("book-open");
  await field(RATE).fill("68"); await dock("Kirim ke bupati").click();
  await says("Bupati berangkat rapat dengan dua angka."); await says("Statistik sektoral"); await says("Statistik dasar");
  await view("paper-right"); await dock("Lanjut").click();

  step("rooms: the two sources swapped, then each for the room it was made for");
  const chairs = async (room, count) => {
    await page.getByRole("slider", { name: `Kursi di ruang ${room}` }).fill(String(count - 1));
    await button(`Tambah kursi ruang ${room}`).click();
    await expect(page.getByRole("group", { name: `Ruang ${room}` }).locator("output")).toHaveText(`${count} kursi`);
  };
  await start(/^Siapkan kursi untuk dua acara/); await view("rooms");
  await expect(dock("Buka pintu")).toBeDisabled();
  await chairs("A", 10); await chairs("B", 20); await view("rooms-filled");
  await dock("Buka pintu").click();
  await says("10 pemuda berdiri, 12 kursi kosong."); await view("rooms-wrong");
  await dock("Siapkan acara lain").click();
  await expect(page.locator(".l04-source").first()).toContainText("24 orang");
  await chairs("A", 24); await chairs("B", 9); await dock("Buka pintu").click();
  await says("Semua dapat kursi."); await says("Statistik khusus"); await view("rooms-right");
  await dock("Lanjut").click();

  step("profile: everything at the own office, then every figure at its maker");
  const rows = page.locator(".l04-profile li");
  const texts = () => page.locator(".l04-profile li > p:first-child").allInnerTexts();
  const makerOf = (text) =>
    FROM_BPS.test(text) ? "BPS" : FROM_OTHERS.test(text) ? "Kampus atau organisasi" : "Kantormu";
  const answer = async (choose) => {
    for (const [i, text] of (await texts()).entries()) {
      await rows.nth(i).getByRole("button", { name: choose(text), exact: true }).click();
    }
  };
  await start(/^Bupati butuh enam angka/); await view("profile");
  await expect(rows).toHaveCount(6); await expect(dock("Kirim semua")).toBeDisabled();
  const first = await texts();
  expect(first).toContain("Jumlah pengaduan warga yang masuk ke kantormu");
  expect(first.filter((text) => makerOf(text) === "Kantormu")).toHaveLength(2);
  await answer(() => "Kantormu");
  await expect(page.locator(".l04-outcome")).toHaveCount(0); // nothing is told before everything is sent
  await view("profile-careless"); await dock("Kirim semua").click();
  await says("4 dari 6 baris belum beres."); await expect(page.locator(".l04-figure--wrong")).toHaveCount(4);
  await view("profile-wrong");
  await dock("Kerjakan angka lain").click(); await start(/^Bupati butuh lima angka lain/);
  const second = await texts();
  expect(second.filter((text) => first.includes(text))).toEqual([]);
  await answer(makerOf); await view("profile-again"); await dock("Kirim semua").click();
  await says("Profilnya lengkap."); await expect(page.locator(".l04-figure--wrong")).toHaveCount(0); await view("profile-right");

  step("summary, saved exactly once");
  expect(await saved()).toBe(before); // nothing is saved on the way
  await dock("Lihat ringkasan").click();
  await expect(button("Ulangi")).toBeVisible();
  await view("summary");
  await expect.poll(saved).toBe(1);
  await expect(page.locator(".ila-summary-error")).toHaveCount(0);
  await fillCard();
  await expect(page.locator(".ila-summary")).toContainText("Rekap yang kamu susun di OPD adalah statistik sektoral.");
  if (before === 0) {
    // The last Langkah of the Kelas: its first finish leads to the Gelar
    await expect(page.getByRole("link", { name: "Lanjut", exact: true })).toHaveAttribute("href", "/belajar/kelas-0/gelar");
  }

  step("Ulangi starts again with another week");
  await button("Ulangi").click();
  await start(/^Bupati butuh dua angka/);
  await expect(officer("Rina")).toHaveAccessibleName("Petugas Rina, masih di kantor");
  await expect(field(RATE)).toHaveValue("");

  if (before === 0) {
    step("leaving without Lanjut shows the Gelar too, once: by the button at the top, and by going back");
    const waiting = (await page.context().cookies()).find(({ name }) => name === "gelar-baru");
    expect(waiting?.value).toBe("0");
    const celebrated = async () => {
      await expect(page).toHaveURL("/belajar/kelas-0/gelar");
      await expect(page.getByRole("heading", { name: "Pengolah Data" })).toBeAttached();
      await expect.poll(async () => (await page.context().cookies()).some(({ name }) => name === "gelar-baru")).toBe(false);
    };
    await page.getByRole("link", { name: "Keluar ke daftar belajar" }).click(); await celebrated();
    await page.goto("/belajar"); await page.waitForTimeout(1500); await expect(page).toHaveURL("/belajar");
    await page.getByRole("link", { name: "Beranda" }).first().click(); await expect(page).toHaveURL("/beranda");
    await page.context().addCookies([waiting]);
    await page.goBack(); await celebrated();
  }
}
