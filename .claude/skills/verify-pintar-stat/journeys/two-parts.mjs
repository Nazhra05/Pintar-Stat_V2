// Part A and Part B open side by side (FR-02, D-42). Needs `up` (state new); registers its own account per viewport.
export default async function twoParts({ page, expect, step, shot, viewport, signIn }) {
  await signIn(`e2e-dua-bagian-${viewport}@pintar-stat.local`, "Agen Uji");
  step("register");
  await page.goto("/daftar");
  await page.getByLabel("OPD tempat bertugas").selectOption({ label: "Dinas Kesehatan" });
  await page.getByRole("button", { name: "Kirim pendaftaran" }).click();
  await expect(page).toHaveURL("/daftar/terkirim");

  step("by address: 0.1 and 4.1 open, every other Langkah sends the agent to /belajar");
  for (const [kelas, langkah, open] of [[0, 1, true], [4, 1, true], [0, 2, false], [4, 2, false], [1, 1, false], [5, 1, false]]) {
    const address = `/belajar/kelas-${kelas}/langkah-${langkah}`;
    await page.goto(address);
    await expect(page).toHaveURL(open ? address : "/belajar");
  }
  await shot("belajar");
}
