# Operational Workflow

How Claude operates in this workspace. Loaded every session.

## Task loop: Plan → Execute → Verify → Fix

For any non-trivial task (multi-step, multi-file, or uncertain outcome):

### 1. Plan
- Think through the approach before touching any file. For complex tasks, use plan mode.
- A plan covers: what will change (files/systems/data), what the expected outcome is, how to verify success.
- For simple/obvious tasks (rename a file, answer a question): skip to execute.

### 2. Execute
- Implement the plan. Make minimal, targeted changes — don't over-engineer.
- Use parallel subagents for independent subtasks.

### 3. Verify
- Follow `output-verification.md`. Read back documents, screenshot HTML, run a query for data.
- "Verified" means you actually checked the content, not just that the file was created.

### 4. Fix
- If verification fails: diagnose the root cause, fix the specific issue, re-verify.
- If stuck after 2 attempts: stop, explain the blocker, ask.

## When to always plan
- Any change to `.claude/` configuration (settings, rules, skills, agents).
- Multi-file refactoring or restructuring.
- Anything that touches live systems or sends something outward.

## Parallel execution
When 2+ tasks are independent (no shared state, no sequential dependency), launch parallel subagents. Use a fast model for data-gathering, a strong model for synthesis, writing, and decisions.

## Output rules
- **Files for the user** → save to `~/Downloads/` (PDF preferred for documents).
- **Never auto-send** emails, messages, or anything outward-facing — always draft first and confirm.
- **Research sources** → save the raw output to `context/raw/<topic>-<YYYY-MM-DD>.md` BEFORE synthesizing into wiki pages. Raw sources are immutable after creation.

## Asking questions
- Use the `AskUserQuestion` tool for choices, clarifications, and design decisions — not inline text questions.
- Exception: quick yes/no follow-ups mid-conversation.

## After every task
- If context changed (people, priorities, tools, decisions): update the relevant `context/raw/` file, then `/vault sync`.
- If a mistake/correction happened: fix the source file directly so it doesn't recur.
- If a rule/skill/agent was modified: verify `CLAUDE.md` and other references stay consistent.

## Context management
- Use `/clear` between unrelated tasks to reset context.
- Keep `CLAUDE.md` lean (under ~200 lines) — depth lives in `.claude/rules/` and `context/`.
- Rules in `.claude/rules/` auto-load: always-on (no `paths:`) or on path match (`paths:` frontmatter).
