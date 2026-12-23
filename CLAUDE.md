@AGENTS.md

# Claude Code only
Shared rules stay in `AGENTS.md`; add a line here only when it applies to Claude Code and not to Antigravity.

- Subagents: `worker`, `designer`, `reviewer` in `.claude/agents/`; their rules are in `.agents/agents/`. The Gemini model names in `WORKFLOW.md` and the hook in `.agents/hooks.json` are for Antigravity and have no effect here.
- `router` and `first-time-user-review` in `.agents/skills/` are not in the Skill tool's list and use Antigravity commands. When a task needs one, read its `SKILL.md` directly.
