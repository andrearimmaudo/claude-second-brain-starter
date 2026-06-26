# raw/ — your source of truth

This is the layer **you** own and edit by hand. One markdown file per topic. Claude reads these, never rewrites them.

## Good starter files
- `me.md` — who you are, how you work, what you want.
- `team.md` — the people you work with (name, role, how to reach them).
- `projects.md` — what you're working on and why.
- `tools.md` — the apps/services in your stack.
- `decisions.md` — important decisions as you make them.

## Tips
- Write like notes, not prose. Bullet points are fine.
- When a file gets big, split it (e.g. `team/` folder with one file per person).
- After editing raw files, run `/vault sync context` so the wiki catches up.
- Anything sensitive goes in `../private/` instead (gitignored, never indexed).
