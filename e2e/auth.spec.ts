import "dotenv/config";
import { expect, test, type BrowserContext } from "@playwright/test";
import { encode } from "next-auth/jwt";
import { Pool } from "pg";
import { ADMIN_EMAIL } from "../playwright.config";

// Google's own pages cannot be automated, so a session cookie is signed with AUTH_SECRET, exactly as
// Auth.js does after Google confirms the account. Everything after that is the real app.
const SESSION_COOKIE = "authjs.session-token";
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function signInAs(context: BrowserContext, email: string, name: string) {
  const value = await encode({
    token: { email, name },
    secret: process.env.AUTH_SECRET!,
    salt: SESSION_COOKIE,
  });
  await context.addCookies([
    { name: SESSION_COOKIE, value, domain: "127.0.0.1", path: "/", httpOnly: true, sameSite: "Lax" },
  ]);
}

const removeTestAgents = () =>
  pool.query("delete from users where email like 'e2e-%@pintar-stat.local' or email = $1", [ADMIN_EMAIL]);
const accountOf = async (email: string) =>
  (
    await pool.query(
      "select u.full_name, u.status, o.name as opd from users u join opds o on o.id = u.opd_id where u.email = $1",
      [email],
    )
  ).rows[0];

test.beforeEach(removeTestAgents);
test.afterAll(async () => {
  await removeTestAgents();
  await pool.end();
});

test("every agent page sends a visitor to sign-in and remembers the page", async ({ page }) => {
  for (const path of [
    "/beranda",
    "/belajar",
    "/belajar/kelas-0",
    "/belajar/kelas-0/langkah-1",
    "/pustaka",
    "/peringkat",
    "/profil",
    "/admin",
  ]) {
    await page.goto(path);
    await expect(page).toHaveURL(`/masuk?${new URLSearchParams({ kembali: path })}`);
  }
  await expect(page.getByRole("button", { name: "Masuk dengan Google" })).toBeVisible();
});

test("the sign-in button hands over to Google with the registered callback", async ({ page }) => {
  let googleUrl: URL | undefined;
  await page.route("https://accounts.google.com/**", (route) => {
    googleUrl = new URL(route.request().url());
    return route.fulfill({ contentType: "text/html", body: "Google" });
  });
  await page.goto("/masuk?kembali=/pustaka");
  await page.getByRole("button", { name: "Masuk dengan Google" }).click();
  await expect.poll(() => googleUrl?.pathname).toBe("/o/oauth2/v2/auth");
  expect(googleUrl!.searchParams.get("redirect_uri")).toBe("http://127.0.0.1:3100/api/auth/callback/google");
  expect(googleUrl!.searchParams.get("scope")).toBe("openid email profile");
});

test("a signed-in agent skips the sign-in page, and an outside return address is ignored", async ({
  page,
  context,
}) => {
  await signInAs(context, "rahmi@pintar-stat.local", "Rahmi");
  await page.goto("/masuk?kembali=/pustaka");
  await expect(page).toHaveURL("/pustaka");
  await page.goto("/masuk?kembali=/.//example.com");
  await expect(page).toHaveURL("/beranda");
  await page.goto("/daftar");
  await expect(page).toHaveURL("/beranda");
  await page.goto("/admin");
  await expect(page).toHaveURL("/beranda");
});

