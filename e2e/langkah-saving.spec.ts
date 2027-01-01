import "dotenv/config";
import { expect, test, type Page, type Route } from "@playwright/test";
import { Pool } from "pg";
import { HANDOUT_NAMES, counterCaseOf } from "@/domain/learning/kelas-7-2";
import { signInAs } from "./session";

// What happens at the end of a Langkah: 7.2 saves only the progress, 4.2 first waits for Dataku.
const EMAIL = "e2e-simpan@pintar-stat.local";
const NOT_SAVED = "Hasil belajar belum tersimpan.";
const DATAKU = "Jumlah Menara Komunikasi Menurut Kecamatan";
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const removeAgent = () => pool.query("delete from users where email = $1", [EMAIL]);
const storedDataku = async () => (await pool.query("select dataku from users where email = $1", [EMAIL])).rows[0].dataku;
/** The Langkah of this Kelas that are stored as done, in order. */
const doneIn = async (kelas: number) =>
  (
    await pool.query(
      "select s.position from step_completions sc join users u on u.id = sc.user_id join course_steps s on s.id = sc.step_id join courses c on c.id = s.course_id where u.email = $1 and c.position = $2 order by s.position",
      [EMAIL, kelas],
    )
  ).rows.map(({ position }) => position);
const newGelar = async (page: Page) => (await page.context().cookies()).find(({ name }) => name === "gelar-baru")?.value;

test.afterEach(removeAgent);
test.afterAll(() => pool.end());

/** An agent who has finished everything but this Langkah, or the ones in `left`, on its last screen. */
async function openLastScreen(page: Page, kelas: number, langkah: number, screen: number, left = [langkah]) {
  await removeAgent();
  await pool.query(
    "insert into users (opd_id, full_name, email, status) select id, 'Sari', $1, 'approved' from opds where slug = 'diskominfo-solsel'",
    [EMAIL],
  );
  await pool.query(
    "insert into step_completions (user_id, step_id, completed_at) select u.id, s.id, now() from users u, course_steps s join courses c on c.id = s.course_id where u.email = $1 and not (c.position = $2 and s.position = any($3))",
    [EMAIL, kelas, left],
  );
  await signInAs(page.context(), EMAIL, "Sari");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(`/belajar/kelas-${kelas}/langkah-${langkah}`);
  await toScreen(page, kelas, langkah, screen);
}

/** Goes to a screen as another tab would, so the open Langkah keeps its state. */
async function toScreen(page: Page, kelas: number, langkah: number, screen: number) {
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.evaluate(
    ([key, value]) => {
      localStorage.setItem(key, value);
      dispatchEvent(new StorageEvent("storage", { key }));
    },
    [`ila-progress:kelas-${kelas}-${langkah}`, String(screen)],
  );
}

/** Records every save the page sends, and lets the ones in `broken` fail. */
async function watchSaves(page: Page) {
  const sent: string[] = [];
  const broken = new Set<string>();
  let gate = Promise.resolve();
  await page.route("**/belajar/**", async (route: Route) => {
    const request = route.request();
    if (request.method() !== "POST") return route.fallback();
    const [first, second] = request.postDataJSON();
    const save = typeof first === "number" ? `${first}.${second}` : "Dataku";
    sent.push(save);
    await gate;
    return broken.has(save) ? route.fulfill({ status: 200, contentType: "text/plain", body: "" }) : route.fallback();
  });
  return {
    sent,
    broken,
    /** Keeps the answers back until the returned function is called. */
    hold: () => {
      let release = () => {};
      gate = new Promise((resolve) => (release = resolve));
      return release;
    },
  };
}

/** Lets the held answer through, and leaves time for what must not come after it. */
async function settle(page: Page, release: () => void) {
  const answer = page.waitForResponse((response) => response.request().method() === "POST");
  release();
  await answer;
  await page.waitForTimeout(500);
}

const dock = (page: Page, name: string) => page.locator(".ila-dock").getByRole("button", { name, exact: true });
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

async function finish72(page: Page, round: number) {
  await button(page, "Mulai").click();
  for (const { name, need } of counterCaseOf(round)) {
    await page.locator(".l72-visitors li").filter({ hasText: name }).getByRole("button", { name: HANDOUT_NAMES[need], exact: true }).click();
  }
  await dock(page, "Kirim keempatnya").click();
  await dock(page, "Lihat ringkasan").click();
  await expect(page.getByRole("heading", { name: "Kerahasiaan", exact: true })).toBeVisible();
}

