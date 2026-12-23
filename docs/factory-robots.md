# Factory robots

`/factory` shows the robots of the Hermes queue: one robot per task, in the room where the task is. The page draws the latest snapshot on open, reads the state again every 30 seconds and moves the robots that changed room. « Revoir la dernière heure » plays the stored hour, then returns to the current state.

## Scene

`client/assets/factory-robots.js` is generated, never edited by hand:

```sh
npm run factory:robots                                  # from hermes-pilotage main
node scripts/factory-robots.mjs path/to/desktop/plugin.js  # from a local copy
```

- `scripts/factory-robots.mjs` parses `desktop/plugin.js` of the public `Zacaria/hermes-pilotage` without running it, takes the `Rooms` component with everything it needs, and the styles of its classes. It fails if the scene starts to use the network, storage, navigation or HTML injection, or a style variable the page does not define.
- `scripts/factory-robots/scene-host.mjs` replaces the plugin's helpers: French room names (the `mine` room reads « En attente », nothing more), and no title, click, link, logo or initials. A robot's colour and build come from its random ID.
- `scripts/factory-robots/player.mjs` is the page side: reading, status text, replay. It mounts in `#factory-robots`, which the generator of `client/factory.html` adds.

`.github/workflows/factory-robots.yml` rebuilds the file every six hours and on demand. If it changed, it runs the tests, the build and `tests/browser/factory-robots.spec.mjs`, then pushes that single file to `master`. A failed check publishes nothing.

## State

`GET https://interest.havesomecode.io/factory/state` is public. It returns IDs, rooms and times, and any optional model, project, aura and slots fields supplied by the sender: `{"v":1,"snapshots":[{"t":0,"cards":[{"id":"0123456789abcdef","room":"work","model":"opus","project":"0123abcd","aura":2}],"done":["0123456789abcdef"],"slots":12}]}`. Times are integer epoch seconds; rooms are `ready`, `scheduled`, `work`, `mine`, or `blocked`. IDs are random 16-character lowercase hexadecimal strings and must not encode private information.

Each card may include `model` (`haiku`, `sonnet`, `opus`, `gpt`, or `other`), `project` (an eight-character lowercase hexadecimal random key per project, never a name), and `aura` (0 for under 20 turns, 1 for 20 or more, 2 for 50 or more, and 3 for 100 or more). Each snapshot may include `slots`, an integer from 0 to 64 giving the number of workstations. These fields are optional; the current page ignores them.

`POST` to the same URL requires `Authorization: Bearer <FACTORY_TOKEN>`, with a secret of at least 32 characters. It rejects invalid JSON, missing required fields, unknown fields, invalid types or values (including null optional fields), duplicate card IDs within a snapshot, non-increasing timestamps, timestamps more than 120 seconds in the future, more than 120 snapshots, more than 2,000 cards or done IDs per snapshot, and bodies over 2 MB. Rejections do not change the stored state. Snapshots older than one hour are dropped on POST. An empty snapshot array clears the state. GET returns the stored state unchanged even if it is stale; KV expires it 24 hours after the last write.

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
