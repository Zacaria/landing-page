# Factory robots

`/factory` shows one live scene, Queue: one robot per task, in the room where the task is. The page draws the latest snapshot on open, reads the state again every 30 seconds and moves the robots that changed room.

## Scene

`client/assets/factory-robots.js` is generated, never edited by hand:

```sh
npm run factory:robots         # rebuild the pinned release
npm run factory:robots:latest  # verify and pin the latest release
```

`scripts/factory-robots/module.json` pins the version and SHA-256 of the public `Zacaria/havesome-factories` release. The builder verifies the downloaded module, then strips embedded WebP data URLs used by other scenes before bundling it with `scripts/factory-robots/player.mjs`; the player reads the state and, when needed, the same-origin list at `/factory-projets.json`. Each item has `{ id, name, site?, github?, logo? }`. The bubble shows the public name and up to two links, « Voir le site » and « Voir sur GitHub », or « Projet privé » with a padlock.

A public robot's chest shows its logo, or its initials when there is no logo; initials are drawn only on robots at least 24 px tall. Private robots show a padlock. The list comes from unmasked entries with a Kanban slug in `content/projets.md`: optional `Logo` names a WebP in `client/assets/factory-logos/` (at most 24 KB), used only on `/factory`; `Page : non` keeps an entry in the list but off `/projets` and `llms.txt`. The player supplies French labels and mounts in `#factory-robots`, which the generator of `client/factory.html` adds.

The player asks for `queue` by name and never reads the module's list of scenes: a new release cannot bring another one. The browser tests check it on every new version.

`.github/workflows/factory-robots.yml` checks the latest release every six hours and on demand. A changed pin or bundle is published to `master` only after tests, build, lint, formatting and browser checks pass.

## State

The state holds at most one snapshot in the versioned `{"v":1,"snapshots":[...]}` envelope. Each snapshot’s `done` list covers the last 15 minutes.

`GET https://interest.havesomecode.io/factory/state` is public. It returns IDs, rooms and times, and any optional model, project, public, aura, slots and kpi30 fields supplied by the sender: `{"v":1,"snapshots":[{"t":0,"cards":[{"id":"0123456789abcdef","room":"work","model":"opus","project":"0123abcd","public":"wakfocus","aura":2}],"done":["0123456789abcdef"],"slots":12}]}`. Times are integer epoch seconds; rooms are `ready`, `scheduled`, `work`, `mine`, or `blocked`. IDs are random 16-character lowercase hexadecimal strings and must not encode private information.

Each card may include `public`, a public Kanban slug (lowercase letters, digits and hyphens, at most 64 characters). Send it only for projects published in the list; never send a project name in the state. Unknown slugs display as private and list failures are retried on the next poll.

Each card may include `model` (`haiku`, `sonnet`, `opus`, `gpt`, or `other`), `project` (an eight-character lowercase hexadecimal random key per project, never a name), and `aura` (0 for under 20 turns, 1 for 20 or more, 2 for 50 or more, and 3 for 100 or more). Each snapshot may include `slots`, an integer from 0 to 64 giving the number of workstations. These fields are optional.

Each snapshot may include `kpi30`, the owner's figures over the last 30 days: `{"deliveries":1112,"without_owner_pct":92.1,"parallelism":3.87}`. All three are required: `deliveries` is an integer from 0 to 100,000, `without_owner_pct` a number from 0 to 100, `parallelism` a number from 0 to 64. The player shows them on the right of the « En direct » line (`30 j  1 112 livrées · 92 % sans moi · 3,9 en parallèle`), only the deliveries up to 700 px wide, and nothing when the field is absent.

The player gives each project key one colour and passes model and slots to Queue; it ignores aura.

`POST` to the same URL requires `Authorization: Bearer <FACTORY_TOKEN>`, with a secret of at least 32 characters. It rejects invalid JSON, missing required fields, unknown fields, invalid types or values (including null optional fields), duplicate card IDs within a snapshot, timestamps more than 120 seconds in the future, more than one snapshot, more than 2,000 cards or done IDs per snapshot, and bodies over 2 MB. Rejections do not change the stored state. An empty snapshot array clears the state. GET returns the stored state unchanged even if it is stale; KV expires it 24 hours after the last write.

## Deploy the Worker

From `workers/interest`, set a random, securely generated token once and deploy:

```sh
npx wrangler@4.158.0 secret put FACTORY_TOKEN
npx wrangler@4.158.0 deploy
```

The Cloudflare API token used for deployment needs KV write permission too. Do not commit the factory token.

## Clear the state

```sh
curl -X POST https://interest.havesomecode.io/factory/state \
  -H "Authorization: Bearer $FACTORY_TOKEN" \
  -H 'Content-Type: application/json' \
  --data '{"v":1,"snapshots":[]}'
```
