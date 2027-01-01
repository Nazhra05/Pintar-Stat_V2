import "dotenv/config";
import { expect, test } from "@playwright/test";
import { Pool } from "pg";
import { signInAs } from "./session";

// What the browser has to fetch for a page: `langkah-player.tsx` gives every Langkah files of its own.
const EMAIL = "e2e-muat@pintar-stat.local";
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const removeAgent = () => pool.query("delete from users where email = $1", [EMAIL]);
test.beforeEach(async ({ context }) => {
  await removeAgent();
  await pool.query(
    "insert into users (opd_id, full_name, email, status) select id, 'Sari', $1, 'approved' from opds where slug = 'diskominfo-solsel'",
    [EMAIL],
  );
  await pool.query("insert into step_completions (user_id, step_id, completed_at) select u.id, s.id, now() from users u, course_steps s where u.email = $1", [EMAIL]);
  await signInAs(context, EMAIL, "Sari");
});
test.afterEach(removeAgent);
test.afterAll(() => pool.end());

test("every Langkah brings its own code and styles, and those of no other", async ({ page }) => {
  const langkah = (
    await pool.query("select c.position as kelas, s.position as langkah from course_steps s join courses c on c.id = s.course_id order by 1, 2")
  ).rows.map(({ kelas, langkah }) => `${kelas}-${langkah}`);
  expect(langkah).toHaveLength(30);

  const files = new Map<string, string>();
  const read = async (file: string) => {
    if (!files.has(file)) files.set(file, await (await page.request.get(file)).text());
    return files.get(file)!;
  };
  for (const id of langkah) {
    const [kelas, step] = id.split("-");
    const html = await (await page.request.get(`/belajar/kelas-${kelas}/langkah-${step}`)).text();
    const head = html.slice(0, html.indexOf("</head>"));
    const contents = async (kind: "js" | "css", where: string) =>
      (await Promise.all([...new Set(where.match(new RegExp(`/_next/static/chunks/[^"\\\\]+\\.${kind}`, "g")))].map(read))).join("\n");
    // Each player names the place of its progress, and its classes start with its number
    const players = [...(await contents("js", html)).matchAll(/"kelas-(\d-\d)"/g)].map((m) => m[1]);
    const styles = [...(await contents("css", head)).matchAll(/\.l(\d)(\d)-/g)].map((m) => `${m[1]}-${m[2]}`);
    expect([...new Set(players)], `code of ${id}`).toEqual([id]);
    expect([...new Set(styles)], `styles of ${id}, before anything is drawn`).toEqual([id]);
  }
});

test("a card in Pustaka looks the same without the Langkah it comes from", async ({ page }) => {
  await page.goto("/pustaka/kelas-3?kartu=2");
  await expect(page.getByText("Mulai dari 46")).toHaveCSS("text-align", "center");
});
