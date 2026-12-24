// R-14 part B: Kelas 2 and 3, each Langkah from the first screen to the summary. Run from `up --state course-done`.
export default async function kelas23({ page, expect, step, shot }) {
  if (page.viewportSize().width < 500) await page.setViewportSize({ width: 360, height: 740 });
  const btn = (name) => page.getByRole("button", { name, exact: true });
  const radio = (name) => page.getByRole("radio", { name, exact: typeof name === "string" });
  const open = async (kelas, langkah) => {
    step(`${kelas}.${langkah} from the start`);
    await page.goto(`/belajar/kelas-${kelas}/langkah-${langkah}`);
    await page.waitForLoadState("networkidle");
  };
  const snap = async (name) => {
    await page.waitForTimeout(600);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    step(`${name}: page overflow ${overflow}`);
    expect(overflow).toBeLessThanOrEqual(0);
    await shot(name, { fullPage: false });
  };
  // A wrong try first, then the right one.
  const answer = async (wrong, right, name, next = "Lanjut") => {
    await wrong();
    await btn("Periksa").click();
    await expect(page.getByText("Belum tepat.")).toBeVisible();
    await btn("Coba lagi").click();
    await right();
    await btn("Periksa").click();
    await expect(page.getByText("Tepat!")).toBeVisible();
    await snap(name);
    await btn(next).click();
  };
  const smallestLabel = async (selector) => {
    const size = await page.locator(selector).evaluate((svg) => {
      const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
      return Math.min(...[...svg.querySelectorAll("text")].map((t) => parseFloat(getComputedStyle(t).fontSize) * scale));
    });
    step(`${selector}: smallest label ${size.toFixed(1)} px`);
    if (page.viewportSize().width < 500) expect(size).toBeGreaterThanOrEqual(11.9);
  };
  const cell = (name) => () => btn(name).click();
  const pick = (name) => () => radio(name).click();
  const type = (id, value) => () => page.locator(id).fill(value);

  await open(2, 1);
  await answer(pick("Sangir"), pick("Sungai Pagu"), "21-s1");
  await answer(cell("Sungai Pagu, Jumlah, 30 orang"), cell("Sungai Pagu, Perempuan, 16 orang"), "21-s2");
  await answer(async () => {}, async () => {
    await btn("Tambah paket Pauh Duo").click();
    await btn("Tambah paket Pauh Duo").click();
  }, "21-s3");
  await answer(cell("Total, Jumlah, 145 ton"), cell("Total, Padi Ladang, 35 ton"), "21-s4", "Lihat ringkasan");
  await snap("21-summary");

  await open(2, 2);
  await page.getByRole("button", { name: "Dari 25 posyandu di Sangir" }).click();
  await page.getByRole("button", { name: "Dari 100 posyandu se-Solok Selatan" }).click();
  await btn("Lanjut").click();
  await answer(type("#ila22-percent", "5"), type("#ila22-percent", "20"), "22-s2");
  await radio(/tanpa jumlah pembandingnya/).click(); await btn("Periksa").click(); await btn("Lanjut").click();
  await radio("90%").click(); await btn("Periksa").click(); await btn("Lihat ringkasan").click();

  await open(2, 3);
  await page.getByRole("slider").fill("30");
  await smallestLabel(".ila23-beam-svg");
  await snap("23-s1");
  await btn("Lanjut").click();
  await radio("Median (nilai tengah)").click(); await btn("Periksa").click(); await smallestLabel(".ila23-strip-svg"); await btn("Lanjut").click();
  await radio(/^Adil dipakai/).click(); await btn("Periksa").click(); await btn("Lanjut").click();
  await answer(type("#ila23-median", "4"), type("#ila23-median", "6"), "23-s4", "Lihat ringkasan");
  await snap("23-summary");

  await open(2, 4);
  await smallestLabel(".ila24-slope-svg");
  await btn("Persen pertumbuhan").click();
  await smallestLabel(".ila24-slope-svg");
  await snap("24-s1");
  await btn("Lanjut").click();
  await radio("Pauh Duo").click(); await btn("Periksa").click(); await snap("24-s2-wrong"); await btn("Coba lagi").click();
  await radio("Sangir").click(); await btn("Periksa").click(); await btn("Lanjut").click();
  await answer(type("#ila24-percent", "50"), type("#ila24-percent", "25"), "24-s3");
  await radio("Turun 20 ton (25%) dibanding tahun lalu").click(); await btn("Periksa").click(); await btn("Lihat ringkasan").click();

  await open(3, 1);
  await page.getByRole("tab", { name: "Garis" }).click();
  await page.getByRole("tab", { name: "Lingkaran" }).click();
  await btn("Lanjut").click();
  await answer(pick("Grafik lingkaran"), pick("Grafik garis"), "31-s2");
  await answer(pick("Grafik garis"), pick("Grafik batang"), "31-s3");
  await answer(pick("Grafik batang"), pick("Grafik lingkaran"), "31-s4", "Lihat ringkasan");

  await open(3, 2);
  await btn("0%").click();
  await btn("Lanjut").click();
  const chart = (index) => page.locator(".ila32-chart-card").nth(index).click();
  await chart(0); await radio("Setiap batang sudah diberi angka").click(); await btn("Periksa").click();
  await expect(page.getByText("Belum tepat.")).toBeVisible(); await btn("Coba lagi").click();
  for (const index of [0, 1]) {
    await chart(index); await radio("Tinggi batang sesuai dengan angkanya").click(); await btn("Periksa").click();
    if (await page.getByText("Tepat!").count()) break;
    await btn("Coba lagi").click();
  }
  await snap("32-s2");
  await btn("Lanjut").click();
  await answer(pick(/hampir sama$/), pick(/jauh mengungguli Sangir$/), "32-s3");
  await radio(/^Mulai sumbu tegak dari 0/).click(); await btn("Periksa").click(); await btn("Lihat ringkasan").click();

  await open(3, 3);
  await radio(/^Tidak bisa/).click(); await btn("Lanjut").click();
  const chip = (name) => btn(name);
  const slot = (id) => page.locator(`[data-ila33-slot="${id}"]`);
  // Drag a stamp to the wrong place; the very next tap must count.
  await chip("2025").hover();
  await page.mouse.down();
  const target = await slot("judul").boundingBox();
  await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2, { steps: 8 });
  await page.mouse.up();
  await expect(page.getByText("Belum tepat.")).toBeVisible();
  await chip("Jumlah Sekolah Dasar").click();
  await expect(chip("Jumlah Sekolah Dasar")).toHaveAttribute("aria-pressed", "true");
  await slot("judul").click();
  await expect(chip("(unit)")).toBeInViewport();
  await snap("33-s2-one-placed");
  for (const [name, id] of [["(unit)", "satuan"], ["2025", "tahun"], ["Dinas Pendidikan Solok Selatan", "sumber"]]) {
    await chip(name).click();
    await slot(id).click();
  }
  await btn("Lanjut").click();
  for (const [name, next] of [["Sumber data", "Lanjut"], ["Satuan", "Lanjut"], ["Judulnya milik tabel lain", "Lihat ringkasan"]]) {
    await radio(name).click(); await btn("Periksa").click(); await btn(next).click();
  }
  await snap("33-summary");
}
