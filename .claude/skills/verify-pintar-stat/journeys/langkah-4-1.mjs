// 4.1 Produsen Data dan Walidata: the careless way on every screen, then the thoughtful one, up to the saved summary.
// Run from any `up` state in which 4.1 is open: saving leaves exactly one row, also when it was done before.
// Every case is read from the screen, never from a list in here.

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";
const digits = (text) => Number(text.replace(/\D/g, ""));

export default async function produsenDataDanWalidata({ page, expect, step, shot, db, fillCard }) {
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
    await shot(name, { fullPage: true });
  };
  // Presses the button for another try; the same task is not told twice
  const again = async (name) => {
    await dock(name).click();
    await expect(page.locator(".ila-result")).toHaveCount(0);
    await expect(page.getByRole("dialog")).toBeHidden();
  };

  /* ---------- Screen 1 ---------- */
  const give = (name) => page.getByRole("button", { name: new RegExp(`^Beri salinan ke ${name}\\.`) });
  const takeBack = (name) => page.getByRole("button", { name: new RegExp(`^Ambil kembali salinan dari ${name}\\.`) });
  const receiver = (name) => page.locator("[data-receiver]", { has: page.locator("strong", { hasText: name }) });
  /** Sends the table and, after the note, the correction; { old, real } of the place that changed. */
  const sendTwice = async (shots) => {
    await dock("Kirim tabelnya").click();
    await expect(page.locator(".l41-strip")).toContainText("Besoknya");
    if (shots) await view(`${shots}-late`);
    const changed = page.locator(".l41-table td", { has: page.locator("s") });
    const old = digits(await changed.locator("s").textContent());
    const real = Number((await changed.textContent()).trim().split(/\s+/)[1]);
    await dock("Kirim perbaikannya").click();
    return { old, real };
  };

  /* ---------- Screen 2 ---------- */
  /** The three tables as they lie there: { office, kind, shown }. */
  const desk = async () => {
    const rows = await page.locator(".l41-desk-row").all();
    expect(rows).toHaveLength(3);
    return Promise.all(rows.map(async (row) => {
      const office = await row.locator("h2").textContent();
      const figures = (await row.locator("td").allTextContents()).map(digits);
      if ((await row.locator(".l41-note").count()) > 0) {
        const place = (await row.locator(".l41-note").textContent()).split(":")[0];
        const at = (await row.locator("th").allTextContents()).indexOf(place);
        return { office, kind: "explained", shown: figures[at] };
      }
      const kind = (await row.locator("caption").textContent()).includes("(") ? "glued" : "unitless";
      return { office, kind, shown: Math.max(...figures) };
    }));
  };
  const act = (office, action) => group(`Tindakan untuk tabel ${office}`).getByRole("button", { name: action, exact: true }).click();
  const write = (office, figure) => group(`Tabel dari ${office}`).getByRole("textbox").fill(String(figure));
  const only = (tables, kind) => tables.find((table) => table.kind === kind);
  /** 127 is 12 and 7 */
  const sheetsOf = (shown) => [Math.floor(shown / 10), shown % 10];

  /* ---------- Screen 4 ---------- */
  const fixer = (name) => group("Yang harus membetulkan").getByRole("button", { name, exact: true });
  /** Opens the four places of the complaint on the stage and tells who has to put it right. */
  const trace = async () => {
    const spots = page.locator(".l41-spot");
    for (let i = 0; i < 4; i++) {
      await spots.nth(i).click();
      await expect(spots.nth(i)).toHaveAttribute("aria-expanded", "true");
    }
    const [register, sent, portal] = (await page.locator(".l41-spot b").allTextContents()).map(Number);
    if (register !== sent) return "Kantormu";
    return sent !== portal ? "Diskominfo" : "BPS";
  };
  const tabs = () => page.locator(".l41-tab");
  const answerAll = async (choose, shots) => {
    for (let i = 0; i < 3; i++) {
      await expect(tabs().nth(i)).toHaveAttribute("aria-pressed", "true");
      await fixer(await choose()).click();
      if (shots) await view(`complaints-${i + 1}`);
      if (i < 2) await dock("Keluhan berikutnya").click();
    }
    await expect(page.locator(".ila-result")).toHaveCount(0); // nothing is judged before it is sent
    await dock("Kirim ketiganya").click();
  };

  const rows = () =>
    db("select count(*)::int as n from step_completions sc join course_steps cs on cs.id = sc.step_id where cs.name = 'Produsen Data dan Walidata'");
  const before = await rows();

  step("copies: one for each asker, then the camat beside Diskominfo, then nobody but one asker");
  await page.goto("/belajar/kelas-4/langkah-1");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("dialog", { name: /Bagikan tabel/ })).toBeVisible();
  await page.waitForTimeout(1500); await shot("instruction", { fullPage: false });
  await start(/Bagikan tabel/);
  await view("copies");
  await expect(dock("Kirim tabelnya")).toBeDisabled();
  const first = await page.locator(".l41-table td").allTextContents();
  await button("Pegang salinan tabel").click(); await view("copies-in-hand");
  await give("Bappeda").click(); await give("Camat").click(); await give("Yayasan").click();
  await view("copies-given");
  let figures = await sendTwice("copies");
  await says(`${figures.real - figures.old} orang di`); await says("pulang tanpa kursi roda.");
  await expect(page.locator(".l41-receiver.l41-here")).toHaveCount(3);
  await page.mouse.move(5, 5); // the pointer rests on the button after the click
  await expect(dock("Coba dengan angka baru")).toHaveCSS("background-color", AMBER);
  await view("copies-old-list");
  await again("Coba dengan angka baru");
  expect(await page.locator(".l41-table td").allTextContents()).not.toEqual(first);
  await give("Diskominfo").click(); await give("Camat").click();
  figures = await sendTwice();
  await says("Di rapat kecamatan"); await says(`masih ${figures.old}.`);
  await expect(page.locator(".l41-receiver.l41-here")).toHaveCount(1);
  await view("copies-camat");
  await again("Coba dengan angka baru");
  await give("Bappeda").click();
  await sendTwice();
  await says("Bappeda sudah memakai tabel pertamamu"); await says("Yayasan dan camat masih menunggu.");
  await expect(page.locator(".l41-arrival")).toContainText("belum berangkat");
  await view("copies-waiting");
  await again("Coba dengan angka baru");

  step("copies: a mistaken one taken back, and the copy for Diskominfo dragged there");
  await give("Yayasan").click(); await takeBack("Yayasan").click();
  await expect(dock("Kirim tabelnya")).toBeDisabled(); // everything can be taken back
  await receiver("Diskominfo").scrollIntoViewIfNeeded();
  const from = await button("Pegang salinan tabel").boundingBox();
  const to = await receiver("Diskominfo").boundingBox();
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 12 });
  await page.mouse.up();
  await expect(takeBack("Diskominfo")).toBeVisible();
  figures = await sendTwice();
  await says(`Semua memakai angka ${figures.real}.`); await says("Walidata");
  await expect(dock("Lanjut")).not.toHaveCSS("background-color", AMBER);
  await view("copies-right"); await dock("Lanjut").click();

  step("desk: everything published, then helped along, then right by luck");
  await start(/Periksa tiga tabel/); await view("desk");
  await expect(dock("Kirim ketiganya")).toBeDisabled();
  let tables = await desk();
  for (const { office } of tables) await act(office, "Terbitkan");
  await dock("Kirim ketiganya").click();
  await says("Dua tabel membuat repot."); await expect(page.locator(".l41-strip--wrong")).toHaveCount(2);
  await expect(page.locator(".l41-stage")).toContainText("dan menumpuk.");
  await view("desk-published");
  await again("Terima tabel baru");
  const old = tables;
  tables = await desk();
  expect(tables).not.toEqual(old);
  const glued = () => only(tables, "glued");
  const unitless = () => only(tables, "unitless");
  const explained = () => only(tables, "explained");
  await act(glued().office, "Betulkan sendiri");
  await expect(dock("Kirim ketiganya")).toBeDisabled();
  await write(glued().office, sheetsOf(glued().shown)[0]);
  await act(unitless().office, "Kembalikan"); await act(explained().office, "Kembalikan");
  await view("desk-helped");
  await dock("Kirim ketiganya").click();
  await says("Dua tabel membuat repot."); await says("bukan di mejamu"); await says("sudah dijelaskan di bawah tabelnya");
  await expect(page.locator(".l41-stage")).toContainText("yang menunggu.");
  await view("desk-short");
  await again("Terima tabel baru");
  tables = await desk();
  const [sheet, rest] = sheetsOf(glued().shown);
  await act(glued().office, "Betulkan sendiri"); await write(glued().office, sheet + rest);
  await act(unitless().office, "Betulkan sendiri"); await write(unitless().office, unitless().shown);
  await expect(dock("Kirim ketiganya")).toBeDisabled(); // the unit is still missing
  await group(`Satuan untuk tabel ${unitless().office}`).getByRole("button").last().click();
  await act(explained().office, "Betulkan sendiri"); await write(explained().office, explained().shown + 7);
  await view("desk-lucky-filled");
  await dock("Kirim ketiganya").click();
  await says("Tiga tabel membuat repot."); await says("kebetulan cocok");
  await view("desk-lucky");
  await again("Terima tabel baru");
  tables = await desk();
  await act(glued().office, "Kembalikan"); await act(unitless().office, "Kembalikan"); await act(explained().office, "Terbitkan");
  await dock("Kirim ketiganya").click();
  await says("Dua tabel kembali, satu tayang."); await says("Pemeriksaan data");
  await view("desk-right"); await dock("Lanjut").click();

  step("your table: one sheet and straight to BPS, then through Diskominfo, then the wrong people");
  await start(/Bereskan tabel/); await view("returned");
  const shown = await page.locator(".l41-table s").textContent();
  const field = page.locator(".l41-table").getByRole("textbox");
  const counted = (name) => group("Yang dihitung di tabel ini").getByRole("button", { name, exact: true });
  const send = (name) => group("Kirim tabelnya ke").getByRole("button", { name, exact: true });
  const people = async () => digits(await page.locator(".l41-sheet-count strong").textContent());
  await button("Buka laci").click(); await view("returned-drawer");
  const january = await people();
  await field.fill(String(january));
  await counted("yang butuh dan belum punya").click();
  await expect(dock("Kirim tabelnya")).toBeDisabled();
  await send("BPS").click(); await view("returned-filled");
  await dock("Kirim tabelnya").click();
  await says(`Truk tetap membawa ${shown} kursi roda`); await says("Diskominfo masih memegang yang lama");
  await view("returned-passed-by");
  await again("Perbaiki lagi");
  await expect(field).toHaveValue(String(january)); // their own work stays
  await send("Diskominfo").click(); await dock("Kirim tabelnya").click();
  await says("ada yang pulang tanpa kursi roda."); await view("returned-one-sheet");
  await again("Perbaiki lagi");
  await button("Juli sampai Desember").click();
  await expect(button("Januari sampai Juni")).toBeVisible(); await view("returned-second-sheet");
  const july = await people();
  await page.getByRole("button", { name: "Buka kalkulator" }).click();
  for (const key of `${january}+${july}`) await page.locator(".ila-calculator-key", { hasText: key }).click();
  await view("returned-calculator");
  await field.click(); await expect(field).toHaveValue(String(january + july));
  await counted("yang sudah menerima").click(); await dock("Kirim tabelnya").click();
  await says("Truknya tidak berangkat."); await view("returned-wrong-people");
  await again("Perbaiki lagi");
  await counted("yang butuh dan belum punya").click(); await dock("Kirim tabelnya").click();
  await says(`${january + july} orang pulang dengan kursi roda.`); await says("Produsen Data");
  await view("returned-right"); await dock("Lanjut").click();

  step("complaints: everything to Diskominfo, then traced one by one");
  await start(/Selesaikan tiga keluhan/); await view("complaints");
  const topics = await tabs().allTextContents();
  await answerAll(async () => "Diskominfo", true);
  await says("Dua keluhan belum beres.");
  await expect(page.locator(".l41-outcome--wrong")).toHaveCount(2);
  await expect(page.locator(".l41-outcomes")).toContainText("Di tabelmu memang tertulis");
  await view("complaints-wrong");
  await again("Terima keluhan baru");
  await expect(tabs()).toHaveCount(3);
  expect(await tabs().allTextContents()).not.toEqual(topics);
  await answerAll(trace, true);
  await says("Ketiga keluhan beres."); await says("Pembina Data");
  await expect(page.locator(".l41-outcome--right")).toHaveCount(3);
  await view("complaints-right");

  step("the summary saves the Langkah once");
  const saved = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/belajar/kelas-4/langkah-1"));
  await dock("Lihat ringkasan").click();
  expect((await saved).ok()).toBe(true);
  await expect(page.getByRole("heading", { name: "Produsen Data dan Walidata", exact: true })).toBeVisible();
  await fillCard();
  await expect(page.locator(".ila-summary")).toContainText("Data Prioritas");
  await expect(page.getByText("Hasil belajar belum tersimpan.")).toHaveCount(0);
  await view("summary");
  const after = await rows();
  expect(before[0].n).toBeLessThanOrEqual(1); // 0 the first time
  expect(after[0].n).toBe(1);

  step("Ulangi starts again, with other figures and nothing handed out");
  await button("Ulangi").click();
  await start(/Bagikan tabel/);
  await expect(dock("Kirim tabelnya")).toBeDisabled();
  expect(await page.locator(".l41-table td").allTextContents()).not.toEqual(first);
}
