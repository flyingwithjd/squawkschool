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

All four courses start with fresh standings for manual rudder. The new
recordings set header bit 4 in addition to bits 1–3 (pedal axis, slip
physics, yaw and tire model), even when the pedals stay centered.
Earlier recordings still play with their original physics. Older clients
receive a 409 asking the pilot to refresh and fly again. The browser keeps
the new personal best separately and shows the latest available older
best for replay until the pilot saves a new one.

Standings, winners and submissions use only `pedal_records`. The Worker
adds 1,000,000,000 to each row ID for public links. Explicit requests for
older replay IDs at or below that boundary still read `course_records`.
The new standings show the top three and retain five flights per course
(up to 640 KiB of replay data). Improving a flight replaces its ID.
Replaced and pruned replay IDs return 404.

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

To test an upgrade, seed the legacy table in the disposable local DB
before starting the API suite. From the service directory, use the same
`state` as the local Worker, then run the API test with `RECORDS_LEGACY=1`.
It checks that preexisting links work before and after the new boards fill.

```sh
node ../../tests/landing-records.mjs --legacy-fixtures > "$state/legacy.sql"
wrangler d1 execute landing-records --local --persist-to "$state" --file "$state/legacy.sql"
wrangler d1 execute landing-records --local --persist-to "$state" --file schema.sql
```

## Operations

Run the additive schema before deploying the Worker from this directory.
It creates missing tables and leaves existing rows intact. To roll back,
restore the previous Worker and site build. Keep both tables.

```sh
wrangler d1 execute squawk-landing-records -e production --remote --file schema.sql
wrangler deploy -e production
```

Deploy the matching game build with the landing release process.
Keep physics, scoring and recording revisions in sync.
Bump the recording version for incompatible changes and archive or
revalidate incompatible scores before accepting new submissions.

The leaderboard API is public. The site's access code gates the browser
page. Origin checks only restrict browsers. For a reported display name,
look up the course and public ID with GET /records. Subtract 1,000,000,000
for the row ID in `pedal_records`. Verify that row in the D1
console and remove only that ID if moderation is necessary. The public
service exposes no administrative endpoints.
