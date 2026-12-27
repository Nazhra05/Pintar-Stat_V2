// Sign-in, registration, rejection, and the two pages that share auth parts (S-02).
// Needs `up` (state new). Each viewport registers its own e2e- account, so both can run on one `up`.
export default async function auth({ page, expect, step, shot, snap, db, viewport, signIn, signOut }) {
  const email = `e2e-lihat-${viewport}@pintar-stat.local`;
  const name = viewport === "mobile" ? "Rina Marlina" : "Dewi Lestari";
  const view = (label) => shot(label, { fullPage: false });
  const account = () =>
    db(`select u.full_name, u.status, o.name as opd from users u join opds o on o.id = u.opd_id where u.email = '${email}'`);
  const button = (label) => page.getByRole("button", { name: label });
  const send = () => button("Kirim pendaftaran").click();
  const noSideScroll = async () =>
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

  step("sign-in page, signed out");
  await signOut();
  await page.goto("/masuk");
  await expect(button("Masuk dengan Google")).toBeInViewport({ ratio: 1 });
  await noSideScroll();
  await snap("masuk");
  await view("masuk");

  step("sign-in page with an error from Google");
  await page.goto("/masuk?error=AccessDenied");
  await expect(page.getByRole("alert").filter({ hasText: "belum terverifikasi" })).toBeVisible();
  await expect(button("Masuk dengan Google")).toBeInViewport({ ratio: 1 });
  await view("masuk-error");

  step("registration page, signed out");
  await page.goto("/daftar");
  await expect(button("Lanjutkan dengan Google")).toBeInViewport({ ratio: 1 });
  await view("daftar");

  step("/masuk and /daftar swap sides by client navigation, with the new title focused");
  // Where each side starts: across on desktop, down on phones, where the action side stays on top.
  const axis = viewport === "desktop" ? "x" : "y";
  const sides = async () => [
    (await page.locator(".au-side").boundingBox())[axis],
    (await page.locator(".au-panel").boundingBox())[axis],
  ];
  const panelGaps = () =>
    page.locator(".au-panel").evaluate((panel) => {
      const box = panel.getBoundingClientRect();
      return { left: box.left, right: document.documentElement.clientWidth - box.right };
    });
  const transition = () =>
    page.evaluate(() =>
      document
        .getAnimations()
        .filter((a) => a.effect?.pseudoElement?.startsWith("::view-transition"))
        .map((a) => `${a.effect.pseudoElement} ${a.effect.getComputedTiming().duration}`),
    );
  const settled = () => expect.poll(transition).toEqual([]);
  await page.goto("/masuk");
  await page.evaluate(() => (window.__sameDocument = true));
  const [sideAtSignIn, panelAtSignIn] = await sides();
  expect(sideAtSignIn).toBeLessThan(panelAtSignIn);
  await page.getByRole("link", { name: "Daftar di sini" }).click();
  await expect(page).toHaveURL("/daftar");
  if (viewport === "desktop") {
    await expect.poll(transition, { intervals: [20] }).toContain("::view-transition-group(au-side) 650");
  }
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await settled();
  await page.getByRole("link", { name: "Masuk", exact: true }).click();
  await expect(page).toHaveURL("/masuk");
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await settled();
  await page.getByRole("link", { name: "Daftar di sini" }).click();
  await expect(page).toHaveURL("/daftar");
  await settled();
  const [sideAtRegister, panelAtRegister] = await sides();
  if (viewport === "desktop") expect(sideAtRegister).toBeGreaterThan(panelAtRegister);
  else {
    expect(sideAtRegister).toBeLessThan(panelAtRegister);
    expect(await panelGaps()).toEqual({ left: 16, right: 16 });
  }
  expect(await page.evaluate(() => window.__sameDocument)).toBe(true);
  // Back keeps working (it swaps without the slide: React skips view transitions on popstate).
  await page.goBack();
  await expect(button("Masuk dengan Google")).toBeVisible();
  await page.goForward();
  await expect(button("Lanjutkan dengan Google")).toBeVisible();
  await page.getByRole("link", { name: "Masuk", exact: true }).click();
  await expect(page).toHaveURL("/masuk");
  await page.route("https://accounts.google.com/**", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await route.fulfill({ contentType: "text/html", body: "Google" });
  });
  await settled();
  await button("Masuk dengan Google").press("Enter");
  await expect(button("Membuka Google…")).toBeFocused();
  await expect(page).toHaveURL(/accounts\.google\.com/);
  await page.unroute("https://accounts.google.com/**");

  step("empty form and its errors");
  await signIn(email, name);
  await page.goto("/daftar");
  await page.getByLabel("Nama lengkap").fill("");
  await send();
  await expect(page.getByText("Isi nama lengkapmu.")).toBeVisible();
  await expect(page.getByText("Pilih OPD tempatmu bertugas.")).toBeVisible();
  await expect(page.getByLabel("Nama lengkap")).toBeFocused();
  await noSideScroll();
  await snap("daftar-kosong");
  await shot("daftar-kosong");

  step("BPS and the public need no OPD");
  await page.getByRole("radio", { name: "BPS" }).check();
  await expect(page.getByLabel("OPD tempat bertugas")).toHaveCount(0);
  await expect(page.getByRole("row", { name: "Instansi Badan Pusat Statistik" })).toBeVisible();
  await page.waitForTimeout(300);
  await shot("daftar-bps");
  await page.getByRole("radio", { name: "Umum" }).check();
  await expect(page.getByText("Akun umum langsung aktif")).toBeVisible();
  await noSideScroll();
  await page.waitForTimeout(300);
  await shot("daftar-umum");
  await page.getByRole("radio", { name: "OPD" }).check();

  step("fill and send");
  await page.getByLabel("Nama lengkap").fill(name);
  await page.getByLabel("OPD tempat bertugas").selectOption({ label: "Dinas Kesehatan" });
  await expect(page.getByRole("row", { name: "Instansi Dinas Kesehatan" })).toBeVisible();
  await shot("daftar-terisi");
  await send();
  await expect(page).toHaveURL("/daftar/terkirim");
  await expect(page.getByRole("link", { name: "Mulai Langkah pertama" })).toBeVisible();
  expect((await account())[0]).toMatchObject({ full_name: name, status: "pending" });
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await settled();
  await snap("terkirim");
  await shot("terkirim");

  step("admin rejects");
  await signIn("admin-e2e@pintar-stat.local", "Admin");
  await page.goto("/admin");
  await expect(button(`Tolak ${name}`)).toBeVisible();
  await shot("admin");
  await button(`Tolak ${name}`).click();
  await expect(page.getByRole("status")).toContainText(`${name} ditolak`);

  step("role switch: only the admin has it");
  const roles = page.getByRole("navigation", { name: "Ganti peran" });
  await expect(roles.getByRole("link", { name: "Admin" })).toHaveAttribute("aria-current", "true");
  await noSideScroll();

  step("rejected agent corrects the data");
  await signIn(email, name);
  await page.goto("/beranda");
  await expect(page).toHaveURL("/daftar");
  await expect(page.getByRole("heading", { name: "Perbaiki datamu" })).toBeVisible();
  await expect(page.getByRole("row", { name: "Status Perlu diperbaiki" })).toBeVisible();
  await snap("perbaiki");
  await shot("perbaiki");
  await page.getByLabel("OPD tempat bertugas").selectOption({ label: "Dinas Sosial" });
  await send();
  await expect(page).toHaveURL("/daftar/terkirim");
  expect((await account())[0]).toMatchObject({ status: "pending", opd: "Dinas Sosial Kabupaten Solok Selatan" });

  step("profil still carries the sign-out link");
  await signIn("rahmi@pintar-stat.local", "Rahmi");
  await page.goto("/profil");
  await expect(button("Keluar")).toBeVisible();
  await page.waitForTimeout(1200);
  await shot("profil");

  if (viewport !== "desktop") return;
  for (const [width, height] of [[1024, 768], [360, 640]]) {
    step(`width ${width}`);
    await page.setViewportSize({ width, height });
    await signOut();
    await page.goto("/masuk");
    await expect(button("Masuk dengan Google")).toBeInViewport({ ratio: 1 });
    await noSideScroll();
    await view(`masuk-${width}`);
    await signIn(`e2e-lebar@pintar-stat.local`, "Muhammad Fadhillah Ramadhan Putra");
    await page.goto("/daftar");
    await send();
    await noSideScroll();
    await shot(`daftar-${width}`);
  }
}
