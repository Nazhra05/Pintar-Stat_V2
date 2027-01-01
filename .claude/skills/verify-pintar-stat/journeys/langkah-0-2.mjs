// 0.2 Mengolah Data in three moments (D-67): one week at the agriculture office. The careless way first on every
// screen, then the thoughtful one, up to the summary. Run from `up --state course-done`.
const KECAMATAN = ["Sangir", "Sungai Pagu", "Pauh Duo"];
const TOOL_FOR = { Tersumbat: "Sekop", Bocor: "Semen", "Pintu macet": "Kunci pintu air" };

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";

export default async function mengolahData({ page, expect, step, shot, fillCard }) {
  page.setDefaultTimeout(6000);
  const dock = (name) => page.locator(".ila-dock").getByRole("button", { name, exact: true });
  const button = (name) => page.getByRole("button", { name });
  const pick = (name) => page.getByRole("radio", { name, exact: typeof name === "string" }).click();
  const moment = page.locator(".moment");
  const next = page.locator(".moment-next");
  const task = (text) => expect(page.getByRole("heading", { level: 1, name: text })).toBeVisible();
  const view = async (name) => {
    await page.waitForTimeout(700); // the papers and the trucks come to rest
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await shot(name, { fullPage: true });
  };
  // What is told: nothing beside it, and the way on only after the last word. A tap shows all of it.
  const told = async (text, label, name) => {
    await expect(moment).toContainText(text);
    await expect(page.locator(".ila-dock")).toHaveCount(0);
    await expect(page.locator(".l02-stage, .l02-yard")).toHaveCount(0);
    await page.waitForTimeout(350);
    if (!(await next.count())) await page.locator(".moment-say").click({ force: true });
    await expect(next).toHaveText(label); await expect(next).toBeFocused();
    if (name) await view(name);
    await next.click();
  };

  step("Monday: one report left out, one counted twice, then all seven");
  await page.goto("/belajar/kelas-0/langkah-2");
  await told("tujuh laporan irigasi rusak masuk ke mejamu.", "Lanjut", "story-reports");
  await told("berangkat dulu ke kecamatan dengan laporan terbanyak.", "Mulai", "story-crew");
  await task("Hitung laporan dari tiap kecamatan");
  const papers = page.locator(".l02-paper"); await expect(papers).toHaveCount(7);
  await papers.first().click(); await expect(papers.first()).toHaveAttribute("aria-pressed", "true");
  const add = async (name, times) => { for (let i = 0; i < times; i++) await button(`Tambah ${name}`).click(); };
  await expect(button("Kurangi Sangir")).toBeDisabled();
  await add("Sangir", 3); await add("Sungai Pagu", 2);
  await expect(page.locator(".ila-dock")).toHaveCount(0); // one kecamatan has not been counted
  await add("Pauh Duo", 1); await view("count"); await dock("Kirim hitungan").click();
  await expect(moment).toContainText("Pak Ujang"); await expect(moment).toContainText("Saluran bocor");
  await page.locator(".moment-say").click(); await expect(next).toHaveCSS("background-color", AMBER);
  await told("Laporan saya belum kamu hitung.", "Hitung lagi", "count-missed");
  await expect(papers.first()).toHaveAttribute("aria-pressed", "true"); // the work is still there
  await add("Sangir", 2); await dock("Kirim hitungan").click();
  await told("Kamu menulis 5 untuk Sangir.", "Hitung lagi", "count-twice");
  await button("Kurangi Sangir").click(); await dock("Kirim hitungan").click();
  await told("disebut rekap atau tabulasi.", "Lanjut", "count-right");

  step("Tuesday: cement for one leak, then the reports stacked by damage");
  await told("Mobilnya hanya muat satu dari tiga alat.", "Mulai", "story-tools");
  await task("Pilih alat yang menyelesaikan paling banyak laporan");
  await expect(dock("Berangkatkan regu")).toHaveCount(0); await view("piles-kecamatan");
  await pick("Semen, untuk saluran bocor"); await dock("Berangkatkan regu").click();
  await expect(moment).toContainText("6 warga masih menunggu.");
  await told("tetapi regunya membawa semen.", "Terima laporan baru", "tool-wrong");
  await told("Tujuh laporan baru masuk", "Mulai");
  const toolRow = page.getByRole("radiogroup", { name: "Alat yang dibawa regu" });
  await page.waitForTimeout(700); const before = await toolRow.boundingBox(); // the screen has come in
  await expect(page.getByRole("radio", { name: "Kecamatan" })).toBeChecked();
  await pick("Kerusakan"); await page.waitForTimeout(500);
  expect((await toolRow.boundingBox()).y).toBe(before.y); // nothing below the piles moves
  const piles = await page.locator(".l02-pile-name").evaluateAll((all) =>
    all.map((el) => { const [, name, count] = /^(.+?) (\d+)$/.exec(el.textContent); return [name, Number(count)]; }));
  const [mostCommon] = piles.sort((a, b) => b[1] - a[1])[0];
  await pick(new RegExp(`^${TOOL_FOR[mostCommon]}, `)); await view("piles-kerusakan");
  await dock("Berangkatkan regu").click();
  await expect(moment).toContainText(/\d dari 7 laporan selesai!/);
  await told("direkap per kecamatan atau per kerusakan.", "Lanjut", "tool-right");

  step("Wednesday: the largest truck to the tallest pile, then the slips added up");
  await told("Di tiap kertas tertulis berapa karung yang mereka minta.", "Lanjut", "story-slips");
  await told("muat 10, 20, dan 40 karung.", "Mulai", "story-trucks");
  await task("Beri tiap kecamatan truk yang cukup");
  const place = (name) => button(new RegExp(`^${name}, pengajuan`));
  const truck = (size) => button(new RegExp(`^Truk muatan ${size} `));
  const load = async (score) => {
    const asked = Object.fromEntries(await Promise.all(KECAMATAN.map(async (name) => {
      const label = await place(name).getAttribute("aria-label");
      return [name, label.match(/pengajuan (.+) karung,/)[1].split(", ").map(Number)];
    })));
    const ranked = [...KECAMATAN].sort((a, b) => score(asked[a]) - score(asked[b]));
    for (const [i, size] of [10, 20, 40].entries()) {
      await truck(size).click();
      // Above the parking place, where a truck may already stand
      await place(ranked[i]).click({ position: { x: 20, y: 20 } });
      await expect(truck(size)).toHaveAccessibleName(new RegExp(`menuju ${ranked[i]}`));
    }
  };
  await truck(40).click(); await view("trucks"); await truck(40).click();
  await load((all) => all.length); await view("trucks-parked");
  const middle = async (locator) => { const b = await locator.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  const drag = async (size, to) => {
    const [x, y] = await middle(truck(size));
    await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 8, y + 8, { steps: 3 }); await page.mouse.move(...to, { steps: 10 });
  };
  await drag(40, await middle(button(/^Gudang/))); await page.waitForTimeout(250); await shot("truck-dragging", { fullPage: false }); await page.mouse.up();
  await expect(truck(40)).toHaveAccessibleName(/di gudang/); await expect(dock("Berangkatkan truk")).toHaveCount(0);
  await page.waitForTimeout(900);
  await drag(40, await middle(place("Pauh Duo"))); await page.mouse.up(); await expect(truck(40)).toHaveAccessibleName(/menuju Pauh Duo/);
  await page.waitForTimeout(900);
  await drag(40, [3, 70]); await page.mouse.up(); await expect(truck(40)).toHaveAccessibleName(/menuju Pauh Duo/); // beside everything
  await page.waitForTimeout(900);
  await truck(20).click(); await button("Gudang, taruh kembali truk muatan 20 karung").click();
  await expect(truck(20)).toHaveAccessibleName(/di gudang/);
  await load((all) => all.length); await dock("Berangkatkan truk").click();
  await expect(moment).toContainText("30 karung tertinggal di gudang.");
  await told("Kami di Sangir meminta 15 + 15 + 10 karung. Truknya hanya muat 20.", "Coba pengiriman lain", "trucks-wrong");
  await told("Permintaan pupuk yang baru sudah datang.", "Mulai");
  await expect(dock("Berangkatkan truk")).toHaveCount(0);
  await load((all) => all.reduce((a, b) => a + b, 0)); await dock("Berangkatkan truk").click();
  await expect(moment).toContainText("Semua karung terangkut!");
  await told("Kali ini isinya yang dijumlah, bukan kertasnya.", "Lanjut", "trucks-right");

  step("Thursday: the recap of the first day for the cook, then what each one needs");
  await told("Tiap baris adalah satu pertemuan.", "Lanjut", "story-records");
  await told("membutuhkan rekap yang berbeda dari catatan itu.", "Mulai", "story-requests");
  await task("Susun rekap untuk juru masak"); await view("request");
  const compose = async (per, counted) => { await pick(per); await pick(counted); };
  await compose("Kecamatan", "Jumlah pertemuan"); await view("request-composed"); await dock("Kirim rekap").click();
  await told("hanya ada 6 kotak, padahal pesertanya 70 orang.", "Terima permintaan lain", "request-wrong");
  await task("Susun rekap untuk pengatur pelatih"); // has been told about already
  await expect(dock("Kirim rekap")).toHaveCount(0);
  await compose("Kecamatan", "Jumlah pertemuan"); await dock("Kirim rekap").click();
  await told("Saya butuh angka untuk tiap materi.", "Terima permintaan lain");
  await told("Pencetak buku juga membutuhkan rekap", "Mulai", "story-newcomer");
  await compose("Materi", "Jumlah peserta"); await dock("Kirim rekap").click();
  await told("Pas, 70 buku untuk 70 peserta.", "Lanjut", "request-right");
  await told("Penjaga gedung juga membutuhkan rekap", "Mulai");
  await compose("Kecamatan", "Jumlah pertemuan"); await dock("Kirim rekap").click();
  await expect(moment).toContainText("Keduanya terbantu!");
  const saved = page.waitForRequest((r) => r.method() === "POST" && r.url().includes("/belajar/kelas-0/langkah-2"));
  await told("karena pertanyaannya berbeda.", "Lihat ringkasan", "requests-right");
  expect((await saved).postDataJSON()).toEqual([0, 2]);
  expect((await (await saved).response()).ok()).toBe(true);
  await expect(button("Ulangi")).toBeVisible(); await view("summary");
  await fillCard();

  step("Ulangi starts again with an empty count");
  await button("Ulangi").click();
  await told("tujuh laporan irigasi rusak", "Lanjut"); await told("laporan terbanyak.", "Mulai");
  await task("Hitung laporan dari tiap kecamatan");
  await expect(page.locator(".l02-count output").first()).toHaveText("0");
}
