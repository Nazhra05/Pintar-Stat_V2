// Throwaway repositories with a local bare remote. The clients are played by payloads in the shape both really
// send (recorded on 2026-12-31); Git and its hooks are real, npm scripts are stand-ins.
"use strict";
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { after } = require("node:test");

const SOURCE = path.resolve(__dirname, "..", "..", "..");
// A space in the path, and on Windows also the short form of the temporary folder
const TEMP = fs.mkdtempSync(path.join(os.tmpdir(), "ps qa-"));
const env = { ...process.env, GIT_CONFIG_GLOBAL: path.join(TEMP, "none"), GIT_CONFIG_NOSYSTEM: "1", HOME: TEMP, USERPROFILE: TEMP };
for (const name of Object.keys(env)) if (/^GIT_(DIR|INDEX_FILE|WORK_TREE|PREFIX)$/.test(name)) delete env[name];
after(() => fs.rmSync(TEMP, { recursive: true, force: true, maxRetries: 5 }));

const SKILLS = ["deslop", "impeccable", "emil-design-eng", "interactive-learning-architect", "thermo-nuclear-code-quality-review", "better-interface"];
const UID = (n) => `00000000-0000-4000-8000-00000000000${n}`;

function repository(name) {
  const root = path.join(TEMP, name);
  const run = (exe, args, input, more) => {
    const result = spawnSync(exe, args, { cwd: root, env: { ...env, ...more }, input, encoding: "utf8" });
    return { code: result.status, text: result.stdout + result.stderr, out: result.stdout };
  };
  const ok = (exe, args, input) => {
    const result = run(exe, args, input);
    assert.equal(result.code, 0, `${exe} ${args.join(" ")}\n${result.text}`);
    return result.out;
  };
  const write = (file, text) => {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), text);
  };
  const git = (...args) => ok("git", args);
  const qa = (...args) => run(process.execPath, ["tools/ps-qa.cjs", ...args]);
  const status = () => JSON.parse(qa("status").out);

  fs.mkdirSync(root);
  git("init", "-q", "-b", "main");
  for (const [key, value] of [["user.name", "Test"], ["user.email", "test@example.invalid"], ["core.autocrlf", "true"]]) git("config", key, value);
  git("init", "-q", "--bare", `${root}-remote`);
  git("remote", "add", "origin", `${root}-remote`);
  fs.cpSync(path.join(SOURCE, "tools/ps-qa"), path.join(root, "tools/ps-qa"), { recursive: true });
  fs.copyFileSync(path.join(SOURCE, "tools/ps-qa.cjs"), path.join(root, "tools/ps-qa.cjs"));
  fs.cpSync(path.join(SOURCE, ".githooks-pintar"), path.join(root, ".githooks-pintar"), { recursive: true });
  for (const skill of SKILLS) write(`.claude/skills/${skill}/SKILL.md`, `---\nname: ${skill}\ndescription: Fixture\n---\n\nText of the fixture.\n`);
  write(".gitignore", ".verify-runs/\n.verify-instance.json\n");
  const pass = 'node -e "0"';
  write("package.json", JSON.stringify({ name: "fixture", scripts: { "type-check": pass, lint: "node lint.cjs", "lint:oxlint": pass, "test:harness": pass, test: pass } }));
  write("lint.cjs", 'const bad = require("node:fs").readFileSync("tools/helper.cjs", "utf8").includes("BAD");\nif (process.env.SLOW) require("node:fs").writeFileSync(".verify-runs/lint.pid", String(process.pid));\nsetTimeout(() => process.exit(bad ? 1 : 0), process.env.SLOW ? 60000 : 0);\n');
  write("tools/helper.cjs", "module.exports = 0;\n");
  // Stands in for the helper that builds and serves the app
  write(".claude/skills/verify-pintar-stat/scripts/control.mjs", `import fs from "node:fs";
const [action] = process.argv.slice(2);
if (action === "up") fs.writeFileSync(".verify-instance.json", "{}");
if (action === "down") fs.rmSync(".verify-instance.json");
process.exit(process.env.FAILS === action ? 1 : 0);
`);
  write("src/domain/account/login.ts", "export const allowed = false;\n");
  write("src/components/card.tsx", `${Array.from({ length: 60 }, (_, i) => `// line ${i}`).join("\n")}\n`);
  write("src/components/card.test.ts", `${Array.from({ length: 60 }, (_, i) => `// test ${i}`).join("\n")}\n`);
  write("src/app/profil/page.tsx", "// asks who is signed in\n");
  write("src/components/langkah/ila/shell.tsx", "// shared by every Langkah\n");
  write("README.md", "# Fixture\n");
  git("add", ".");
  git("commit", "-q", "-m", "base");
  git("push", "-q", "origin", "main");
  assert.equal(JSON.parse(qa("install").out).on, true);
  return { root, run, ok, write, git, qa, status };
}

// One agent as its client reports it; subagents of Antigravity get their type from the call that starts them
function agent(repo, client, id, role) {
  const claude = client === "claude";
  const child = role !== "main";
  const hook = (event, fields) => {
    const common = claude
      ? { hook_event_name: event, session_id: UID(0), cwd: repo.root, ...(child ? { agent_id: id, agent_type: role } : {}) }
      : { hookEventName: event, conversationId: child ? id : UID(0), rootConversationId: UID(0), cwd: repo.root, workspacePaths: [repo.root] };
    return JSON.parse(repo.ok(process.execPath, ["tools/ps-qa.cjs", client], JSON.stringify({ ...common, ...fields })));
  };
  const tool = (event, name, args, result, error) =>
    hook(event, claude
      ? { tool_name: name, tool_input: args, tool_use_id: `${id}-call`, ...(result === undefined ? {} : { tool_response: result }) }
      : { toolCall: { name, args, id: `${id}-call` }, stepIdx: 1, ...(result === undefined ? {} : { result, error: error ?? "" }) });
  const denied = (answer) => (claude ? answer.hookSpecificOutput?.permissionDecisionReason : answer.decision === "deny" ? answer.reason : undefined);
  const editArgs = (file, before, text) => {
    const full = path.join(repo.root, file);
    return claude ? { file_path: full, old_string: before, new_string: text } : { Path: full, Target: before, Replacement: text };
  };
  const names = claude ? { edit: "Edit", shell: "Bash", read: "Read" } : { edit: "edit_file", shell: "run_command", read: "read_file" };
  const self = {
    hook,
    mayEdit: (file, before = "a", text = "b") => denied(tool("PreToolUse", names.edit, editArgs(file, before, text))) ?? "yes",
    edit(file, text) {
      assert.equal(self.mayEdit(file), "yes");
      repo.write(file, text);
      tool("PostToolUse", names.edit, editArgs(file, "a", "b"), claude ? { type: "update" } : "Made 1 replacement");
    },
    mayRun: (command) => denied(tool("PreToolUse", names.shell, claude ? { command } : { CommandLine: command })) ?? "yes",
    // Runs the command for real between the two hooks
    shell(command) {
      const refusal = self.mayRun(command);
      if (refusal !== "yes") return refusal;
      const [exe, ...args] = [...command.matchAll(/"([^"]*)"|(\S+)/g)].map((m) => m[1] ?? m[2]);
      const { text, code } = repo.run(exe === "node" ? process.execPath : exe, args);
      const args2 = claude ? { command } : { CommandLine: command };
      const event = claude && code ? "PostToolUseFailure" : "PostToolUse";
      return tool(event, names.shell, args2, claude ? { stdout: text, stderr: "" } : `Command exited with code ${code}.\n\nCommand output:\n${text}`);
    },
    load(skill) {
      if (claude) return tool("PostToolUse", "Skill", { skill }, { success: true, commandName: skill });
      return self.read(`.claude/skills/${skill}/SKILL.md`);
    },
    read(file, cut = false) {
      const full = path.isAbsolute(file) ? file : path.join(repo.root, file);
      const lines = fs.readFileSync(full, "utf8").split("\n");
      const shown = cut ? lines.length - 1 : lines.length;
      return tool("PostToolUse", names.read, claude ? { file_path: full } : { Path: full }, claude
        ? { type: "text", file: { filePath: full, content: "", startLine: 1, numLines: shown, totalLines: lines.length } }
        : `Showing lines 1-${shown} of ${lines.length}\n${lines.slice(0, shown).join("\n")}`);
    },
    start: (childId, type) => tool("PostToolUse", "invoke_subagent", { Prompt: "p", Role: "r", TypeName: type }, `Created the following subagent:\n{\n  "conversationId": "${childId}"\n}`),
    inspect: (since) => self.shell(`node tools/ps-qa.cjs inspect${since ? ` --since ${since}` : ""}`),
    // "finding block", "finding note" or "closed F1"
    note: (what, note) => self.shell(`node tools/ps-qa.cjs record ${what} ${repo.status().revision} "${note}"`),
    mayStart: (type) => denied(tool("PreToolUse", claude ? "Agent" : "invoke_subagent", claude ? { subagent_type: type } : { TypeName: type })) ?? "yes",
    record(kind, verdict = "pass", note = undefined) {
      const { files, revision } = repo.status();
      return self.shell(`node tools/ps-qa.cjs record ${kind} ${verdict} ${revision} "${note ?? `${files[0]}:1 looked at the condition and its callers`}"`);
    },
    stop: (more = {}) => hook(claude ? (child ? "SubagentStop" : "Stop") : "Stop", claude
      ? { stop_hook_active: false, last_assistant_message: "Finished.", background_tasks: [], ...more }
      : { terminationReason: "NO_TOOL_CALL", fullyIdle: true, continuationActive: false, ...more }),
  };
  return self;
}

function team(name, client) {
  const repo = repository(name);
  const main = agent(repo, client, UID(0), "main");
  const member = (n, role) => {
    if (client === "ag") main.start(UID(n), role);
    return agent(repo, client, UID(n), role);
  };
  return { repo, main, member };
}

const review = (reviewer, kind, skill) => {
  reviewer.load(skill);
  reviewer.inspect();
  return reviewer.record(kind);
};
const THERMO = SKILLS[4];

module.exports = { SKILLS, THERMO, UID, agent, env, repository, review, team };
