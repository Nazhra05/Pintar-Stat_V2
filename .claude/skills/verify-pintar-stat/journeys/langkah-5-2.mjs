// 5.2 Klasifikasi: the careless way on every screen, then the thoughtful one, up to the saved summary.
// Run from any `up` state in which 5.2 is open: saving leaves exactly one row, also when it was done before.
// Every case is read from the screen; only which label holds what is known in here.

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";
// The belt needs about six seconds
const BELT = { timeout: 15000 };
// What lies on the belt, and the labels that give every thing exactly one box
const LABELS = {
  "baju anak": ["Pakaian anak", "Pakaian dewasa", "Makanan"],
  "buku cerita": ["Buku", "Alat masak", "Mainan"],
  "sepatu sekolah": ["Sepatu", "Alat tulis", "Tas"],
  selimut: ["Alat tidur", "Alat mandi", "Alat makan"],
};
const sum = (figures) => figures.reduce((total, figure) => total + figure, 0);
const numbers = (text) => (text.match(/\d+/g) ?? []).map(Number);

export default async function klasifikasi({ page, expect, step, shot, db, fillCard }) {
  page.setDefaultTimeout(6000);
  const dock = (name) => page.locator(".ila-dock").getByRole("button", { name, exact: true });
  const says = (text, options) => expect(page.locator(".ila-result").last()).toContainText(text, options);
  const button = (name) => page.getByRole("button", { name, exact: true });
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
    await shot(name, { fullPage: true });
  };
  // Presses the button for another try; the same task is not told twice
  const again = async (name) => {
    await dock(name).click();
    await expect(page.locator(".ila-result")).toHaveCount(0);
    await expect(page.getByRole("dialog")).toBeHidden();
  };

  /* ---------- Screen 1 ---------- */
  const rope = (name) => page.getByRole("slider", { name, exact: true });
  const ropeAt = async (name) => Number(await rope(name).getAttribute("aria-valuenow"));
  /** With the keyboard: steps of ten, then of one. */
  const setRope = async (name, to) => {
    await rope(name).focus();
    for (let at = await ropeAt(name); at !== to; at = await ropeAt(name)) {
      const far = Math.abs(to - at) >= 10;
      await page.keyboard.press(to > at ? (far ? "PageUp" : "ArrowRight") : far ? "PageDown" : "ArrowLeft");
    }
  };
  const guests = async () => (await page.locator(".l52-guests li").allTextContents()).map(Number);
  /** The first age without a float, and the first one that is free. */
  const needs = async () => {
    const [floats, free] = await page.locator(".l52-board li").allTextContents();
    return { below: numbers(floats)[1] + 1, from: numbers(free)[0] };
  };
  const openPool = async () => { await dock("Simpan").click(); await dock("Buka kolamnya").click(); };

  /* ---------- Screen 2 ---------- */
  /** The rows of every pool: [from, to, count]; the last row has no end. */
  const recaps = async () =>
    Promise.all(
      (await page.locator(".l52-recap").all()).map(async (recap) =>
        Promise.all(
          (await recap.locator("tbody tr").all()).map(async (row) => {
            const [from, to = from] = numbers(await row.locator("th").textContent());
            return [from, to, Number(await row.locator("td").textContent())];
          })
        )
      )
    );
  const limit = async () => numbers(await page.locator(".l52-strip h2").textContent())[1];
  const order = page.getByLabel("Pelampung yang dipesan");

  /* ---------- Screen 3 ---------- */
  const tag = (name) => page.locator(".l52-tags").getByRole("button", { name, exact: true });
  const fitting = async () => {
    const cargo = await page.locator(".l52-cargo").textContent();
    return Object.entries(LABELS).find(([thing]) => cargo.includes(thing))[1];
  };

  /* ---------- Screen 4 ---------- */
  const requests = () => page.locator(".l52-request").all();
  /** The rows of both tables of a request: { words, count }. */
  const tablesOf = async (request) =>
    Promise.all(
      (await request.locator("table").all()).map(async (table) =>
        Promise.all(
          (await table.locator("tbody tr").all()).map(async (row) => ({
            words: (await row.locator("th").textContent()).trim(),
            count: Number(await row.locator("td").textContent()),
          }))
        )
      )
    );
  /** The figure as a careful reader finds it, or null when a row holds more than what is asked for. */
  const answerOf = async (request) => {
    const what = (await request.getAttribute("aria-label")).toLowerCase();
    let found = 0;
    for (const rows of await tablesOf(request)) {
      if (what.includes("umur")) {
        const [low, high] = numbers(what);
        for (const { words, count } of rows) {
          const [from, to] = numbers(words);
          if (from >= low && to <= high) found += count;
          else if (to >= low && from <= high) return null;
        }
      } else {
        const row = rows.find(({ words }) => what.endsWith(words.toLowerCase()));
        if (!row) return null;
        found += row.count;
      }
    }
    return found;
  };
  const reply = async (request, answer) => {
    if (answer === null) await request.getByRole("button", { name: "Minta catatannya" }).click();
    else await request.getByRole("textbox").fill(String(answer));
  };

  const rows = () =>
    db("select count(*)::int as n from step_completions sc join course_steps cs on cs.id = sc.step_id where cs.name = 'Klasifikasi'");
  const before = await rows();

  step("guest book: two tidy ropes, saved, and the pool opens the next day");
  await page.goto("/belajar/kelas-5/langkah-2");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("dialog", { name: /Bagi pengunjung/ })).toBeVisible();
  await page.waitForTimeout(1500); await shot("instruction", { fullPage: false });
  await start(/Bagi pengunjung/);
  await view("ropes");
  await expect(dock("Simpan")).toBeDisabled();
  const first = await guests();
  await setRope("Tali kiri", 18); await setRope("Tali kanan", 50);
  await expect(rope("Tali kiri")).toHaveAttribute("aria-valuetext", "mulai umur 18 tahun");
  await view("ropes-tidy");
  const book = await page.getByRole("table", { name: "Buku tamu" }).textContent();
  await dock("Simpan").click();
  await expect(page.locator(".l52-guests")).toHaveCount(0); // only the three figures are left
  await expect(page.getByRole("table", { name: "Buku tamu" })).toHaveText(book);
  await view("ropes-saved");
  await dock("Buka kolamnya").click();
  await says("mendapat pelampung bebek."); await says("masuk gratis.");
  await expect(page.locator(".l52-gate.l52-here")).toHaveCount(2);
  await page.mouse.move(5, 5); // the pointer rests on the button after the click
  await expect(dock("Terima tamu lain")).toHaveCSS("background-color", AMBER);
  await view("ropes-opened");
  await again("Terima tamu lain");
  expect(await guests()).not.toEqual(first);

  step("guest book: one rope right and one a year too far, with a tap, a drag and the buttons");
  let need = await needs();
  const line = await page.locator(".l52-pool").boundingBox();
  await page.mouse.click(line.x + line.width * 0.95, line.y + line.height / 2);
  expect(await ropeAt("Tali kanan")).toBeGreaterThan(70); // a tap brings the nearest rope
  const handle = await rope("Tali kiri").boundingBox();
  await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
  await page.mouse.down();
  await page.mouse.move(line.x + line.width * 0.1, handle.y + handle.height / 2, { steps: 12 });
  await page.mouse.up();
  expect(await ropeAt("Tali kiri")).toBeLessThan(5);
  const dragged = await ropeAt("Tali kiri");
  await button("Geser tali kiri ke kanan").click();
  expect(await ropeAt("Tali kiri")).toBe(dragged + 1);
  await setRope("Tali kiri", need.below); await setRope("Tali kanan", need.from + 1);
  await openPool();
  await says(`Yang berumur ${need.from} tahun harus membayar.`);
  await expect(page.locator(".l52-gate.l52-here")).toHaveCount(1);
  await view("ropes-one-off");
  await again("Terima tamu lain");
  need = await needs();
  await setRope("Tali kiri", need.below); await setRope("Tali kanan", need.from);
  await openPool();
  await says("Pelampung dan karcisnya pas."); await says("Klasifikasi");
  await expect(page.locator(".l52-gate.l52-here")).toHaveCount(0);
  await expect(dock("Lanjut")).not.toHaveCSS("background-color", AMBER);
  await view("ropes-right"); await dock("Lanjut").click();

  step("three pools: the top rows, then the wide row as it is, then with the notes");
  await start(/Pesan pelampung/); await view("pools");
  await expect(dock("Kirim pesanan")).toBeDisabled();
  let pools = await recaps();
  await order.fill(String(sum(pools.map(([[, , count]]) => count))));
  await dock("Kirim pesanan").click();
  await says("berdiri di tepi kolam tanpa pelampung."); await says("terbagi dalam dua baris");
  await expect(page.locator(".l52-recap.l52-here")).toHaveCount(1);
  await view("pools-short");
  await again("Terima pesanan lain");
  expect(await recaps()).not.toEqual(pools);
  pools = await recaps();
  let last = await limit();
  await order.fill(String(sum(pools.flat().filter(([from]) => from <= last).map(([, , count]) => count))));
  await dock("Kirim pesanan").click();
  await says("pelampung sisa."); await says("juga berisi anak yang lebih besar");
  await view("pools-over");
  await again("Terima pesanan lain");
  last = await limit();
  let needed = 0;
  for (const name of ["Kolam A", "Kolam B", "Kolam C"]) {
    await button(`Minta catatan ${name}`).click();
    const notes = numbers(await page.getByRole("region", { name }).locator("p").textContent());
    needed += notes.filter((age) => age <= last).length;
  }
  await view("pools-notes");
  await page.getByRole("button", { name: "Buka kalkulator" }).click();
  for (const key of `${needed - 5}+5`) await page.locator(".ila-calculator-key", { hasText: key }).click();
  await order.click(); await expect(order).toHaveValue(String(needed));
  await dock("Kirim pesanan").click();
  await says(`${needed} pelampung, semua anak kebagian.`);
  await expect(page.locator(".l52-water .l52-person")).toHaveCount(needed);
  await view("pools-right"); await dock("Lanjut").click();

  step("conveyor: the first three labels, then two that fit and one that does not, then all three");
  await start(/Pilih label/); await view("belt");
  await expect(dock("Jalankan")).toBeDisabled();
  for (let i = 0; i < 3; i++) await page.locator(".l52-tag").nth(i).click();
  await view("belt-labels");
  await dock("Jalankan").click();
  await expect(page.locator(".l52-landed").first()).toBeVisible();
  await expect(page.locator(".ila-result")).toHaveCount(0); // it is told when the belt has stopped
  await shot("belt-running", { fullPage: false });
  await says(/Rekapnya \d+, barangnya 10\./, BELT); await says("lebih dari satu kotak");
  expect(await page.locator(".l52-landed--twice").count()).toBeGreaterThan(0);
  await view("belt-twice");
  await again("Terima barang lain");
  let fits = await fitting();
  const other = (await page.locator(".l52-tag").allTextContents()).findLast((name) => !fits.includes(name) && name !== "Barang bagus");
  for (const name of [fits[0], fits[1], other]) await tag(name).click();
  await dock("Jalankan").click();
  await says(/lantai|lebih dari satu kotak/, BELT);
  await view("belt-one-off");
  await again("Terima barang lain");
  fits = await fitting();
  await tag(fits[0]).click(); await page.getByRole("button", { name: new RegExp(`^Kotak 1, ${fits[0]}\\.`) }).click();
  await expect(tag(fits[0])).toHaveAttribute("aria-pressed", "false"); // everything can be taken back
  // To the middle: on a small phone the open calculator lies over the lower half
  await tag(fits[1]).evaluate((one) => one.scrollIntoView({ block: "center" }));
  const from = await tag(fits[1]).boundingBox();
  const to = await page.locator("[data-box='2']").boundingBox();
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 12 });
  await page.mouse.up();
  await expect(page.locator("[data-box='2']")).toContainText(fits[1]);
  await tag(fits[0]).click(); await tag(fits[2]).click();
  await dock("Jalankan").click();
  await says("Rekapnya 10, barangnya 10.", BELT); await says("Lainnya");
  await expect(page.locator(".l52-landed--twice")).toHaveCount(0);
  await view("belt-right"); await dock("Lanjut").click();

  step("requests: rows side by side, then the notes everywhere, then each one as it needs");
  await start(/Jawab tiga permintaan/); await view("requests");
  await expect(dock("Kirim ketiganya")).toBeDisabled();
  const asked = await page.locator(".l52-request").allTextContents();
  for (const request of await requests()) {
    const [a, b] = await tablesOf(request);
    await reply(request, a[0].count + b[0].count);
  }
  await expect(page.locator(".ila-result")).toHaveCount(0); // nothing is judged before it is sent
  await dock("Kirim ketiganya").click();
  await says("permintaan belum beres.");
  expect(await page.locator(".l52-outcome--wrong").count()).toBeGreaterThan(1);
  await expect(page.locator(".l52-outcomes")).toContainText("Yang pas");
  await view("requests-side-by-side");
  await again("Terima permintaan baru");
  expect(await page.locator(".l52-request").allTextContents()).not.toEqual(asked);
  for (const request of await requests()) await reply(request, null);
  await dock("Kirim ketiganya").click();
  await says("permintaan belum beres.");
  await view("requests-only-notes");
  await again("Terima permintaan baru");
  for (const request of await requests()) await reply(request, await answerOf(request));
  await view("requests-filled");
  await dock("Kirim ketiganya").click();
  await says("Ketiga permintaan beres."); await says("Klasifikasi baku");
  await expect(page.locator(".l52-outcome--right")).toHaveCount(3);
  await view("requests-right");

  step("the summary saves the Langkah once");
  const saved = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/belajar/kelas-5/langkah-2"));
  await dock("Lihat ringkasan").click();
  expect((await saved).ok()).toBe(true);
  await expect(page.getByRole("heading", { name: "Klasifikasi", exact: true })).toBeVisible();
  await fillCard();
  await expect(page.locator(".ila-summary")).toContainText("rusak ringan");
  await expect(page.getByText("Hasil belajar belum tersimpan.")).toHaveCount(0);
  await view("summary");
  const after = await rows();
  expect(before[0].n).toBeLessThanOrEqual(1); // 0 the first time
  expect(after[0].n).toBe(1);

  step("Ulangi starts again, with other guests and the ropes where they were");
  await button("Ulangi").click();
  await start(/Bagi pengunjung/);
  await expect(dock("Simpan")).toBeDisabled();
  expect(await guests()).not.toEqual(first);
}
