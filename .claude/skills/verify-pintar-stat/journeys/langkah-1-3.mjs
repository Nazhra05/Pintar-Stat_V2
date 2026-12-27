// 1.3 Kode Referensi: the careless way on every screen, then the thoughtful one, up to the saved summary.
// Run from any `up` state in which 1.3 is open: saving leaves exactly one row, also when it was done before.

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";

export default async function kodeReferensi({ page, expect, step, shot, db, fillCard }) {
  page.setDefaultTimeout(6000);
  const dock = (name) => page.locator(".ila-dock").getByRole("button", { name, exact: true });
  const says = (text) => expect(page.locator(".ila-result").last()).toContainText(text);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const field = (name) => page.getByLabel(name, { exact: true });
  const texts = (selector) => page.locator(selector).allTextContents();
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
      const places = [...document.querySelectorAll(".ila-result, main section, main svg g, .l13-tile")]
        .map((one) => one.getBoundingClientRect()).map(({ x, y }) => `${Math.round(x)} ${Math.round(y)}`).join();
      const still = places === window.lastPlaces && document.getAnimations().every((one) => one.playState !== "running");
      window.lastPlaces = places;
      return still;
    }, null, { polling: 120 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await shot(name, { fullPage: true });
  };

  const rows = () =>
    db("select count(*)::int as n from step_completions sc join course_steps cs on cs.id = sc.step_id where cs.name = 'Kode Referensi'");
  const before = await rows();

  // The class as it stands on the screen: who is there, and which glasses lie on the table
  const people = async (selector) => {
    const names = await texts(`${selector} strong`);
    const numbers = await texts(`${selector} small`);
    return names.map((name, i) => ({ name, number: numbers[i] }));
  };
  const said = ({ name, number }) => `${name}, nomor ${number}`;
  const give = async (pair, child) => {
    await button(`Pegang kacamata ${said(pair)}`).click();
    await button(`Berikan ke ${said(child)}`).click();
    await expect(button(`Ambil kembali kacamata ${said(pair)}, dari ${said(child)}`)).toBeVisible();
  };
  const readClass = async () => ({ glasses: await people(".l13-tray .l13-tile"), children: await people(".l13-child >") });

  step("glasses: linked by name, then by number");
  await page.goto("/belajar/kelas-1/langkah-3");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("dialog", { name: /Siapa pemilik kacamata/ })).toBeVisible();
  await page.waitForTimeout(1500); await shot("instruction", { fullPage: false });
  await start(/Siapa pemilik kacamata/);
  await expect(dock("Bagikan kacamata")).toBeDisabled();
  await view("glasses");
  const first = await readClass();
  expect([first.glasses.length, first.children.length]).toEqual([4, 5]);
  const taken = [];
  for (const pair of first.glasses) {
    const child = first.children.find((one) => one.name === pair.name && !taken.includes(one));
    taken.push(child);
    await give(pair, child);
  }
  await view("glasses-by-name");
  await dock("Bagikan kacamata").click();
  await says("Baru 1 dari 4 kacamata sampai ke pemiliknya."); await says("namanya sama persis");
  await expect(page.locator(".l13-view--blurred")).toHaveCount(4);
  await page.mouse.move(5, 5); // the pointer rests on the button after the click
  await expect(dock("Bantu kelas lain")).toHaveCSS("background-color", AMBER);
  await view("glasses-strayed");
  await dock("Bantu kelas lain").click();
  await expect(page.getByRole("dialog")).toBeHidden(); // same task: not told twice
  const second = await readClass();
  expect(second.children.map(said)).not.toEqual(first.children.map(said)); // other children
  const owner = (pair) => second.children.find(({ number }) => number === pair.number);
  // What was given can be taken back
  const [dragged, ...others] = second.glasses;
  await give(dragged, second.children.find((one) => one !== owner(dragged)));
  await page.getByRole("button", { name: `Ambil kembali kacamata ${said(dragged)}` }).click();
  await expect(button(`Pegang kacamata ${said(dragged)}`)).toBeVisible();
  // Dragged instead of tapped
  await view("glasses-taken-back"); // the room for the result card is gone, so the page does not scroll any more
  const from = await button(`Pegang kacamata ${said(dragged)}`).boundingBox();
  const to = await page.getByRole("group", { name: said(owner(dragged)), exact: true }).boundingBox();
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 12 });
  await expect(page.locator(".l13-child--over")).toHaveCount(1);
  await page.mouse.up();
  await expect(button(`Ambil kembali kacamata ${said(dragged)}, dari ${said(owner(dragged))}`)).toBeVisible();
  for (const pair of others) await give(pair, owner(pair));
  await dock("Bagikan kacamata").click();
  await says("Semua anak bisa membaca papan."); await says("Tanda unik seperti ini namanya Kode Referensi");
  await expect(page.locator(".l13-view--blurred")).toHaveCount(0);
  await expect(dock("Lanjut")).not.toHaveCSS("background-color", AMBER);
  await view("glasses-right"); await dock("Lanjut").click();

  step("van: searched by name, then by code");
  await start(/Baris mana yang ikut mobil ini/);
  await expect(dock("Muat dan berangkat")).toBeDisabled();
  await view("van");
  const target = async () => ({
    name: await page.locator(".l13-road strong").textContent(),
    code: await page.locator(".l13-road small").textContent(),
  });
  const firstTarget = await target();
  await field("Cari di daftar").fill("Padang");
  await expect(page.locator(".l13-rows")).toContainText("Tidak ada yang cocok.");
  await expect(dock("Muat dan berangkat")).toBeDisabled();
  await field("Cari di daftar").fill(firstTarget.name);
  await expect(page.locator(".l13-rows tbody tr")).toHaveCount(4);
  await view("van-by-name");
  await dock("Muat dan berangkat").click();
  await says("13 kacamata milik kecamatan lain ikut terbawa."); await says('tertinggal di baris "SGR"');
  await expect(page.getByRole("img", { name: /membawa 26 kacamata. Tertinggal 4 kacamata/ })).toBeVisible();
  await view("van-strayed");
  await dock("Muat mobil lain").click();
  const secondTarget = await target();
  expect(secondTarget.code).not.toBe(firstTarget.code);
  await expect(field("Cari di daftar")).toHaveValue("");
  await field("Cari di daftar").fill(secondTarget.code);
  await expect(page.locator(".l13-rows tbody tr")).toHaveCount(3);
  await view("van-by-code");
  await dock("Muat dan berangkat").click();
  await says(`kacamata turun di ${secondTarget.name}.`); await says(`kodenya tetap ${secondTarget.code}`);
  await view("van-right"); await dock("Lanjut").click();

  step("boxes: the codes copied, then the two lists linked");
  await start(/Ke mana kotak-kotak ini dikirim/);
  await expect(dock("Kirim kotak")).toBeDisabled();
  await view("boxes");
  const CODES = ["01", "02", "03", "04"];
  const address = async (codes) => {
    for (const [i, code] of codes.entries()) await field(`Kirim kotak ${CODES[i]} ke sekolah berkode`).fill(code);
  };
  // Opens both lists and looks up every box: its place in the first list, that place in the second
  const lookUp = async () => {
    for (const list of await page.locator(".l13-codes-button").all()) {
      if ((await list.getAttribute("aria-expanded")) === "false") await list.click();
    }
    const [sender, driver] = await page.locator(".l13-codes ul").evaluateAll((lists) =>
      lists.map((list) => [...list.children].map((row) => row.textContent.trim().split(/\s(.+)/)))
    );
    return Object.fromEntries(sender.map(([code, place]) => [code, driver.find((row) => row[1] === place)[0]]));
  };
  await address(CODES);
  await dock("Kirim kotak").click();
  await says("41 kacamata tidak sampai ke kecamatannya.");
  await says("Kotak 01 dari Dinas Kesehatan itu untuk Sangir. Di daftar Dinas Pendidikan, kode 01 itu Pauh Duo.");
  await expect(page.locator(".l13-came--astray")).toHaveCount(4);
  await view("boxes-strayed");
  await dock("Kirim kotak lain").click();
  await expect(page.locator(".l13-codes ul")).toHaveCount(0);
  const bridge = await lookUp();
  await address(CODES.map((code) => bridge[code]));
  await view("boxes-looked-up");
  await dock("Kirim kotak").click();
  await says("kacamata sampai."); await says("Menghubungkan dua daftar kode namanya Bridging");
  await expect(page.locator(".l13-came")).toHaveCount(4);
  await expect(page.locator(".l13-came--astray")).toHaveCount(0);
  await view("boxes-right"); await dock("Lanjut").click();

  step("packets: by name and by the same number, only then the results, then three new ones");
  await start(/^Tiga paket menunggu/); await view("packets");
  const packet = (i) => page.locator(".l13-packet").nth(i);
  const choose = async (i, text) => {
    const option = packet(i).locator(".l13-address").filter({ hasText: text }).first();
    await option.click();
    await expect(option).toHaveAttribute("aria-pressed", "true");
  };
  await choose(0, "Rizki Ananda");
  await choose(1, "Sangir Batang Hari");
  await expect(dock("Kirim paket")).toBeDisabled();
  await choose(2, "03");
  await expect(page.locator(".ila-result")).toHaveCount(0); // nothing is judged before it is sent
  await view("packets-chosen");
  await dock("Kirim paket").click();
  await says("Tiga paket tidak sampai ke tujuannya.");
  await expect(page.locator(".l13-outcome--astray")).toHaveCount(3);
  await expect(page.locator(".l13-outcomes")).toContainText("Kacamatanya dipakai Rizki Ananda, nomor 340.");
  await expect(page.locator(".l13-outcomes")).toContainText("Di Dinas Pendidikan, Pauh Duo berkode 01.");
  await view("packets-strayed");
  await dock("Kirim tiga paket baru").click();
  await expect(page.locator(".l13-address[aria-pressed=true]")).toHaveCount(0);
  await expect(packet(0)).not.toContainText("Rizki Ananda");
  for (const i of [0, 1]) await choose(i, await packet(i).locator(".l13-packet-tag small").textContent());
  const linked = await lookUp();
  await choose(2, linked[await packet(2).locator(".l13-packet-tag strong").textContent()]);
  await view("packets-looked-up");
  await dock("Kirim paket").click();
  await says("Ketiga paket sampai.");
  await expect(page.locator(".l13-outcome--astray")).toHaveCount(0);
  await view("packets-right");

  step("the summary saves the Langkah once");
  const saved = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/belajar/kelas-1/langkah-3"));
  await dock("Lihat ringkasan").click();
  expect((await saved).ok()).toBe(true);
  await expect(page.getByRole("heading", { name: "Kode Referensi", exact: true })).toBeVisible();
  await expect(page.getByText("Hasil belajar belum tersimpan.")).toHaveCount(0);
  await view("summary");
  await fillCard();
  await expect(page.locator(".ila-summary")).toContainText("data induk");
  const after = await rows();
  expect(before[0].n).toBeLessThanOrEqual(1); // 0 the first time
  expect(after[0].n).toBe(1);

  step("Ulangi starts again, with other children");
  await button("Ulangi").click();
  await start(/Siapa pemilik kacamata/);
  expect((await readClass()).children.map(said)).not.toEqual(second.children.map(said));
  await expect(page.locator(".l13-slot .l13-tile")).toHaveCount(0);
}
