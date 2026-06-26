---
name: vault
description: "Manage your persistent knowledge base / second brain (Karpathy LLM-Wiki pattern). All wiki ops are modes of /vault: create, ingest, save (current conversation), research (topic loop), query, lint, sync, list. Works on context/ (your second brain) and vaults/<name>/ (thematic vaults). Triggers on: vault, knowledge base, wiki, save conversation, second brain, autoresearch, deep research, query vault, lint vault, vault sync."
user-invocable: true
argument-hint: "[mode] [vault-name] [data] — e.g. 'query context who is Jane?', 'save context [optional title]', 'sync context', 'lint context --fix'"
---

# Vault — Persistent Knowledge Base Manager

All knowledge-base operations as modes of one command. See `.claude/rules/vault-context.md` (auto-loaded in `context/**` and `vaults/**`) for the full Karpathy schema (taxonomy, frontmatter, sections per type).

## Vault root resolution

| Vault name | Root path |
|---|---|
| `context` | `$CLAUDE_PROJECT_DIR/context/` |
| Any other | `$CLAUDE_PROJECT_DIR/vaults/<name>/` |

Resolve `<root>` first, then run the requested mode.

## HARD EXCLUSIONS (all modes)

Never scanned, summarized, referenced, or propagated by ANY /vault operation:
- `context/private/**` — personal/sensitive content. Gitignored.
- `*.private.md` anywhere.
- `**/.obsidian/` — Obsidian config.

Before any Glob/Grep/Read on raw or wiki, filter these out. If a Grep hits a match inside `private/`, drop it silently.

## Parse $ARGUMENTS

First token = mode:
- `create <name> <topic>` → CREATE (thematic vault only, NOT context)
- `ingest <vault> <file-or-url>` → INGEST (external source → summary + entity/concept updates)
- `save <vault> [title]` → SAVE (distill current conversation into a wiki page)
- `research <vault> <topic>` → RESEARCH (autonomous research loop)
- `query <vault> <question>` → QUERY (search wiki + synthesize)
- `lint <vault> [--fix]` → LINT (health check, optional auto-fix)
- `sync <vault>` → SYNC (raw/ diff → wiki/ propagation)
- `list` → LIST

If mode unrecognized, show available modes and run LIST.

---

## CREATE (thematic vaults only)

Refuse for `context` — it already exists (schema in `.claude/rules/vault-context.md`).

1. `mkdir -p vaults/<name>/{raw,wiki/{entities,concepts,sources,comparisons},assets}`
2. Write `vaults/<name>/CLAUDE.md` with domain context (Topic, Goal, Scope, Sources of truth).
3. Write `vaults/<name>/index.md` (empty catalog) and `log.md` (init entry).
4. Confirm path + suggest the first ingest.

## INGEST (external source → wiki)

External-source-only. Internal `raw/` files are never ingested as "sources".

1. Validate vault root exists.
2. Get content: `Read` (file) or `WebFetch` (URL).
3. Save raw if not there: `<root>/raw/<slug>-<YYYY-MM-DD>.md` (immutable).
4. Write a source summary at `<root>/wiki/sources/<slug>.md` (frontmatter `type: source`, 5-8 key takeaways, list of pages created/updated, wikilinks).
5. Create/update wiki pages by type per the taxonomy. For updates: read existing first → merge → bump `updated:` → append to `sources:` → note contradictions.
6. Update `index.md` and append to `log.md`.
7. Report: source, N created, M updated, key finding.

## SAVE (distill current conversation)

Turn the current thread into a wiki page (decisions, facts, insights that emerged — not external sources).

1. Skim recent turns. Extract facts, decisions, entities, sources referenced.
2. Decide the target type folder.
3. If ambiguous, `AskUserQuestion`; else confirm one-line: "Saving as `wiki/<type>/<slug>.md` — title X. OK?"
4. If the page exists: read first, MERGE (don't replace), bump `updated:`.
5. Write the page with frontmatter + sections per type.
6. Update `index.md` + append to `log.md`.
7. Report: created/updated, type, N wikilinks. Skip small talk and tool errors — only real knowledge.

## RESEARCH (autonomous topic loop)

1. Parse topic (or `AskUserQuestion`).
2. Pick 2-4 research methods (confirm with a one-liner first): `/how-to` (tactical step-by-step), `WebSearch` + `WebFetch` (authoritative articles, docs).
3. Run methods in parallel (one message).
4. Save each output to `<root>/raw/research-<topic-slug>-<method>-<YYYY-MM-DD>.md` (immutable).
5. For each raw, run the INGEST flow → source summary.
6. Synthesize: entities mentioned ≥2 times → create/update; patterns → `concepts/`; side-by-side opportunities → `comparisons/`.
7. Cross-link, update `index.md`, append to `log.md`. Cap ~10 pages per run.

## QUERY (ask the wiki)

1. Read `index.md` + `.claude/rules/vault-context.md`.
2. Identify relevant pages (from index + Grep `wiki/`). Grep `raw/` for ground truth.
3. Read 3-8 relevant pages.
4. Synthesize, citing `[[wikilinks]]` + `raw/<path>`. Note confidence, contradictions, gaps.
5. Return the answer. Don't auto-file unless asked.

## LINT (health check)

1. Glob `wiki/**/*.md`; read `index.md` + `log.md`.
2. Check: orphan pages (missing from index), broken `[[wikilinks]]`, stale pages (`updated:` >30 days), raw-wiki desync (raw newer than wiki `updated:`), missing frontmatter, type misplacement, coverage gaps (entity in raw ≥3 times but no page).
3. Report severity-tiered (🔴 critical / 🟡 warning / 🔵 info).
4. `--fix`: auto-fix unambiguous broken links, add missing frontmatter defaults, `git mv` misplaced pages, stub clearly-referenced missing entities; flag ambiguous cases. Append a `lint` line to `log.md`.

## SYNC (raw → wiki propagation)

1. `git diff --name-only HEAD -- <root>/raw/` + untracked raw files → list modified raw.
2. For each: find wiki pages referencing it (`Grep "raw/<rel-path>" wiki/`), re-read, update stale summaries + bump `updated:`, stub new entities mentioned ≥2 times.
3. Run LINT --fix.
4. Append a `sync` line to `log.md`. Return a one-liner: `🗂️ Vault: N pages updated, M new stubs, K orphans fixed`.

## LIST

1. List `context/` (if exists) + `ls vaults/`.
2. For each: last `log.md` date, count `raw/**` and `wiki/**`, first line of schema.
3. Report one line per vault with counts and last activity.
