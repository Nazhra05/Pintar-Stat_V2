// The three pages beside learning: Peringkat, Pustaka and Profil, also before the approval.
// Run from `up --state course-done`. The last step registers one account per viewport that waits.

export default async function pages({ page, expect, step, shot, db, signIn, viewport }) {
  page.setDefaultTimeout(6000);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const dialog = page.getByRole("dialog");
  const go = async (path) => { await page.goto(path); await page.waitForLoadState("networkidle"); };
  // The page without its bars and folds in motion; nothing may stick out
  const view = async (name) => {
    await page.waitForTimeout(1100);
    expect(await page.evaluate(() => [...document.querySelectorAll("main *")]
      .filter((one) => !one.ownerSVGElement && !one.classList.contains("bd-sr") && one.getBoundingClientRect().right > innerWidth + 1)
      .map((one) => one.className))).toEqual([]);
    await shot(name, { fullPage: true });
  };
  const podium = page.getByLabel("Tiga besar OPD bulan ini").getByRole("listitem");
  const others = page.getByRole("list", { name: "OPD lainnya" }).getByRole("listitem");
  const chase = page.locator(".bd-go");

  if (page.viewportSize().width < 500) await page.setViewportSize({ width: 360, height: 740 });

  step("Peringkat: the own OPD on the podium, the others below, and how it is counted");
  await go("/peringkat");
  await expect(podium).toHaveCount(3);
  await expect(podium.first()).toContainText("Dinas Komunikasi dan Informatika");
  await expect(chase).toContainText("OPD-mu nomor 1 bulan ini.");
  await expect(others).toHaveCount(7);
  await view("peringkat");
  await button("Cara hitung peringkat").click();
  await expect(dialog).toContainText("OPD yang lebih dulu mencapainya berada di atas");
  await page.keyboard.press("Escape"); await expect(dialog).toHaveCount(0);

  step("Pustaka: the last Kelas is open, a rule opens its Langkah");
  await go("/pustaka");
  const folds = page.locator(".bd-fold-toggle");
  await expect(folds).toHaveCount(9);
  await expect(folds.last()).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("link", { name: /^Persentase/ })).toHaveCount(0); // folded, so not for a keyboard either
  await view("aturan");
  await page.getByRole("button", { name: "Angka Ringkasan" }).click();
  await page.getByRole("link", { name: /^Persentase .*buka lagi Langkah ini$/ }).click();
  await expect(page).toHaveURL(/kelas-2\/langkah-2/);

  step("Pustaka: search in the rule and in the official terms");
  await go("/pustaka");
  await page.getByRole("searchbox").fill("TOTAL");
  await expect(page.locator(".bd-found mark").first()).toHaveText(/^total$/i);
  await expect(page.locator(".bd-found li")).toHaveCount(2);
  await page.getByRole("searchbox").fill("missing value");
  await expect(page.locator(".bd-found li")).toHaveCount(1); await view("cari");
  await page.getByRole("searchbox").fill("(tidak ada");
  await expect(page.locator(".bd-found")).toContainText("Coba kata lain"); await view("cari-kosong");

  step("Pustaka: the guides and an empty Dataku");
  await button("Panduan").click();
  await expect(page.locator(".bd-guide-note").first()).toContainText("bukan jadwal wajib di kabupaten");
  await expect(page.locator(".bd-year-now")).toHaveCount(1);
  await view("panduan");
  await page.getByRole("button", { name: /GSBPM/ }).click(); await page.getByRole("button", { name: /EPSS/ }).click(); await view("panduan-lain");
  await button("Dataku").click(); await expect(page.getByText("Belum ada Dataku tersimpan")).toBeVisible(); await view("dataku-kosong");

  step("Profil: the last Gelar, all nine, and the settings");
  await go("/profil");
  await expect(page.locator(".bd-id")).toContainText("30 dari 30 Langkah selesai");
  await expect(page.getByRole("button", { name: /, diraih$/ })).toHaveCount(9);
  await view("profil");
  await page.getByRole("button", { name: /^Melek Data/ }).click();
  await expect(dialog).toContainText("Datamu Sudah Statistik"); await shot("gelar", { fullPage: false });
  await page.keyboard.press("Escape");
  await page.evaluate(() => localStorage.setItem("ila-progress:kelas-0-1", "2"));
  await button("Pengaturan").click(); await button("Hapus posisi layar").click();
  await expect(dialog).toContainText("1 posisi layar dihapus."); await shot("pengaturan", { fullPage: false });

  step("before the approval: learning works, the ranking waits");
  const email = `menunggu-${viewport}@pintar-stat.local`;
  await signIn(email, "Dewi Menunggu");
  if ((await db("select 1 from users where email = $1", [email])).length === 0) {
    await go("/daftar");
    await page.getByLabel("Nama lengkap").fill("Dewi Menunggu");
    await page.getByLabel("OPD tempat bertugas").selectOption({ label: "Dinas Sosial" });
    await button("Kirim pendaftaran").click();
    await expect(page).toHaveURL("/daftar/terkirim");
  }
  await go("/peringkat"); await expect(page.getByText("setelah akunmu disetujui")).toBeVisible(); await view("peringkat-menunggu");
  await go("/pustaka"); await expect(page.getByText("Belum ada aturan di sini")).toBeVisible(); await view("aturan-kosong");
  await go("/profil"); await expect(page.getByText("terbuka setelah admin menyetujui")).toBeVisible();
  await expect(page.locator(".bd-id")).toContainText("Gelar pertamamu: Melek Data"); await view("profil-menunggu");
}
