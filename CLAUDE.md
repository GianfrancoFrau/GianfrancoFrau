# CLAUDE.md

Personal portfolio for [gianfrancofrau.com](https://gianfrancofrau.com), built with Astro 6. Static site with no client framework, deployed on Netlify.

The remote `GianfrancoFrau/GianfrancoFrau` is the GitHub profile repository: `README.md` is the public profile page and stays profile-style, not a project README.

## Commands

```bash
npm run dev      # Start dev server
npm run build    # astro check (type errors fail the build) then build to dist/
npm run preview  # Preview production build locally
npm run check    # Type-check only
npm run format   # Prettier all files in src/
```

## Architecture

**Stack:** Astro 6 (static output) + Tailwind v4. Routing is file-based under `src/pages/`. No Vue/React: interactivity lives in each Astro component's own `<script>` (bundled TypeScript), wired through `data-*` attributes.

**Layout hierarchy:** `BaseLayout.astro` (HTML shell, SEO, fonts, anti-FOUC, skip link) → `PageLayout.astro` (adds `SiteHeader` + `SiteFooter`, `<main id="main">`) → `ProjectLayout.astro` → pages. The home page builds its own shell around `BaseLayout`. Every page shares one 1200×630 PNG as social preview; `noindex` drops the canonical URL (404 page).

**Fonts** are self-hosted through `@fontsource/*` packages imported in `BaseLayout`: Inter (body), Bungee Shade (`font-heading`), Bungee (`font-heading-solid`). No requests to Google.

**Projects**: one content collection (`projects`) in `src/content.config.ts`, Markdown files in `src/content/projects/`. `published` is a quoted `'YYYY-MM'` date that orders projects newest first (`byNewest` in `src/lib/projects.ts`). The home shows them in `ProjectGallery` (one slide per view, always ending with the `ProjectPlaceholder` slide); a project with a `url` (its own landing page, like mark) links there and gets no page on the site; one without gets `/projects/<id>/`, whose Markdown body is the "about" story (`hasPage`/`projectLink` in `src/lib/projects.ts`). Astro 6 content API: use `entry.id` (not `slug`), `render(entry)` (not `entry.render()`), import `z` from `zod` and `glob` from `astro/loaders`.

**Tailwind v4** has no `tailwind.config.js`. Theme tokens live in `src/styles/global.css` (`@theme`/`@theme inline`), following shadcn naming; only the tokens the site uses are defined.

**Palettes**: colors come from `src/styles/palettes.css`, one block of `--p-*` tokens per palette and mode, selected by `data-palette` on `<html>`. `global.css` maps them onto the site tokens, so components never reference a palette directly. The list, default (`tyrrhenian`) and storage key live in `src/data/palettes.ts`; `PalettePicker.astro` switches palette. On the home page `--hero-accent` follows the hero subtitle gradient (`AnimatedTitle`) and tints accents, project cards included. Large titles use Bungee Shade through `ShadeText.astro`; below ~24px (section headings, footer) use solid Bungee, since the shade blurs.

**Dark mode** is driven by the `.dark` class on `<html>`, stored in `localStorage` like the palette. `BaseLayout` runs an inline script before first paint that applies both, to prevent FOUC. Default is dark. `ThemeToggle` renders both icons and lets `.dark` pick one, so it is right before any script runs.

**Motion**: every animation has a `prefers-reduced-motion` fallback, hover effects are mouse-only (`@media (hover: hover)`), and the home intro plays once per session (`HeroName`). Keep it that way for new effects.

## Code style

Prettier: no semicolons, single quotes, 2-space indent, 100-char line width, no trailing commas.

## Reference

| Path | Read when |
|---|---|
| `docs/brand/logo/` | You need the GFF logo, icon or wordmark in another size or variant (light/dark, with or without dot). Only the OG image is served, from `public/images/logo/`. |
