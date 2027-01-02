# Squawk School

Squawk School is an independent study aid for private pilot airplane students. Students can start at the airplane, make a decision, see the result and check their reasoning. They can return to the explanation behind a missed answer or follow a focused subject route at any time.

Use the current [FAA standards](https://www.faa.gov/training_testing/testing/acs), [handbooks](https://www.faa.gov/regulations_policies/handbooks_manuals/aviation), [AIM](https://www.faa.gov/air_traffic/publications/) and [regulations](https://www.ecfr.gov/current/title-14) to review the material. The diagrams and scenarios are for study. Use the approved manual for the aircraft being flown and train with an authorized instructor. The site does not issue endorsements, training credit or official test results.

## Run locally

From this directory, run `python3 tools/preview.py 8765` and open [the home page](http://127.0.0.1:8765/). The preview uses Node.js to resolve clean paths such as `/lesson/gl1` from the course catalog. It gives scripts and styles fresh URLs on startup and disables caching for local code. Refresh after editing. ES modules require HTTP or HTTPS. Serve from a secure origin for microphone access outside localhost. The existing preview gate is client-side. Use server-side access controls before putting paid or private content on a public host.

The site is static. The browser fetches lesson modules, illustrations, aircraft, radio clips and the optional speech recognition assets as needed. Following an external reference opens its publisher’s website. Progress and notes live in this browser at this origin. Export progress in Settings before moving devices, changing origins or clearing site data. Import the file on the destination.

## Student experience

- Three teaching stages each contain six missions. A final mission brings the decisions together. Across all 19 missions, 52 units contain 354 reading pages.
- Students mark a page as read with **Finish page**. Opening the lesson or jumping through its contents leaves unread pages available for later. The ramp warm-up is unscored. A correct identification appears in gold, while a preview or missed choice stays ivory.
- The guided pass has about 400 questions built from the 263 core concepts in `data/core.js`. Each stop checks every concept taught since the last one, adds a question for most other pages, and gives some concepts a second question. Each lesson page opens with a question and keeps the explanation hidden behind **Reveal explanation**. `data/page-layout.js` marks pages that teach first, give a short lead-in, or show the answer at once. A lesson is **Read** when its pages are finished and **Checked** once each of its core concepts has been tried. New students can pick a later starting point on the home page or in Settings.
- **Today’s study session** at `/session` follows the next unread topics and any interrupted check, with up to 15 due reviews (22 under a heavy backlog) and always some new material. It targets roughly 30 minutes and finishes at a natural break. Times are planning estimates computed from word, diagram and question counts. A preview gives no credit. Progress and practice schedules stay on the device.
- **Study by ACS task** at `/acs` covers 45 single-engine land tasks from [FAA-S-ACS-6C](https://www.faa.gov/training_testing/testing/acs/private_airplane_acs_6.pdf). Each task has a short sequence, a question to discuss, and optional practice from the related pages. For example, `/session/PA.I.F` covers performance and limitations. Reading counts describe these pages only. Assessment of flight proficiency belongs with an instructor.
- **Related questions** follow each teaching page. Answers open in place with an ungraded interactive illustration. Closing the example restores focus to the question. Optional activities are grouped under **Explore beyond this lesson**. Lesson search opens over the current activity. Students can return to the same diagram and inputs after checking a definition.
- **Mental math** at `/mental-math` lets students try 102 techniques with different numbers. There are also short drills in 94 readings. In `/mental-math?topic=runway`, type the other runway number and choose the letter for a parallel runway. **Show hint** gives a starting point. Checking an answer shows the arithmetic. **Mix it up** revisits missed skills with fresh numbers. Back returns to the same exercise after a lesson detour. A shared URL opens a fresh problem.
- The bank of about 2,450 items supports additional practice, where the confidence rating is optional. Each incorrect choice or first misplaced step gets a specific explanation. **Work it out** opens an ungraded exercise, an optional illustration where available and the relevant lesson text. Closing it returns to the question. The home screen offers the next step. The subject guide provides another way in. The practice test is a separate activity with its own history. Its question selection is an editorial mix and does not predict an FAA score.
- Readiness and review are tracked per core concept. A first correct answer marked **Certain** returns in 4–7 days, then at expanding intervals, usually as a different question on the same concept. A concept is mastered after about three spaced successes. Misses, low recent accuracy and overdue reviews lower the score. A miss opens a blind spot and waits 12 hours. Repeated misses wait two to four days and offer **Reread the lesson**. Clearing it takes two consecutive correct scheduled reviews, or three if the miss was marked Certain. Only misses from extra practice join scheduled review. Review sets grow with the backlog up to 30 items. `/review` gathers due reviews, blind spots, unchecked topics and progress by ACS area. The course ends with results and a final exam at `/lesson/gl19/wrap`.
- In Course search, try **keel effect**, **what units are moments measured in** or **cloud cover**. Try **nose gear**, **rotation** or **displaced threshold** to open an interactive example without leaving search. A diagram result opens a teaching view with a question and a follow-up. A reading returns to the lesson. The [ground school audit](PHAK_AUDIT.md) includes the scope, search checks and an instructor exercise for each handbook chapter and appendix.
- Flight Lab includes **Trips** for linked decisions and **Skill checks** for additional practice. Students can return to the related lesson from an exercise. The course flight at `/flight/trips/capstone` carries one load, weather briefing and fuel plan through a diversion. Selected lessons also link directly to matching Radio Trainer flights and Landing Challenge courses.
- The Activities menu opens Flight Lab, Landing Challenge, Radio Trainer and Checklists. Landing Challenge runs as a separate activity at [landing/](landing/). Speech recognition can mishear a call. Check the transcript before relying on the feedback.
- Checklists at `/procedures` is a ground-study activity for two 172S panels. It shares progress with the GL1 walk-around and relevant Flight Lab exercises. Learners can consult the list throughout, flag a discrepancy and review it later. **Reset** beside a progress count clears only the displayed checklist, panel and scenario. **Reset flight progress** clears all normal phases for that panel. Completing a rehearsal gives no lesson credit or aircraft clearance.

## Edit the course

| Location | Responsibility |
| --- | --- |
| `js/app.js`, `js/views/`, `css/app.css`, `css/learn.css` | Routes, reading and review, common UI and responsive lesson layouts |
| `data/course.js`, `data/order.js`, `data/path.js` | Mission order, page order, checkpoint boundaries, first-pass questions and review links |
| `data/index.js`, `data/text/`, `data/lessons/`, `data/modules/` | Unit registry, teaching copy, practice questions, explanations and sources |
| `data/guide/index.js`, `data/questions/index.js` | Load the teaching prompts or questions for a single unit. Keep these two loaders when rebuilding. |
| `data/qsec.js`, `data/skills.js`, `data/acs-focus.js` | Teaching page for each question, subject routes and ACS subtopics |
| `js/viz/`, `data/worked.js`, `data/figure-guides.js` | Interactive visuals, worked decisions and guided figure reading |
| `data/checklists/`, `js/core/checklists.js`, `js/views/procedures.js`, `js/viz/checklist*.js`, `css/checklists.css` | Procedure index, 172S examples, local progress, training illustrations and controls |
| `js/core/reading.js`, `data/glossary.js`, `data/handbook-terms.js` | Reading links and definitions |
| `js/core/course-search.js`, `js/core/study-search.js`, `data/handbook-topics.js` | Search, student vocabulary and links to teaching examples |
| `data/related/*.js` | Optional questions keyed by lesson and page. Each row contains a target page, question, explanation and optionally a one-based illustration number and initial settings. |
| `data/lessons/figq-more.js`, `data/figure-practice.js`, `data/figure-walks-more.js` | Expanded FAA figure questions (`fx` IDs), their feedback and walkthroughs |
| `data/revisions/<unit>.js`, `data/cues/<unit>.js` | Per-unit revisions applied over the older question, feedback, follow-up and cue files. Each format is described in its folder’s `apply.js`. |
| `js/viz/skill.js`, `js/viz/skill-*.js` | Hands-on skill diagrams. Each model is a pure function of its controls with a few unscored practice cases. `tests/skill-models.mjs` checks them. |
| `data/lesson-prompts.js`, `data/lesson-answers.js`, `data/scenarios*.js` | Recall prompts, explanations and linked decisions |
| `data/feedback/*.js`, `data/application/*.js`, `js/views/work-through.js` | Response to each missed choice or step, guided follow-ups, new situations and links to interactive examples. `data/transfer.js` imports all guided follow-ups for tests. The browser loads individual lessons. |
| `data/math-index.js`, `data/math-review.js`, `js/core/mental-math.js`, `js/views/mental-math.js`, `js/viz/math-sketch.js` | Mental math topics and page links, related question IDs, exercises, interaction and illustrations |
| `assets/brand/squawk-mark.svg`, `js/viz/yoke.js`, `js/viz/drafting.js`, `js/viz/cockpit-scene.js` | The logo on lesson, checklist and cockpit yokes. The landing controls and replays share their page’s embedded `#squawk` symbol. |
| `data/investigations.js`, `js/core/trips/`, `js/views/lab-trips.js` | Flight Lab skill checks, linked decisions and saved trip progress |
| `js/core/store.js`, `js/core/srs.js`, `js/core/progress.js` | Student data, review schedule, eligibility and progress |
| `data/core.js`, `js/core/mastery.js`, `js/core/flow.js`, `js/views/mastery-view.js` | Core concepts, their shared review schedule and readiness, the guided path derived from them, and progress views. `tests/review-simulation.mjs` checks the workload. |
| `js/activities.js`, `css/activities.css`, `landing/` | Activities menu and the standalone landing simulator |
| `LICENSES/`, `radio/audio/README.md`, `radio/asr/p1/` | Asset notices and model credits |

Keep question IDs and unit/page keys stable. Saved attempts, due dates, notes and links refer to them. When adding a question, check its source against the current publication, explain the decision and verify that the linked page teaches it. Review every answer option after shuffling.

Use the owning unit in `QUESTIONS[id].lesson` for feedback, even when a different unit teaches the question. Key each explanation in `data/feedback/<unit>.js` by the original choice text, including punctuation. For ordering questions, explain each step except the last. Include a new situation in `data/application/<unit>.js` or a calculation link in `data/math-review.js`. For guided questions also include the worked comparison. If a diagram starts with a preset, try that state in both the lesson and the smaller review window.

Checklist deep links use `/procedures/<phase>/<line>`. Keep line IDs stable within a phase. When procedures change, review saved progress and scenario compatibility, the corresponding cockpit drill, and the linked handbook edition and page. Normal and emergency scenarios have separate records for each panel. A completed walk starts a different set of findings on the next rehearsal. An interrupted walk retains its examples.

Rebuild the generated indexes from the repository root with Node 22 or newer.

```sh
node tools/build-catalog.mjs
node tools/build-pageindex.mjs
node tools/build-coverage.mjs
node tools/build-acs.mjs
node tools/build-path.mjs
node tests/revisions.mjs
node tools/tag-sections.mjs --check
node tests/validate.mjs
node tests/catalog.mjs
node tests/lesson-guides.mjs
node tests/page-start.mjs
node tests/question-sets.mjs
node tests/acs-paths.mjs
node tests/review-timing.mjs
node tests/review-panes.mjs
node tests/checklist-data.mjs
node tests/checklist-art.mjs
node tests/brake-tire.mjs
node tests/acronyms.mjs --static
node tests/mission-path.mjs
node tests/session-path.mjs
node tests/topic-recovery.mjs
node tests/guided-path.mjs
node tests/core-concepts.mjs
node tests/review-simulation.mjs
node tests/knowledge-areas.mjs
node tests/source-links.mjs
node tests/answer-bias.mjs
node tests/choice-explanations.mjs
node tests/application-data.mjs
node tests/mental-math.mjs
node tests/math-balance-sketch.mjs
node tests/math-compass-sketch.mjs
node tests/math-review.mjs
node tests/math-search.mjs
node tests/ground-search.mjs
node tests/student-questions.mjs
node tests/handbook.mjs
node tests/teaching-search.mjs
node tests/question-readings.mjs
node tests/trips.mjs
node tests/investigations.mjs
```

The catalog build writes `data/catalog.js`, `data/references.js`, `data/test-index.js` and the unit files under `data/guide/` and `data/questions/`. The coverage and ACS builds update `data/coverage.json` and `data/acspages.js`. Edit the sources before running the builders. When adding a unit, include its guided comparison imports in `data/transfer.js`.

The page-index build writes `data/pageindex.js`, `data/searchpages.js`, `data/teaching-index.js` and `data/review-panes.js`. The last three load on demand. The recap uses the review map to reopen a question’s diagram or worked example on its own lesson page. A borrowed diagram leaves the link with the original reading. Rebuild after editing a reading, glossary entry, teaching example, question, recall prompt or search normalization rule. Run `node tools/build-pageindex.mjs --check` to verify the files. Keep chapter examples in `PHAK_AUDIT.md` in sync with the question bank.

The validator uses `tests/fixtures/acs-6c.json`. Optionally supply an independent code map with `ACS_FILE`. Updating the ACS requires checking the fixture, links, codes, question mapping and instructional content together.

## One test command

`node tools/test.mjs` runs every Node-only course check. Add a word to filter by name (`node tools/test.mjs search`), `--browser` for the browser checks, or `--all` for both. The runner starts its own preview server unless `BASE` is set. `--with=radio,landing` includes the separate activities. `--list`, `--jobs=N`, `--timeout=SECONDS` and `--bail` are also accepted.

## 3D loading and offline use

Lesson diagrams import `vendor/three/build/three.course.min.js`, a minified subset of Three.js. Radio Trainer and the Node checks keep the full build. After a diagram starts using a new Three.js export, run `NODE_PATH=/path/to/node_modules node tools/build-three.mjs` (needs esbuild). List new 3D diagrams in `MODELS` in `js/viz/index.js` and render their opening picture with `node tools/render-stills.mjs <name>`. Repeating motion in `js/viz/planestage.js` and in `loop(…, {ambient})` rests after several seconds and offers a replay button. On data saver, low memory, or a phone whose measured download speed is low, the still stays until the reader asks for 3D. Settings stores that choice in `localStorage` `sqs.3d` (`ask` or `auto`).

`sw.js` keeps visited lessons available offline and, when idle, fetches the rest of a visited unit up to 3 MB. It always tries the network first and discards its cache when `build.txt` names a new release. Local hosts skip it unless `localStorage` `sqs.offline` is `1`.

## Browser checks

Use a separate browser profile. Install `playwright-core` outside the served directory, add its modules to `NODE_PATH`, install its WebKit browser and set `CHROME_PATH` for a nonstandard Chrome location. Keep the local server running. For example, on macOS or Linux with Chrome installed, run the following from the repository root.

```sh
QA_DIR="$(mktemp -d)"
npm install --prefix "$QA_DIR" playwright-core
export NODE_PATH="$QA_DIR/node_modules"
"$QA_DIR/node_modules/.bin/playwright-core" install webkit
for test in clean-paths build-refresh site-requests exam-loading lookup-press study-session task-study related-questions student-lookup lesson-returns lesson-starts lesson-rotation student-recovery review-recovery review-destinations application-situations illustration-checks primary-nav activities preflight-map presolo worksheet-load checklists checklist-navigation landing-mobile-audio learning-journey ground-layout part-preview ramp-feedback flight-principles lesson-instruments lesson-previews figure-walks review-sets worked-examples answer-position short-field airport-lights airspace-contact
do
  node "tests/$test.mjs" || exit 1
  WEBKIT=1 node "tests/$test.mjs" || exit 1
done
ALL_QUESTIONS=1 WIDTHS=390 node tests/related-questions.mjs
ALL=1 WIDTHS=390 node tests/review-illustrations.mjs
for test in learning-engine home-loading queue-loading lesson-guide-loading lesson-practice practice-loading check-credit check-resume unread-misses coverage quiz-scroll diagram-dependency context-restore \
  review-viewport review-dropout application-situations mental-math-layout math-mix math-return math-accessibility taxi-corner cockpit landing-rudder-replay yoke-marks
do
  node "tests/$test.mjs" || exit 1
  WEBKIT=1 node "tests/$test.mjs" || exit 1
done
CONTROLS=1 WIDTH=1024 HEIGHT=900 node tests/course-visuals.mjs
WIDTH=320 HEIGHT=700 node tests/course-visuals.mjs
WIDTH=390 HEIGHT=844 WEBKIT=1 node tests/course-visuals.mjs
WIDTH=768 HEIGHT=1024 WEBKIT=1 node tests/course-visuals.mjs
WIDTH=1024 HEIGHT=768 WEBKIT=1 node tests/course-visuals.mjs
WIDTH=1366 HEIGHT=890 node tests/course-visuals.mjs
STATIC=1 node tests/ramp-feedback.mjs
SOFT=1 node tests/part-preview.mjs
MOTION=1 node tests/part-preview.mjs
BROWSER=1 node tests/flight-concepts.mjs
BROWSER=1 node tests/emergency-practice.mjs
BROWSER=1 node tests/lesson-decisions.mjs
BROWSER=1 node tests/night-approach.mjs
BROWSER=1 node tests/field-profiles.mjs
BROWSER=1 node tests/route-geometry.mjs
WIDTH=320 WEBKIT=1 node tests/teaching-views.mjs
WIDTH=1366 node tests/teaching-views.mjs
node tests/teaching-openers.mjs
node tests/teaching-settings.mjs
node tests/wing-stall.mjs
node tests/wing-bay.mjs
BROWSER=1 node tests/seat-swap.mjs
BROWSER=1 node tests/nose-gear.mjs
BROWSER=1 node tests/wheel-probe.mjs
BROWSER=1 node tests/search-figures.mjs
FULL=1 node tests/quiz-layout.mjs
FULL=1 WEBKIT=1 WIDTHS=320,390,1024 node tests/quiz-layout.mjs
```

Install `cwebp` and use `node tools/render-skyhawk.mjs` to regenerate the lightweight aircraft views after changing the shared model. Check the images on a small screen. Emulation cannot certify touch, sound, memory consumption or real-device performance.

## Prepare a release

The release script builds the startup lists from each route’s imports and the lesson catalog. It writes `data/start.js` for in-app navigation and `build.txt` for tab updates. After stamping, run `node tests/page-start.mjs --release` to verify every generated page. Use the `--skip-radio` option on both stamping runs when publishing the school and landing changes independently of Radio Trainer. Serve the site with caching enabled to check font and 3D module reuse.

The four Inter weights use one locally hosted [Inter Latin variable file](https://fonts.google.com/specimen/Inter) under the existing SIL Open Font License in `LICENSES/Inter-OFL.txt`. Retain the individual weights for offline exports.

Build the indexes and run the checks first. In a **release copy**, run `node tools/stamp-version.mjs`. This also generates the directory indexes for direct visits to course paths on static hosting. Include these indexes when publishing from the site root. Run the command again to confirm zero files change. Start a server from that copy, rerun the browser checks and confirm both the main site and Radio load. Preserve the asset credits and licenses. Have an instructor review the teaching material and check distribution rights before publication. Publishing is a separate step.

See [historical build notes](BUILD_NOTES.md) for the earlier iterations.
