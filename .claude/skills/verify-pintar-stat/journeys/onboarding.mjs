// Journey for features/onboarding.md: role choice, two work questions, five-case check,
// learning plan, then the stored profile from the database and from /saya.
// Run: node .claude/skills/verify-pintar-stat/scripts/control.mjs drive .claude/skills/verify-pintar-stat/journeys/onboarding.mjs
const PROFILE_SQL =
  "select lp.role_tier, lp.runs_survey, lp.is_post_mutasi, lp.diagnostic_score, lp.pathway_mode, lp.updated_at " +
  "from learner_profiles lp join users u on u.id = lp.user_id where u.email = 'rahmi@pintar-stat.local'";

export default async function onboarding({ page, expect, step, shot, snap, db }) {
  const [before] = await db(PROFILE_SQL);

  step("open /mulai and choose the role Pengelola Data OPD");
  await page.goto("/mulai");
  await expect(page.getByRole("heading", { level: 1, name: "PERAN APA YANG ANDA JALANKAN DI OPD?" })).toBeVisible();
  await page.getByRole("radio", { name: /^Pengelola Data OPD/ }).click();
  await expect(page.getByRole("radio", { name: /^Pengelola Data OPD/ })).toBeChecked();
  await shot("role-chosen");
  await page.getByRole("button", { name: /Lanjut ke Langkah 2/ }).click();

  step("answer the two work questions with both switches off");
  await expect(page.getByRole("heading", { level: 1, name: "DUA PERTANYAAN SINGKAT TENTANG TUGAS ANDA" })).toBeVisible();
  for (const checkbox of await page.getByRole("checkbox").all()) {
    if (await checkbox.isChecked()) await checkbox.uncheck();
  }
  await page.getByRole("button", { name: "Lanjut Cek Cepat (3 Menit) →" }).click();

  step("five-case check: Lanjut stays disabled until a case is answered");
  for (let index = 1; index <= 5; index += 1) {
    const region = page.getByRole("region", { name: `Cek Awal Kasus ${index} dari 5` });
    await expect(region).toBeVisible();
    const nextButton = index < 5
      ? page.getByRole("button", { name: "Lanjut →" })
      : page.getByRole("button", { name: "Lihat Rencana Belajar →" });
    await expect(nextButton).toBeDisabled();
    await expect(page.getByRole("status")).toContainText(`Terjawab ${index - 1} dari 5 kasus`);
    // Case 1: option 2 is the correct answer; the other cases take option 1.
    await region.getByRole("radio").nth(index === 1 ? 1 : 0).click();
    await expect(region.getByRole("region", { name: "Penjelasan hasil jawaban" })).toBeVisible();
    await expect(nextButton).toBeEnabled();
    if (index === 1) await shot("case-1-feedback");
    await nextButton.click();
  }

  step("learning plan is shown");
  await expect(page.getByRole("heading", { level: 1, name: "Rencana Belajar Anda Sudah Siap!" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Topik Utama Anda" })).toBeVisible();
  await snap("plan");
  await shot("plan");

  step("side effect: learner_profiles row was updated for the dev account");
  const [after] = await db(PROFILE_SQL);
  expect(after.role_tier).toBe(1);
  expect(after.runs_survey).toBe(false);
  expect(after.is_post_mutasi).toBe(false);
  expect(new Date(after.updated_at).getTime()).toBeGreaterThan(new Date(before.updated_at).getTime());

  step("second view: /saya shows the stored role");
  await page.goto("/saya");
  await expect(page.getByRole("region", { name: "Profil pribadi pengelola data" })).toContainText("Peran: Pengelola Data OPD");
  await snap("saya");
  await shot("saya");
}
