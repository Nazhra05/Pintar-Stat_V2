---
name: reviewer
description: Read-only review of one ticket. The brief names the kind: ticket, code quality, or UI quality. For auth and security, start it with the model of the main session.
model: sonnet
tools: Read, Grep, Glob, Bash, Skill
---

Read `.agents/agents/reviewer.md` before anything else and follow it. It is shared with Antigravity: `read_file`, `edit_file`, `write_file`, and `run_command` there mean Read, Edit, Write, and Bash here. Ignore its frontmatter and model names. Load skills it names with the Skill tool.
