# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Personal portfolio for [gianfrancofrau.com](https://gianfrancofrau.com), built with Astro 6. Static site with no client framework, deployed on Netlify.

The remote `GianfrancoFrau/GianfrancoFrau` is the GitHub profile repository: `README.md` is the public profile page and stays profile-style, not a project README.

## Working conventions

**Language**
- Only the conversation with the user is in **Italian**.
- Everything written to the repository is in **English**: code identifiers, comments, docs, commit
  messages, and every file under `plan/` and `review/`.

**Plans and reviews**
- `plan/` and `review/` are local working notes: gitignored, never pushed or deployed (the repo is
  public).
- **Every development plan** (on request, or produced in plan mode) is saved in full to
  `plan/YYYY-MM-DD_HH-MM.md`, using the current timestamp from `date +%Y-%m-%d_%H-%M`.
- **Plans that span sessions** (several phases or steps) open with a `## Status` section right
  after the date: the branch, what is done (with its commits and reviews), the next step and any
  open questions. It is updated at the end of every phase; it and the item ticks are the only
  parts of a plan edited after it is written.
- **Resuming work:** on a `feat/` or `fix/` branch, first read the `## Status` of the plan that
  names that branch (`grep -l "<branch>" plan/*.md`).
- **Multi-phase work** runs one phase at a time: implement, tick the plan and update its Status,
  then stop and report. Review findings are fixed before the commit, which happens only when
  asked, with a proposed message. The next phase starts only when the user says so.
- **Every code review** is saved in full to `review/YYYY-MM-DD_HH-MM.md` (same timestamp rule) and
  also shown in the reply.
  - Right after the date, every report opens with a `## ☑️ Checklist`: one task-list line per
    finding, linked to it, e.g. `- [ ] [MD-1](#md-1) — title`.
  - Each finding heading carries an explicit anchor so the links work in any renderer:
    `### <a id="md-1"></a>[MD-1] title`.
  - When a finding is fixed, tick its box (`- [x]`) in the report where it was raised, as part of
    the same change.

**Code**
- Well structured and organised, readable by a human developer seeing it for the first time: clear
  names and small, single-purpose components over clever code.
- Comments only where they add something: non-obvious choices, invariants, workarounds, things to
  be careful about. Never restate what the code already says.
- Tests wherever possible, and meaningful: real behaviour, rules, edge cases, regressions of past
  bugs — not trivial getters, framework behaviour, or restatements of the implementation. A bug fix
  comes with a test reproducing the bug whenever feasible.

**Commits**
- Subject: one line in Conventional Commits form, `type(scope): description` (`feat`, `fix`,
  `chore`, `docs`, `refactor`, `test`, `style`, `perf`, `build`, `ci`; scope optional).
- Body only when the change needs it: a blank line, then short bullet points.
- No `Co-Authored-By` trailer. Commit only when asked.

**Branches and releases**
- `master`: production code, deployed by Netlify (this repo predates the `main` naming). It only
  receives merges from `develop` at release time.
- `develop`: integration branch for ongoing development.
- `feat/<topic>`: one branch per feature, from `develop`; merged into `develop` (`--no-ff`) when
  the feature is complete.
- `fix/<topic>`: targeted fixes, from `develop` and merged back into `develop`.
- **Release** (only when asked): bump the version (semver), merge `develop` into `master`
  (`--no-ff`) and create an annotated tag `vX.Y.Z` on the merge commit (tags before v4 have no `v`).
  Push only when explicitly asked.
- Keep work branches after merging; delete a branch only when explicitly asked.

## Commands

```bash
npm start          # Alias of dev: brings the site up at localhost:4321, Ctrl+C stops it
npm run dev        # Dev server
npm run build      # astro check (type errors fail the build) then build to dist/
npm run typecheck  # astro check only
npm run preview    # Serve the production build from dist/
npm run format     # Prettier all files in src/
npm run clean      # Remove dist/, .astro/ and node_modules/
npm run reset      # clean + npm ci + build, from a blank slate
```

- No test suite and no linter (Prettier only). Check changes in the browser: light and dark, a few
  palettes, phone width, and `prefers-reduced-motion`.
- The lockfile is committed; `.npmrc` sets `package-lock=true` against a global npm config that
  disables it.
