// The checks of the open change. Which ones apply follows from the changed files; what is unknown gets everything.
// "--quick" is for during the work; only the full run counts for a commit. Nothing here writes to Git.
"use strict";
const { spawn, spawnSync } = require("node:child_process");
const fs = require("node:fs");
const net = require("node:net");
const path = require("node:path");
const evidence = require("./evidence.cjs");
const { ROOT, changes, isScreen, isTest } = require("./repo.cjs");

const CONTROL = ".claude/skills/verify-pintar-stat/scripts/control.mjs";
const JOURNEYS = ".claude/skills/verify-pintar-stat/journeys";
const INSTANCE = path.join(ROOT, ".verify-instance.json");
const LOCK = path.join(ROOT, ".verify-runs", "qa.lock");

// Something outside the change is missing: not a verdict on the code
class Blocked extends Error {}

// Covered by the tests of the gate and the linters. Everything else that is not a journey gets the whole run.
const isHarness = (file) => /^(tools\/(ps-qa|env-guard\.js)|\.githooks-pintar\/|\.claude\/settings|\.agents\/)|^(eslint\.config\.mjs|\.gitignore|\.gitattributes)$/.test(file);
const isJourney = (file) => file.startsWith(`${JOURNEYS}/`);

const exists = (journey) => fs.existsSync(path.join(ROOT, JOURNEYS, `${journey}.mjs`));

// The journey that plays a changed file, or null when nobody can tell from its name
function journeyOf(file) {
  if (isJourney(file)) return path.basename(file, ".mjs");
  // The helper itself: any journey shows whether it still drives
  if (file === CONTROL) return "belajar";
  const langkah = /(?:langkah|kelas)-(\d)-(\d)\b/.exec(file);
  if (!langkah) return null;
  const name = langkah[0].endsWith("0-3") ? "sensus-survei-kompromin" : `langkah-${langkah[1]}-${langkah[2]}`;
  return exists(name) ? name : null;
}

// Each journey says in its first lines from which seed state it runs
function stateOf(journey) {
  const head = fs.readFileSync(path.join(ROOT, JOURNEYS, `${journey}.mjs`), "utf8").split("\n").slice(0, 8).join("\n");
  if (/`up` \((state )?new\)/.test(head)) return "new";
  return /`up --state ([\w-]+)`/.exec(head)?.[1] ?? "course-done";
}

function plan(files, named) {
  const app = files.filter((file) => !isHarness(file) && !isJourney(file));
  const built = app.filter((file) => !(file.startsWith("src/") && isTest(file)));
  const played = files.filter((file) => fs.existsSync(path.join(ROOT, file)) && !isTest(file));
  const found = played.map((file) => [file, journeyOf(file)]);
  const unclear = found.filter(([file, journey]) => isScreen(file) && !journey).map(([file]) => file);
  const wrong = named.filter((name) => !exists(name));
  let blocked = null;
  if (wrong.length) blocked = `no journey named ${wrong.join(", ")} in ${JOURNEYS}`;
  else if (unclear.length && !named.length) blocked = `name the journeys that show ${unclear.join(", ")}: verify --journey <name> [--journey <name>]`;
  return {
    blocked,
    harness: files.some(isHarness) || files.includes("package.json"),
    tests: app.length > 0,
    app: built.length > 0,
    journeys: [...new Set([...found.map(([, journey]) => journey).filter(Boolean), ...named])],
  };
}

function portOpen(port) {
  return new Promise((resolve) => {
    const socket = net.connect({ port, host: "127.0.0.1" });
    socket.setTimeout(3000);
    socket.once("connect", () => socket.destroy(resolve(true)));
    for (const event of ["error", "timeout"]) socket.once(event, () => socket.destroy(resolve(false)));
  });
}

function takeLock() {
  fs.mkdirSync(path.dirname(LOCK), { recursive: true });
  if (fs.existsSync(LOCK)) {
    const alive = fs.readFileSync(LOCK, "utf8").trim().split("\n").filter((pid) => {
      try {
        return process.kill(Number(pid), 0);
      } catch {
        return false;
      }
    });
    if (alive.length) throw new Blocked(`another verification runs (pid ${alive.join(", ")}); they share the test database. If none of these is a verification, delete .verify-runs/qa.lock`);
    fs.rmSync(LOCK);
  }
  fs.writeFileSync(LOCK, `${process.pid}\n`, { flag: "wx" });
}

const holdsLock = () => fs.existsSync(LOCK) && fs.readFileSync(LOCK, "utf8").startsWith(`${process.pid}\n`);

