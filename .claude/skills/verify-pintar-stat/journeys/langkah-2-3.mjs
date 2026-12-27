// 2.3 Rata-rata dan Median: the careless way on every screen, then the thoughtful one, up to the saved summary.
// Run from any `up` state in which 2.3 is open: saving leaves exactly one row, also when it was done before.
// Every case is read from the screen, never from a list in here.

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";
const sum = (numbers) => numbers.reduce((a, b) => a + b, 0);
const average = (numbers) => sum(numbers) / numbers.length;
const inOrder = (numbers) => [...numbers].sort((a, b) => a - b);
const median = (numbers) => inOrder(numbers)[(numbers.length - 1) / 2];
const typed = (number) => String(number).replace(".", ",");

export default async function rataRataDanMedian({ page, expect, step, shot, db, fillCard }) {
  page.setDefaultTimeout(6000);
  const dock = (name) => page.locator(".ila-dock").getByRole("button", { name, exact: true });
  const says = (text) => expect(page.locator(".ila-result").last()).toContainText(text);
  const start = async (task) => {
    const dialog = page.getByRole("dialog", { name: task });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Mulai" }).click();
    await expect(dialog).toBeHidden();
  };
  // Waits until everything that moves has come to rest, the files and the visitors too
  const view = async (name) => {
    await page.evaluate(() => { window.lastPlaces = null; });
    await page.waitForFunction(() => {
      for (let el = document.querySelector("main .ila-card, .ila-summary"); el; el = el.parentElement) {
        if (getComputedStyle(el).opacity !== "1") return false;
      }
      const places = [...document.querySelectorAll(".ila-result, main section, main svg, main svg g")]
        .map((one) => one.getBoundingClientRect()).map(({ x, y }) => `${Math.round(x)} ${Math.round(y)}`).join();
      const still = places === window.lastPlaces && document.getAnimations().every((one) => one.playState !== "running");
      window.lastPlaces = places;
      return still;
    }, null, { polling: 300 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await shot(name, { fullPage: true });
  };
  // Closed until it is opened in the top bar; after that it is there again on every screen
  const openCalculator = async () => {
    const icon = page.getByRole("button", { name: "Buka kalkulator" });
    if (await icon.count()) await icon.click();
  };
  // Counts on the calculator and taps the field, without pressing "="
  const count = async (keys, field, result) => {
    await openCalculator();
    for (const key of keys) await page.locator(".ila-calculator-key").getByText(key, { exact: true }).click();
    await field.click();
    await expect(field).toHaveValue(typed(result));
    await expect(page.locator(".ila-calculator-display strong")).toHaveText("0");
  };
  const numbersIn = async (selector) => (await page.locator(selector).allTextContents()).map((text) => Number(text.replace(/\D/g, "")));

  const rows = () =>
    db("select count(*)::int as n from step_completions sc join course_steps cs on cs.id = sc.step_id where cs.name = 'Rata-rata dan Median'");
  const before = await rows();

  step("files: a share that leaves some on the floor, one that is too big, then the equal share");
  const share = page.getByLabel("Jatah tiap petugas", { exact: true });
  const files = () => numbersIn(".l23-office .l23-count");
  await page.goto("/belajar/kelas-2/langkah-3");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("dialog", { name: /Tentukan jatah yang sama/ })).toBeVisible();
  await page.waitForTimeout(1500); await shot("instruction", { fullPage: false });
  await start(/Tentukan jatah yang sama/);
  await expect(dock("Bagikan berkas")).toBeDisabled();
  await view("files");
  let piles = await files();
  expect(piles).toHaveLength(5);
  await share.fill(String(median(piles)));
  await expect(page.locator(".ila-result")).toHaveCount(0); // nothing says whether it fits before it is sent
  expect(await files()).toEqual(piles);
  await dock("Bagikan berkas").click();
  const left = sum(piles) - 5 * median(piles);
  await says(`${left} berkas tersisa di lantai.`);
  await expect(page.getByRole("img", { name: `Lantai: ${left} berkas`, exact: true })).toBeVisible();
  expect(await files()).toEqual(piles.map(() => median(piles)));
  await page.mouse.move(5, 5); // the pointer rests on the button after the click
  await expect(dock("Coba berkas hari lain")).toHaveCSS("background-color", AMBER);
  await view("files-on-the-floor");

  await dock("Coba berkas hari lain").click();
  await expect(page.getByRole("dialog")).toBeHidden(); // same task: not told twice
  await expect(share).toHaveValue("");
  const secondDay = await files();
  expect(inOrder(secondDay)).not.toEqual(inOrder(piles));
  await share.fill(String(average(secondDay) + 1));
  await dock("Bagikan berkas").click();
  await says(/(tidak|hanya) kebagian/);
  await view("files-ran-out");
  await dock("Coba berkas hari lain").click();

  piles = await files();
  await openCalculator();
  await page.getByRole("button", { name: "Cara menghitung" }).click();
  await expect(page.locator(".ila-calculator-paper")).toContainText("jumlah semua berkas : banyaknya petugas");
  await count(`${piles.join("+")}÷5`, share, average(piles));
  await view("files-counted");
  await dock("Bagikan berkas").click();
  await says("Semua berkas punya meja."); await says("Rata-rata");
  expect(await files()).toEqual(piles.map(() => average(piles)));
  await expect(dock("Lanjut")).not.toHaveCSS("background-color", AMBER);
  await view("files-right"); await dock("Lanjut").click();

  step("board: the average again, then far too short, then what most people waited");
  const minutes = page.getByLabel("Biasanya menunggu berapa menit", { exact: true });
  const waits = () => numbersIn(".l23-yesterday strong");
  await start(/Tulis papan/); await view("board");
  let yesterday = await waits();
  expect(yesterday).toHaveLength(5);
  await count(`${yesterday.join("+")}÷5`, minutes, average(yesterday));
  await dock("Pasang papan").click();
  await says("Giliran Bu Rina lewat."); await says(`kembali di menit ke-${average(yesterday)}`);
  await expect(page.getByRole("img", { name: new RegExp(`^Bu Rina: Kembali di menit ke-${average(yesterday)}\\.`) })).toBeVisible();
  await view("board-too-late");
  await dock("Coba hari lain").click();
  expect(inOrder(await waits())).not.toEqual(inOrder(yesterday));
  await minutes.fill(String(Math.min(...(await waits()))));
  await dock("Pasang papan").click();
  await says("Bu Rina pergi sebelum dipanggil."); await view("board-too-short");
  await dock("Coba hari lain").click();
  yesterday = await waits();
  await minutes.fill(String(median(yesterday)));
  await dock("Pasang papan").click();
  await says("Bu Rina tidak ketinggalan giliran."); await says(`rata-ratanya ke ${average(yesterday)} menit`);
  await view("board-right"); await dock("Lanjut").click();

  step("line: whoever stands in the middle, then in order by dragging, by keyboard and by tapping");
  const line = () => numbersIn(".l23-visitor strong");
  const visitorAt = (place) => page.getByRole("button", { name: new RegExp(`^Warga menunggu \\d+ menit, tempat ${place}(,|$)`) });
  const board = page.getByRole("button", { name: /^Papan/ });
  await start(/Cari warga/); await view("line");
  let standing = await line();
  expect(standing).toHaveLength(7);
  await expect(dock("Pasang papan")).toBeDisabled();
  await visitorAt(4).click();
  await expect(visitorAt(4)).toHaveAttribute("aria-pressed", "true");
  await view("line-in-hand");
  await board.click();
  await expect(board).toHaveAccessibleName(`Papan: biasanya menunggu ${standing[3]} menit`);
  await dock("Pasang papan").click();
  await says(/Warga berikutnya (langsung pulang|pulang sebelum dilayani)\./);
  await says(`Di papan tertulis ${standing[3]} menit`);
  await view("line-went-home");
  await dock("Coba warga hari lain").click();

  standing = await line();
  // Everything can be taken back
  await visitorAt(1).click(); await board.click();
  await expect(dock("Pasang papan")).toBeEnabled();
  await board.click();
  await expect(board).toHaveAccessibleName("Papan, belum ditulis");
  await expect(dock("Pasang papan")).toBeDisabled();
  expect(await line()).toEqual(standing);
  const ways = ["drag", "keys"];
  for (let place = 0; place < 7; place++) {
    const now = await line();
    const from = now.indexOf(Math.min(...now.slice(place)), place);
    if (from === place) continue;
    const way = ways.shift() ?? "tap";
    if (way === "drag") {
      const [a, b] = [await visitorAt(from + 1).boundingBox(), await visitorAt(place + 1).boundingBox()];
      await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
      await page.mouse.down();
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2 + 4, { steps: 12 });
      await shot("line-dragging", { fullPage: false });
      await page.mouse.up();
    } else if (way === "keys") {
      await visitorAt(from + 1).focus();
      for (let i = from; i > place; i--) await page.keyboard.press("ArrowLeft");
    } else {
      await visitorAt(from + 1).click();
      await visitorAt(place + 1).click();
    }
    const [visitor] = now.splice(from, 1);
    now.splice(place, 0, visitor);
    await expect.poll(line).toEqual(now);
  }
  expect(await line()).toEqual(inOrder(standing));
  await visitorAt(4).click(); await board.click();
  await view("line-in-order");
  await dock("Pasang papan").click();
  await says("Papannya pas untuk warga berikutnya."); await says(`menunggu ${median(standing)} menit`); await says("Median");
  await view("line-right"); await dock("Lanjut").click();

  step("three requests: all answered with the average");
  const answer = page.locator(".l23-sentence input");
  const listed = () => numbersIn(".l23-list th + td");
  const tab = (name) => page.locator(".l23-tabs").getByRole("button", { name: new RegExp(`^${name}`) });
  /** Fills in all three, `ways` in the order of the tabs, and returns the figures of each list. */
  const answerAll = async (ways, name) => {
    const lists = [];
    for (const [i, way] of ways.entries()) {
      if (i > 0) await dock("Permintaan berikutnya").click();
      await expect(page.locator(".l23-list th + td")).toHaveCount(5); // the screen before leaves first
      const values = await listed();
      lists.push(values);
      await answer.fill(typed(way(values)));
      if (name) await view(`${name}-${["road", "walk", "chairs"][i]}`);
    }
    return lists;
  };
  await start(/^Tiga permintaan menunggu/);
  const first = await answerAll([average, average, average], "last");
  await tab("Iuran jalan").click(); // what was typed is still there
  await expect(answer).toHaveValue(typed(average(first[0])));
  await expect(page.locator(".ila-result")).toHaveCount(0); // nothing is judged before it is sent
  await dock("Kirim tiga angka").click();
  await says("Dua angka belum pas.");
  const results = page.locator(".l23-outcomes > li");
  await expect(results.nth(0)).toHaveClass("l23-outcome--right");
  await expect(results.nth(1)).toContainText(`Yang pas ${median(first[1])} menit`);
  await expect(results.nth(2)).toContainText("orang berdiri.");
  await expect(results.nth(2)).toContainText(`Yang pas ${median(first[2])} kursi`);
  await view("last-all-averages");

  step("three new requests: all answered with the middle one, then each with what fits");
  await dock("Terima permintaan baru").click();
  await start(/^Tiga permintaan baru/);
  const second = await answerAll([median, median, median]);
  expect(second.map(inOrder)).not.toEqual(first.map(inOrder));
  await dock("Kirim tiga angka").click();
  await says("Satu angka belum pas.");
  await expect(results.nth(0)).toContainText(`Uang jalannya kurang Rp${sum(second[0]) - 5 * median(second[0])} juta.`);
  await view("last-all-medians");
  await dock("Terima permintaan baru").click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await answerAll([average, median, median]);
  await openCalculator();
  await page.getByRole("button", { name: "Cara menghitung" }).click();
  await expect(page.locator(".ila-calculator-paper")).toContainText("ambil yang di tengah");
  await view("last-paper");
  await dock("Kirim tiga angka").click();
  await says("Ketiga angkanya pas."); await expect(page.locator(".l23-outcome--right")).toHaveCount(3);
  await view("last-right");

  step("the summary saves the Langkah once");
  const saved = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/belajar/kelas-2/langkah-3"));
  await dock("Lihat ringkasan").click();
  expect((await saved).ok()).toBe(true);
  await expect(page.getByRole("heading", { name: "Rata-rata dan Median", exact: true })).toBeVisible();
  await expect(page.getByText("Hasil belajar belum tersimpan.")).toHaveCount(0);
  await view("summary");
  await fillCard();
  await expect(page.locator(".ila-summary")).toContainText("salah ketik");
  const after = await rows();
  expect(before[0].n).toBeLessThanOrEqual(1); // 0 the first time
  expect(after[0].n).toBe(1);

  step("Ulangi starts again, with other files");
  await page.getByRole("button", { name: "Ulangi", exact: true }).click();
  await start(/Tentukan jatah yang sama/);
  await expect(share).toHaveValue("");
  expect(inOrder(await files())).not.toEqual(inOrder(piles));
}
