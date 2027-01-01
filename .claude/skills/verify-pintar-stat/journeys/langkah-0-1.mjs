// 0.1 Data dan Statistik in three moments (D-67): told, done, told what came of it. The careless way on every
// screen, then the thoughtful one, up to the summary. Run from `up --state course-done`.

// The records of the three cabinets; what stands beside each can be made again from it.
const RAW = /^(Suhu tiap pagi|Laporan warga|Formulir pemilik|Timbangan posyandu|Buku keluhan|Daftar hadir|Catatan harian|Laporan pemilik|Buku pasien),/;

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";

export default async function dataDanStatistik({ page, expect, step, shot, fillCard }) {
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
    await expect(page.locator(".l01-stage")).toHaveCount(0);
    await page.waitForTimeout(350);
    if (!(await next.count())) await page.locator(".moment-say").click({ force: true });
    await expect(next).toHaveText(label); await expect(next).toBeFocused();
    if (name) await view(name);
    await next.click();
  };
  const give = async (paper, guest) => { await button(paper).click(); await button(guest).click(); };

  step("guests: the story by itself, word by word");
  await page.goto("/belajar/kelas-0/langkah-1");
  await expect(moment).toContainText("Pagi ini kantormu membagikan seragam gratis untuk 48 anak.");
  await expect(next).toHaveCount(0);
  await expect(page.locator(".moment-thing--on")).toHaveCount(1, { timeout: 6000 }); // the list is named first
  await expect(next).toBeVisible({ timeout: 9000 }); await expect(page.locator(".moment-thing--on")).toHaveCount(2);
  // The text and what it is about are read together
  const [say, scene] = [await page.locator(".moment-say").boundingBox(), await page.locator(".moment-scene").boundingBox()];
  expect(scene.y - (say.y + say.height)).toBeLessThan(30);
  await view("story-papers"); await next.click();
  await told("Kurir dan kepala dinas datang.", "Mulai", "story-guests");

  step("guests: the recap for both, then the list for both when both need it");
  await task("Berikan kertas yang tepat kepada kurir dan kepala dinas");
  await expect(page.locator(".ila-dock")).toHaveCount(0); await expect(button("Buka kalkulator")).toHaveCount(0);
  await view("guests");
  await button(/^Kurir/).click(); // no paper in the hand yet
  await expect(button(/^Kurir/)).toHaveAccessibleName("Kurir, belum membawa kertas");
  await page.waitForTimeout(550);
  await button("Rekap jumlah").click(); await view("paper-in-hand");
  await button(/^Kurir/).click();
  await expect(dock("Serahkan")).toHaveCount(0);
  await give("Rekap jumlah", /^Kepala dinas/); await view("guests-served");
  await dock("Serahkan").click();
  // Whoever was not helped says it; who was is not in the way
  await expect(moment).toContainText("Kurir belum terbantu."); await expect(moment).not.toContainText("Kepala dinas");
  await expect(moment.locator(".story-person")).toHaveAttribute("src", /courier-worried/);
  await page.waitForTimeout(300); await expect(next).toHaveCount(0);
  await page.locator(".moment-say").click(); await expect(next).toHaveCSS("background-color", AMBER);
  await page.mouse.move(5, 5);
  await told("Saya butuh alamat tiap anak.", "Terima tamu lain", "guests-wrong");
  await told("Sekarang kantormu membagikan beras untuk 36 keluarga.", "Mulai", "story-next");
  const drag = async (paper, to) => {
    await page.waitForTimeout(350); // back in its place
    const from = await button(paper).boundingBox();
    await page.mouse.move(from.x + 40, from.y + 20); await page.mouse.down();
    await page.mouse.move(from.x + 20, from.y - 40, { steps: 6 }); await page.mouse.move(to.x, to.y, { steps: 10 });
  };
  const middle = async (guest) => { const box = await button(guest).boundingBox(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; };
  await task("Berikan kertas yang tepat kepada petugas loket dan kurir");
  expect(await page.locator(".l01-desk-paper").first().evaluate((el) => getComputedStyle(el).touchAction)).toBe("none");
  await drag("Daftar nama", { x: 5, y: 80 }); await page.mouse.up(); // dropped beside the guests
  await expect(button(/^Petugas loket/)).toHaveAccessibleName("Petugas loket, belum membawa kertas");
  await drag("Rekap jumlah", await middle(/^Petugas loket/)); await page.waitForTimeout(300);
  await shot("dragging", { fullPage: false }); await page.mouse.up();
  await expect(button(/^Petugas loket/)).toHaveAccessibleName("Petugas loket, membawa rekap");
  await drag("Daftar nama", await middle(/^Petugas loket/)); await page.mouse.up(); // changes the paper
  await expect(button(/^Petugas loket/)).toHaveAccessibleName("Petugas loket, membawa daftar");
  await expect(button("Daftar nama")).toHaveAttribute("aria-pressed", "false");
  await page.waitForTimeout(350);
  await give("Daftar nama", /^Kurir/); await dock("Serahkan").click();
  await expect(moment.locator(".l01-both")).toBeVisible(); await view("guests-glad"); // seen before it is told
  await told("disebut data mentah.", "Lanjut", "guests-right");

  step("the call: the average on the board first, then the record and a wrong total");
  await told("Kedua tamu sudah pulang. Kantormu juga mencatat panen ikan empat petani", "Lanjut", "story-office");
  await told("Siangnya, Pak Andi menelepon. Panennya 426 kg, tetapi tercatat 246 kg.", "Mulai", "story-call");
  await task("Ketuk angka yang salah dicatat"); await view("call");
  await expect(button("Buka kalkulator")).toHaveCount(0); await expect(dock("Tulis di papan")).toHaveCount(0);
  await button("Rata-rata di papan, 246 kg").click();
  await expect(button("Rata-rata di papan, 426 kg, baru kamu ganti")).toBeVisible(); // on the board first
  await told("dihitung dari panen kami berempat.", "Terima telepon lain", "average-changed");
  await told("Pak Dedi menelepon.", "Mulai");
  await button("Catatan Pak Dedi, 648 kg").click();
  await expect(moment.getByText("Pakai kalkulator di kanan atas")).toBeVisible();
  await told("Sekarang total dan rata-rata di papan harus dihitung ulang.", "Mulai", "story-board");
  await task(/^Hitung ulang total/);
  // Closed until it is opened in the top bar; after that it is there again
  const openCalculator = async () => {
    const icon = button("Buka kalkulator");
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
  await expect(dock("Tulis di papan")).toHaveCount(0);
  await field("Rata-rata").fill("648"); await dock("Tulis di papan").click();
  await told("totalnya 2592 kg, bukan 2412.", "Hitung lagi", "average-wrong");
  await expect(field("Total")).toHaveValue("2412"); // the work is still there
  await press("÷4="); await field("Rata-rata").click(); await expect(field("Rata-rata")).toHaveValue("603");
  await dock("Tulis di papan").click();
  await expect(moment).toContainText("Rata-rata 603 kg"); await told("disebut statistik.", "Lanjut", "board-right");

  step("the leak: the three statistics first, then the three records");
  await told("Sorenya hujan deras, dan atap kantor bocor. Dari tiap pasang dokumen, kamu hanya sempat membawa satu.", "Mulai", "story-leak");
  const saving = "Dari tiap pasang, selamatkan yang tidak bisa dibuat ulang";
  await task(saving); await view("cabinet");
  // Three panels with two documents each, side by side on a phone and one above the other on desktop
  const panels = page.locator(".l01-choice"); await expect(panels).toHaveCount(3);
  const axis = page.viewportSize().width > 720 ? "x" : "y";
  for (const panel of await panels.all()) {
    const [first, second] = [await panel.locator(".l01-doc").nth(0).boundingBox(), await panel.locator(".l01-doc").nth(1).boundingBox()];
    expect(Math.abs(first[axis] - second[axis])).toBeLessThan(1);
  }
  const carry = async (wanted) => {
    const names = await page.locator(".l01-doc").evaluateAll((all) => all.map((el) => el.getAttribute("aria-label")));
    for (const [i, name] of names.entries()) if (wanted(name)) await page.locator(".l01-doc").nth(i).click();
  };
  const carried = page.locator(".l01-doc[aria-pressed=true]");
  // Both of one pair is not possible: the other one goes back
  await panels.first().locator(".l01-doc").nth(0).click(); await panels.first().locator(".l01-doc").nth(1).click();
  await expect(carried).toHaveCount(1); await panels.first().locator(".l01-doc").nth(1).click(); await expect(carried).toHaveCount(0);
  await carry((name) => !RAW.test(name)); await expect(carried).toHaveCount(3); await view("one-of-each");
  await dock("Bawa keluar").click();
  await expect(button(/hilang$/)).toHaveCount(3); // what became of the documents is seen first
  await told("tidak ada yang tahu lagi", "Coba di lemari lain", "leak-wrong");
  await told("Atap di ruang lain juga bocor.", "Mulai"); await task(saving);
  await expect(dock("Bawa keluar")).toHaveCount(0); await view("cabinet-next");
  await carry((name) => RAW.test(name));
  await dock("Bawa keluar").click();
  await expect(button(/bisa dibuat ulang$/)).toHaveCount(3);
  await expect(moment).toContainText("Semua data mentahnya selamat!");
  const saved = page.waitForRequest((r) => r.method() === "POST" && r.url().includes("/belajar/kelas-0/langkah-1"));
  await told("satu angka, grafik garis, dan diagram lingkaran.", "Lihat ringkasan", "leak-right");
  expect((await saved).postDataJSON()).toEqual([0, 1]);
  expect((await (await saved).response()).ok()).toBe(true);
  await expect(button("Ulangi")).toBeVisible(); await view("summary");
  await fillCard();

  step("Ulangi starts again with other guests");
  await button("Ulangi").click();
  await told("Sekarang kantormu membagikan bibit kopi", "Mulai");
  await task("Berikan kertas yang tepat kepada sopir truk dan penyiar radio");

  step("without motion the whole text is there at once"); // a page error fails the drive
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(next).toBeVisible({ timeout: 1500 }); await expect(page.locator(".moment-thing--on")).toHaveCount(2);
}
