// 8.3 Pemutakhiran: the careless way on every screen, then the thoughtful one, up to the saved summary.
// Run from any `up` state in which 8.3 is open: saving leaves exactly one row, also when it was done before.
// Every case is read from the screen; below stands only how a reader can tell what to do with a text.

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";
const CHANGE = "Ubah dan kirim ulang", TALK = "Bicarakan lewat Diskominfo", LEAVE = "Biarkan";
/** Used by others: talk first. Found to be still right, or only meant to look better: leave it. Everything else is one's own. */
const thoughtful = (text) => (/semua OPD|BPS/.test(text) ? TALK : /dan tetap|supaya (segar|keren|tampak)/.test(text) ? LEAVE : CHANGE);

export default async function pemutakhiran({ page, expect, step, shot, db, fillCard }) {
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
      const places = [...document.querySelectorAll(".ila-result, main section, main svg, main img, main image")]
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
  const framed = () => page.locator(".l83-here");

  /* ---------- Screen 1 ---------- */
  const pad = page.getByRole("button", { name: "Kertas catatan", exact: true });
  const slips = group("Lima kalimat").getByRole("button");
  const stuck = page.getByRole("button", { name: /^Lepas catatan dari / });
  const years = page.getByRole("button", { name: /^Tahun \d{4}: / });
  const year = (which) => page.getByRole("button", { name: new RegExp(`^Tahun ${which}: `) });
  /** The colleague tells since when, and whether more or less is counted. */
  const news = async () => {
    const text = await page.locator(".l83-strip p").textContent();
    const [, since, rule] = text.match(/Mulai (\d{4}) (.+?), karena/);
    return { since, fewer: rule.includes("tidak dihitung") };
  };
  const openPad = async () => {
    await pad.click();
    await expect(slips).toHaveCount(5);
  };
  /** The sentence that tells the same as the colleague. */
  const telling = async () => {
    const { fewer } = await news();
    const texts = await slips.allTextContents();
    return texts.find((text) => text.startsWith("Mulai tahun ini") && text.split(", karena")[0].includes("tidak dihitung") === fewer);
  };
  const slip = (text) => group("Lima kalimat").getByRole("button", { name: text, exact: true });
  const drag = async (from, to) => {
    await from.scrollIntoViewIfNeeded();
    const hidden = 90 - (await to.boundingBox()).y; // the top bar covers what is above that
    if (hidden > 0) await page.evaluate((by) => window.scrollBy({ top: -by, behavior: "instant" }), hidden);
    const [a, b] = [await from.boundingBox(), await to.boundingBox()];
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 12 });
    await page.mouse.up();
  };

  /* ---------- Screens 2 and 3 ---------- */
  const topics = page.locator(".l83-topics li");
  const decide = async (choose, count) => {
    await expect(topics).toHaveCount(count);
    for (let at = 0; at < count; at++) {
      const text = await topics.nth(at).locator("p").textContent();
      const one = topics.nth(at).getByRole("button", { name: choose(text), exact: true });
      await one.click();
      await expect(one).toHaveAttribute("aria-pressed", "true");
    }
  };
  const names = async () => {
    await expect(topics.first()).toBeVisible();
    return topics.locator("strong").allTextContents();
  };
  const sheets = page.getByRole("button", { name: /^Kertas catatan, / });
  /** A note with everything that is changed. */
  const writeNotes = async () => {
    for (let at = 0; at < 4; at++) {
      const changed = await topics.nth(at).getByRole("button", { name: CHANGE, exact: true }).getAttribute("aria-pressed");
      if (changed === "true") await sheets.nth(at).click();
    }
  };

  const saves = () =>
    db("select count(*)::int as n from step_completions sc join course_steps cs on cs.id = sc.step_id where cs.name = 'Pemutakhiran'");
  const before = await saves();

  step("the table: published as it is, then the right sentence at another year, then a sentence that says nothing");
  await page.goto("/belajar/kelas-8/langkah-3");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("dialog", { name: /Terbitkan tabel ini/ })).toBeVisible();
  await page.waitForTimeout(1500); await shot("instruction", { fullPage: false });
  await start(/Terbitkan tabel ini/);
  await view("table");
  await expect(years).toHaveCount(4);
  await expect(year(2026)).toHaveAccessibleName("Tahun 2026: 92 rumah"); // the case of the card
  await expect(slips).toHaveCount(0);
  await expect(dock("Terbitkan")).toBeEnabled();
  await dock("Terbitkan").click();
  await says("Naik 89!"); await says("8 rumah masih memanjat pohon kelapa");
  await expect(framed()).toHaveCount(1);
  await page.mouse.move(5, 5); // the pointer rests on the button after the click
  await expect(dock("Coba tabel lain")).toHaveCSS("background-color", AMBER);
  await view("table-party");
  await again("Coba tabel lain");
  await expect(year(2026)).not.toHaveAccessibleName("Tahun 2026: 92 rumah");
  await openPad();
  await expect(years.first()).toBeDisabled(); // nothing in the hand yet
  await view("table-pad");
  let text = await telling();
  let { since } = await news();
  await slip(text).click();
  await expect(slip(text)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".l83-table")).toBeInViewport({ ratio: 1 }); // the years come back into sight
  await view("table-slip-in-hand");
  await year(since).click();
  await expect(stuck).toHaveAccessibleName(`Lepas catatan dari ${since}: ${text}`);
  await stuck.click(); // everything can be taken back, and it is in the hand again
  await expect(stuck).toHaveCount(0);
  await year(2026).click();
  await expect(stuck).toHaveAccessibleName(`Lepas catatan dari 2026: ${text}`);
  await view("table-other-year");
  await dock("Terbitkan").click();
  await says("Menurut catatanmu aturannya berganti tahun 2026."); await expect(framed()).toHaveCount(1);
  await view("table-mourning");
  await again("Coba tabel lain");
  await openPad();
  text = (await slips.allTextContents()).find((one) => one.startsWith("Data sudah diperbaiki"));
  await slip(text).click();
  await year((await news()).since).click();
  await dock("Terbitkan").click();
  await says("Menurut catatanmu datanya sudah diperbaiki"); await view("table-corrected");

  step("the table: what changed, in the year in which it changed, dragged there");
  await again("Coba tabel lain");
  await openPad();
  text = await telling();
  ({ since } = await news());
  await drag(slip(text), year(since));
  await expect(stuck).toHaveAccessibleName(`Lepas catatan dari ${since}: ${text}`);
  await view("table-noted");
  await dock("Terbitkan").click();
  await says("Keterbandingan"); await expect(framed()).toHaveCount(0);
  await expect(dock("Lanjut")).not.toHaveCSS("background-color", AMBER);
  await view("table-right"); await dock("Lanjut").click();

  step("three findings: everything changed alone, everything talked about, everything left");
  await start(/Selesaikan tiga temuan reviu/); await view("findings");
  await expect(dock("Kirim ketiganya")).toBeDisabled();
  let last = await names();
  await decide(() => CHANGE, 3);
  await topics.first().getByRole("button", { name: CHANGE, exact: true }).click();
  await expect(dock("Kirim ketiganya")).toBeDisabled(); // taken back
  await topics.first().getByRole("button", { name: CHANGE, exact: true }).click();
  await view("findings-all-changed");
  await dock("Kirim ketiganya").click();
  await says("dimainkan kakek-kakek"); await expect(framed()).toHaveCount(1); await view("findings-grandfathers");
  await again("Coba temuan lain");
  expect(await names()).not.toEqual(last);
  await decide(() => TALK, 3);
  await dock("Kirim ketiganya").click();
  await says("Dua belas orang rapat sampai sore"); await view("findings-meeting");
  await again("Coba temuan lain");
  await decide(() => LEAVE, 3);
  await dock("Kirim ketiganya").click();
  await expect(framed()).toHaveCount(1); await view("findings-all-left");

  step("three findings: one's own repaired, what is shared talked about, what is right left alone");
  await again("Coba temuan lain");
  await decide(thoughtful, 3);
  await dock("Kirim ketiganya").click();
  await says("karena kantor lain memakainya juga"); await expect(framed()).toHaveCount(0);
  await view("findings-right"); await dock("Lanjut").click();

  step("four proposals: the right buttons without a note, then everything changed with a note");
  await start(/Putuskan empat usul/); await view("proposals");
  await expect(sheets).toHaveCount(4);
  await expect(dock("Kirim keempatnya")).toBeDisabled();
  last = await names();
  await decide(thoughtful, 4);
  await expect(page.locator(".ila-result")).toHaveCount(0); // nothing is judged before it is sent
  await dock("Kirim keempatnya").click();
  await says("“Di sini 14, di portal 12. Yang mana?”"); await expect(framed()).toHaveCount(1);
  await expect(page.locator(".l83-outcome--wrong")).toHaveCount(2);
  await expect(page.locator(".l83-outcomes").getByText("Yang pas")).toHaveCount(2);
  await expect(page.locator(".l83-outcome--wrong").first()).toContainText("tanpa catatan");
  await view("proposals-no-note");
  await again("Coba usul lain");
  expect(await names()).not.toEqual(last);
  await decide(() => CHANGE, 4);
  await writeNotes();
  await expect(page.locator(".l83-sheet--written")).toHaveCount(4);
  await view("proposals-all-changed");
  await dock("Kirim keempatnya").click();
  await expect(page.locator(".l83-outcome--wrong")).toHaveCount(2);
  await view("proposals-all-changed-sent");

  step("four proposals: decided one by one, with a note at every change");
  await again("Coba usul lain");
  await decide(thoughtful, 4);
  await writeNotes();
  const written = page.locator(".l83-sheet--written");
  await expect(written).toHaveCount(2);
  await expect(written.first()).toContainText("Mulai hari ini");
  const at = await sheets.evaluateAll((all) => all.findIndex((one) => one.getAttribute("aria-pressed") === "true"));
  await sheets.nth(at).click();
  await expect(written).toHaveCount(1); // taken back
  await sheets.nth(at).click();
  await view("proposals-chosen");
  await dock("Kirim keempatnya").click();
  await says("Revisi Data"); await expect(page.locator(".l83-outcome--right")).toHaveCount(4);
  await expect(framed()).toHaveCount(0);
  await view("proposals-right");

  step("the summary saves the Langkah once");
  const saved = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/belajar/kelas-8/langkah-3"));
  await dock("Lihat ringkasan").click();
  expect((await saved).ok()).toBe(true);
  await expect(page.getByRole("heading", { name: "Pemutakhiran", exact: true })).toBeVisible();
  await fillCard();
  await expect(page.locator(".ila-summary")).toContainText("walidata");
  await expect(page.getByRole("link", { name: "Kembali ke Beranda", exact: true })).toBeVisible(); // the last Langkah
  await expect(page.getByText("Hasil belajar belum tersimpan.")).toHaveCount(0);
  await view("summary");
  const after = await saves();
  expect(before[0].n).toBeLessThanOrEqual(1); // 0 the first time
  expect(after[0].n).toBe(1);

  step("Ulangi starts again, with an empty desk");
  await button("Ulangi").click();
  await start(/Terbitkan tabel ini/);
  await expect(years).toHaveCount(4);
  await expect(stuck).toHaveCount(0);
  await expect(slips).toHaveCount(0);
}