async function verify(args) {
  const quick = args.includes("--quick");
  const named = args.flatMap((arg, i) => (args[i - 1] === "--journey" ? [arg] : []));
  const change = changes();
  if (!change.files.length) {
    const markers = spawnSync("git", ["diff", "--check", "HEAD"], { cwd: ROOT, encoding: "utf8" }).stdout
      .split("\n").filter((line) => line.includes("conflict marker"));
    if (markers.length) throw new Error(markers.join("\n"));
    console.log("No changed code; documents hold no conflict markers. Nothing else applies.");
    return 0;
  }

  const folder = path.join(ROOT, ".verify-runs", `qa-${new Date().toISOString().replace(/[:.]/g, "-")}`);
  fs.mkdirSync(folder, { recursive: true });
  const steps = [];
  const running = new Set();
  let stopped = null;

  const report = (ok, note) => {
    fs.writeFileSync(path.join(folder, "summary.json"), `${JSON.stringify({ revision: change.revision, quick, ok, note, files: change.files, steps }, null, 2)}\n`);
  };
  const conclude = (ok, note) => {
    report(ok, note);
    if (!quick) evidence.record(change.revision, "checks", { ok, note, base: change.base, actor: "verify", environment: evidence.environment() });
  };

  // One command to its end; its output goes to a file, and the tail of it to the screen when it fails
  const run = (name, command) => new Promise((resolve, reject) => {
    if (stopped) return reject(stopped);
    const started = Date.now();
    const log = path.join(folder, `${name.replace(/[^\w.-]+/g, "-")}.log`);
    const child = spawn(command, { cwd: ROOT, shell: true, windowsHide: true, stdio: ["ignore", "pipe", "pipe"] });
    running.add(child);
    // A killed verifier leaves its commands running; they keep the lock
    if (holdsLock()) fs.appendFileSync(LOCK, `${child.pid}\n`);
    const output = [];
    for (const stream of [child.stdout, child.stderr]) stream.on("data", (data) => output.push(data));
    child.on("error", reject);
    child.on("close", (exit, signal) => {
      running.delete(child);
      const text = Buffer.concat(output).toString("utf8");
      fs.writeFileSync(log, text);
      const seconds = Math.round((Date.now() - started) / 100) / 10;
      steps.push({ name, command, exit, signal, seconds, log: path.relative(ROOT, log) });
      console.log(`${exit === 0 ? "pass" : "FAIL"}  ${name}  (${seconds} s)`);
      if (exit === 0) return resolve();
      console.log(text.split("\n").slice(-30).join("\n"));
      return reject(stopped ?? new Error(`${name} ended with ${signal ?? `exit ${exit}`}; see ${path.relative(ROOT, log)}`));
    });
  });
  // Waits for all, so that nothing still runs when the first failure is reported
  const together = async (commands) => {
    const results = await Promise.allSettled(commands.map(([name, command]) => run(name, command)));
    const failed = results.filter((result) => result.status === "rejected").map((result) => result.reason);
    if (failed.length) throw failed.length === 1 ? failed[0] : new Error(failed.map((error) => error.message).join("; "));
  };

  // A server this run starts is always stopped by it, also after a failure or an interruption
  const withServer = async (state, name, work) => {
    if (fs.existsSync(INSTANCE)) throw new Blocked("a verification instance already runs; stop it with control.mjs down");
    try {
      await run(`up-${name}`, `node ${CONTROL} up --state ${state}`);
      await run(`doctor-${name}`, `node ${CONTROL} doctor`);
      await work();
    } finally {
      const down = fs.existsSync(INSTANCE) ? spawnSync(process.execPath, [CONTROL, "down"], { cwd: ROOT, encoding: "utf8" }) : { status: 0 };
      if (down.status !== 0) stopped ??= new Error(`the server on port 3100 did not stop: ${down.stdout}${down.stderr}`);
    }
    if (stopped) throw stopped;
  };

  const interrupt = (signal) => {
    stopped = new Error(`interrupted by ${signal}`);
    for (const child of running) {
      if (process.platform === "win32") spawnSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], { stdio: "ignore" });
      else child.kill("SIGTERM");
    }
  };
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP", "SIGBREAK"]) process.on(signal, interrupt);

  try {
    const applies = plan(change.files, named);
    if (!quick && applies.blocked) throw new Blocked(applies.blocked);
    console.log(`Revision ${change.revision}`);
    console.log(`Applies: type-check, lint, oxlint${applies.harness ? ", harness tests" : ""}${quick ? "" : [
      applies.tests ? ", unit and integration tests" : "",
      applies.app ? ", build, E2E" : "",
      applies.journeys.length ? `, journeys at both viewports: ${applies.journeys.join(", ")}` : "",
    ].join("")}`);
    if (!quick) {
      takeLock();
      if ((applies.tests || applies.app || applies.journeys.length) && !(await portOpen(5432))) {
        throw new Blocked("PostgreSQL does not answer on localhost:5432");
      }
      if (fs.existsSync(INSTANCE)) throw new Blocked("a verification instance runs, and the integration tests empty its database; stop it with control.mjs down");
      // Until the end is written, this revision counts as not checked, whatever kills the run
      evidence.record(change.revision, "checks", { ok: false, base: change.base, actor: "verify" });
    }

    await together([
      ["type-check", "npm run type-check"],
      ["lint", "npm run lint"],
      ["oxlint", "npm run lint:oxlint"],
      ...(applies.harness ? [["harness", "npm run test:harness"]] : []),
    ]);
    if (!quick && applies.tests) await run("tests", "npm test");
    if (!quick && applies.app) await withServer("new", "e2e", () => run("e2e", `node ${CONTROL} e2e`));
    for (const journey of quick ? [] : applies.journeys) {
      for (const viewport of ["desktop", "mobile"]) {
        const name = `${journey}-${viewport}`;
        await withServer(stateOf(journey), name, () => run(name, `node ${CONTROL} drive ${JOURNEYS}/${journey}.mjs --viewport ${viewport}`));
      }
    }
    if (changes().revision !== change.revision) throw new Error("the code changed while the checks ran; run them again");
    conclude(true);
  } catch (error) {
    // Blocked says nothing about the code, so it leaves the results as they are
    if (error instanceof Blocked) {
      report(false, `blocked: ${error.message}`);
      console.error(`BLOCKED: ${error.message}`);
      return 2;
    }
    conclude(false, error.message);
    console.error(`FAILED: ${error.message}`);
    return 1;
  } finally {
    if (holdsLock()) fs.rmSync(LOCK);
  }
  if (quick) console.log("Quick check passed. This is not the final check: run node tools/ps-qa.cjs verify before a commit.");
  else console.log(`All checks passed. Evidence: ${path.relative(ROOT, folder)}. Still open: ${evidence.missing(change).join(", ") || "nothing"}`);
  return 0;
}

module.exports = { plan, stateOf, verify };
