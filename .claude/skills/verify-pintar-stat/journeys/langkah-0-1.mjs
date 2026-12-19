// Langkah 0.1 end to end on the 0.1 reference pattern (written for the review fixes of 2026-12-18, L-21).
// Each check records a failure and the journey goes on, so one run shows every red check; the
// journey fails at the end if any check failed. Needs `up` (state new); saves 0.1 once.
const TRAY = {
  "Buku register": "Belum diolah",
  "Jumlah kunjungan": "Sudah diolah",
  "Formulir pendaftaran": "Belum diolah",
  "Grafik kunjungan": "Sudah diolah",
  "Berat badan balita": "Belum diolah",
  "Rata-rata umur": "Sudah diolah",
  "Daftar nilai": "Belum diolah",
};

export default async function langkah01Fixes({ page, expect, step, shot, snap, db }) {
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
  const tray = (name) => page.getByRole("button", { name: `Taruh kartu di: ${name}` });
  const count = (name) => tray(name).locator(".lk01-tray-count").innerText();
  const taskLine = page.locator(".lk-task-line");
  // The intro opens in an effect after the screen renders; give it a moment before deciding.
  async function closeIntro() {
    await page.waitForTimeout(400);
    if (await intro.isVisible()) {
      await intro.getByRole("button", { name: "Mulai" }).click();
      await expect(intro).toBeHidden();
    }
  }
  async function currentTray() {
    const title = await page.locator(".lk01-card--drag .lk01-card-title").innerText();
    const key = Object.keys(TRAY).find((k) => title.startsWith(k));
    if (!key) throw new Error(`unknown card ${title}`);
    return TRAY[key];
  }

  const before = await db("select count(*)::int as n from step_completions");

  step("open Langkah 0.1");
  await page.goto("/belajar/kelas-0/langkah-1");
  await expect(intro).toBeVisible();
  await closeIntro();
  await page.getByRole("button", { name: "Belum, harus dihitung dulu" }).click();
  await dock.getByRole("button", { name: "Lanjut" }).click();
  await expect(intro).toBeVisible();
  await closeIntro();

  await check("Kasus: the result sits in a status slot, not an alert", async () => {
    await dock.getByRole("button", { name: "Kembali" }).click();
    await expect(taskLine).toHaveText(/Ada dua jenis catatan/);
    await expect(page.locator(".lk-result-slot[role=status] .lk-feedback")).toHaveCount(1);
    await expect(page.locator(".lk-feedback[role=alert]")).toHaveCount(0);
    await dock.getByRole("button", { name: "Lanjut" }).click();
  });
  await closeIntro();
  await check("Kembali to Kasus does not reopen the intro", async () => {
    await dock.getByRole("button", { name: "Kembali" }).click();
    await expect(taskLine).toHaveText(/Ada dua jenis catatan/);
    await page.waitForTimeout(400);
    await expect(intro).toBeHidden();
  });
  await closeIntro();
  await check("Lanjut to Coba again does not reopen the intro", async () => {
    await dock.getByRole("button", { name: "Lanjut" }).click();
    await expect(taskLine).toHaveText(/Seret kartu/);
    await page.waitForTimeout(400);
    await expect(intro).toBeHidden();
  });
  await closeIntro();

  step("first card by a real mouse drag onto its tray");
  {
    const target = tray(await currentTray());
    const card = page.locator(".lk01-card--drag");
    const from = await card.boundingBox();
    const to = await target.boundingBox();
    await page.mouse.move(from.x + from.width / 2, from.y + 20);
    await page.mouse.down();
    await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 12 });
    await page.mouse.up();
    await expect(dock.getByRole("button", { name: "Kartu berikutnya" })).toBeVisible();
    await shot("coba-right-drop");
  }

  await check("while a right card is held, Pandu says what to do next", async () => {
    await expect(taskLine).toHaveText(/Kartu berikutnya/);
  });
  await check("a tray tap while the result waits answers nothing", async () => {
    const belum = await count("Belum diolah");
    const sudah = await count("Sudah diolah");
    await tray("Belum diolah").click({ force: true });
    await tray("Sudah diolah").click({ force: true });
    expect(await count("Belum diolah")).toBe(belum);
    expect(await count("Sudah diolah")).toBe(sudah);
    await expect(dock.getByRole("button", { name: "Kartu berikutnya" })).toBeVisible();
  });

  await check("keyboard focus stays on the page after Kartu berikutnya", async () => {
    await dock.getByRole("button", { name: "Kartu berikutnya" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".lk01-card--drag")).toBeVisible();
    const tag = await page.evaluate(() => document.activeElement?.tagName);
    expect(tag).not.toBe("BODY");
  });

  step("sort the rest with the tray buttons");
  for (let i = 0; i < 12; i++) {
    const next = dock.getByRole("button", { name: "Kartu berikutnya" });
    if (await next.isVisible()) {
      await next.click();
      continue;
    }
    if (!(await page.locator(".lk01-card--drag").isVisible())) break;
    await tray(await currentTray()).click();
  }
  await shot("coba-all-placed");

  await check("after the last card the instruction says all are placed", async () => {
    await expect(taskLine).toHaveText("Semua kartu sudah masuk kotaknya.");
  });

  await dock.getByRole("button", { name: "Lanjut" }).click();
  await check("Lihat: the result does not move the choices", async () => {
    await expect(page.getByRole("status")).toHaveCount(1);
    const pick = page.locator(".lk01-pick");
    const y0 = (await pick.boundingBox()).y;
    await page.getByRole("button", { name: /Buku register, 412 baris/ }).click();
    await expect(page.getByText("Belum tepat. Coba lagi.")).toBeVisible();
    expect(Math.round((await pick.boundingBox()).y)).toBe(Math.round(y0));
  });
  await check("X1: a wrong pick carries a mark beside the colour", async () => {
    const mark = await page
      .getByRole("button", { name: /Buku register, 412 baris/ })
      .evaluate((el) => getComputedStyle(el, "::after").content);
    expect(mark).toContain("\u2715");
  });
  await page.getByRole("button", { name: /Angka 412 kunjungan/ }).click();
  await dock.getByRole("button", { name: "Lanjut" }).click();

  await check("Namai: the result does not move the definition", async () => {
    const def = page.locator(".lk01-def");
    const y0 = (await def.boundingBox()).y;
    const text = await def.innerText();
    const wrong = text.startsWith("Data yang") ? "Data" : "Statistik";
    await page.getByRole("button", { name: wrong, exact: true }).click();
    await expect(page.getByText("Belum tepat. Coba lagi.")).toBeVisible();
    expect(Math.round((await def.boundingBox()).y)).toBe(Math.round(y0));
  });
  step("name both definitions");
  for (let i = 0; i < 2; i++) {
    const text = await page.locator(".lk01-def").innerText();
    await page.getByRole("button", { name: text.startsWith("Data yang") ? "Statistik" : "Data", exact: true }).click();
    await dock.getByRole("button", { name: i === 0 ? "Berikutnya" : "Lihat ringkasan" }).click();
  }
  await shot("namai-summary");
  await dock.getByRole("button", { name: "Lanjut" }).click();

  await check("Simpan: Kembali and the finish button sit in the dock", async () => {
    await expect(dock.getByRole("button", { name: "Kembali" })).toBeVisible();
    await expect(dock.getByRole("button", { name: "Selesai" })).toBeVisible();
  });
  await snap("simpan");
  await shot("simpan");

  step("save the Langkah");
  await page.getByRole("button", { name: "Selesai" }).click();
  await expect(page.getByText("Tersimpan di Pustaka.")).toBeVisible();
  await check("after saving, the next Langkah link sits in the dock", async () => {
    await expect(dock.getByRole("link", { name: "Lanjut: Mengolah data jadi statistik" })).toBeVisible();
  });
  await shot("simpan-saved");
  const after = await db("select count(*)::int as n from step_completions");
  if (after[0].n !== before[0].n + 1) failures.push(`step_completions ${before[0].n} -> ${after[0].n}, expected +1`);

  step("Pustaka shows the takeaway");
  await page.getByRole("link", { name: "Buka Pustaka" }).click();
  await expect(page).toHaveURL(/\/pustaka/);
  await expect(page.getByRole("link", { name: "Buka lagi: Data atau statistik?" })).toBeVisible();

  if (failures.length) throw new Error(`${failures.length} check(s) failed:\n- ${failures.join("\n- ")}`);
}
