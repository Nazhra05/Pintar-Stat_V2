// Kelas 1 "Tabel yang Rapi" in the course (L-26). Works from two seed states, told apart by the database:
//   `up --state kelas-1`: 0.1 to 0.4 done, so 1.1 is current and Beranda and Belajar show Kelas 1.
//   `up --state step-4`: 0.4 is not done, so Kelas 1 is not open yet and none of its Langkah is a link.
// Each check records a failure and the journey goes on; it fails at the end if any check failed.
const KELAS_1 = ["Satu sel, satu nilai", "Satuan yang sama", "Satu nama untuk satu wilayah", "Tidak melapor bukan nol"];

export default async function kelas1Gate({ page, expect, step, shot, snap, db }) {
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

  const [{ n }] = await db(
    "select count(*)::int as n from step_completions c join users u on u.id = c.user_id where u.email = 'rahmi@pintar-stat.local'",
  );
  const kelas1Open = n === 4;
  if (n !== 3 && n !== 4) throw new Error(`Run from up --state kelas-1 or step-4 (Rahmi has ${n} completions).`);

  step("Belajar");
  await page.goto("/belajar");
  const kelasCard = page.getByRole("region", { name: "Tabel yang Rapi" });
  await check("Belajar lists Tabel yang Rapi with its four Langkah and the title", async () => {
    await expect(kelasCard).toBeVisible();
    await expect(kelasCard).toContainText("Gelar: Penjernih Data");
    for (const name of KELAS_1) await expect(kelasCard.getByText(name, { exact: true })).toBeVisible();
    await expect(kelasCard.getByRole("listitem")).toHaveCount(4);
  });
  await check(kelas1Open ? "Belajar: only the current Langkah of Kelas 1 is a link" : "Belajar: no Kelas 1 Langkah is a link before Kelas 0 is done", async () => {
    if (kelas1Open) {
      await expect(kelasCard.getByRole("link", { name: new RegExp(KELAS_1[0]) })).toBeVisible();
      await expect(kelasCard.getByRole("link")).toHaveCount(1);
    } else {
      await expect(kelasCard.getByRole("link")).toHaveCount(0);
    }
  });
  await snap("belajar");
  await shot("belajar");

  step("Beranda");
  await page.goto("/beranda");
  if (kelas1Open) {
    await check("Beranda path names Tabel yang Rapi and 1.1 as the next Langkah", async () => {
      const path = page.getByRole("region", { name: "Jalur belajarmu" });
      await expect(path).toContainText("Tabel yang Rapi");
      await expect(path).toContainText("Satu sel, satu nilai");
      await expect(path.getByRole("link", { name: "Lanjutkan" })).toBeVisible();
      await expect(page.getByText("Melek Data").first()).toBeVisible();
    });
  } else {
    await check("Beranda still points at 0.4 and its Lanjutkan link", async () => {
      const path = page.getByRole("region", { name: "Jalur belajarmu" });
      await expect(path).toContainText("Datamu Sudah Statistik");
      await expect(path).toContainText("Siapa yang memakai angkamu");
      await expect(path.getByRole("link", { name: "Lanjutkan" })).toBeVisible();
    });
  }
  await snap("beranda");
  await shot("beranda");

  step("Pustaka");
  await page.goto("/pustaka");
  await check("Pustaka loads with two Kelas and shows no Kelas 1 card", async () => {
    await expect(page.getByRole("heading", { name: "Pustaka" })).toBeVisible();
    await expect(page.getByText("Satu sel, satu nilai")).toHaveCount(0);
  });
  await snap("pustaka");

  if (failures.length > 0) throw new Error(`${failures.length} check(s) failed:\n- ${failures.join("\n- ")}`);
}
