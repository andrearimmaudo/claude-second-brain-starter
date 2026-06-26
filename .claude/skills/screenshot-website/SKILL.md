---
name: screenshot-website
description: Takes clean screenshots of any website using Puppeteer with stealth mode. Bypasses Cloudflare, blocks cookie banners, scrolls to load lazy content. Saves full-page PNG screenshots. Use for competitor analysis, CRO audits, brand references, visual research. Triggers on screenshot website, screenshotta sito, screenshot siti, reference screenshot, competitor screenshot, visual audit.
user-invocable: true
---

# Screenshot Website Skill

Takes clean, full-page screenshots of websites using a headless browser with stealth mode (bypasses Cloudflare), cookie banner blocking, lazy content loading, and full-page capture.

## Script

Run via Bash:
```bash
cd ${CLAUDE_SKILL_DIR}/scripts && node screenshot.mjs <output_dir> <brand_name> "label=url" ...
```

## Parameters

- `output_dir`: Where to save screenshots
- `brand_name`: Prefix for filenames (e.g. `aesop` -> `aesop-homepage.png`)
- `label=url`: One or more labeled URLs

## Examples

```bash
cd ${CLAUDE_SKILL_DIR}/scripts && node screenshot.mjs ~/Downloads/screenshots aesop \
  "homepage=https://www.aesop.com" \
  "product=https://www.aesop.com/us/c/skin/" \
  "about=https://www.aesop.com/us/r/the-athenaeum"
```

## Parallel batch:
```bash
cd ${CLAUDE_SKILL_DIR}/scripts
node screenshot.mjs ~/Downloads/moodboard brand1 "homepage=https://brand1.com" &
node screenshot.mjs ~/Downloads/moodboard brand2 "homepage=https://brand2.com" &
wait
```

## After screenshots

Always verify a few with Read tool to confirm no cookie banners or Cloudflare blocks.

## Dependencies

If missing: `cd ${CLAUDE_SKILL_DIR}/scripts && npm install`
