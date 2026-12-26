// The opening rule (FR-02, D-56): the first Langkah opens the first Langkah of every Kelas; inside a Kelas the order stays.
// Works from two seed states, told apart by the database: `up` (state new) and `up --state step-3` (0.1 and 0.2 done).
const OPEN = { 0: ["0.1"], 2: ["0.1", "0.2", "0.3", "1.1", "2.1", "3.1", "4.1", "5.1", "6.1", "7.1", "8.1"] };
const LOCKED = { 0: ["0.2", "1.1", "4.1", "4.2", "8.1"], 2: ["0.4", "1.2", "4.2", "8.2"] };

export default async function twoParts({ page, expect, step, shot, snap, db }) {
  const [{ n }] = await db(
    "select count(*)::int as n from step_completions c join users u on u.id = c.user_id where u.email = 'rahmi@pintar-stat.local'",
  );
  if (!OPEN[n]) throw new Error(`Run from up (new) or up --state step-3 (Rahmi has ${n} completions).`);

  step(`by address: ${OPEN[n].join(", ")} open; ${LOCKED[n].join(", ")} send the agent to their Kelas`);
  for (const key of [...OPEN[n], ...LOCKED[n]]) {
    const [kelas, langkah] = key.split(".");
    const address = `/belajar/kelas-${kelas}/langkah-${langkah}`;
    await page.goto(address);
    await expect(page).toHaveURL(OPEN[n].includes(key) ? address : `/belajar/kelas-${kelas}`);
  }

  step("Belajar lists the three Jalur");
  await page.goto("/belajar");
  for (const jalur of ["Kenal Data", "Olah dan Sajikan Data", "Kerjaku sebagai Agen"]) {
    await expect(page.getByRole("heading", { name: jalur, exact: true })).toBeVisible();
  }
  await expect(page.getByText(/Bagian [AB]/)).toHaveCount(0);
  await snap("belajar");
  await shot("belajar");

  step("Beranda: Jalur labels and the text of a locked Kelas");
  await page.goto("/beranda");
  await expect(page.getByText("OLAH DAN SAJIKAN DATA", { exact: true })).toHaveCount(3);
  await expect(page.getByText("Selesaikan Langkah pertamamu untuk membuka.")).toHaveCount(n === 0 ? 8 : 0);
  await shot("beranda");
}