test("a Langkah is saved once by itself, a failure can be repeated, and a replay saves again", async ({ page }) => {
  const saves = await watchSaves(page);
  await openLastScreen(page, 7, 2, 2);
  saves.broken.add("7.2");
  await finish72(page, 0);
  await expect(page.getByText(NOT_SAVED)).toBeVisible();
  expect(saves.sent).toEqual(["7.2"]);
  expect(await doneIn(7)).toEqual([1, 3, 4, 5]);
  expect(await newGelar(page)).toBeUndefined();

  // The message and its button go while the second try is on its way
  saves.broken.clear();
  const release = saves.hold();
  await button(page, "Coba simpan lagi").click();
  await expect(page.getByText(NOT_SAVED)).toHaveCount(0);
  await expect.poll(() => saves.sent).toEqual(["7.2", "7.2"]);
  expect(await doneIn(7)).toEqual([1, 3, 4, 5]);
  await settle(page, release);
  await expect.poll(() => doneIn(7)).toEqual([1, 2, 3, 4, 5]);
  await expect.poll(() => newGelar(page)).toBe("7");

  // Saving refreshes the page behind the summary, which must not save once more
  await expect(page.getByText(NOT_SAVED)).toHaveCount(0);
  expect(saves.sent).toEqual(["7.2", "7.2"]);

  saves.broken.add("7.2");
  await button(page, "Ulangi").click();
  await toScreen(page, 7, 2, 2);
  expect(saves.sent).toHaveLength(2);
  await finish72(page, 1);
  await expect(page.getByText(NOT_SAVED)).toBeVisible();
  expect(saves.sent).toHaveLength(3);

  // A replay forgets the failure of the time before
  const releaseReplay = saves.hold();
  await button(page, "Ulangi").click();
  await toScreen(page, 7, 2, 2);
  await finish72(page, 2);
  await expect.poll(() => saves.sent).toHaveLength(4);
  await expect(page.getByText(NOT_SAVED)).toHaveCount(0);
  saves.broken.clear();
  await settle(page, releaseReplay);
  await expect(page.getByText(NOT_SAVED)).toHaveCount(0);
  expect(await doneIn(7)).toEqual([1, 2, 3, 4, 5]);
});

test("a failure that arrives after Ulangi says nothing about the replay", async ({ page }) => {
  const saves = await watchSaves(page);
  await openLastScreen(page, 7, 2, 2);
  saves.broken.add("7.2");
  const release = saves.hold();
  await finish72(page, 0);
  await expect.poll(() => saves.sent).toEqual(["7.2"]);
  await button(page, "Ulangi").click();
  await toScreen(page, 7, 2, 2);
  await settle(page, release);

  saves.broken.clear();
  const releaseReplay = saves.hold();
  await finish72(page, 1);
  await expect.poll(() => saves.sent).toEqual(["7.2", "7.2"]);
  await expect(page.getByText(NOT_SAVED)).toHaveCount(0);
  await settle(page, releaseReplay);
  await expect(page.getByText(NOT_SAVED)).toHaveCount(0);
  expect(await doneIn(7)).toEqual([1, 2, 3, 4, 5]);
});

test("a Langkah with Dataku is done only after Dataku has arrived", async ({ page }) => {
  const saves = await watchSaves(page);
  const progress = () => saves.sent.filter((save) => save === "4.2");
  await openLastScreen(page, 4, 2, 3);
  saves.broken.add("Dataku");
  await button(page, "Mulai").click();
  await page.getByRole("radiogroup", { name: "Pilih Dataku" }).getByRole("radio").filter({ hasText: DATAKU }).click();
  await dock(page, "Isi jadwalnya").click();
  await button(page, "Direkap dari laporan yang masuk tiap akhir bulan").click();
  await button(page, "Bulanan").click();
  await dock(page, "Kirim daftarnya").click();
  await dock(page, "Lihat ringkasan").click();
  await expect(page.getByText(NOT_SAVED)).toBeVisible();
  expect(progress()).toEqual([]);

  // Still no connection: the second try does not get past Dataku either
  const tries = saves.sent.length;
  await button(page, "Coba simpan lagi").click();
  await expect.poll(() => saves.sent.length).toBe(tries + 1);
  await expect(page.getByText(NOT_SAVED)).toBeVisible();
  expect(progress()).toEqual([]);
  expect(await storedDataku()).toBeNull();
  expect(await doneIn(4)).toEqual([1]);
  expect(await newGelar(page)).toBeUndefined();

  // Dataku arrives, the progress does not
  saves.broken.clear();
  saves.broken.add("4.2");
  saves.sent.length = 0;
  await button(page, "Coba simpan lagi").click();
  await expect.poll(() => saves.sent).toEqual(["Dataku", "4.2"]);
  await expect(page.getByText(NOT_SAVED)).toBeVisible();
  expect(await storedDataku()).toMatchObject({ name: DATAKU, schedule: "Bulanan", daftarDataFilled: true });
  expect(await doneIn(4)).toEqual([1]);

  // What has arrived is not sent again
  saves.broken.clear();
  await button(page, "Coba simpan lagi").click();
  await expect.poll(() => doneIn(4)).toEqual([1, 2]);
  await expect(page.getByText(NOT_SAVED)).toHaveCount(0);
  await expect.poll(() => newGelar(page)).toBe("4");
  expect(saves.sent).toEqual(["Dataku", "4.2", "4.2"]);
});

test("a connection that drops on the way to the next Langkah leaves a message and a way to try again", async ({ page, context }) => {
  await openLastScreen(page, 7, 2, 2, [2, 3]);
  await finish72(page, 0);
  await expect.poll(() => doneIn(7)).toEqual([1, 2, 4, 5]);

  // The page data of 7.3 still arrives, its code does not
  await context.route("**/*", (route) => (route.request().headers().rsc ? route.fallback() : route.abort()));
  for (const word of ["kolom", "baris"]) await button(page, word).click();
  await page.getByRole("link", { name: /^Lanjut: / }).click();
  await expect(page.getByRole("heading", { name: "Halaman ini belum bisa dibuka" })).toBeVisible();

  // Still no connection: the message stays, and with it the way back in
  await button(page, "Coba lagi").click();
  await expect(page.getByText("Koneksimu belum kembali.")).toBeVisible();

  await context.unroute("**/*");
  await button(page, "Coba lagi").click();
  await expect(page).toHaveURL(/kelas-7\/langkah-3$/);
  await expect(button(page, "Mulai")).toBeVisible();
  expect(await doneIn(7)).toEqual([1, 2, 4, 5]);
});
