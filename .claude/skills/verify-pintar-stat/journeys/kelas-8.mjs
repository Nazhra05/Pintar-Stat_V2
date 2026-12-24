// R-14 part E: 8.1 (the learner's own package, empty and complete), 8.2 (two kabupaten), 8.3 (evidence, review
// before update) and 8.4 (the last case). Run from `up --state course-done`.
const COMPLETE = {
  sector: "kesehatan", name: "Jumlah Balita dengan Berat Badan Kurang per Kecamatan", producer: "Dinas Kesehatan Kabupaten Solok Selatan",
  schedule: "Bulanan", sampleUnit: "anak", daftarDataFilled: true, packageSubmitted: false,
  standarData: { konsep: "Balita", definisi: "Anak usia 0 sampai 59 bulan", klasifikasi: "Kecamatan", ukuran: "Total", satuan: "anak" },
  metadataVariabel: { namaVariabel: "jumlah_balita", referensiWaktu: "Bulan pelaporan", tipeData: "Numerik (bilangan bulat)", aturanValidasi: "Nilai >= 0, sel kosong wajib diberi catatan", aksesUmum: "Ya" },
  qualityCheck: { akurasiChecked: true, kelengkapanChecked: true, kerahasiaanChecked: true, formatTerbukaChecked: true },
};

export default async function kelas8({ page, expect, step, shot }) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const btn = (name) => page.getByRole("button", { name, exact: true });
  const see = async (name) => {
    await page.waitForTimeout(250);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), name).toBeLessThanOrEqual(0);
    await shot(name, { fullPage: false });
  };
  const open = async (langkah) => {
    step(`8.${langkah}`);
    await page.goto(`/belajar/kelas-8/langkah-${langkah}`);
    await page.waitForLoadState("networkidle");
  };
  const wrong = async (name) => {
    await page.getByRole("radio", { name }).click();
    await btn("Periksa").click();
    await expect(page.getByText("Belum tepat.")).toBeVisible();
    await expect(page.getByRole("region", { name: "Penjelasan" })).toBeVisible();
    await btn("Coba lagi").click();
  };
  const right = async (name) => {
    await page.getByRole("radio", { name }).click();
    await btn("Periksa").click();
    await expect(page.getByText("Tepat!")).toBeVisible();
    await expect(page.getByRole("region", { name: "Penjelasan" })).toBeVisible();
  };

  const toOwnPackage = async () => {
    await page.getByRole("button", { name: /^Judul/ }).click();
    await expect(page.getByText("Bagian ini sudah baik.")).toBeVisible();
    await expect(btn("Lanjut")).toBeDisabled();
    for (const part of [/^Berkas/, /^Sungai Pagu/, /^Keterangan kolom/]) await page.getByRole("button", { name: part }).click();
    await see("81-returned");
    await btn("Lanjut").click();
    await right(/^Menulis interpretasinya/);
    await btn("Lanjut").click();
    await wrong(/^BPS memeriksa, dan catatannya langsung/);
    await right(/^BPS memeriksa, dan catatannya lewat/);
    await btn("Lanjut").click();
  };
  await page.goto("/beranda");
  await page.evaluate(() => localStorage.removeItem("pintar-stat:dataku"));
  await open(1);
  await toOwnPackage();
  await expect(page.getByText(/Dataku belum ada di perangkat ini/)).toBeVisible();
  await wrong(/^Siap kuserahkan/);
  await see("81-own-empty");
  await right(/^Belum, masih ada/);
  await expect(page.getByRole("region", { name: "Penjelasan" })).toContainText("Langkah 5.3");
  await btn("Lanjut").click();
  await expect(page.getByText("Pemeriksaan Walidata", { exact: true })).toBeVisible();
  await page.evaluate((state) => localStorage.setItem("pintar-stat:dataku", JSON.stringify(state)), COMPLETE);
  await open(1);
  if (await page.getByRole("button", { name: /^Berkas/ }).count()) await toOwnPackage();
  await expect(page.getByText(/Dataku belum ada di perangkat ini/)).toHaveCount(0);
  await right(/^Siap kuserahkan/);
  await see("81-own-complete");

  await open(2);
  const route = (card, name) => page.locator(".k82-activity-card", { hasText: card }).getByRole("button", { name }).click();
  await route("Puskesmas", /BPS/); await route("Kopi", /BPS/); await route("Daftar hadir", /Internal/); await route("inventaris", /Internal/);
  await btn("Lanjut").click(); await right(/^Sebelum pengumpulan/); await btn("Lanjut").click();
  for (const stage of ["Cek duplikasi", "Walidata memeriksa", "BPS memeriksa", "Jalankan survei"]) await page.locator(".k82-stage-tile", { hasText: stage }).click();
  await btn("Lanjut").click(); await wrong("BPS Kabupaten Solok Selatan"); await see("82-area"); await right("BPS Provinsi Sumatera Barat");

  await open(3);
  await page.getByRole("button", { name: /^Pemutakhiran SOP/ }).click();
  await expect(page.getByText("Belum bisa.")).toBeVisible();
  await page.getByRole("button", { name: /^Reviu dan evaluasi/ }).click();
  await page.getByRole("button", { name: /^Pemutakhiran SOP/ }).click();
  await btn("Lanjut").click(); await wrong(/^Petugas datanya/); await see("83-evidence"); await right(/^SOP-nya tidak pernah/);

  await open(4);
  for (const band of await page.locator(".l84-band-btn").all()) await band.click();
  await see("84-map"); await btn("Lanjut").click();
  for (const [task, band] of [["Menelepon", /Pemeriksaan/], ["Menjawab", /Penyebarluasan/], ["Menyepakati", /Perencanaan/], ["Meminta", /Pengumpulan/]]) {
    await page.locator(".l84-task-tile", { hasText: task }).click();
    await page.locator(".l84-slot").filter({ hasText: band }).click();
  }
  await see("84-tasks"); await btn("Lanjut").click();
  await wrong("Analisis"); await right("Evaluasi"); await btn("Lanjut").click();
  await wrong(/^Daftar nama dan NIK/); await see("84-case-1"); await right(/^Rekap penerima/); await btn("Lanjut").click();
  await wrong("Sangir"); await see("84-case-2"); await right("Pauh Duo"); await btn("Lanjut").click();
  await wrong(/^Tahun datanya/); await right(/^Yang dihitung/); await btn("Lanjut").click();
  await wrong(/^Tabelnya tanpa baris/); await see("84-case-4"); await right(/^Tabelnya, dengan catatan/); await btn("Lihat ringkasan").click();
  await expect(page.getByText("Peta Besar Proses Bisnis Statistik (GSBPM)")).toBeVisible();
  await see("84-summary");
}
