// The rules behind the client hooks. Claude Code and Antigravity each get a thin adapter that turns their payload
// into one kind of event and turns the answer back; the rules in between are the same for both.
"use strict";
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const evidence = require("./evidence.cjs");
const { leftOver, pages } = require("./inspect.cjs");
const { ROOT, changes, check, headBase, isAsset, isDocument, isLesson, isScreen, real, relative, sha } = require("./repo.cjs");
const { isOn } = require("./setup.cjs");
const { beyondReview, gateActions, gitRefusal, reads, writeTargets } = require("./shell.cjs");

const WRITERS = ["main", "worker", "designer", "tester"];
const REVIEW_SKILL = { code: "thermo-nuclear-code-quality-review", ui: "better-interface" };
const SKILLS = ["deslop", "impeccable", "emil-design-eng", "interactive-learning-architect", ...Object.values(REVIEW_SKILL)];
const SKILL_FOLDERS = [
  ...[".claude/skills", ".agents/skills"].map((folder) => path.join(ROOT, folder)),
  ...[".claude/skills", ".agents/skills", ".gemini/skills", ".gemini/config/skills"].map((folder) => path.join(os.homedir(), folder)),
];
const MOTION = /@keyframes|\banimation(-[a-z]+)?\s*:|\btransition(-[a-z]+)?\s*:|\b(animate|transition)(=|-[a-z[])|\bwhile(Hover|Tap|InView)=|from ["']motion/;
const HELP = "How it works: tools/PS-QA.md.";

const SIGN = /^node tools\/ps-qa\.cjs record (?:(self|code|ui) (pass|fail)|(finding) (block|note)|(closed) (F\d+)) ([a-f0-9]{64}) "([^"$`\\\r\n]{20,400})"$/;
const INSPECT = /^node tools\/ps-qa\.cjs inspect(?: (\d+))?(?: --since ([a-f0-9]{64}))?$/;

// ---- Adapters

function fromClaude(input) {
  const { tool_name: tool, tool_input: args = {}, tool_response: response } = input;
  const child = Boolean(input.agent_id);
  return {
    client: "claude",
    folder: input.cwd,
    event: input.hook_event_name,
    root: input.session_id,
    actor: input.agent_id ?? input.session_id,
    child,
    role: child ? input.agent_type : "main",
    call: input.tool_use_id,
    kind: { Edit: "write", Write: "write", MultiEdit: "write", NotebookEdit: "write", Bash: "shell", PowerShell: "shell", Agent: "dispatch" }[tool],
    file: args.file_path ?? args.notebook_path,
    command: args.command,
    edits: args.edits ?? [{ old_string: args.old_string, new_string: args.new_string ?? args.content ?? args.new_source }],
    output: typeof response === "string" ? response : response?.stdout ?? "",
    skill: tool === "Skill" && response?.success === true ? response.commandName : null,
    readWhole: tool === "Read" && response?.file?.startLine === 1 && response.file.numLines >= response.file.totalLines,
    starts: [args.subagent_type],
    spawned: [],
    // Work still runs in the background, or the turn ends with a question to the owner
    waiting: Boolean(input.background_tasks?.length) || /\?[^\n]*\s*$/.test(input.last_assistant_message ?? ""),
    continued: Boolean(input.stop_hook_active),
  };
}

const typesOf = (args) => (args.Subagents ?? [args]).map((spec) => spec.TypeName);

// Antigravity names the type of a subagent only in the call that starts it, so that call is remembered.
function spawnedBy(args, result) {
  const types = typesOf(args);
  const ids = [...String(result).matchAll(/"conversationId":\s*"([0-9a-f-]{36})"/g)].map((match) => match[1]);
  return ids.length === types.length ? ids.map((id, i) => ({ id, type: types[i] })) : [];
}

function fromAntigravity(input) {
  const { name: tool, args = {}, id } = input.toolCall ?? {};
  const actor = input.conversationId;
  const root = input.rootConversationId;
  const child = actor !== root;
  return {
    client: "ag",
    folder: input.cwd,
    event: input.hookEventName,
    root,
    actor,
    child,
    role: child ? evidence.read("children", sha(actor))?.type ?? "unknown" : "main",
    call: id ?? `${actor}-${input.stepIdx}`,
    kind: { edit_file: "write", write_file: "write", run_command: "shell", invoke_subagent: "dispatch" }[tool],
    file: args.Path,
    command: args.CommandLine,
    edits: [{ old_string: args.Target, new_string: args.Replacement ?? args.Content }],
    output: input.result ?? "",
    skill: null,
    readWhole: tool === "read_file" && !input.error && /^Showing lines 1-(\d+) of \1\s/.test(input.result ?? ""),
    starts: typesOf(args),
    spawned: tool === "invoke_subagent" && !input.error ? spawnedBy(args, input.result) : [],
    waiting: input.fullyIdle === false || !["NO_TOOL_CALL", undefined].includes(input.terminationReason),
    continued: Boolean(input.continuationActive),
  };
}

function toClaude(event, answer) {
  const specific = (fields) => ({ hookSpecificOutput: { hookEventName: event, ...fields } });
  if (answer.deny) return specific({ permissionDecision: "deny", permissionDecisionReason: answer.deny });
  if (answer.tell) return specific({ additionalContext: answer.tell });
  if (answer.goOn) return { decision: "block", reason: answer.goOn };
  return {};
}

function toAntigravity(event, answer) {
  if (answer.deny) return { decision: "deny", reason: answer.deny };
  if (answer.tell && event === "SessionStart") return { injectSteps: [{ systemMessage: { systemMessage: answer.tell } }] };
  if (answer.goOn) return { decision: "continue", reason: answer.goOn };
  return {};
}

// ---- What an agent has done, per task. A task ends with a commit of code, so the next one starts without evidence.

let base;
const task = () => (base ??= headBase());
const person = (e) => ["actors", sha([e.client, e.root, e.actor]), task()];
const session = (e) => ["sessions", sha([e.client, e.root]), task()];
const hasSkill = (e, name) => Boolean(evidence.read(...person(e), `skill-${name}`));

const skillName = (folder, name) => {
  const file = path.join(folder, name, "SKILL.md");
  return fs.existsSync(file) ? /^---\r?\n[\s\S]*?^name:\s*["']?([\w-]+)/m.exec(fs.readFileSync(file, "utf8"))?.[1] : undefined;
};

// The skill a successful call loaded: by its exact name, or by reading its whole file in a folder where skills live
function loadedSkill(e) {
  if (e.skill) return SKILLS.includes(e.skill) && SKILL_FOLDERS.some((folder) => skillName(folder, e.skill) === e.skill) ? e.skill : null;
  if (!e.readWhole || !e.file) return null;
  const file = real(e.file);
  return SKILLS.find((name) => SKILL_FOLDERS.some((folder) =>
    skillName(folder, name) === name && real(path.join(folder, name, "SKILL.md")) === file)) ?? null;
}

// ---- Before a tool runs

function movesThings(e, file) {
  const lines = (text) => (text ?? "").split("\n").filter((line) => MOTION.test(line)).join("\n");
  const existing = path.join(ROOT, file);
  return e.edits.some(({ old_string: before, new_string: after }) =>
    lines(before ?? (fs.existsSync(existing) ? fs.readFileSync(existing, "utf8") : "")) !== lines(after));
}

function refuseWrite(e, target) {
  const file = target ? relative(target) : "";
  if (file === null) return null;
  if (file === "") return "The target of this edit is not readable for the gate.";
  if (/^\.git\/ps-qa(\/|$)/.test(file)) return "Evidence is not edited by hand.";
  if (file.startsWith(".git/")) return null;
  if (e.role === "reviewer") return "The reviewer reads and reports; it does not write in the repository.";
  if (isDocument(file) || spawnSync("git", ["check-ignore", "-q", file], { cwd: ROOT }).status === 0) return null;
  if (!WRITERS.includes(e.role)) return `Code is written by the main session, worker, designer or tester, not by "${e.role}". Dispatch one of those.`;
  const skills = [
    ...(isAsset(file) ? [] : ["deslop"]),
    ...(isScreen(file) ? ["impeccable"] : []),
    ...(isScreen(file) && e.kind === "write" && movesThings(e, file) ? ["emil-design-eng"] : []),
    ...(isLesson(file) ? ["interactive-learning-architect"] : []),
  ].filter((name) => !hasSkill(e, name));
  return skills.length ? `Before editing ${file}, load ${skills.join(", ")} (Skill tool, or read the whole SKILL.md). ${HELP}` : null;
}

function refuseShell(e) {
  const command = e.command.trim();
  if (SIGN.test(command)) {
    checkReview(e, command);
    return null;
  }
  const actions = gateActions(command);
  if (actions.includes("uninstall")) return "Only the owner switches the gate off.";
  if (actions.includes("record")) {
    return 'Write exactly: node tools/ps-qa.cjs record <self|code|ui> <pass|fail> <revision> "path:line and the finding, 20 to 400 characters". A reviewer also: record finding <block|note> ..., record closed <F1> .... One command, no quotes, $ or backslashes inside.';
  }
  const refusal = gitRefusal(command, e.child);
  if (refusal) return refusal;
  const beyond = e.role === "reviewer" && beyondReview(command);
  if (beyond) return `The reviewer only reads. Not allowed: ${beyond}`;
  for (const target of writeTargets(command, e.folder || ROOT)) {
    const reason = refuseWrite(e, target);
    if (reason) return reason;
  }
  return null;
}

// The code before and after a command, to notice what changed outside the edit tools. During a merge conflict there
// is no answer, and the command must still run.
function codeNow() {
  try {
    return changes().code;
  } catch {
    return null;
  }
}

// A review of work its writer has not read yet finds what the writer would have found, for many more tokens
function refuseDispatch(e) {
  if (!e.starts.includes("reviewer")) return null;
  const change = changes();
  return change.needs.includes("self") && !evidence.passes(change.revision, "self") ? `Review the change yourself first and record self; then start the reviewer. ${HELP}` : null;
}

const REFUSE = { write: (e) => refuseWrite(e, e.file), shell: refuseShell, dispatch: refuseDispatch };

function beforeTool(e) {
  const deny = REFUSE[e.kind](e);
  if (deny) return { deny };
  // A comparison costs a quarter of a second each way. Reading needs none, and the reviewer can only read.
  if (e.kind === "shell" && e.role !== "reviewer" && !reads(e.command)) evidence.write(["shell", sha(e.call)], { code: codeNow() });
  return {};
}

// ---- After a tool ran

function markWriter(e) {
  evidence.write([...person(e), "wrote"]);
  evidence.write([...session(e), "wrote"]);
}

function reviewed(note, files) {
  return [...note.matchAll(/([^\s:]+):(\d+)/g)].some(([, name, line]) => {
    const file = relative(name);
    if (!files.includes(file)) return false;
    const full = path.join(ROOT, file);
    const lines = fs.existsSync(full) && !isAsset(file) ? fs.readFileSync(full, "utf8").split("\n").length : 1;
    return Number(line) >= 1 && Number(line) <= lines;
  });
}

// A revision is known to an agent that was shown all of it, or the difference from a revision that is known. A reviewer
// also builds on an earlier review of the same kind: what that one read and found is on record.
function knows(e, revision, kinds, asked = []) {
  const shown = evidence.list(...person(e), "shown", revision);
  const complete = (since) => {
    const seen = shown.filter((entry) => entry.since === since);
    return seen.length > 0 && new Set(seen.map(({ page }) => page)).size === seen[0].total;
  };
  const reviewed = (since) => e.role === "reviewer" && kinds.some((kind) => evidence.list("proof", since, kind).length > 0);
  return [...new Set(shown.map(({ since }) => since))].some((since) => complete(since) && !asked.includes(since)
    && (since === null || reviewed(since) || knows(e, since, kinds, [...asked, revision])));
}

// Throws the reason when this agent may not give this review
function checkReview(e, command) {
  const [kind, verdict, revisionId, note] = SIGN.exec(command).slice(1).filter((part) => part !== undefined);
  const change = changes();
  check(change.revision === revisionId, "This revision is not the current one. Run: node tools/ps-qa.cjs inspect");
  const isFinding = kind === "finding" || kind === "closed";
  check(isFinding || change.needs.includes(kind), `This change needs no ${kind} review.`);
  check(knows(e, revisionId, isFinding ? ["code", "ui"] : [kind]), "Read every page first: node tools/ps-qa.cjs inspect <page>, or inspect <page> --since <revision that was reviewed>.");
  check(reviewed(note, change.files), "Name a real path:line in a changed file, and what was found there.");
  if (kind === "self") {
    check(WRITERS.includes(e.role) && hasSkill(e, "deslop"), "The self-review is done by a writer who loaded deslop.");
  } else {
    check(e.child && e.role === "reviewer", `An independent review comes from a separate reviewer subagent; this is "${e.role}".`);
    const skills = isFinding ? Object.values(REVIEW_SKILL) : [REVIEW_SKILL[kind]];
    check(skills.some((name) => hasSkill(e, name)), `Load ${skills.join(" or ")} first.`);
    check(evidence.passes(revisionId, "self") || !change.needs.includes("self"), "The writer has not reviewed this revision yet. Hand it back.");
    const open = evidence.openFindings(change.base).map(({ id }) => id);
    check(kind !== "closed" || evidence.read("findings", change.base, verdict), `There is no finding ${verdict}.`);
    check(verdict !== "fail" || open.length, "Record what has to change first: record finding block. The next reviewer sees only what is on record.");
    check(isFinding || verdict === "fail" || !open.length, `Still open: ${open.join(", ")}. Close what is solved or was wrong, with the evidence: record closed <id>. Otherwise record fail.`);
  }
  return { change, kind, verdict, result: { ok: verdict === "pass", base: change.base, actor: sha([e.client, e.root, e.actor]), role: e.role, client: e.client, note } };
}

function store({ change, kind, verdict, result }) {
  if (kind === "finding") {
    const id = evidence.add(["findings", change.base], "F", { severity: verdict, revision: change.revision, note: result.note });
    return { tell: `Stored as ${id}.` };
  }
  if (kind === "closed") evidence.write(["closed", change.base, verdict], { revision: change.revision, note: result.note });
  else evidence.record(change.revision, kind, result);
  if (kind === "code" || kind === "ui") evidence.write(["reviewed", change.base, kind], { revision: change.revision });
  return {};
}

const squeeze = (text) => text.replace(/\s+/g, "");

function afterShell(e) {
  const command = e.command.trim();
  const inspected = INSPECT.exec(command);
  if (inspected) {
    const change = changes();
    const [page, since] = [Number(inspected[1] ?? 1), inspected[2] ?? null];
    const all = pages(change, since);
    if (all[page - 1] && squeeze(e.output).includes(squeeze(all[page - 1]))) {
      evidence.write([...person(e), "shown", change.revision, `${since ?? "all"}-${page}`], { page, since, total: all.length });
    }
    return {};
  }
  if (SIGN.test(command)) {
    const review = checkReview(e, command);
    return e.output.includes(`PS_QA_ACCEPTED ${review.change.revision} ${review.kind}`) ? store(review) : {};
  }
  const before = evidence.take("shell", sha(e.call));
  if (!before?.code) return {};
  const now = codeNow();
  if (!now || before.code === now) return {};
  markWriter(e);
  return { tell: "This command changed code outside the edit tools. Earlier reviews and checks no longer count, and this agent now counts as its author." };
}

function afterTool(e) {
  const skill = loadedSkill(e);
  if (skill) evidence.write([...person(e), `skill-${skill}`]);
  for (const { id, type } of e.spawned) evidence.write(["children", sha(id)], { type });
  if (e.kind === "shell") return afterShell(e);
  const file = e.kind === "write" ? relative(e.file) : null;
  if (file && !isDocument(file)) markWriter(e);
  return {};
}

// ---- Start and end of a turn

const REVIEWER_BRIEF = `Review of the open change: load ${REVIEW_SKILL.code} for code or ${REVIEW_SKILL.ui} for screens and record as tools/PS-QA.md describes.`;
const WRITER_BRIEF = "Before the first edit of code load deslop, for screens also impeccable, for motion emil-design-eng, for a Langkah interactive-learning-architect. After the last edit: node tools/ps-qa.cjs inspect, review your own diff, then record self.";

function start(e) {
  if (e.child && e.role !== "reviewer") return { tell: `${WRITER_BRIEF} ${HELP}` };
  const change = changes();
  if (e.child) {
    const left = leftOver(change);
    return { tell: [REVIEWER_BRIEF, ...(left.length ? ["There was a review before. If it was of your kind, read only what is different:", ...left] : ["First review: read every page of node tools/ps-qa.cjs inspect."])].join("\n") };
  }
  const open = evidence.missing(change);
  return {
    tell: [
      `PINTAR-STAT gate is on. Questions, reading and plans need nothing. ${WRITER_BRIEF} ${HELP}`,
      ...(open.length ? [`Open on this checkout, also from earlier sessions: ${change.files.length} changed code files still need ${open.join(", ")}. Node tools/ps-qa.cjs status shows them.`] : []),
    ].join("\n"),
  };
}

// Asks once per revision to finish, and never while the owner or other work has the turn
function stop(e) {
  if (e.continued || e.waiting) return {};
  if (!evidence.read(...(e.child ? person(e) : session(e)), "wrote")) return {};
  const change = changes();
  const open = evidence.missing(change).filter((kind) => (e.child ? kind === "self" : kind !== "ui"));
  if (!open.length || evidence.read(...person(e), `asked-${change.revision}`)) return {};
  evidence.write([...person(e), `asked-${change.revision}`]);
  return {
    goOn: `Open for this change: ${open.join(", ")}. ${HELP} If the owner has to look first, or something blocks you, say what is open and stop. Do not call it done or commit it.`,
  };
}

const HANDLERS = {
  SessionStart: start,
  SubagentStart: start,
  PreToolUse: beforeTool,
  PostToolUse: afterTool,
  PostToolUseFailure: (e) => (e.kind === "shell" ? afterShell(e) : {}),
  Stop: stop,
  SubagentStop: stop,
};

// An error before an edit or a commit refuses it. Other commands go on, so that a broken state can be repaired.
function hook(client, text) {
  let input = {};
  let e = {};
  let answer;
  try {
    input = JSON.parse(text);
    e = client === "ag" ? fromAntigravity(input) : fromClaude(input);
    if (!isOn()) answer = e.event === "SessionStart" ? { tell: "The quality gate is off in this checkout. The owner switches it on with: node tools/ps-qa.cjs install" } : {};
    else if (e.event === "PreToolUse" && !e.kind) answer = {};
    else {
      check(e.root && e.actor, "The client did not say which agent this is.");
      answer = HANDLERS[e.event]?.(e) ?? {};
    }
  } catch (error) {
    const event = e.event ?? input.hook_event_name ?? input.hookEventName ?? "PreToolUse";
    const harmless = event !== "PreToolUse" || (e.kind === "shell" && !/\bgit\b[^\n]*\b(commit|push)\b|ps-qa/.test(e.command ?? ""));
    answer = harmless ? {} : { deny: `PINTAR-STAT gate: ${error.message.slice(0, 400)}` };
    if (harmless) process.stderr.write(`PINTAR-STAT gate: ${error.message.slice(0, 400)}\n`);
  }
  return client === "ag" ? toAntigravity(e.event, answer) : toClaude(e.event ?? "PreToolUse", answer);
}

module.exports = { hook };
