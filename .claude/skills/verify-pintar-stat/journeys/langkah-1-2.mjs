// Langkah 1.2 "Satuan yang sama" end to end (L-28): Belajar opens it, every screen is worked with real input
// (a wrong case that comes back once, wrong options on both Lihat beats, a real mouse drag for the first Namai pill), and saving ends on Pustaka.
// Each check records a failure and the journey goes on, so one run shows every red check; it fails at the end if any check failed.
// Needs `up --state course-done`: 1.2 is already done, so saving adds no row: Rahmi's completion row for it must exist and the count must not drop.
export default async function langkah12({ page, expect, step, shot, snap, db }) {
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
  const option = (name) => page.getByRole("button", { name, exact: true });
  const total = page.locator("[data-total]");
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
  const barWidth = async (name) => {
    const row = bars.filter({ hasText: name });
    return (await row.locator(".lk12-bar").boundingBox()).width;
  };
  const completions = () =>
    db("select count(*)::int as n from step_completions sc join course_steps cs on cs.id = sc.step_id where cs.name = 'Satuan yang sama'");

  // The first 48px of the first option sit above the dock without scrolling (page scrolled to the top).
  async function optionsAboveDock() {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
    const box = await page.locator(".lk12-opt").first().boundingBox();
    const dockBox = await dock.boundingBox();
    if (!box || box.y + Math.min(box.height, 48) > dockBox.y) {
      throw new Error(`options start at y=${Math.round(box?.y ?? -1)}, dock top is ${Math.round(dockBox.y)}`);
    }
  }
  // The highlighted row uses the one accent wash, not the illustration orange.
  async function rowIsWashSky() {
    const [bg, wash] = await page.evaluate(() => {
      const cell = document.querySelector("tr[data-odd] > th");
      const probe = document.createElement("i");
      probe.style.background = "var(--wash-sky)";
      document.body.append(probe);
      const expected = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return [getComputedStyle(cell).backgroundColor, expected];
    });
    expect(bg).toBe(wash);
  }
  const caseQuestion = { A: "Berapa nilai yang benar untuk sel Pauh Duo?", C: "Berapa nilai yang benar untuk sel Sangir Balai Janggo?", B: "Satu lagi, dari kesehatan: berapa nilai yang benar untuk sel Pauh Duo?" };
  await page.emulateMedia({ reducedMotion: "reduce" });
  const totalsAfterA = [];

  const before = await db("select count(*)::int as n from step_completions");
  const rowBefore = await completions();
  if (rowBefore[0].n !== 1) failures.push(`course-done should hold one completion row for 1.2, found ${rowBefore[0].n}`);

  step("Belajar lists 1.2 as a link");
  await check("Belajar: Satuan yang sama opens the Langkah", async () => {
    await page.goto("/belajar");
    const row = page.getByRole("link", { name: /Satuan yang sama/ });
    await expect(row).toBeVisible();
    await row.click();
    await expect(page).toHaveURL(/\/belajar\/kelas-1\/langkah-2/);
  });
  await page.goto("/belajar/kelas-1/langkah-2");
  await check("Kasus opens with the intro dialog", async () => {
    await expect(intro).toBeVisible();
  });
  await closeIntro();

  await check("Kasus: the sheet totals 457.052,6, seven bars, Pauh Duo is a sliver, Lanjut waits", async () => {
    await expect(taskLine).toHaveText("Menurut grafik ini, Pauh Duo hampir tidak punya jalan kabupaten yang baik. Apa yang paling mungkin terjadi?");
    await expect(page.getByText("Panjang jalan kabupaten kondisi baik menurut kecamatan, 2025")).toBeVisible();
    await expect(total).toHaveText("457.052,6");
    await expect(bars).toHaveCount(7);
    expect(await barWidth("Pauh Duo")).toBeLessThan(6);
    expect(await barWidth("Sangir Batang Hari")).toBeGreaterThan(50);
    await expect(page.getByText("Angka contoh")).toBeVisible();
    await expect(button("Lanjut")).toBeDisabled();
  });
  await shot("kasus");
  await check("Kasus: options sit above the dock", optionsAboveDock);
  await check("Kasus: any guess is accepted and the result names the unit", async () => {
    await option("Jalannya memang pendek sekali").click();
    await expect(slot.getByText(/ditulis dalam kilometer, sedangkan kolom ini meter/)).toBeVisible();
    await inView(slot.locator(".lk-feedback"));
    await expect(button("Lanjut")).toBeEnabled();
  });
  await shot("kasus-answered");
  await button("Lanjut").click();
  await closeIntro();

  // Coba: A and C come in either order, B (the health table) is last. Each of the first case and B are missed once on purpose,
  // so it comes back once before the health case; the other of A and C is answered right at once.
  const order = [];
  const caseNote = async () => {
    for (const [id, text] of [["A", "Catatan operator: Pauh Duo 52,6 km"], ["C", "Catatan operator: Sangir Balai Janggo 0,8 km"], ["B", "Catatan operator: Pauh Duo 850 m"]]) {
      if (await page.getByText(text).isVisible()) return id;
    }
    return null;
  };
  const wrongOf = { A: "52,6", C: "800", B: "850" };
  const rightOf = { A: "52.600", C: "0,8", B: "0,85" };
  const wrongLine = {
    A: "Itu terbaca 52,6 meter. Batang Pauh Duo tetap hampir hilang dan total kurang sekitar 52,5 km.",
    C: "Itu terbaca 800 km, lebih panjang dari ketiga kecamatan lain digabung (29,9 km).",
    B: "Itu terbaca 850 km, ratusan kali lebih jauh dari kecamatan lain; Pauh Duo tampak paling terpencil.",
  };

  await check("Coba: the first case is A or C, with its table, its note and three options", async () => {
    const id = await caseNote();
    expect(["A", "C"]).toContain(id);
    order.push(id);
    await expect(taskLine).toHaveText(caseQuestion[id]);
    await expect(page.locator(".lk12-opt")).toHaveCount(3);
    await expect(page.locator("tr[data-odd]")).toHaveCount(1);
    await expect(button("Berikutnya")).toBeDisabled();
  });
  await check("Coba: the first case's options sit above the dock", optionsAboveDock);
  await check("Coba: the highlighted row uses the accent wash, not orange", rowIsWashSky);
  await shot("coba-first");
  await check("Coba: a wrong option names the consequence, locks the case and the right option stays unmarked", async () => {
    const id = order[0];
    await option(wrongOf[id]).click();
    await expect(slot.getByText("Belum tepat.")).toBeVisible();
    await slot.getByRole("button", { name: "Kenapa?" }).click();
    await expect(slot).toContainText(wrongLine[id]);
    await expect(option(wrongOf[id])).toHaveAttribute("data-state", "wrong");
    await option(rightOf[id]).click({ force: true });
    await expect(option(rightOf[id])).not.toHaveAttribute("data-state", "right");
    await inView(slot.locator(".lk-feedback"));
    await expect(button("Berikutnya")).toBeEnabled();
  });
  await shot("coba-first-wrong");
  await button("Berikutnya").click();

  await check("Coba: the second case's options sit above the dock", optionsAboveDock);
  await check("Coba: the other of A and C comes next and a right option turns green with its reason", async () => {
    const id = await caseNote();
    expect(["A", "C"]).toContain(id);
    expect(id).not.toBe(order[0]);
    order.push(id);
    await expect(taskLine).toHaveText(caseQuestion[id]);
    if (id === "A") expect(await barWidth("Pauh Duo")).toBeLessThan(6);
    await option(rightOf[id]).click();
    await expect(slot.getByText("Tepat!")).toBeVisible();
    if (id === "A") totalsAfterA.push(await total.innerText());
    await expect(option(rightOf[id])).toHaveAttribute("data-state", "right");
    if (id === "A") {
      await expect.poll(() => barWidth("Pauh Duo")).toBeGreaterThan(50);
    }
    await slot.getByRole("button", { name: "Kenapa?" }).click();
    await expect(slot).toContainText(id === "A" ? "52,6 km sama dengan 52.600 m." : "tidak perlu diubah");
    await inView(slot.locator(".lk-feedback"));
  });
  await shot("coba-second-right");
  await button("Berikutnya").click();

  await check("Coba: the missed case returns once, whole, and a right answer is accepted", async () => {
    expect(await caseNote()).toBe(order[0]);
    await expect(page.locator(".lk12-opt")).toHaveCount(3);
    await expect(slot.getByText("Belum tepat.")).toBeHidden();
    await option(rightOf[order[0]]).click();
    await expect(slot.getByText("Tepat!")).toBeVisible();
    if (order[0] === "A") totalsAfterA.push(await total.innerText());
    await expect(button("Berikutnya")).toBeEnabled();
  });
  await check("Coba: after case A the Total is a placeholder, not the stale sum", async () => {
    expect(totalsAfterA.length).toBeGreaterThan(0);
    for (const t of totalsAfterA) expect(t).toBe("...");
  });
  await shot("coba-return-right");
  await button("Berikutnya").click();

  await check("Coba: the health case's options sit above the dock", optionsAboveDock);
  await check("Coba: the health case is last, missed once", async () => {
    expect(await caseNote()).toBe("B");
    await expect(taskLine).toHaveText(caseQuestion.B);
    await expect(page.getByText("Jarak rata-rata rumah ke Puskesmas menurut kecamatan (km)")).toBeVisible();
    await expect(bars).toHaveCount(0);
    await option("850.000").click();
    await slot.getByRole("button", { name: "Kenapa?" }).click();
    await expect(slot).toContainText("Itu 850.000 km: angkanya malah diperbesar seribu kali.");
    await expect(slot.getByText(/muncul sekali lagi nanti/)).toBeVisible();
  });
  await shot("coba-b-wrong");
  await button("Berikutnya").click();

  await check("Coba: the health case returns once and the right answer says Lanjut", async () => {
    expect(await caseNote()).toBe("B");
    await option("0,85").click();
    await expect(slot.getByText("Tepat!")).toBeVisible();
    await expect(button("Lanjut")).toBeEnabled();
  });
  await shot("coba-b-right");
  await button("Lanjut").click();

  await check("Lihat beat 1: the sheet shows Pauh Duo as 52.600, the total still 457.052,6, Lanjut waits", async () => {
    await expect(taskLine).toHaveText("Setelah Pauh Duo dibetulkan menjadi 52.600, berapa total panjang jalan baik?");
    await expect(page.getByRole("cell", { name: "52.600", exact: true })).toBeVisible();
    await expect(total).toHaveText("...");
    await expect(bars).toHaveCount(7);
    expect(await barWidth("Pauh Duo")).toBeGreaterThan(50);
    await expect(button("Lanjut")).toBeDisabled();
  });
  await check("Lihat beat 1: options sit above the dock", optionsAboveDock);
  await shot("lihat-1");
  await check("Lihat beat 1: wrong options name their cause, the right one counts the total up to 509.600", async () => {
    await option("457.052,6").click();
    await slot.getByRole("button", { name: "Kenapa?" }).click();
    await expect(slot).toContainText("Itu total sebelum dibetulkan");
    await option("509.652,6").click();
    await slot.getByRole("button", { name: "Kenapa?" }).click();
    await expect(slot).toContainText("Pauh Duo terhitung dua kali");
    await expect(option("457.052,6")).toHaveAttribute("data-state", "wrong");
    await option("509.600").click();
    await expect(slot.getByText("Tepat! Satu sel dengan satuan lain membuat Pauh Duo hampir hilang dari grafik dan total kurang sekitar 52 km.")).toBeVisible();
    // Reduced motion (set before the first load): the total jumps to the end value instead of counting up.
    await expect(total).toHaveText("509.600", { timeout: 150 });
    await expect(button("Lanjut")).toHaveCount(0);
    await expect(button("Berikutnya")).toBeEnabled();
    await inView(slot.locator(".lk-feedback"));
  });
  await shot("lihat-1-right");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await button("Berikutnya").click();
  await check("Lihat beat 2: a new beat starts at the top of the page", async () => {
    await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 1000 }).toBe(0);
  });
  await check("Lihat beat 2: options sit above the dock", optionsAboveDock);

  await check("Lihat beat 2: wrong options name their cause, the right one turns the column into km with the same bars", async () => {
    await expect(taskLine).toHaveText("Kabid minta tabel ini ditulis dalam km. Apa yang harus berubah?");
    const before = await barWidth("Sangir Jujuan");
    await option("Hanya judul kolomnya, jadi (km)").click();
    await slot.getByRole("button", { name: "Kenapa?" }).click();
    await expect(slot).toContainText("Sangir akan tertulis 118.400 km");
    await option("Hanya angka Pauh Duo").click();
    await slot.getByRole("button", { name: "Kenapa?" }).click();
    await expect(slot).toContainText("satuannya kembali campur");
    await expect(button("Lanjut")).toBeDisabled();
    await option("Semua angka dibagi 1.000 dan judul kolomnya jadi (km)").click();
    await expect(slot.getByText("Tepat!")).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Panjang (km)" })).toBeVisible();
    await expect(total).toHaveText("509,6");
    await expect(page.getByRole("cell", { name: "118,4", exact: true })).toBeVisible();
    expect(Math.abs((await barWidth("Sangir Jujuan")) - before)).toBeLessThan(1);
    await expect(button("Lanjut")).toBeEnabled();
  });
  await shot("lihat-2-right");
  await button("Lanjut").click();

  await check("Namai: a wrong pill shows Belum tepat and does not move the definition", async () => {
    const def = page.locator(".lk12-def");
    const pageY = () => def.evaluate((el) => Math.round(el.getBoundingClientRect().top + window.scrollY));
    await page.waitForTimeout(800); // let the screen settle after the previous screen's scroll
    const y0 = await pageY();
    const text = await def.innerText();
    const wrong = text.startsWith("Besaran") ? "Ukuran" : "Satuan";
    await option(wrong).click();
    await expect(slot.getByText("Belum tepat. Coba lagi.")).toBeVisible();
    { const y1 = await pageY(); expect(y1, `def moved ${y0} -> ${y1}`).toBe(y0); }
    await slot.getByRole("button", { name: "Kenapa?" }).click();
    await expect(slot).toContainText(text.startsWith("Besaran") ? "Itu menyebut unit pengukurannya" : "Itu menyebut besaran standar");
  });
  step("first definition by a real mouse drag onto the blank");
  {
    const text = await page.locator(".lk12-def").innerText();
    const right = text.startsWith("Besaran") ? "Satuan" : "Ukuran";
    const pill = await option(right).boundingBox();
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
    const text = await page.locator(".lk12-def").innerText();
    const right = text.startsWith("Besaran") ? "Satuan" : "Ukuran";
    await option(right).click();
    await button("Lihat ringkasan").click();
  }
  await check("Namai: both terms are shown with their definitions", async () => {
    await expect(page.getByRole("heading", { name: "Satuan", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Ukuran", exact: true })).toBeVisible();
    await expect(button("Lanjut")).toBeEnabled();
  });
  await shot("namai");
  await button("Lanjut").click();

  await check("Simpan: Kembali and the finish button sit in the dock with the takeaway", async () => {
    await expect(button("Kembali")).toBeVisible();
    await expect(button("Selesai")).toBeVisible();
    await expect(page.getByText("Satuan yang sama", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("Satu kolom, satu satuan, tertulis di judul kolom. Ubah dulu baris yang satuannya beda sebelum menjumlah.")).toBeVisible();
    await expect(page.getByText("Kamu baru belajar: satuan dan ukuran, serta bahwa 52,6 km sama dengan 52.600 m.")).toBeVisible();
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
  const rowAfter = await completions();
  if (after[0].n < before[0].n) failures.push(`step_completions dropped ${before[0].n} -> ${after[0].n}`);
  if (rowAfter[0].n !== 1) failures.push(`expected exactly one completion row for 1.2 after saving, found ${rowAfter[0].n}`);

  step("Pustaka shows the takeaway");
  await check("Pustaka card", async () => {
    await page.getByRole("link", { name: "Buka Pustaka" }).click();
    await expect(page).toHaveURL(/\/pustaka/);
    await expect(page.getByRole("link", { name: "Buka lagi: Satuan yang sama" })).toBeVisible();
  });

  if (failures.length) throw new Error(`${failures.length} check(s) failed:\n- ${failures.join("\n- ")}`);
}
