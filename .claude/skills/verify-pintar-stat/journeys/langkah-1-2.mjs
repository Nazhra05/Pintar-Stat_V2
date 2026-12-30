// 1.2 Satuan: the careless way on every screen, then the thoughtful one, up to the saved summary.
// Run from any `up` state in which 1.2 is open: saving leaves exactly one row, also when it was done before.

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";

export default async function satuan({ page, expect, step, shot, db, fillCard }) {
  page.setDefaultTimeout(6000);
  const dock = (name) => page.locator(".ila-dock").getByRole("button", { name, exact: true });
  const says = (text) => expect(page.locator(".ila-result").last()).toContainText(text);
  const button = (name) => page.getByRole("button", { name });
  const field = (name) => page.getByLabel(name, { exact: true });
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
      const places = [...document.querySelectorAll(".ila-result, main section, main svg g")]
        .map((one) => one.getBoundingClientRect()).map(({ x, y }) => `${Math.round(x)} ${Math.round(y)}`).join();
      const still = places === window.lastPlaces && document.getAnimations().every((one) => one.playState !== "running");
      window.lastPlaces = places;
      return still;
    }, null, { polling: 120 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await shot(name, { fullPage: true });
  };
  // Closed until it is opened in the top bar; after that it is there again on every screen
  const openCalculator = async () => {
    const icon = page.getByRole("button", { name: "Buka kalkulator" });
    if (await icon.count()) await icon.click();
  };
  const press = async (keys) => {
    await openCalculator();
    for (const key of keys) await page.locator(".ila-calculator-key", { hasText: key }).click();
  };
  // Counts on the calculator and taps the field, without pressing "="
  const count = async (keys, name, result) => {
    await press(keys);
    await field(name).click();
    await expect(field(name)).toHaveValue(result);
    await expect(page.locator(".ila-calculator-display strong")).toHaveText("0");
  };

  const rows = () =>
    db("select count(*)::int as n from step_completions sc join course_steps cs on cs.id = sc.step_id where cs.name = 'Satuan'");
  const before = await rows();

  step("fence: the bare numbers added up, then the note, then the same recap again");
  await page.goto("/belajar/kelas-1/langkah-2");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("dialog", { name: /Berapa meter pagar/ })).toContainText("Bus sekolah lewat di sana setiap pagi.");
  await page.waitForTimeout(1500); await shot("instruction", { fullPage: false });
  await start(/Berapa meter pagar/);
  await expect(page.locator(".ila-on-stage")).toHaveText("Berapa meter pagar yang perlu dipesan?"); // the question stays
  await expect(dock("Kirim pesanan")).toBeDisabled();
  await view("fence");
  await count("120+80+100", "Total pagar yang dipesan", "300");
  await dock("Kirim pesanan").click();
  await says("Pagarnya habis sebelum tikungan."); await says("persis angka di rekap");
  await expect(page.getByRole("img", { name: /baru 300 meter dari Sangir/ })).toBeVisible();
  await page.mouse.move(5, 5); // the pointer rests on the button after the click
  await expect(dock("Ganti pesanan")).toHaveCSS("background-color", AMBER);
  await view("fence-short");
  await dock("Ganti pesanan").click();
  await expect(field("Total pagar yang dipesan")).toHaveValue("300"); // their own order, to repair
  await field("Total pagar yang dipesan").fill("1.000"); await dock("Kirim pesanan").click();
  await says("Pagarnya kebanyakan."); await view("fence-too-much");
  await dock("Ganti pesanan").click();
  for (const place of ["Sangir", "Pauh Duo", "Sungai Pagu"]) await button(`Catatan ${place}`).click();
  await expect(button("Catatan Sungai Pagu: 100 lembar, 1 lembar = 4 meter")).toHaveAttribute("aria-expanded", "true");
  await openCalculator();
  await page.getByRole("button", { name: "Cara menghitung" }).click();
  await view("fence-notes");
  await count("100×4+120+80", "Total pagar yang dipesan", "600");
  await dock("Kirim pesanan").click();
  await says("Pagarnya sampai di ujung jurang."); await says("Meter dan lembar namanya Satuan");
  await expect(dock("Lanjut")).not.toHaveCSS("background-color", AMBER);
  await view("fence-right"); await dock("Lanjut").click();

  step("water: every jerigen taken for 20 liter, then all three called");
  await start(/Berapa liter air yang masih/); await view("water");
  await field("Air yang masih harus dikirim").fill("0"); await dock("Kirim").click();
  await says("Pukul 14 baknya sudah kosong."); await says("Isi satu jerigennya 20, 10, dan 5 liter");
  await view("water-empty");
  await dock("Siapkan air besok").click();
  await expect(page.getByRole("dialog")).toBeHidden(); // same task: not told twice
  await expect(page.locator(".l12-sender").first()).toContainText("8 jerigen"); // other figures
  await expect(field("Air yang masih harus dikirim")).toHaveValue("");
  for (const nagari of ["Lubuk Gadang", "Pasir Talang", "Bidar Alam"]) await button(`Telepon ${nagari}`).click();
  await expect(page.locator(".l12-said")).toHaveText(["Isinya 5 liter", "Isinya 25 liter", "Isinya 10 liter"]);
  await view("water-called");
  await count("5+25+10×8", "Air yang masih harus dikirim", "320"); // what was brought, not what is missing
  await count("500−320", "Air yang masih harus dikirim", "180");
  await dock("Kirim").click();
  await says("Airnya cukup sampai sore."); await view("water-right"); await dock("Lanjut").click();

  step("load: copied as it is, then only kg converted, then one unit for the whole column");
  await start(/Bahan mana yang naik truk besar/); await view("load");
  const MATERIALS = ["semen", "pasir", "kerikil", "batu"];
  const fill = async (figures) => {
    for (const [i, figure] of figures.entries()) await field(`Berat ${MATERIALS[i]} dalam ton`).fill(figure);
    await dock("Kirim tabel").click();
  };
  await expect(dock("Kirim tabel")).toBeDisabled();
  await fill(["900", "12", "4", "2.500"]);
  await says("Truk besar mengangkut batu."); await says("Padahal kerikil paling berat");
  await expect(field("Berat batu dalam ton")).toHaveClass(/ila-amount--here/);
  await view("load-copied");
  await dock("Bagi muatan berikutnya").click();
  await fill(["15", "3,2", "0.8", "5"]); // the second set: kuintal is left as it is
  await says("Truk besar mengangkut semen."); await view("load-only-kg");
  await dock("Bagi muatan berikutnya").click();
  await fill(["3", "0,07", "1,8", "1,4"]); // the right material, one figure off
  await says("Mobil untuk pasir terlalu kecil."); await view("load-truck");
  await dock("Bagi muatan berikutnya").click();
  await openCalculator();
  await page.getByRole("button", { name: "Cara menghitung" }).click();
  await expect(page.locator(".ila-calculator-paper")).toContainText("1 ton = 10 kuintal");
  await count("2800÷1000", "Berat semen dalam ton", "2,8");
  await count("6", "Berat pasir dalam ton", "6");
  await count("16÷10", "Berat kerikil dalam ton", "1,6");
  await count("600÷1000", "Berat batu dalam ton", "0,6");
  await view("load-converted");
  await dock("Kirim tabel").click();
  await says("Truk besar mengangkut pasir."); await says("Angka 0,6 memang kecil, tetapi tidak keliru");
  await view("load-right"); await dock("Lanjut").click();

  step("orders: the numbers added up, only then the results, then new figures for what was missed");
  await start(/^Berapa total tiap pesanan/); await view("orders");
  await field("Total aspal dalam m").fill("802");
  await field("Total beras dalam kg").fill("350");
  await expect(dock("Kirim pesanan")).toBeDisabled();
  await field("Total selimut dalam lembar").fill("70");
  await expect(page.locator(".ila-result")).toHaveCount(0); // nothing is judged before it is sent
  await dock("Kirim pesanan").click();
  await says("Dua pesanan belum pas.");
  await expect(page.locator(".l12-outcome--wrong")).toHaveCount(2);
  await expect(page.locator(".l12-outcomes")).toContainText("75 orang kedinginan malam ini.");
  await expect(page.locator(".l12-outcomes")).toContainText("1.998 m jalan tetap berlubang.");
  await view("orders-wrong");
  await dock("Terima pesanan baru").click();
  await expect(page.locator(".l12-order")).toHaveCount(2);
  await button("Telepon pencatat selimut").click();
  await expect(page.locator(".l12-said").last()).toContainText("20 KK di Lubuk Malako itu 76 jiwa.");
  await field("Total aspal dalam m").fill("3.600");
  await count("50+76", "Total selimut dalam lembar", "126");
  await view("orders-asked");
  await dock("Kirim pesanan").click();
  await says("Pagarnya selesai, bus sekolah lewat lagi."); await view("orders-right");

  step("the summary saves the Langkah once");
  const saved = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/belajar/kelas-1/langkah-2"));
  await dock("Lihat ringkasan").click();
  expect((await saved).ok()).toBe(true);
  await expect(page.getByRole("heading", { name: "Satuan", exact: true })).toBeVisible();
  await expect(page.getByText("Hasil belajar belum tersimpan.")).toHaveCount(0);
  await view("summary");
  await fillCard();
  await expect(page.locator(".ila-summary")).toContainText("semua angkanya ikut diganti");
  const after = await rows();
  expect(before[0].n).toBeLessThanOrEqual(1); // 0 the first time
  expect(after[0].n).toBe(1);

  step("Ulangi starts again, with other figures for the water");
  await button("Ulangi").click();
  await start(/Berapa meter pagar/);
  await expect(field("Total pagar yang dipesan")).toHaveValue("");
  await expect(button("Catatan Sungai Pagu")).toHaveAttribute("aria-expanded", "false");
}
