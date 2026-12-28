# HaveSomeCode public site

Static personal publication for Zacaria Chtatar. Notion is the writing place; Hermes Comm (`Zacaria/hermes-comm`) previews articles and, after the owner's click, publishes through `scripts/article.mjs`. Article content renders only from `content/published.json`, without Notion credentials or runtime content access. `havesomecode-admin` no longer publishes content; it keeps the `/appearance` workshop. A separate server-only Neon reader supplies the owner's site/CV appearance settings.

## Develop and verify

```sh
npm ci --ignore-scripts
make dev
```

`make dev` builds and serves `dist/`. The renderer is `scripts/render.mjs`, validation is `scripts/schema.mjs`, static assets/utility pages are in `client/`. No canonical homepage is hand-edited in `client/`; the build generates it from the snapshot. Invalid content or missing/unsafe media fails the build without replacing last-known-good output.

```sh
npm test
make build
npm run lint
npm run format:check
npm run test:browser
npx -y @google/design.md lint DESIGN.md
git diff --check
```

Browser tests use `/usr/bin/brave-browser`; set `HSC_BROWSER_EXECUTABLE` for an installed alternative. The loopback-only harness contains synthetic fixtures for published block/search/topic tests. No test fixture, preview, source JSON or private DTO is copied to production output. Browser captures and JSON results live in ignored `.local/`.

## Content and preview contract

Read `docs/public-renderer.md` for exact DTO/digest rules, safe media/link policies, exports and preview integration. `DESIGN.md` is the Uncommon Web-inspired Instrument Serif / Geist / Geist Mono design, with explicit Light/Dark/Auto controls. The self-hosted Geist font's SIL OFL is in `licenses/`.

The 40 approved appearance palettes stay in source. `HSC_APPEARANCE_DATABASE_URL` is a server-only restricted SELECT credential, never a browser variable. Default appearance is Teknium, soft hero band, Instrument Serif / Geist / Mono. Article previews inline the live appearance when available. Real first-paint and cache measurements determine whether Neon is retained.

The site keeps the approved Club Med scale sentence, talk, CV and contacts; projects come from `content/projets.md` and appear at `/projets`, behind the French SMB-offer homepage specified in `docs/homepage-script.md` (see `DESIGN.md`). Empty article/search/topic sections and their navigation are omitted until published content exists. Prior sketches, award submissions and their scorecards describe the earlier design, not this candidate. The existing editorial-scout privacy page is intentionally byte-identical.

`/calculateur` (task cost calculator, `client/assets/calculateur.js`) and `/modeles` (three free spreadsheets in `client/assets/modeles/`, columns in `content/modeles.json`) are rendered by `scripts/outils.mjs`. Regenerate the spreadsheets with `uv run --with openpyxl python scripts/modeles.py`.

`/sites-vitrines` (prospect page for small businesses without a website, sent as a link: in the sitemap, not in the navigation nor on the homepage) is rendered by `scripts/sites-vitrines.mjs` from the text in `docs/sites-vitrines-copy.md`; `client/assets/sites-vitrines.js` plays its process schema with Motion.

## Release

The existing public project is `havesomecode-landing` on Vercel, production domain `www.havesomecode.io`; apex remains the Gandi-managed redirect. `vercel.json` builds `dist/` and enables clean article URLs. The Verify workflow performs no publication/deployment. After each successful Vercel production deployment, the IndexNow workflow runs `node scripts/indexnow.mjs`: it checks the public key file `/<key>.txt` (key in `scripts/indexnow.mjs`, written by the build) and POSTs the live sitemap URLs to `https://api.indexnow.org/indexnow` so Bing picks them up. Run it by hand the same way.

After the owner's click, Hermes Comm writes the approved article with `node scripts/article.mjs publish`, commits and pushes `master`. The script validates, pins and builds the snapshot; a failed validation or build restores the original snapshot and manifest. Renderer/style vendoring must retain the manifest and exact bytes.
