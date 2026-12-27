// 3.1 Jenis Grafik: the careless chart on every screen, then the one that answers, up to the saved summary.
// Run from any `up` state in which 3.1 is open: saving leaves exactly one row, also when it was done before.
// Every table is read from the screen, never from a list in here.

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";
const MARKETS = ["Sangir", "Sungai Pagu", "Pauh Duo"];

export default async function jenisGrafik({ page, expect, step, shot, db, fillCard }) {
  page.setDefaultTimeout(6000);
  if (page.viewportSize().width < 500) await page.setViewportSize({ width: 360, height: 780 });
  const dock = (name) => page.locator(".ila-dock").getByRole("button", { name, exact: true });
  const says = (text) => expect(page.locator(".ila-result").last()).toContainText(text);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const start = async (task) => {
    const dialog = page.getByRole("dialog", { name: task });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Mulai" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.locator(".l31-wall")).toHaveCount(0); // the screen before has left
    await expect(page.locator(".l31-asks")).toBeVisible();
  };
  // Waits until everything that moves has come to rest
  const view = async (name) => {
    await page.evaluate(() => { window.lastPlaces = null; });
    await page.waitForFunction(() => {
      for (let el = document.querySelector("main .ila-card, .ila-summary"); el; el = el.parentElement) {
        if (getComputedStyle(el).opacity !== "1") return false;
      }
      const places = [...document.querySelectorAll(".ila-result, main section, main svg")]
        .map((one) => one.getBoundingClientRect()).map(({ x, y }) => `${Math.round(x)} ${Math.round(y)}`).join();
      const still = places === window.lastPlaces && document.getAnimations().every((one) => one.playState !== "running");
      window.lastPlaces = places;
      return still;
    }, null, { polling: 120 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await shot(name, { fullPage: true });
  };

  /** { Sangir: [40, 34, 28, 22], ... } */
  const readTable = () =>
    page.locator(".l31-sheet tbody tr").evaluateAll((rows) =>
      Object.fromEntries(
        rows.map((row) => [row.querySelector("th").textContent, [...row.querySelectorAll("td")].map((cell) => Number(cell.textContent))])
      )
    );
  const most = (table, value) => MARKETS.reduce((best, name) => (value(table[name]) > value(table[best]) ? name : best));
  const now = (figures) => figures.at(-1);
  const climb = (figures) => figures.at(-1) - figures[0];
  /** Taps names in the table one after the other, then a shape. */
  const make = async (names, shape) => {
    for (const name of names) await page.locator(".l31-sheet").getByRole("button", { name, exact: true }).click();
    await button(shape).click();
    await expect(button(shape)).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("img", { name: new RegExp(`^Grafik ${shape.toLowerCase()}:`) })).toBeVisible();
  };
  const blocked = () => page.locator(".l31-sheet .l31-in").count();
  const hang = () => dock("Gantung grafiknya").click();
  const again = async () => {
    const before = await readTable();
    await dock("Coba dengan tabel baru").click();
    await expect(page.getByRole("dialog")).toBeHidden(); // same task: not told twice
    await expect(page.locator(".l31-asks")).toBeVisible();
    const after = await readTable();
    expect(after).not.toEqual(before);
    expect(await blocked()).toBe(0);
    return after;
  };
  const rows = () =>
    db("select count(*)::int as n from step_completions sc join course_steps cs on cs.id = sc.step_id where cs.name = 'Jenis Grafik'");
  const before = await rows();

  step("the bin: everything as bars, one market only, a line from market to market, then this month as bars");
  await page.goto("/belajar/kelas-3/langkah-1");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("dialog", { name: /Bu Kepala/ })).toBeVisible();
  await page.waitForTimeout(1500); await shot("instruction", { fullPage: false });
  await start(/Buat grafik untuk Bu Kepala/);
  await view("bin");
  await expect(page.getByRole("button", { name: "Buka kalkulator" })).toHaveCount(0);
  await expect(dock("Gantung grafiknya")).toBeDisabled();
  const first = await readTable();
  await make(["Blok semua"], "Batang");
  expect(await blocked()).toBe(12);
  await view("bin-everything");
  await hang();
  await says(`Bak baru kosong di ${most(first, (figures) => figures[0])}, sampah meluber di ${most(first, now)}.`);
  await page.mouse.move(5, 5); // the pointer rests on the button after the click
  await expect(dock("Coba dengan tabel baru")).toHaveCSS("background-color", AMBER);
  await expect(page.locator(".l31-town .l31-here")).toHaveCount(2);
  await view("bin-empty");
  let table = await again();
  await make(["Sangir"], "Garis");
  expect(await blocked()).toBe(4);
  await hang();
  await says("pasar lain bagaimana?"); await view("bin-one-market");
  await again();
  await make(["Agustus"], "Garis"); await hang();
  await says("Garisnya menyambung pasar yang berbeda"); await view("bin-line-across");
  table = await again();
  // Everything that was blocked can be let go again; rows and a column make a rectangle
  await make(["Mei", "Mei", ...MARKETS, "Agustus"], "Batang");
  expect(await blocked()).toBe(3);
  await view("bin-this-month");
  await hang();
  await says("Baknya sampai di pasar yang penuh."); await says(most(table, now)); await says("grafik batang");
  await expect(dock("Lanjut")).not.toHaveCSS("background-color", AMBER);
  await view("bin-right"); await dock("Lanjut").click();

  step("the truck: this month as bars again, two months as lines, a pie of twelve slices, then all months as lines");
  await start(/truk bulan depan/); await view("truck");
  table = await readTable();
  await make(["Agustus"], "Batang"); await hang();
  await says(`Truk menganggur di ${most(table, now)}, sampah meluber di ${most(table, climb)}.`); await view("truck-idle");
  await again();
  await make(["Juli", "Agustus"], "Garis"); await hang();
  await says("Garisnya hanya dua bulan."); await view("truck-two-months");
  await again();
  await make(["Blok semua"], "Lingkaran"); await hang();
  await says("Lingkarannya terbagi jadi 12 potongan."); await view("truck-twelve-slices");
  table = await again();
  await make(["Blok semua"], "Garis"); await view("truck-lines"); await hang();
  await says("Truknya datang sebelum meluber."); await says(`${most(table, climb)} naik terus`); await says("grafik garis");
  await view("truck-right"); await dock("Lanjut").click();

  step("the compost house: bars, a pie with Jumlah in it, a line, then the four kinds as a pie");
  await start(/rumah kompos/); await view("compost");
  const kinds = ["Sayur", "Plastik", "Kertas", "Lainnya"];
  await make(kinds, "Batang"); await hang();
  await says("Rumah kompos kebesaran."); await view("compost-too-large");
  await again();
  await make(["Gerobak"], "Lingkaran");
  await expect(page.locator(".l31-sheet").getByRole("button", { name: "Jumlah", exact: true })).toHaveAttribute("aria-pressed", "true");
  await view("compost-with-jumlah");
  await hang();
  await says("Rumah kompos kekecilan, sayur menumpuk di luar."); await says("Jumlah ikut jadi potongan"); await view("compost-too-small");
  await again();
  await make(kinds, "Garis"); await hang();
  await says("Rumah kompos tidak jadi dibangun."); await view("compost-not-built");
  await again();
  await make(["Gerobak", "Jumlah"], "Lingkaran");
  expect(await blocked()).toBe(4);
  await hang();
  await says("Rumah komposnya pas."); await says("grafik lingkaran");
  await view("compost-right"); await dock("Lanjut").click();

  step("three people: this month with Jumlah for everybody");
  await start(/Jawab pertanyaan mereka/); await view("people");
  await make(["Agustus"], "Batang"); await view("people-sweeper");
  await dock("Lanjut ke sopir truk").click();
  await expect(button("Sopir truk, belum ada grafik")).toHaveAttribute("aria-pressed", "true");
  expect(await blocked()).toBe(0);
  await make(["Agustus"], "Batang"); await dock("Lanjut ke bendahara").click();
  await expect(dock("Kirim semuanya")).toBeDisabled();
  await make(["Agustus"], "Lingkaran");
  await view("people-made");
  await expect(page.locator(".ila-result")).toHaveCount(0); // nothing is judged before it is sent
  const old = await readTable();
  await dock("Kirim semuanya").click();
  await says("Tiga grafik belum menjawab pertanyaannya.");
  await expect(page.locator(".l31-outcome--wrong")).toHaveCount(3);
  await expect(page.locator(".l31-outcomes")).toContainText("Penyapu mencari Pasar Jumlah.");
  await expect(page.locator(".l31-outcomes")).toContainText("Biaya ditagih ke Pasar Jumlah.");
  await view("people-wrong");

  step("a new table: the sweeper and the treasurer get their answer, only the driver comes back");
  await dock("Coba dengan tabel baru").click();
  await expect(page.locator(".l31-asks")).toBeVisible();
  table = await readTable();
  expect(table).not.toEqual(old);
  await make(["Agustus", "Jumlah"], "Batang"); await dock("Lanjut ke sopir truk").click();
  await make(["Agustus", "Jumlah"], "Batang"); await dock("Lanjut ke bendahara").click();
  await make(["Agustus", "Jumlah"], "Lingkaran"); await dock("Kirim semuanya").click();
  await says("Satu grafik belum menjawab pertanyaannya.");
  await expect(page.locator(".l31-outcome--right")).toHaveCount(2);
  await expect(page.locator(".l31-outcomes")).toContainText(`Truk menganggur di ${most(table, now)}, sampah menumpuk di ${most(table, climb)}.`);
  await view("people-one-wrong");
  await dock("Coba dengan tabel baru").click();
  await start(/Jawab pertanyaannya/); // for one person it is another task
  await expect(page.locator(".l31-asks")).toContainText("Sopir truk:");
  await expect(page.locator(".l31-tabs")).toHaveCount(0);
  await make(["Blok semua", "Jumlah"], "Garis");
  expect(await blocked()).toBe(12);
  await view("people-driver-alone");
  await dock("Kirim grafiknya").click();
  await says("Tiap orang mendapat jawabannya."); await view("people-right");

  step("the summary saves the Langkah once");
  const saved = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/belajar/kelas-3/langkah-1"));
  await dock("Lihat ringkasan").click();
  expect((await saved).ok()).toBe(true);
  await expect(page.getByRole("heading", { name: "Jenis Grafik", exact: true })).toBeVisible();
  await fillCard();
  await expect(page.locator(".ila-summary")).toContainText("untuk membandingkan");
  await expect(page.getByText("Hasil belajar belum tersimpan.")).toHaveCount(0);
  await view("summary");
  const after = await rows();
  expect(before[0].n).toBeLessThanOrEqual(1); // 0 the first time
  expect(after[0].n).toBe(1);

  step("Ulangi starts again, with another table and nothing blocked");
  await button("Ulangi").click();
  await start(/Buat grafik untuk Bu Kepala/);
  expect(await readTable()).not.toEqual(first);
  expect(await blocked()).toBe(0);
}
