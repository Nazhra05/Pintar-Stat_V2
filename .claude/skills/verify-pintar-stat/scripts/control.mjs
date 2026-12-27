#!/usr/bin/env node
// Control helper for the verify-pintar-stat skill (Windows; run from the repo root).
// Serves a production build on port 3100, which may run beside the owner's `next dev` on port 3000 (D-41).
//   node .claude/skills/verify-pintar-stat/scripts/control.mjs up [--state new|step-3|step-4|kelas-1|returning|course-done]
//   node .claude/skills/verify-pintar-stat/scripts/control.mjs doctor
//   node .claude/skills/verify-pintar-stat/scripts/control.mjs drive <journey.mjs> [--viewport desktop|mobile] [--headed]
//   node .claude/skills/verify-pintar-stat/scripts/control.mjs e2e [playwright args]
//   node .claude/skills/verify-pintar-stat/scripts/control.mjs db "<read-only SQL>"
//   node .claude/skills/verify-pintar-stat/scripts/control.mjs down
import { execFileSync, spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

const PORT = 3100;
const HOST = "127.0.0.1";
const BASE_URL = `http://${HOST}:${PORT}`;
const VERIFY_DB = "pintar_stat_verify";
// Mirrors DEV_USER.email in src/infrastructure/db/seed-data.ts (the account every journey is signed in as).
const DEV_USER_EMAIL = "rahmi@pintar-stat.local";
// Mirrors ADMIN_EMAIL in playwright.config.ts.
const E2E_ADMIN_EMAIL = "admin-e2e@pintar-stat.local";
const READY_TIMEOUT_MS = 60_000;
const VIEWPORTS = {
  desktop: { viewport: { width: 1440, height: 900 } },
  mobile: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
};

const git = (args, cwd) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
const ROOT = path.resolve(git(["rev-parse", "--show-toplevel"]));
const INSTANCE_FILE = path.join(ROOT, ".verify-instance.json");
const RUNS_DIR = path.join(ROOT, ".verify-runs");
const require = createRequire(path.join(ROOT, "package.json"));

function fail(message) {
  console.error(`verify-pintar-stat: ${message}`);
  process.exit(1);
}

function argValue(args, flag, fallback) {
  const index = args.indexOf(flag);
  return index === -1 ? fallback : args[index + 1];
}

// A value from .env. It stays in memory: never print it or write it to a file.
function envValue(name) {
  const envFile = path.join(ROOT, ".env");
  if (!fs.existsSync(envFile)) fail(`no .env in ${ROOT}; run npm run env:init first.`);
  const value = require("dotenv").parse(fs.readFileSync(envFile))[name];
  if (!value) fail(`${name} is not set in ${envFile}.`);
  return value;
}

// The session cookie Auth.js would set after Google confirmed this account.
async function sessionCookie(email = DEV_USER_EMAIL, name = "Rahmi") {
  const { encode } = await import(pathToFileURL(path.join(ROOT, "node_modules/next-auth/jwt.js")).href);
  const cookieName = "authjs.session-token";
  const value = await encode({
    token: { email, name },
    secret: envValue("AUTH_SECRET"),
    salt: cookieName,
  });
  return { name: cookieName, value };
}

// DATABASE_URL with the database swapped to the disposable one.
function verifyDatabaseUrl() {
  const url = new URL(envValue("DATABASE_URL"));
  url.pathname = `/${VERIFY_DB}`;
  return url.toString();
}

async function withDb(fn) {
  const { Client } = require("pg");
  const client = new Client({ connectionString: verifyDatabaseUrl() });
  await client.connect();
  try {
    const { rows } = await client.query("select current_database() as name");
    if (rows[0].name !== VERIFY_DB) fail(`connected to ${rows[0].name}, expected ${VERIFY_DB}.`);
    return await fn(client);
  } finally {
    await client.end();
  }
}

function readInstance() {
  return fs.existsSync(INSTANCE_FILE) ? JSON.parse(fs.readFileSync(INSTANCE_FILE, "utf8")) : null;
}

function isAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function listenerPid(port) {
  const out = execFileSync("netstat", ["-ano"], { encoding: "utf8" });
  for (const line of out.split(/\r?\n/)) {
    const parts = line.trim().split(/\s+/);
    if (parts[0] === "TCP" && parts[1]?.endsWith(`:${port}`) && parts[3] === "LISTENING") {
      return Number(parts[4]);
    }
  }
  return null;
}

function isDescendantOf(pid, rootPid) {
  const out = execFileSync(
    "powershell.exe",
    [
      "-NoProfile",
      "-Command",
      "Get-CimInstance Win32_Process | Select-Object ProcessId,ParentProcessId | ConvertTo-Json -Compress",
    ],
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
  );
  const parentOf = new Map(JSON.parse(out).map((p) => [p.ProcessId, p.ParentProcessId]));
  let current = pid;
  for (let hops = 0; current && hops < 64; hops += 1) {
    if (current === rootPid) return true;
    current = parentOf.get(current);
  }
  return false;
}

// App files edited after the build: the server does not show them.
function editedSince(time) {
  return git(["ls-files", "--cached", "--others", "--exclude-standard", "src", "public", "package.json", "next.config.ts"], ROOT)
    .split("\n")
    .filter((file) => fs.existsSync(path.join(ROOT, file)) && fs.statSync(path.join(ROOT, file)).mtimeMs > time);
}

async function fetchPage(route) {
  try {
    const { name, value } = await sessionCookie();
    // A redirect means the session was refused, so it must not count as a usable page.
    const response = await fetch(`${BASE_URL}${route}`, {
      headers: { cookie: `${name}=${value}` },
      redirect: "manual",
      signal: AbortSignal.timeout(60_000),
    });
    return { status: response.status, body: await response.text() };
  } catch (error) {
    return { status: 0, body: String(error) };
  }
}

function runTsx(script, args, databaseUrl, logFile) {
  const result = spawnSync(
    process.execPath,
    [path.join(ROOT, "node_modules/tsx/dist/cli.mjs"), script, ...args],
    { cwd: ROOT, env: { ...process.env, DATABASE_URL: databaseUrl }, encoding: "utf8" },
  );
  fs.appendFileSync(logFile, `$ tsx ${script} ${args.join(" ")}\n${result.stdout}${result.stderr}\n`);
  if (result.status !== 0) fail(`${script} failed (exit ${result.status}); see ${logFile}.`);
  return result.stdout.trim();
}

async function up(args) {
  const existing = readInstance();
  if (existing && isAlive(existing.pid)) fail(`an instance is already running (pid ${existing.pid}); run down first.`);
  if (existing) fs.rmSync(INSTANCE_FILE);
  const busy = listenerPid(PORT);
  if (busy) fail(`port ${PORT} is already in use by pid ${busy}, which this run did not start. Not touching it.`);

  const state = argValue(args, "--state", "new");
  const runId = new Date().toISOString().replace(/[:.]/g, "-");
  const runDir = path.join(RUNS_DIR, runId);
  fs.mkdirSync(runDir, { recursive: true });
  const setupLog = path.join(runDir, "setup.log");
  const databaseUrl = verifyDatabaseUrl();
  const next = path.join(ROOT, "node_modules/next/dist/bin/next");
  const serverEnv = {
    ...process.env,
    DATABASE_URL: databaseUrl,
    AUTH_SECRET: envValue("AUTH_SECRET"),
    ADMIN_EMAIL: E2E_ADMIN_EMAIL,
    NEXT_TELEMETRY_DISABLED: "1",
  };

  const builtAt = Date.now();
  const build = spawnSync(process.execPath, [next, "build"], { cwd: ROOT, env: serverEnv, encoding: "utf8" });
  fs.writeFileSync(path.join(runDir, "build.log"), `${build.stdout}${build.stderr}`);
  if (build.status !== 0) fail(`next build failed (exit ${build.status}); see ${path.join(runDir, "build.log")}.`);

  await withDb(async (client) => {
    await client.query("drop schema if exists drizzle cascade");
    await client.query("drop schema if exists public cascade");
    await client.query("create schema public");
  });
  fs.appendFileSync(setupLog, `Reset ${VERIFY_DB} (schemas public and drizzle dropped).\n`);
  runTsx("src/infrastructure/db/migrate.ts", [], databaseUrl, setupLog);
  const seedOut = runTsx("src/infrastructure/db/seed.ts", [state], databaseUrl, setupLog);

  const serverLog = fs.openSync(path.join(runDir, "server.log"), "a");
  const child = spawn(
    process.execPath,
    [next, "start", "--port", String(PORT), "--hostname", HOST],
    {
      cwd: ROOT,
      env: serverEnv,
      detached: true,
      windowsHide: true,
      stdio: ["ignore", serverLog, serverLog],
    },
  );
  child.unref();
  const instance = {
    pid: child.pid,
    url: BASE_URL,
    runId,
    runDir,
    commit: git(["rev-parse", "--short", "HEAD"], ROOT),
    builtAt,
    seedState: state,
    startedAt: new Date().toISOString(),
  };
  fs.writeFileSync(INSTANCE_FILE, `${JSON.stringify(instance, null, 2)}\n`);

  const deadline = Date.now() + READY_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (!isAlive(child.pid)) fail(`next start exited during startup; see ${path.join(runDir, "server.log")}.`);
    const page = await fetchPage("/beranda");
    if (page.status === 200 && page.body.includes("PINTAR-STAT")) {
      console.log(JSON.stringify({ status: "ready", ...instance, seed: seedOut.split("\n").pop() }, null, 2));
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 2_000));
  }
  fail(`/beranda was not usable within ${READY_TIMEOUT_MS / 1000}s; run down, then read ${path.join(runDir, "server.log")}.`);
}

