// Langkah 0.2 end to end on the 0.1 reference pattern (L-23). Each check records a failure and the
// journey goes on, so one run shows every red check; it fails at the end if any check failed.
// Needs `up --state step-3` (0.1 and 0.2 are done, so saving 0.2 again adds no row).
const COUNTS = [
  ["Sangir", "5"],
  ["Sangir Jujuan", "1"],
  ["Sangir Balai Janggo", "1"],
  ["Sangir Batang Hari", "1"],
];

export default async function langkah02({ page, expect, step, shot, snap, db }) {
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
  async function answer(label, value) {
    const input = page.getByLabel(label, { exact: true });
    await input.click();
    await input.clear();
    await input.pressSequentially(value);
    await button("Periksa").click();
  }

  const before = await db("select count(*)::int as n from step_completions");

  step("open Langkah 0.2");
  await page.goto("/belajar/kelas-0/langkah-2");
  await check("Kasus opens with the intro dialog", async () => {
    await expect(intro).toBeVisible();
  });
  await closeIntro();

  await check("Kasus: a guess is kept and Lanjut opens", async () => {
    await expect(button("Lanjut")).toBeDisabled();
    await page.getByRole("button", { name: "Sangir Jujuan", exact: true }).click();
    await expect(button("Lanjut")).toBeEnabled();
  });
  await check("Kasus: the register carries \"Angka contoh\"", async () => {
    await expect(page.locator(".lk-sample-note")).toHaveCount(1);
  });
  await check("Kasus: the hint clears the dock", async () => {
    await clearOfDock(slot.getByText("Tebakanmu"));
  });
  await shot("kasus");
  await button("Lanjut").click();
  await closeIntro();

  for (const [i, [kecamatan, right]] of COUNTS.entries()) {
    const label = `Jumlah kunjungan ${kecamatan}`;
    if (i === 0) {
      await check("Coba: a wrong count shows in the result area and does not reveal the answer", async () => {
        await expect(taskLine).toHaveText(`Hitung pasien dari ${kecamatan} di buku, lalu ketik angkanya.`);
        await answer(label, "4");
        await expect(slot.getByText("Belum tepat. Coba lagi.")).toBeVisible();
        await expect(page.getByLabel(label, { exact: true })).toHaveValue("4");
        await expect(button("Periksa")).toBeVisible();
      });
      await shot("coba-wrong");
    }
    await check(`Coba: ${kecamatan} right, then Berikutnya`, async () => {
      await answer(label, right);
      await expect(slot.getByText("Tepat!")).toBeVisible();
      await expect(button("Berikutnya")).toBeVisible();
      if (i === 0) await shot("coba-right");
      await button("Berikutnya").click();
    });
  }

  await check("Coba: the total row, with the Kasus guess proven in the reason", async () => {
    await expect(taskLine).toHaveText("Jumlahkan angka rekapmu, lalu ketik di Total.");
    await answer("Total kunjungan", "7");
    await expect(slot.getByText("Belum tepat. Coba lagi.")).toBeVisible();
    await answer("Total kunjungan", "8");
    await expect(slot.getByText("Tepat!")).toBeVisible();
    await slot.getByRole("button", { name: "Kenapa?" }).click();
    await expect(slot).toContainText("Tebakanmu Sangir Jujuan");
  });
  await check("Coba: the total result and its reason clear the dock", async () => {
    await clearOfDock(slot.getByText("Tebakanmu Sangir Jujuan"));
  });
  await shot("coba-total");
  await check("Coba: Lanjut after the total", async () => {
    await button("Lanjut").click();
  });

  await check("Lihat: a wrong choice does not move the choices", async () => {
    await expect(taskLine).toHaveText("Sebulan nanti bukunya 412 baris. Rekapnya jadi berapa baris?");
    await shot("lihat-predict");
    await expect(page.locator(".lk-sample-note")).toHaveCount(1);
    const pick = page.getByRole("button", { name: "412 baris", exact: true });
    const y0 = (await pick.boundingBox()).y;
    await pick.click();
    await expect(slot.getByText("Belum tepat. Coba lagi.")).toBeVisible();
    expect(Math.round((await pick.boundingBox()).y)).toBe(Math.round(y0));
    await shot("lihat-wrong");
  });
  await check("Lihat: the right choice shows the month numbers", async () => {
    await page.getByRole("button", { name: "Tetap 4 baris", exact: true }).click();
    await expect(slot.getByText("Tepat!")).toBeVisible();
    await expect(page.getByText("236", { exact: true })).toBeVisible();
    await expect(page.getByText("412", { exact: true }).first()).toBeVisible();
  });
  await shot("lihat-month");
  await button("Lanjut").click();

  await check("Bansos: wrong then right in the result area", async () => {
    await expect(taskLine).toHaveText("Coba di data lain: berapa penerima bansos dari Sangir?");
    await answer("Berapa penerima dari Sangir?", "2");
    await expect(slot.getByText("Belum tepat. Coba lagi.")).toBeVisible();
    await shot("bansos-wrong");
    await answer("Berapa penerima dari Sangir?", "3");
    await expect(slot.getByText("Tepat!")).toBeVisible();
  });
  await shot("bansos");
  await button("Lanjut").click();

  await check("Simpan: Namai sentence, Kembali and the finish button sit in the dock", async () => {
    await expect(taskLine).toContainText("mengolah data");
    await expect(button("Kembali")).toBeVisible();
    await expect(button("Selesai")).toBeVisible();
  });
  await snap("simpan");
  await shot("simpan");

  step("save the Langkah");
  await check("Selesai saves and the dock links to the next Langkah", async () => {
    await button("Selesai").click();
    await expect(page.getByText("Tersimpan di Pustaka.")).toBeVisible();
    await expect(dock.getByRole("link", { name: /^Lanjut: / })).toBeVisible();
  });
  await shot("simpan-saved");
  const after = await db("select count(*)::int as n from step_completions");
  if (after[0].n !== before[0].n) failures.push(`step_completions ${before[0].n} -> ${after[0].n}, expected unchanged (0.2 already done)`);
  const done = await db(
    "select count(*)::int as n from step_completions sc join course_steps cs on cs.id = sc.step_id join users u on u.id = sc.user_id where cs.position = 2 and u.email = 'rahmi@pintar-stat.local'",
  );
  if (done[0].n !== 1) failures.push(`expected one completion row for Langkah 2, got ${done[0].n}`);

  step("Pustaka shows the takeaway");
  await check("Pustaka card", async () => {
    await page.getByRole("link", { name: "Buka Pustaka" }).click();
    await expect(page).toHaveURL(/\/pustaka/);
    await expect(page.getByRole("link", { name: "Buka lagi: Mengolah data jadi statistik" })).toBeVisible();
  });

  if (failures.length) throw new Error(`${failures.length} check(s) failed:\n- ${failures.join("\n- ")}`);
}
