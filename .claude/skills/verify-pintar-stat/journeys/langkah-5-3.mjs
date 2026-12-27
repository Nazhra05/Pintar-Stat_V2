// 5.3 Standar Data: the careless way on every screen, then the thoughtful one, then the standard of the own
// data (one from the catalogue, one written), up to the saved summary. Needs `up --state course-done`.
// Fields, data and officers are read from the screen; in here stand only the words to search with.

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";
// What an officer would type, and the standard that counts just that; null when the catalogue has none
const SEARCH = {
  "Jumlah siswa": ["peserta didik", "jumlah peserta didik"],
  "Orang yang datang ke pemandian air panas": ["wisata", "jumlah pengunjung objek wisata"],
  "Orang yang mendaftar mencari kerja": ["pencari kerja", "jumlah pencari kerja terdaftar"],
  "Jagung pipilan di gudang": ["jagung", "total stok jagung"],
  "Anak yang berhenti sekolah": ["putus sekolah", "jumlah peserta didik putus sekolah"],
  "Surat izin usaha yang keluar": ["izin usaha", "jumlah izin usaha yang diterbitkan"],
  "Menara telekomunikasi": ["menara", null],
  "Orang yang mendonorkan darah": ["donor", null],
  "Anjing yang sudah divaksin rabies": ["rabies", null],
  "Pedagang di pasar": ["pedagang", null],
};
// How the officers say they work, and the part of the standard that settles it
const SAYS = [["Kotakku", "Satuan"], ["Kutandai", "Definisi"], ["Kuhitung", "Ukuran"], ["Kupisahkan", "Klasifikasi"]];

