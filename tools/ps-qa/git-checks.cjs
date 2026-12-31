// What Git itself refuses, whoever types the command. A commit is compared by content with what was reviewed and
// checked, so a mixed working tree cannot vouch for something else in the index.
"use strict";
const { spawnSync } = require("node:child_process");
const evidence = require("./evidence.cjs");
const { ROOT, changes, check, commitChanges, git, isSecret, nul } = require("./repo.cjs");

const ZERO = /^0+$/;
const WAY_OUT = "To review it as one change: git reset --soft <commit before it>, then the reviews, verify and a new commit. No work is lost.";

function preCommit() {
  const secrets = nul(git(["diff", "--cached", "--name-only", "--diff-filter=d", "-z"])).filter(isSecret);
  check(!secrets.length, `Secret files are staged: ${secrets.join(", ")}`);
  const markers = spawnSync("git", ["diff", "--cached", "--check"], { cwd: ROOT, encoding: "utf8" }).stdout
    .split("\n").filter((line) => line.includes("conflict marker"));
  check(!markers.length, `Conflict markers are staged:\n${markers.join("\n")}`);

  const staged = changes("index");
  const open = evidence.missing(staged);
  if (!open.length) return;
  const tree = changes();
  const differs = tree.revision !== staged.revision
    ? "\nWhat is staged is not what lies in the working tree, and only the working tree is checked. Stage the complete change, or set other work aside yourself; nothing was staged or changed for you."
    : "";
  throw new Error(`This commit still needs: ${open.join(", ")}. See node tools/ps-qa.cjs status and tools/PS-QA.md.${differs}`);
}

function prePush(lines) {
  for (const line of lines) {
    const [, local, target, remote] = line.split(/\s+/);
    if (target !== "refs/heads/main") {
      process.stderr.write(`PINTAR-STAT: ${target} is not main and was not checked.\n`);
      continue;
    }
    check(!ZERO.test(local), "Deleting main is not something this check allows.");
    check(!ZERO.test(remote), "main does not exist on that remote yet, so there is nothing to compare with. The owner decides about a first push.");
    check(spawnSync("git", ["cat-file", "-e", `${remote}^{commit}`], { cwd: ROOT }).status === 0, "The remote has commits that are not here. Fetch and look at them first.");
    check(spawnSync("git", ["merge-base", "--is-ancestor", remote, local], { cwd: ROOT }).status === 0, "This push would rewrite main.");
    for (const commit of git(["rev-list", "--reverse", `${remote}..${local}`]).split("\n").filter(Boolean)) {
      const parents = git(["show", "-s", "--format=%P", commit]).trim().split(" ");
      check(parents.length === 1, `${commit.slice(0, 9)} is a merge; its result was not reviewed as one change. ${WAY_OUT}`);
      const open = evidence.lacking(commitChanges(commit, parents[0]));
      check(!open.length, `${commit.slice(0, 9)} was not verified on this machine: ${open.join(", ")}. An amended, rebased or copied commit is a new change. ${WAY_OUT}`);
    }
  }
}

module.exports = { preCommit, prePush };
