// Reads the obvious intent of a shell command (Bash or PowerShell): which files it names as targets, which Git
// commands it runs. It cannot see through scripts, variables or nested shells; gate.cjs also compares the code
// before and after a command, and the Git hooks check what is committed.
"use strict";
const path = require("node:path");

const NOWHERE = /^(\/dev\/null|\$null|nul|&\d)$/i;
const READS = /^(cd|set-location|pwd|echo|true|ls|dir|cat|head|tail|wc|nl|sort|uniq|cut|tr|grep|rg|sed|find|diff|get-content|get-childitem|select-string|select-object|measure-object)$/i;
const GIT_READS = /^(diff|log|show|status|blame|grep|ls-files|ls-tree|cat-file|rev-parse|rev-list)$/;
const CHECKS = /^(npm (test|run|t)\b|(npx|vitest|playwright|eslint|oxlint|tsc)\b|node \S*(control\.mjs|ps-qa\.cjs verify)\b)/;

// Per writing command: which of its plain words are files, and which options take the next word as their value.
// For options in "names" that value is a file.
const all = (words) => words;
const last = (words) => words.slice(-1);
const first = (words) => words.slice(0, 1);
const NEVER = /(?!)/;
const UNIX = { files: all, values: NEVER, names: NEVER };
const EDITOR = { files: all, values: /^(-[a-zA-Z0-9]*[ef]|--expression|--file)$/, names: NEVER, script: true };
const CMDLET = { files: all, values: /^-(?!(recurse|force|append|noclobber|nonewline|passthru|confirm|whatif|verbose)\b)/i, names: /^-(path|literalpath|filepath|destination)$/i };
const WRITES = {
  tee: UNIX, rm: UNIX, mv: UNIX, cp: { ...UNIX, files: last },
  touch: { ...UNIX, values: /^-[drt]$/ }, truncate: { ...UNIX, values: /^-[rs]$/ },
  sed: EDITOR, perl: EDITOR,
  "set-content": { ...CMDLET, files: first }, "add-content": { ...CMDLET, files: first }, "out-file": { ...CMDLET, files: first },
  "new-item": CMDLET, "remove-item": CMDLET, "move-item": CMDLET, "clear-content": CMDLET,
  "copy-item": { ...CMDLET, files: last, names: /^-destination$/i },
};
// PowerShell knows these names too; there its options are whole words
const ALIASES = { rm: "remove-item", del: "remove-item", ri: "remove-item", mv: "move-item", cp: "copy-item" };

