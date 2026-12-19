// Langkah 1.3 "Satu nama untuk satu wilayah" end to end (L-29): Belajar opens it, every screen is worked with real input
// (a wrong code that returns once, a missed transfer item, wrong choices on Lihat, a real mouse drag for the first Namai pill), and saving ends on Pustaka.
// Each check records a failure and the journey goes on, so one run shows every red check; it fails at the end if any check failed.
// Needs `up --state course-done`: 1.3 is already done, so saving adds no row: Rahmi's completion row for it must exist and the count must not drop.
export default async function langkah13({ page, expect, step, shot, snap, db }) {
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
    const row = bars.filter({ has: page.locator(".lk13-name", { hasText: new RegExp(`^${name}$`) }) });
    return (await row.locator(".lk13-bar").boundingBox()).width;
  };
  const completions = () =>
    db("select count(*)::int as n from step_completions sc join course_steps cs on cs.id = sc.step_id where cs.name = 'Satu nama untuk satu wilayah'");

  // The highlighted row uses the one accent wash, not the illustration orange.
  async function rowIsWashSky() {
    const [bg, wash] = await page.evaluate(() => {
      const cell = document.querySelector("tr[data-current] > th");
      const probe = document.createElement("i");
      probe.style.background = "var(--wash-sky)";
      document.body.append(probe);
      const expected = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return [getComputedStyle(cell).backgroundColor, expected];
    });
    expect(bg).toBe(wash);
  }

  const before = await db("select count(*)::int as n from step_completions");
  const rowBefore = await completions();
  if (rowBefore[0].n !== 1) failures.push(`course-done should hold one completion row for 1.3, found ${rowBefore[0].n}`);

  step("Belajar lists 1.3 as a link");
  await check("Belajar: Satu nama untuk satu wilayah opens the Langkah", async () => {
    await page.goto("/belajar");
    const row = page.getByRole("link", { name: /Satu nama untuk satu wilayah/ });
    await expect(row).toBeVisible();
    await row.click();
    await expect(page).toHaveURL(/\/belajar\/kelas-1\/langkah-3/);
  });
  await page.goto("/belajar/kelas-1/langkah-3");
  await check("Kasus opens with the intro dialog", async () => {
    await expect(intro).toBeVisible();
  });
  await closeIntro();

  await check("Kasus: the sheet totals 555, six bars, the choices are in reach, Lanjut waits", async () => {
    await expect(page.getByText("Penerima bantuan sembako (keluarga), laporan operator, Desember")).toBeVisible();
    await expect(page.locator("[data-total]")).toHaveText("555");
    await expect(bars).toHaveCount(6);
    await expect(bars.first()).toContainText("Sungai Pagu");
    await expect(page.getByText("Angka contoh").first()).toBeVisible();
    await inView(option("Tidak, ada yang sama"));
    await expect(button("Lanjut")).toBeDisabled();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
  });
  await check("Kasus: the instruction is one sentence and the counts sit in a material line above the chart", async () => {
    await expect(taskLine).toHaveText("Apakah keenam batang ini keenam kecamatan yang berbeda?");
    await expect(page.locator(".lk13-situation")).toHaveText("Grafik ini punya enam batang, dan kabupaten punya tujuh kecamatan.");
  });
  await shot("kasus");
  await check("Kasus: any guess is accepted and the result says Sangir appears three times", async () => {
    await option("Ya, enam kecamatan berbeda").click();
    await expect(slot.getByText(/Sangir muncul tiga kali: 'Sangir', 'Kec. Sangir' dan 'SANGIR'/)).toBeVisible();
    await expect(slot).toContainText("Tabel tidak bisa menggabungkannya otomatis.");
    await inView(slot.locator(".lk-feedback"));
    await expect(button("Lanjut")).toBeEnabled();
  });
  await shot("kasus-answered");
  await button("Lanjut").click();
  await closeIntro();

  // Coba: six written names in a shuffled order, then the health table in its fixed order. The first name is missed once and
  // returns once before the health table; the first health name is missed once and returns at the end of that table.
  const CODE_OF = {
    Sangir: "13.11.01",
    "Kec. Sangir": "13.11.01",
    SANGIR: "13.11.01",
    "Sangir Jujuan": "13.11.04",
    "Pauh Duo": "13.11.06",
    "Sungai Pagu": "13.11.02",
    "Kec. Sungai Pagu": "13.11.02",
    "Sangir Batang Hari": "13.11.05",
    "PAUH DUO": "13.11.06",
  };
  const WRONG_CODE_OF = { Sangir: "13.11.04", "Kec. Sungai Pagu": "13.11.01" };
  const CODE_NAMES = {
    "13.11.01": "Sangir",
    "13.11.02": "Sungai Pagu",
    "13.11.03": "Koto Parik Gadang Diateh",
    "13.11.04": "Sangir Jujuan",
    "13.11.05": "Sangir Batang Hari",
    "13.11.06": "Pauh Duo",
    "13.11.07": "Sangir Balai Janggo",
  };
  const pill = (code) => option(`${code} ${CODE_NAMES[code]}`);
  const TRANSFER = ["Kec. Sungai Pagu", "Sangir Batang Hari", "PAUH DUO"];
  const MAIN_NAMES = ["Sangir", "Kec. Sangir", "SANGIR", "Sangir Jujuan", "Pauh Duo", "Sungai Pagu"];
  const itemName = () => page.locator(".lk13-item-name").innerText();

  await check("Coba: the first name is one of the six, its number shows, the seven codes are in reach", async () => {
    await expect(taskLine).toHaveText("Beri tiap tulisan nama wilayahnya kode yang benar.");
    expect(MAIN_NAMES).toContain(await itemName());
    await expect(page.locator(".lk13-code")).toHaveCount(7);
    await inView(pill("13.11.07"));
    await expect(button("Berikutnya")).toBeDisabled();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
  });
  await check("Coba: the highlighted row uses the accent wash, not orange", rowIsWashSky);
  await shot("coba-first");

  const seen = [];
  const wrongLines = [];
  let missedMain = false;
  let missedTransfer = false;
  for (let i = 0; i < 14; i++) {
    const name = await itemName();
    seen.push(name);
    const right = CODE_OF[name];
    const missNow = (i === 0 && !missedMain) || (name === "Kec. Sungai Pagu" && !missedTransfer);
    if (missNow) {
      const wrong = WRONG_CODE_OF[name] ?? (right === "13.11.01" ? "13.11.04" : "13.11.01");
      if (i === 0) missedMain = true;
      else missedTransfer = true;
      await check(`Coba: ${name} given a wrong code names the consequence and locks the item`, async () => {
        await pill(wrong).click();
        await expect(slot.getByText(/Belum tepat\./)).toBeVisible();
        await slot.getByRole("button", { name: "Kenapa?" }).click();
        await expect(slot.locator(".lk-feedback-text")).toContainText(/ke kecamatan yang salah|terhitung di Sangir|ikut dihitung/);
        wrongLines.push({ name, right, text: await slot.locator(".lk-feedback-text").innerText() });
        await expect(pill(wrong)).toHaveAttribute("data-state", "wrong");
        await pill(right).click({ force: true });
        await expect(pill(right)).not.toHaveAttribute("data-state", "right");
        await inView(slot.locator(".lk-feedback"));
        await expect(button("Berikutnya")).toBeEnabled();
      });
      if (i === 0) await shot("coba-first-wrong");
    } else {
      await check(`Coba: ${name} given its code turns green with its reason and fills the sheet row`, async () => {
        await pill(right).click();
        await expect(slot.getByText("Tepat!")).toBeVisible();
        await expect(pill(right)).toHaveAttribute("data-state", "right");
        await slot.getByRole("button", { name: "Kenapa?" }).click();
        await expect(slot.locator(".lk-feedback-text")).toContainText(/\d/);
        await expect(page.locator("tr[data-current]").getByRole("cell", { name: right, exact: true })).toBeVisible();
        await inView(slot.locator(".lk-feedback"));
      });
      if (i === 1) await shot("coba-right");
    }
    if ((await button("Lanjut").count()) > 0) {
      await button("Lanjut").click();
      break;
    }
    await button("Berikutnya").click();
  }
  await check("Coba: a wrong code's line does not state the right code", async () => {
    expect(wrongLines.length).toBe(2);
    for (const w of wrongLines) expect(w.text, `${w.name}: ${w.text}`).not.toContain(w.right);
  });
  await check("Coba: six names, the missed first returns once, then the health table in order with its missed item last", async () => {
    expect(seen.slice(0, 7).filter((n, idx) => seen.indexOf(n) !== idx)).toEqual([seen[0]]);
    expect(new Set(seen.slice(0, 7)).size).toBe(6);
    expect(seen.slice(0, 7).every((n) => MAIN_NAMES.includes(n))).toBe(true);
    expect(seen.slice(7)).toEqual([...TRANSFER, "Kec. Sungai Pagu"]);
  });

  await check("Lihat: the sheet keeps its Kode column, six bars, Lanjut waits", async () => {
    await expect(taskLine).toHaveText("Kalau tiga tulisan Sangir digabung, kecamatan mana yang paling banyak penerimanya?");
    await expect(bars).toHaveCount(6);
    await expect(page.locator("[data-total]")).toHaveText("555");
    await expect(button("Lanjut")).toBeDisabled();
    await inView(option("Sangir, 245"));
  });
  await shot("lihat");
  let sangirBefore = 0;
  let reason205 = "";
  await check("Lihat: wrong choices name their cause, the right one merges the three Sangir bars into 245", async () => {
    sangirBefore = await barWidth("Sangir");
    await option("Sangir, 205").click();
    await slot.getByRole("button", { name: "Kenapa?" }).click();
    reason205 = await slot.innerText();
    await option("Sungai Pagu, 150").click();
    await slot.getByRole("button", { name: "Kenapa?" }).click();
    await expect(slot).toContainText("Itu peringkat tadi, saat Sangir terpecah menjadi tiga batang.");
    await expect(option("Sangir, 205")).toHaveAttribute("data-state", "wrong");
    await expect(button("Lanjut")).toBeDisabled();
    await option("Sangir, 245").click();
    await expect(slot.getByText("Tepat! Jumlah seluruhnya tetap 555, tapi gambaran tiap kecamatan berubah total.")).toBeVisible();
    await expect(bars).toHaveCount(4);
    await expect(bars.nth(0)).toContainText("Sangir");
    await expect(bars.nth(0)).toContainText("245");
    await expect(bars.nth(1)).toContainText("Sungai Pagu");
    await expect(bars.nth(2)).toContainText("Pauh Duo");
    await expect(bars.nth(3)).toContainText("Sangir Jujuan");
    await expect.poll(() => barWidth("Sangir")).toBeGreaterThan(sangirBefore * 1.5);
    await expect(page.locator("[data-total]")).toHaveText("555");
    await inView(slot.locator(".lk-feedback"));
    await expect(button("Lanjut")).toBeEnabled();
  });
  await check("Lihat: the wrong 205 does not lead to 245", async () => {
    expect(reason205).toContain("Itu belum semua tulisan Sangir yang ada di tabel.");
    expect(reason205).not.toContain("245");
  });
  await shot("lihat-right");
  await button("Lanjut").click();

  const def = page.locator(".lk13-def");
  const rightTerm = async () => ((await def.innerText()).startsWith("Tanda berisi") ? "Kode referensi" : "Data induk");
  const wrongTerm = async () => ((await rightTerm()) === "Kode referensi" ? "Data induk" : "Kode referensi");
  await check("Namai: a wrong pill shows Belum tepat and does not move the definition", async () => {
    await expect(taskLine).toHaveText("Seret istilah yang pas ke titik-titik.");
    const y0 = (await def.boundingBox()).y;
    const first = await rightTerm();
    await option(await wrongTerm()).click();
    await expect(slot.getByText("Belum tepat. Coba lagi.")).toBeVisible();
    await slot.getByRole("button", { name: "Kenapa?" }).click();
    await expect(slot).toContainText(
      first === "Kode referensi" ? "Itu data yang dipakai bersama, bukan tanda pengenalnya." : "Itu tanda pengenal yang unik, bukan data yang dipakai bersama.",
    );
    expect(Math.round((await def.boundingBox()).y)).toBe(Math.round(y0));
  });
  step("first definition by a real mouse drag onto the blank");
  {
    const right = await rightTerm();
    const p = await option(right).boundingBox();
    const blank = await page.locator(".lk-blank").boundingBox();
    await page.mouse.move(p.x + p.width / 2, p.y + p.height / 2);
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
    await option(await rightTerm()).click();
    await button("Lihat ringkasan").click();
  }
  await check("Namai: both terms are shown with their definitions", async () => {
    await expect(page.getByRole("heading", { name: "Kode referensi", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Data induk", exact: true })).toBeVisible();
    await expect(button("Lanjut")).toBeEnabled();
  });
  await shot("namai");
  await button("Lanjut").click();

  await check("Simpan: Kembali and the finish button sit in the dock with the takeaway", async () => {
    await expect(button("Kembali")).toBeVisible();
    await expect(button("Selesai")).toBeVisible();
    await expect(page.getByText("Satu nama untuk satu wilayah", { exact: true }).first()).toBeVisible();
    await expect(
      page.getByText(
        "Satu wilayah ditulis dengan satu kode resmi, bukan diketik bebas. Kode yang sama membuat tabel dari OPD mana pun bisa digabung tanpa salah hitung.",
      ),
    ).toBeVisible();
    await expect(page.getByText("Kamu baru belajar: kode referensi dan data induk, serta kode wilayah tiap kecamatan.")).toBeVisible();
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
  if (rowAfter[0].n !== 1) failures.push(`expected exactly one completion row for 1.3 after saving, found ${rowAfter[0].n}`);

  step("Pustaka shows the takeaway");
  await check("Pustaka card", async () => {
    await page.getByRole("link", { name: "Buka Pustaka" }).click();
    await expect(page).toHaveURL(/\/pustaka/);
    await expect(page.getByRole("link", { name: "Buka lagi: Satu nama untuk satu wilayah" })).toBeVisible();
  });

  if (failures.length) throw new Error(`${failures.length} check(s) failed:\n- ${failures.join("\n- ")}`);
}
