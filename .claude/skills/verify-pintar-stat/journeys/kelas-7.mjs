// Kelas 7: each Langkah to its summary, one mistake per new screen, then what Pustaka records.
// Run from `up --state course-done`.
export default async function kelas7({ page, expect, step, shot }) {
  const btn = (n) => page.getByRole("button", { name: n, exact: true });
  const radio = (t) => page.getByRole("radio", { name: t }).click();
  const wide = async (at) => { const o = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); step(`${at}: page overflow ${o}`); expect(o).toBeLessThanOrEqual(0); };
  const snap = async (name) => { await page.waitForTimeout(500); await wide(name); await shot(name, { fullPage: false }); };
  const open = async (n) => { step(`7.${n} from the start`); await page.goto(`/belajar/kelas-7/langkah-${n}`); await page.waitForLoadState("networkidle"); };
  const wrongThenRight = async (name, wrong, right, next = "Lanjut") => {
    await radio(wrong); await btn("Periksa").click(); await expect(page.getByText("Belum tepat.")).toBeVisible();
    await expect(page.getByRole("region", { name: "Penjelasan" })).toBeVisible(); await snap(name);
    await btn("Coba lagi").click(); await radio(right); await btn("Periksa").click(); await expect(page.getByText("Tepat!")).toBeVisible(); await btn(next).click();
  };
  const selfCheck = async (name, answer) => { await expect(btn("Lihat ringkasan")).toBeDisabled(); await radio(answer); await snap(name); await btn("Lihat ringkasan").click(); await expect(btn("Ulangi")).toBeVisible(); };

  await page.goto("/belajar");
  await page.evaluate(() => localStorage.setItem("pintar-stat:dataku", JSON.stringify({ sector: "pendidikan" })));

  await open(1);
  const cell = (k) => page.getByRole("button", { name: new RegExp(`^${k} tahun 2026`) });
  await cell("Pauh Duo").click(); await expect(page.getByText("Belum tepat.")).toBeVisible(); await snap("71-s1");
  await cell("Sangir Jujuan").click(); await expect(btn("Lanjut")).toBeDisabled(); await cell("Sangir Batang Hari").click(); await btn("Lanjut").click();
  await wrongThenRight("71-s2", /^Ubah menjadi/, /^Tanyakan ke Puskesmas/);
  const verdict = (c, v) => page.getByRole("group", { name: new RegExp(`^${c}`) }).getByRole("button", { name: v, exact: true }).click();
  await verdict("Kebakaran", "Wajar"); await snap("71-s3");
  await verdict("Kebakaran", "Tanyakan dulu"); await verdict("Kunjungan", "Wajar"); await verdict("Longsor", "Ada buktinya"); await btn("Lanjut").click();
  await selfCheck("71-s4", /^Sudah, dan setiap/);

  await open(2);
  const chip = (k) => page.getByRole("group", { name: /^Daftar kecamatan/ }).getByRole("button", { name: k, exact: true }).click();
  await chip("Sangir"); await expect(page.getByText("Belum tepat.")).toBeVisible(); await snap("72-s1");
  await chip("Sangir Balai Janggo"); await chip("Koto Parik Gadang Diateh"); await btn("Lanjut").click();
  await wrongThenRight("72-s2", /^Dua kecamatan/, /^755 adalah/);
  await wrongThenRight("72-s3", /tulis 0/, /catat cakupan/);
  await page.getByRole("button", { name: "Pauh Duo: 0 siswa" }).click(); await expect(page.getByText("Belum tepat.")).toBeVisible(); await snap("72-s4");
  await page.getByRole("button", { name: "Sungai Pagu: 0 siswa" }).click(); await btn("Lanjut").click();
  await selfCheck("72-s5", /^Masih ada kecamatan/);

  await open(3);
  await btn("Kecamatan").click(); await expect(page.getByText("Belum tepat.")).toBeVisible(); await snap("73-s1");
  await btn("Nama Penerima").click(); await btn("NIK").click(); await btn("Lanjut").click();
  await wrongThenRight("73-s2", /pasti salah ketik/, /^Warga sekitar/);
  await btn("60 tahun ke atas").click(); await expect(page.getByText("1 sel masih di bawah 10 orang.")).toBeVisible(); await snap("73-s3");
  await btn("Kecamatan").click(); await expect(page.getByText("Tepat!")).toBeVisible(); await btn("Lanjut").click();
  await wrongThenRight("73-s4", /tanpa nama, tetapi NISN/, /^Jumlah penerima/);
  await selfCheck("73-s5", /^Tidak ada, sudah kuperiksa/);

  await open(4);
  await page.getByRole("button", { name: /rekap_scan_ttd/ }).click(); await page.getByRole("button", { name: /rekap_data\.csv/ }).click(); await btn("Lanjut").click();
  await wrongThenRight("74-s2", /terlalu besar/, /mengetik ulang/);
  const file = (n) => page.getByRole("button", { name: n }).click();
  await file(/rekap_kec\.csv/); await expect(page.getByText("Belum tepat.")).toBeVisible(); await snap("74-s3");
  await file(/jumlah_siswa_sd_per_kecamatan\.csv/); await file(/rekap_bidang_lain/); await btn("Lanjut").click();
  await wrongThenRight("74-s4", "Standar Data", "Interoperabilitas");
  await selfCheck("74-s5", "Aku belum tahu.");

  step("Pustaka names what passed and what is open");
  await page.goto("/pustaka"); await page.getByRole("tab", { name: /Dataku/ }).click();
  await expect(page.getByText("sudah lolos: perbandingan dengan tahun lalu, kolom nama dan NIK.")).toBeVisible();
  await expect(page.getByText("Masih terbuka: kecamatan yang belum masuk, format berkas.")).toBeVisible();
  await page.getByText("Cek Kualitas Pra-Kirim").scrollIntoViewIfNeeded(); await snap("7-pustaka");
}
