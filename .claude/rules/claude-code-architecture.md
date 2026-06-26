---
description: "Architecture rules for building skills, agents, hooks, and rules in Claude Code"
paths:
  - ".claude/**"
---

# Claude Code Architecture Rules

Validated 2026-03-09 from 54 sources (official docs, Anthropic engineers, community).

## 4-Layer Model

CLAUDE.md (suggestions) → Skills (on-demand routines) → Hooks (hard enforcement) → Agents (delegation).
Each layer has a distinct job. Don't conflate them.

## CLAUDE.md

- Under 200 lines. Claude silently drops random rules when overstuffed.
- Split large instruction sets into `.claude/rules/` files.
- `@path/to/file` syntax imports other files into context.
- Rules with `paths:` frontmatter only load when Claude reads matching files.
- Check CLAUDE.md into git. Use CLAUDE.local.md for personal overrides.

## Skills

- Progressive disclosure: ~50 tokens at startup (name+desc only), full content on invocation.
- ~60x more token-efficient than MCPs on initial load.
- Keep SKILL.md under 500 lines. Use `references/` for detailed docs.
- `description` is THE trigger — Claude uses it to decide when to invoke.
- `disable-model-invocation: true` for side-effect skills (deploy, send, commit).
- `user-invocable: false` for background reference knowledge.
- `context: fork` runs in isolated subagent — but that subagent can't spawn others.
- `${CLAUDE_SKILL_DIR}` resolves to the skill's directory. `$ARGUMENTS` / `$0` / `$1` for args.
- Skills can compound other skills via the `skills:` field in agents.
- Bundle scripts inside skills for reliability — don't let Claude reinvent them each time.

## Agents (Subagents)

- All agent .md files MUST be flat in `.claude/agents/`. Subdirectories work for discovery.
- Subagents CANNOT spawn other subagents. Chain from main context or skill.
- Always set `tools:` allowlist (principle of least privilege).
- Always set `maxTurns:` to prevent runaway token consumption.
- `memory: user` enables persistent cross-session learning in `.claude/agent-memory/<name>/`.
- `isolation: worktree` gives the agent a clean git branch.
- `background: true` runs in background — Claude auto-approves permissions upfront.
- Agent-scoped hooks (in YAML frontmatter) > global hooks — surgical, not noisy.
- Check agents into git for team sharing. Use naming prefixes for grouping (e.g. `howto-`, `daily-brief-`).
- `Agent(agent_type)` in `tools` restricts which subagent types can be spawned.

## Agent Teams (EXPERIMENTAL)

- Enable: `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` in settings.json env or shell.
- Architecture: 1 lead session + N teammate sessions, each with own context window.
- Shared task list with self-coordination + inter-agent messaging (unlike subagents).
- Display: `in-process` (Shift+Down to cycle) or `tmux`/iTerm2 split panes.
- Hooks: `TeammateIdle`, `TaskCompleted` (exit 2 = reject/keep working).
- Config: `~/.claude/teams/{name}/config.json`, tasks: `~/.claude/tasks/{name}/`.

### When to use Teams vs Subagents

| Use | Subagents | Teams |
|-----|-----------|-------|
| Independent parallel tasks (audit, research, data) | YES | overkill |
| Workers must communicate/challenge each other | NO | YES |
| Code review from multiple perspectives | maybe | YES |
| Debugging competing hypotheses | NO | YES |
| Cross-layer changes (FE + BE + tests) | risky | YES |
| Token budget matters | YES (cheaper) | NO (3-5x cost) |

Rule of thumb: if workers only need to REPORT BACK results, use subagents. If they need to DISCUSS with each other, use teams.

## Hooks

- PreToolUse with exit code 2 = the ONLY hard guarantee mechanism.
- PostToolUse for formatting/linting (can't undo after the fact).
- Hook types: `command` (shell), `prompt` (single-turn LLM), `agent` (multi-turn), `http` (POST).
- Shell profile output (`~/.zshrc` echoes) can break hook JSON — guard with `[[ $- == *i* ]]`.
- Prefer project-level hooks (settings.json) over user-level for team-shared automation.
- Use `jq` for JSON parsing in hook scripts.

## Settings

- `.claude/settings.json` — shared, git-committed (hooks, deny rules).
- `.claude/settings.local.json` — personal, gitignored (allow rules, credentials).
- Priority: managed policy > CLI args > settings.local.json > settings.json > ~/.claude/settings.json.
- Permission eval order: deny > ask > allow (deny always wins).
- WebFetch and brave_web_search must be in settings.local.json allow list for subagents to use them.

## Workflow

- Don't over-engineer. Start vanilla, add complexity only when needed.
- Explore (Plan Mode) → Plan → Implement → Verify. Don't jump to coding.
- Provide verification criteria (tests, screenshots) so Claude can check its own work.
- Use git worktrees for parallel sessions — #1 productivity unlock.
- `/clear` between unrelated tasks to reset context.
- Use subagents for heavy exploration — keeps main context clean.
