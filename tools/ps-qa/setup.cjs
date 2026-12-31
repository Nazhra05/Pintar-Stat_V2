// The switch of the gate for this checkout: one local Git setting. The hooks of Git, Claude Code and Antigravity are
// files of the repository and do nothing while it is off.
"use strict";
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const { ROOT, check, git } = require("./repo.cjs");

const FOLDER = ".githooks-pintar";

const hooksPath = () => spawnSync("git", ["config", "--get", "core.hooksPath"], { cwd: ROOT, encoding: "utf8" }).stdout.trim();

// Read from the file where possible: every client hook asks, and a Git call costs 70 ms on Windows
function isOn() {
  const config = path.join(ROOT, ".git", "config");
  if (!fs.existsSync(config)) return hooksPath() === FOLDER;
  return /^\s*hooksPath\s*=\s*\.githooks-pintar\s*$/im.test(fs.readFileSync(config, "utf8"));
}

function status() {
  const calls = (file) => fs.existsSync(path.join(ROOT, file)) && fs.readFileSync(path.join(ROOT, file), "utf8").includes("ps-qa.cjs");
  return { on: isOn(), claude: calls(".claude/settings.json"), antigravity: calls(".agents/hooks.json") };
}

function install() {
  const current = hooksPath();
  check(!current || current === FOLDER, `core.hooksPath is ${current}. Those hooks stay; join them by hand.`);
  const old = path.resolve(ROOT, git(["rev-parse", "--git-path", "hooks"]).trim());
  const active = current || !fs.existsSync(old) ? [] : fs.readdirSync(old).filter((name) => !name.endsWith(".sample"));
  check(!active.length, `Git hooks are active already: ${active.join(", ")}. They stay; join them by hand.`);
  git(["config", "--local", "core.hooksPath", FOLDER]);
  return status();
}

function uninstall() {
  if (isOn()) git(["config", "--local", "--unset", "core.hooksPath"]);
  return status();
}

module.exports = { install, isOn, status, uninstall };
