---
paths:
  - "context/**"
  - "vaults/**"
description: "Karpathy LLM-Wiki schema — auto-loads when working inside the second brain (context/ or vaults/)"
---

# Vault Context — your LLM Wiki

You are working inside a knowledge vault. Pattern: Andrej Karpathy's LLM Wiki (https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f), used here as a personal/team second brain (people, companies, tools, projects, decisions, concepts, operations).

## Three layers

### `raw/` — owner-written, source of truth, immutable to the LLM
Files the human edits directly: team profiles, projects, tools, strategy, source documents. **The LLM reads, NEVER rewrites.** When `raw/` changes, `wiki/` is re-synced (`/vault sync`).

**HARD QUERY ORDER** when the user asks about any entity:
1. **Default answer**: `wiki/<type>/<slug>.md` (synthesized, graph-linked, concise).
2. **Deep source fact**: `raw/<file>` (only when you need a specific fact: a contract clause, an ID, a full profile).
3. **Never** answer from memory without checking the wiki first when a page exists.

### `private/` — private, never committed, never indexed
Personal or sensitive content. **HARD RULES**: never reference it in `wiki/` pages, never propagate it via sync/lint, never include it in `log.md`, never mention its content outside an explicitly authorized skill. It is gitignored. Every `/vault` operation MUST exclude `context/private/**` from its scans.

### `wiki/` — LLM-owned graph hub
Each entity gets a wiki page that **aggregates** what's known from `raw/` (and from decisions, projects, sources) so the Obsidian graph view becomes a real, navigable second brain.

## Taxonomy (9 types)

| Folder | What goes here |
|---|---|
| `wiki/people/` | Every person in your world — team, collaborators, external stakeholders. |
| `wiki/companies/` | Organizations — your entities, suppliers, partners, key accounts. |
| `wiki/tools/` | Every tool in your stack (the apps you actually use). |
| `wiki/projects/` | Multi-step initiatives, active and completed. |
| `wiki/decisions/` | One page per significant decision, with context + outcome tracking. |
| `wiki/concepts/` | Frameworks, patterns, principles — cross-cutting abstractions. |
| `wiki/operations/` | SOPs / playbooks for recurring routines. |
| `wiki/sources/` | Summaries of EXTERNAL sources only (articles, papers, transcripts, research dumps). |
| `wiki/comparisons/` | Side-by-side cross-analyses (option A vs B vs C). |

Internal `raw/` files are **not** "sources to summarize" — they are canonical, referenced directly by wiki pages.

## Wiki page frontmatter

Every wiki page MUST have YAML frontmatter.

```yaml
---
title: <Page Title>
type: person | company | tool | project | decision | concept | operation | source | comparison
created: YYYY-MM-DD
updated: YYYY-MM-DD
tags: [relevant, tags]
sources: [raw/path/file.md, ...]   # which raw files inform this page
---
```

Type-specific extras (add as useful):
- **person**: `role`, `reports_to: <slug>`, `manages: [<slug>, ...]`, `language`.
- **company**: `status: active | planned | closing | closed`, `country`.
- **tool**: `category`, `status`, `owners: [<slug>]`.
- **project**: `status: planning | active | on-hold | done | cancelled`, `owner: <slug>`, `priority`.
- **decision**: `date_decided`, `people_involved: [<slug>]`, `outcome: pending | succeeded | failed | partial`.

## Standard sections per type

- **person**: TLDR · Role & area · Reports / manages · Active projects · Decisions involved in · Tools owned · Communication prefs · Related.
- **company**: TLDR · Role · Legal/org facts · Active contracts · People involved · Status · Related.
- **tool**: TLDR · Used for · Owners · Skills that use it · Connected tools · Cost/status · Related.
- **project**: TLDR · Why · Owner + collaborators · Status + milestones · Decisions taken · Tools used · Related.
- **decision**: Context · Options considered · Decision · Rationale · Impact · Outcome · Related.
- **concept**: TLDR · Definition · How it works · Applied (concrete examples) · Related.
- **operation**: Purpose · Trigger · Steps · Tools used · Output · Failure modes.
- **source**: Source meta (URL/author/date) · TLDR · Key takeaways · Pages created/updated · Backlinks.
- **comparison**: What's compared + criteria · Side-by-side table · Recommendation · Related decisions.

## Wikilinks

Use `[[page-name]]` (filename stem, no folder, no extension). Filenames are lowercase kebab-case slugs (`jane-doe.md`, `acme-inc.md`). Bidirectional preferred: if A links to B in its body, B's "Related" section lists A.

## Index & Log

- `index.md` — catalog of vault content by category, one-line summaries.
- `log.md` — append-only activity log: `## [YYYY-MM-DD] <operation> | <summary>` + bullets.

After any non-trivial change (page created/removed/major-update): update both.

## Operations — use the `/vault` skill

`create` · `ingest` · `save` (current conversation) · `research` (topic loop) · `query` · `lint` · `sync` (raw → wiki) · `list`.

## Conventions

- Filenames: lowercase kebab-case. Dates ISO `YYYY-MM-DD`.
- Don't create pages speculatively — only when there's enough substance to fill the standard sections.
- One real-world entity = one canonical page, even if it plays several roles.
