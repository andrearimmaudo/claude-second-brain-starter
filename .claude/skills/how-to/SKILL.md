---
name: how-to
description: "Deep research skill that produces a validated, scored how-to guide on any topic. Launches 5 parallel research agents (YouTube, Official Docs, Reddit, X/Twitter, Community Docs) — all running on Sonnet — that independently find, evaluate, and score the best resources. The main agent (Opus) then cross-validates and ranks all findings into a single actionable how-to with confidence scores per step. Use this skill whenever the user asks: 'how do I', 'how to', 'teach me', 'guide me', 'show me how', 'research how to', 'find the best way to', 'what is the best approach to', or any request to learn how to do something new — even if they don't say 'how-to' explicitly. Also triggers on: 'how-to research', '/how-to', 'research [topic]' when the goal is learning a process or technique (not market/audience research). English keywords: 'research how to', 'make a how to research', 'how to research on', 'do a how-to on'. Italian keywords: 'ricerca how to', 'fammi una ricerca how to', 'how to su', 'ricerca su come fare', 'come si fa', 'insegnami', 'fammi vedere come'. IMPORTANT: If the user does not specify a topic, ask them what they want to learn before proceeding."
argument-hint: "[topic to research]"
---

# How-To Research Skill

Deep research engine that produces validated, confidence-scored how-to guides by mining multiple source types in parallel.

## Pre-flight

If the user did NOT specify a topic, ask:
> "What topic do you want a how-to guide on?"

If the topic is ambiguous, clarify scope:
> "Do you mean [interpretation A] or [interpretation B]? And what's your experience level — beginner, intermediate, or advanced?"

## Architecture

```
User: /how-to [topic]
        │
        ├── howto-youtube      (Sonnet) — relevance-ranked videos + transcripts
        ├── howto-official-docs (Sonnet) — canonical documentation
        ├── howto-reddit        (Sonnet) — last 30 days, practitioner tips
        ├── howto-x             (Sonnet) — last 30 days, expert threads
        └── howto-community     (Sonnet) — tutorials, blogs, GitHub
                │
        ◄── All 5 return structured findings ──►
                │
        Main context (Opus): Cross-validate → Rank → Score → Output
```

**Model split**: Research agents run on Sonnet (fast, parallel). Evaluation and synthesis runs on Opus (the main context) for deeper reasoning and cross-validation.

**Constraint**: Subagents cannot spawn other subagents. Each agent works independently.

---

## PHASE 1 — Launch 5 Research Agents in Parallel

Spawn ALL 5 agents in a **single message** using parallel Agent tool calls. Calculate the date 30 days ago from today for the Reddit and X agents.

### Agent 1: YouTube
- **subagent_type**: `howto-youtube`
- **Prompt**: `Research "{TOPIC}" on YouTube. Find the most relevant tutorial videos, rank them by topic relevance (not just views), transcribe the top 3, and extract actionable steps. Today's date is {TODAY}.`

The howto-youtube agent finds videos via WebSearch and transcribes the top ones with the bundled `scripts/yt_transcript.py` (needs `pip install youtube-transcript-api` once). Its key differentiator is **ranking by how central the topic is to each video** — not just popularity.

### Agent 2: Official Docs
- **subagent_type**: `howto-official-docs`
- **Prompt**: `Research "{TOPIC}" by finding and reading the official/canonical documentation. Extract prerequisites, step-by-step procedures, configuration options, best practices, and limitations. Today's date is {TODAY}.`

### Agent 3: Reddit
- **subagent_type**: `howto-reddit`
- **Prompt**: `Research "{TOPIC}" on Reddit. Find discussions from the last 30 days only (after {DATE_30_DAYS_AGO}). Extract real-world tips, common mistakes, and practitioner insights. Today's date is {TODAY}.`

The howto-reddit agent uses `after:` date operators and verifies dates from fetched pages. It discards anything older than 30 days.

### Agent 4: X/Twitter
- **subagent_type**: `howto-x`
- **Prompt**: `Research "{TOPIC}" on X/Twitter. Find posts and threads from the last 30 days only (after {DATE_30_DAYS_AGO}). Extract expert takes, thread tutorials, and quick tips. Today's date is {TODAY}.`

The howto-x agent uses the same date-filtering strategy as Reddit.

