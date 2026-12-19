// Langkah 1.1 "Satu sel, satu nilai" end to end (L-27): Belajar and Beranda open it, every screen is worked with real input
// (taps on cells, a wrong beat that comes back once, a real mouse drag for the first Namai pill), and saving adds exactly one row.
// Each check records a failure and the journey goes on, so one run shows every red check; it fails at the end if any check failed.
// Needs `up --state kelas-1`: Kelas 0 is done, 1.1 is current.
export default async function langkah11({ page, expect, step, shot, snap, db }) {
  const failures = [];
  async function check(name, fn) {
    step(`check: ${name}`);
    try {
      await fn();
    } catch (e) {
      failures.push(`${name}: ${String(e.message).split("\n")[0]}`);
      step(`FAILED: ${name}`);
    }
  }
  const dock = page.locator(".lk-dock");
  const intro = page.getByRole("dialog", { name: "Pengantar layar" });
  const taskLine = page.locator(".lk-task-line");
  const slot = page.locator(".lk-result-slot");
  const bars = page.getByRole("list", { name: "Grafik batang" }).getByRole("listitem");
  const button = (name) => dock.getByRole("button", { name, exact: true });
  const cell = (name) => page.getByRole("button", { name, exact: true });
  async function closeIntro() {
    await page.waitForTimeout(400);
    if (await intro.isVisible()) {
      await intro.getByRole("button", { name: "Mulai" }).click();
      await expect(intro).toBeHidden();
    }
  }
  async function inView(locator) {
    const box = await locator.boundingBox();
    const dockBox = await dock.boundingBox();
    const height = page.viewportSize().height;
    if (!box || box.y < 0 || box.y + box.height > Math.min(height, dockBox.y + 1)) {
      throw new Error(`not fully visible above the dock: ${JSON.stringify(box)} dock ${dockBox.y}`);
    }
  }

  // The options of a question must be reachable where the learner looks: the first 48px of the first option
  // sit above the dock without scrolling (page scrolled to the top).
  async function optionsAboveDock(locator) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
    const box = await locator.first().boundingBox();
    const dockBox = await dock.boundingBox();
    if (!box || box.y + Math.min(box.height, 48) > dockBox.y) {
      throw new Error(`options start at y=${Math.round(box?.y ?? -1)}, dock top is ${Math.round(dockBox.y)}`);
    }
  }
  const choices = page.locator(".lk11-choice");

  await page.emulateMedia({ reducedMotion: "reduce" });
  const before = await db("select count(*)::int as n from step_completions");

  step("Belajar lists 1.1 as open");
  await check("Belajar: Satu sel, satu nilai is a link, not Segera hadir", async () => {
    await page.goto("/belajar");
    const row = page.getByRole("link", { name: /Satu sel, satu nilai/ });
    await expect(row).toBeVisible();
    await expect(row).toContainText("Lanjutkan");
  });

  step("Beranda: Lanjutkan opens 1.1");
  await page.goto("/beranda");
  await check("Beranda: Lanjutkan leads into 1.1", async () => {
    await page.getByRole("link", { name: "Lanjutkan" }).click();
    await expect(page).toHaveURL(/\/belajar\/kelas-1\/langkah-1/);
  });
  await page.goto("/belajar/kelas-1/langkah-1");
  await check("Kasus opens with the intro dialog", async () => {
    await expect(intro).toBeVisible();
  });
  await closeIntro();

  await check("Kasus: sheet with total 68 and a chart of three bars, Lanjut waits for an answer", async () => {
    await expect(taskLine).toHaveText("Total di bawah tabel tertulis 68. Apakah rumus sudah menjumlah keenam baris?");
    await expect(page.getByText("Jumlah SD negeri menurut kecamatan, 2025")).toBeVisible();
    await expect(page.locator("[data-total]")).toHaveText("68");
    await expect(bars).toHaveCount(3);
    await expect(page.getByText("Angka contoh")).toBeVisible();
    await expect(button("Lanjut")).toBeDisabled();
  });
  await shot("kasus");
  await check("Kasus: options sit above the dock", () => optionsAboveDock(choices));
  await check("Kasus: a wrong guess is accepted and the result says which cells were skipped", async () => {
    await cell("Sudah, keenamnya").click();
    await expect(slot.getByText(/Rumus hanya menjumlah 13, 24 dan 31, jadi 68/)).toBeVisible();
    await inView(slot.locator(".lk-feedback"));
    await expect(button("Lanjut")).toBeEnabled();
  });
  await shot("kasus-answered");
  await button("Lanjut").click();
  await closeIntro();

  // Coba: A, B and C are each missed once on purpose, so they come back in the same order (A, B, C), then D.
  await check("Coba A: instruction, six cells, Periksa waits for a cell", async () => {
    await expect(taskLine).toHaveText("Ketuk sel di kolom B yang tidak ikut dijumlahkan rumus.");
    await expect(page.getByRole("button", { name: /^(Sangir|Sangir Jujuan|Sangir Balai Janggo|Sangir Batang Hari|Sungai Pagu|Pauh Duo dan Koto Parik Gadang Diateh): / })).toHaveCount(6);
    await expect(button("Periksa")).toBeDisabled();
  });
  await shot("coba-a");
  await check("Coba A: a number cell tapped and a text cell missed are named, the beat locks", async () => {
    await cell("Sangir: 28 sekolah").click();
    await cell("Sangir Balai Janggo: 13").click();
    await expect(cell("Sangir: 28 sekolah")).toHaveAttribute("aria-pressed", "true");
    await button("Periksa").click();
    await expect(slot.getByText(/Belum tepat/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Sangir Balai Janggo: 13, salah", exact: true })).toHaveAttribute("data-state", "wrong");
    await slot.getByRole("button", { name: "Kenapa?" }).click();
    await expect(slot).toContainText("'13' murni angka, rumus sudah menghitungnya.");
    await expect(slot).toContainText("Sel dengan tulisan setelah angka dilewati rumus.");
    await cell("Sangir Jujuan: 14 sekolah").click({ force: true });
    await expect(cell("Sangir Jujuan: 14 sekolah")).not.toHaveAttribute("aria-pressed", "true");
    await inView(slot.locator(".lk-feedback"));
  });
  await shot("coba-a-wrong");
  await button("Berikutnya").click();

  await check("Coba B: options sit above the dock", () => optionsAboveDock(choices));
  await check("Coba B: the total reads ... and a right answer makes it 125", async () => {
    await expect(taskLine).toHaveText("Ketiga sel itu dijadikan angka saja: 28, 14 dan 15. Berapa total barunya?");
    await expect(page.locator("[data-total]")).toHaveText("...");
    await expect(bars).toHaveCount(6);
    await cell("68").click();
    await expect(slot.getByText(/Belum tepat/)).toBeVisible();
    await slot.getByRole("button", { name: "Kenapa?" }).click();
    await expect(slot).toContainText("68 adalah total saat sel bertulisan masih dilewati.");
    await expect(cell("68")).toHaveAttribute("data-state", "wrong");
    await cell("125").click({ force: true });
    await expect(cell("125")).not.toHaveAttribute("data-state", "right");
    await expect(page.locator("[data-total]")).toHaveText("...");
  });
  await shot("coba-b-wrong");
  await button("Berikutnya").click();

  await check("Coba C: options sit above the dock", () => optionsAboveDock(choices));
  await check("Coba C: note, three small sheets, the wrong one names the consequence", async () => {
    await expect(taskLine).toHaveText("Kabid ingin grafik yang membandingkan kecamatan. Bagaimana baris 7 ditulis ulang?");
    await expect(page.getByText("Dari laporan: Pauh Duo 13 sekolah, Koto Parik Gadang Diateh 18 sekolah.")).toBeVisible();
    await expect(page.locator("[data-total]")).toHaveText("125");
    await page.getByRole("button", { name: /^Satu baris:/ }).click();
    await expect(slot.getByText(/Belum tepat/)).toBeVisible();
    await slot.getByRole("button", { name: "Kenapa?" }).click();
    await expect(slot).toContainText("total turun jadi 94");
  });
  await shot("coba-c-wrong");
  await button("Berikutnya").click();

  let heights = [0, 0];
  await check("Coba A returns whole; a right answer turns the cells into numbers and adds bars", async () => {
    await expect(taskLine).toHaveText("Ketuk sel di kolom B yang tidak ikut dijumlahkan rumus.");
    await expect(page.locator("[data-total]")).toHaveText("68");
    await expect(bars).toHaveCount(3);
    for (const name of ["Sangir: 28 sekolah", "Sangir Jujuan: 14 sekolah", "Sangir Batang Hari: 15 sekolah"]) await cell(name).click();
    const sheetHeight = async () => Math.round((await page.locator(".lk11-sheet").boundingBox()).height);
    const heightBefore = await sheetHeight();
    await button("Periksa").click();
    await expect(slot.getByText("Tepat!")).toBeVisible();
    await expect(bars).toHaveCount(6);
    await expect(cell("Sangir: 28 sekolah")).toBeHidden();
    heights = [heightBefore, await sheetHeight()];
  });
  await check("Coba A: the table keeps its height when the beat is solved", async () => {
    expect(heights[1], `table height ${heights[0]} -> ${heights[1]}: the rows jumped when the beat was solved`).toBe(heights[0]);
  });
  await shot("coba-a-right");
  await button("Berikutnya").click();

  await check("Coba B returns whole; the right answer counts the total up to 125", async () => {
    await expect(taskLine).toHaveText("Ketiga sel itu dijadikan angka saja: 28, 14 dan 15. Berapa total barunya?");
    await expect(page.locator("[data-total]")).toHaveText("...");
    // With reduced motion (set before the first load) the total jumps to the end value instead of counting up for 600ms.
    await cell("125").click();
    await expect(slot.getByText("Tepat!")).toBeVisible();
    await expect(page.locator("[data-total]")).toHaveText("125", { timeout: 150 });
    await expect(cell("125")).toHaveAttribute("data-state", "right");
  });
  await shot("coba-b-right");
  await button("Berikutnya").click();

  await check("Coba C returns whole; the right answer splits row 7 into seven bars", async () => {
    await expect(bars).toHaveCount(6);
    await page.getByRole("button", { name: /^Dua baris:/ }).click();
    await expect(slot.getByText("Tepat!")).toBeVisible();
    await expect(bars).toHaveCount(7);
    await expect(page.locator("[data-total]")).toHaveText("125");
    await inView(slot.locator(".lk-feedback"));
  });
  await shot("coba-c-right");
  await button("Berikutnya").click();

  await check("Coba D: the health table, two text cells among five, right answer", async () => {
    await expect(taskLine).toHaveText("Satu lagi, dari kesehatan: ketuk sel di kolom B yang tidak ikut dijumlahkan.");
    await expect(page.getByText("Jumlah posyandu aktif menurut kecamatan")).toBeVisible();
    await expect(bars).toHaveCount(0);
    await cell("Sungai Pagu: 9 pos").click();
    await cell("Pauh Duo: 8 pos").click();
    await button("Periksa").click();
    await expect(slot.getByText("Tepat!")).toBeVisible();
    await expect(button("Lanjut")).toBeEnabled();
  });
  await shot("coba-d");
  await button("Lanjut").click();

  await check("Lihat: the sheet is fixed (total 125) and the chart still shows three bars", async () => {
    await expect(taskLine).toHaveText("Sekarang semua sel berisi satu nilai. Berapa batang yang digambar grafik?");
    await expect(page.locator("[data-total]")).toHaveText("125");
    await expect(bars).toHaveCount(3);
    await expect(button("Lanjut")).toBeDisabled();
  });
  await check("Lihat: options sit above the dock", () => optionsAboveDock(choices));
  await shot("lihat");
  let reason6 = "";
  await check("Lihat: wrong 3 and 6 stay marked, 7 animates the chart to seven bars", async () => {
    await cell("3").click();
    await expect(slot.getByText("Belum tepat. Coba lagi.")).toBeVisible();
    await slot.getByRole("button", { name: "Kenapa?" }).click();
    await expect(slot).toContainText("Tiga batang adalah grafik tadi");
    await expect(button("Lanjut")).toBeDisabled();
    await cell("6").click();
    await slot.getByRole("button", { name: "Kenapa?" }).click();
    reason6 = await slot.innerText();
    await expect(cell("3")).toHaveAttribute("data-state", "wrong");
    await cell("7").click();
    await expect(slot.getByText("Tepat! Totalnya 125, dan sekarang setiap kecamatan terlihat sendiri.")).toBeVisible();
    await expect(bars).toHaveCount(7);
    await expect(button("Lanjut")).toBeEnabled();
  });
  await check("Lihat: the wrong 6 explains the mistake without naming the answer", async () => {
    expect(reason6).toContain("baris 7 tadi memuat dua");
    expect(reason6).not.toContain("tujuh");
  });
  await shot("lihat-right");
  await button("Lanjut").click();

  await check("Namai: a wrong pill shows Belum tepat and does not move the definition", async () => {
    const def = page.locator(".lk11-def");
    const pageY = () => def.evaluate((el) => Math.round(el.getBoundingClientRect().top + window.scrollY));
    await page.waitForTimeout(800); // let the screen settle after the previous screen's scroll
    const y0 = await pageY();
    const text = await def.innerText();
    const wrong = text.startsWith("Tabel yang") ? "Interoperabilitas data" : "Tabel rapi";
    await cell(wrong).click();
    await expect(slot.getByText("Belum tepat. Coba lagi.")).toBeVisible();
    { const y1 = await pageY(); expect(y1, `def moved ${y0} -> ${y1}`).toBe(y0); }
  });
  step("first definition by a real mouse drag onto the blank");
  {
    const text = await page.locator(".lk11-def").innerText();
    const right = text.startsWith("Tabel yang") ? "Tabel rapi" : "Interoperabilitas data";
    const pill = await cell(right).boundingBox();
    const blank = await page.locator(".lk-blank").boundingBox();
    await page.mouse.move(pill.x + pill.width / 2, pill.y + pill.height / 2);
    await page.mouse.down();
    await page.mouse.move(blank.x + blank.width / 2, blank.y + blank.height / 2, { steps: 12 });
    await page.mouse.up();
    await check("Namai: the drop names the definition", async () => {
      await expect(slot.getByText(`Tepat! Ini definisi ${right}.`)).toBeVisible();
      await expect(page.locator(".lk-blank")).toHaveAttribute("data-state", "right");
      await expect(button("Berikutnya")).toBeVisible();
    });
    await shot("namai-right-drop");
    await button("Berikutnya").click();
  }
  step("name the second definition by tap");
  {
    const text = await page.locator(".lk11-def").innerText();
    const right = text.startsWith("Tabel yang") ? "Tabel rapi" : "Interoperabilitas data";
    await cell(right).click();
    await button("Lihat ringkasan").click();
  }
  await check("Namai: both terms are shown with their definitions", async () => {
    await expect(page.getByRole("heading", { name: "Tabel rapi" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Interoperabilitas data" })).toBeVisible();
    await expect(button("Lanjut")).toBeEnabled();
  });
  await shot("namai");
  await button("Lanjut").click();

  await check("Simpan: Kembali and the finish button sit in the dock", async () => {
    await expect(button("Kembali")).toBeVisible();
    await expect(button("Selesai")).toBeVisible();
    await expect(page.getByText("Satu sel, satu nilai", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("Kamu baru belajar: tabel rapi, dan interoperabilitas data.")).toBeVisible();
  });
  await snap("simpan");
  await shot("simpan");

  step("save the Langkah");
  await check("Selesai saves and the dock links onward", async () => {
    await button("Selesai").click();
    await expect(page.getByText("Tersimpan di Pustaka.")).toBeVisible();
    await expect(dock.getByRole("link", { name: /^(Lanjut: |Kembali ke Beranda)/ })).toBeVisible();
  });
  await shot("simpan-saved");
  const after = await db("select count(*)::int as n from step_completions");
  if (after[0].n !== before[0].n + 1) failures.push(`step_completions ${before[0].n} -> ${after[0].n}, expected exactly one new row`);

  step("Pustaka shows the takeaway");
  await check("Pustaka card", async () => {
    await page.getByRole("link", { name: "Buka Pustaka" }).click();
    await expect(page).toHaveURL(/\/pustaka/);
    await expect(page.getByRole("link", { name: "Buka lagi: Satu sel, satu nilai" })).toBeVisible();
  });

  if (failures.length) throw new Error(`${failures.length} check(s) failed:\n- ${failures.join("\n- ")}`);
}
