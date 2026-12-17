// Journey for features/learning-step.md: open Tahap 1 from /belajar, finish Langkah 1 (four parts),
// then prove the completion in module_progress and on the Peta Langkah.
// Run: node .claude/skills/verify-pintar-stat/scripts/control.mjs drive .claude/skills/verify-pintar-stat/journeys/learning-step.mjs
// Needs a fresh `up` (seed state new): Langkah 1 must not be completed yet.
const PROGRESS_SQL =
  "select mp.module_id, mp.unit_id, mp.status, mp.attempts from module_progress mp " +
  "join users u on u.id = mp.user_id where u.email = 'rahmi@pintar-stat.local' and mp.unit_id = 'MOD-01-U1'";

export default async function learningStep({ page, expect, step, shot, snap, db }) {
  const before = await db(PROGRESS_SQL);
  expect(before.filter((row) => row.status === "completed")).toEqual([]);

  step("open Tahap 1 from the topic map, then Langkah 1 from the Peta Langkah");
  await page.goto("/belajar");
  await page.getByRole("link", { name: "Mulai Topik" }).first().click();
  await expect(page).toHaveURL(/\/belajar\/MOD-01$/);
  await expect(page.getByRole("progressbar", { name: "0 dari 5 Langkah selesai" })).toBeVisible();
  await page.getByRole("link", { name: "Mulai Langkah 1" }).click();
  await expect(page).toHaveURL(/\/belajar\/MOD-01\/MOD-01-U1$/);

  step("part 1 (Situasi Nyata): the next part stays locked until the plan is run");
  const toPart2 = page.getByRole("button", { name: "Lanjut ke Cara yang Benar →" });
  await expect(toPart2).toBeDisabled();
  await page.getByRole("button", { name: "Jalankan Rencana" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Rp 42 jt terbuang" })).toBeVisible();
  await toPart2.click();

  step("part 2 (Cara yang Benar): pick the matching shelf item");
  const toPart3 = page.getByRole("button", { name: "Lanjut ke Praktik Langsung →" });
  await expect(toPart3).toBeDisabled();
  await page.getByRole("button", { name: /^Rak 01 Jumlah Penduduk Miskin/ }).click();
  await toPart3.click();

  step("part 3 (Praktik Langsung): three proposals, two official shelves and one new collection");
  const toPart4 = page.getByRole("button", { name: "Lanjut ke Meja Kerja →" });
  for (const pick of [/^Rak 02 Laju Pertumbuhan/, /^Buat Pendataan Baru$/, /^Rak 03 Jumlah Puskesmas/]) {
    await expect(toPart4).toBeDisabled();
    await page.getByRole("button", { name: pick }).click();
    const nextCase = page.getByRole("button", { name: "Kasus Berikutnya →" });
    if (await nextCase.count()) await nextCase.click();
  }
  await expect(page.getByRole("status").filter({ hasText: "Praktik langsung selesai dengan tepat." })).toBeVisible();
  await shot("part-3-done", { fullPage: false });
  await toPart4.click();

  step("part 4 (Cek Paham): answer the new case, then finish the Langkah");
  const finish = page.getByRole("button", { name: "Selesai Langkah 1 →" });
  await expect(finish).toBeDisabled();
  await page.getByRole("radio", { name: /^Kumpulkan di tingkat nagari minggu ini/ }).click();
  await page.getByRole("button", { name: "Periksa Jawaban" }).click();
  await expect(finish).toBeEnabled();
  await snap("part-4-answered");
  await finish.click();

  step("side effect: module_progress has MOD-01-U1 completed");
  await expect.poll(async () => (await db(PROGRESS_SQL)).map((row) => row.status)).toEqual(["completed"]);

  step("second view: the Peta Langkah counts one finished Langkah");
  await page.goto("/belajar/MOD-01");
  await expect(page.getByRole("progressbar", { name: "1 dari 5 Langkah selesai" })).toBeVisible();
  await snap("peta-langkah");
  await shot("peta-langkah", { fullPage: false });
}
