# Second Brain — your personal command center

This is a blank "LLM Wiki" second brain (pattern by Andrej Karpathy) that you point Claude Code at. You fill `context/` with your own world — people, projects, tools, decisions — and Claude becomes a thinking partner that already knows your context, every session.

> This file is a working template. Edit the `<...>` placeholders to make it yours, then delete this quote.

## Who am I / What is this for

- **Me**: `<your name>` — `<your role>` at `<your company / team>`.
- **What I want from this brain**: `<e.g. "be my project manager + thinking partner; remember my team, my decisions, my tools so I never re-explain them">`.
- **My language**: `<italian / english>` — answer me in this language.

## Context (loaded every session)

- @context/session-primer.md
- @context/index.md

**Knowledge query order**: `wiki/` FIRST (the synthesized graph hub), `raw/` only on demand (source-of-truth deep reads). When I ask about any person / company / tool / project / decision / concept → open `context/wiki/<type>/<slug>.md`. Read `context/raw/<file>` only when you need a specific source fact (a contract clause, an ID, a full profile).

## Workspace

`context/` is a Karpathy LLM-Wiki with three layers:

| Folder | Content |
|--------|---------|
| `context/raw/` | Source-of-truth you own and edit by hand (one file per topic). Claude reads, never rewrites. |
| `context/wiki/` | LLM-synthesized graph hub — the default answer source (people / companies / tools / projects / decisions / concepts / operations / sources / comparisons). |
| `context/private/` | Personal content — gitignored, never indexed by the wiki. |
| `context/log.md` | Append-only activity log. |

Schema + taxonomy + page templates: `.claude/rules/vault-context.md` (auto-loads when working in `context/`). Maintain everything with the `/vault` skill.

## How to use this repo (quick)

1. Edit this `CLAUDE.md` (who you are, what you want).
2. Drop real facts into `context/raw/` — one markdown file per topic (your team, your projects, your tools…).
3. Run `/vault sync` to propagate `raw/` → `wiki/`, or `/vault save` after a useful conversation.
4. Ask questions — Claude answers from `wiki/` first, citing its sources.

Full quick-start, included skills, and conventions: see `README.md`.

## Working rules

Reusable behaviour lives in `.claude/rules/` and auto-loads:
- `vault-context.md` — the second-brain schema (loads inside `context/`).
- `operational-workflow.md` — how Claude plans → executes → verifies.
- `output-verification.md` — verify generated files before presenting.
- `anti-slop-writing.md` — no AI-slop in any document you write.
- `claude-code-architecture.md` + `skill-agent-quality.md` — how to build new skills/agents/hooks well.
