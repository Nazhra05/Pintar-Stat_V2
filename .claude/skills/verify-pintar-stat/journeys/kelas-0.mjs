const done = async (db) =>
  (await db(`select count(*)::int as n from step_completions sc join users u on u.id = sc.user_id where u.email = 'rahmi@pintar-stat.local'`))[0].n;

export default async function kelas0({ page, expect, step, shot, snap, db }) {
  const btn = (name) => page.getByRole("button", { name, exact: true });
  const cell = (row, col) => page.getByLabel(`Baris ${row}, ${col}`, { exact: true });

  step("Beranda: Langkah 0.1 is current");
  expect(await done(db)).toBe(0);
  await page.goto("/beranda");
  await page.getByRole("link", { name: /Lanjutkan/ }).click();
  await expect(page).toHaveURL(/\/belajar\/kelas-0\/langkah-1$/);

  step("0.1 Kasus");
  await btn("Lanjut").click();

  step("0.1 Coba: sort six cards, one wrong first");
  const sortTray = (caption) => page.getByRole("button", { name: `Taruh kartu di: ${caption}` });
  await sortTray("Sudah diolah").click();
  await expect(page.getByText("Ini masih catatan satu per satu. Belum ada yang dihitung atau diringkas.")).toBeVisible();
  await shot("01-wrong-tray");
  for (const t of ["Belum diolah", "Sudah diolah", "Belum diolah", "Sudah diolah", "Belum diolah", "Sudah diolah"]) {
    await sortTray(t).click();
    await page.waitForTimeout(400);
  }
  await shot("01-sorted");
  await btn("Lanjut").click();

  step("0.1 Lihat: fastest answer");
  await btn("Angka 412").click();
  await shot("01-lihat");
  await btn("Lanjut").click();
  await shot("01-namai");
  await btn("Lanjut").click();

  step("0.1 Simpan");
  await btn("Selesai Langkah 0.1").click();
  await expect(page.getByText("Tersimpan di Pustaka.")).toBeVisible();
  expect(await done(db)).toBe(1);
  await shot("01-saved");
  await page.getByRole("link", { name: "Lanjut ke Langkah 0.2" }).click();

  step("0.2 Kasus and recap counts");
  await btn("Lanjut").click();
  for (const [k, v] of [["Sangir", "5"], ["Sangir Jujuan", "1"], ["Sangir Balai Janggo", "1"], ["Sangir Batang Hari", "1"]]) {
    const input = page.getByLabel(`Jumlah kunjungan ${k}`, { exact: true });
    await input.fill(v);
    await input.press("Enter");
  }
  await shot("02-recap");
  await btn("Lanjut").click();

  step("0.2 Total");
  const total = page.getByLabel("Total kunjungan", { exact: true });
  await total.fill("7");
  await total.press("Enter");
  await shot("02-total-wrong");
  await total.fill("8");
  await total.press("Enter");
  await expect(page.getByText(/8 baris = 8 kunjungan/).first()).toBeVisible();
  await btn("Lanjut").click();

  step("0.2 Lihat: a month of records");
  await expect(page.getByText(/412/).first()).toBeVisible({ timeout: 8000 });
  await page.waitForTimeout(3000);
  await shot("02-lihat");
  await btn("Lanjut").click();
  await btn("Selesai Langkah 0.2").click();
  await expect(page.getByText("Tersimpan di Pustaka.")).toBeVisible();
  expect(await done(db)).toBe(2);
  await page.getByRole("link", { name: "Lanjut ke Langkah 0.3" }).click();

  step("0.3 Kasus");
  await btn("Lanjut").click();

  step("0.3 Coba: choose a method per need, one wrong first");
  const cara = (caption) => page.getByRole("button", { name: `Cara: ${caption}` });
  await cara("Ambil dari catatan").click();
  await expect(page.getByText("BPS ingin mendatangi setiap penduduk, bukan mengambil angka dari catatan.")).toBeVisible();
  await shot("03-wrong-method");
  for (const c of ["Datangi semua", "Tanya sebagian", "Ambil dari catatan"]) {
    await cara(c).click();
    await page.waitForTimeout(700);
    await btn("Lanjut").first().click();
  }
  step("0.3 Lihat: recap method");
  await shot("03-lihat");
  await cara("Ambil dari catatan").click();
  await btn("Lanjut").click();
  await page.waitForTimeout(2500);
  await shot("03-namai");
  await btn("Lanjut").click();
  await btn("Selesai Langkah 0.3").click();
  await expect(page.getByText("Tersimpan di Pustaka.")).toBeVisible();
  expect(await done(db)).toBe(3);

  step("Pustaka holds three cards; Beranda shows 0.4 as not ready");
  await page.goto("/pustaka");
  for (const t of ["Data atau statistik?", "Mengolah data jadi statistik", "Tiga cara mendapat data"]) {
    await expect(page.getByRole("heading", { name: t })).toBeVisible();
  }
  await shot("pustaka");
  await page.goto("/beranda");
  await expect(page.getByText("Segera hadir").first()).toBeVisible();
  await shot("beranda-after");

}
