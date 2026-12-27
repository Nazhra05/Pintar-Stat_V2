// Dataku belongs to the account (D-61): a second agent on the same computer does not see it, the first one finds it
// again on another device, and a save that did not arrive is sent again from the summary.
// Needs `up --state course-done`.
export default async function datakuAccounts({ page, expect, step, shot, db, signIn, signOut, setDataku, storedDataku }) {
  const OWN = "Jumlah Menara Komunikasi Menurut Kecamatan";
  const button = (name) => page.getByRole("button", { name, exact: true });
  const dock = (name) => page.locator(".ila-dock").getByRole("button", { name, exact: true });
  const openLast = async (kelas, langkah) => {
    await page.goto(`/belajar/kelas-${kelas}/langkah-${langkah}`);
    await page.evaluate((key) => localStorage.setItem(key, "3"), `ila-progress:kelas-${kelas}-${langkah}`);
    await page.reload();
    await page.waitForLoadState("networkidle");
    await page.getByRole("dialog").getByRole("button", { name: "Mulai" }).click();
  };
  const openSheet = async () => {
    await page.goto("/pustaka");
    await button("Dataku").click();
  };
  await page.emulateMedia({ reducedMotion: "reduce" });
  await setDataku(null);

  step("the first agent chooses a dataset in 4.2 and gives it a schedule");
  await openLast(4, 2);
  await page.getByRole("radiogroup", { name: "Pilih Dataku" }).getByRole("radio").filter({ hasText: OWN }).click();
  await dock("Isi jadwalnya").click();
  await button("Direkap dari laporan yang masuk tiap akhir bulan").click();
  await button("Bulanan").click();
  await dock("Jalankan tahunnya").click();
  await dock("Lihat ringkasan").click();
  await expect.poll(storedDataku).toMatchObject({ name: OWN, schedule: "Bulanan", daftarDataFilled: true });
  await openSheet();
  await expect(page.getByRole("heading", { name: OWN })).toBeVisible();
  await shot("first-agent");

  step("a second agent signs in on the same browser and sees nothing of it");
  await signOut();
  await signIn("disdik-solsel-1@pintar-stat.local", "Agen Delta");
  await openSheet();
  await expect(page.getByText("Belum ada Dataku tersimpan")).toBeVisible();
  await expect(page.getByText(OWN)).toHaveCount(0);
  await shot("second-agent");
  const others = await db("select count(*)::int as n from users where dataku is not null and email <> 'rahmi@pintar-stat.local'");
  expect(others[0].n).toBe(0);

  step("the first agent on another device: nothing in the browser, and Dataku is there");
  await signOut();
  await page.evaluate(() => localStorage.clear());
  await signIn();
  await openSheet();
  await expect(page.getByRole("heading", { name: OWN })).toBeVisible();

  step("5.3 without a connection: the screen says so, and the summary sends it again");
  await openLast(5, 3);
  await page.getByRole("searchbox").fill("zzz");
  await dock("Tulis sendiri").click();
  const values = { Konsep: "Menara", Definisi: "Bangunan untuk perangkat telekomunikasi", Klasifikasi: "wilayah", Ukuran: "total", Satuan: "unit" };
  for (const [name, value] of Object.entries(values)) await page.getByLabel(name, { exact: true }).fill(value);
  await page.getByLabel("Tulis satu kasus yang membingungkan di kantormu").fill("menara di atas atap");
  await button("Tidak ikut dihitung").click();
  const broken = (route) => (route.request().method() === "POST" ? route.fulfill({ status: 200, contentType: "text/plain", body: "" }) : route.fallback());
  await page.route("**/belajar/**", broken);
  await dock("Simpan ke Dataku").click();
  await expect(page.getByText("Isianmu belum tersimpan.")).toBeVisible();
  await shot("not-saved", { fullPage: false });
  await dock("Lihat ringkasan").click();
  await expect(page.getByText("Hasil belajar belum tersimpan.")).toBeVisible();
  expect((await storedDataku()).standarData.konsep).toBe("");
  await page.unroute("**/belajar/**", broken);
  await button("Coba simpan lagi").click();
  await expect(page.getByText("Hasil belajar belum tersimpan.")).toHaveCount(0);
  await expect.poll(storedDataku).toMatchObject({ name: OWN, schedule: "Bulanan", standarData: { konsep: "Menara", satuan: "unit" } });
}
