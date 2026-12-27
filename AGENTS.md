# AGENTS.md

This file provides guidance to coding agents (Codex, and Claude Code through `CLAUDE.md`, which imports it) when
working with code in this repository.

## Commands

```bash
bun install          # Install dependencies (bun only; bun.lock is the lockfile)
bun dev              # Dev server on :3000
bun run build        # Production build (also type-checks)
bun run lint         # ESLint (eslint-config-next core-web-vitals + typescript)
bunx tsc --noEmit    # Type-check without building
```

There is no test suite. Validate with `bun run lint` and `bun run build`. UI work is not done until it has been
checked at desktop (1440 px) and phone (390 px) widths with Playwright screenshots (`bunx playwright`; it is not a
dependency). Screenshots worth keeping go in `design/screens/<name>.<width>[.full].png`.

## Stack

Next.js 16 App Router, React 19, TypeScript (strict), plain CSS, deployed on Vercel at berkay.se. No database: all content is hardcoded in `lib/data/` (see `CONTENT.md`). The one API route is
`app/api/ask/route.ts`, which adds a model's answer to `/ask` (`ANTHROPIC_API_KEY` on Vercel; without it the page is search only).

## Design

The site has one look, "Full colour", specified in [`design/README.md`](design/README.md). Read it before any visual change. In short: one strong hue at a time, one huge word that wears the colour before it, one real
picture, few words. Budget: one large moment per page, one main button, nothing in boxes.

## Layout

- `app/[lang]/`: every page, in English and Swedish. `next.config.mjs` maps the plain addresses to `en`; Swedish lives under `/sv`.
- `app/site.css`: tokens and the shared parts. A page with styles of its own has a CSS file beside it.
- `components/site/`: what all pages share (header, menu, word, pour, film, foot, the shell script). `components/<page>/`: the parts of one page.
- `lib/site/`: colours, type fitting, languages, metadata and the design's own words.
- Server components by default. A client component is small, does one thing, and gets only the text it shows. Never import `lib/data` or `lib/site/fields.ts` from one.

## Content

- Projects: one module per project in `lib/data/projects/<id>.ts` (type `Project` in `types/index.ts`). To add one,
  import it in `lib/data/portfolio-data.ts`, add it to `projects` and give it a `year` and `tags` in `projectMeta`.
  Project ids must be unique and URL-safe; they drive `/projects/[id]` and the sitemap.
  A page composed by hand has a file in `app/[lang]/projects/(one)/<id>/`, so it carries only its own CSS; without one a project gets the plain page.
- Left out by the owner, and never to be added again: Atom, Free TV, Agent tooling (wikillm and the other small tools),
  Spotifast, Perfect Six, Clairvoyant, Snapgredient, Primitive UI and Retrofy. Their old addresses lead to `/projects`.
- Papers: `lib/data/papers.ts` lists them (thesis first); each paper's content is its own module in `lib/data/`.
  Paper text is rendered to HTML with KaTeX on the server by `renderLatex` (`lib/utils/latex-helpers.ts`), called
  from `app/(site)/papers/[id]/page.tsx`, which also imports the KaTeX CSS.
- Ask the site: `lib/ask/docs.ts` builds the search index from `lib/data` (projects, paper abstracts, experience,
  contact) and `lib/ask/search.ts` scores it, in the browser and in the route. Never index the thesis benchmark data
  or anything else under the Ericsson NDA. `bun lib/ask/check.ts` checks both.
- Photos: `lib/data/photos.ts`, files in `public/images/photography/<place>-<n>.webp` (1800 px), `-sm.webp`
  (720 px) and `-xl.webp` (2880 px), made by `design/tools/photos.py` with only the colour profile kept.
- Images are served unoptimized (`next.config.mjs`), so use plain `<img>` with the
  `@next/next/no-img-element` disable comment, as the existing pages do.

## Languages (EN/SV)

Every text a visitor sees exists in English and Swedish. Facts carry both in `lib/data` (`Text`), the design's own words in `lib/site/copy.ts` or a `copy` object in the page's file. A page gets its language from
`params.lang` and makes links with `to(lang, path)`.

## Conventions

- Server components by default; add `"use client"` only for state, effects or handlers.
- Imports use the `@/*` alias. ESLint flags unused imports.
- File names are kebab-case; components are PascalCase, variables and functions camelCase.
- External links use `target="_blank"` with `rel="noopener noreferrer"`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