export default async function standarData({ page, expect, step, shot, db, fillCard, setDataku, storedDataku }) {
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
    db("select count(*)::int as n from step_completions sc join course_steps cs on cs.id = sc.step_id where cs.name = 'Standar Data'");
  const before = await rows();

  /** Looks at every field: { hectares, note }. */
  const fields = async () => {
    const found = [];
    for (const field of await page.getByRole("button", { name: /^Kebun / }).all()) {
      const [, hectares] = /, (\d) hektare$/.exec(await field.getAttribute("aria-label"));
      await field.click();
      found.push({ hectares: Number(hectares), note: await field.locator("span").textContent() });
    }
    return found;
  };
  const total = (all) => all.reduce((sum, { hectares }) => sum + hectares, 0);
  const ripe = (all) => total(all.filter(({ note }) => note.startsWith("Sudah dipanen.")));
  const area = page.getByRole("textbox", { name: "Luas panen jagung (ha)" });
  const catalogue = page.getByRole("searchbox");
  const needs = page.getByRole("group", { name: "Tiga data" }).getByRole("button");
  const takeStandard = async (word, name, label = "Pakai standar ini") => {
    await catalogue.fill(word);
    await button(name).click();
    await button(label).click();
  };

  step("the form: every field added up, and shellers without work");
  await page.goto("/belajar/kelas-5/langkah-3");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("dialog", { name: /Isi luas panen jagung/ })).toBeVisible();
  await page.waitForTimeout(1500); await shot("instruction", { fullPage: false });
  await start(/Isi luas panen jagung/);
  await view("form", { fullPage: false });
  await expect(dock("Kirim templatnya")).toBeDisabled();
  await expect(button("Buka katalog BPS")).toBeVisible();
  const first = await fields();
  expect([total(first), ripe(first)]).toEqual([7, 5]);
  await area.fill("7");
  await dock("Kirim templatnya").click();
  await says("2 mesin menganggur.");
  await expect(page.locator(".l53-neighbour")).toBeVisible();
  await view("form-all", { fullPage: false });

  step("other fields: too little, then square metres");
  await again("Coba kebun yang lain");
  expect(await fields()).not.toEqual(first);
  await area.fill("1");
  await dock("Kirim templatnya").click();
  await says("hektare membusuk.");
  await view("form-short", { fullPage: false });
  await again("Coba kebun yang lain");
  await area.fill(String(ripe(await fields()) * 10000));
  await dock("Kirim templatnya").click();
  await says("Keempat kebunmu bersama-sama hanya");
  await expect(page.getByText(/Di pinggir jalanmu parkir/)).toBeVisible();
  await view("form-metres", { fullPage: false });

  step("the catalogue, and only what was harvested ripe");
  await again("Coba kebun yang lain");
  await button("Buka katalog BPS").click();
  await expect(page.getByText("luas area tanaman yang telah diambil hasilnya setelah tanaman tersebut cukup umur")).toBeVisible();
  await area.fill(String(ripe(await fields())));
  await view("form-catalogue");
  await dock("Kirim templatnya").click();
  await says("Semua mesin bekerja."); await says("Standar Data");
  await view("form-right", { fullPage: false });
  await dock("Lanjut").click();

  step("three data: written by hand, visits for people, and a question");
  await start(/Tentukan arti yang dipakai/);
  await view("search", { fullPage: false });
  await expect(needs).toHaveCount(3);
  await catalogue.fill("siswa");
  await expect(page.locator(".l53-hit")).toHaveCount(6);
  await page.locator(".l53-hit").nth(0).click();
  await view("search-siswa");
  await button("Tulis sendiri").click();
  await expect(needs.nth(1)).toHaveAttribute("aria-pressed", "true"); // on to the next one
  await expect(catalogue).toHaveValue("");
  await takeStandard("wisata", "jumlah kunjungan wisatawan nusantara");
  await catalogue.fill("menara");
  await expect(page.getByText("Tidak ada hasil untuk “menara”. Coba kata lain.")).toBeVisible();
  await view("search-nothing", { fullPage: false });
  await expect(dock("Kirim ketiganya")).toBeDisabled();
  await button("Tanya Diskominfo").click();
  await view("search-chosen", { fullPage: false });
  await dock("Kirim ketiganya").click();
  await says("Siswa belajar sambil berdiri."); await says("Satu data lain juga bermasalah.");
  await expect(page.getByText("Dibuatkan 12 loker.")).toBeVisible();
  await view("search-lockers", { fullPage: false });
  await view("search-lockers-full");

  step("other data: asking for what exists");
  await again("Coba data yang lain");
  for (let i = 0; i < 3; i++) await button("Tanya Diskominfo").click();
  await dock("Kirim ketiganya").click();
  await says("dua minggu itu terbuang");
  await view("search-asked");

  step("other data: searched with the words of the catalogue");
  await again("Coba data yang lain");
  const names = await needs.locator("strong").allTextContents();
  for (const [i, name] of names.entries()) {
    await needs.nth(i).click();
    const [word, standard] = SEARCH[name];
    if (standard) await takeStandard(word, standard);
    else {
      await catalogue.fill(word);
      await expect(page.getByText(`Tidak ada hasil untuk “${word}”. Coba kata lain.`)).toBeVisible();
      await button("Tanya Diskominfo").click();
    }
  }
  await dock("Kirim ketiganya").click();
  await says("Semua pesanan datang dengan jumlah yang pas."); await says("Walidata");
  await view("search-right");
  await dock("Lanjut").click();

  step("two officers: the definition agreed on everywhere");
  const pairs = page.getByRole("region", { name: /^Laporan \d$/ });
  const tabs = page.getByRole("group", { name: "Pilih laporan" }).getByRole("button");
  /** One pair after the other, up to the button that sends all three; `partOf` reads the pair on the stage. */
  const answerPairs = async (partOf, name) => {
    for (let i = 0; i < 3; i++) {
      const pair = page.getByRole("region", { name: `Laporan ${i + 1}`, exact: true });
      await expect(pair).toBeVisible();
      await expect(pairs).toHaveCount(1);
      await expect(dock(i < 2 ? "Laporan berikutnya" : "Hitung sekali lagi")).toBeDisabled();
      const part = await partOf(pair);
      await pair.getByRole("radio", { name: part }).click();
      await expect(tabs.nth(i)).toContainText(part);
      await view(`${name}-${i + 1}`, { fullPage: false });
      if (i < 2) await dock("Laporan berikutnya").click();
    }
    await expect(page.locator(".ila-result")).toHaveCount(0); // nothing is judged before all three are sent
  };
  await start(/Buat laporan kedua petugas sama/);
  await expect(tabs).toHaveCount(3);
  await view("officers", { fullPage: false }); await view("officers-full");
  await answerPairs(() => "Definisi", "officers-definition");
  await dock("Hitung sekali lagi").click();
  await expect(pairs).toHaveCount(3);
  await says("Laporan mereka masih berbeda."); await says("Definisi sudah disepakati.");
  await expect(pairs.first().locator(".l53-report")).toHaveText(["5", "50.000"]);
  await view("officers-differ", { fullPage: false }); await view("officers-differ-full");

  step("other fields: the part in which they differ");
  await again("Coba kebun yang lain");
  const settles = async (pair) => {
    const spoken = (await pair.locator(".l53-says").allTextContents()).join(" ");
    return SAYS.find(([word]) => spoken.includes(word))[1];
  };
  await answerPairs(settles, "officers-chosen");
  // Back to the first pair: its answer can still be changed
  await tabs.nth(0).click();
  const firstPair = page.getByRole("region", { name: "Laporan 1", exact: true });
  const firstPart = await settles(firstPair);
  await expect(firstPair.getByRole("radio", { name: firstPart })).toBeChecked();
  await firstPair.getByRole("radio", { name: "Konsep" }).click();
  await expect(tabs.nth(0)).toContainText("Konsep");
  await firstPair.getByRole("radio", { name: firstPart }).click();
  await dock("Hitung sekali lagi").click();
  await says("Laporan Wati dan Dodi sekarang sama."); await says("Konsep");
  for (const pair of await pairs.all()) {
    const [one, other] = await pair.locator(".l53-report").allTextContents();
    expect(one).toBe(other);
  }
  await view("officers-same");
  await dock("Lanjut").click();

  step("the own data: a standard from the catalogue is taken over word for word");
  // From here without motion
  await page.emulateMedia({ reducedMotion: "reduce" });
  const openWith = async (dataku) => {
    await setDataku(dataku);
    await page.reload();
    await page.waitForLoadState("networkidle");
    await start(/Isi Standar Data untuk datamu/);
  };
  await openWith({ sector: "pendidikan", schedule: "Semesteran", daftarDataFilled: true });
  await view("own-search");
  await expect(page.getByRole("link", { name: "Buka katalog lengkapnya" })).toHaveAttribute("target", "_blank");
  await takeStandard("peserta didik", "jumlah peserta didik");
  await expect(page.getByLabel("Satuan", { exact: true })).toHaveValue("orang");
  await expect(page.getByLabel("Tulis satu kasus")).toHaveCount(0); // taken over as it is
  await view("own-found");
  expect((await storedDataku()).standarData).toBeUndefined(); // nothing is stored before the learner saves it
  await dock("Simpan ke Dataku").click();
  await says("Angkamu bisa dibandingkan dengan kabupaten lain.");
  await expect.poll(storedDataku).toMatchObject({
    schedule: "Semesteran", daftarDataFilled: true,
    standarData: { konsep: "peserta didik", ukuran: "total", satuan: "orang" },
  });
  await view("own-found-saved");

  step("the own data without a standard: what was there stays, and a swapped Ukuran and Satuan reads oddly");
  await openWith({ sector: "kominfo", schedule: "Tahunan", daftarDataFilled: true, standarData: { konsep: "Menara komunikasi" } });
  await catalogue.fill("menara");
  await expect(page.getByText("Tidak ada hasil untuk “menara”. Coba kata lain.")).toBeVisible();
  await dock("Lihat isianku").click();
  await expect(page.getByLabel("Konsep", { exact: true })).toHaveValue("Menara komunikasi");
  const fill = async (values) => {
    for (const [name, value] of Object.entries(values)) await page.getByLabel(name, { exact: true }).fill(value);
  };
  await fill({ Definisi: "Bangunan khusus untuk perangkat telekomunikasi", Klasifikasi: "wilayah", Ukuran: "unit", Satuan: "Total" });
  await expect(page.getByText('"unit" adalah satuan.')).toBeVisible();
  await expect(page.getByText('"Total" adalah ukuran.')).toBeVisible();
  await expect(page.getByText("Unit, dalam Total.")).toBeVisible();
  await expect(dock("Simpan ke Dataku")).toBeDisabled();
  await view("own-swapped");
  await fill({ Ukuran: "total", Satuan: "unit" });
  await expect(dock("Simpan ke Dataku")).toBeDisabled(); // the confusing case is still open
  await page.getByLabel("Tulis satu kasus yang membingungkan di kantormu").fill("menara di atas atap");
  await button("Tidak ikut dihitung").click();
  await expect(page.getByLabel("Definisi", { exact: true })).toHaveValue(/telekomunikasi\. Menara di atas atap tidak ikut dihitung\.$/);
  await view("own-written");
  await dock("Simpan ke Dataku").click();
  await says("Isianmu tersimpan di Dataku."); await says("Diskominfo");
  await view("own-written-saved", { fullPage: false });

  step("the summary saves the Langkah once");
  const saved = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/belajar/kelas-5/langkah-3"));
  await dock("Lihat ringkasan").click();
  expect((await saved).ok()).toBe(true);
  await expect(page.getByRole("heading", { name: "Standar Data", exact: true })).toBeVisible();
  await fillCard();
  await expect(page.locator(".ila-summary")).toContainText("Diskominfo");
  await expect(page.getByText("Hasil belajar belum tersimpan.")).toHaveCount(0);
  await view("summary");
  expect(before[0].n).toBeLessThanOrEqual(1); // 0 the first time
  expect((await rows())[0].n).toBe(1);

  step("Ulangi starts again, and Dataku stays");
  await button("Ulangi").click();
  await start(/Isi luas panen jagung/);
  await expect(area).toHaveValue("");
  await expect.poll(storedDataku).toMatchObject({ schedule: "Tahunan", standarData: { konsep: "Menara komunikasi", satuan: "unit" } });

  step("the standard is kept in Pustaka");
  await page.goto("/pustaka");
  await button("Dataku").click();
  await expect(page.getByText("Menara komunikasi", { exact: true }).first()).toBeVisible();
  await view("pustaka");
}
