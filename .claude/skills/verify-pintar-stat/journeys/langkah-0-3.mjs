// Langkah 0.3 end to end on the 0.1 reference pattern (L-24). Each check records a failure and the
// journey goes on, so one run shows every red check; it fails at the end if any check failed.
// Needs `up --state step-3`: 0.3 is the current Langkah, so saving it adds exactly one row.
const CAPTIONS = { A: "Datangi semua", B: "Tanya sebagian", C: "Ambil dari catatan" };
// Each need is found by words that are not its method's own verb.
const NEEDS = [
  ["setiap penduduk", "A"],
  ["cuci tangan", "B"],
  ["ibu hamil", "C"],
  ["luas tanam", "C"],
];

export default async function langkah03({ page, expect, step, shot, snap, db }) {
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
  const method = (m) => page.getByRole("button", { name: `Cara: ${CAPTIONS[m]}`, exact: true });
  async function closeIntro() {
    await page.waitForTimeout(400);
    if (await intro.isVisible()) {
      await intro.getByRole("button", { name: "Mulai" }).click();
      await expect(intro).toBeHidden();
    }
  }

  // The element sits fully above the dock (waits for the smooth scroll to settle).
  async function clearOfDock(locator) {
    await expect
      .poll(async () => {
        const [el, d] = [await locator.boundingBox(), await dock.boundingBox()];
        return el.y + el.height <= d.y + 1;
      })
      .toBe(true);
  }
  const markOf = (locator) => locator.evaluate((el) => getComputedStyle(el, "::after").content);

  const before = await db("select count(*)::int as n from step_completions");

  step("open Langkah 0.3");
  await page.goto("/belajar/kelas-0/langkah-3");
  await check("Kasus opens with the intro dialog", async () => {
    await expect(intro).toBeVisible();
  });
  await closeIntro();

  await check("Kasus: Lanjut waits until all three methods were tapped, results show in the result area", async () => {
    await expect(button("Lanjut")).toBeDisabled();
    await method("A").click();
    await expect(slot.getByText("Semua didatangi.")).toBeVisible();
    await shot("kasus-one");
    await method("B").click();
    await expect(slot.getByText("Hanya sebagian yang ditanya.")).toBeVisible();
    await expect(button("Lanjut")).toBeDisabled();
    await method("C").click();
    await expect(slot.getByText("Tidak ada yang didatangi.")).toBeVisible();
    await expect(button("Lanjut")).toBeEnabled();
  });
  await check("Kasus: a seen method carries a mark beside the colour", async () => {
    for (const m of ["A", "B", "C"]) expect(await markOf(method(m))).toContain("\u2713");
  });
  await shot("kasus");
  await button("Lanjut").click();
  await closeIntro();

  const seen = [];
  for (let i = 0; i < NEEDS.length; i++) {
    const needText = await page.locator(".lk03-need").innerText().catch(() => "");
    const found = NEEDS.find(([word]) => needText.includes(word));
    const right = found ? found[1] : "C";
    seen.push(found ? found[0] : "?");
    if (i === 0) {
      await check("Coba: a wrong method shows in the result area, is not revealed, and Berikutnya stays disabled", async () => {
        const wrong = right === "A" ? "B" : "A";
        await method(wrong).click();
        await expect(slot.getByText("Belum tepat. Coba lagi.")).toBeVisible();
        await expect(button("Berikutnya")).toBeDisabled();
        await expect(method(right)).not.toHaveAttribute("data-state", "right");
        await slot.getByRole("button", { name: "Kenapa?" }).click();
      });
      await shot("coba-wrong");
    }
    await check(`Coba: need ${i + 1} right, then ${i === NEEDS.length - 1 ? "Lanjut" : "Berikutnya"}`, async () => {
      await method(right).click();
      await expect(slot.getByText("Tepat!")).toBeVisible();
      if (i === 0) await shot("coba-right");
      await button(i === NEEDS.length - 1 ? "Lanjut" : "Berikutnya").click();
    });
  }
  await check("Coba: all four needs were shown, the transfer need last", async () => {
    if (new Set(seen).size !== 4 || seen[3] !== "luas tanam") throw new Error(`needs seen: ${seen.join(", ")}`);
  });

  let lihatY0 = 0;
  await check("Lihat: the \"Siapa memakai cara apa?\" table is there from the start", async () => {
    await expect(page.getByText("Siapa memakai cara apa?")).toBeVisible();
    lihatY0 = await method("A").evaluate((el) => el.getBoundingClientRect().y + window.scrollY);
  });
  await check("Lihat: a wrong method, then the right one opens the table", async () => {
    await expect(taskLine).toHaveText("Rekap kunjungan di Langkah sebelumnya didapat dengan cara apa?");
    await method("A").click();
    await expect(slot.getByText("Belum tepat. Coba lagi.")).toBeVisible();
    await expect(button("Lanjut")).toBeDisabled();
    await method("C").click();
    await expect(slot.getByText("Tepat!")).toBeVisible();
    await expect(page.getByRole("cell", { name: "BPS dan OPD" }).first()).toBeVisible();
  });
  await check("Lihat: the right answer does not move the choices", async () => {
    const y1 = await method("A").evaluate((el) => el.getBoundingClientRect().y + window.scrollY);
    expect(Math.round(y1)).toBe(Math.round(lihatY0));
  });
  await shot("lihat");
  await button("Lanjut").click();

  await check("Namai: a wrong term, then Kompromin shows the three terms", async () => {
    await expect(taskLine).toHaveText("Pilih nama untuk cara ini.");
    await page.getByRole("button", { name: "Sensus", exact: true }).click();
    await expect(slot.getByText("Belum tepat. Coba lagi.")).toBeVisible();
    await shot("namai-wrong");
    await clearOfDock(slot.getByText("Belum tepat. Coba lagi."));
    await slot.getByRole("button", { name: "Kenapa?" }).click();
    await clearOfDock(slot.locator(".lk-feedback"));
    await page.getByRole("button", { name: "Kompromin", exact: true }).click();
    await expect(slot.getByText("Tepat!")).toBeVisible();
    await clearOfDock(slot.getByText("Tepat!"));
    await expect(taskLine).toContainText("Pekerjaan harianmu termasuk kegiatan statistik");
    await expect(page.getByText("Sensus dilakukan oleh BPS.")).toBeVisible();
  });
  await shot("namai");
  await button("Lanjut").click();

  await check("Simpan: Kembali and the finish button sit in the dock", async () => {
    await expect(button("Kembali")).toBeVisible();
    await expect(button("Selesai")).toBeVisible();
    await expect(page.getByText("Tiga cara mendapat data")).toBeVisible();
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
    await expect(page.getByRole("link", { name: "Buka lagi: Tiga cara mendapat data" })).toBeVisible();
  });

  if (failures.length) throw new Error(`${failures.length} check(s) failed:\n- ${failures.join("\n- ")}`);
}