async function doctor() {
  const instance = readInstance();
  if (!instance) fail("no instance started; run up.");
  const checks = [];
  const check = (name, ok, detail) => checks.push({ name, ok, detail });

  check("process", isAlive(instance.pid), `pid ${instance.pid}`);
  const listener = listenerPid(PORT);
  check(
    "port owned by this run",
    Boolean(listener) && isDescendantOf(listener, instance.pid),
    listener ? `port ${PORT} held by pid ${listener}` : `nothing listens on ${PORT}`,
  );
  const newer = editedSince(instance.builtAt);
  check("build is current", newer.length === 0, newer.length ? `edited after the build, run down then up: ${newer.join(", ")}` : `built at ${instance.commit}`);
  const page = await fetchPage("/beranda");
  check("app usable", page.status === 200 && page.body.includes("PINTAR-STAT"), `GET /beranda -> ${page.status}`);
  try {
    const row = await withDb(async (client) => {
      const { rows } = await client.query(
        "select current_database() as db, (select count(*)::int from users) as users, " +
          "(select count(*)::int from users where email = $1) as dev_user",
        [DEV_USER_EMAIL],
      );
      return rows[0];
    });
    check("database", row.dev_user === 1, `${row.db}: ${row.users} users, dev account present: ${row.dev_user === 1}`);
  } catch (error) {
    check("database", false, error.message);
  }

  const ok = checks.every((c) => c.ok);
  console.log(JSON.stringify({ ok, url: instance.url, runId: instance.runId, evidence: instance.runDir, checks }, null, 2));
  if (!ok) process.exit(1);
}

