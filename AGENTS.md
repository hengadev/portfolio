# Portfolio — agent crib sheet

Personal portfolio site: SvelteKit 2 + Svelte 5 (runes) + Tailwind 4, bilingual EN/FR, adapter-node, shipped as a Docker image to the homelab. **No database.**

## Layout

- `src/routes/(pages)/` — public pages, including `contact`
- `src/routes/(project)/`, `src/routes/(experiment)/`, `links/`, `soon/` — other route groups
- `src/lib/server/` — server-only modules; never import from client code
- `src/lib/i18n/locales/{en,fr}.json` — **all** user-facing copy; components use svelte-i18n `$_()`; fallback locale is `fr`
- `src/lib/{components,sections,actions,constants,theme,assets}` — shared front-end code
- `CONTEXT.md` — domain glossary (Project, Demo, Demo Role, Block component, ProjectDetail); use its vocabulary
- `docs/prd/`, `docs/issues/` — gitignored local planning notes; not part of the app

## Commands

- `pnpm dev` — dev server
- `pnpm check` — svelte-check; the type gate (orchestration runs diff against a baseline of pre-existing errors)
- `pnpm test` — vitest unit tests; no DB, fake network at the boundaries
- `pnpm lint` / `pnpm format` — eslint + prettier. The repo is **not** fully prettier-clean: never reformat files you didn't touch
- Never build the Docker image, push, or deploy — that's the homelab's job, not this repo's

## Conventions

- Server secrets via `$env/dynamic/private` (see `src/hooks.server.ts` and the contact action). New vars must be documented in `.env.example`; never commit secrets
- Conventional commits (`feat:`, `fix:`, `docs:`, `chore:`); no Co-Authored-By trailers
- Svelte 5 runes (`$state`, `$props`, `$derived`) in new code — no legacy stores or reactive `let`
- Match the style of the file you are editing

## Work cheaply

- grep first, then read line ranges; trim command output
- run only the tests you touched; the full unit suite once, at the end
- no unrelated refactors; don't fix pre-existing type errors
