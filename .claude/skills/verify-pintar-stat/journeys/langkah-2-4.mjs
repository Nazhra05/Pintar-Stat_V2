// 2.4 Pertumbuhan: the careless way on every screen, then the thoughtful one, up to the saved summary.
// Run from any `up` state in which 2.4 is open: saving leaves exactly one row, also when it was done before.
// Every case is read from the screen, never from a list in here.

// The primary button when something has to be tried again
const AMBER = "rgb(245, 158, 11)";
const digits = (text) => Number(text.replace(/\D/g, ""));
const comma = (number) => String(Math.round(number * 10) / 10).replace(".", ",");

export default async function pertumbuhan({ page, expect, step, shot, db, fillCard }) {
  page.setDefaultTimeout(6000);
  const dock = (name) => page.locator(".ila-dock").getByRole("button", { name, exact: true });
  const says = (text) => expect(page.locator(".ila-result").last()).toContainText(text);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const field = (name) => page.getByRole("textbox", { name, exact: true });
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
      const places = [...document.querySelectorAll(".ila-result, main section, main svg")]
        .map((one) => one.getBoundingClientRect()).map(({ x, y }) => `${Math.round(x)} ${Math.round(y)}`).join();
      const still = places === window.lastPlaces && document.getAnimations().every((one) => one.playState !== "running");
      window.lastPlaces = places;
      return still;
    }, null, { polling: 120 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await shot(name, { fullPage: true });
  };
  // Closed until it is opened in the top bar; after that it is there again on every screen
  const openCalculator = async () => {
    const icon = page.getByRole("button", { name: "Buka kalkulator" });
    if (await icon.count()) await icon.click();
  };
  // Counts on the calculator and taps the field, without pressing "="
  const count = async (keys, name, result) => {
    await openCalculator();
    for (const key of keys) await page.locator(".ila-calculator-key", { hasText: key }).click();
    await field(name).click();
    await expect(field(name)).toHaveValue(String(result));
    await expect(page.locator(".ila-calculator-display strong")).toHaveText("0");
  };

  /** [last year, this year] from the table on the stage. */
  const change = async () => {
    const rows = await page.locator(".l24-table tbody tr").all();
    return Promise.all(rows.map(async (row) => digits(await row.locator("td").first().textContent())));
  };
  const share = ([before, now]) => (Math.abs(now - before) / before) * 100;
  /** What it was, and how many percent it went down and up again. */
  const story = async () => {
    const usual = digits(await page.locator(".l24-story strong").first().textContent());
    const percent = digits(await page.locator(".l24-story p").nth(1).textContent());
    return { usual, percent };
  };
  /** Every month in the calendar: { label, visitors }; the last one is now. */
  const months = async () => {
    const labels = await page.locator(".l24-month").evaluateAll((all) => all.map((one) => one.getAttribute("aria-label")));
    return labels.map((label) => ({ label, visitors: digits(/, (\d+) orang/.exec(label)[1]) }));
  };
  const compare = async (month) => {
    await button(month).click();
    await expect(button(month)).toHaveAttribute("aria-pressed", "true");
    await expect(field("Berubah berapa persen")).toHaveCount(0); // the month comes first
    await dock("Bandingkan").click();
  };
  const report = async (direction, percent) => {
    await dock("Hitung perubahannya").click();
    await button(direction).click();
    await field("Berubah berapa persen").fill(percent);
    await dock("Kirim laporan").click();
  };
  /** Fills in the own post and reads the others; `divide` says by which number the percentage is worked out. */
  const reportPosts = async (divide) => {
    const [before, now] = await change();
    await button(now > before ? "Naik" : "Turun").click();
    // Before minus now goes below zero for a rise; the field takes the difference
    await count(`${before}−${now}`, "Selisih orang", Math.abs(now - before));
    await field("Selisih dalam persen").fill(comma((Math.abs(now - before) / (divide === "now" ? now : before)) * 100));
    await view(`posts-own-${divide}`);
    await dock("Bagikan kursi dan piagam").click();
    return page.locator(".l24-post").evaluateAll((all) => all.map((one) => {
      const [, was, is] = /(\d+) jadi (\d+) orang/.exec(one.textContent);
      return { name: one.querySelector("h2").textContent, before: Number(was), now: Number(is) };
    }));
  };
  const most = (posts, value) => posts.reduce((best, post) => (value(post) > value(best) ? post : best)).name;
  const byAmount = ({ before, now }) => now - before;
  const byShare = ({ before, now }) => (now - before) / before;
  const hold = (what) => page.getByRole("button", { name: what }).click();
  const CHAIRS = /^Pegang \d+ kursi tambahan$/;
  const CERTIFICATE = "Pegang piagam tumbuh paling cepat";

  const rows = () =>
    db("select count(*)::int as n from step_completions sc join course_steps cs on cs.id = sc.step_id where cs.name = 'Pertumbuhan'");
  const before = await rows();

  step("books: divided by this year, then the difference as a percentage, then divided by last year");
  await page.goto("/belajar/kelas-2/langkah-4");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("dialog", { name: /Tambah buku/ })).toBeVisible();
  await page.waitForTimeout(1500); await shot("instruction", { fullPage: false });
  await start(/Tambah buku/);
  await view("books");
  await expect(dock("Tambah bukunya")).toBeDisabled();
  const first = await change();
  await count(`${first[1]}−${first[0]}÷${first[1]}×100`, "Pengunjung naik berapa persen", comma(((first[1] - first[0]) / first[1]) * 100));
  await dock("Tambah bukunya").click();
  await says("orang pulang tanpa buku.");
  await page.mouse.move(5, 5); // the pointer rests on the button after the click
  await expect(dock("Coba dengan angka baru")).toHaveCSS("background-color", AMBER);
  await view("books-short");
  await dock("Coba dengan angka baru").click();
  await expect(page.getByRole("dialog")).toBeHidden(); // same task: not told twice
  let now = await change();
  expect(now).not.toEqual(first);
  await field("Pengunjung naik berapa persen").fill(String(100 + share(now)));
  await dock("Tambah bukunya").click();
  await says("buku menumpuk."); await view("books-over");
  await dock("Coba dengan angka baru").click();
  now = await change();
  await openCalculator();
  await page.getByRole("button", { name: "Cara menghitung" }).click(); await view("books-paper");
  await count(`${now[1]}−${now[0]}÷${now[0]}×100`, "Pengunjung naik berapa persen", share(now));
  await dock("Tambah bukunya").click();
  await says("Semua orang dapat buku."); await says("Pertumbuhan");
  await expect(dock("Lanjut")).not.toHaveCSS("background-color", AMBER);
  await view("books-right"); await dock("Lanjut").click();

  step("chairs: back to where it was, then too few, then from the low month");
  await start(/Pinjam kursi/); await view("chairs");
  const usual = await story();
  await field("Jumlah kursi yang dipinjam").fill(String(usual.usual));
  await view("chairs-set-out");
  await dock("Siapkan kursinya").click();
  await says("kursi kosong."); await says("balai nagari"); await view("chairs-empty");
  await dock("Coba dengan angka baru").click();
  let { usual: normal, percent } = await story();
  expect({ usual: normal, percent }).not.toEqual(usual);
  await field("Jumlah kursi yang dipinjam").fill(String((normal * (100 - percent)) / 100));
  await dock("Siapkan kursinya").click();
  await says("orang berdiri."); await view("chairs-short");
  await dock("Coba dengan angka baru").click();
  ({ usual: normal, percent } = await story());
  const low = (normal * (100 - percent)) / 100;
  await count(`${low}×${percent}÷100+${low}`, "Jumlah kursi yang dipinjam", (low * (100 + percent)) / 100);
  await dock("Siapkan kursinya").click();
  await says("Semua orang duduk"); await view("chairs-right"); await dock("Lanjut").click();

  step("months: the month before, an ordinary month, the contest, then the same month last year with a wrong sum and a right one");
  await start(/Laporkan perubahan pengunjung/); await view("months");
  let calendar = await months();
  expect(calendar).toHaveLength(13);
  await compare(calendar[11].label);
  await says("Mobil kedua disewa, lalu diam di garasi."); await says("libur sekolah");
  await expect(page.locator(".l24-month.l24-here")).toHaveCount(1);
  await view("months-garage");
  await dock("Coba dengan angka baru").click();
  expect(await months()).not.toEqual(calendar);
  calendar = await months();
  const ordinary = calendar.findIndex(({ label }, i) => i > 0 && label.endsWith("orang"));
  await compare(calendar[ordinary].label);
  await says("Di kantor tidak ada yang bertanya."); await view("months-nobody-asks");
  await dock("Coba dengan angka baru").click();
  calendar = await months();
  await compare(calendar.find(({ label }) => label.endsWith("lomba membaca")).label);
  await says("Semua buku diganti, padahal tidak perlu."); await view("months-swapped");
  await dock("Coba dengan angka baru").click();
  calendar = await months();
  await compare(calendar[0].label);
  await says("musim yang sama"); await says("waktu pembanding"); await view("months-fair");
  await report("Turun", comma(((calendar[0].visitors - calendar[12].visitors) / calendar[12].visitors) * 100));
  await says("Laporanmu dikembalikan."); await view("months-returned");
  await dock("Coba dengan angka baru").click();
  calendar = await months();
  await compare(calendar[0].label);
  await report("Turun", comma(share([calendar[0].visitors, calendar[12].visitors])));
  await says("Kantor tahu apa yang berubah.");
  await view("months-right"); await dock("Lanjut").click();

  step("posts: divided by this year, chairs and certificate both to the fastest");
  await start(/^Laporkan tiga pos baca\.$/); await view("posts");
  let posts = await reportPosts("now");
  await view("posts-sharing");
  await expect(dock("Kirim semuanya")).toBeDisabled();
  await hold(CHAIRS); await view("posts-chairs-in-hand");
  await button(`Berikan ke ${most(posts, byShare)}`).click();
  await hold(CERTIFICATE); await button(`Berikan ke ${most(posts, byShare)}`).click();
  await view("posts-shared");
  await button(`Ambil kembali ${posts.map(byAmount).reduce((a, b) => Math.max(a, b))} kursi tambahan dari ${most(posts, byShare)}`).click();
  await expect(dock("Kirim semuanya")).toBeDisabled(); // everything can be taken back
  await hold(CHAIRS); await button(`Berikan ke ${most(posts, byShare)}`).click();
  await expect(page.locator(".ila-result")).toHaveCount(0); // nothing is judged before it is sent
  await dock("Kirim semuanya").click();
  await says("Dua hal belum pas."); // the certificate did go to the fastest
  await expect(page.locator(".l24-outcome--wrong")).toHaveCount(2);
  await expect(page.locator(".l24-outcomes")).toContainText("orang berdiri di");
  await expect(page.locator(".l24-outcomes")).toContainText("angka tahun ini");
  await view("posts-wrong");

  step("three new posts: divided by last year, chairs by number and certificate by share");
  await dock("Terima tiga pos baru").click();
  await start(/^Laporkan tiga pos baca yang baru/);
  const old = posts;
  posts = await reportPosts("before");
  expect(posts).not.toEqual(old);
  // Dragged this time, not tapped
  await page.getByRole("button", { name: CHAIRS }).scrollIntoViewIfNeeded();
  const from = await page.getByRole("button", { name: CHAIRS }).boundingBox();
  const to = await page.getByRole("group", { name: `Pos ${most(posts, byAmount)}`, exact: true }).boundingBox();
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  // On its picture: at 360 px the open calculator covers the middle of the post
  await page.mouse.move(to.x + to.width / 2, to.y + 30, { steps: 12 });
  await page.mouse.up();
  await expect(page.getByRole("button", { name: new RegExp(`^Ambil kembali \\d+ kursi tambahan dari ${most(posts, byAmount)}$`) })).toBeVisible();
  await hold(CERTIFICATE); await button(`Berikan ke ${most(posts, byShare)}`).click();
  await view("posts-shared-again");
  await dock("Kirim semuanya").click();
  await says("Laporan dan pembagiannya pas."); await expect(page.locator(".l24-outcome--right")).toHaveCount(3);
  await view("posts-right");

  step("the summary saves the Langkah once");
  const saved = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/belajar/kelas-2/langkah-4"));
  await dock("Lihat ringkasan").click();
  expect((await saved).ok()).toBe(true);
  await expect(page.getByRole("heading", { name: "Pertumbuhan", exact: true })).toBeVisible();
  await fillCard();
  await expect(page.locator(".ila-summary")).toContainText("poin persen");
  await expect(page.getByText("Hasil belajar belum tersimpan.")).toHaveCount(0);
  await view("summary");
  const after = await rows();
  expect(before[0].n).toBeLessThanOrEqual(1); // 0 the first time
  expect(after[0].n).toBe(1);

  step("Ulangi starts again, with other figures and an empty field");
  await button("Ulangi").click();
  await start(/Tambah buku/);
  await expect(field("Pengunjung naik berapa persen")).toHaveValue("");
  expect(await change()).not.toEqual(first);
}
