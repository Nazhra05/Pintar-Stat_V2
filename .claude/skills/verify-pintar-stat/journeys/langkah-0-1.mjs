// 0.1 Data dan Statistik: the careless way on every screen, then the thoughtful one, up to the summary.
// Run from `up --state course-done`.

// Raw folders of the three cabinets; everything else in a cabinet can be made again from these.
const RAW = /^Map (Suhu kulkas vaksin tiap pagi|Laporan jalan rusak|Formulir usaha warga|Timbangan balita di posyandu|Buku keluhan air|Daftar hadir pelatihan|Catatan hujan harian|Laporan rumah rusak|Buku pasien puskesmas),/;

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";

export default async function dataDanStatistik({ page, expect, step, shot }) {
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
  await page.waitForTimeout(400); await shot("instruction", { fullPage: false });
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
  await page.mouse.move(5, 5); // the pointer rests on the button after the click
  await expect(dock("Terima tamu lain")).toHaveCSS("background-color", AMBER); await view("guests-wrong");
  await dock("Terima tamu lain").click();
  await expect(page.getByRole("dialog")).toBeHidden(); // same task: not told twice
  await give(/^Daftar 36 keluarga/, /^Petugas loket/); await give(/^Daftar 36 keluarga/, /^Kurir/);
  await dock("Serahkan").click(); await says("Kedua tamu terbantu."); await says("namanya Data mentah");
  await expect(dock("Lanjut")).not.toHaveCSS("background-color", AMBER); await view("guests-right"); await next();

  step("the call: the average on the board first, then the record and a wrong total");
  await start(/^Pak Andi menelepon/); await view("call");
  await button("Rata-rata di papan, 24 kg").click();
  await says("Rata-rata di papan sekarang 44 kg.");
  await expect(page.locator(".l01-note")).toContainText("Bantuan bibit ikan dihentikan."); await view("average-changed");
  await dock("Terima telepon lain").click();
  await start(/^Pak Dedi menelepon/);
  await button("Catatan Pak Dedi, 42 kg").click();
  await expect(page.locator(".l01-note")).toContainText("Papannya masih memakai hitungan lama."); await view("board-out-of-date");
  await page.getByLabel("Total baru").fill("168"); await dock("Tulis di papan").click();
  await says("Total di papan sekarang 168 kg."); await view("total-wrong");
  await dock("Perbaiki total").click();
  await page.getByLabel("Total baru").fill("148"); await dock("Tulis di papan").click();
  await says("Papannya ikut berubah, 148 dan 37."); await says("namanya Statistik");
  await expect(button(/^Rata-rata di papan, 37 kg/)).toBeVisible(); await view("board-right"); await next();

  step("the leak: the three processed folders first, then the three raw ones");
  await start(/^Atap bocor/); await view("cabinet");
  const carry = async (wanted) => {
    const names = await page.locator(".l01-folder").evaluateAll((all) => all.map((el) => el.getAttribute("aria-label")));
    for (const [i, name] of names.entries()) if (wanted(name)) await page.locator(".l01-folder").nth(i).click();
  };
  await carry((name) => !RAW.test(name));
  await page.locator(".l01-folder[aria-pressed=false]").first().click({ force: true }); // a fourth folder does not fit
  await expect(page.locator(".l01-folder[aria-pressed=true]")).toHaveCount(3); await view("hands-full");
  await dock("Bawa keluar").click();
  await says("tidak ada yang tahu lagi"); await view("leak-wrong");
  await dock("Coba di lemari lain").click();
  await expect(dock("Bawa keluar")).toBeDisabled();
  await carry((name) => RAW.test(name));
  await dock("Bawa keluar").click();
  await says("Semua isinya masih bisa kamu dapatkan.");
  await expect(button(/bisa dibuat lagi$/)).toHaveCount(3); await view("leak-right");
  await dock("Lihat ringkasan").click();
  await expect(button("Ulangi")).toBeVisible(); await view("summary");

  step("Ulangi starts again with other guests");
  await button("Ulangi").click();
  await start(/Dua tamu menunggu/);
  await expect(button(/^Rekap penerima bibit kopi/)).toBeVisible();
  await expect(dock("Serahkan")).toBeDisabled();
}