- The Astro dev toolbar can be turned off once per machine with `npx astro preferences disable devToolbar`.

## Architecture

**Stack:** Astro 6 (static output) + Tailwind v4. Routing is file-based under `src/pages/`. No Vue/React: interactivity lives in each Astro component's own `<script>` (bundled TypeScript), wired through `data-*` attributes.

**Layout hierarchy:** `BaseLayout.astro` (HTML shell, SEO, fonts, anti-FOUC, skip link) → `PageLayout.astro` (adds `DotSpotlight`, `SiteHeader` + `SiteFooter`, `<main id="main">`) → `ProjectLayout.astro` → pages. Pages: `/` is only the hero, one screen tall (`min-h-svh`), and builds its own shell around `BaseLayout`; `/whoami/`, `/experience/`, `/projects/` and `/contacts/` each hold one section, titled by `SectionHeading level="h1"`, and match the `SiteHeader` nav labels (current one gets `aria-current`). The home redirects old `/#<section>` links to the pages. Every page shares one 1200×630 PNG as social preview; `noindex` drops the canonical URL (404 page).

**Fonts** are self-hosted through `@fontsource/*` packages imported in `BaseLayout`: Inter (body), Bungee Shade (`font-heading`), Bungee (`font-heading-solid`). No requests to Google. `BaseLayout` also preloads the latin file of every weight on every page, so a weight first used on a later page doesn't load mid view transition; add new weights there too.

**Projects**: one content collection (`projects`) in `src/content.config.ts`, Markdown files in `src/content/projects/`. `published` is a quoted `'YYYY-MM'` date that orders projects newest first (`byNewest` in `src/lib/projects.ts`). `/projects/` shows them in `ProjectGallery` (one slide per view, always ending with the `ProjectPlaceholder` slide); a project with a `url` (its own landing page, like mark) links there and gets no page on the site; one without gets `/projects/<id>/`, whose Markdown body is the "about" story (`hasPage`/`projectLink` in `src/lib/projects.ts`). Astro 6 content API: use `entry.id` (not `slug`), `render(entry)` (not `entry.render()`), import `z` from `zod` and `glob` from `astro/loaders`.

**Tailwind v4** has no `tailwind.config.js`. Theme tokens live in `src/styles/global.css` (`@theme`/`@theme inline`), following shadcn naming; only the tokens the site uses are defined.

**Palettes**: colors come from `src/styles/palettes.css`, one block of `--p-*` tokens per palette and mode, selected by `data-palette` on `<html>`. `global.css` maps them onto the site tokens, so components never reference a palette directly. The list, default (`tyrrhenian`) and storage key live in `src/data/palettes.ts`; `PalettePicker.astro` switches palette. On the home page `--hero-accent` follows the hero subtitle gradient (`AnimatedTitle`) and tints accents; elsewhere accents fall back to `--signal`. Large titles use Bungee Shade through `ShadeText.astro`; below ~24px (section headings, footer) use solid Bungee, since the shade blurs.

**Dark mode** is driven by the `.dark` class on `<html>`, stored in `localStorage` like the palette. `BaseLayout` runs an inline script before first paint that applies both, to prevent FOUC. Default is dark. `ThemeToggle` renders both icons and lets `.dark` pick one, so it is right before any script runs.

**Motion**: every animation has a `prefers-reduced-motion` fallback, hover effects are mouse-only (`@media (hover: hover)`), and the home intro plays once per session (`HeroName`). Keep it that way for new effects. Page changes use cross-document view transitions (CSS only, in `global.css`): `site-header` stays put, `page` (each `<main>`) slides out and fades in; browsers without support just navigate. `PageLayout`'s `data-page-reveal` fades up each block of the page in turn, in every browser: every page wraps its content in one element (`<section>`, `<article>`), whose children are the blocks. The home's `<main>` keeps the same box as `PageLayout`'s, or the transition scales the content.

## Code style

Prettier: no semicolons, single quotes, 2-space indent, 100-char line width, no trailing commas.

## Reference

| Path | Read when |
|---|---|
| `docs/brand/logo/` | You need the GFF logo, icon or wordmark in another size or variant (light/dark, with or without dot). Only the OG image is served, from `public/images/logo/`. |
