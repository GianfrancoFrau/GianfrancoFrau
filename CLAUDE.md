# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Personal portfolio for [gianfrancofrau.com](https://gianfrancofrau.com), built with Astro 6. Static site with no client framework, deployed on Netlify.

The remote `GianfrancoFrau/GianfrancoFrau` is the GitHub profile repository: `README.md` is the public profile page and stays profile-style, not a project README.

## Branches

`master` is production, deployed by Netlify (the repo predates the `main` naming). Release tags
are `vX.Y.Z` from v4 on; older tags have no `v`.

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
- The lockfile is committed; `.npmrc` sets `package-lock=true` so it is always written.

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
