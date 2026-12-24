// 8.3: the five levels of EPSS, played to the summary. Run from `up --state course-done`.
export default async function l83({ page, expect, step, shot, viewport }) {
  const next = page.getByRole("button", { name: "Lanjut", exact: true });
  const fits = async (at) => {
    const bad = await page.evaluate(() => [...document.querySelectorAll(".l83-rung-label,.l83-rung-detail,.l83-target-title,.l83-target-placeholder,.l83-evidence-tile")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline").map((e) => e.textContent));
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    step(`${at}: cut off ${JSON.stringify(bad)}, page overflow ${wide}`);
    expect(bad).toEqual([]); expect(wide).toBeLessThanOrEqual(0);
  };
  await page.goto("/belajar/kelas-8/langkah-3"); await page.waitForLoadState("networkidle");
  if (viewport === "mobile") { await page.setViewportSize({ width: 360, height: 640 }); await fits("s1 360"); await shot("s1-360", { fullPage: false }); await page.setViewportSize({ width: 390, height: 844 }); }
  await fits("s1"); await shot("s1", { fullPage: false });
  const marker = () => page.locator(".l83-rung-col").evaluateAll((all) => all.findIndex((c) => c.querySelector(".l83-opd-marker")) + 1);
  expect(await marker()).toBe(3);
  await page.getByRole("button", { name: /^Biarkan SOP lama/ }).click();
  await expect(page.getByText("Belum tepat.")).toBeVisible();
  await page.getByRole("button", { name: /^Reviu dan evaluasi/ }).click(); await page.waitForTimeout(500);
  expect(await marker()).toBe(4); await expect(next).toBeDisabled();
  await page.getByRole("button", { name: /^Pemutakhiran SOP/ }).click(); await page.waitForTimeout(500);
  expect(await marker()).toBe(5); await shot("s1-done", { fullPage: false });
  await next.click();
  await page.getByRole("radio", { name: /^SOP-nya tidak pernah/ }).click(); await shot("s2", { fullPage: false });
  await page.getByRole("button", { name: "Periksa" }).click(); await next.click();
  await page.waitForTimeout(600); await fits("s3"); await shot("s3", { fullPage: false }); await shot("s3-full");
  const pairs = [["Setiap tahun", 4], ["Baru dua", 1], ["Format tabel diganti", 5], ["Keenam bidang mencatat", 2], ["Keenam bidang memakai", 3]];
  await page.locator(".l83-evidence-tile", { hasText: "Setiap tahun" }).click();
  await page.locator(".l83-target-slot").nth(0).click();
  await expect(page.getByText("Belum tepat.")).toBeVisible();
  for (const [text, level] of pairs) {
    await page.locator(".l83-evidence-tile", { hasText: text }).click();
    await page.locator(".l83-target-slot").nth(level - 1).click();
    await expect(page.locator(".l83-target-slot").nth(level - 1)).toHaveClass(/matched/);
  }
  await fits("s3 done"); await shot("s3-done", { fullPage: false });
  await next.click();
  await page.getByRole("radio", { name: /\(EPSS\)/ }).click(); await page.getByRole("button", { name: "Periksa" }).click(); await next.click();
  await expect(page.getByText("Kualitas Berkelanjutan dalam EPSS")).toBeVisible(); await page.waitForTimeout(500);
  await shot("summary", { fullPage: false });
}
