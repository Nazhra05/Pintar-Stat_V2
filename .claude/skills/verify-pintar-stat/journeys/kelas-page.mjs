// /belajar/[kelas] (FR-02): identity, the path of discs, and one action area for the selected Langkah.
// Works from five seed states, told apart by the database: `up` (new), `--state step-3`, `step-4`, `kelas-1`, `course-done`.
const KELAS_0 = ["Data atau statistik?", "Mengolah data jadi statistik", "Sensus, Survei, Kompromin", "Siapa yang memakai angkamu"];
const STATES = {
  0: { kelas0: "Mulai", current: 0, locked: { 1: "Selesaikan Kenal Data", 4: "Selesaikan Kenal Data", 5: "Selesaikan Kelas “Peranmu di Satu Data”" } },
  2: { kelas0: "Lanjutkan", current: 2, locked: {} },
  3: { kelas0: "Lanjutkan", current: 3, locked: {} },
  4: { kelas0: "Buka lagi", current: null, locked: { 2: "Selesaikan Kelas “Tabel yang Rapi”" } },
  34: { kelas0: "Buka lagi", current: null, locked: {} },
};

export default async function kelasPage({ page, expect, step, shot, snap, db, viewport }) {
  const [{ n }] = await db(
    "select count(*)::int as n from step_completions c join users u on u.id = c.user_id where u.email = 'rahmi@pintar-stat.local'",
  );
  const state = STATES[n];
  if (!state) throw new Error(`Run from up (new), step-3, step-4, kelas-1 or course-done (Rahmi has ${n} completions).`);
  const main = page.getByRole("main");
  const action = main.locator(".bd-action");
  const stops = main.getByRole("list").getByRole("button");
  const cta = action.getByRole("link");

  const bar = main.locator(".bd-kelas-bar");

  // From the third Langkah on, the page opens with the current one second of the tiles in view: halfway
  // between the top and the action area (the tile before it stays whole), or as near as the end of the
  // page allows.
  async function opensOnCurrent(index) {
    const place = () =>
      page.evaluate((i) => {
        const box = (e) => e?.getBoundingClientRect();
        const tiles = [...document.querySelectorAll(".bd-stop .bd-tile")];
        const top = box(document.querySelector(".app-mobile-bar"))?.height ?? 0;
        const bottom = box(document.querySelector(".bd-action")).top;
        const tile = box(tiles[i]);
        const atEnd = document.documentElement.scrollHeight - window.innerHeight - window.scrollY <= 1;
        const halfway = Math.abs(tile.top + tile.bottom - top - bottom) <= 4;
        return {
          placed: atEnd || halfway || Math.abs(box(tiles[i - 1]).top - top) <= 1,
          whole: [i - 1, i, i + 1].every((n) => !tiles[n] || (box(tiles[n]).top >= top - 1 && box(tiles[n]).bottom <= bottom)),
        };
      }, index);
    await expect.poll(place).toEqual({ placed: true, whole: true });
  }

  // As loaded: otherwise at the very top, with the name of the Kelas and the bar on the first screen.
  // The button always is, clear of the phone's bottom bar.
  async function firstScreen() {
    await page.waitForLoadState("networkidle");
    const current = await stops.evaluateAll((all) => all.findIndex((b) => b.classList.contains("bd-stop--current")));
    if (current >= 2) await opensOnCurrent(current);
    else {
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
      await expect(main.locator(".bd-kelas-name")).toBeInViewport({ ratio: 1 });
      await expect(bar).toBeInViewport({ ratio: 1 });
      await expect(bar).toHaveCSS("opacity", "1");
    }
    await expect(cta.or(action.getByText(/^Terkunci\./))).toBeInViewport({ ratio: 1 });
    const menu = page.getByRole("navigation", { name: "Menu bawah" });
    if (await menu.isVisible()) {
      const panel = await action.boundingBox();
      expect(panel.y + panel.height).toBeLessThanOrEqual((await menu.boundingBox()).y);
    }
  }

  // Free distance between each tile and the illustration or tile below it, with each Langkah selected.
  async function spacing() {
    const min = page.viewportSize().width > 720 ? 40 : 28;
    let least = Infinity;
    for (let i = 0; i < (await stops.count()); i++) {
      await stops.nth(i).click();
      await expect(main.locator(".bd-tile-icon")).toHaveCSS("opacity", "1");
      await expect(main.locator(".bd-tile-icon")).toHaveCSS("transform", "none");
      let lowest = -Infinity;
      for (const stop of await stops.all()) {
        const tile = await stop.locator(".bd-tile").boundingBox();
        const icon = stop.locator(".bd-tile-icon");
        // In the 320x240 drawing the shadow ends at y 225 and the highest top starts at y 23.
        let highest = tile.y + (tile.height * 23) / 240;
        // The icon hovers: its highest point is --float above where its box rests.
        if (await icon.count()) {
          const float = await icon.evaluate((e) => parseFloat(getComputedStyle(e).getPropertyValue("--float")));
          highest = Math.min(highest, (await icon.boundingBox()).y - float);
        }
        least = Math.min(least, highest - lowest);
        lowest = tile.y + (tile.height * 225) / 240;
      }
    }
    expect(least).toBeGreaterThanOrEqual(min);
    return Math.round(least);
  }

  // The path is on the side the Kelas picture faces (two columns), and the shift is mirrored.
  // The picture in the card stands on the card's own side: at its right edge when the card is on the right.
  async function side(kelas) {
    const left = [2, 4, 6, 8].includes(kelas);
    if (page.viewportSize().width > 720) {
      const about = await main.locator(".bd-kelas-about").boundingBox();
      const column = await main.locator(".bd-kelas-path").boundingBox();
      expect(column.x < about.x).toBe(left);
      const art = await main.locator(".bd-kelas-art").boundingBox();
      const gaps = [art.x - about.x, about.x + about.width - art.x - art.width];
      expect(gaps[left ? 1 : 0]).toBeLessThan(gaps[left ? 0 : 1]);
      expect(gaps[left ? 1 : 0]).toBeLessThanOrEqual(42);
    } else {
      const art = await main.locator(".bd-kelas-art").boundingBox();
      const name = await main.locator(".bd-kelas-name").boundingBox();
      expect(art.x > name.x).toBe(left);
      expect(await main.locator(".bd-kelas-name").evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
    }
    const first = await stops.nth(0).locator(".bd-tile").boundingBox();
    const second = await stops.nth(1).locator(".bd-tile").boundingBox();
    expect(second.x < first.x).toBe(left);
  }

  step("Kelas 0 at the start");
  await page.goto("/belajar/kelas-0");
  await expect(stops).toHaveCount(4);
  const selected = state.current ?? 3;
  await expect(stops.nth(selected)).toHaveAttribute("aria-pressed", "true");
  await expect(action).toContainText(KELAS_0[selected]);
  await expect(cta).toHaveText(state.kelas0);
  await firstScreen();
  await snap("kelas-0");
  await shot("kelas-0", { fullPage: false });

  step("only the selected disc carries an illustration; the others carry a mark; rows keep their height");
  const rows = () => main.locator(".bd-trail li").evaluateAll((all) => all.map((li) => li.getBoundingClientRect().height));
  const heights = await rows();
  for (let i = 0; i < 4; i++) {
    await stops.nth(i).click();
    await expect(main.locator(".bd-tile-icon")).toHaveCount(1);
    await expect(stops.nth(i).locator(".bd-tile-icon")).toHaveCount(1);
    const isCurrent = i === state.current;
    await expect(stops.nth(i).locator(".bd-tile-badge")).toHaveCount(isCurrent ? 0 : 1);
    expect(await rows()).toEqual(heights);
  }
  await stops.nth(selected).click();

  step("the button takes the Kelas accent, on the Kelas page and on Beranda");
  const BUTTON = { "background-color": "rgb(0, 159, 227)", color: "rgb(14, 26, 43)", "font-size": "19px" };
  for (const [css, value] of Object.entries(BUTTON)) await expect(cta).toHaveCSS(css, value);
  if (n < 4) {
    await page.goto("/beranda");
    const home = page.locator(".bd-home-slide.is-active .bd-home-cta");
    for (const [css, value] of Object.entries(BUTTON)) await expect(home).toHaveCSS(css, value);
  }
  if (n < 4) await shot("beranda", { fullPage: false });

  step("every Kelas: path on the side of its picture, the picture on the side of its card");
  const opened = [];
  for (let k = 0; k <= 8; k++) {
    await page.goto(`/belajar/kelas-${k}`);
    await expect(stops.first()).toBeVisible();
    await side(k);
    await firstScreen();
    opened.push({
      name: await main.getByRole("heading", { level: 1 }).innerText(),
      selected: await stops.evaluateAll((all) => all.findIndex((b) => b.getAttribute("aria-pressed") === "true")),
    });
  }

  // Follows "Pindah Kelas" and waits for the view transition; returns what moved during it.
  async function follow(kelas) {
    await page.evaluate(() => {
      window.__moves = null;
      (function watch() {
        const all = document.getAnimations().filter((a) => a.effect?.pseudoElement?.startsWith("::view-transition-"));
        if (!all.length) return requestAnimationFrame(watch);
        window.__moves = all.map((a) => ({
          on: a.effect.pseudoElement,
          properties: [...new Set(a.effect.getKeyframes().flatMap(Object.keys))],
        }));
      })();
    });
    await page.getByRole("navigation", { name: "Pindah Kelas" }).getByRole("link", { name: opened[kelas].name }).click();
    await expect(page).toHaveURL(`/belajar/kelas-${kelas}`);
    await expect(main.getByRole("heading", { level: 1 })).toHaveText(opened[kelas].name, { ignoreCase: true });
    await expect(stops.nth(opened[kelas].selected)).toHaveAttribute("aria-pressed", "true");
    await page.waitForFunction(
      () => window.__moves && !document.getAnimations().some((a) => a.effect?.pseudoElement?.startsWith("::view-transition")),
    );
    await firstScreen();
    return page.evaluate(() => window.__moves);
  }

  step("next and previous arrive at the right Kelas, with the right Langkah selected, in a view transition");
  await page.goto("/belajar/kelas-0");
  for (let k = 1; k <= 8; k++) await follow(k);
  for (let k = 7; k >= 0; k--) await follow(k);

  step("also with the identity scrolled out of view, the next Kelas arrives in a view transition, at its own opening place");
  await page.goto("/belajar/kelas-0");
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  expect((await follow(1)).length).toBeGreaterThan(0);

  step("one element moves by itself: the selected illustration and its shadow");
  await expect
    .poll(() => page.evaluate(() => document.getAnimations().filter((a) => a.animationName?.startsWith("bd-float")).length))
    .toBe(2);

  step("the bar: opened by keyboard, one line per Langkah, boxes filled as done, Escape gives the focus back");
  const dialog = page.getByRole("dialog");
  for (const k of [0, 4]) {
    await page.goto(`/belajar/kelas-${k}`);
    await page.waitForLoadState("networkidle");
    const total = await stops.count();
    const finished = await main.locator(".bd-stop--done").count();
    await expect(bar).toHaveAttribute("aria-expanded", "false");
    await bar.focus();
    await page.keyboard.press("Enter");
    await expect(dialog).toHaveAccessibleName(opened[k].name, { ignoreCase: true });
    await expect(bar).toHaveAttribute("aria-expanded", "true");
    const close = dialog.getByRole("button", { name: "Tutup" });
    await expect(close).toBeFocused();
    const text = dialog.locator(".ds-body");
    await page.keyboard.press("Tab");
    await expect(text).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(close).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(text).toBeFocused();
    await dialog.getByRole("heading").click();
    await page.keyboard.press("Tab");
    await expect(close).toBeFocused();
    await expect(dialog.getByRole("listitem")).toHaveCount(total);
    await expect(dialog.locator(".ds-skill--done")).toHaveCount(finished);
    await expect(dialog.getByRole("listitem").filter({ hasText: "Belum selesai: " })).toHaveCount(total - finished);
    await expect(dialog.getByRole("link")).toHaveCount(0);
    await expect(dialog.locator(".ds-gelar")).toContainText(
      finished === total ? "Kamu sudah meraih Gelar " : "Selesaikan semuanya untuk meraih Gelar ",
    );
    await shot(`dialog-kelas-${k}`, { fullPage: false });
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(bar).toBeFocused();
  }

  step("short windows (phone on its side, 200% zoom): nothing covers the bar");
  const size = page.viewportSize();
  for (const [width, height] of [[844, 390], [720, 450]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/belajar/kelas-4");
    await bar.click({ timeout: 3000 });
    await page.keyboard.press("Escape");
  }
  await page.setViewportSize(size);

  step("real scrolling: the bar goes once the page is scrolled, keeps its place, and returns at the top");
  const scrollable = () => page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
  const clickable = () =>
    bar.evaluate((e) => {
      const box = e.getBoundingClientRect();
      return e.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
    });
  const wheel = async (by) => {
    await page.mouse.move(page.viewportSize().width * 0.7, page.viewportSize().height / 2);
    await page.mouse.wheel(0, by);
  };
  const scrollY = () => page.evaluate(() => window.scrollY);
  const place = () => stops.first().evaluate((e) => e.getBoundingClientRect().top + window.scrollY);

  await page.goto("/belajar/kelas-0");
  await firstScreen();
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(bar).toHaveCSS("opacity", "1");
  const before = await place();
  await shot("bar-top", { fullPage: false });
  await wheel(12);
  await expect.poll(scrollY).toBe(12);
  await page.waitForTimeout(300);
  await expect(bar).toHaveCSS("opacity", "1");
  await wheel(30);
  await expect.poll(scrollY).toBe(42);
  await expect(bar).toHaveCSS("opacity", "0");
  await expect(bar).toHaveCSS("pointer-events", "none");
  expect(await clickable()).toBe(false);
  expect(await place()).toBe(before);
  await shot("bar-gone", { fullPage: false });
  await wheel(-60);
  await expect.poll(scrollY).toBe(0);
  await expect(bar).toHaveCSS("opacity", "1");
  expect(await clickable()).toBe(true);

  step("keyboard focus shows a hidden bar");
  await wheel(60);
  await expect(bar).toHaveCSS("opacity", "0");
  await stops.first().focus();
  await page.keyboard.press("Shift+Tab");
  await expect(bar).toBeFocused();
  await expect(bar).toHaveCSS("opacity", "1");

  step("a page hardly taller than the window: the bar stays when there is nothing to scroll");
  if (viewport === "desktop") {
    await page.setViewportSize({ width: 1920, height: 1080 });
    for (const k of [3, 6]) {
      await page.goto(`/belajar/kelas-${k}`);
      await firstScreen();
      const room = await scrollable();
      await wheel(400);
      await page.waitForTimeout(400);
      await expect(bar).toHaveCSS("opacity", room > 20 ? "0" : "1");
      step(`1920x1080 Kelas ${k}: ${room} px to scroll, bar ${room > 20 ? "gone" : "stays"} at the bottom`);
      await wheel(-400);
      await expect(bar).toHaveCSS("opacity", "1");
    }
    await page.setViewportSize({ width: 1920, height: 1600 });
    await page.goto("/belajar/kelas-3");
    await firstScreen();
    expect(await scrollable()).toBe(0);
    await wheel(400);
    await page.waitForTimeout(400);
    await expect(bar).toHaveCSS("opacity", "1");
    await page.setViewportSize(size);
  }

  step("the sheets of Profil and Pustaka take the focus and give it back");
  const sheets = [["/profil", page.getByRole("button", { name: "Pengaturan" })]];
  sheets.push(["/peringkat", page.getByRole("button", { name: "Cara hitung peringkat" })]);
  for (const [route, trigger] of sheets) {
    await page.goto(route);
    await page.waitForLoadState("networkidle");
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(dialog.getByRole("button", { name: "Tutup" })).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
  }
  if (n === 34) {
    await page.goto("/pustaka");
    await page.waitForLoadState("networkidle");
    const card = page.locator(".bd-lib-card").first();
    await card.focus();
    await page.keyboard.press("Enter");
    await expect(dialog.getByRole("button", { name: "Tutup" })).toBeFocused();
    await shot("pustaka-sheet", { fullPage: false });
    await page.keyboard.press("Escape");
    await expect(card).toBeFocused();
  }

  step("same first screen when the Kelas is reached from Belajar");
  await page.goto("/belajar");
  const jalur = page.getByRole("button", { name: "Kenal Data", exact: true });
  if ((await jalur.getAttribute("aria-expanded")) === "false") await jalur.click();
  await page.getByRole("link", { name: /^Datamu Sudah Statistik/ }).click();
  await expect(page).toHaveURL("/belajar/kelas-0");
  await expect(stops.nth(selected)).toHaveAttribute("aria-pressed", "true");
  await firstScreen();

  if (state.current !== null && state.current < 3) {
    step("a locked disc names the Langkah that comes first and offers no button");
    await stops.nth(3).click();
    await expect(action).toContainText(`Kerjakan dulu Langkah “${KELAS_0[state.current]}”.`);
    await expect(cta).toHaveCount(0);
    await expect(stops.nth(3).locator(".bd-tile-icon")).toHaveCSS("opacity", "1");
    await shot("locked-disc", { fullPage: false });
  }
  if (state.current !== 0) {
    step("every finished disc offers Buka lagi");
    for (let i = 0; i < Math.min(n, 4); i++) {
      await stops.nth(i).click();
      await expect(cta).toHaveText("Buka lagi");
    }
  }
  if (n === 34) {
    step("every Kelas is finished: each disc offers Buka lagi");
    for (let k = 1; k <= 8; k++) {
      await page.goto(`/belajar/kelas-${k}`);
      await expect(stops.first()).toBeVisible();
      for (const stop of await stops.all()) {
        await stop.click();
        await expect(cta).toHaveText("Buka lagi");
      }
    }
    await page.goto("/belajar/kelas-3");
    await shot("finished", { fullPage: false });
    await stops.nth(1).click();
    await page.waitForTimeout(300);
    await shot("finished-middle", { fullPage: false });
    for (const k of [1, 2, 4, 5, 7, 8]) {
      await page.goto(`/belajar/kelas-${k}`);
      await page.waitForLoadState("networkidle");
      await shot(`loaded-kelas-${k}`, { fullPage: false });
      await stops.nth(1).click();
      await page.waitForTimeout(300);
      await side(k);
      await page.evaluate(() => window.scrollTo(0, 0));
      await shot(`finished-kelas-${k}`, { fullPage: false });
    }
  }

  for (const [kelas, reason] of Object.entries(state.locked)) {
    step(`Kelas ${kelas} is locked: ${reason}`);
    await page.goto(`/belajar/kelas-${kelas}`);
    await expect(stops.first()).toHaveAttribute("aria-pressed", "true");
    await expect(action).toContainText(`Terkunci. ${reason} untuk membuka Kelas ini.`);
    await expect(cta).toHaveCount(0);
    await firstScreen();
    await shot(`kelas-${kelas}-locked`, { fullPage: false });
  }

  const others =
    viewport === "mobile"
      ? [{ width: 360, height: size.height }]
      : [size, { width: 1280, height: 720 }, { width: 1920, height: 1080 }];
  for (const other of others) {
    await page.setViewportSize(other);
    for (const kelas of [0, 2, 4, 5, 7, 8]) {
      const at = `${other.width}x${other.height}-kelas-${kelas}`;
      step(`${at}: first screen, no overlap, no horizontal scrolling, clear at the end`);
      await page.goto(`/belajar/kelas-${kelas}`);
      await page.waitForLoadState("networkidle");
      await firstScreen();
      await side(kelas);
      await shot(at, { fullPage: false });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(other.width);
      for (const name of await main.locator(".bd-stop-name").all()) {
        expect(await name.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
      }
      let above = -Infinity; // boxes are relative to the viewport, which may be scrolled
      for (const stop of await stops.all()) {
        const disc = await stop.locator(".bd-tile").boundingBox();
        const name = await stop.locator(".bd-stop-name").boundingBox();
        expect(Math.min(disc.y, name.y)).toBeGreaterThanOrEqual(above);
        above = Math.max(disc.y + disc.height, name.y + name.height);
      }
      for (const link of await page.getByRole("navigation", { name: "Pindah Kelas" }).getByRole("link").all()) {
        const box = await link.boundingBox();
        expect(box.x + box.width).toBeLessThanOrEqual(other.width);
      }
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      const panel = await action.boundingBox();
      const dock = await main.locator(".bd-action-dock").boundingBox();
      const last = await stops.last().boundingBox();
      const pager = await page.getByRole("navigation", { name: "Pindah Kelas" }).boundingBox();
      expect(last.y + last.height).toBeLessThanOrEqual(dock.y + 1);
      expect(panel.y + panel.height).toBeLessThanOrEqual(pager.y);
      await shot(`${at}-end`, { fullPage: false });
      step(`${at}: least free distance ${await spacing()} px`);
    }
  }
  await page.setViewportSize(size);

  step("reduced motion: no hover loop, no drop, and between Kelas nothing travels");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/belajar/kelas-3");
  const moves = await follow(4);
  expect(moves.filter((m) => m.properties.includes("translate") || m.on.includes("(kelas-about)"))).toEqual([]);
  await expect(main.locator(".bd-tile-float")).toHaveCSS("animation-name", "none");
  // The parts of the icon move too, but not under reduced motion; a locked Langkah never moves.
  await page.goto("/belajar/kelas-0");
  const shownIcon = () => main.locator(".bd-tile-icon img").evaluate((img) => img.currentSrc);
  expect(await shownIcon()).not.toContain("#gerak");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  await expect.poll(shownIcon).toContain("#gerak");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await page.evaluate(() => window.scrollTo(0, 100));
  await expect(bar).toHaveCSS("transform", "none");
  await expect(main.locator(".bd-tile-icon")).toHaveCSS("transition-property", "none");

  if (n === 0) {
    step("keyboard only: open a Jalur, go to a Kelas, select a disc, start it");
    await page.goto("/belajar");
    const tabTo = async (target) => {
      for (let i = 0; i < 40; i++) {
        if (await target.evaluate((e) => e === document.activeElement)) return;
        await page.keyboard.press("Tab");
      }
      throw new Error("Not reachable by Tab");
    };
    await tabTo(page.getByRole("button", { name: "Kerjaku sebagai Agen", exact: true }));
    await page.keyboard.press("Enter");
    await tabTo(page.getByRole("link", { name: /^Peranmu di Satu Data/ }));
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL("/belajar/kelas-4");
    await page.goto("/belajar/kelas-0");
    await tabTo(stops.nth(0));
    await page.keyboard.press("Space");
    await expect(stops.nth(0)).toHaveAttribute("aria-pressed", "true");
    await tabTo(cta);
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL("/belajar/kelas-0/langkah-1");
  }
}
