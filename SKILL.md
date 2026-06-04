---
name: project-docs
description: ALWAYS-ON living project documentation. Invoke at the START of every session in a git repository (before searching code, planning, or answering questions about the project), whenever the user asks to plan/implement/refactor/ship a feature, when the user mentions "the docs", "die Doku", "the project page", asks to "set up project docs / dokumentiere dieses Projekt", and AFTER any meaningful change to write updates back via the `<!-- claude:NAME:start -->` section markers. The doc lives at `project-docs/index.html` in the repo root — single source of truth for project state, file map, decisions, changelog, wishlist. Default trigger: any non-trivial task in a repo.
---

# project-docs — living, single-page repo documentation

This skill governs a documentation system that lives inside every project repo at `project-docs/`. The doc is the single source of truth for project state, architecture, file map, decisions, and changelog. It must be read at the start of plans and updated after meaningful changes.

## Three modes

### Mode A — READ (default at session start)

Before searching code, grepping, or proposing a plan in a repository:

1. Check `project-docs/index.html` at the repo root. If it does not exist, optionally suggest mode C (setup).
2. Read it. Pay attention to:
   - the `<script id="meta">` JSON block at the top → currentFocus, lastCompleted, nextUp, blockers, health
   - the **Architecture → File Map** → which file does what (skip the grep)
   - the **Decisions Log** → why earlier choices were made (don't silently undo them)
   - the **Wishlist** → backlog the user has parked
   - the **Glossary** → project-specific terminology
3. Also read `project-docs/MAINTENANCE.md` if present — it lists the editing rules.

If the user references "the docs", "the project page", "die Doku", they mean this file.

### Mode B — UPDATE (after meaningful work)

Update `project-docs/index.html` via surgical `Edit` calls between the `<!-- claude:NAME:start --> ... <!-- claude:NAME:end -->` markers. Never rewrite the whole file.

| What changed | Section marker to update |
|---|---|
| New feature, status change | `claude:features` + `claude:changelog` |
| Design token (color, font) | `claude:design:colors` or `claude:design:typography` + `claude:changelog` |
| New / renamed logo or brand asset | `claude:design:assets` (link to `../public/...`) |
| Spacing / layout convention change | `claude:design:spacing` + `claude:changelog` |
| UI visibly changed | re-run `take-screenshots.mjs`, update `claude:design:screenshots` captions |
| New major file / renamed module | `claude:architecture:filemap` |
| New external service | `claude:architecture:integrations` |
| New env var | `claude:architecture:env` |
| Architecturally significant choice | `claude:architecture:decisions` |
| Wishlist item added/completed | `claude:wishlist` (and move to `claude:features` when shipped) |

Always:
- bump `data-updated="YYYY-MM-DD"` on edited feature/section cards
- update the meta block's `lastUpdated` to today's ISO date
- at session end, update `lastCompleted` and `nextUp` in the meta block, clear `currentFocus`

Do NOT log:
- trivial typo fixes, whitespace, formatting-only changes
- internal refactors with no observable behavior change
- experiments reverted in the same session

### Mode C — SETUP (first-time creation in a new repo)

Triggered when the user explicitly asks to set up the documentation system, or when `project-docs/` is missing and they want it. The full step-by-step template lives in **`reference/SETUP.md`** in this skill — read it and follow it verbatim. High-level steps:

1. **Analyze the repo** — name, tagline, brand colors, fonts, logo, tech stack, entry points, architecture paragraph, file map (10–30 entries), conventions, integrations, DB schema summary, env var names (never secrets), commands, glossary, recent commits → seed changelog.
2. **Create `project-docs/`** with this layout:
   ```
   project-docs/
   ├── index.html          # self-contained, < 100KB, CSS+JS inline, images linked
   ├── MAINTENANCE.md      # project-agnostic editing rules
   ├── take-screenshots.mjs
   ├── screenshots/
   └── assets/             # logo lives here
   ```
3. **Write `index.html`** from the template in `reference/SETUP.md`, fill placeholders with real values. Keep every `<!-- claude:NAME:start --> ... <!-- claude:NAME:end -->` marker pair — they are how this skill makes surgical edits later.
4. **Write `MAINTENANCE.md`** — copy verbatim from `reference/MAINTENANCE.md` in this skill. It is project-agnostic.
5. **Write `take-screenshots.mjs`** — Playwright script from `reference/SETUP.md`. Adjust the `shots` array to actual app routes. Run it once if a dev server / live site is reachable.
6. **Wire CLAUDE.md** at repo root:
   - If it exists: prepend a `## Project context` block pointing at `project-docs/`.
   - If not: create one containing only that block.
7. **Verify**: all 6 tabs work in a browser, all marker pairs balanced, file map points at real paths, env vars are names only, index.html < 100KB.

## Editing protocol details

- Use the `Edit` tool with the surrounding marker comments as anchors so replacements stay scoped.
- Newest changelog entries go on top.
- Wishlist items carry a priority badge (`high`/`medium`/`low`) and an "Added: YYYY-MM-DD" line.
- Feature cards use a status badge (`done` / `wip` / `planned` / `deprecated`).
- When a wishlist item ships, move it into Features and add a changelog line.
- When something is removed, mark its feature card `deprecated` rather than deleting — preserve history.

## Don'ts

- Don't bypass the markers. Surgical edits are the whole point.
- Don't put secrets in `claude:architecture:env` — names only.
- Don't embed base64 images — always link from `screenshots/` or `assets/`.
- Don't auto-regenerate the file from scratch after the initial setup — accumulate history.
- Don't log churn (typos, whitespace, reverted experiments).
