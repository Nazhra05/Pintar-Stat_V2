// 0.4 Statistik Dasar, Sektoral, Khusus in three moments (D-67): two weeks at the labour office and back to the own one.
// The careless way on every screen, then the thoughtful one, up to the summary and the saved step. Run from
// `up --state step-4` (0.4 is current, so the save adds the row) or `course-done` (the row is there and stays single).

// Who makes a figure of the profile; everything else belongs to the agent's own office
const FROM_BPS = /^(Dari 100 |Indeks )/;
const FROM_OTHERS = /universitas|politeknik|hitung cepat/;

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";

export default async function statistikDasarSektoralKhusus({ page, expect, step, shot, db, fillCard }) {
  page.setDefaultTimeout(6000);
  const dock = (name) => page.locator(".ila-dock").getByRole("button", { name, exact: true });
  const button = (name) => page.getByRole("button", { name });
  const moment = page.locator(".moment");
  const next = page.locator(".moment-next");
  const task = (text) => expect(page.getByRole("heading", { level: 1, name: text })).toBeVisible();
  const view = async (name) => {
    await page.waitForTimeout(700);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await shot(name, { fullPage: true });
  };
  // What is told: nothing beside it, and the way on only after the last word. A tap shows all of it.
  const told = async (text, label, name) => {
    await expect(moment).toContainText(text);
    await expect(page.locator(".ila-dock")).toHaveCount(0);
    await expect(page.locator(".l04-stage")).toHaveCount(0);
    await page.waitForTimeout(350);
    if (!(await next.count())) await page.locator(".moment-say").click({ force: true });
    await expect(next).toHaveText(label); await expect(next).toBeFocused();
    if (name) await view(name);
    await next.click();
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
  await told("Minggu ini kamu membantu Dinas Tenaga Kerja.", "Lanjut", "story-team");
  await told("Bupati butuh dua angka.", "Mulai", "story-regent");
  await task("Seret tiga petugas ke tempat tugasnya"); await view("officers");
  await expect(dock("Mulai minggu ini")).toHaveCount(0);
  const top = await place("Loket Sangir").boundingBox();
  await button("Buka buku BPS").click(); await expect(page.locator(".l04-book")).toContainText("Dari 100 warga usia kerja, 70 bekerja");
  expect((await place("Loket Sangir").boundingBox()).y).toBe(top.y); await view("book-open"); // nothing below the book moves
  await officer("Rina").click(); await expect(officer("Rina")).toHaveAttribute("aria-pressed", "true"); await view("officer-in-hand");
  await place("Loket Sangir").click();
  await expect(officer("Rina")).toHaveAccessibleName("Petugas Rina, loket sangir");
  // Taken back to the office, by a tap
  await officer("Rina").click(); await button("Kantor, taruh petugas kembali").click({ position: { x: 6, y: 6 } });
  await expect(officer("Rina")).toHaveAccessibleName("Petugas Rina, masih di kantor");
  // A tap on somebody who stands there already means that place
  await send("Rina", "Loket Sangir"); await officer("Yusuf").click(); await officer("Rina").click();
  await expect(officer("Yusuf")).toHaveAccessibleName("Petugas Yusuf, loket sangir");
  await send("Yusuf", "Loket Sungai Pagu"); await send("Mira", "Keliling rumah");
  await expect(page.locator(".l04-came")).toHaveCount(0); // no figures before the week
  await view("officers-placed");
  await dock("Mulai minggu ini").click(); await expect(page.locator(".l04-came")).toHaveCount(4);
  await page.waitForTimeout(1700); await shot("week-wrong", { fullPage: false });
  await expect(moment).toContainText("Bupati memegang dua angka.");
  await page.locator(".moment-say").click(); await expect(next).toHaveCSS("background-color", AMBER);
  await told("Petugasmu mendapat 64 dari 100 warga, buku BPS menulis 70.", "Lanjut", "officers-wrong-regent");
  await expect(moment).toContainText("7 pencari kerja tidak tercatat.");
  await told("Saya datang ke loket Pauh Duo, tetapi tidak ada petugas.", "Coba minggu lain", "officers-wrong-seeker");

  step("officers: another week, dragged to the three counters, the last one with the keyboard");
  await told("Minggu baru mulai", "Mulai");
  const drag = async (name, to) => {
    await officer(name).scrollIntoViewIfNeeded(); await page.waitForTimeout(700);
    const at = await officer(name).boundingBox();
    const box = to ? await place(to).boundingBox() : null;
    await page.mouse.move(at.x + 20, at.y + 20); await page.mouse.down();
    await page.mouse.move(at.x + 28, at.y + 8, { steps: 5 });
    await page.mouse.move(box ? box.x + box.width / 2 : 3, box ? box.y + box.height / 2 : at.y - 60, { steps: 10 });
  };
  await drag("Rina", null); await page.mouse.up(); // dropped beside every place
  await expect(officer("Rina")).toHaveAccessibleName("Petugas Rina, masih di kantor");
  await drag("Rina", "Loket Pauh Duo"); await expect(page.locator(".l04-target--over")).toHaveCount(1);
  await shot("dragging", { fullPage: false }); await page.mouse.up();
  await expect(officer("Rina")).toHaveAccessibleName("Petugas Rina, loket pauh duo");
  await drag("Yusuf", "Loket Sangir"); await page.mouse.up();
  await expect(officer("Yusuf")).toHaveAccessibleName("Petugas Yusuf, loket sangir");
  await officer("Mira").focus(); await page.keyboard.press("Enter");
  await place("Loket Sungai Pagu").focus(); await page.keyboard.press("Enter");
  await expect(officer("Mira")).toHaveAccessibleName("Petugas Mira, loket sungai pagu");
  await dock("Mulai minggu ini").click();
  await expect(page.locator(".l04-came")).toHaveText([/^12 mendaftar/, /^8 mendaftar/, /^6 mendaftar/]);
  await expect(moment).toContainText("Semua pencari kerja tercatat!");
  await told("tidak ada yang pulang tanpa mendaftar.", "Lanjut", "officers-right");

  step("the paper: a guess, a sum that lacks a counter, then both figures");
  await told("Hari Jumat, bupati menunggu kedua angka itu.", "Mulai", "story-friday");
  await task("Tulis kedua angka untuk bupati");
  await field(RATE).fill("50"); await expect(dock("Kirim ke bupati")).toHaveCount(0);
  await field(REGISTERED).fill("20"); await view("paper"); await dock("Kirim ke bupati").click();
  await told("Dari mana angka 50 ini?", "Perbaiki", "paper-wrong-rate");
  await expect(field(REGISTERED)).toHaveValue("20");
  await field(RATE).fill("68"); await dock("Kirim ke bupati").click();
  await told("Ketiga loket mencatat 12, 8, dan 6 orang.", "Perbaiki", "paper-wrong-sum");
  await field(REGISTERED).fill("26"); await dock("Kirim ke bupati").click();
  await told("Yang seperti ini disebut statistik sektoral.", "Lanjut", "sektoral");
  await told("Yang seperti ini disebut statistik dasar.", "Lanjut", "dasar");

  step("chairs: the source of the other room first, then the one that was made for it");
  const chairs = async (count) => {
    await page.getByRole("slider", { name: "Jumlah kursi" }).fill(String(count - 1));
    await button("Tambah kursi").click();
    await expect(page.locator(".l04-chairs output")).toHaveText(`${count} kursi`);
  };
  await told("Di mejamu ada catatan loket dan lembar dari kampus.", "Lanjut", "story-sources");
  await told("Acara pertama untuk 50 pemuda Pauh Duo.", "Mulai", "story-youth");
  await task("Siapkan kursi untuk pemuda Pauh Duo yang mencari kerja");
  await expect(dock("Buka pintu")).toHaveCount(0); await view("room");
  await chairs(10); await dock("Buka pintu").click(); await page.waitForTimeout(400); await shot("room-standing", { fullPage: false });
  await expect(moment).toContainText("10 pemuda tidak mendapat kursi.");
  await told("Nama saya ada di catatan loketmu, tetapi kursinya habis.", "Siapkan acara lain", "youth-wrong");
  await told("Ada acara lain untuk 60 pemuda Pauh Duo.", "Mulai");
  await chairs(24); await dock("Buka pintu").click(); await expect(moment).toContainText("24 pemuda datang, semua duduk!");
  await told("Catatan loketmu cocok untuk acara ini", "Lanjut", "youth-right");
  await told("Acara kedua untuk 40 lulusan kampus.", "Mulai", "story-graduates");
  await task("Siapkan kursi untuk lulusan kampus yang belum bekerja");
  await chairs(20); await view("room-filled"); await dock("Buka pintu").click(); await expect(moment).toContainText("12 kursi kosong.");
  await told("Yang datang hanya 8 lulusan.", "Siapkan acara lain", "graduates-wrong");
  await told("Ada acara lain untuk 30 lulusan kampus.", "Mulai");
  await chairs(9); await dock("Buka pintu").click();
  await told("Yang seperti ini disebut statistik khusus.", "Lanjut", "khusus");

  step("profile: everything at the own office first, then every figure at its maker");
  await told("Kamu kembali ke kantormu sendiri, Dinas Komunikasi dan Informatika.", "Lanjut", "story-back");
  await told("Beberapa angkanya masih kosong", "Mulai", "story-profile");
  const figure = page.locator(".l04-figure p");
  const makerOf = (text) => (FROM_BPS.test(text) ? "BPS" : FROM_OTHERS.test(text) ? "Kampus atau organisasi" : "Kantormu");
  const seen = [];
  const ask = async (choose, name) => {
    await task("Pilih siapa yang membuat angka ini"); await page.waitForTimeout(400);
    const text = await figure.innerText();
    expect(makerOf(text)).not.toBe(seen.length ? makerOf(seen.at(-1)) : null); expect(seen).not.toContain(text); seen.push(text);
    await expect(dock("Kirim surat")).toHaveCount(0);
    await page.getByRole("radio", { name: choose(text), exact: true }).click(); if (name) await view(`${name}-work`);
    await dock("Kirim surat").click();
    const right = choose(text) === makerOf(text);
    await expect(page.locator(right ? ".moments--right" : ".moments--wrong")).toBeVisible();
    await page.locator(".moment-say").click(); if (name) await view(name);
    return right;
  };
  for (let i = 0; i < 4; i++) { await ask(() => "Kantormu", `profile-careless-${i}`); await next.click(); }
  await ask((text) => (makerOf(text) === "BPS" ? "Kampus atau organisasi" : "BPS"), "profile-letter"); await next.click();
  for (let i = 0; (await ask(makerOf, `profile-right-${i}`)) && (await next.textContent()) === "Lanjut"; i++) {
    expect(i, "figures until every maker was found").toBeLessThan(6);
    await next.click(); await page.waitForTimeout(450);
    if (await moment.count()) break; // after the last figure: the profile is complete
  }
  await expect(moment).toContainText("Profil kabupatennya lengkap!");

  step("summary, saved exactly once");
  expect(await saved()).toBe(before); // nothing is saved on the way
  await told("siapa yang membuat angkanya, dan untuk keperluan siapa.", "Lihat ringkasan", "profile-done");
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

  step("Ulangi starts again with the first week");
  await button("Ulangi").click();
  await told("Minggu ini kamu membantu", "Lanjut"); await told("Bupati butuh dua angka.", "Mulai");
  await expect(officer("Rina")).toHaveAccessibleName("Petugas Rina, masih di kantor");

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
