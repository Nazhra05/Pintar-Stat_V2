// 0.1 Data dan Statistik: the careless way on every screen, then the thoughtful one, up to the summary.
// Run from `up --state course-done`.

// Raw folders of the three cabinets; everything else in a cabinet can be made again from these.
const RAW = /^Map (Suhu kulkas vaksin tiap pagi|Laporan jalan rusak|Formulir usaha warga|Timbangan balita di posyandu|Buku keluhan air|Daftar hadir pelatihan|Catatan hujan harian|Laporan rumah rusak|Buku pasien puskesmas),/;

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";

export default async function dataDanStatistik({ page, expect, step, shot, fillCard }) {
  page.setDefaultTimeout(6000);
  const dock = (name) => page.locator(".ila-dock").getByRole("button", { name, exact: true });
  const says = (text) => expect(page.locator(".ila-dock")).toContainText(text);
  const button = (name) => page.getByRole("button", { name });
  // The instruction covers the stage until it is read
  const start = async (task) => {
    const dialog = page.getByRole("dialog", { name: task });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Mulai" }).click();
    await expect(dialog).toBeHidden();
  };
  const next = async () => { await dock("Lanjut").click(); await page.waitForTimeout(600); };
  const view = async (name) => {
    await page.waitForTimeout(900);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await shot(name, { fullPage: true });
  };
  const give = async (paper, guest) => { await button(paper).click(); await button(guest).click(); };

  step("guests: the recap for both, then the list for both when both need it");
  await page.goto("/belajar/kelas-0/langkah-1");
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1500); await shot("instruction", { fullPage: false });
  await start(/Dua tamu menunggu/);
  await view("guests");
  await button(/^Kurir/).click({ force: true }); // no paper in the hand yet
  await expect(button(/^Kurir/)).toHaveAccessibleName("Kurir, belum membawa kertas");
  await button(/^Rekap penerima seragam/).click(); await view("paper-in-hand");
  await button(/^Kurir/).click();
  await expect(dock("Serahkan")).toBeDisabled();
  await give(/^Rekap penerima seragam/, /^Kepala dinas/);
  await expect(page.locator(".ila-result")).toHaveCount(0); // nothing is judged before it is sent
  await dock("Serahkan").click();
  await says("Kurir belum terbantu.");
  await expect(button(/^Kurir/)).toContainText("48 seragam kembali ke kantor.");
  // The faces follow the result, and they are in sight
  const face = (guest) => button(guest).locator(".l01-person");
  await expect(face(/^Kurir/)).toHaveAttribute("src", /courier-worried/);
  await expect(face(/^Kepala dinas/)).toHaveAttribute("src", /head-glad/);
  await expect(face(/^Kurir/)).toBeInViewport({ ratio: 1 });
  await page.mouse.move(5, 5); // the pointer rests on the button after the click
  await expect(dock("Terima tamu lain")).toHaveCSS("background-color", AMBER); await view("guests-wrong");
  await dock("Terima tamu lain").click();
  await expect(page.getByRole("dialog")).toBeHidden(); // same task: not told twice
  const drag = async (paper, to) => {
    const from = await button(paper).boundingBox();
    await page.mouse.move(from.x + 40, from.y + 20); await page.mouse.down();
    await page.mouse.move(from.x + 20, from.y - 40, { steps: 6 }); await page.mouse.move(to.x, to.y, { steps: 10 });
  };
  const middle = async (guest) => { const box = await button(guest).boundingBox(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; };
  expect(await page.locator(".l01-desk-paper").first().evaluate((el) => getComputedStyle(el).touchAction)).toBe("none");
  await drag(/^Daftar 36 keluarga/, { x: 5, y: 80 }); await page.mouse.up(); // dropped beside the guests
  await expect(button(/^Petugas loket/)).toHaveAccessibleName("Petugas loket, belum membawa kertas");
  await drag(/^Rekap penerima beras/, await middle(/^Petugas loket/)); await page.waitForTimeout(300);
  await shot("dragging", { fullPage: false }); await page.mouse.up();
  await expect(button(/^Petugas loket/)).toHaveAccessibleName("Petugas loket, membawa rekap");
  await drag(/^Daftar 36 keluarga/, await middle(/^Petugas loket/)); await page.mouse.up(); // changes the paper
  await expect(button(/^Petugas loket/)).toHaveAccessibleName("Petugas loket, membawa daftar");
  await expect(button(/^Daftar 36 keluarga/)).toHaveAttribute("aria-pressed", "false");
  await page.waitForTimeout(500);
  await give(/^Daftar 36 keluarga/, /^Kurir/); await view("guests-served");
  await dock("Serahkan").click(); await says("Kedua tamu terbantu."); await says("namanya Data mentah");
  await expect(dock("Lanjut")).not.toHaveCSS("background-color", AMBER); await view("guests-right"); await next();

  step("the call: the average on the board first, then the record and a wrong total");
  await start(/^Pak Andi menelepon/); await view("call");
  await button("Rata-rata di papan, 246 kg").click();
  await says("Rata-rata di papan sekarang 426 kg.");
  await expect(page.locator(".l01-note")).toContainText("Bantuan bibit ikan dihentikan."); await view("average-changed");
  await dock("Terima telepon lain").click();
  await start(/^Pak Dedi menelepon/);
  await button("Catatan Pak Dedi, 648 kg").click();
  await expect(page.locator(".l01-note")).toContainText("Papannya masih memakai hitungan lama.");
  // Closed until it is opened in the top bar; after that it is there again on every screen
  const openCalculator = async () => {
    const icon = page.getByRole("button", { name: "Buka kalkulator" });
    if (await icon.count()) await icon.click();
  };
  const press = async (keys) => {
    await openCalculator();
    for (const key of keys) await page.locator(".ila-calculator-key", { hasText: key }).click();
  };
  const field = (name) => page.getByLabel(name, { exact: true });
  await field("Total").click(); await expect(field("Total")).toHaveValue(""); // the calculator is closed
  await expect(field("Total")).toHaveAttribute("inputmode", "decimal"); // the keyboard of the phone
  await openCalculator(); await field("Total").click(); await expect(field("Total")).toHaveValue("");
  await expect(field("Total")).toHaveAttribute("inputmode", "none"); // the calculator is the keyboard now
  await button("Cara menghitung").click(); await expect(page.locator(".ila-calculator-paper")).toContainText("total ÷ banyaknya orang");
  await press("683+597+468+664"); await view("calculator");
  await button("Tutup kalkulator").click(); await expect(page.locator(".ila-calculator")).toHaveCount(0);
  await field("Total").click(); await expect(field("Total")).toHaveValue(""); // a closed calculator writes nothing
  await openCalculator();
  await field("Total").click(); await expect(field("Total")).toHaveValue("2412"); // also without "="
  await expect(dock("Tulis di papan")).toBeDisabled();
  await field("Rata-rata").fill("648"); await dock("Tulis di papan").click();
  await says("totalnya 2592 kg, bukan 2412."); await view("average-wrong");
  await dock("Hitung lagi").click();
  await press("÷4="); await field("Rata-rata").click(); await expect(field("Rata-rata")).toHaveValue("603");
  await dock("Tulis di papan").click();
  await says("Papannya cocok lagi, 2412 dan 603."); await says("namanya Statistik");
  await expect(button(/^Rata-rata di papan, 603 kg/)).toBeVisible(); await view("board-right"); await next();

  step("the leak: the three processed folders first, then the three raw ones");
  const clock = async () => Number((await page.locator(".l01-clock").innerText()).trim());
  await page.waitForTimeout(1500); expect(await clock()).toBe(45); // waits while the instruction is read
  await start(/^Atap bocor/); await view("cabinet");
  await page.waitForTimeout(1200); expect(await clock()).toBeLessThan(45);
  // Each pair about the same thing touches: one above the other on desktop, side by side on a phone
  const boxes = await page.locator(".l01-folder").evaluateAll((all) => all.map((el) => { const b = el.getBoundingClientRect(); return [b.left, b.top].map(Math.round); }));
  const axis = page.viewportSize().width > 720 ? 0 : 1;
  for (const i of [0, 2, 4]) expect(boxes[i][axis]).toBe(boxes[i + 1][axis]);
  const carry = async (wanted) => {
    const names = await page.locator(".l01-folder").evaluateAll((all) => all.map((el) => el.getAttribute("aria-label")));
    for (const [i, name] of names.entries()) if (wanted(name)) await page.locator(".l01-folder").nth(i).click();
  };
  await carry((name) => !RAW.test(name));
  await page.locator(".l01-folder[aria-pressed=false]").first().click({ force: true }); // a fourth folder does not fit
  await expect(page.locator(".l01-folder[aria-pressed=true]")).toHaveCount(3); await view("hands-full");
  await dock("Bawa keluar").click();
  await says("tidak ada yang tahu lagi"); await view("leak-wrong");
  const stopped = await clock(); await page.waitForTimeout(1300); expect(await clock()).toBe(stopped);
  await dock("Coba di lemari lain").click(); expect(await clock()).toBeGreaterThan(43);
  await expect(dock("Bawa keluar")).toBeDisabled();
  await carry((name) => RAW.test(name));
  await dock("Bawa keluar").click();
  await says(/Selamat semua, sisa \d+ detik!/);
  await expect(button(/bisa dibuat lagi$/)).toHaveCount(3); await view("leak-right");
  await dock("Lihat ringkasan").click();
  await expect(button("Ulangi")).toBeVisible(); await view("summary");
  await fillCard();

  step("Ulangi starts again with other guests");
  await button("Ulangi").click();
  await start(/Dua tamu menunggu/);
  await expect(button(/^Rekap penerima bibit kopi/)).toBeVisible();
  await expect(dock("Serahkan")).toBeDisabled();
}
