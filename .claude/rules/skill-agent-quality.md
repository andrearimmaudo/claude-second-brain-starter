# Skill / Agent / Hook Quality Gate

BEFORE creating or modifying any `.claude/` configuration file, follow this checklist.

## 1. Layer check (the 4-layer model)

Pick the right layer before writing anything:

| Layer | Use when | NOT when |
|-------|----------|----------|
| **Rule** (`paths:` auto-load) | Context/instructions that should load automatically when touching certain files | You need user invocation or a multi-step workflow |
| **Skill** (on-demand routine) | A user-invocable, multi-step, reusable routine | Simple context injection (use a rule) or hard enforcement (use a hook) |
| **Hook** (hard enforcement) | You must BLOCK/VALIDATE an action (PreToolUse exit 2) or auto-run after a tool (PostToolUse) | Soft guidance (use a rule) or a complex workflow (use a skill) |
| **Agent** (delegation) | Parallel independent work, isolated context, a specific tool subset | It needs to spawn sub-subagents (can't) or needs the main context |

## 2. Official docs check

Before writing any SKILL.md, agent .md, or hook config, check the current syntax:
- Skills: https://code.claude.com/docs/en/skills
- Sub-agents: https://code.claude.com/docs/en/sub-agents
- Hooks: https://code.claude.com/docs/en/hooks
- Settings: https://code.claude.com/docs/en/settings

## 3. Architecture checklist

### Skills
- [ ] `description` includes ALL trigger keywords — this is THE trigger mechanism.
- [ ] SKILL.md under ~500 lines — push detail into `references/`.
- [ ] `${CLAUDE_SKILL_DIR}` for self-references (not hardcoded paths).
- [ ] `$ARGUMENTS` / `$0` / `$1` for argument parsing.
- [ ] Scripts bundled in `scripts/` (don't let Claude reinvent them each run).
- [ ] `user-invocable: true/false` set correctly.
- [ ] `disable-model-invocation: true` for side-effect skills (deploy, send, commit).

### Agents
- [ ] File is flat in `.claude/agents/` (subfolders are fine for grouping).
- [ ] `tools:` allowlist set (least privilege).
- [ ] `maxTurns:` set to prevent runaway consumption.
- [ ] Does NOT need to spawn sub-subagents (can't).

### Hooks
- [ ] Correct event type (PreToolUse, PostToolUse, Stop…).
- [ ] `matcher` targets the right tool(s).
- [ ] Shell script guards against shell-profile echo pollution; uses `jq` for JSON.

## 4. Generative-skill check

If the skill GENERATES content (copy, emails, posts, documents), make sure it has all three:
1. **Context loading** — loads examples + data + style guide BEFORE generating. Never generate cold.
2. **Skeleton** — an exact template with placeholders, section count, word limits.
3. **Fill rules** — specific rules per section (which data, what NOT to do). No vague "write engagingly".

Missing any of the three → the skill produces inconsistent output. Fix before shipping.

## 5. Pattern review

Read 1-2 existing skills/agents in this workspace first and match their conventions: frontmatter style, step numbering, output format.
