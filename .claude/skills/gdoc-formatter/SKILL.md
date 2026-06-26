---
name: gdoc-formatter
description: "Apply clean, professional formatting to a Google Doc — headings, fonts, colors, spacing, table styling. Use when: format google doc, style this doc, fix doc formatting, make this doc look professional."
user-invocable: true
---

# Google Doc Formatter

Turn a raw Google Doc into a clean, professional document. Works on an existing doc or as a post-creation polish pass.

## Tools

Use the `mcp__google-docs__*` tools (purpose-built, fast, support text-search targeting). Connect the Google Docs MCP first.

## Workflow

### Strategy 1 — full rewrite (preferred, fewest calls)
When you control the whole doc, write it with `replaceDocumentWithMarkdown` (or equivalent) using a clean markdown structure, then apply styles.

### Strategy 2 — targeted polish (existing doc you don't want to rewrite)
1. `readDocument` to get the current structure.
2. Apply paragraph styles (`applyParagraphStyle`) to headings (TITLE / HEADING_1 / HEADING_2…).
3. Apply text styles (`applyTextStyle`) for emphasis, color, and font where needed.
4. Style tables (`formatCells`): header row bold + tinted background, consistent borders.

## House style (edit to taste)

Pick one accent color and stick to it across the doc. A safe default:

- **Title**: 24-28pt, bold, accent color.
- **H1**: 18pt bold, accent color. **H2**: 14pt bold, dark gray.
- **Body**: 11pt, near-black (`#1a1a1a`), 1.15 line spacing.
- **Tables**: header row bold on a light tint of the accent; thin gray gridlines; padded cells.
- **Spacing**: 12pt above each heading, 6pt below. No double blank lines.

> Replace the accent color and fonts above with your own brand once you have one.

## Checklist before delivering
- Heading hierarchy is consistent (no skipped levels).
- One accent color throughout — no rainbow.
- Tables have a styled header row and aligned columns.
- No leftover markdown artifacts (`**`, `##`) in the visible text.
- Read the doc back to confirm it renders cleanly.
