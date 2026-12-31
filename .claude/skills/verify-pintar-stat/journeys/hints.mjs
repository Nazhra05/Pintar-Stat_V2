// The hint after three wrong tries, on every screen of Kelas 0 (360 px wide on mobile): the button only at the third,
// and "?" tells the story again with the hint at its end. "?" also draws the eye once, after the first wrong try.
// One Langkah alone, so that they can run side by side: LANGKAH=0-3. For the Langkah with a result card: `hints-random.mjs`. Run from `up --state course-done`.
export default async function hints({ page, expect, step, shot }) {
  page.setDefaultTimeout(6000);
  if (page.viewportSize().width < 500) await page.setViewportSize({ width: 360, height: 640 });
  const dock = (name) => page.locator(".ila-dock").getByRole("button", { name, exact: true });
  const button = (name) => page.getByRole("button", { name });
  const hintButton = button("Beri petunjuk");
  const next = page.locator(".moment-next");
  const all = async () => { await page.locator(".moment-say").click({ force: true }); await expect(next).toBeVisible(); };
  // Through everything that is told, up to the work; returns the last text
  const listen = async () => {
    let text = "";
    while (await page.locator(".moment").count()) {
      await all(); text = await page.locator(".moment").innerText();
      await next.click(); await page.waitForTimeout(450);
    }
    return text;
  };
  await page.addInitScript(() => {
    window.looks = 0;
    document.addEventListener("animationstart", (event) => { if (event.animationName === "ila-instruction-ring") window.looks += 1; });
  });
  const looks = () => page.evaluate(() => window.looks);
  let langkah = 1;
  const wanted = (l) => { langkah = l; return !process.env.LANGKAH || process.env.LANGKAH === `0-${l}`; };
  const open = async (at) => {
    await page.goto(`/belajar/kelas-0/langkah-${langkah}`);
    await page.evaluate(([key, v]) => localStorage.setItem(key, v), [`ila-progress:kelas-0-${langkah}`, String(at)]);
    await page.reload(); await page.waitForLoadState("networkidle"); await page.waitForTimeout(500);
    await listen();
  };
  // attempt(i) ends with a wrong result; `again` is the button for another try, `story` whether a new case is told
  const stuck = async (name, at, attempt, again, story) => {
    step(`${name}: two wrong tries without a button, the third with one`);
    await open(at);
    for (let i = 0; i < 3; i++) {
      await attempt(i);
      await expect(page.locator(".moments--wrong")).toBeVisible(); await all();
      while ((await next.innerText()) !== again) { await expect(hintButton).toHaveCount(0); await next.click(); await page.waitForTimeout(100); await all(); }
      if (i < 2) {
        await expect(hintButton).toHaveCount(0); expect(await looks()).toBe(i);
        await next.click(); await page.waitForTimeout(450);
        if (story) await listen();
        await expect.poll(looks).toBe(1);
      }
    }
    await expect(hintButton).toBeVisible(); await page.waitForTimeout(400); await shot(`${name}-button`, { fullPage: false });
    await hintButton.click(); await page.waitForTimeout(450); await all();
    await expect(hintButton).toHaveCount(0); await expect(next).toHaveText(again); await expect(next).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await page.waitForTimeout(400); await shot(`${name}-hint`, { fullPage: true });
    const hint = await page.locator(".moment-say").innerText();
    await next.click(); await page.waitForTimeout(450);
    if (story) await listen();
    await button("Lihat petunjuk").click(); await page.waitForTimeout(450);
    expect(await listen()).toContain(hint);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.waitForTimeout(600); expect(await looks()).toBe(1);
  };
  const give = async (paper, guests) => {
    for (const guest of guests) { await button(paper).click(); await button(new RegExp(`^${guest},`)).click(); }
  };
  if (wanted(1)) {
    await stuck("01-guests", 0, async (i) => {
      await give(i === 2 ? "Daftar nama" : "Rekap jumlah", [["Kurir", "Kepala dinas"], ["Petugas loket", "Kurir"], ["Sopir truk", "Penyiar radio"]][i]);
      await dock("Serahkan").click();
    }, "Terima tamu lain", true);
    step("solved after the hint: the next screen counts from the start");
    await give("Rekap jumlah", ["Petugas gudang"]); await give("Daftar nama", ["Kepala dinas"]);
    await dock("Serahkan").click(); await expect(page.locator(".moments--right")).toBeVisible(); await all();
    await expect(hintButton).toHaveCount(0); await next.click(); await page.waitForTimeout(450); await listen();
    await button(/^Rata-rata di papan/).click(); await expect(page.locator(".moments--wrong")).toBeVisible(); await all(); await expect(hintButton).toHaveCount(0);
    await stuck("01-call", 1, async () => { await button(/^Rata-rata di papan/).click(); }, "Terima telepon lain", true);
    await stuck("01-board", 1, async (i) => {
      if (i === 0) { await button("Catatan Pak Andi, 246 kg").click(); await expect(page.locator(".moment")).toContainText("sudah betul"); await listen(); }
      await page.getByLabel("Total", { exact: true }).fill("5"); await page.getByLabel("Rata-rata", { exact: true }).fill("5");
      await dock("Tulis di papan").click();
    }, "Hitung lagi", false);
    const RESULT = /^(Suhu tertinggi|Jumlah per|Rata-rata berat|Peserta per|Total sebulan)/;
    await stuck("01-leak", 2, async () => {
      for (const doc of await page.locator(".l01-doc").all()) if (RESULT.test(await doc.getAttribute("aria-label"))) await doc.click();
      await dock("Bawa keluar").click();
    }, "Coba di lemari lain", true);

  }
  if (wanted(2)) {
    await stuck("02-count", 0, async (i) => {
      // The counts stay: one of each at first, then one more in Sangir each time
      for (const name of i === 0 ? ["Sangir", "Sungai Pagu", "Pauh Duo"] : ["Sangir"]) await button(`Tambah ${name}`).click();
      await dock("Kirim hitungan").click();
    }, "Hitung lagi", false);
    await stuck("02-tool", 1, async (i) => {
      await page.getByRole("radio", { name: ["Semen,", "Sekop,", "Semen,"][i] }).click(); await dock("Berangkatkan regu").click();
    }, "Terima laporan baru", true);
    await stuck("02-trucks", 2, async () => {
      for (const [size, name] of [[10, "Sangir"], [20, "Sungai Pagu"], [40, "Pauh Duo"]]) {
        await button(new RegExp(`^Truk muatan ${size} `)).click(); await button(new RegExp(`^${name}, pengajuan`)).click({ position: { x: 20, y: 20 } });
      }
      await dock("Berangkatkan truk").click();
    }, "Coba pengiriman lain", true);
    await stuck("02-requests", 3, async () => {
      for (const name of ["Kecamatan", "Jumlah pertemuan"]) await page.getByRole("radio", { name }).click();
      await dock("Kirim rekap").click();
    }, "Terima permintaan lain", true);
  }
  if (wanted(3)) {
    const houses = async (...numbers) => { for (const n of numbers) await button(new RegExp(`^Rumah ${n}, `)).click(); };
    const estimate = async (value) => { await page.locator("#l03-estimate").fill(String(value)); await dock("Kirim perkiraan").click(); };
    await stuck("03-corner", 0, async () => {
      await houses(31, 32, 33, 34, 35, 36, 37, 38, 39, 40);
      // The slider stands on 0 already: a tap is the answer
      const dry = await page.locator('button[aria-label$="belum punya air"]').count();
      if (dry === 0) { await page.locator("#l03-estimate").click({ position: { x: 3, y: 22 } }); await dock("Kirim perkiraan").click(); } else await estimate(4 * dry);
    }, "Coba di nagari lain", true);
    await stuck("03-estimate", 0, async (i) => { if (i === 0) await houses(31, 32, 33, 34, 35, 36, 37, 38, 39, 40); await estimate(20 + i); }, "Ubah perkiraan", false);
    await stuck("03-census", 1, async (i) => { await houses(1 + 8 * i); await dock("Kirim hitungan").click(); }, "Lanjut menghitung", false);
    await stuck("03-houses", 2, async () => { await button("Rumah warga").click(); }, "Cari di tempat lain", false);
    await stuck("03-records", 2, async (i) => {
      if (i === 0) { await button("Buku loket di kantor").click(); await page.locator(".l03-record").first().click(); }
      await dock("Kirim jawaban").click();
    }, "Hitung lagi", false);
    await stuck("03-book", 3, async (i) => { if (i === 0) await houses(40); await dock("Kirim daftar").click(); }, "Perbaiki daftar", false);
    await stuck("03-advice", 4, async (i) => {
      await page.getByRole("radio", { name: ["Sensus", "Survei", "Kompromin"][i] }).click(); await dock("Kirim saran").click();
    }, "Terima permintaan lain", true);
  }
  if (wanted(4)) {
    const send = async (name, to) => { await button(new RegExp(`^Petugas ${name},`)).click(); await button(new RegExp(`^${to},`)).click({ position: { x: 12, y: 8 } }); };
    await stuck("04-officers", 0, async () => {
      for (const [name, to] of [["Rina", "Loket Sangir"], ["Yusuf", "Loket Sangir"], ["Mira", "Loket Pauh Duo"]]) await send(name, to);
      await dock("Mulai minggu ini").click();
    }, "Coba minggu lain", true);
    await stuck("04-paper", 1, async (i) => {
      await page.getByLabel(/^Dari 100 warga/).fill(String(40 + i)); await page.getByLabel(/^Berapa pencari/).fill("30"); await dock("Kirim ke bupati").click();
    }, "Perbaiki", false);
    await stuck("04-chairs", 2, async () => { await button("Tambah kursi").click(); await dock("Buka pintu").click(); }, "Siapkan acara lain", true);
    await stuck("04-profile", 3, async (i) => {
      await page.getByRole("radio", { name: ["Kampus atau organisasi", "BPS", "Kantormu"][i] }).click(); await dock("Kirim surat").click();
    }, "Cari angka lain", false);
  }
}
