import { expect, test, type Page } from "@playwright/test";

const SHELL_ROUTES = [
  { href: "/beranda", desktopLabel: "Beranda", mobileLabel: "Beranda" },
  { href: "/belajar", desktopLabel: "Belajar", mobileLabel: "Belajar" },
  { href: "/alat-bantu", desktopLabel: "Alat Kerja", mobileLabel: "Alat Kerja" },
  { href: "/kesiapan", desktopLabel: "Kesiapan Tim", mobileLabel: "Kesiapan" },
  { href: "/saya", desktopLabel: "Saya", mobileLabel: "Saya" },
] as const;

async function ensureRoleWithFullNav(page: Page): Promise<void> {
  await page.goto("/beranda");
  const isMobile = (page.viewportSize()?.width ?? 0) <= 760;
  const nav = isMobile
    ? page.getByRole("navigation", { name: "Menu bawah" })
    : page.getByRole("navigation", { name: "Menu utama" });
  const hasKesiapanLink = (await nav.locator('a[href="/kesiapan"]').count()) > 0;
  const isExecutive =
    (await page
      .getByRole("heading", {
        level: 1,
        name: "RINGKASAN KEBIJAKAN PIMPINAN DAERAH",
      })
      .count()) > 0;

  if (!hasKesiapanLink || isExecutive) {
    await page.goto("/saya");
    await page
      .getByRole("button", { name: /Pemeriksa Data OPD \(Walidata Pendukung\)/ })
      .click();
    await page.getByRole("button", { name: "Simpan Pengaturan" }).click();
    await expect(page.getByText(/tersimpan\.$/i)).toBeVisible();
  }
}

test("app shell renders 4-route SDI navigation + /saya, active states, typography, zero overflow, zero middots or OPD-mu across all 5 shell routes", async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => {
    pageErrors.push(err.message);
  });

  await ensureRoleWithFullNav(page);
  const isMobile = (page.viewportSize()?.width ?? 0) <= 760;

  for (const route of SHELL_ROUTES) {
    const response = await page.goto(route.href);
    expect(response?.status()).toBe(200);

    const header = page.getByRole("banner", { name: "Navigasi utama" });
    await expect(header).toBeVisible();
    const brandLink = header.getByRole("link", {
      name: "Beranda PINTAR-STAT BPS Kabupaten Solok Selatan",
    });
    await expect(brandLink).toHaveAttribute("href", "/beranda");
    await expect(brandLink.locator('img[src="/brand/pintar-stat-logo.png"]')).toBeVisible();

    const topNav = page.getByRole("navigation", { name: "Menu utama" });
    const bottomBar = page.getByRole("navigation", { name: "Menu bawah" });

    if (isMobile) {
      await expect(topNav).toBeHidden();
      await expect(bottomBar).toBeVisible();
      const mobileLinks = bottomBar.getByRole("link");
      await expect(mobileLinks).toHaveCount(5);
      await expect(mobileLinks).toHaveText([
        "Beranda",
        "Belajar",
        "Alat Kerja",
        "Kesiapan",
        /Saya$/,
      ]);
      for (let i = 0; i < SHELL_ROUTES.length; i += 1) {
        await expect(mobileLinks.nth(i)).toHaveAttribute(
          "href",
          SHELL_ROUTES[i]!.href,
        );
      }
      await expect(
        bottomBar.locator(`a[href="${route.href}"]`),
      ).toHaveAttribute("aria-current", "page");
      expect((await bottomBar.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(
        64,
      );
    } else {
      await expect(bottomBar).toBeHidden();
      await expect(topNav).toBeVisible();
      const topLinks = topNav.getByRole("link");
      await expect(topLinks).toHaveCount(4);
      await expect(topLinks).toHaveText([
        "Beranda",
        "Belajar",
        "Alat Kerja",
        "Kesiapan Tim",
      ]);
      for (let i = 0; i < 4; i += 1) {
        await expect(topLinks.nth(i)).toHaveAttribute(
          "href",
          SHELL_ROUTES[i]!.href,
        );
      }

      const sayaLink = header.getByRole("link", { name: /^Profil:/ });
      await expect(sayaLink).toBeVisible();
      await expect(sayaLink).toHaveAttribute("href", "/saya");
      await expect(sayaLink.locator(".topbar-avatar-badge")).toBeVisible();
      await expect(sayaLink.locator(".topbar-avatar-label")).toBeVisible();
      await expect(sayaLink.locator(".topbar-avatar-label")).toHaveText("Profil");

      if (route.href === "/saya") {
        await expect(sayaLink).toHaveAttribute("aria-current", "page");
      } else {
        await expect(
          topNav.locator(`a[href="${route.href}"]`),
        ).toHaveAttribute("aria-current", "page");
      }

      const topbarInner = header.locator(".topbar-inner");
      expect((await topbarInner.boundingBox())?.height).toBe(62);
      const radius = await topbarInner.evaluate((el) =>
        parseFloat(getComputedStyle(el).borderTopLeftRadius),
      );
      expect(radius).toBeGreaterThan(0);
      await expect(topbarInner).not.toHaveCSS("box-shadow", "none");
    }

    await expect(page.locator('a[href="/peringkat"]')).toHaveCount(0);
    await expect(page.locator('a[href="/pustaka"]')).toHaveCount(0);

    const audit = await page.evaluate(() => ({
      bodyText: document.body.innerText,
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      clipped: Array.from(document.querySelectorAll("body *"))
        .filter((el) => {
          const rect = el.getBoundingClientRect();
          return (
            rect.width > 0 &&
            rect.height > 0 &&
            rect.right > window.innerWidth + 0.5
          );
        })
        .map((el) => `${el.tagName}.${el.className}`),
      bodyFont: getComputedStyle(document.body).fontFamily,
      h1Font: document.querySelector("h1")
        ? getComputedStyle(document.querySelector("h1")!).fontFamily
        : "",
    }));

    expect(audit.scrollWidth).toBeLessThanOrEqual(audit.clientWidth);
    expect(audit.clipped).toEqual([]);
    expect(audit.bodyText).not.toContain("·");
    expect(audit.bodyText).not.toMatch(/opd-mu/i);
    expect(audit.bodyFont).toContain("Poppins");
    expect(audit.h1Font).toContain("Anton");
  }

  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});
