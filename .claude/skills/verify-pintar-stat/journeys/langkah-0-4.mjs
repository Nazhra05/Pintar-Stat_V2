// Langkah 0.4 end to end (L-25): Beranda and Belajar open it, every screen is worked with real input
// (a tap on a bar in Kasus, a real mouse drag for the first Namai pill), and saving adds exactly one row.
// Each check records a failure and the journey goes on, so one run shows every red check; it fails
// at the end if any check failed. Needs `up --state step-4`: 0.1 to 0.3 are done, 0.4 is current.
const CASES = [
  // [text the sentence starts with, right choice]
  ["Sangir Batang Hari:", "Tidak, sasarannya bergeser"],
  ["Sangir:", "Ya, sasarannya sama"],
  ["Pauh Duo:", "Tidak, sasarannya bergeser"],
  ["Sungai Pagu:", "Ya, sasarannya sama"],
];
const SAME = "Ya, sasarannya sama";
const SHIFT = "Tidak, sasarannya bergeser";

export default async function langkah04({ page, expect, step, shot, snap, db }) {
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

  const before = await db("select count(*)::int as n from step_completions");

  step("Belajar lists 0.4 as open");
  await check("Belajar: Siapa yang memakai angkamu is open, not Segera hadir", async () => {
    await page.goto("/belajar");
    const row = page.getByRole("link", { name: /Siapa yang memakai angkamu/ });
    await expect(row).toBeVisible();
    await expect(row).toContainText("Lanjutkan");
  });

  step("Beranda: Lanjutkan opens 0.4");
  await page.goto("/beranda");
  await check("Beranda: Lanjutkan leads into 0.4", async () => {
    await expect(page.getByText("Segera hadir").first()).toBeHidden();
    await page.getByRole("link", { name: "Lanjutkan" }).click();
    await expect(page).toHaveURL(/\/belajar\/kelas-0\/langkah-4/);
  });
  await page.goto("/belajar/kelas-0/langkah-4");
  await check("Kasus opens with the intro dialog", async () => {
    await expect(intro).toBeVisible();
  });
  await closeIntro();

  await check("Kasus: the rule and the chart are on screen, Lanjut waits for a tap on a bar", async () => {
    await expect(page.getByText("Tambahan jadwal posyandu keliling diberikan ke kecamatan dengan cakupan terendah.")).toBeVisible();
    await expect(page.getByText("Cakupan imunisasi dasar lengkap menurut kecamatan (%)")).toBeVisible();
    await expect(page.getByText("Target contoh 80%")).toBeVisible();
    await expect(page.getByText("Angka contoh")).toBeVisible();
    await expect(button("Lanjut")).toBeDisabled();
  });
  await check("Kasus: the instruction is one short sentence", async () => {
    await expect(taskLine).toHaveText("Kecamatan mana yang mendapat tambahan jadwal posyandu?");
  });
  await shot("kasus");
  await check("Kasus: tapping a wrong bar is accepted and names the lowest kecamatan in the result area", async () => {
    await page.getByRole("button", { name: "Pauh Duo, 84%" }).click();
    await expect(slot.getByText(/Sangir Batang Hari, 68%, yang terendah/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Sangir Batang Hari, 68%" })).toHaveAttribute("data-state", "right");
    await expect(button("Lanjut")).toBeEnabled();
  });
  await shot("kasus-answered");
  await button("Lanjut").click();
  await closeIntro();

  const seen = [];
  const returned = [];
  for (let i = 0; i < 5; i++) {
    const sentence = await page.locator(".lk04-typo").innerText();
    const found = CASES.find(([start]) => sentence.startsWith(start));
    if (!found) throw new Error(`unknown case sentence: ${sentence}`);
    const [start, right] = found;
    const wrong = right === SAME ? SHIFT : SAME;
    if (seen.includes(start)) returned.push(start);
    seen.push(start);
    if (i === 0) {
      await check("Coba: the typo'd bar is orange and the sentence names the true and the typed value", async () => {
        await expect(page.locator(".lk04-bar[data-typo]")).toHaveCount(1);
        await expect(page.locator(".lk04-typo")).toContainText("yang benar");
        await expect(page.locator(".lk04-typo")).toContainText("terketik");
      });
      await check("Coba: the instruction is one short sentence", async () => {
        await expect(taskLine).toHaveText("Setelah angka salah ketik ini dipakai, apakah kecamatan penerimanya tetap sama?");
      });
      await shot("coba");
      await check("Coba: a wrong choice locks both choices, and shows Belum tepat with Kenapa?", async () => {
        await page.getByRole("button", { name: wrong, exact: true }).click();
        await expect(slot.getByText(/Belum tepat/)).toBeVisible();
        await expect(page.getByRole("button", { name: wrong, exact: true })).toHaveAttribute("data-state", "wrong");
        await page.getByRole("button", { name: right, exact: true }).click({ force: true });
        await expect(page.getByRole("button", { name: right, exact: true })).not.toHaveAttribute("data-state", "right");
        await slot.getByRole("button", { name: "Kenapa?" }).click();
        await expect(slot.getByRole("button", { name: "Kenapa?" })).toBeHidden();
      });
      await check("Coba: after Kenapa? the longer result clears the dock", async () => {
        await clearOfDock(slot.locator(".lk-feedback"));
      });
      await shot("coba-wrong");
      await button("Berikutnya").click();
      continue;
    }
    await check(`Coba: case ${i + 1} (${start}) right`, async () => {
      await page.getByRole("button", { name: right, exact: true }).click();
      await expect(slot.getByText("Tepat!")).toBeVisible();
      await expect(page.getByRole("button", { name: right, exact: true })).toHaveAttribute("data-state", "right");
    });
    if (i === 1) await shot("coba-right");
    const lastCase = await button("Lanjut").isVisible();
    await button(lastCase ? "Lanjut" : "Berikutnya").click();
    if (lastCase) break;
  }
  await check("Coba: all four cases were shown, the missed one came back once, the school case was last", async () => {
    const unique = new Set(seen);
    if (unique.size !== 4) throw new Error(`cases seen: ${seen.join(" | ")}`);
    if (returned.length !== 1 || returned[0] !== seen[0]) throw new Error(`repeats: ${returned.join(", ")}`);
    if (seen[seen.length - 1] !== "Sungai Pagu:") throw new Error(`last case: ${seen[seen.length - 1]}`);
  });

  await check("Lihat: the path shows its order between the stops", async () => {
    const stops = page.locator(".lk04-stops li");
    const marks = await stops.evaluateAll((els) => els.map((el) => getComputedStyle(el, "::after").content));
    expect(marks.slice(0, -1).every((m) => m !== "none" && m !== "normal")).toBe(true);
    expect(marks.at(-1)).toBe("none");
  });
  await check("Lihat: the four stops, a wrong one then the right one", async () => {
    await expect(taskLine).toHaveText("Sebelum angka itu pergi dari mejamu, siapa yang masih bisa mencocokkannya dengan buku register?");
    await expect(button("Lanjut")).toBeDisabled();
    await page.getByRole("button", { name: "Diskominfo (walidata)", exact: true }).click();
    await expect(slot.getByText("Belum tepat. Coba lagi.")).toBeVisible();
    await expect(button("Lanjut")).toBeDisabled();
    await shot("lihat-wrong");
    await page.getByRole("button", { name: "Kamu, di Dinas Kesehatan", exact: true }).click();
    await expect(slot.getByText("Tepat!")).toBeVisible();
    await expect(button("Lanjut")).toBeEnabled();
  });
  await shot("lihat");
  await button("Lanjut").click();

  await check("Namai: a wrong pill shows Belum tepat and does not move the definition", async () => {
    const def = page.locator(".lk04-def");
    const y0 = (await def.boundingBox()).y;
    const text = await def.innerText();
    const wrong = text.startsWith("Statistik yang") ? "Pemanfaatan data" : "Statistik sektoral";
    await page.getByRole("button", { name: wrong, exact: true }).click();
    await expect(slot.getByText("Belum tepat. Coba lagi.")).toBeVisible();
    expect(Math.round((await def.boundingBox()).y)).toBe(Math.round(y0));
  });
  step("first definition by a real mouse drag onto the blank");
  {
    const text = await page.locator(".lk04-def").innerText();
    const right = text.startsWith("Statistik yang") ? "Statistik sektoral" : "Pemanfaatan data";
    const pill = await page.getByRole("button", { name: right, exact: true }).boundingBox();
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
    const text = await page.locator(".lk04-def").innerText();
    const right = text.startsWith("Statistik yang") ? "Statistik sektoral" : "Pemanfaatan data";
    await page.getByRole("button", { name: right, exact: true }).click();
    await button("Lihat ringkasan").click();
  }
  await check("Namai: both terms are shown with their definitions", async () => {
    await expect(page.getByRole("heading", { name: "Statistik sektoral" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Pemanfaatan data" })).toBeVisible();
    await expect(button("Lanjut")).toBeEnabled();
  });
  await shot("namai");
  await button("Lanjut").click();

  await check("Simpan: Kembali and the finish button sit in the dock", async () => {
    await expect(button("Kembali")).toBeVisible();
    await expect(button("Selesai")).toBeVisible();
    await expect(page.getByText("Angkamu dipakai orang lain")).toBeVisible();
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
    await expect(page.getByRole("link", { name: "Buka lagi: Angkamu dipakai orang lain" })).toBeVisible();
  });

  if (failures.length) throw new Error(`${failures.length} check(s) failed:\n- ${failures.join("\n- ")}`);
}
