// 7.3 Format Terbuka: the careless way on every screen, then the thoughtful one, up to the saved summary,
// and the four answers about the own file in Pustaka. Run from any `up` state in which 7.3 is open.
// Every case is read from the screen, never from a list in here.

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";
const MACHINES = /^(Mesin|Aplikasi|Timbangan|Bel |Program|Robot|Pengeras)/;
const PICTURE_ONLY = /cuma foto|foto profil/;

export default async function formatTerbuka({ page, expect, step, shot, db, fillCard, setDataku, storedDataku }) {
  page.setDefaultTimeout(6000);
  const dock = (name) => page.locator(".ila-dock").getByRole("button", { name, exact: true });
  const says = (text) => expect(page.locator(".ila-result").last()).toContainText(text);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const group = (name) => page.getByRole("group", { name, exact: true });
  const start = async (task) => {
    const dialog = page.getByRole("dialog", { name: task });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Mulai" }).click();
    await expect(dialog).toBeHidden();
  };
  // Waits until everything that moves has come to rest
  const view = async (name) => {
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
    // .ila-viewport cuts off what is too wide, so the stage is measured as well; inside a picture nothing counts
    expect(await page.evaluate(() => [...document.querySelectorAll("main *")]
      .filter((one) => !one.ownerSVGElement && one.getBoundingClientRect().right > innerWidth + 1).map((one) => one.className?.baseVal ?? one.className))).toEqual([]);
    await shot(name, { fullPage: true });
  };
  // Presses the button for another try; the same task is not told twice
  const again = async (name) => {
    await dock(name).click();
    await expect(page.locator(".ila-result")).toHaveCount(0);
    await expect(page.getByRole("dialog")).toBeHidden();
  };

  /* ---------- Screen 1 ---------- */
  const tray = group("Berkas di mesin");
  const files = () => page.locator(".l73-files .l73-tile strong").allTextContents();
  const shirts = () => page.locator(".l73-line [role=img]").evaluateAll((all) => all.map((one) => one.getAttribute("aria-label")));
  const load = async (name) => {
    await button(`Masukkan ke mesin: ${name}`).click();
    await expect(tray.getByRole("button", { name: `Ambil kembali: ${name}` })).toBeVisible();
  };

  /* ---------- Screen 2 ---------- */
  /** The rows of the sheet: { name, number, marked, player }. */
  const rows = () => page.locator(".l73-sheet tr").evaluateAll((all) => all.map((row) => {
    const cell = row.children[1];
    const name = cell.firstChild.textContent;
    return {
      name,
      number: Number(row.children[2].textContent) || null,
      marked: cell.className.includes("marked"),
      player: /^[A-Z][a-z]+$/.test(name) && name !== "Nama",
    };
  }));
  const throwOut = (name) => button(`Buang baris ${name}`).click();
  const tidy = async () => {
    for (const { name, player } of await rows()) if (!player && name !== "Nama") await throwOut(name);
  };
  const writeColor = async () => {
    await button("Tambah kolom").click();
    for (const { name, marked } of await rows()) if (marked) await page.locator(".l73-value").and(page.getByRole("button", { name: new RegExp(` ${name}: `) })).click();
  };

  /* ---------- Screen 3 ---------- */
  const receivers = () => page.locator(".l73-receivers li").evaluateAll((all) => all.map((one) => ({
    who: one.querySelector("strong").textContent,
    text: one.querySelector("p").textContent,
  })));
  const give = async (choose) => {
    for (const { who, text } of await receivers()) {
      await group(`Kiriman untuk ${who}`).getByRole("button", { name: choose(who, text), exact: true }).click();
    }
  };
  const fitting = (paper) => (who, text) => (MACHINES.test(who) ? "CSV" : PICTURE_ONLY.test(text) ? "Gambar" : paper);

  /* ---------- Screen 4 ---------- */
  const answer = (question, yes) => page.getByRole("group", { name: question }).getByRole("button", { name: yes ? "Sudah" : "Belum", exact: true }).click();

  const saves = () =>
    db("select count(*)::int as n from step_completions sc join course_steps cs on cs.id = sc.step_id where cs.name = 'Format Terbuka'");
  const before = await saves();

  step("shirts: the photo, then the signed letter and another tempting one");
  await page.goto("/belajar/kelas-7/langkah-3");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("dialog", { name: /Pesan kaus/ })).toBeVisible();
  await page.waitForTimeout(1500); await shot("instruction", { fullPage: false });
  await start(/Pesan kaus/);
  await view("shirts");
  await expect(dock("Cetak kausnya")).toBeDisabled();
  await expect(page.locator(".l73-page")).toHaveCount(0); // the files are closed, and nothing says to open them
  const offered = await files();
  for (const name of offered) {
    await button(`Lihat isi ${name}`).click();
    await expect(page.locator(".l73-page")).toHaveCount(1);
    await view(`shirts-open-${name.toLowerCase().replaceAll(" ", "-")}`);
  }
  await load("Foto dari WA");
  await button("Ambil kembali: Foto dari WA").click();
  await expect(dock("Cetak kausnya")).toBeDisabled(); // everything can be taken back
  await button("Masukkan ke mesin: Foto dari WA").scrollIntoViewIfNeeded();
  const from = await button("Masukkan ke mesin: Foto dari WA").boundingBox();
  const to = await page.locator(".l73-machine").boundingBox();
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 12 });
  await page.mouse.up();
  await expect(tray.getByRole("button")).toHaveCount(1);
  await view("shirts-loaded");
  await dock("Cetak kausnya").click();
  await says("Lima kaus bergambar foto tabel."); await says("jempol");
  expect(await shirts()).toEqual(Array(5).fill("Kaus bergambar Foto dari WA"));
  await page.mouse.move(5, 5); // the pointer rests on the button after the click
  await expect(dock("Cetak untuk tim lain")).toHaveCSS("background-color", AMBER);
  await view("shirts-photo");
  // One tempting file per round, each with its own print
  const wrong = { "Pindaian bertanda tangan": "stempelnya", "PDF yang rapi": "nama kelima pemain", "Tangkapan layar": "baterainya", "Surat dari Word": "gambar tabel", "Poster tim": "bintangnya", "Berkas CSV": "satu kalimat panjang", "Berkas Excel": "Kotak-kotaknya kosong" };
  let last = offered;
  // The name of a file says nothing: the CSV of the second round is a sentence, the Excel file of the third a photo
  for (const name of ["Berkas CSV", "Berkas Excel", "PDF yang rapi"]) {
    await again("Cetak untuk tim lain");
    const now = await files();
    expect(now).not.toEqual(last);
    last = now;
    await button(`Lihat isi ${name}`).click(); await view(`shirts-open-later-${name.toLowerCase().replaceAll(" ", "-")}`);
    await load(name);
    await dock("Cetak kausnya").click();
    await says(wrong[name]);
    await view(`shirts-${name.toLowerCase().replaceAll(" ", "-")}`);
  }

  step("shirts: the plain file");
  await again("Cetak untuk tim lain");
  await load("Berkas CSV");
  await dock("Cetak kausnya").click();
  await says("Lima kaus, lima nama, lima nomor."); await says("Format terbuka"); await says("XLSX");
  for (const label of await shirts()) expect(label).toMatch(/^Kaus [A-Z][a-z]+ nomor \d+$/);
  await expect(page.locator(".l73-here")).toHaveCount(0);
  await expect(dock("Lanjut")).not.toHaveCSS("background-color", AMBER);
  await view("shirts-right"); await dock("Lanjut").click();

  step("sheet: sent as it is");
  await start(/Siapkan tabel/); await view("sheet");
  const first = await rows();
  await dock("Cetak kausnya").click();
  await says("“TOTAL”"); await says("bernomor 45"); await says("kipernya kedinginan");
  expect(await shirts()).toEqual(expect.arrayContaining(["Kaus Nama nomor Nomor", "Kaus TOTAL nomor 45", "Kaus Mengetahui, Kepala Bidang"]));
  await view("sheet-untouched");

  step("sheet: tidy, but the color stays a color");
  await again("Siapkan tabel lain");
  expect(await rows()).not.toEqual(first);
  await tidy(); await view("sheet-tidy");
  await dock("Cetak kausnya").click();
  await says("Mesinnya tidak melihat warna."); expect(await shirts()).toHaveLength(5);
  await view("sheet-color");

  step("sheet: the column names and a player thrown out");
  await again("Siapkan tabel lain");
  await tidy(); await writeColor();
  await throwOut("Nama");
  const players = (await rows()).filter(({ player }) => player);
  await throwOut(players[4].name);
  await view("sheet-too-much");
  await dock("Cetak kausnya").click();
  await says(`Mesinnya mengira ${players[0].name} itu judul kolom`); await says(`${players[4].name} ikut terbuang`);
  expect(await shirts()).toEqual(expect.arrayContaining([`Tidak ada kaus untuk ${players[0].name}`, `Tidak ada kaus untuk ${players[4].name}`]));
  await view("sheet-lost");

  step("sheet: everything taken back once, then right");
  await again("Siapkan tabel lain");
  await throwOut("Nama"); await button("Kembalikan baris Nama").click();
  await button("Tambah kolom").click(); await button(/^Buang kolom/).click();
  await tidy(); await writeColor();
  await view("sheet-ready");
  await dock("Cetak kausnya").click();
  await says("Lima pemain, lima kaus yang pas."); await expect(page.locator(".l73-here")).toHaveCount(0);
  expect(await shirts()).toHaveLength(5);
  await view("sheet-right"); await dock("Lanjut").click();

  step("receivers: PDF for all, CSV for all, then what each can use");
  await start(/Kirim berkas ke empat/); await view("receivers");
  await expect(dock("Kirim keempatnya")).toBeDisabled();
  const asked = await receivers();
  await give(() => "PDF");
  await expect(page.locator(".ila-result")).toHaveCount(0); // nothing is judged before it is sent
  await view("receivers-chosen");
  await dock("Kirim keempatnya").click();
  await says("kiriman tidak bisa dipakai."); await expect(page.locator(".l73-outcomes")).toContainText("mengetik ulang isinya sampai malam");
  await expect(page.locator(".l73-outcomes").getByText("Yang bisa dipakai")).toHaveCount(await page.locator(".l73-outcome--wrong").count());
  await view("receivers-pdf");
  await again("Kirim ke yang lain");
  expect(await receivers()).not.toEqual(asked);
  await give(() => "CSV");
  await dock("Kirim keempatnya").click();
  await says("kiriman tidak bisa dipakai."); await view("receivers-csv");
  await again("Kirim ke yang lain");
  await give(fitting("PDF"));
  const [one] = await receivers();
  const pressed = group(`Kiriman untuk ${one.who}`).locator("[aria-pressed=true]");
  await pressed.click(); await expect(dock("Kirim keempatnya")).toBeDisabled(); // taken back
  await group(`Kiriman untuk ${one.who}`).getByRole("button", { name: fitting("Gambar")(one.who, one.text), exact: true }).click();
  await dock("Kirim keempatnya").click();
  await says("Keempat kiriman langsung dipakai."); await expect(page.locator(".l73-outcome--right")).toHaveCount(4);
  await view("receivers-right"); await dock("Lanjut").click();

  step("the own file: without a Dataku a notice, with one the four answers");
  await start(/Periksa berkas aslimu/);
  await setDataku(null);
  await page.reload();
  await page.waitForLoadState("networkidle");
  await start(/Periksa berkas aslimu/);
  await expect(page.getByText(/Dataku belum ada/)).toBeVisible();
  await expect(page.getByText(/jawabanmu tidak dicatat/)).toBeVisible();
  await view("own-example");
  // An earlier "sudah" for the kecamatan, which is taken back below
  await setDataku({
    sector: "pendidikan",
    schedule: "Tahunan",
    qualityCheck: { akurasiChecked: false, kelengkapanChecked: true, kerahasiaanChecked: false, formatTerbukaChecked: false },
  });
  await page.reload();
  await page.waitForLoadState("networkidle");
  await start(/Periksa berkas aslimu/);
  await expect(page.getByText(/Dataku belum ada/)).toHaveCount(0);
  await answer(/tahun lalu/, true); await answer(/kecamatan/, false); await answer(/NIK/, true);
  await expect(dock("Lihat ringkasan")).toBeDisabled();
  await answer(/terbaca mesin/, false);
  expect((await storedDataku()).qualityCheck.kelengkapanChecked).toBe(true); // written with the button, not before
  await view("own-answered");

  step("the summary saves the Langkah once, and Dataku the answers");
  const saved = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/belajar/kelas-7/langkah-3"));
  await dock("Lihat ringkasan").click();
  expect((await saved).ok()).toBe(true);
  await expect(page.getByRole("heading", { name: "Format Terbuka", exact: true })).toBeVisible();
  await fillCard();
  await expect(page.getByText("Hasil belajar belum tersimpan.")).toHaveCount(0);
  await view("summary");
  const after = await saves();
  expect(before[0].n).toBeLessThanOrEqual(1); // 0 the first time
  expect(after[0].n).toBe(1);
  await expect.poll(storedDataku).toMatchObject({
    sector: "pendidikan",
    schedule: "Tahunan",
    qualityCheck: { akurasiChecked: true, kelengkapanChecked: false, kerahasiaanChecked: true, formatTerbukaChecked: false },
  });

  step("Ulangi starts again, with nothing in the machine");
  await button("Ulangi").click();
  await start(/Pesan kaus/);
  await expect(dock("Cetak kausnya")).toBeDisabled();
  await expect(page.locator(".l73-files .l73-tile")).toHaveCount(4);

  step("Pustaka names what passed and what is open");
  await page.goto("/pustaka");
  await button("Dataku").click();
  await expect(page.getByText("sudah lolos: perbandingan dengan tahun lalu, kolom nama dan NIK.")).toBeVisible();
  await expect(page.getByText("Masih terbuka: kecamatan yang belum masuk, format berkas.")).toBeVisible();
  await page.getByText("Pemeriksaan mutu").scrollIntoViewIfNeeded();
  await shot("pustaka", { fullPage: false });
}
