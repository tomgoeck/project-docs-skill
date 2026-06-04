# project-docs — first-time setup template

This is the verbatim template for Mode C (first-time creation). Follow these steps when a repo has no `project-docs/` directory yet.

---

## Mission

Create a folder `project-docs/` at the repo root containing:

```
project-docs/
├── index.html          # Single source of truth — rich HTML, branded per project
├── MAINTENANCE.md      # Rules for how Claude maintains this going forward
├── take-screenshots.mjs
├── screenshots/
└── assets/             # Project logo, custom graphics referenced by index.html
```

**Critical constraints:**

- `project-docs/` is **visible** (no leading dot) and can be committed to git.
- `index.html` must be **self-contained** (CSS inline, JS inline, no build step).
- Images are **linked** (never base64).
- Never include secrets — env var **names only**.
- Use the exact `<!-- claude:NAME:start --> ... <!-- claude:NAME:end -->` comment markers — they enable surgical edits later.
- Target size for `index.html`: under 100KB.

---

## Step 1 — Analyze the codebase

Gather these facts by reading the repository:

| Fact | Source |
|---|---|
| Project name, 1-line tagline | README, package.json, site footer |
| 2-sentence elevator pitch | Synthesize from README + landing page |
| Brand colors (primary + accent + neutrals) | tailwind config / CSS variables / logo |
| Fonts | tailwind config / CSS / @font-face |
| Logo path | public/ or assets/ — copy into `project-docs/assets/logo.png` (or .svg) |
| Tech stack with versions | package.json, lockfile, Dockerfile |
| Entry points | next.config, main file, app/layout |
| Architecture in 1 paragraph | Synthesize: frontend ↔ backend ↔ DB ↔ external services |
| **File Map (10–30 entries, top-level only)** | Walk top-level dirs; map user-facing concepts → file paths |
| Conventions | Folder structure, naming, state management, commit style |
| External integrations + purpose | API calls in code, package.json dependencies |
| DB schema summary | prisma/schema.prisma or migrations |
| Env var names | `.env.example` (never read `.env`) |
| Common commands | package.json scripts, README, Makefile |
| Domain glossary | Comments, unique terms, README "concepts" sections |
| Recent commits → seed changelog | `git log --oneline -20` |

---

## Step 2 — take-screenshots.mjs

Copy `reference/take-screenshots.mjs` from this skill into `project-docs/`. Adjust the `shots` array to match real routes of the project. Run it once if a dev server or live site is reachable:

```bash
SITE_URL=http://localhost:3000 node project-docs/take-screenshots.mjs
```

Requires `playwright` installed (`npm i -D playwright && npx playwright install chromium`).

---

## Step 3 — index.html

Use `reference/index.template.html` from this skill as the scaffold. **The structure, CSS, marker pairs, tab navigation, interactive wishlist form, asset grid, and spacing-table JavaScript are all generic and stay as-is**. Only replace project-specific *content* (project name, tagline, logo path, brand colors in `:root`, feature cards, file map rows, env vars, decisions, glossary, etc.).

**How to adapt for a new project:**
1. Copy `reference/index.template.html` → `project-docs/index.html` in the target repo.
2. Update the `<title>`, `<header>`, and `<script id="meta">` block with the new project's name, tagline, URL.
3. Update CSS custom properties `--brand-primary` and `--brand-accent` in `:root` to the project's actual brand colors.
4. Replace the contents of every `claude:*` section between its markers with project-specific text (keep the markers!).
5. Copy the project's logo into `project-docs/assets/logo.png`. Add other brand assets and update the `claude:design:assets` cards to link to them via `../public/...` or `../static/...` paths.
6. Adjust `take-screenshots.mjs` `shots` array to the project's real routes; run it.

**Do not** strip out the interactive wishlist form, the asset grid, the spacing-tokens grid, or the JavaScript at the bottom — those are part of the reusable system. The file MUST contain all of these marker pairs, balanced:

```
claude:meta            claude:header
claude:overview        claude:overview:pitch    claude:overview:status
claude:overview:health claude:overview:blockers
claude:features
claude:design          claude:design:colors     claude:design:typography
claude:design:assets   claude:design:spacing    claude:design:screenshots
claude:architecture    claude:architecture:stack
claude:architecture:overview     claude:architecture:filemap
claude:architecture:entrypoints  claude:architecture:conventions
claude:architecture:integrations claude:architecture:db
claude:architecture:env          claude:architecture:commands
claude:architecture:decisions    claude:architecture:glossary
claude:wishlist
claude:changelog
```

Required tabs (must all be wired up via the `<button class="tab">` nav and `<section class="panel">` blocks): **Overview · Features · Design · Architecture · Wishlist · Changelog**.

The `<script id="meta">` block holds session state:

```json
{
  "project": "...",
  "tagline": "...",
  "url": "...",
  "lastUpdated": "YYYY-MM-DD",
  "currentFocus": "—",
  "lastCompleted": "Initial project-docs setup",
  "nextUp": "—",
  "blockers": [],
  "health": { "featuresDone": 0, "featuresTotal": 0 }
}
```

---

## Step 4 — MAINTENANCE.md

Copy `reference/MAINTENANCE.md` from this skill verbatim. It's project-agnostic.

---

## Step 5 — Wire CLAUDE.md

Check the repo root for `CLAUDE.md`:

- **If it exists:** Prepend at the top:
  ```markdown
  ## Project context
  Always read `project-docs/index.html` and `project-docs/MAINTENANCE.md` before planning any task in this repository. They contain the authoritative project state, file map, and editing protocol.
  ```
- **If it doesn't exist:** Create it with only that block.

---

## Step 6 — Verify

- [ ] `project-docs/index.html` opens in a browser, all 6 tabs work
- [ ] All `<!-- claude:*:start --> ` / `<!-- claude:*:end -->` marker pairs balanced
- [ ] Brand colors and logo reflect the actual project
- [ ] File Map has 10–30 entries pointing to real paths
- [ ] Screenshots/ folder has at least 3 captured PNGs (or placeholders + a note)
- [ ] `claude:design:assets` links to real files in the repo (logo, hero images, …)
- [ ] `claude:design:spacing` reflects the project's actual spacing/Breakpoint system
- [ ] Interactive wishlist form is present and the JS at the bottom is intact
- [ ] Architecture overview is one concrete paragraph
- [ ] Env vars are names only — no secrets
- [ ] Decisions log has at least 1 entry (the choice to introduce this docs system counts)
- [ ] Changelog has the initial setup entry
- [ ] `MAINTENANCE.md` matches `reference/MAINTENANCE.md`
- [ ] `CLAUDE.md` points at `project-docs/`
- [ ] `index.html` < 100KB

When done, tell the user what was extracted from the codebase, anything that was unclear (so they can fill it in), and any guessed paths in the file map that need verification.
