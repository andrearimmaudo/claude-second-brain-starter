# Output Verification Rule

## HARD RULE: verify before presenting

Every generated file MUST be verified before you present it. No exceptions.

### Documents (PDF, DOCX, XLSX, PPTX)
1. Read the file back with the Read tool.
2. Visually inspect every page: formatting renders, nothing truncated, no internal artifacts or placeholder text leaking into visible content.
3. If issues: fix and re-verify before presenting.

### HTML / web pages
1. Take a screenshot (the `/screenshot-website` skill, or a headless-browser/devtools tool).
2. Read the screenshot back to verify layout, readability, images loading.

### Data files (CSV, JSON)
1. Read back the file.
2. Verify columns, no truncated rows, proper encoding.

## When verification fails
- Fix the specific issue, then re-verify.
- If stuck after 2 attempts: explain the issue before presenting.

## Where to save outputs
- Files for the user → `~/Downloads/` (PDF preferred).
- For multi-step projects, keep deliverables in that project's `output/` folder.