test("register, learn while waiting, get rejected, correct the data, get approved, sign out", async ({
  page,
  context,
  browser,
}) => {
  const email = "e2e-siti@pintar-stat.local";
  await signInAs(context, email, "Siti");

  await page.goto("/beranda");
  await expect(page).toHaveURL("/daftar");

  // Both fields are checked, and the first wrong one gets the focus.
  await page.getByLabel("Nama lengkap").fill("");
  await page.getByRole("button", { name: "Kirim pendaftaran" }).click();
  await expect(page.getByText("Isi nama lengkapmu.")).toBeVisible();
  await expect(page.getByText("Pilih OPD tempatmu bertugas.")).toBeVisible();
  await expect(page.getByLabel("Nama lengkap")).toBeFocused();
  expect(await accountOf(email)).toBeUndefined();

  // The record beside the form follows what is typed.
  await page.getByLabel("Nama lengkap").fill("Siti Aminah");
  await page.getByLabel("OPD tempat bertugas").selectOption({ label: "Dinas Kesehatan" });
  await expect(page.getByRole("row", { name: "Nama Siti Aminah" })).toBeVisible();
  await expect(page.getByRole("row", { name: "Instansi Dinas Kesehatan" })).toBeVisible();

  await page.getByRole("button", { name: "Kirim pendaftaran" }).click();
  await expect(page).toHaveURL("/daftar/terkirim");
  expect(await accountOf(email)).toMatchObject({ full_name: "Siti Aminah", status: "pending" });

  // Pending: the first Langkah opens, the ranking does not.
  await page.getByRole("link", { name: "Mulai Langkah pertama" }).click();
  await expect(page).toHaveURL("/belajar/kelas-0/langkah-1");
  await page.goto("/peringkat");
  await expect(page.getByText("Akunmu sedang diperiksa admin.")).toBeVisible();
  await expect(page.getByLabel("Tiga besar OPD bulan ini")).toHaveCount(0);

  const adminContext = await browser.newContext();
  await signInAs(adminContext, ADMIN_EMAIL, "Admin");
  const admin = await adminContext.newPage();
  await admin.goto("/beranda");
  await expect(admin).toHaveURL("/admin");
  await admin.getByRole("button", { name: "Tolak Siti Aminah" }).click();
  await expect(admin.getByRole("status")).toContainText("Siti Aminah ditolak");

  // The rejection applies to the session that is already open.
  await page.goto("/beranda");
  await expect(page).toHaveURL("/daftar");
  await expect(page.getByRole("heading", { name: "Perbaiki datamu" })).toBeVisible();
  await page.getByLabel("OPD tempat bertugas").selectOption({ label: "Dinas Sosial" });
  await page.getByRole("button", { name: "Kirim pendaftaran" }).click();
  await expect(page).toHaveURL("/daftar/terkirim");

  await admin.reload();
  await admin.getByRole("button", { name: "Setujui Siti Aminah" }).click();
  await expect(admin.getByRole("status")).toContainText("Siti Aminah disetujui");
  expect(await accountOf(email)).toMatchObject({
    status: "approved",
    opd: "Dinas Sosial Kabupaten Solok Selatan",
  });
  await adminContext.close();

  await page.goto("/peringkat");
  await expect(page.getByLabel("Tiga besar OPD bulan ini")).toBeVisible();

  // Signing out ends the session and removes the pages kept for offline use.
  await page.goto("/profil");
  await page.evaluate(async () => (await caches.open("pintar-stat-e2e")).put("/profil", new Response("x")));
  await page.getByRole("button", { name: "Keluar" }).click();
  await expect(page).toHaveURL("/masuk");
  expect(await page.evaluate(async () => Boolean(await caches.match("/profil")))).toBe(false);
  await page.goto("/profil");
  await expect(page).toHaveURL("/masuk?kembali=%2Fprofil");
});