### Agent 5: Community Docs
- **subagent_type**: `howto-community`
- **Prompt**: `Research "{TOPIC}" by finding the best community tutorials, blog posts, courses, and GitHub repos. Focus on comprehensive, recent resources. Today's date is {TODAY}.`

---

## PHASE 2 — Evaluate & Cross-Validate (Main Context — Opus)

After ALL 5 agents return, YOU (the main Opus context) perform the evaluation. This is where the deeper reasoning happens.

### Step 1: Inventory all findings

Create a master list of every step, tip, tool, and insight returned by all 5 agents. Tag each with its source type.

### Step 2: Cross-validate

For each step or finding:

1. **Count corroboration**: How many source types mention this?
2. **Assign confidence**:

| Sources agreeing | Confidence | Label |
|------------------|------------|-------|
| 5/5 | Very High | [+++++] |
| 4/5 | High | [++++] |
| 3/5 | Good | [+++] |
| 2/5 | Medium | [++] |
| 1/5 | Low | [+] |
| Sources contradict | Disputed | [~] |

3. **Flag contradictions**: Note both positions and which source type supports each.

### Step 3: Rank sources

Calculate weighted quality score for each individual source:
- Official Docs: weight 1.5x (highest authority)
- YouTube (transcribed): weight 1.2x (verified content)
- Community Docs: weight 1.0x
- Reddit: weight 0.8x
- X/Twitter: weight 0.7x (shortest-form, least verifiable)

### Step 4: Build the synthesis

Merge findings into a single coherent procedure. Where sources offer different approaches, present the best-corroborated one as primary and alternatives in a comparison table.

---

## PHASE 3 — Output

Produce the final how-to guide:

```markdown
# How To: {TOPIC}

**Research date**: {date}
**Sources analyzed**: {N} videos, {N} doc pages, {N} Reddit threads, {N} X posts, {N} tutorials
**Overall confidence**: {Very High / High / Medium / Low}
**Best single resource**: [{title}]({url}) — Score: {X/10}

---

## Prerequisites
- [requirement] [confidence label]

## Step-by-Step Guide

### Step 1: [Title]
[confidence label] — Corroborated by: {source types}

[Detailed instructions synthesized from all sources]

> **Tip**: [practical tip from Reddit/community]
> **Warning**: [gotcha or common mistake]

### Step 2: [Title]
[...]

## Common Mistakes to Avoid
1. [mistake] — [confidence label] — mentioned by {N} sources
2. [...]

## Tools & Resources
| Tool | Purpose | Recommended by | Score |
|------|---------|----------------|-------|
| [tool] | [purpose] | [N sources] | [X/10] |

## Alternative Approaches
| Approach | Best for | Source | Confidence |
|----------|----------|--------|------------|
| [A] | [use case] | [source] | [label] |

## Disputed Points
- [topic]: [position A] vs [position B] — evidence: [...]

## Source Quality Summary
| Source | Type | Score | Recency | Authority | Depth |
|--------|------|-------|---------|-----------|-------|
| [name] | YouTube | X/10 | X/3 | X/3 | X/3 |
| [name] | Official | X/10 | X/3 | X/3 | X/3 |
| [...] | [...] | [...] | [...] | [...] | [...] |

## Top 5 Resources (ranked)
1. [{title}]({url}) — {type} — Score: {X/10} — {why it's good}
2. [...]

---
*Generated by how-to research skill — {N} sources cross-validated across 5 channels*
```

### Save

Save the how-to guide to: `~/Downloads/how-to-{topic-slug}-{YYYY-MM-DD}.md`

Also display a summary in the conversation with the top 3-5 steps and confidence scores.

---

## Edge Cases

- **No official docs** (e.g. a general technique, not a specific tool): The howto-official-docs agent returns "no canonical source found". Other 4 agents compensate. Adjust confidence labels to out of 4 instead of 5.
- **No YouTube results**: YouTube agent reports nothing relevant. Adjust scoring denominator.
- **All sources are low quality**: Flag the guide as "Low confidence — limited quality sources" and recommend independent verification.
- **Topic is too broad**: Ask to narrow scope before launching. "How to code" → "How to build a REST API with FastAPI"
- **Non-English topic**: Agents should search in both English and the relevant language.
