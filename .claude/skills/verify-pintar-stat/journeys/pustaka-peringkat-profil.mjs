// The three pages beside learning: Peringkat, Pustaka and Profil, also before the approval.
// Run from `up --state course-done`. The last step registers one account per viewport that waits.

export default async function pages({ page, expect, step, shot, db, signIn, viewport, setDataku }) {
  page.setDefaultTimeout(6000);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const dialog = page.getByRole("dialog");
  const go = async (path) => { await page.goto(path); await page.waitForLoadState("networkidle"); };
  // The page without its bars and folds in motion; nothing may stick out
  const view = async (name) => {
    await page.waitForTimeout(2100);
    expect(await page.evaluate(() => [...document.querySelectorAll("main *")]
      .filter((one) => !one.ownerSVGElement && !one.closest(".bd-home-track") && !one.classList.contains("bd-sr") && one.getBoundingClientRect().right > innerWidth + 1)
      .map((one) => one.className))).toEqual([]);
    await shot(name, { fullPage: true });
  };
  const podium = page.getByLabel("Tiga besar OPD").getByRole("listitem");
  const others = page.getByRole("list", { name: "OPD lainnya" }).getByRole("listitem");
  const chase = page.locator(".bd-go");

  if (page.viewportSize().width < 500) await page.setViewportSize({ width: 360, height: 740 });

  await setDataku(null);
  step("Peringkat: the own OPD on the podium, the others below, and how it is counted");
  await go("/peringkat");
  await expect(podium).toHaveCount(3);
  await expect(podium.first()).toContainText("Dinas Komunikasi dan Informatika");
  await expect(chase).toContainText("OPD-mu nomor 1.");
  await expect(others).toHaveCount(7);
  await expect(page.locator(".bd-podium .bd-opd svg, .bd-ranks .bd-opd svg")).toHaveCount(10);
  await expect(others.filter({ hasText: "Dinas Pertanian" })).toContainText("3 Langkah dari 2 agen");
  // The first stands highest, however long the names beside it are
  const tops = await podium.locator(".bd-opd").evaluateAll((all) => all.map((one) => one.getBoundingClientRect().top));
  expect(tops[0]).toBeLessThan(Math.min(tops[1], tops[2]));
  await view("peringkat");
  await button("Cara hitung peringkat").click();
  await expect(dialog).toContainText("OPD yang lebih dulu mencapainya berada di atas");
  await page.keyboard.press("Escape"); await expect(dialog).toHaveCount(0);

  step("Pustaka: the last Kelas is open, a small card opens the large ones of its Kelas");
  await go("/pustaka");
  const folds = page.locator(".bd-fold-toggle");
  await expect(folds).toHaveCount(9);
  await expect(folds.last()).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("link", { name: "Persentase" })).toHaveCount(0); // folded, so not for a keyboard either
  await view("aturan");
  await page.getByRole("button", { name: "Angka Ringkasan" }).click();
  await page.getByRole("link", { name: "Persentase", exact: true }).click();
  await expect(page).toHaveURL("/pustaka/kelas-2?kartu=2");
  const cards = page.getByRole("group").filter({ has: page.locator(".ila-summary") });
  const middle = page.locator(".bd-home-slide.is-active");
  await expect(cards).toHaveCount(4);
  await expect(middle.getByRole("heading", { name: "Persentase" })).toBeVisible(); await view("kartu");
  await button(viewport === "mobile" ? "Lihat Rata-rata dan Median" : "Kartu berikutnya").click(); // a phone has no arrows
  await expect(middle.getByRole("heading")).toHaveText("Rata-rata dan Median");
  await button("Lihat Konsistensi Total").click(); await expect(middle.getByRole("heading")).toHaveText("Konsistensi Total");
  await page.getByRole("region", { name: "Daftar kartu" }).press("ArrowRight"); await expect(middle.getByRole("heading")).toHaveText("Persentase");
  await middle.getByRole("link", { name: "Ulangi Langkah ini" }).click();
  await expect(page).toHaveURL("/belajar/kelas-2/langkah-2");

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
  await page.getByRole("button", { name: /^Kalender nasional/ }).click();
  await expect(page.getByText("bukan jadwal wajib di kabupaten")).toBeVisible();
  await expect(page.locator(".bd-year-now")).toHaveCount(1);
  await view("panduan");
  for (const guide of ["Siapa mengerjakan apa", "GSBPM", "Enam ukuran", "EPSS", "Singkatan"]) await page.getByRole("button", { name: new RegExp(guide) }).click();
  await expect(page.getByText("Generic Statistical Business Process Model").first()).toBeVisible(); await view("panduan-lain");
  await button("Dataku").click(); await expect(page.getByText("Belum ada Dataku tersimpan")).toBeVisible(); await view("dataku-kosong");

  step("Profil: the last Gelar and the way to the collection");
  await go("/profil");
  await expect(page.locator(".bd-id")).toContainText("30 dari 30 Langkah selesai");
  await view("profil");
  const sound = page.getByRole("switch", { name: /^Suara saat belajar/ });
  await expect(sound).toBeChecked();
  await sound.click(); await expect(sound).toContainText("Mati");
  await go("/belajar/kelas-0/langkah-1"); // the Langkah knows it, and switches it on again
  await page.getByRole("button", { name: "Nyalakan suara" }).click(); // while the story is told
  await page.locator(".moment-say").waitFor(); await shot("sound-in-the-story", { fullPage: false });
  await go("/profil"); await expect(sound).toContainText("Nyala");
  await expect(page.getByRole("link", { name: /Hubungi kami/ })).toHaveAttribute("href", "https://wa.me/6282180001310");
  await expect(page.getByRole("link", { name: "Kebijakan Privasi" })).toHaveAttribute("href", "/privasi");
  await page.getByRole("link", { name: /Koleksi 9 dari 9 Gelar diraih/ }).click();
  await expect(page).toHaveURL("/profil/koleksi");

  step("Koleksi: all nine Gelar with the day they were earned; each opens a sheet");
  await expect(page.getByRole("button", { name: /Diraih \d+ \S+ \d{4}$/ })).toHaveCount(9);
  await view("koleksi");
  await page.getByRole("button", { name: /^Pengolah Data/ }).click();
  await expect(dialog).toContainText("Datamu Sudah Statistik"); await expect(dialog).toContainText("Kamu meraihnya pada"); await shot("gelar", { fullPage: false });
  await page.keyboard.press("Escape");
  await page.getByRole("main").getByRole("link", { name: "Profil" }).click();
  await expect(page).toHaveURL("/profil");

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
  await go("/pustaka"); await expect(page.getByText("Belum ada kartu di sini")).toBeVisible(); await view("aturan-kosong");
  await go("/pustaka/kelas-0"); await expect(page).toHaveURL("/belajar/kelas-0"); // no card yet, so to the Kelas
  await go("/profil"); await expect(page.getByText("terbuka setelah admin menyetujui")).toBeVisible();
  await expect(page.locator(".bd-id")).toContainText("Gelar pertamamu: Pengolah Data"); await view("profil-menunggu");
  await go("/profil/koleksi"); await expect(page.getByText("0 dari 9 diraih.")).toBeVisible(); await view("koleksi-kosong");
  await page.getByRole("button", { name: /^Ahli Metadata/ }).click(); await expect(dialog).toContainText("setelah menyelesaikan semua Langkah di Kelas"); await shot("gelar-belum", { fullPage: false });
}
