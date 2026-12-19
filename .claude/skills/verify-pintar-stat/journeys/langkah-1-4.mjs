// Langkah 1.4 "Tidak melapor bukan nol" end to end (L-30): Belajar opens it, every screen is worked with real input
// (a missed Coba case that returns once, a missed health case, wrong choices on both Lihat beats, a real mouse drag for the first Namai pill),
// and saving ends on Pustaka. Each check records a failure and the journey goes on, so one run shows every red check.
// Needs `up --state course-done`: 1.4 is already done, so saving adds no row: Rahmi's completion row for it must exist and the count must not drop.
export default async function langkah14({ page, expect, step, shot, snap, db }) {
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
  const button = (name) => dock.getByRole("button", { name, exact: true });
  const option = (name) => page.getByRole("button", { name, exact: true });
  const live = (key) => page.locator(`[data-live="${key}"]`);
  const cell = (ref) => page.locator(`[data-cell="${ref}"]`);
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
  const noOverflow = async () => {
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
  };
  const completions = () =>
    db("select count(*)::int as n from step_completions sc join course_steps cs on cs.id = sc.step_id where cs.name = 'Tidak melapor bukan nol'");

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
  if (rowBefore[0].n !== 1) failures.push(`course-done should hold one completion row for 1.4, found ${rowBefore[0].n}`);

  step("Belajar lists 1.4 as a link");
  await check("Belajar: Tidak melapor bukan nol opens the Langkah", async () => {
    await page.goto("/belajar");
    const row = page.getByRole("link", { name: /Tidak melapor bukan nol/ });
    await expect(row).toBeVisible();
    await row.click();
    await expect(page).toHaveURL(/\/belajar\/kelas-1\/langkah-4/);
  });
  await page.goto("/belajar/kelas-1/langkah-4");
  await check("Kasus opens with the intro dialog", async () => {
    await expect(intro).toBeVisible();
  });
  await closeIntro();

  const CHOICE_ZERO = "Ketik 0";
  const CHOICE_EMPTY = "Kosongkan, tulis alasannya di catatan";

  await check("Kasus: the sheet shows 0 in B5 with 1.880, 268,6 and 7 dari 7; the choices are in reach, Lanjut waits", async () => {
    await expect(page.getByText("Luas tanam padi menurut kecamatan, November (ha)")).toBeVisible();
    await expect(cell("B5")).toHaveText("0");
    await expect(live("total")).toHaveText("1.880");
    await expect(live("average")).toHaveText("268,6");
    await expect(live("reported")).toHaveText("7 dari 7");
    await expect(page.getByText("Angka contoh").first()).toBeVisible();
    await inView(option("Belum tahu, laporannya belum masuk"));
    await expect(button("Lanjut")).toBeDisabled();
    await noOverflow();
  });
  await check("Kasus: the instruction is one sentence and the story sits in a material card", async () => {
    await expect(taskLine).toHaveText("Apakah 0 itu berarti tidak ada sawah yang ditanam?");
    await expect(page.locator(".lk14-situation")).toHaveText("Penyuluh Sangir Batang Hari belum mengirim laporan. Operator mengetik 0 supaya tabelnya penuh.");
  });
  await shot("kasus");
  await check("Kasus: any guess is accepted and the result says it is not known yet", async () => {
    await option("Ya, tidak ada yang tanam").click();
    await expect(slot).toContainText("Belum tahu. Penyuluhnya belum melapor, jadi 0 itu hanya tebakan operator.");
    await expect(slot).toContainText("Rata-rata 268,6 dibagi 7 kecamatan, padahal baru 6 yang melapor.");
    await inView(slot.locator(".lk-feedback"));
    await expect(button("Lanjut")).toBeEnabled();
  });
  await shot("kasus-answered");
  await button("Lanjut").click();
  await closeIntro();

  // Coba: four cases shuffled, then the health case. The first case is missed once and returns once before the health case;
  // the health case is missed once and returns at the end.
  const ANSWER_OF = {
    "Laporan penyuluhnya belum sampai ke Dinas.": CHOICE_EMPTY,
    "Penyuluh melapor: tidak ada sawah yang ditanam padi bulan ini.": CHOICE_ZERO,
    "Penyuluh mengirim laporan, tetapi isian luas tanamnya tidak diisi dan tanpa keterangan.": CHOICE_EMPTY,
    "Penyuluh melapor: sawah terendam banjir, tidak ada yang ditanam.": CHOICE_ZERO,
    "Puskesmas Pauh Duo melapor: tidak ada persalinan bulan ini.": CHOICE_ZERO,
  };
  const HEALTH = "Puskesmas Pauh Duo melapor: tidak ada persalinan bulan ini.";
  const situation = async () => (await page.locator(".lk14-situation").innerText()).trim();
  const other = (c) => (c === CHOICE_ZERO ? CHOICE_EMPTY : CHOICE_ZERO);

  await check("Coba: the first case shows its table and situation, both choices are in reach", async () => {
    await expect(taskLine).toHaveText(/^Sel luas tanam .+ diisi apa\?$/);
    expect(Object.keys(ANSWER_OF)).toContain(await situation());
    expect(await situation()).not.toBe(HEALTH);
    await expect(page.getByText("Luas tanam padi menurut kecamatan, Desember (ha)")).toBeVisible();
    await inView(option(CHOICE_ZERO));
    await inView(option(CHOICE_EMPTY));
    await expect(button("Berikutnya")).toBeDisabled();
    await noOverflow();
  });
  await check("Coba: the options are not stretched to the column width on a desktop", async () => {
    if (page.viewportSize().width < 860) return;
    const box = await option(CHOICE_EMPTY).boundingBox();
    expect(box.width, `option is ${Math.round(box.width)}px wide`).toBeLessThan(480);
  });
  await check("Coba: the highlighted row uses the accent wash, not orange", rowIsWashSky);
  await shot("coba-first");

  const seen = [];
  let missedMain = false;
  let missedHealth = false;
  for (let i = 0; i < 10; i++) {
    const s = await situation();
    seen.push(s);
    const right = ANSWER_OF[s];
    const missNow = (i === 0 && !missedMain) || (s === HEALTH && !missedHealth);
    if (missNow) {
      if (i === 0) missedMain = true;
      else missedHealth = true;
      await check(`Coba: "${s}" given the wrong choice names the consequence and locks the case`, async () => {
        await option(other(right)).click();
        await expect(slot.getByText(/Belum tepat\./)).toBeVisible();
        await slot.getByRole("button", { name: "Kenapa?" }).click();
        await expect(slot.locator(".lk-feedback-text")).toContainText(/tabel|Mengetik 0|Dikosongkan/);
        await expect(option(other(right))).toHaveAttribute("data-state", "wrong");
        await option(right).click({ force: true });
        await expect(option(right)).not.toHaveAttribute("data-state", "right");
        await inView(slot.locator(".lk-feedback"));
        await expect(button("Berikutnya")).toBeEnabled();
      });
      if (i === 0) await shot("coba-first-wrong");
    } else {
      await check(`Coba: "${s}" given the right choice turns green with its reason`, async () => {
        await option(right).click();
        await expect(slot.getByText("Tepat!")).toBeVisible();
        await expect(option(right)).toHaveAttribute("data-state", "right");
        await slot.getByRole("button", { name: "Kenapa?" }).click();
        await expect(slot.locator(".lk-feedback-text")).toContainText(/sudah melapor|Dengan 0|tidak menulis angka/);
        await inView(slot.locator(".lk-feedback"));
      });
      if (right === CHOICE_EMPTY) {
        await check(`Coba: "${s}" solved with an empty cell shows belum lapor in the Catatan column`, async () => {
          await expect(page.getByRole("columnheader", { name: "Catatan" })).toBeVisible();
          await expect(page.locator("tr[data-current] td[data-cell^='C']")).toHaveText("belum lapor");
        });
      }
      if (i === 1) await shot("coba-right");
    }
    if ((await button("Lanjut").count()) > 0) {
      await button("Lanjut").click();
      break;
    }
    await button("Berikutnya").click();
  }
  await check("Coba: four cases, the missed first returns once, then the health case with its miss last", async () => {
    expect(seen.slice(0, 5).filter((n, idx) => seen.indexOf(n) !== idx)).toEqual([seen[0]]);
    expect(new Set(seen.slice(0, 5)).size).toBe(4);
    expect(seen.slice(0, 5).includes(HEALTH)).toBe(false);
    expect(seen.slice(5)).toEqual([HEALTH, HEALTH]);
  });

  await check("Lihat beat 1: B5 is empty with its note, 6 dari 7, the average is hidden, Lanjut waits", async () => {
    await expect(taskLine).toHaveText("Sangir Batang Hari dikosongkan. Berapa rata-rata luas tanam per kecamatan yang sudah melapor?");
    await expect(cell("B5")).toHaveText("");
    await expect(cell("C5")).toHaveText("belum lapor");
    await expect(live("reported")).toHaveText("6 dari 7");
    await expect(live("average")).toHaveText("?");
    await inView(option("376,0"));
    await expect(dock.getByRole("button", { name: /^(Berikutnya|Lanjut)$/ })).toBeDisabled();
    await noOverflow();
  });
  await shot("lihat-1");
  const reasons = [];
  await check("Lihat beat 1: wrong choices name their cause, the right one moves the average to 313,3", async () => {
    await option("268,6").click();
    await slot.getByRole("button", { name: "Kenapa?" }).click();
    reasons.push(await slot.innerText());
    await expect(slot).toContainText("Itu rata-rata dengan 0 tadi, dibagi 7. Sekarang yang melapor hanya sebagian.");
    await option("376,0").click();
    await slot.getByRole("button", { name: "Kenapa?" }).click();
    await expect(slot).toContainText("Itu membagi dengan 5. Hitung lagi berapa kecamatan yang sudah melapor.");
    await expect(option("268,6")).toHaveAttribute("data-state", "wrong");
    await option("313,3").click();
    await expect(slot).toContainText("Tepat! Angka 0 berkata 'tidak ada yang tanam'. Sel kosong berkata 'belum tahu'. Itu dua hal berbeda.");
    await expect(live("average")).toHaveText("313,3");
    await expect(live("total")).toHaveText("1.880");
    await expect(page.getByText("dari 6 kecamatan")).toBeVisible();
    await inView(slot.locator(".lk-feedback"));
    await expect(button("Berikutnya")).toBeEnabled();
  });
  await shot("lihat-1-right");
  await button("Berikutnya").click();

  await check("Lihat beat 2: the slip shows 190 ha, the total is hidden, Lanjut waits", async () => {
    await expect(taskLine).toHaveText("Setelah angka itu diisi, berapa total luas tanam?");
    await expect(page.getByText("Sangir Batang Hari, November: 190 ha.")).toBeVisible();
    await expect(live("total")).toHaveText("?");
    await inView(option("2.260"));
    await expect(dock.getByRole("button", { name: /^(Berikutnya|Lanjut)$/ })).toBeDisabled();
  });
  await shot("lihat-2");
  await check("Lihat beat 2: wrong choices name their cause, the right one fills B5 and moves the cells", async () => {
    await option("1.880").click();
    await slot.getByRole("button", { name: "Kenapa?" }).click();
    reasons.push(await slot.innerText());
    await expect(slot).toContainText("Itu total saat 0 masih dihitung.");
    await option("2.260").click();
    await slot.getByRole("button", { name: "Kenapa?" }).click();
    reasons.push(await slot.innerText());
    await expect(slot).toContainText("Itu menjumlah 190 dua kali.");
    await expect(button("Lanjut")).toBeDisabled();
    await option("2.070").click();
    await expect(cell("B5")).toHaveText("190");
    await expect(live("total")).toHaveText("2.070");
    await expect(live("average")).toHaveText("295,7");
    await expect(live("reported")).toHaveText("7 dari 7");
    await expect(page.getByText("Dengan 0 tadi, total kurang 190 ha.")).toBeVisible();
    await inView(slot.locator(".lk-feedback"));
    await expect(button("Lanjut")).toBeEnabled();
  });
  await check("Lihat: the wrong reasons do not show the sums", async () => {
    expect(reasons.length).toBe(3);
    for (const r of reasons) expect(r, r).not.toMatch(/1\.880|\+|ditambah|dibagi 6/);
  });
  await shot("lihat-2-right");
  await button("Lanjut").click();

  const def = page.locator(".lk14-def");
  const rightTerm = async () => ((await def.innerText()).startsWith("Nilai yang tidak ada") ? "Missing value" : "Response rate");
  const wrongTerm = async () => ((await rightTerm()) === "Missing value" ? "Response rate" : "Missing value");
  await check("Namai: a wrong pill shows Belum tepat and does not move the definition", async () => {
    await expect(taskLine).toHaveText("Seret istilah yang pas ke titik-titik.");
    const y0 = (await def.boundingBox()).y;
    const first = await rightTerm();
    await option(await wrongTerm()).click();
    await expect(slot.getByText("Belum tepat. Coba lagi.")).toBeVisible();
    await slot.getByRole("button", { name: "Kenapa?" }).click();
    await expect(slot).toContainText(
      first === "Missing value"
        ? "Itu menghitung unit yang melapor, bukan nilai yang kosong."
        : "Itu nilai yang kosong untuk satu unit, bukan perbandingan unit yang melapor.",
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
    await expect(page.getByRole("heading", { name: "Missing value", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Response rate", exact: true })).toBeVisible();
    await expect(button("Lanjut")).toBeEnabled();
  });
  await shot("namai");
  await button("Lanjut").click();

  await check("Simpan: Kembali and the finish button sit in the dock with the takeaway", async () => {
    await expect(button("Kembali")).toBeVisible();
    await expect(button("Selesai")).toBeVisible();
    await expect(page.getByText("Tidak melapor bukan nol", { exact: true }).first()).toBeVisible();
    await expect(
      page.getByText(
        "Sel yang belum ada laporannya dikosongkan dan alasannya ditulis di catatan. Angka 0 hanya untuk unit yang melapor nol. Sebutkan juga berapa unit yang sudah melapor.",
      ),
    ).toBeVisible();
    await expect(page.getByText("Kamu baru belajar: missing value dan response rate.")).toBeVisible();
  });
  await snap("simpan");
  await shot("simpan");

  step("save the Langkah");
  await check("Selesai saves and the dock link reads Kembali ke Beranda (last Langkah of Kelas 1)", async () => {
    await button("Selesai").click();
    await expect(page.getByText("Tersimpan di Pustaka.")).toBeVisible();
    await expect(dock.getByRole("link", { name: "Kembali ke Beranda", exact: true })).toBeVisible();
  });
  await shot("simpan-saved");
  const after = await db("select count(*)::int as n from step_completions");
  const rowAfter = await completions();
  if (after[0].n < before[0].n) failures.push(`step_completions dropped ${before[0].n} -> ${after[0].n}`);
  if (rowAfter[0].n !== 1) failures.push(`expected exactly one completion row for 1.4 after saving, found ${rowAfter[0].n}`);

  step("Pustaka shows the takeaway");
  await check("Pustaka card", async () => {
    await page.getByRole("link", { name: "Buka Pustaka" }).click();
    await expect(page).toHaveURL(/\/pustaka/);
    await expect(page.getByRole("link", { name: "Buka lagi: Tidak melapor bukan nol" })).toBeVisible();
  });

  if (failures.length) throw new Error(`${failures.length} check(s) failed:\n- ${failures.join("\n- ")}`);
}
