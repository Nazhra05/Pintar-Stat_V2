// 6.2 Metadata Variabel: the careless way on every screen, then the thoughtful one, then the card of the own
// data (an example dataset, a renamed one with personal data), up to the saved summary. Needs `up --state course-done`.
// Columns and boats are read from the screen; in here stands only what somebody knows about them.

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";
const LIMITS = {
  "umur warga": [0, 120],
  "lama sakit pegawai dalam satu bulan": [0, 31],
  "tanggal lahir, hanya tanggalnya": [1, 31],
  "nilai ulangan murid SD": [0, 100],
  "lama listrik menyala dalam satu hari": [0, 24],
};
const TYPES = {
  Teks: ["Nomor telepon", "Kode kecamatan", "Nomor kamar", "Nomor kupon", "Kode hadiah"],
  Angka: ["Jumlah anak", "Jumlah malam", "Jumlah tamu", "Beras hadiah (kg)"],
  Tanggal: ["Tanggal lahir", "Tanggal datang", "Tanggal ambil"],
};
// What the notebook says about each column
const CARD = {
  "Perahu rusak": ["Di akhir bulan", "Tulis dengan angka"],
  Penyewa: ["Selama sebulan", "Kalau tutup: beri catatan"],
  "Uang sewa (ribu rupiah)": ["Sejak awal tahun", "Belum dibayar: tunggu dulu"],
  "Bensin (liter)": ["Selama sebulan", "Kalau didayung: tulis 0"],
  Pelampung: ["Di akhir bulan", "Yang robek: tidak dihitung"],
  "Perahu terbalik": ["Sejak awal tahun", "Tulis dengan angka"],
  "Jam sewa": ["Selama sebulan", "Setengah jam: tulis 1"],
  "Perahu di dermaga": ["Di akhir bulan", "Pinjaman: ikut dihitung"],
};
const STANDARD = {
  konsep: "Menara komunikasi",
  definisi: "Bangunan khusus perangkat telekomunikasi yang berdiri pada akhir tahun",
  klasifikasi: "Status: Aktif, Tidak Aktif",
  ukuran: "Total",
  satuan: "unit",
};
const NON_NEGATIVE = "Paling kecil 0, kotak kosong diberi catatan";
const OPEN = "Ya, boleh dibuka umum";
const CLOSED = "Tidak, hanya untuk kantor";
const OWN_NAME = { name: "Daftar Penerima Kursi Roda" };
// Every mistake on the last screen: the dataset, what is chosen (type, rule, access), what happens, what the hint asks, the repair
const MISTAKES = [
  ["text", { sector: "kominfo" }, ["Teks", NON_NEGATIVE, OPEN], "Totalnya tidak keluar.", "Apakah isi semua barisnya perlu dijumlahkan?", ["Tipe Data", "Angka tanpa koma"]],
  ["decimal", { sector: "kominfo" }, ["Angka dengan koma", NON_NEGATIVE, OPEN], "Tari menulis setengah unit.", "Bisakah isinya setengah unit?", ["Tipe Data", "Angka tanpa koma"]],
  ["whole", { sector: "pupr" }, ["Angka tanpa koma", NON_NEGATIVE, OPEN], "Angka di belakang komanya hilang.", "Bisakah isinya setengah km?", ["Tipe Data", "Angka dengan koma"]],
  ["percent", { sector: "kominfo" }, ["Angka tanpa koma", "Dari 0 sampai 100 persen", OPEN], "Isian Tari tertahan.", "Isian seperti apa saja yang harus bisa masuk ke kolommu?", ["Aturan Validasi", NON_NEGATIVE]],
  ["closed", { sector: "kominfo" }, ["Angka tanpa koma", NON_NEGATIVE, CLOSED], "Warga yang bertanya pulang tanpa jawaban.", "Dari tabelmu, bisakah orang tahu keterangan tentang satu warga?", ["Apakah Variabel dapat Diakses Umum?", OPEN]],
  ["pair", { sector: "kominfo", ...OWN_NAME }, ["Teks", NON_NEGATIVE, CLOSED], "Penjaganya tidak bisa bekerja.", "Isi kolommu angka yang dihitung, atau teks seperti nama dan kode?", ["Tipe Data", "Angka tanpa koma"]],
  ["personal", { sector: "kominfo", ...OWN_NAME }, ["Angka tanpa koma", NON_NEGATIVE, OPEN], "Data warga terbaca oleh siapa saja.", "Selama nama, NIK, atau alamat masih ada di situ, siapa saja yang boleh membukanya?", ["Apakah Variabel dapat Diakses Umum?", CLOSED]],
];

