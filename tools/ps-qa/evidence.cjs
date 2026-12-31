// Evidence on this machine, inside the Git folder: never part of a diff, and gone with the checkout.
// Every fact is its own file that is written once, so hooks that run at the same time cannot lose each other's work.
"use strict";
const { randomUUID } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { ROOT, git, sha } = require("./repo.cjs");

const dotGit = path.join(ROOT, ".git");
const STORE = fs.statSync(dotGit).isDirectory()
  ? path.join(dotGit, "ps-qa")
  : path.resolve(ROOT, git(["rev-parse", "--git-path", "ps-qa"]).trim());

const at = (...parts) => path.join(STORE, ...parts);

function write(parts, data = {}) {
  const file = `${at(...parts)}.json`;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temporary = `${file}.${randomUUID()}`;
  fs.writeFileSync(temporary, JSON.stringify({ time: Date.now(), ...data }), { mode: 0o600 });
  try {
    fs.renameSync(temporary, file);
  } catch (error) {
    // Windows refuses to replace a file that another hook is reading; that hook wrote the same fact
    fs.rmSync(temporary);
    if (!fs.existsSync(file)) throw error;
  }
}

// Stores under the first free number, also when several hooks do so at once
function add(parts, letter, data) {
  fs.mkdirSync(at(...parts), { recursive: true });
  for (let number = 1; ; number += 1) {
    try {
      fs.writeFileSync(`${at(...parts, letter + number)}.json`, JSON.stringify({ time: Date.now(), id: letter + number, ...data }), { flag: "wx", mode: 0o600 });
      return letter + number;
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
    }
  }
}

function read(...parts) {
  const file = `${at(...parts)}.json`;
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null;
}

function take(...parts) {
  const data = read(...parts);
  fs.rmSync(`${at(...parts)}.json`, { force: true });
  return data;
}

function list(...parts) {
  if (!fs.existsSync(at(...parts))) return [];
  return fs.readdirSync(at(...parts))
    .filter((name) => name.endsWith(".json"))
    .map((name) => read(...parts, name.slice(0, -".json".length)))
    .sort((a, b) => a.time - b.time);
}

// Results are only added, so an earlier failure stays readable.
function record(revision, kind, result) {
  write(["proof", revision, kind, randomUUID()], result);
  if (!result.ok && result.note) write(["failures", result.base, randomUUID()], { kind, revision, note: result.note });
}

// What the checks ran with, besides the code: another Node or another npm install makes them stale
function environment() {
  const installed = path.join(ROOT, "node_modules", ".package-lock.json");
  return sha([process.version, fs.existsSync(installed) ? fs.readFileSync(installed, "utf8") : ""]);
}

// A review passes when somebody approved this revision and nobody's last word on it is a failure.
// Checks are one actor, so there the last run counts.
function passes(revision, kind) {
  const last = new Map(list("proof", revision, kind).map((result) => [result.actor, result.ok]));
  return last.size > 0 && [...last.values()].every(Boolean);
}

// Findings of a task with their state. Only a reviewer closes one.
const findings = (base) => list("findings", base).map((finding) => ({ ...finding, closed: read("closed", base, finding.id)?.note ?? null }));
const openFindings = (base) => findings(base).filter(({ severity, closed }) => severity === "block" && !closed);

const lacking = (change) => [
  ...change.needs.filter((kind) => !passes(change.revision, kind)),
  // Also when the change has become small since: only a reviewer closes a finding
  ...(change.files.length ? openFindings(change.base).map(({ id }) => id) : []),
];

// For work that is still open; a commit that is pushed later keeps the environment it was checked with
function missing(change) {
  const last = list("proof", change.revision, "checks").at(-1);
  const stale = last?.ok && last.environment !== environment();
  return [...lacking(change), ...(stale ? ["checks"] : [])];
}

module.exports = { STORE, add, environment, findings, lacking, list, missing, openFindings, passes, read, record, take, write };
