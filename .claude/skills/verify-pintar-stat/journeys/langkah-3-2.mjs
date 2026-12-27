// 3.2 Sumbu Grafik: the careless way on every screen, then the thoughtful one, up to the saved summary.
// Run from any `up` state in which 3.2 is open: saving leaves exactly one row, also when it was done before.
// Every case is read from the charts on the screen, never from a list in here.

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";
const toNumber = (text) => Number(text.replaceAll(".", "").replace(",", "."));

export default async function sumbuGrafik({ page, expect, step, shot, db, fillCard }) {
  page.setDefaultTimeout(6000);
  const dock = (name) => page.locator(".ila-dock").getByRole("button", { name, exact: true });
  const says = (text) => expect(page.locator(".ila-result").last()).toContainText(text);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const slider = (name) => page.getByRole("slider", { name, exact: true });
  /** Closes the instruction and waits until the old screen has left. */
  const start = async (task, stage) => {
    const dialog = page.getByRole("dialog", { name: task });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Mulai" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("region", { name: stage, exact: true })).toBeVisible();
    await expect(page.locator(".l32-stage")).toHaveCount(1);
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
    await shot(name, { fullPage: true });
  };
  /** A chart as it is drawn now: { start, top, values }. */
  const chart = async (at = 0) => {
    const label = await page.locator("main .l32-chart svg").nth(at).getAttribute("aria-label");
    const [, from, to, read] = /Sumbunya (\S+) sampai (\S+)\. (.+)\.$/.exec(label);
    return { start: toNumber(from), top: toNumber(to), values: read.split(", ").map((one) => toNumber(one.split(" ").pop())) };
  };
  const again = async () => {
    const before = await chart();
    await dock("Coba dengan angka baru").click();
    await expect(page.getByRole("dialog")).toBeHidden(); // same task: not told twice
    expect((await chart()).values).not.toEqual(before.values);
  };
  /** Presses a stepper until it cannot go further. */
  const allTheWay = async (name) => {
    while (await button(name).isEnabled()) await button(name).click();
  };

  const rows = () =>
    db("select count(*)::int as n from step_completions sc join course_steps cs on cs.id = sc.step_id where cs.name = 'Sumbu Grafik'");
  const before = await rows();

  step("price poster: as the app has set it, then almost from 0, then from 0");
  await page.goto("/belajar/kelas-3/langkah-2");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("dialog", { name: "Siapkan papan harga cabai di halte." })).toBeVisible();
  await page.waitForTimeout(1500); await shot("instruction", { fullPage: false });
  await start("Siapkan papan harga cabai di halte.", "Papan harga cabai");
  await view("poster");
  const first = await chart();
  expect(first.start).toBeGreaterThan(0);
  await dock("Pasang di halte").click();
  await says("pembeli naik ojek ke Pauh Duo."); await says("hanya hemat");
  await page.mouse.move(5, 5); // the pointer rests on the button after the click
  await expect(dock("Coba dengan angka baru")).toHaveCSS("background-color", AMBER);
  const most = await page.locator(".l32-ojek").count();
  expect(most).toBeGreaterThan(5);
  await view("poster-ojeks");
  await again();
  await slider("Grafik mulai dari").fill("1");
  await view("poster-almost");
  await dock("Pasang di halte").click();
  await says("naik ojek ke Pauh Duo.");
  const fewer = await page.locator(".l32-ojek").count();
  expect(fewer).toBeGreaterThan(0);
  expect(fewer).toBeLessThan(most);
  await view("poster-fewer");
  await again();
  await slider("Grafik mulai dari").focus();
  for (let i = 0; i < 8; i++) await page.keyboard.press("ArrowLeft"); // by keyboard this time
  expect((await chart()).start).toBe(0);
  await dock("Pasang di halte").click();
  await says("Semua belanja di Sangir"); await says("Sumbu");
  await expect(page.locator(".l32-ojek")).toHaveCount(0);
  await expect(dock("Lanjut")).not.toHaveCSS("background-color", AMBER);
  await view("poster-right"); await dock("Lanjut").click();

  step("minibuses: by the height of the bars, then half and half, then by the axis");
  await start("Jemput suporter piala bupati.", "Jemput suporter");
  await view("cars");
  await expect(dock("Berangkatkan mobilnya")).toBeDisabled();
  let fans = await chart();
  const cars = ({ values }) => (values[0] + values[1]) / 10;
  const [sangir, pauhDuo] = fans.values.map((value) => value - fans.start);
  await slider("Mobil untuk Sangir").fill(String(Math.round((cars(fans) * sangir) / (sangir + pauhDuo))));
  await view("cars-divided");
  await dock("Berangkatkan mobilnya").click();
  await says("tertinggal di pinggir jalan."); await says("berangkat kosong");
  await expect(page.locator(".l32-convoy.l32-here")).toHaveCount(1);
  await view("cars-left-behind");
  await again();
  fans = await chart();
  await slider("Mobil untuk Sangir").fill(String(Math.floor(cars(fans) / 2)));
  await dock("Berangkatkan mobilnya").click();
  await says("tertinggal di pinggir jalan."); await view("cars-half");
  await again();
  fans = await chart();
  await slider("Mobil untuk Sangir").fill(String(fans.values[0] / 10 - 1));
  await button("Tambah satu mobil untuk Sangir").click();
  await dock("Berangkatkan mobilnya").click();
  await says("Semua suporter berangkat"); await view("cars-right"); await dock("Lanjut").click();

  step("the fever: from 0 again, then with the line clearly rising");
  await start("Naufal dirawat di Puskesmas. Siapkan grafik suhunya.", "Suhu Naufal");
  await view("fever");
  expect((await chart()).start).toBe(0);
  await dock("Tempel di dinding").click();
  await says("Demam Naufal baru ditolong pagi harinya."); await says("mulai pulih");
  await view("fever-morning");
  await again();
  await slider("Grafik mulai dari").fill("4");
  await view("fever-rising");
  await dock("Tempel di dinding").click();
  await says("Naufal ditolong malam itu juga."); await says("asal angkanya tertulis");
  await view("fever-right"); await dock("Lanjut").click();

  step("three charts: sent on as they came");
  await start("Siapkan tiga grafik untuk rapat.", "Tiga grafik untuk rapat");
  await view("meeting-1"); await dock("Grafik berikutnya").click();
  await view("meeting-2"); await dock("Grafik berikutnya").click();
  await view("meeting-3");
  await expect(page.locator(".ila-result")).toHaveCount(0); // nothing is judged before it is sent
  await dock("Kirim ketiganya").click();
  await says("grafik menipu mata peserta rapat.");
  const wrong = await page.locator(".l32-outcome--wrong").count();
  expect(wrong).toBeGreaterThan(0);
  expect(wrong).toBeLessThan(3); // one of them was fine as it came
  await expect(page.locator(".l32-compare")).toHaveCount(wrong);
  await view("meeting-wrong");

  step("three new charts: 0 for the bars, a low top for the line, the same axis for the pair");
  await dock("Terima tiga grafik baru").click();
  await start("Siapkan tiga grafik rapat yang baru.", "Tiga grafik untuk rapat");
  await button("Jalan rusak").click();
  await allTheWay("Turunkan awal grafik jalan rusak");
  await button("Lemari vaksin").click();
  await allTheWay("Turunkan ujung grafik lemari vaksin");
  await view("meeting-line");
  await button("Lampu jalan").click();
  for (const place of ["Sangir", "Pauh Duo"]) {
    await allTheWay(`Turunkan awal grafik lampu ${place}`);
    await allTheWay(`Naikkan ujung grafik lampu ${place}`);
  }
  const [one, other] = [await chart(0), await chart(1)];
  expect([one.start, one.top]).toEqual([other.start, other.top]);
  await view("meeting-pair");
  while (await dock("Grafik berikutnya").count()) await dock("Grafik berikutnya").click();
  await dock("Kirim ketiganya").click();
  await says("Rapatnya mengambil keputusan yang pas.");
  await expect(page.locator(".l32-outcome--right")).toHaveCount(3);
  await view("meeting-right");

  step("the summary saves the Langkah once");
  const saved = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/belajar/kelas-3/langkah-2"));
  await dock("Lihat ringkasan").click();
  expect((await saved).ok()).toBe(true);
  await expect(page.getByRole("heading", { name: "Sumbu Grafik", exact: true })).toBeVisible();
  await fillCard();
  await expect(page.locator(".ila-summary")).toContainText("Dua grafik berdampingan");
  await expect(page.getByText("Hasil belajar belum tersimpan.")).toHaveCount(0);
  await view("summary");
  const after = await rows();
  expect(before[0].n).toBeLessThanOrEqual(1); // 0 the first time
  expect(after[0].n).toBe(1);

  step("Ulangi starts again, with other prices and the axis as the app sets it");
  await button("Ulangi").click();
  await start("Siapkan papan harga cabai di halte.", "Papan harga cabai");
  const fresh = await chart();
  expect(fresh.values).not.toEqual(first.values);
  expect(fresh.start).toBeGreaterThan(0);
}