export default async function metadataVariabel({ page, expect, step, shot, db, fillCard, setDataku, storedDataku }) {
  page.setDefaultTimeout(6000);
  const dock = (name) => page.locator(".ila-dock").getByRole("button", { name, exact: true });
  const card = page.locator(".ila-result").last();
  const says = (text) => expect(card).toContainText(text);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const start = async (task) => {
    const dialog = page.getByRole("dialog", { name: task });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Mulai" }).click();
    await expect(dialog).toBeHidden();
  };
  // Waits until everything that moves has come to rest
  const view = async (name, options = { fullPage: true }) => {
    await page.evaluate(() => { window.lastPlaces = null; });
    await page.waitForFunction(() => {
      for (let el = document.querySelector("main .ila-card, .ila-summary"); el; el = el.parentElement) {
        if (getComputedStyle(el).opacity !== "1") return false;
      }
      const places = [...document.querySelectorAll(".ila-result, main section, main svg, main img")]
        .map((one) => one.getBoundingClientRect()).map(({ x, y }) => `${Math.round(x)} ${Math.round(y)}`).join();
      const still = places === window.lastPlaces && document.getAnimations().every((one) => one.playState !== "running");
      window.lastPlaces = places;
      return still;
    }, null, { polling: 120 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await shot(name, options);
  };
  const again = async (label) => {
    await page.mouse.move(5, 5); // the pointer rests on the button after the click
    await expect(dock(label)).toHaveCSS("background-color", AMBER);
    await dock(label).click();
    await expect(page.locator(".ila-result")).toHaveCount(0);
    await expect(page.getByRole("dialog")).toBeHidden(); // same task: not told twice
  };
  const rows = () =>
    db("select count(*)::int as n from step_completions sc join course_steps cs on cs.id = sc.step_id where cs.name = 'Metadata Variabel'");
  const before = await rows();

  const column = page.locator(".l62-limits strong");
  const open = async (min, max) => {
    await page.getByLabel("Paling kecil").fill(String(min));
    await page.getByLabel("Paling besar").fill(String(max));
    await dock("Buka pintunya").click();
  };
  const scene = page.locator(".l62-gate");

  step("the gatekeeper: 1 to 60 leaves the baby and the grandmother outside");
  await page.goto("/belajar/kelas-6/langkah-2");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("dialog", { name: /Tentukan angka yang boleh masuk/ })).toBeVisible();
  await page.waitForTimeout(1500); await shot("instruction", { fullPage: false });
  await start(/Tentukan angka yang boleh masuk/);
  await expect(column).toHaveText("umur warga");
  await view("gate", { fullPage: false });
  await open(1, 60);
  await says("Bayi 0 tahun dan nenek 87 tahun menangis di luar.");
  await expect(scene).toHaveAttribute("aria-label", /^Masuk: tidak ada\. Tertahan di luar: bayi 0 tahun/);
  await view("gate-narrow", { fullPage: false });

  step("other columns: turned around, without limits, and far too wide");
  await again("Coba kolom yang lain");
  await expect(column).not.toHaveText("umur warga");
  await open(31, 0);
  await says("Semua tertahan di luar.");
  await view("gate-turned", { fullPage: false });
  await again("Coba kolom yang lain");
  await dock("Buka pintunya").click();
  await says("juga masuk.");
  await expect(scene).toHaveAttribute("aria-label", /Tertahan di luar: tidak ada\.$/);
  await view("gate-open", { fullPage: false });
  await again("Coba kolom yang lain");
  await open(0, 999);
  await says("Nilai 850 diumumkan di televisi.");
  await view("gate-wide", { fullPage: false });

  step("what is possible comes in, what is impossible stays out");
  await again("Coba kolom yang lain");
  await open(...LIMITS[await column.textContent()]);
  await says("Yang masuk hanya angka yang mungkin."); await says("Aturan Validasi");
  await view("gate-right", { fullPage: false });
  await dock("Lanjut").click();

  step("the table: whatever consists of digits as a number");
  const choices = page.locator(".l62-choices").getByRole("radiogroup");
  const store = async (typeOf) => {
    await expect(choices).toHaveCount(4);
    for (const group of await choices.all()) {
      const name = await group.getAttribute("aria-label");
      await group.getByRole("radio", { name: typeOf(name), exact: true }).click();
    }
    await dock("Simpan tabelnya").click();
  };
  await start(/Pilih cara menyimpan tiap kolom/);
  await view("types", { fullPage: false });
  await expect(dock("Simpan tabelnya")).toBeDisabled();
  await store((name) => (name.startsWith("Tanggal") ? "Tanggal" : "Angka"));
  await says("Kolom “Nomor telepon” tidak bisa dipakai."); await says("0812 menjadi 812.");
  await expect(page.getByText("Susunya dikirim ke kecamatan 411, yang tidak ada.")).toBeVisible();
  await view("types-numbers", { fullPage: false }); await view("types-numbers-full");

  step("other columns: everything as text");
  await again("Coba tabel yang lain");
  await expect(page.getByRole("columnheader", { name: "Nomor telepon" })).toHaveCount(0);
  await store(() => "Teks");
  await says("kolom lain juga bermasalah.");
  await view("types-text");

  step("other columns: only what is added up is a number");
  await again("Coba tabel yang lain");
  await store((name) => Object.keys(TYPES).find((type) => TYPES[type].includes(name)));
  await says("Semua kolom bisa dipakai."); await says("Tipe Data");
  await view("types-right");
  await dock("Lanjut").click();

  step("the card for Tari: a time for everything, and no rules");
  const boats = page.locator(".l62-boat");
  const table = page.locator(".l62-boats tbody tr");
  await start(/Isi kartu untuk Tari/);
  await expect(boats).toHaveCount(2);
  await view("tari-card", { fullPage: false }); await view("tari-card-full");
  // What was chosen can be taken back
  const first = boats.first().getByRole("button", { name: "Selama sebulan" });
  await first.click();
  await expect(first).toHaveAttribute("aria-pressed", "true");
  await first.click();
  await expect(first).toHaveAttribute("aria-pressed", "false");
  for (const boat of await boats.all()) await boat.getByRole("button", { name: "Di akhir bulan" }).click();
  await dock("Berikan ke Tari").click();
  await says("Komputer tidak bisa menjumlahkan “lima”."); await says("jadi Tari menebak");
  // The remark has a column of its own, and an empty place where Tari wrote none
  await expect(page.locator(".l62-boats").getByRole("columnheader")).toHaveText(["Kotak", "Isian Tari", "Catatan Tari", "Isian kamu", "Catatan kamu"]);
  await expect(table.filter({ hasText: "dermaga tutup" }).getByRole("cell")).toHaveText(["0", "", "kosong", "tutup"]);
  await view("tari-guesses", { fullPage: false }); await view("tari-guesses-full");

  step("other columns: an empty card");
  await again("Coba kolom yang lain");
  await dock("Berikan ke Tari").click();
  await says("Tari memakai angka tahun lalu.");
  await view("tari-empty");

  step("other columns: the card as the notebook says");
  await again("Coba kolom yang lain");
  for (const boat of await boats.all()) {
    for (const label of CARD[await boat.getAttribute("aria-label")]) await boat.getByRole("button", { name: label, exact: true }).click();
  }
  await view("tari-filled");
  await dock("Berikan ke Tari").click();
  await says("Isian Tari sama dengan isianmu."); await says("Referensi Waktu");
  for (const row of await table.all()) {
    const cells = await row.getByRole("cell").allTextContents();
    expect(cells.slice(0, cells.length / 2)).toEqual(cells.slice(cells.length / 2)); // of Tari, and of the learner
  }
  await view("tari-right");
  await dock("Lanjut").click();

  step("the own data: without a choice in 4.2 an example, and an empty Standar Data");
  const count = page.locator(".l62-count");
  const pick = (group, option) =>
    page.getByRole("radiogroup", { name: group, exact: true }).getByRole("radio", { name: option, exact: true }).click();
  const fill = async (name, time, type, rule, access) => {
    await page.getByLabel("Nama Variabel").fill(name);
    await pick("Referensi Waktu", time);
    await pick("Tipe Data", type);
    await pick("Aturan Validasi", rule);
    await pick("Apakah Variabel dapat Diakses Umum?", access);
  };
  // From here without motion
  await page.emulateMedia({ reducedMotion: "reduce" });
  await setDataku(null);
  await page.reload();
  await page.waitForLoadState("networkidle");
  await start(/Isi kartu untuk datamu/);
  await expect(page.getByText(/Dataku belum ada/)).toBeVisible();
  await expect(count).toHaveText(/^0 dari 13/);
  await view("own-example");

  const openWith = async (dataku) => {
    await setDataku(dataku);
    await page.reload();
    await page.waitForLoadState("networkidle");
    await start(/Isi kartu untuk datamu/);
  };

  step("every mistake on the own card: the hint comes at the third, stays behind the question mark, and the repair works");
  const size = page.viewportSize();
  if (size.width < 500) await page.setViewportSize({ width: 360, height: 740 });
  const dialog = page.getByRole("dialog");
  for (const [id, dataset, [type, rule, access], label, ask, repaired] of MISTAKES) {
    await openWith({ ...dataset, schedule: "Tahunan", daftarDataFilled: true });
    await fill("jumlah_isian", "Tahun berjalan", type, rule, access);
    if (id === "personal") await pick("Apakah berkas ini memuat nama, NIK, atau alamat perorangan?", "Ada");
    for (let wrong = 1; wrong <= 3; wrong++) {
      if (wrong > 1) await again("Perbaiki kartunya");
      await dock("Berikan ke Tari").click();
      await says(label);
      await expect(dock("Beri petunjuk")).toHaveCount(wrong < 3 ? 0 : 1);
    }
    await dock("Beri petunjuk").click();
    await expect(card.locator(".ila-hint-ask")).toHaveText(ask);
    await view(`own-hint-${id}`, { fullPage: false });
    const bar = await page.locator(".ila-topbar").boundingBox();
    expect((await card.boundingBox()).y).toBeGreaterThan(bar.y + bar.height);
    await again("Perbaiki kartunya");
    await expect(page.locator(".l62-field--here")).toBeInViewport();
    await button("Lihat petunjuk").click();
    await expect(dialog).toContainText(ask);
    await dialog.getByRole("button", { name: "Mulai" }).click();
    await expect(dialog).toBeHidden();
    await pick(...repaired);
    await dock("Berikan ke Tari").click();
    await expect(dock("Lihat ringkasan")).toBeVisible();
  }
  await page.setViewportSize(size);

  step("the five parts written in 5.3 are counted; a count as text has no total and is not stored");
  await openWith({ sector: "kominfo", schedule: "Tahunan", daftarDataFilled: true, standarData: STANDARD });
  await expect(count).toContainText("5 dari 13");
  await expect(page.locator(".l62-sheet")).toContainText("Menara komunikasi");
  await expect(dock("Berikan ke Tari")).toBeDisabled();
  await page.getByLabel("Nama Variabel").fill("test");
  await expect(page.getByText(/Masih terlalu umum/)).toBeVisible();
  await fill("jumlah_menara", "Tahun berjalan", "Teks", NON_NEGATIVE, "Ya, boleh dibuka umum");
  await expect(count).toContainText("10 dari 13");
  await view("own-filled");
  await dock("Berikan ke Tari").click();
  await says("Totalnya tidak keluar.");
  const example = page.locator(".l62-example");
  await expect(example.getByRole("columnheader")).toHaveText(["Contoh baris", /^jumlah_menara \(unit\)/, "Keterangan"]);
  await expect(example.getByRole("row", { name: /^Total/ }).getByRole("cell")).toHaveText(["kosong", "tidak keluar"]);
  await view("own-text", { fullPage: false });
  await expect.poll(async () => (await storedDataku()).metadataVariabel?.namaVariabel).toBe("");
  await dock("Perbaiki kartunya").click();
  await expect(page.getByRole("radiogroup", { name: "Tipe Data", exact: true })).toBeInViewport();
  await expect(page.locator(".l62-field--here")).toHaveCount(1);
  await view("own-repair", { fullPage: false });
  await pick("Tipe Data", "Angka tanpa koma");
  await dock("Berikan ke Tari").click();
  await says("10 dari 13 isian di INDAH sudah siap.");
  await expect(example.getByRole("row", { name: /^Total/ }).getByRole("cell")).toHaveText(["120", ""]);
  await expect.poll(storedDataku).toMatchObject({
    schedule: "Tahunan",
    daftarDataFilled: true,
    standarData: STANDARD,
    metadataVariabel: {
      namaVariabel: "jumlah_menara",
      referensiWaktu: "Tahun berjalan",
      tipeData: "Numerik (bilangan bulat)",
      aturanValidasi: "Nilai >= 0, sel kosong wajib diberi catatan",
      aksesUmum: "Ya",
    },
  });
  await view("own-saved", { fullPage: false }); await view("own-saved-full");

  step("a renamed dataset: open to the public asks about personal data, and never stays open with it");
  await openWith({ ...(await storedDataku()), name: "Daftar Nama dan NIK Penerima Bantuan" });
  await expect(page.getByLabel("Nama Variabel")).toHaveValue("jumlah_menara"); // what was there stays
  await expect(dock("Berikan ke Tari")).toBeDisabled(); // the question is open
  await fill("nik_penerima", "Tahun berjalan", "Teks", "Banyak digitnya tetap, kotak kosong diberi catatan", "Ya, boleh dibuka umum");
  await expect(dock("Berikan ke Tari")).toBeDisabled();
  await pick("Apakah berkas ini memuat nama, NIK, atau alamat perorangan?", "Ada");
  await dock("Berikan ke Tari").click();
  await says("Data warga terbaca oleh siapa saja.");
  expect((await storedDataku()).metadataVariabel.aksesUmum).not.toBe("Ya");
  await view("own-personal", { fullPage: false });
  await dock("Perbaiki kartunya").click();
  await pick("Apakah Variabel dapat Diakses Umum?", "Tidak, hanya untuk kantor");
  await dock("Berikan ke Tari").click();
  await says("hanya berkas aslimu yang bisa memastikan isiannya");
  await expect(card).not.toContainText(/cocok dengan isi|benar|tepat/i);
  await expect.poll(async () => (await storedDataku()).metadataVariabel).toMatchObject({ namaVariabel: "nik_penerima", tipeData: "Teks / Kategori", aksesUmum: "Tidak" });
  await view("own-renamed");

  step("the summary saves the Langkah once");
  const saved = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/belajar/kelas-6/langkah-2"));
  await dock("Lihat ringkasan").click();
  expect((await saved).ok()).toBe(true);
  await expect(page.getByRole("heading", { name: "Metadata Variabel", exact: true })).toBeVisible();
  await fillCard();
  await expect(page.locator(".ila-summary")).toContainText("walidata");
  await expect(page.getByText("Hasil belajar belum tersimpan.")).toHaveCount(0);
  await view("summary");
  expect(before[0].n).toBeLessThanOrEqual(1); // 0 the first time
  expect((await rows())[0].n).toBe(1);

  step("Ulangi starts again with another column, and Dataku stays");
  await button("Ulangi").click();
  await start(/Tentukan angka yang boleh masuk/);
  await expect(page.getByLabel("Paling kecil")).toHaveValue("");
  await expect(column).not.toHaveText("umur warga"); // reloaded on the last screen, so the first case came before
  expect((await storedDataku()).metadataVariabel).toMatchObject({ namaVariabel: "nik_penerima", aksesUmum: "Tidak" });
  await page.reload();
  await page.waitForLoadState("networkidle");
  await start(/Tentukan angka yang boleh masuk/);
  await expect(column).toHaveText("umur warga");
  await open(0, 999);
  await says("Kuenya dipesan dengan 250 lilin.");
  await view("gate-cake", { fullPage: false });

  step("the metadata is kept in Pustaka");
  await page.goto("/pustaka");
  await button("Dataku").click();
  await expect(page.getByText(/nik_penerima/).first()).toBeVisible();
  await view("pustaka");
}
