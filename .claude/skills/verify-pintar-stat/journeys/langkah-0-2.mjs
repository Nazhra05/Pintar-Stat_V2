// 0.2 Mengolah Data: the careless way first on every screen, then the thoughtful one, up to the summary.
// Run from `up --state course-done`.
const TOOL_FOR = { Tersumbat: "Sekop", Bocor: "Semen", "Pintu macet": "Kunci pintu air" };
// What each request needs: [per, counted]
const NEEDS = [
  [/nasi kotak|kaus|amplop/, ["Per kecamatan", "Jumlah peserta"]],
  [/judul|perkakas|sertifikat/, ["Per materi", "Jumlah peserta"]],
  [/pelatih datang|jenis alat|video/, ["Per materi", "Jumlah pertemuan"]],
  [/Gedung|Pelatih kami antar|Ruangan/, ["Per kecamatan", "Jumlah pertemuan"]],
];
const KECAMATAN = ["Sangir", "Sungai Pagu", "Pauh Duo"];

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";

export default async function mengolahData({ page, expect, step, shot, fillCard }) {
  page.setDefaultTimeout(6000);
  const dock = (name) => page.locator(".ila-dock").getByRole("button", { name, exact: true });
  const says = (text) => expect(page.locator(".ila-dock")).toContainText(text);
  const pick = (name) => page.getByRole("radio", { name }).click();
  const place = (name) => page.getByRole("button", { name: new RegExp(`^${name}, pengajuan`) });
  const truck = (size) => page.getByRole("button", { name: new RegExp(`^Truk muatan ${size} `) });
  const start = async (task) => {
    const dialog = page.getByRole("dialog", { name: task });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Mulai" }).click();
    await expect(dialog).toBeHidden();
  };
  const next = async () => { await dock("Lanjut").click(); await page.waitForTimeout(600); };
  const view = async (name) => {
    await page.waitForTimeout(700); // the piles, the trucks and the card come to rest
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await shot(name, { fullPage: true });
  };

  step("one crew: one report missed, then all seven");
  await page.goto("/belajar/kelas-0/langkah-2");
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1500); await shot("instruction", { fullPage: false });
  await start(/Regu perbaikan irigasi cuma satu/);
  const count = async (values) => { for (const [i, value] of values.entries()) await page.locator(`#l02-count-${i}`).fill(value); };
  await expect(dock("Kirim hitungan")).toBeDisabled();
  await page.getByRole("button", { name: /^Laporan Bu Erna/ }).click();
  await expect(page.getByRole("button", { name: /^Laporan Bu Erna, Sangir, sudah ditandai/ })).toBeVisible();
  await count(["3", "2", "1"]); await dock("Kirim hitungan").click();
  await says("Baru 6 dari 7 laporan yang terhitung.");
  await page.mouse.move(5, 5); // the pointer rests on the button after the click
  await expect(dock("Hitung lagi")).toHaveCSS("background-color", AMBER); await view("count-missed");
  await dock("Hitung lagi").click(); await count(["4", "2", "1"]); await dock("Kirim hitungan").click();
  await says("Tiga angka ini namanya Rekap (tabulasi)"); await view("count"); await next();

  step("one kind of tool: the slip on top of the tallest pile, then the reports restacked");
  await start(/menyelesaikan paling banyak laporan/); await view("piles-kecamatan");
  await pick("Per pelapor"); await view("piles-pelapor");
  await pick("Semen, untuk saluran bocor"); await dock("Berangkatkan regu").click();
  await says("Semen hanya menyelesaikan 1 dari 7 laporan."); await view("tool-wrong");
  await dock("Terima laporan baru").click();
  await expect(page.getByRole("dialog")).toBeHidden(); // same task: not told twice
  await expect(page.getByRole("radio", { name: "Per kecamatan" })).toBeChecked();
  await expect(dock("Berangkatkan regu")).toBeDisabled();
  await pick("Per kerusakan");
  const piles = await page.locator(".l02-pile-name").evaluateAll((all) =>
    all.map((el) => [el.querySelector("span").textContent, Number(el.querySelector("strong").textContent)]));
  const [mostCommon] = piles.sort((a, b) => b[1] - a[1])[0];
  await pick(new RegExp(`^${TOOL_FOR[mostCommon]}, `)); await view("piles-kerusakan");
  await dock("Berangkatkan regu").click();
  await says("yang dihitung adalah kerusakannya"); await view("tool"); await next();

  step("three trucks: the largest to the tallest pile, then the slips added up");
  await start(/Truk mana untuk kecamatan mana/);
  const slips = async () => Object.fromEntries(await Promise.all(KECAMATAN.map(async (name) => {
    const label = await place(name).getAttribute("aria-label");
    return [name, label.match(/pengajuan (.+) karung,/)[1].split(", ").map(Number)];
  })));
  const load = async (score) => {
    const asked = await slips();
    const ranked = [...KECAMATAN].sort((a, b) => score(asked[a]) - score(asked[b]));
    for (const [i, size] of [10, 20, 40].entries()) {
      await truck(size).click();
      // Above the parking place, where a truck may already stand
      await place(ranked[i]).click({ position: { x: 20, y: 20 } });
      await expect(truck(size)).toHaveAccessibleName(new RegExp(`menuju ${ranked[i]}`));
    }
  };
  await truck(40).click(); await view("trucks"); await truck(40).click();
  await load((all) => all.length); await view("trucks-parked");
  const middle = async (locator) => { const b = await locator.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  const drag = async (size, to) => {
    const [x, y] = await middle(truck(size));
    await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 8, y + 8, { steps: 3 }); await page.mouse.move(...to, { steps: 10 });
  };
  const warehouse = page.getByRole("button", { name: /^Gudang/ });
  await drag(40, await middle(warehouse)); await page.waitForTimeout(250); await shot("truck-dragging", { fullPage: false }); await page.mouse.up();
  await expect(truck(40)).toHaveAccessibleName(/di gudang/); await page.waitForTimeout(900); await view("truck-dropped");
  const [px, py] = await middle(place("Pauh Duo"));
  await drag(40, [px, py]); await page.mouse.up(); await expect(truck(40)).toHaveAccessibleName(/menuju Pauh Duo/);
  await page.waitForTimeout(900);
  await drag(40, [3, 70]); await page.mouse.up(); await expect(truck(40)).toHaveAccessibleName(/menuju Pauh Duo/); // beside everything
  await page.waitForTimeout(900);
  await truck(20).click(); await view("truck-back");
  await page.getByRole("button", { name: "Gudang, taruh kembali truk muatan 20 karung" }).click();
  await expect(truck(20)).toHaveAccessibleName(/di gudang/); await expect(dock("Berangkatkan truk")).toBeDisabled();
  await load((all) => all.length);
  await dock("Berangkatkan truk").click();
  await says("30 karung tertinggal di gudang."); await view("trucks-wrong");
  await dock("Coba pengiriman lain").click();
  await expect(dock("Berangkatkan truk")).toBeDisabled();
  await load((all) => all.reduce((a, b) => a + b, 0)); await dock("Berangkatkan truk").click();
  await says("Semua karung terangkut."); await view("trucks-right"); await next();

  step("three requests: the recap of the first screen every time, then the one each request needs");
  const answerAll = async (choose, name) => {
    let first = true;
    while (await page.locator(".l02-request").count()) {
      const text = await page.locator(".l02-request p").innerText();
      const [per, counted] = choose(text);
      await pick(per); await pick(counted);
      if (first) await view(name);
      first = false;
      await dock("Kirim rekap").click();
      await expect(page.locator(".l02-request p", { hasText: text })).toHaveCount(0);
    }
  };
  await start(/^Tiga pihak butuh rekap/); await view("request");
  await answerAll(() => ["Per kecamatan", "Jumlah pertemuan"], "request-careless");
  await says("Ada yang belum mendapat angka"); await expect(page.locator(".l02-outcome--wrong")).toHaveCount(3);
  await expect(page.locator(".l02-recap-paper--needed").first()).toContainText("Jumlah peserta per kecamatanSangir40Sungai Pagu15Pauh Duo15");
  await view("requests-wrong");
  await dock("Terima permintaan baru").click(); await start(/^Tiga permintaan baru masuk/);
  await answerAll((text) => NEEDS.find(([words]) => words.test(text))[1], "request-new");
  await says("Semua permintaan terjawab."); await view("requests");
  await dock("Lihat ringkasan").click();
  await expect(page.getByRole("button", { name: "Ulangi" })).toBeVisible(); await view("summary");
  await fillCard();

  step("Ulangi starts again with an empty count");
  await page.getByRole("button", { name: "Ulangi" }).click();
  await start(/Regu perbaikan irigasi cuma satu/);
  await expect(page.locator("#l02-count-0")).toHaveValue("");
}
