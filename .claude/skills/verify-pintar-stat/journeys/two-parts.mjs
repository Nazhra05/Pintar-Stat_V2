// The opening rule (FR-02, D-43): Kelas 0 first, then Kelas 1 and Kelas 4 open together.
// Works from two seed states, told apart by the database: `up` (state new) and `up --state kelas-1` (Kelas 0 done).
const OPEN = { 0: ["0.1"], 4: ["0.1", "0.2", "0.3", "0.4", "1.1", "4.1"] };
const LOCKED = { 0: ["0.2", "1.1", "4.1", "4.2", "5.1"], 4: ["1.2", "2.1", "4.2", "5.1"] };

export default async function twoParts({ page, expect, step, shot, snap, db }) {
  const [{ n }] = await db(
    "select count(*)::int as n from step_completions c join users u on u.id = c.user_id where u.email = 'rahmi@pintar-stat.local'",
  );
  if (!OPEN[n]) throw new Error(`Run from up (new) or up --state kelas-1 (Rahmi has ${n} completions).`);

  step(`by address: ${OPEN[n].join(", ")} open; ${LOCKED[n].join(", ")} send the agent to /belajar`);
  for (const key of [...OPEN[n], ...LOCKED[n]]) {
    const [kelas, langkah] = key.split(".");
    const address = `/belajar/kelas-${kelas}/langkah-${langkah}`;
    await page.goto(address);
    await expect(page).toHaveURL(OPEN[n].includes(key) ? address : "/belajar");
  }

  step("Belajar lists the three Jalur");
  await page.goto("/belajar");
  for (const jalur of ["Kenal Data", "Olah dan Sajikan Data", "Kerjaku sebagai Agen"]) {
    await expect(page.getByRole("heading", { name: jalur, exact: true })).toBeVisible();
  }
  await expect(page.getByText(/Bagian [AB]/)).toHaveCount(0);
  await snap("belajar");
  await shot("belajar");

  step("Beranda: Jalur labels and the locked text of Kelas 4");
  await page.goto("/beranda");
  await expect(page.getByText("OLAH DAN SAJIKAN DATA", { exact: true })).toHaveCount(3);
  await expect(page.getByText("Selesaikan Kenal Data untuk membuka.")).toHaveCount(n === 0 ? 1 : 0);
  await shot("beranda");
}
