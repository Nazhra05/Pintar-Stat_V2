#!/usr/bin/env node
// Quality gate of PINTAR-STAT for Claude Code, Antigravity and Git. How to use it: tools/PS-QA.md
"use strict";
const fs = require("node:fs");

const [command, ...args] = process.argv.slice(2);
const print = (data) => console.log(typeof data === "string" ? data : JSON.stringify(data, null, 2));
const input = () => fs.readFileSync(0, "utf8");

// When the gate itself is broken, edits stop except the ones that repair it
function brokenGate(client, text, error) {
  const edits = /"(Edit|Write|MultiEdit|NotebookEdit|edit_file|write_file)"/.test(text) && /"PreToolUse"/.test(text);
  if (!edits || /tools[\\/]+ps-qa/.test(text)) return {};
  const reason = `The gate of PINTAR-STAT does not run (${error.message.split("\n")[0]}). Repair tools/ps-qa first.`;
  return client === "ag"
    ? { decision: "deny", reason }
    : { hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: reason } };
}

function clientHook(client) {
  const text = input();
  let answer;
  try {
    answer = require("./ps-qa/gate.cjs").hook(client, text);
  } catch (error) {
    answer = brokenGate(client, text, error);
  }
  console.log(JSON.stringify(answer));
}

function status() {
  const { changes } = require("./ps-qa/repo.cjs");
  const evidence = require("./ps-qa/evidence.cjs");
  const change = changes();
  const open = evidence.missing(change);
  return {
    ready: open.length === 0,
    open,
    revision: change.revision,
    files: change.files,
    findings: evidence.findings(change.base).map(({ id, severity, note, closed }) => ({ id, severity, note, closed })),
    results: change.needs.flatMap((kind) =>
      evidence.list("proof", change.revision, kind).map(({ time, ok, role, client, note }) =>
        ({ kind, ok, by: [client, role].filter(Boolean).join(" ") || "verify", note, time: new Date(time).toISOString() }))),
    earlierFailures: evidence.list("failures", change.base)
      .filter(({ revision }) => revision !== change.revision)
      .map(({ kind, note, time }) => ({ kind, note, time: new Date(time).toISOString(), closed: !open.includes(kind) })),
    setup: require("./ps-qa/setup.cjs").status(),
  };
}

const COMMANDS = {
  claude: () => clientHook("claude"),
  ag: () => clientHook("ag"),
  status: () => print(status()),
  inspect: () => {
    const at = args.indexOf("--since");
    const pages = require("./ps-qa/inspect.cjs").pages(require("./ps-qa/repo.cjs").changes(), at === -1 ? null : args[at + 1]);
    print(pages[Number(at === 0 ? 1 : args[0] ?? 1) - 1] ?? `There are ${pages.length} pages.`);
  },
  // Only echoes; the hook after the command stores the review, because only the client knows which agent ran it
  record: () => {
    const { changes, check } = require("./ps-qa/repo.cjs");
    const [kind, , revision] = args;
    check(revision === changes().revision, "This revision is not the current one.");
    print(`PS_QA_ACCEPTED ${revision} ${kind}. Check it with: node tools/ps-qa.cjs status`);
  },
  verify: async () => {
    process.exitCode = await require("./ps-qa/verify.cjs").verify(args);
  },
  "pre-commit": () => require("./ps-qa/git-checks.cjs").preCommit(),
  "pre-push": () => require("./ps-qa/git-checks.cjs").prePush(input().split(/\r?\n/).filter(Boolean)),
  install: () => print(require("./ps-qa/setup.cjs").install()),
  uninstall: () => print(require("./ps-qa/setup.cjs").uninstall()),
};

async function main() {
  if (!COMMANDS[command]) throw new Error("usage: node tools/ps-qa.cjs status | inspect [page] [--since <revision>] | record ... | verify [--quick] [--journey <name>] | install | uninstall");
  await COMMANDS[command]();
}

main().catch((error) => {
  console.error(`PINTAR-STAT: ${error.message}`);
  process.exitCode = 1;
});
