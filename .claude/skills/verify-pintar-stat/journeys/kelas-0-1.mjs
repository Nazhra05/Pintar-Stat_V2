// R-14 part A: 1.3 and 1.4, each from its first screen to the summary.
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

  // Kelas 0, 1.1 and 1.2 have their own journeys: langkah-K-L.mjs, and sensus-survei-kompromin.mjs for 0.3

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