// The text of a here-document or here-string is data, not a command; a continued line is one line
const withoutHereText = (command) =>
  command
    .replace(/<<-?\s*(['"]?)(\w+)\1([^\n]*)\n[\s\S]*?\n[ \t]*\2(?=\W|$)/g, "$3")
    .replace(/@(['"])\r?\n[\s\S]*?\n\1@/g, "HERE")
    .replace(/[\\`]\r?\n/g, " ");

function closingQuote(text, start) {
  let end = text.indexOf(text[start], start + 1);
  while (text[start] === '"' && end !== -1 && text[end - 1] === "\\") end = text.indexOf('"', end + 1);
  return end;
}

// Commands of one line: their words, and the files their output goes to.
function parse(command) {
  const segments = [];
  let segment = { words: [], outputs: [] };
  let word = null;
  let intoFile = false;
  const endWord = () => {
    if (word === null) return;
    (intoFile ? segment.outputs : segment.words).push(word);
    word = null;
    intoFile = false;
  };
  const endSegment = () => {
    endWord();
    if (segment.words.length || segment.outputs.length) segments.push(segment);
    segment = { words: [], outputs: [] };
  };
  const text = withoutHereText(command);
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const quoted = /["']/.test(char) ? closingQuote(text, i) : -1;
    if (quoted !== -1) {
      word = (word ?? "") + text.slice(i + 1, quoted);
      i = quoted;
    } else if (char === "\\" && /["']/.test(text[i + 1] ?? "")) {
      word = (word ?? "") + text[i + 1];
      i += 1;
    } else if (char === "#" && word === null) {
      const end = text.indexOf("\n", i);
      i = end === -1 ? text.length : end - 1;
    } else if (char === ">") {
      // "2>" and "&>" belong to the redirection, not to the word before it
      if (word !== null && /^(\d|&|\*)$/.test(word)) word = null;
      endWord();
      while (text[i + 1] === ">" || text[i + 1] === "|") i += 1;
      intoFile = true;
      if (text[i + 1] === "&") {
        word = "&";
        i += 1;
      }
    } else if (char === "&" && text[i + 1] === ">") {
      endWord();
    } else if (/[;|&\n(){}]/.test(char)) {
      endSegment();
    } else if (/\s/.test(char)) {
      endWord();
    } else {
      word = (word ?? "") + char;
    }
  }
  endSegment();
  return segments.map(({ words, outputs }) => ({
    words: words.slice(words.findIndex((w) => !/^\w+=/.test(w))),
    outputs: outputs.filter((file) => !NOWHERE.test(file)),
  }));
}

const program = ({ words }) => (words[0] ?? "").replace(/^.*[\\/]/, "").replace(/\.(exe|cmd)$/i, "").toLowerCase();
const editsInPlace = ({ words }) => words.some((w) => /^(-[a-zA-Z0-9]*i|--in-place)/.test(w));

// Subcommand and options of a Git call, past "-C <dir>" and "-c <setting>"
function gitCall(segment) {
  if (program(segment) !== "git") return null;
  const rest = segment.words.slice(1);
  const settings = [];
  while (rest[0]?.startsWith("-")) {
    const option = rest.shift();
    if (option === "-C" || option === "-c") settings.push(option, rest.shift());
  }
  return { settings, name: rest[0], options: rest.slice(1) };
}

function filesOf(segment) {
  const name = program(segment);
  const wordy = segment.words.some((w) => /^-[a-z]{4,}$/i.test(w));
  const rule = (!wordy && WRITES[name]) || WRITES[ALIASES[name] ?? name];
  if (!rule || (rule.script && !editsInPlace(segment))) return [];
  const plain = [];
  const named = [];
  let hasScript = false;
  const words = segment.words.slice(1);
  for (let i = 0; i < words.length; i += 1) {
    if (!words[i].startsWith("-")) plain.push(words[i]);
    else if (rule.names.test(words[i])) named.push(words[(i += 1)]);
    else if (rule.values.test(words[i])) {
      hasScript = true;
      i += 1;
    }
  }
  if (rule.script && !hasScript) plain.shift();
  return named.length ? named : rule.files(plain);
}

// Git Bash writes C:\x as /c/x
const native = (file) => (process.platform === "win32" ? file.replace(/^\/([a-z])(?=\/|$)/i, "$1:/") : file);

// Full path of a word, or null when it depends on something only the shell knows: a variable, the home folder
function resolve(folder, word) {
  if (/[$%`]|^~/.test(word)) return null;
  const file = native(word);
  if (path.isAbsolute(file)) return path.resolve(file);
  return folder && path.resolve(folder, file);
}

// Files a command clearly writes to, as full paths, following "cd" inside the command
function writeTargets(command, folder) {
  let here = folder;
  return parse(command).flatMap((segment) => {
    const files = [...segment.outputs, ...filesOf(segment)].filter(Boolean).map((file) => resolve(here, file)).filter(Boolean);
    if (/^(cd|set-location)$/.test(program(segment)) && segment.words[1]) here = resolve(here, segment.words[1]);
    return files;
  });
}

// Why a command that commits or pushes is refused, or null
function gitRefusal(command, isChild) {
  const segments = parse(command);
  const calls = segments.map(gitCall).filter(Boolean);
  const names = calls.map((call) => call.name);
  const lands = names.filter((name) => name === "commit" || name === "push");
  if (isChild && names.some((name) => /^(commit|push|merge|rebase|reset|stash)$/.test(name))) {
    return "Subagents never commit, push or rewrite Git state; hand over to the main session.";
  }
  const skips = calls.some(({ name, options }) =>
    options.includes("--no-verify") || (name === "commit" && options.some((o) => /^-[a-zA-Z]*n[a-zA-Z]*$/.test(o))));
  const moves = calls.some(({ settings, name, options }) =>
    /core\.hookspath/i.test(settings.join(" "))
    || (name === "config" && /core\.hookspath/i.test(options.join(" ")) && !options.some((o) => /^--(get|show)/.test(o))));
  if (skips || moves) return "The Git checks stay on. Only the owner may bypass them.";
  if (new Set(lands).size > 1 || (lands.length && segments.some((s) => CHECKS.test([program(s), ...s.words.slice(1)].join(" "))))) {
    return "Run the checks, the commit and the push as separate commands, and read each result before the next.";
  }
  return null;
}

function onlyReads(segment) {
  const { words, outputs } = segment;
  if (outputs.length) return false;
  const call = gitCall(segment);
  if (call) return !call.settings.includes("-c") && GIT_READS.test(call.name) && !call.options.some((o) => /^(--output|-O|--ext-diff)/.test(o));
  if (program(segment) === "sed" && editsInPlace(segment)) return false;
  if (words.some((w) => /^(-delete|-exec|-execdir|-ok|-fprint\w*|--pre)$/.test(w))) return false;
  return READS.test(program(segment));
}

const reads = (command) => parse(command).every(onlyReads);

// What a command asks of the gate, such as ["status", "record"]
const gateActions = (command) => parse(command).filter(({ words }) => words[1]?.endsWith("ps-qa.cjs")).map(({ words }) => words[2]);

// First command the reviewer may not run, or null. Besides reading it may use the gate and drive the app.
function beyondReview(command) {
  const allowed = ({ words, outputs }) => {
    if (outputs.length || words[0] !== "node") return false;
    return /(^|[\\/])tools[\\/]ps-qa\.cjs$/.test(words[1]) ? /^(inspect|status|record)$/.test(words[2])
      : /verify-pintar-stat[\\/]scripts[\\/]control\.mjs$/.test(words[1]) && /^(doctor|drive|db)$/.test(words[2]);
  };
  const refused = parse(command).find((segment) => !onlyReads(segment) && !allowed(segment));
  return refused ? refused.words.slice(0, 3).join(" ") || "a redirection" : null;
}

module.exports = { beyondReview, gateActions, gitRefusal, reads, writeTargets };