async function db(args) {
  const sql = args[0];
  if (!sql) fail('usage: db "<read-only SQL>"');
  const rows = await withDb(async (client) => {
    await client.query("begin read only");
    try {
      return (await client.query(sql)).rows;
    } finally {
      await client.query("rollback");
    }
  });
  console.log(JSON.stringify(rows, null, 2));
}

async function drive(args) {
  const journeyPath = args[0] && path.resolve(ROOT, args[0]);
  if (!journeyPath || !fs.existsSync(journeyPath)) fail("usage: drive <journey.mjs> [--viewport desktop|mobile] [--headed]");
  const instance = readInstance();
  if (!instance || !isAlive(instance.pid)) fail("no live instance; run up, then doctor.");
  const viewportName = argValue(args, "--viewport", "desktop");
  if (!VIEWPORTS[viewportName]) fail(`unknown viewport ${viewportName}; use desktop or mobile.`);

  const feature = path.basename(journeyPath, path.extname(journeyPath));
  const outDir = path.join(instance.runDir, `${feature}-${viewportName}`);
  fs.mkdirSync(outDir, { recursive: true });
  const logFile = path.join(outDir, "journey.log");
  const log = (line) => {
    const stamped = `[${new Date().toISOString()}] ${line}`;
    fs.appendFileSync(logFile, `${stamped}\n`);
    console.log(stamped);
  };

  const { chromium, expect } = require("@playwright/test");
  const browser = await chromium.launch({ channel: "msedge", headless: !args.includes("--headed") });
  const context = await browser.newContext({ baseURL: instance.url, ...VIEWPORTS[viewportName] });
  const signIn = async (email, name) =>
    context.addCookies([{ ...(await sessionCookie(email, name)), url: instance.url, httpOnly: true }]);
  await signIn();
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  page.on("console", (msg) => msg.type() === "error" && consoleErrors.push(msg.text()));
  page.on("pageerror", (error) => pageErrors.push(error.message));

  let counter = 0;
  const artifacts = [];
  const next = (name, ext) => {
    counter += 1;
    const file = path.join(outDir, `${String(counter).padStart(2, "0")}-${name}.${ext}`);
    artifacts.push(path.relative(instance.runDir, file));
    return file;
  };
  const shot = async (name, options = {}) => page.screenshot({ path: next(name, "png"), fullPage: true, ...options });
  // Completes the summary card by trying every order of its words, and checks what holds for every card
  const fillCard = async () => {
    const card = page.locator(".ila-summary");
    const words = card.locator(".ila-bank button.ila-word");
    const onward = card.locator("a.ila-summary-next");
    await expect(words).toHaveCount(3);
    await page.waitForTimeout(2800); // the card is told first
    await expect(card.locator("button.ila-summary-next")).toBeDisabled();
    const wide = (what) =>
      card.locator(what).evaluateAll((all) =>
        all.filter((el) => {
          const text = document.createRange();
          text.selectNodeContents(el);
          return text.getBoundingClientRect().width > el.clientWidth;
        }).map((el) => el.textContent),
      );
    const height = () => card.evaluate((el) => el.offsetHeight);
    const before = await height();
    await shot("card-open", { fullPage: false });
    const names = await words.allTextContents();
    const gaps = await card.locator(".ila-gap").count();
    const orders = names.flatMap((a) => names.flatMap((b) => names.map((c) => [a, b, c]))).filter((order) => new Set(order).size === 3);
    for (const [misses, order] of orders.entries()) {
      if (misses === 3) {
        await card.getByRole("button", { name: "Beri petunjuk" }).click();
        await page.waitForTimeout(400);
        await shot("card-hint", { fullPage: false });
      }
      for (const name of order.slice(0, gaps)) await words.filter({ hasText: new RegExp(`^${name}$`) }).click();
      await expect(card.locator(".ila-gap button")).toHaveCount(gaps);
      const tooWide = await wide(".ila-word");
      expect(tooWide, "words that do not fit").toEqual([]);
      await expect.poll(async () => (await onward.count()) === 1 || (await words.count()) === 3).toBe(true);
      if (await onward.count()) {
        await page.waitForTimeout(900);
        expect(await height(), "the card keeps its height").toBe(before);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
        await shot("card-whole", { fullPage: false });
        const size = page.viewportSize();
        if (size.width < 500) {
          await page.setViewportSize({ width: 360, height: size.height });
          expect(await wide(".ila-gap"), "words that do not fit at 360 px").toEqual([]);
          expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
          await page.setViewportSize(size);
        }
        log(`card: whole after ${misses} misses: ${(await card.locator(".ila-summary-rule").innerText()).replace(/\s+/g, " ")}`);
        return;
      }
    }
    throw new Error("no order of the words completes the card");
  };
  const tools = {
    page,
    expect,
    fillCard,
    viewport: viewportName,
    signIn,
    signOut: () => context.clearCookies(),
    step: (text) => log(`step: ${text}`),
    shot,
    snap: async (name) => fs.writeFileSync(next(name, "aria.yml"), await page.locator("body").ariaSnapshot()),
    db: async (sql, params = []) =>
      withDb(async (client) => {
        await client.query("begin read only");
        try {
          const { rows } = await client.query(sql, params);
          log(`db: ${sql} -> ${JSON.stringify(rows)}`);
          return rows;
        } finally {
          await client.query("rollback");
        }
      }),
    // Preconditions of the Dataku journeys: the only write, to the dev account alone. Null is "nothing chosen yet".
    setDataku: async (dataku) =>
      withDb(async (client) => {
        await client.query("update users set dataku = $1::jsonb where email = $2", [dataku && JSON.stringify(dataku), DEV_USER_EMAIL]);
        log(`setDataku: ${JSON.stringify(dataku)}`);
      }),
    storedDataku: async () =>
      withDb(async (client) => (await client.query("select dataku from users where email = $1", [DEV_USER_EMAIL])).rows[0].dataku),
  };

  let error = null;
  log(`drive ${path.relative(ROOT, journeyPath)} on ${viewportName} against ${instance.url} (run ${instance.runId})`);
  try {
    const journey = (await import(pathToFileURL(journeyPath).href)).default;
    await journey(tools);
  } catch (caught) {
    error = caught;
    log(`FAILED: ${caught.message}`);
    await page.screenshot({ path: next("failure", "png"), fullPage: true }).catch(() => {});
  }
  await browser.close();

  const ok = !error && consoleErrors.length === 0 && pageErrors.length === 0;
  const result = { feature, viewport: viewportName, ok, error: error?.message ?? null, consoleErrors, pageErrors, artifacts };
  fs.writeFileSync(path.join(outDir, "result.json"), `${JSON.stringify(result, null, 2)}\n`);
  log(`result: ${ok ? "PASS" : "FAIL"}; evidence in ${outDir}`);
  if (!ok) process.exit(1);
}

