# Second Brain Starter

A blank, ready-to-use **second brain** for [Claude Code](https://claude.com/claude-code) — built on Andrej Karpathy's [LLM Wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f) pattern.

Clone it, point Claude Code at it, and start filling it with **your** world. From then on Claude works with full context on your people, projects, tools and decisions — without you re-explaining anything every time.

---

## The idea in one picture

```
context/
├── raw/      ← what YOU write (source of truth, one file per topic)
├── wiki/     ← what CLAUDE writes (a navigable graph that aggregates raw/)
└── private/  ← personal stuff (gitignored, never indexed)
```

You drop facts into `raw/`. Claude synthesizes them into linked `wiki/` pages (`[[wikilinks]]`). When you ask "what do I know about X?", Claude answers from `wiki/` first and cites where it read it.

Open `context/` in [Obsidian](https://obsidian.md) to see the graph come alive.

---

## Quick start

1. **Install Claude Code** (needs a Claude Pro/Max or Team plan):
   - macOS / Linux: `curl -fsSL https://claude.ai/install.sh | bash`
   - Windows (PowerShell): `irm https://claude.ai/install.ps1 | iex`
2. **Get this repo**: `git clone <this-repo-url> my-second-brain && cd my-second-brain`
3. **Open it**: `claude` (run it from inside the folder).
4. **Make it yours**: edit `CLAUDE.md` (who you are, what you want) and `context/session-primer.md`.
5. **Add your first facts**: create a file in `context/raw/` (e.g. `raw/team.md`, `raw/projects.md`). Copy `context/raw/README.md` for guidance.
6. **Build the wiki**: ask Claude `/vault sync context` — it turns your raw notes into linked wiki pages.
7. **Use it**: ask `/vault query context "what do I know about <topic>?"`.

---

## What's inside

### Rules (`.claude/rules/`) — auto-loaded behaviour

| Rule | What it does |
|------|--------------|
| `vault-context.md` | The second-brain schema: taxonomy, page frontmatter, sections per type. Loads inside `context/`. |
| `operational-workflow.md` | Plan → Execute → Verify → Fix loop, parallel agents, output rules. |
| `output-verification.md` | Forces Claude to read back / screenshot generated files before showing them. |
| `anti-slop-writing.md` | A checklist that kills AI-slop in every document, email, post. |
| `claude-code-architecture.md` | The 4-layer model (CLAUDE.md / Skills / Hooks / Agents) — read before building. |
| `skill-agent-quality.md` | Quality gate for creating new skills/agents/hooks. |

### Skills (`.claude/skills/`) — on-demand routines

| Skill | What it does |
|-------|--------------|
| `/vault` | Manage the second brain: `save`, `sync`, `query`, `lint`, `research`, `ingest`, `list`. |
| `/how-to` | Deep research on any topic — 5 parallel agents (YouTube, docs, Reddit, X, blogs) → one scored, validated guide. |
| `/gdoc-formatter` | Apply clean professional formatting to a Google Doc. |
| `/screenshot-website` | Full-page screenshots of any site (stealth mode, cookie-banner blocking). |

> `/how-to` uses the agents in `.claude/agents/how-to/`. `/screenshot-website` needs a one-time `npm install` in its `scripts/` folder. `/gdoc-formatter` needs the Google Docs MCP connected.

### The vault (`context/`)

Starts empty, with a `_TEMPLATE.md` in every `wiki/` type folder so you (and Claude) know the shape of each page. Nine types: **people, companies, tools, projects, decisions, concepts, operations, sources, comparisons.**

---

## The golden rules

- **`raw/` is yours, `wiki/` is Claude's.** You hand-edit `raw/`; Claude synthesizes `wiki/`. Don't fight over the same file.
- **`private/` never leaves your machine.** It's gitignored and excluded from every wiki operation. Put sensitive notes there.
- **Write once, reuse forever.** Anything you find yourself re-explaining to Claude → make it a `raw/` note.

---

## Credit

Pattern: Andrej Karpathy's [LLM Wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f). A clean reference implementation worth reading: [github.com/julianoczkowski/karpathy-llm-wiki](https://github.com/julianoczkowski/karpathy-llm-wiki).