test("somebody of BPS waits for the admin, the public does not, and neither is in the ranking", async ({ page, context }) => {
  const register = async (email: string, name: string, origin: string) => {
    await signInAs(context, email, name);
    await page.goto("/daftar");
    await page.getByRole("radio", { name: origin }).check();
    await expect(page.getByLabel("OPD tempat bertugas")).toHaveCount(0);
    await page.getByRole("button", { name: "Kirim pendaftaran" }).click();
  };

  await register("e2e-bps@pintar-stat.local", "Dian", "BPS");
  await expect(page).toHaveURL("/daftar/terkirim");
  expect(await accountOf("e2e-bps@pintar-stat.local")).toMatchObject({ status: "pending", opd: "Badan Pusat Statistik" });

  await register("e2e-umum@pintar-stat.local", "Tari", "Umum");
  await expect(page).toHaveURL("/beranda");
  await expect(page.getByText("Akunmu sedang diperiksa admin.")).toHaveCount(0);
  expect(await accountOf("e2e-umum@pintar-stat.local")).toMatchObject({ status: "approved", opd: "Peserta umum" });
  await page.goto("/peringkat");
  await expect(page.getByLabel("Tiga besar OPD bulan ini")).toBeVisible();
  await expect(page.getByText("Peserta umum")).toHaveCount(0);
  await expect(page.getByText("Badan Pusat Statistik")).toHaveCount(0);
  await page.goto("/profil");
  await expect(page.getByText("Peserta umum")).toBeVisible();
  await expect(page.getByText("Peringkat OPD bulan ini")).toHaveCount(0);

  // 0.4 asks what the own office does: somebody without an OPD imagines one. The Gelar names no agent.
  await pool.query(
    "insert into step_completions (user_id, step_id, completed_at) select u.id, s.id, now() from users u, course_steps s join courses c on c.id = s.course_id where u.email = $1 and c.position = 0",
    ["e2e-umum@pintar-stat.local"],
  );
  await page.goto("/belajar/kelas-0/langkah-4");
  await page.evaluate(() => localStorage.setItem("ila-progress:kelas-0-4", "2"));
  await page.reload();
  await expect(page.getByRole("dialog")).toContainText("Bayangkan kamu agen di Dinas Kesehatan.");
  await page.getByRole("button", { name: "Mulai" }).click();
  await expect(page.getByText("Bayangkan kamu bekerja di Dinas Kesehatan.")).toBeVisible();
  await page.goto("/belajar/kelas-0/gelar");
  await expect(page.getByText("Peserta umum")).toBeVisible();
  await expect(page.getByText("Agen Statistik Sektoral")).toHaveCount(0);

  // The choice of an OPD comes back when somebody changes their mind.
  await signInAs(context, "e2e-ganti@pintar-stat.local", "Ganti");
  await page.goto("/daftar");
  await page.getByRole("radio", { name: "BPS" }).check();
  await page.getByRole("radio", { name: "OPD" }).check();
  await page.getByRole("button", { name: "Kirim pendaftaran" }).click();
  await expect(page.getByText("Pilih OPD tempatmu bertugas.")).toBeVisible();
});

test("somebody who chose the public by mistake registers for an OPD, and waits for the admin", async ({ page, context }) => {
  const email = "e2e-keliru@pintar-stat.local";
  await pool.query(
    "insert into users (opd_id, full_name, email, status) select id, 'Yuni', $1, 'approved' from opds where kind = 'umum'",
    [email],
  );
  await signInAs(context, email, "Yuni");
  await page.goto("/profil");
  await page.getByRole("link", { name: /Ubah pendaftaran/ }).click();
  await expect(page.getByRole("heading", { name: "Ubah pendaftaranmu" })).toBeVisible();
  await expect(page.getByRole("radio", { name: "Umum" })).toHaveCount(0);
  await page.getByRole("link", { name: "Batal, kembali ke Profil" }).click();
  await expect(page).toHaveURL("/profil");

  // Who signs in again through "Daftar" wants to learn, not to change anything
  await page.goto("/daftar");
  await expect(page).toHaveURL("/beranda");
  await page.goto("/daftar/ubah");
  await page.getByLabel("OPD tempat bertugas").selectOption({ label: "Dinas Kesehatan" });
  await page.getByRole("button", { name: "Kirim pendaftaran" }).click();
  await expect(page).toHaveURL("/daftar/terkirim");
  expect(await accountOf(email)).toMatchObject({ status: "pending", opd: "Dinas Kesehatan Kabupaten Solok Selatan" });
  await page.goto("/peringkat");
  await expect(page.getByText("Akunmu sedang diperiksa admin.")).toBeVisible();
  await page.goto("/daftar/ubah");
  await expect(page).toHaveURL("/beranda");
});

test("an agent asks to move to another OPD, and the admin sees where from", async ({ page, context }) => {
  const email = "e2e-pindah@pintar-stat.local";
  await pool.query(
    "insert into users (opd_id, full_name, email, status) select id, 'Rudi', $1, 'approved' from opds where slug = 'dinsos-solsel'",
    [email],
  );
  await signInAs(context, email, "Rudi");
  await page.goto("/profil");
  await page.getByRole("link", { name: /Pindah tugas\?/ }).click();
  await expect(page).toHaveURL("/daftar/ubah");
  await page.getByLabel("OPD tempat bertugas").selectOption({ label: "Dinas Kesehatan" });
  await page.getByRole("button", { name: "Kirim pendaftaran" }).click();
  await expect(page).toHaveURL("/daftar/terkirim");
  await page.goto("/profil");
  await expect(page.getByRole("link", { name: /Pindah tugas/ })).toHaveCount(0);

  await signInAs(context, ADMIN_EMAIL, "Admin");
  await page.goto("/admin");
  await expect(page.getByRole("listitem").filter({ hasText: "Rudi" })).toContainText("Pindah dari Dinas Sosial");
  await page.getByRole("button", { name: "Setujui Rudi" }).click();
  await expect(page.getByRole("status")).toContainText("Rudi disetujui");
  expect(await accountOf(email)).toMatchObject({ status: "approved", opd: "Dinas Kesehatan Kabupaten Solok Selatan" });
});