// The Playwright suite, against the running instance and its disposable database.
async function e2e(args) {
  const instance = readInstance();
  if (!instance || !isAlive(instance.pid)) fail("no live instance; run up, then doctor.");
  const result = spawnSync(process.execPath, [path.join(ROOT, "node_modules/@playwright/test/cli.js"), "test", ...args], {
    cwd: ROOT,
    env: { ...process.env, DATABASE_URL: verifyDatabaseUrl() },
    stdio: "inherit",
  });
  process.exit(result.status ?? 1);
}

async function down() {
  const instance = readInstance();
  if (!instance) {
    console.log("verify-pintar-stat: no instance; nothing to stop.");
    return;
  }
  if (isAlive(instance.pid)) {
    spawnSync("taskkill", ["/PID", String(instance.pid), "/T", "/F"], { encoding: "utf8" });
  }
  const deadline = Date.now() + 15_000;
  while (Date.now() < deadline && listenerPid(PORT)) {
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  const stillListening = listenerPid(PORT);
  fs.rmSync(INSTANCE_FILE);
  console.log(
    JSON.stringify(
      {
        stopped: instance.pid,
        port: stillListening ? `still held by pid ${stillListening}` : "free",
        evidence: instance.runDir,
        evidenceKept: fs.existsSync(instance.runDir),
      },
      null,
      2,
    ),
  );
  if (stillListening) process.exit(1);
}

const [command, ...rest] = process.argv.slice(2);
const commands = { up, doctor, drive, e2e, db, down };
if (!commands[command]) fail("usage: control.mjs up|doctor|drive|e2e|db|down (see SKILL.md).");
await commands[command](rest);
