# HaveSomeCode landing page

Static personal site. Production source is `client/`; `dist/` is generated. `DESIGN.md` defines the Editorial Authority system; design tokens and self-hosted fonts live in `client/assets/`. `tests/` contains site checks, `sketches/` earlier directions, and `submission/` award material.

## Development and checks

- `make dev` serves `client/` with `npx http-server`.
- `python3 tests/test_site.py -v` runs the site tests.
- `npx -y html-validate 'client/*.html'` and `npx -y @google/design.md lint DESIGN.md` validate HTML and design documentation; npx may download tools.
- `make build` deletes `dist/` and copies `client/` into it.

Preserve semantic content, no-JavaScript and reduced-motion fallbacks, accessible navigation, local assets, and the design specification. Refresh production audit claims after material changes.

## Boundaries

Vercel serves the production site; `make deploy-preview` and `make deploy-prod` build and deploy externally. Review the preview and validation before production deployment. Submission materials are not a submission: account, payment, publication and infrastructure actions need applicable authorization. Keep private information and credentials out of source and artifacts.

## Shared workspace rules

Read and follow the shared workspace policy for every project, including projects with real users.

@/home/hermes/repos/prompts-lib/AGENTS_WORKSPACE.md

## Shared building rules

Read the shared file below before changing this project. Its development rules apply only if the project has no real users yet; confirm that status before applying them. Existing project-specific security, data-preservation, and release requirements still apply.

@/home/hermes/repos/prompts-lib/AGENTS_BUILDING.md

Record project-specific corrections in this project's `## Lessons` section, not in the shared file.

## Lessons

- When styling anything on the paper background, use theme variables (`--foreground`, `--muted`, `--accent`, `--border`), never the dark-palette hex values; only `.hero` and `.card` stay dark in light mode. Check both `data-theme` values before deploying.

- When changing `client/assets/site.js`, refresh its sha256 in `scripts/renderer-manifest.json`, or `npm test` fails on renderer drift. Click counting (beacon, Worker `/click` and `/report`, weekly Discord cron) is described in `docs/clicks.md`.

- When a card ships a file read at build time (copy, prompts), put it in `content/`, not `docs/`: `docs/` is in `.vercelignore`, so the Vercel build fails and prod keeps the previous build.

- Pushing `master` auto-deploys production (~1 min): skip `make deploy-prod`, check `npx vercel ls havesomecode-landing`. Any other branch gets a preview (alias via `vercel inspect`).
- Articles go through `node scripts/article.mjs publish` (called by Hermes Comm after the owner's click): it pins the snapshot and refreshes `scripts/renderer-manifest.json`. Never edit `content/published.json` by hand.
- `client/factory.html` is generated in the private repo `Zacaria-hermes-homelab-map`: never edit it by hand, the next update would overwrite it. Change it there, following that repo's `AGENTS.md`. Never copy the generator or its source page here: this repo is public.
- Cards for www.havesomecode.io belong in this repo (Vercel `havesomecode-landing`), not the CV/blog monorepo.
- Testing Stripe Checkout: pay with Bancontact → "Authorize Test Payment", no card number typed.
