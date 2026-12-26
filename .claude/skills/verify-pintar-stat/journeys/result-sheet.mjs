// The result on a phone is a sheet: it comes with only its title, so that the picture is seen, opens by itself,
// and folds with its button or a swipe. On a wide screen it is a card that is always open.
export default async function resultSheet({ page, expect, step, shot }) {
  const fold = page.getByRole("button", { name: /^(Lipat|Buka) penjelasan$/ });
  const reason = page.getByText(/^Yang datang 330 pasang/);
  const isOpen = (open) => expect(fold).toHaveAttribute("aria-expanded", String(open));
  const cdp = await page.context().newCDPSession(page);
  const swipe = async (way) => {
    const { x, y } = await page.locator(".ila-result-title").boundingBox();
    const at = (dy) => [{ x: x + 60, y: y + 10 + dy }];
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: at(0) });
    for (const part of [0.3, 0.6, 1]) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: at(way * part) });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  };

  step("a phone with the bars of its browser");
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto("/belajar/kelas-7/langkah-1");
  await page.getByRole("button", { name: "Mulai" }).click();
  await page.getByRole("button", { name: "Kirim pesanan" }).click();
  await isOpen(false);
  await expect(reason).toBeHidden();
  await shot("folded", { fullPage: false });

  step("the reason opens by itself");
  await isOpen(true);
  await expect(reason).toBeVisible();
  await page.waitForTimeout(400);
  await shot("open", { fullPage: false });

  step("folds with the button and with a swipe");
  await fold.click();
  await isOpen(false);
  await expect(reason).toBeHidden();
  await swipe(-60);
  await isOpen(true);
  await page.waitForTimeout(400);
  await swipe(60);
  await isOpen(false);

  step("always open on a wide screen");
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(fold).toHaveCount(0);
  await expect(reason).toBeVisible();
  await shot("wide", { fullPage: false });
}
