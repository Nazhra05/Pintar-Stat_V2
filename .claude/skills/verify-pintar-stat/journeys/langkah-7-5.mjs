// 7.5 Objektivitas: the careless way on every screen, then the thoughtful one, up to the saved summary.
// Run from any `up` state in which 7.5 is open: saving leaves exactly one row, also when it was done before.
// Every case is read from the screen, never from a list in here.

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";

// How a reader sees in the sentence on a form that the rule on the wall holds for it
const RULES = [
  [/sudah dilayani/, (text) => /\bjadi\b|beres|kembali dengan/.test(text)],
  [/bulan Juni/, (text) => / Juni /.test(text)],
  [/suratnya sendiri/, (text) => !/^Kata |bilang|cerita|baca di grup/.test(text)],
  [/datang ke loket/, (text) => !/menelepon|unduh|kirim pesan/.test(text)],
  [/izin usaha/, (text) => /izin /i.test(text)],
];

export default async function objektivitas({ page, expect, step, shot, db, fillCard }) {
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
    // .ila-viewport cuts off what is too wide, so the stage is measured as well
    expect(await page.evaluate(() => [...document.querySelectorAll("main *")]
      .filter((one) => one.getBoundingClientRect().right > innerWidth + 1).map((one) => one.className?.baseVal ?? one.className))).toEqual([]);
    await shot(name, { fullPage: true });
  };
  // Presses the button for another try; the same task is not told twice
  const again = async (name) => {
    await dock(name).click();
    await expect(page.locator(".ila-result")).toHaveCount(0);
    await expect(page.getByRole("dialog")).toBeHidden();
  };
  const framed = () => page.locator(".l75-stage > .l75-here");

  /* ---------- Screen 1 ---------- */
  const rule = () => page.locator(".l75-rule").textContent();
  const front = async () => {
    const [mood, text] = (await page.locator(".l75-paper > p").first().textContent()).match(/^(Puas|Kecewa)\. (.*)$/).slice(1);
    return { happy: mood === "Puas", text };
  };
  const minis = (pile) => group(`Tumpukan ${pile}`).getByRole("button", { name: /^Ambil lagi/ });
  /** Sorts what is still on the desk; returns the forms in the order in which they came. */
  const sortAll = async (counts) => {
    const seen = [];
    while (await page.locator(".l75-paper").count()) {
      const form = await front();
      seen.push(form);
      await button(counts(form) ? "Dihitung" : "Disisihkan").click();
      await expect(button(`Ambil lagi, ${form.happy ? "puas" : "kecewa"}: ${form.text}`)).toBeVisible();
    }
    return seen;
  };
  const byRule = async () => {
    const wall = await rule();
    const [, holds] = RULES.find(([one]) => one.test(wall));
    return ({ text }) => holds(text);
  };
  const drag = async (from, to) => {
    await from.scrollIntoViewIfNeeded();
    const [a, b] = [await from.boundingBox(), await to.boundingBox()];
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 12 });
    await page.mouse.up();
  };

  /* ---------- Screen 2 ---------- */
  const PARTS = ["Jumlah pengunjung", "Naik atau turun", "Sebabnya"];
  const options = (part) => group(PARTS[part]).getByRole("button").allTextContents();
  const news = async () => {
    const text = await page.locator(".l75-data").textContent();
    const [last, now] = (await page.locator(".l75-data strong").allTextContents()).map(Number);
    return { last, now, unknown: /menduga/.test(text) };
  };
  const pickAll = async (picks) => { for (const [part, text] of picks.entries()) await group(PARTS[part]).getByRole("button", { name: text, exact: true }).click(); };
  /** The figure, the direction and the cause that are known. */
  const thoughtfulNews = async () => {
    const { last, now, unknown } = await news();
    const causes = await options(2);
    const data = await page.locator(".l75-data").textContent();
    const UNKNOWN = "Sebabnya belum diketahui.";
    const words = (text) => text.toLowerCase().match(/[a-z]{5,}/g) ?? [];
    const overlap = (text) => words(text).filter((word) => data.toLowerCase().includes(word)).length;
    const known = causes.filter((one) => one !== UNKNOWN).sort((a, b) => overlap(b) - overlap(a))[0];
    return [`${now} orang datang.`, `${now > last ? "Naik" : "Turun"} ${Math.abs(now - last)} dari bulan lalu.`, unknown ? UNKNOWN : known];
  };

  /* ---------- Screen 3 ---------- */
  const protests = () => page.locator(".l75-people li").evaluateAll((all) => all.map((one) => ({
    label: one.querySelector("[role=group]").getAttribute("aria-label"),
    says: one.querySelector("p").textContent,
  })));
  const judge = async (verdict) => {
    for (const one of await protests()) await group(one.label).getByRole("button", { name: verdict(one), exact: true }).click();
  };
  /** A sheet settles the figure; a photo, a video or a broken tape says that the measuring went wrong. */
  const thoughtful = ({ says: text }) => (/lembar/.test(text) ? "Ubah" : /foto|video|potongannya/.test(text) ? "Ukur ulang" : "Tetap");

  const saves = () =>
    db("select count(*)::int as n from step_completions sc join course_steps cs on cs.id = sc.step_id where cs.name = 'Objektivitas'");
  const before = await saves();

  step("forms: the complaints put aside, then everybody counted");
  await page.goto("/belajar/kelas-7/langkah-5");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("dialog", { name: /Berapa persen/ })).toBeVisible();
  await page.waitForTimeout(1500); await shot("instruction", { fullPage: false });
  await start(/Berapa persen/);
  await view("forms");
  expect(await rule()).toBe("Yang dihitung: warga yang sudah dilayani."); // the case of the card
  await expect(dock("Pasang hasilnya")).toBeDisabled();
  const firstForms = await sortAll(({ happy }) => happy);
  expect(firstForms).toHaveLength(10);
  await expect(page.locator(".l75-desk")).toContainText("Semua formulir sudah dipilah.");
  await view("forms-only-praise");
  await expect(page.locator(".ila-result")).toHaveCount(0); // nothing tells what the figure would be
  await dock("Pasang hasilnya").click();
  await says("Antreannya sampai ke jalan."); await says("100% puas"); await says("Tiga keluhan");
  await expect(framed()).toHaveCount(1);
  await page.mouse.move(5, 5); // the pointer rests on the button after the click
  await expect(dock("Pilah formulir lain")).toHaveCSS("background-color", AMBER);
  await view("forms-queue-on-the-road");
  await again("Pilah formulir lain");
  expect(await rule()).not.toContain("dilayani");
  await sortAll(() => true);
  await dock("Pasang hasilnya").click();
  await says("di luar aturan ikut dihitung"); await expect(framed()).toHaveCount(1);
  await view("forms-everybody");
  await again("Pilah formulir lain");

  step("forms: all ten counted once more, so that the hint names a form that the rule leaves out");
  const mayCount = await byRule();
  const everybody = await sortAll(() => true);
  await dock("Pasang hasilnya").click();
  await dock("Beri petunjuk").click();
  const explained = await page.locator(".ila-hint p").first().innerText();
  const [, quoted] = explained.match(/^Kamu menghitung “(.+?)”/);
  expect(mayCount(everybody.find(({ text }) => text.startsWith(quoted)))).toBe(false);
  await view("forms-hint");
  await again("Pilah formulir lain");

  step("forms: sorted by the rule on the wall, one of them dragged and one taken back");
  const holds = await byRule();
  const dragged = await front();
  await drag(page.locator(".l75-paper"), group(`Tumpukan ${holds(dragged) ? "Disisihkan" : "Dihitung"}`));
  const label = `Ambil lagi, ${dragged.happy ? "puas" : "kecewa"}: ${dragged.text}`;
  await expect(button(label)).toBeVisible();
  await button(label).click();
  await expect(page.locator(".l75-paper")).toContainText(dragged.text);
  await expect(button(label)).toHaveCount(0);
  const sorted = await sortAll(holds);
  await expect(minis("Dihitung")).toHaveCount(sorted.filter(holds).length);
  await view("forms-by-rule");
  await dock("Pasang hasilnya").click();
  await says("Aturannya sama untuk yang memuji dan yang mengeluh.");
  await expect(framed()).toHaveCount(0);
  await expect(dock("Lanjut")).not.toHaveCSS("background-color", AMBER);
  await view("forms-right"); await dock("Lanjut").click();

  step("news: pleasant to read, then everything dark, then a cause that nobody has data for");
  await start(/Susun kabar/); await view("news");
  await expect(dock("Terbitkan")).toBeDisabled();
  expect(await news()).toEqual({ last: 200, now: 150, unknown: false }); // the case of the card
  await pickAll(["Hampir 200 orang datang.", "Tamannya tetap ramai.", "Gerbangnya sedang diperbaiki."]);
  await button("Tamannya tetap ramai.").click();
  await expect(dock("Terbitkan")).toBeDisabled(); // everything can be taken back
  await button("Tamannya tetap ramai.").click();
  await view("news-chosen");
  await dock("Terbitkan").click();
  await says("50 balon tidak laku"); await says("terangkat"); await expect(framed()).toHaveCount(1);
  await view("news-balloons");
  await again("Tulis kabar lain");
  const second = await news();
  expect(second).not.toEqual({ last: 200, now: 150, unknown: false });
  const good = await thoughtfulNews();
  await pickAll([(await options(0)).find((one) => /tinggal/.test(one)), (await options(1)).find((one) => /ditinggalkan/.test(one)), good[2]]);
  await dock("Terbitkan").click();
  await says("Semua pedagang pulang."); await says(`${second.now} pengunjung kehausan`);
  await view("news-thirsty");
  await again("Tulis kabar lain");
  const honest = await thoughtfulNews();
  await pickAll([honest[0], honest[1], (await options(2)).find((one) => one !== honest[2])]);
  await dock("Terbitkan").click();
  await says("Tidak ada yang"); await expect(framed()).toHaveCount(1);
  await view("news-guessed-cause");
  await again("Tulis kabar lain");

  step("news: the figure, the direction and the cause as they are known");
  await pickAll(await thoughtfulNews());
  await dock("Terbitkan").click();
  await says("semuanya laku"); await says("Objektivitas");
  await expect(framed()).toHaveCount(0);
  await view("news-right"); await dock("Lanjut").click();

  step("contest: everybody refused, then everybody granted");
  await start(/Nilai empat protes/); await view("contest");
  await expect(dock("Kirim keempatnya")).toBeDisabled();
  const firstPeople = await protests();
  await judge(() => "Tetap");
  await expect(page.locator(".ila-result")).toHaveCount(0); // nothing is judged before it is sent
  await dock("Kirim keempatnya").click();
  await says("Semua protes ditolak, juga yang membawa bukti.");
  await expect(page.locator(".l75-outcomes").getByText("Yang pas")).toHaveCount(await page.locator(".l75-outcome--wrong").count());
  await expect(page.locator(".l75-outcome--wrong")).toHaveCount(2);
  await view("contest-all-refused");
  await again("Nilai lomba lain");
  expect(await protests()).not.toEqual(firstPeople);
  await judge(() => "Ubah");
  await dock("Kirim keempatnya").click();
  await says("Semua permintaan dituruti");
  await view("contest-all-granted");
  await again("Nilai lomba lain");

  step("contest: the proof decides, whoever brings it");
  await judge(thoughtful);
  const [one] = await protests();
  const picked = group(one.label).locator('[aria-pressed="true"]');
  const verdict = await picked.textContent();
  await picked.click();
  await expect(dock("Kirim keempatnya")).toBeDisabled();
  await group(one.label).getByRole("button", { name: verdict, exact: true }).click();
  await view("contest-chosen");
  await dock("Kirim keempatnya").click();
  await says("Bukti adalah alasan, siapa pun yang membawanya.");
  await expect(page.locator(".l75-outcome--right")).toHaveCount(4);
  await view("contest-right");

  step("the summary saves the Langkah once");
  const saved = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/belajar/kelas-7/langkah-5"));
  await dock("Lihat ringkasan").click();
  expect((await saved).ok()).toBe(true);
  await expect(page.getByRole("heading", { name: "Objektivitas", exact: true })).toBeVisible();
  await fillCard();
  await expect(page.locator(".ila-summary")).toContainText("apa buktinya?");
  await expect(page.getByText("Hasil belajar belum tersimpan.")).toHaveCount(0);
  await view("summary");
  const after = await saves();
  expect(before[0].n).toBeLessThanOrEqual(1); // 0 the first time
  expect(after[0].n).toBe(1);

  step("Ulangi starts again, with another rule and an empty desk");
  await button("Ulangi").click();
  await start(/Berapa persen/);
  await expect(page.locator(".l75-rule")).not.toContainText("dilayani");
  await expect(page.locator(".l75-mini")).toHaveCount(0);
}
