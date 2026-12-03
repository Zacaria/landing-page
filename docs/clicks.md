# Click counts

Visits, pages and referrers come from Cloudflare Web Analytics (beacon in `scripts/render.mjs`, site tag `4b24a41dbef145e5b45bdf230f6684b9`). This adds what it cannot show: which links visitors click.

## Collect

`client/assets/site.js` sends `navigator.sendBeacon("https://interest.havesomecode.io/click", path + target)` on every link click (capture phase) and on the homepage question form. It runs only on `havesomecode.io` / `www.havesomecode.io`, so previews and local runs count nothing.

- `path`: current page (`location.pathname`).
- `target`: `data-track` on the link if present (use it for project cards, e.g. `data-track="projet:bagaj"`), otherwise `mailto:…` without its body, `/page#hash` for internal links, `host/path` for external ones.

The Worker (`workers/interest/clicks.mjs`, same Worker and D1 `hsc-interest` as the interest list) checks the Origin, then adds 1 to `clicks (day, path, target, count)`, `day` in Europe/Paris. No cookie, IP, user agent or referrer is stored. A day accepts at most 2 000 distinct (page, target) rows; known ones keep counting.

## Read

- Weekly: `GET /report` with `Authorization: Bearer <REPORT_KEY>` returns the seven Paris days before today as Discord text: visits, pages, referrers (Cloudflare GraphQL via the Worker secret `CF_ANALYTICS_TOKEN`, read-only Account Analytics) and top clicks per page. A Hermes cron in the default profile (`havesomecode-weekly-clicks`, Monday 09:05) prints it to the daily-recap Discord channel; its script reads the key from `~/.config/havesomecode/report-key` (0600).
- Ad hoc: `npx wrangler@4.158.0 d1 execute hsc-interest --remote --command "SELECT * FROM clicks ORDER BY day DESC, count DESC LIMIT 50"` from `workers/interest`.

## Deploy

```
cd workers/interest
npx wrangler@4.158.0 d1 migrations apply hsc-interest --remote
npx wrangler@4.158.0 secret put REPORT_KEY          # once, random, same as ~/.config/havesomecode/report-key
npx wrangler@4.158.0 secret put CF_ANALYTICS_TOKEN  # once, Account Analytics Read only
npx wrangler@4.158.0 deploy
```