test("the admin cannot decide on data that changed after the page was opened", async ({ page, context }) => {
  const email = "e2e-berubah@pintar-stat.local";
  await pool.query(
    "insert into users (opd_id, full_name, email) select id, 'Wati', $1 from opds where slug = 'dinsos-solsel'",
    [email],
  );
  await signInAs(context, ADMIN_EMAIL, "Admin");
  await page.goto("/admin");
  const row = page.getByRole("listitem").filter({ hasText: "Wati" });
  await expect(row).toContainText("Dinas Sosial");
  await pool.query("update users set opd_id = (select id from opds where slug = 'dinkes-solsel') where email = $1", [email]);

  await page.getByRole("button", { name: "Setujui Wati" }).click();
  await expect(page.getByRole("status")).toContainText("Belum ada yang diputuskan");
  expect(await accountOf(email)).toMatchObject({ status: "pending" });
  await expect(row).toContainText("Dinas Kesehatan");
  await page.getByRole("button", { name: "Setujui Wati" }).click();
  await expect(page.getByRole("status")).toContainText("Wati disetujui");
});

test("the admin switches between the agent and admin views, an agent has no switch", async ({ page, context }) => {
  const roles = page.getByRole("navigation", { name: "Ganti peran" });
  const current = (name: string) => expect(roles.getByRole("link", { name })).toHaveAttribute("aria-current", "true");

  await signInAs(context, "rahmi@pintar-stat.local", "Rahmi");
  await page.goto("/beranda");
  await expect(page.getByRole("main")).toBeVisible();
  await expect(roles).toHaveCount(0);

  // Without an agent account the agent side starts with registration.
  await signInAs(context, ADMIN_EMAIL, "Admin");
  await page.goto("/admin");
  await current("Admin");
  await roles.getByRole("link", { name: "Agen" }).click();
  await expect(page).toHaveURL("/daftar");
  await page.getByLabel("OPD tempat bertugas").selectOption({ label: "Dinas Kesehatan" });
  await page.getByRole("button", { name: "Kirim pendaftaran" }).click();

  // The admin has nobody to wait for: approved at once and never in the queue.
  await expect(page).toHaveURL("/beranda");
  expect(await accountOf(ADMIN_EMAIL)).toMatchObject({ status: "approved" });
  await current("Agen");
  await roles.getByRole("link", { name: "Admin" }).click();
  await expect(page).toHaveURL("/admin");
  await expect(page.getByRole("heading", { name: "Persetujuan pendaftaran" })).toBeVisible();
  await expect(page.getByText(ADMIN_EMAIL)).toHaveCount(0);
  await roles.getByRole("link", { name: "Agen" }).click();
  await expect(page).toHaveURL("/beranda");
  await page.goto("/peringkat");
  await expect(page.getByLabel("Tiga besar OPD bulan ini")).toBeVisible();
  await expect(roles).toBeVisible();
});

test("the approval action refuses a caller who is not the admin", async ({ page, context }) => {
  const email = "e2e-budi@pintar-stat.local";
  await pool.query(
    "insert into users (opd_id, full_name, email) select id, 'Budi', $1 from opds where slug = 'dinsos-solsel'",
    [email],
  );
  await signInAs(context, ADMIN_EMAIL, "Admin");
  await page.goto("/admin");

  // The admin page is still open, but the session now belongs to an ordinary agent.
  await signInAs(context, "rahmi@pintar-stat.local", "Rahmi");
  await page.getByRole("button", { name: "Setujui Budi" }).click();
  await expect(page).toHaveURL("/beranda");
  expect(await accountOf(email)).toMatchObject({ status: "pending" });
});
