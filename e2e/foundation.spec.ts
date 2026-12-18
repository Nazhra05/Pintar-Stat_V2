import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

function getDirectorySizeBytes(dirPath: string): number {
  let total = 0;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      total += getDirectorySizeBytes(full);
    } else if (entry.isFile()) {
      total += fs.statSync(full).size;
    }
  }
  return total;
}

test("serves a valid PWA manifest and reachable PNG icons", async ({
  request,
}) => {
  const manifestRes = await request.get("/manifest.webmanifest");
  expect(manifestRes.status()).toBe(200);

  const manifest = (await manifestRes.json()) as {
    short_name?: string;
    display?: string;
    theme_color?: string;
    icons?: Array<{ src: string }>;
  };

  expect(manifest.short_name).toBe("PINTAR-STAT");
  expect(manifest.display).toBe("standalone");
  expect(manifest.theme_color).toBe("#0D2B45");
  expect(manifest.icons?.length).toBeGreaterThanOrEqual(2);

  for (const icon of manifest.icons ?? []) {
    const iconRes = await request.get(icon.src);
    expect(iconRes.status()).toBe(200);
  }
});

test("Landing Page (/) loads HTTP 200, loads BPS characters, shows the FAQ, prevents overflow, and keeps static bundle <= 5 MB", async ({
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

  const response = await page.goto("/");
  expect(response?.status()).toBe(200);

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "BELAJAR DATA DARI PEKERJAANMU SENDIRI",
    }),
  ).toBeVisible();
  await expect(
    page.locator(".ps-hero-cta-row .ps-btn").first(),
  ).toBeVisible();

  // Verify every BPS character image loads cleanly (naturalWidth > 0)
  const karakterImages = page.locator('img[src^="/karakter/"]');
  const imgCount = await karakterImages.count();
  expect(imgCount).toBeGreaterThanOrEqual(1);
  for (let i = 0; i < imgCount; i += 1) {
    const img = karakterImages.nth(i);
    await img.scrollIntoViewIfNeeded();
    await expect(img).toBeVisible();
    await expect
      .poll(async () =>
        img.evaluate((el) => {
          const htmlImg = el as HTMLImageElement;
          return htmlImg.complete && htmlImg.naturalWidth > 0;
        }),
      )
      .toBe(true);
  }

  // Plain FAQ list
  const faqSection = page.locator("#tanya-jawab");
  await faqSection.scrollIntoViewIfNeeded();
  await expect(faqSection.getByText("Berapa lama satu Langkah?")).toBeVisible();

  // Zero horizontal overflow
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    overflowRight: Array.from(document.querySelectorAll("body *"))
      .filter((el) => {
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0 && rect.right > window.innerWidth + 0.5;
      })
      .map((el) => `${el.tagName}.${el.className}`),
  }));
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);
  expect(overflow.overflowRight).toEqual([]);

  // Strict non-vacuous static bundle (.next/static + public/karakter) <= 5 MB
  const nextStaticDir = path.join(process.cwd(), ".next", "static");
  const karakterDir = path.join(process.cwd(), "public", "karakter");
  expect(fs.existsSync(nextStaticDir)).toBe(true);
  expect(fs.existsSync(karakterDir)).toBe(true);
  const totalBytes =
    getDirectorySizeBytes(nextStaticDir) + getDirectorySizeBytes(karakterDir);
  expect(totalBytes).toBeGreaterThan(0);
  expect(totalBytes).toBeLessThanOrEqual(5 * 1024 * 1024);

  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test("Progressive G2 squircle fallback, WCAG 2.1 AA focus-visible & contrast, and prefers-reduced-motion: reduce", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);

  // Trigger keyboard :focus-visible on first interactive element
  await page.keyboard.press("Tab");
  const focusOutline = await page.evaluate(() => {
    const active = document.activeElement;
    if (!active) return null;
    const style = getComputedStyle(active);
    return {
      tag: active.tagName,
      outlineStyle: style.outlineStyle,
      outlineWidth: parseFloat(style.outlineWidth),
    };
  });
  expect(focusOutline).not.toBeNull();
  expect(focusOutline!.outlineStyle).not.toBe("none");
  expect(focusOutline!.outlineWidth).toBeGreaterThanOrEqual(2);

  const audit = await page.evaluate(() => {
    let hasCircularFallbackOutsideSupports = false;
    let hasSquircleSupportsRule = false;
    let hasSquircleDeclaration = false;

    for (const sheet of Array.from(document.styleSheets)) {
      let rules: CSSRuleList;
      try {
        rules = sheet.cssRules;
      } catch {
        continue;
      }

      for (const rule of Array.from(rules)) {
        if (rule instanceof CSSStyleRule) {
          const selector = rule.selectorText ?? "";
          if (
            (selector.includes(".ps-stage") ||
              selector.includes(".ps-step-card") ||
              selector.includes(".ps-landing-nav-inner")) &&
            rule.style.borderRadius
          ) {
            hasCircularFallbackOutsideSupports = true;
          }
        } else if (rule instanceof CSSSupportsRule) {
          const cond = rule.conditionText ?? "";
          if (cond.includes("corner-shape") && cond.includes("squircle")) {
            hasSquircleSupportsRule = true;
            for (const inner of Array.from(rule.cssRules)) {
              if (
                inner.cssText.includes("corner-shape") &&
                inner.cssText.includes("squircle")
              ) {
                hasSquircleDeclaration = true;
              }
            }
          }
        }
      }
    }

    function parseRgb(str: string): [number, number, number, number] {
      const match = str.match(/rgba?\(([^)]+)\)/);
      if (!match) return [255, 255, 255, 1];
      const parts = match[1]!.split(/[\s,/]+/).filter(Boolean).map(Number);
      return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0, parts[3] ?? 1];
    }

    function effectiveBg(el: Element | null): [number, number, number] {
      let cur: Element | null = el;
      while (cur) {
        const [r, g, b, a] = parseRgb(getComputedStyle(cur).backgroundColor);
        if (a > 0.1) return [r, g, b];
        cur = cur.parentElement;
      }
      return [255, 255, 255];
    }

    function luminance([r, g, b]: [number, number, number]): number {
      const toLinear = (c: number) => {
        const s = c / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
    }

    function contrastRatio(el: Element): number {
      const [fgR, fgG, fgB] = parseRgb(getComputedStyle(el).color);
      const bg = effectiveBg(el);
      const l1 = luminance([fgR, fgG, fgB]);
      const l2 = luminance(bg);
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    }

    const stage = document.querySelector(".ps-steps-stage");
    const stepCard = document.querySelector(".ps-step-card");
    const heroTitle = document.querySelector("h1.ps-hero-h1");
    const heroSubtitle = document.querySelector(".ps-hero-subtitle");
    const primaryBtn = document.querySelector(".ps-hero-cta-row .ps-btn");

    return {
      hasCircularFallbackOutsideSupports,
      hasSquircleSupportsRule,
      hasSquircleDeclaration,
      stageRadius: stage ? parseFloat(getComputedStyle(stage).borderTopLeftRadius) : 0,
      transitionDurationSec: stepCard
        ? parseFloat(getComputedStyle(stepCard).transitionDuration)
        : null,
      titleContrast: heroTitle ? contrastRatio(heroTitle) : 0,
      subtitleContrast: heroSubtitle ? contrastRatio(heroSubtitle) : 0,
      primaryBtnContrast: primaryBtn ? contrastRatio(primaryBtn) : 0,
    };
  });

  expect(audit.hasCircularFallbackOutsideSupports).toBe(true);
  expect(audit.hasSquircleSupportsRule).toBe(true);
  expect(audit.hasSquircleDeclaration).toBe(true);
  expect(audit.stageRadius).toBeGreaterThan(0);
  expect(audit.transitionDurationSec).not.toBeNull();
  expect(audit.transitionDurationSec!).toBeLessThanOrEqual(0.01);
  expect(audit.titleContrast).toBeGreaterThanOrEqual(4.5);
  expect(audit.subtitleContrast).toBeGreaterThanOrEqual(4.5);
  expect(audit.primaryBtnContrast).toBeGreaterThanOrEqual(4.5);
});
