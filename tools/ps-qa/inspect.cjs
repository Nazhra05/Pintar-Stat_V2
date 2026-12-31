// The change as numbered pages, small enough that a client does not cut them: all of it, or only what is different
// from a revision that was reviewed before. A review counts only when every page was shown.
"use strict";
const { randomUUID } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const evidence = require("./evidence.cjs");
const { check, git, isAsset, isDocument, isSecret, nul } = require("./repo.cjs");

const PAGE = 16_000;
// Written by npm and drizzle-kit; the name is enough
const isGenerated = (file) => /(^|\/)package-lock\.json$|^drizzle\/meta\//.test(file);

// The working tree as a Git tree, so that a later revision can be compared with it. Made in a copy of the index: what
// is staged, the branches and the history stay as they are. Git throws the unused objects away after some weeks.
function snapshot(change) {
  const index = path.join(evidence.STORE, `index-${randomUUID()}`);
  fs.mkdirSync(evidence.STORE, { recursive: true });
  fs.copyFileSync(path.join(path.dirname(evidence.STORE), "index"), index);
  const env = { GIT_INDEX_FILE: index };
  git(["add", "--all"], undefined, env);
  const tree = git(["write-tree"], undefined, env).trim();
  fs.rmSync(index);
  evidence.write(["revisions", change.revision], { base: change.base, tree });
  return tree;
}

function difference(from, to) {
  const files = nul(git(["diff", "--name-only", "-z", "--no-renames", from, to])).filter((file) => !isDocument(file));
  const shown = files.filter((file) => !isGenerated(file) && !isSecret(file) && !isAsset(file));
  return [
    ...files.filter((file) => !shown.includes(file)).map((file) => `not shown, look at it yourself: ${file}\n`),
    shown.length ? git(["diff", "--no-ext-diff", "--no-textconv", "--no-color", "--no-renames", from, to, "--", ...shown]) : "",
  ].join("");
}

// Whole lines, so that no character is cut in two
function chunks(whole) {
  const parts = [""];
  for (const line of whole.split(/(?<=\n)/)) {
    if (parts.at(-1) && parts.at(-1).length + line.length > PAGE) parts.push("");
    parts.push(parts.pop() + line);
  }
  return parts;
}

// Refuses a comparison that would hide too much: another starting point, or most of the change rewritten
function text(change, since) {
  const tree = snapshot(change);
  const whole = difference("HEAD", tree);
  if (!since) return whole;
  check(since !== change.revision, "That revision is the current one. Read the whole change: node tools/ps-qa.cjs inspect");
  const earlier = evidence.read("revisions", since);
  check(earlier?.base === change.base, "That revision is not part of this task. Read the whole change: node tools/ps-qa.cjs inspect");
  const part = difference(earlier.tree, tree);
  check(part.length <= whole.length / 2, "Too much is different since then. Read the whole change: node tools/ps-qa.cjs inspect");
  return part;
}

// Where the next review goes on: the last one of each kind, and the findings that are open
function leftOver(change) {
  return [
    ...["code", "ui"].map((kind) => [kind, evidence.read("reviewed", change.base, kind)?.revision])
      .filter(([, revision]) => revision && revision !== change.revision)
      .map(([kind, revision]) => `last ${kind} review: ${revision}. Only what is different since: node tools/ps-qa.cjs inspect --since ${revision}`),
    ...evidence.openFindings(change.base).map(({ id, note }) => `open ${id}: ${note}`),
  ];
}

function pages(change, since) {
  const parts = chunks(text(change, since));
  return parts.map((part, i) => [
    `Revision ${change.revision}${since ? ` since ${since}` : ""}, page ${i + 1} of ${parts.length}`,
    ...(i === 0 ? [`Changed code (${change.files.length}): ${change.files.join(", ") || "none"}`, ...leftOver(change)] : []),
    part,
    `---- end of page ${i + 1} of ${parts.length}`,
  ].join("\n"));
}

module.exports = { leftOver, pages };
