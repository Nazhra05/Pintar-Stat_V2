// R-14 part A: Kelas 0 and 1, each changed Langkah from its first screen to the summary.
// One mistake on each new screen, an overflow check, and a screenshot per changed screen. Run from `up --state course-done`.
export default async function r14({ page, expect, step, shot }) {
  page.setDefaultTimeout(6000);
  const btn = (n) => page.getByRole("button", { name: n, exact: true });
  const radio = (n) => page.getByRole("radio", { name: n, exact: typeof n === "string" });
  const dock = (n) => page.locator(".ila-dock").getByRole("button", { name: n, exact: true });
  // The old screen leaves first: a click before that lands on it
  const next = async () => { await dock("Lanjut").click(); await page.waitForTimeout(500); };
  const check = () => dock("Periksa").click();
  const retry = () => dock("Coba lagi").click();
  const pickAndGo = async (name) => { await radio(name).click(); await check(); await next(); };
  const open = async (kelas, langkah) => {
    step(`${kelas}.${langkah} from the start`);
    await page.goto(`/belajar/kelas-${kelas}/langkah-${langkah}`);
    await page.waitForLoadState("networkidle");
  };
  const view = async (name) => {
    await page.waitForTimeout(600);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    step(`${name}: page overflow ${over}`);
    expect(over).toBeLessThanOrEqual(0);
    await shot(name, { fullPage: true });
  };
  const summary = async (name) => {
    await expect(btn("Ulangi")).toBeVisible();
    await view(name);
  };
  // A card that comes back after a mistake goes to the other target.
  const sortUntilDone = async (targets) => {
    let at = 0;
    for (let i = 0; i < 24 && (await dock("Lanjut").isDisabled()); i++) {
      await targets[at].click();
      await page.waitForTimeout(400);
      if (await page.getByText("Belum tepat.").count()) at = (at + 1) % targets.length;
    }
    await next();
  };

  // 0.1: the ranked list replaces the map
  await open(0, 1);
  await page.getByRole("button", { name: /^Belum, masih catatan/ }).click();
  if (await dock("Periksa").count()) await check();
  await next();
  const buckets01 = [page.getByRole("button", { name: /^Masukkan kartu ke Catatan mentah/ }), page.getByRole("button", { name: /^Masukkan kartu ke Ringkasan/ })];
  for (let i = 0; i < 40 && (await dock("Lanjut").isDisabled()); i++) {
    if (await page.locator(".ila01-preview-rank").count()) await view("01-ranked-list");
    const raw = await page.getByText(/Struk timbangan gabah petani|Daftar absen kehadiran|Formulir isian pendaftaran/).count();
    await buckets01[raw > 0 ? 0 : 1].click();
    await page.waitForTimeout(500);
  }
  await next();
  await btn("Catatan mentah").click(); await check();
  await page.locator(".ila-dock .ila-cta").last().click();
  await summary("01-summary");

  // 0.2: four slips, then the learner's own recap
  await open(0, 2);
  await btn("Sangir").click(); await next();
  for (const name of ["Sangir", "Sungai Pagu", "Sangir", "Pauh Duo"]) {
    await page.getByRole("button", { name: new RegExp(`^${name}, `) }).click();
    await page.waitForTimeout(350);
  }
  const fill = async (values) => {
    for (const [id, value] of Object.entries(values)) await page.locator(`#l02-recap-${id}`).fill(value);
  };
  await fill({ sangir: "3", "sungai-pagu": "2", "pauh-duo": "1" }); await check();
  await expect(page.getByText("Belum tepat.")).toBeVisible(); await view("02-recap-wrong"); await retry();
  await fill({ sangir: "4" }); await check(); await view("02-recap"); await next();
  await btn("Tetap 3 baris kecamatan").click(); await check(); await next();
  for (let i = 0; i < 3; i++) await btn("Tambah jumlah").click();
  await check(); await view("02-fertilizer"); await dock("Lihat ringkasan").click();
  await summary("02-summary");

  // 0.3: the archive that misses households, the incomplete register, the official names
  await open(0, 3);
  for (const m of ["Datangi semua", "Tanya sebagian", "Ambil dari arsip"]) await btn(m).click();
  await view("03-explorer"); await next();
  for (const m of ["Datangi semua", "Tanya sebagian", "Ambil dari arsip"]) { await btn(m).click(); await check(); await next(); }
  await btn("Ambil dari arsip").click(); await check();
  await expect(page.getByText("Belum tepat.")).toBeVisible(); await view("03-register-wrong"); await retry();
  await btn("Tanya sebagian").click(); await check(); await view("03-register"); await next();
  const work = (text) => page.getByRole("radiogroup", { name: text });
  const name = async (text, term) => work(text).getByRole("radio", { name: term }).click();
  await name(/Puskesmas/, "Survei"); await name(/rumah ke rumah/, "Sensus"); await name(/UMKM/, "Survei");
  await check(); await expect(page.getByText("Belum tepat.")).toBeVisible(); await view("03-names-wrong"); await retry();
  await name(/Puskesmas/, "Kompromin"); await check(); await view("03-names");
  await dock("Lihat ringkasan").click();
  await summary("03-summary");

  // 0.4: the judgement about the typo
  await open(0, 4);
  await page.locator(".ila04-bar-row", { hasText: "Sangir Jujuan" }).click(); await check(); await next();
  await radio(/^Tidak berubah/).click(); await check();
  await expect(page.getByText("Belum tepat.")).toBeVisible(); await view("04-typo-wrong"); await retry();
  await radio(/^Pindah ke Koto Parik/).click(); await check(); await view("04-typo-moves"); await next();
  await radio(/^Tidak berubah/).click(); await check(); await view("04-typo-stays"); await next();
  await radio(/^Pindah ke Pauh Duo/).click(); await check(); await view("04-typo-school"); await next();
  await page.getByRole("radio", { name: /^Pengolah data di OPD/ }).click(); await check();
  await dock("Lihat ringkasan").click();
  await summary("04-summary");

  // 1.1: the wrong rewrite is drawn
  await open(1, 1);
  for (const cell of ["28 sekolah", "14 sekolah", "15 sekolah"]) await btn(cell).click();
  await check(); await next();
  await radio(/^Tulis kedua angkanya/).click(); await check();
  await expect(page.getByText("Total 94")).toBeVisible(); await view("11-inline-wrong"); await retry();
  await radio(/^Pisahkan jadi dua/).click(); await check(); await next();
  for (const cell of ["9 pos", "8 pos"]) await btn(cell).click();
  await check(); await dock("Lihat ringkasan").click();
  await summary("11-summary");

  // 1.2: wrong values reach the table and the chart
  await open(1, 2);
  await page.getByRole("radio").first().click(); await check(); await next();
  await radio("5.260").click(); await check(); await view("12-s2-wrong"); await retry();
  await pickAndGo("52.600");
  await pickAndGo(/^Tetap 0,8/);
  await radio(/satu baris yang paling kecil/).click(); await check(); await view("12-s4-wrong"); await retry();
  await pickAndGo(/sesuaikan semua angka/);
  await radio("850.000").click(); await check(); await view("12-s5-wrong"); await retry();
  await radio("0,85").click(); await check(); await dock("Lihat ringkasan").click();
  await summary("12-summary");

  // 1.3: whose codes, and "belum ada"
  await open(1, 3);
  await pickAndGo("Datanya belum diurutkan");
  await expect(page.getByText("belum ada").first()).toBeVisible(); await view("13-codes");
  await sortUntilDone(await page.locator(".ila13-bucket").all());
  await pickAndGo("Terpecah menjadi dua baris terpisah");
  await page.getByRole("radio").filter({ hasText: "Kode Wilayah" }).click(); await check(); await view("13-join");
  await dock("Lihat ringkasan").click();
  await summary("13-summary");

  // 1.4: the closing table with unannounced faults
  await open(1, 4);
  await page.getByRole("radio", { name: /lebih rendah dari/ }).click(); await check(); await next();
  for (let i = 0; i < 6 && (await dock("Lanjut").isDisabled()); i++) {
    const noReport = await page.getByText(/^(Kecamatan belum mengirim laporan|File laporan diterima tetapi)/).count();
    await page.locator(noReport ? ".ila14-bucket--kosong" : ".ila14-bucket--nol").click();
    await page.waitForTimeout(500);
  }
  await next();
  await pickAndGo("10");
  await page.getByRole("radio").filter({ hasText: "3 unit terisi angka" }).click(); await check(); await next();
  const cell = (label) => page.getByRole("button", { name: label, exact: true });
  await cell("Posyandu aktif Sungai Pagu: 9 pos").click(); await check();
  await expect(page.getByText("Belum tepat.")).toBeVisible(); await view("14-final-wrong"); await retry();
  await cell("Jalan desa (km) Pauh Duo: 9.600").click();
  await cell("Kecamatan KPGD: KPGD").click();
  await cell("Kasus DBD Sangir Jujuan: kosong").click();
  await check();
  await page.locator("#l14-repair").fill("9.600"); await check(); await view("14-repair-wrong"); await retry();
  await page.locator("#l14-repair").fill("9,6"); await check(); await view("14-repair");
  await dock("Lihat ringkasan").click();
  await summary("14-summary");
}
