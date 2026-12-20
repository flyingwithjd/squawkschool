# Landing Challenge records

The course picker requests up to three scores per course in a single GET.
Gold, silver and bronze each have a stable replay ID. Watching a flight fetches the compressed
inputs for that ID, then rebuilds the approach and landing in the browser.
The global record shortcut always fetches the current winner. No video or
audio is sent.

Each browser keeps its best complete manual replay locally. Only an explicit
Publish action sends a display name, a random per-course browser identifier
and the replay. The service hashes the identifier before storing it. Display
names are public and self-selected. Clearing site data or changing browsers
creates a new identity. People can script valid controls. Re-simulation verifies
the flight outcome and cannot establish who flew it.

## Ranking and hosting

The public Worker serves reads from D1 and limits submissions to 12 per minute
per connecting address at each Cloudflare location. One SQLite-backed Durable
Object per course runs the full 120 Hz simulation on submission. This keeps
verification within the Durable Object CPU budget on Workers Free. D1 holds
the leaderboard and replay bytes. The verifier has no additional stored copy.

Both grades must come from the same flight. Approach and Landing each
contribute up to 1,000 points. Only a flight that earns a medal can be
published. Earlier submissions win exact ties. Duplicate replays cannot
take a second place. One D1 batch updates the browser's best, prunes old
replays, and returns the new rank.

New High Mesa submissions require manual rudder, slip physics and the
revised yaw and tire model. Header bits 1, 2 and 3 identify these features
even when the pilot kept the pedals centered.
Earlier recordings still play with their original physics, including the
first manual rudder trial and the original slip model. Older clients
receive a 409 asking the pilot to refresh and fly again.
High Mesa keeps a separate local best for each model
and displays the most recent model available on that device. Existing public
scores and replay IDs stay in place. No database migration is required.

The public list shows the top three immediately, including on an existing
database. D1 keeps up to five replays per course (640 KiB of replay data)
so existing links for fourth and fifth place continue to work. Improving
a flight replaces its ID. Replaced and pruned replay IDs return 404.

## Local preview

Use Node 22 or later and Wrangler 4. From a disposable release copy, run
the following commands. Keep the local state outside the web root.

```sh
cd services/landing-records
state=$(mktemp -d)
wrangler d1 execute landing-records --local --persist-to "$state" --file schema.sql
wrangler dev --local --ip 127.0.0.1 --port 8796 --persist-to "$state"
```

In the preview copy of `landing/index.html`, set `data-records` on the
`landing-app` script to `http://127.0.0.1:8796/records`. From the repo root
run `node tools/stamp-version.mjs --landing` to regenerate the four course
pages, then `python3 -m http.server 8894 --bind 127.0.0.1`. Visit
`http://127.0.0.1:8894/landing/`. An empty endpoint disables the records UI.
Local copies ignore the public endpoint.

## Checks

Use a fresh state directory for each suite and change the Worker port for
each. The browser suite uses the existing Playwright test harness and
overrides the endpoint in the test page. Both suites use scripted controls
on loopback only.

```sh
RECORDS_URL=http://127.0.0.1:8797/records node tests/landing-records.mjs
RECORDS_URL=http://127.0.0.1:8798/records node tests/landing-records-browser.mjs
```

## Operations

The production configuration uses `wrangler deploy -e production` from
this service directory. Deploy the matching game build with the landing
release process. Keep physics, scoring and recording revisions in sync.
Bump the recording version for incompatible changes and archive or
revalidate incompatible scores before accepting new submissions.

The leaderboard API is public. The site's access code gates the browser
page. Origin checks only restrict browsers. For a reported display name,
look up the course and row ID with GET /records, verify that row in the D1
console and remove only that ID if moderation is necessary. The public
service exposes no administrative endpoints.
