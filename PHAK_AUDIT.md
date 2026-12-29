# Squawk School ground school audit

## What changed

A student can know that weight times arm gives a moment and still be surprised that swapping two passengers might leave the balance point in the same place. Start at `/lesson/gl5/shift/view/2`. Ask for a prediction, swap equally heavy passengers, then change just the weight difference. The enlarged CG scale lets a student see a fraction of an inch. Ask which weight actually shifted and why the divisor stayed the same.

This is a U.S. private pilot airplane course. The review covers all 17 chapters, Appendices A–C, the glossary and index of the [Pilot’s Handbook of Aeronautical Knowledge, FAA-H-8083-25C](https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/phak), including the [MOSAIC addendum](https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/PHAK_Addendum_%28MOSAIC%29.pdf). The 172S NAV III is a worked example. Students need the approved, current documentation for their own aircraft, including installed equipment and supplements.

The first comparison started with 527 definitions and 1,992 questions. The first revision covered 72 pages in 21 units. The subsequent review went through all 52 units, including the questions, answer choices, explanations, visual examples and the order in which the student encounters them. Existing page and question IDs carry earlier progress forward.

| Area | Local review build |
| --- | --- |
| Main course | 334 reading pages. 307 include recall prompts. The remaining 27 have two-decision scenarios. |
| Decisions | 66 scenarios with 132 decisions, feedback on each choice and a reading to revisit. |
| Practice | 2,200 questions, including 2,188 with choices and 12 ordering exercises. The guided sequence uses 360. Feedback covers 5,607 incorrect choices or misplaced steps. |
| Follow-up | 2,033 questions lead to a new situation and 167 to a calculation. These follow-ups are unscored. Students can open an interactive example from 1,676 of them. The readings offer 417 related questions that open in place. |
| Mental math | 102 techniques linked to 94 pages, with 1,006 variations including 144 runway combinations. |
| Illustrations | 461 visual panels across 227 types. The 434 instructional panels include 69 additional focused selections, for 503 teaching views. The other 27 panels are scenario sets. |
| Lookup | 1,475 local definitions. 904 are available to the reader immediately. The other 571 load with the glossary or a search. 1,369 definitions have a specific course reading. |
| Flight Lab | 28 interactive investigations and 13 branching trips. The 13 starting itineraries contain 102 steps in total. Decisions can change later evidence and route options. |
| Standards | 391 knowledge and risk elements mapped across 45 tasks in the [Private Pilot Airplane ACS, FAA-S-ACS-6C](https://www.faa.gov/training_testing/testing/acs). |

## Finding an explanation

With all subjects selected, the local search returned content for every extracted phrase in the test sets. A definition can be the best answer for specialty terms outside private pilot scope.

| Phrase set | Tested | Empty at `3152ffd4` | Empty at `0bcb26e0` | Empty now | With a lesson page now |
| --- | ---: | ---: | ---: | ---: | ---: |
| Handbook glossary labels | 885 | 602 | 330 | 0 | 769 |
| Chapter and topic headings | 796 | 590 | 287 | 0 | 796 |
| Index labels | 887 | 622 | 242 | 0 | 887 |

The sets overlap. Phrases repeat only across sets. Headings exclude generic introductions and chapter summaries. PDF extraction can join or split labels. The counts exclude external links. All 885 glossary labels match a local definition and offer an optional FAA glossary page link. For 116 glossary lookups the student gets a definition without a matching lesson page. A page appearing in results does not establish that it covers the topic in depth.

Keel effect, weight distribution and cloud cover originally gave no results. Moment gave two and lacked a worked example. Try these paths in the local build.

- `/teach/gl3/stab/2` connects side area above the CG to roll and side area behind it to yaw.
- `/lesson/gl5/terms` shows what changes when a bag moves farther from the datum. Check the units before doing the division.
- `/teach/gl8/metar` changes coverage at a fixed cloud base. Ask which layer sets the ceiling.
- `/lesson/fl1/pre/view/1/gear` opens the brake inspection. Follow the hose and describe what might explain the wet spot. Then try `/lesson/gl1/walk/view/2/cords` for a different defect. Rotate the wheel in `/teach/gl1/subs/1/wheel` to find the brake line on the inboard side.
- `/lesson/gl2/airframe/view/2` compares a bump, a steering input and a shimmy. Ask which motion a damper should resist.
- In `/teach/gl1/build/3`, ask which clues warrant a closer look at a rivet. Check the explanation, then switch examples to see if the student can recognize the evidence without the overlay.
- At `/teach/gl9/terrain/2`, ask the student to find a wire hazard before the drawing highlights it. In `/teach/gl13/vsi/2`, have them trace the source of a suspect indication and decide what else to cross-check.
- Search for **rotation**. The preview starts where the nosewheel lifts. Compare that with a soft-field takeoff, then switch to landing. Ask which wheels should be touching in each frame. The lesson and question links follow the selected technique.
- Search for **displaced threshold**. Point out the yellow and white markings before revealing their meanings. Switch to **Precision** to compare the first part of the landing area.

Course search also recognizes words from practice questions, recall prompts and teaching follow-ups. The optional search index contains at most four unordered topic words per question. It omits the answer key. A local check found the matching reading first among lesson or teaching links for all 2,200 practice questions, 307 recall prompts and 503 teaching follow-ups. The questions helped build the index, so this is a navigation check. A separate development set of 120 student-style phrasings went from 85 to 120 matching the expected reading within three links during tuning. Test new wording with students before drawing conclusions about everyday use.

## From a missed answer to the right example

The recap keeps each question with the page that explains it. On 649 questions it also selects the intended illustration or worked case. For example, `gl14c-22` opens `/lesson/gl14/lost/example/2`, even if a student left the first example open. When an exercise borrows a drawing from a different page, the recap still links to its own reading. Opening a recap link gives no reading credit.

For a quick runway check, open `/mental-math/?topic=runway`. Enter the number and choose a side if the runway has a letter. Try a correct number with the wrong letter. Then try a different runway. The optional practice and the review follow-up use typed numbers. The scored bank still includes multiple-choice questions.

## Checks and limits

- The illustrated review check covered 1,676 links to 1,300 combinations of diagram and starting state. Including the default examples, Chrome and WebKit each opened 1,526 views at 320, 390, 768 and 1,366 px. The checks look for missing graphics, overflows, duplicate IDs and unexpected changes to saved progress. These runs do not cover every combination of input, browser and assistive technology.
- All 2,200 answers and their feedback were checked in Chrome at 320, 390, 768 and 1,366 px, and WebKit at 320, 390, 1,024 and 1,366 px. Each pass included 51 figure displays.
- The 74 worked comparisons cover 200 situations. Each has a picture and text description for the prediction and another pair for the explanation. `tests/worked-examples.mjs` checks both states, switching cases and hiding the answer again. `tests/answer-position.mjs` checks whether the feedback stays visible around fixed phone controls.
- The source check resolves 6,860 labels from the questions, scenarios, teaching prompts, lesson references, reading text and guided follow-ups. It checks that the software can identify a source. Aircraft handbook references can point to a section or front matter in the applicable manual. A successful lookup cannot establish that every claim is current or that the example matches a particular airplane.
- The wording review checks for unintentional clues. For instance, the taxi control question gives four yoke positions and saves the explanation about the aileron for feedback. The equipment requirement and the night flight decision now test different skills. `node tests/answer-bias.mjs` also flags choices that deserve another look. Answer length alone says little about whether a student can apply a concept.
- Coverage counts establish where to study. They cannot establish recall, flight proficiency or checkride readiness. Have an instructor review procedures and aircraft-specific examples. The course has no automated oral assessment.

## Instructor checks

1. **One flight, several decisions.** Try `/flight/trips`. Keep the aircraft record, planned route and chart together. Change a passenger, then the wind or ceiling. Ask for a new loading, performance calculation and go, delay or divert decision. Ask what would change the answer.
2. **Independent evidence.** Give the student an airport closure, a clearance that conflicts with a light, or a position error shared across two displays. Ask what they would do first, which source is independent and what they would say. Ask for the reasoning before showing the explanation.
3. **A week later.** Use `/flight/checks` and a fresh example with different numbers and an unfamiliar chart. Record separately whether the student recognized the hazard, chose the correct source, explained the calculation and made a defensible decision without a hint.


## Chapter review

Page IDs use the course route `/lesson/<unit>/<section>`. Practice IDs link the item to the page in the bank.

### Chapter 1 · Learning to fly

The school compared Parts 61 and 141, but it was hard to tell who answers a question, signs an endorsement or conducts a test. The training pages now distinguish instructor, school, FAA field office, FAA Safety Team and examiner. Students compare scheduling, cost and completion standards before choosing a program.

**Practice** · `gl11m-01` · You passed the private airplane knowledge test on May 5, 2026. In the usual Part 61 case, by what date must you complete the practical test using that result?

**Next instructor exercise** · Bring a real knowledge test report or sample ACS code to a lesson. Have the student locate the task, identify the weakness and plan a demonstration.

`gl11/system` · `gl11/course` · `gl1/certs`
[Pilot’s Handbook of Aeronautical Knowledge, FAA-H-8083-25C](https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/phak) · [MOSAIC addendum](https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/PHAK_Addendum_%28MOSAIC%29.pdf) · [Private pilot airplane standards, FAA-S-ACS-6C](https://www.faa.gov/training_testing/testing/acs) · [FAA field offices](https://www.faa.gov/about/office_org/field_offices/fsdo) · [FAA practical tests](https://www.faa.gov/pilots/become/practical)

### Chapter 2 · Aeronautical decision-making

Risk checklists were strong. Listing the autopilot modes did little to test whether a pilot could spot a mismatch. A heading-mode scenario asks what is steering when navigation is armed. The answer connects the display to the airplane’s path and explains automation bias.

**Practice** · `gl16m-01` · You’re approaching a course intercept with the G1000 autopilot engaged. HDG is active and GPS is armed. What would confirm that the autopilot has captured the course?

**Next instructor exercise** · In a simulator, change a mode during a diversion. Look for a timely cross-check, a decision to simplify and a clear workload plan.

`gl16/auto` · `gl16/work` · `gl16/pave`
[Pilot’s Handbook of Aeronautical Knowledge, FAA-H-8083-25C](https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/phak) · [Private pilot airplane standards, FAA-S-ACS-6C](https://www.faa.gov/training_testing/testing/acs)

### Chapter 3 · Aircraft construction

The lesson made composite damage sound too easy to rule out by tapping the surface. It also overstated corrosion resistance. A hangar-door strike illustrates hidden damage and the need for an appropriate inspection. Students compare alternate tail and control arrangements with their trainer.

**Practice** · `gl1m-01` · A hangar door strikes a composite wing. Its surface springs back and looks normal. What does the lack of a dent tell you?

**Next instructor exercise** · Use photos of impact damage and a spill. Ask what can be determined from appearance alone and who should evaluate the airplane.

`gl1/build` · `gl1/parts`
[Pilot’s Handbook of Aeronautical Knowledge, FAA-H-8083-25C](https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/phak) · [MOSAIC addendum](https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/PHAK_Addendum_%28MOSAIC%29.pdf)

### Chapter 4 · Principles of flight

Students could name lift theories but might mix up incidence and angle of attack or forget humidity when considering air density. A flare example separates the wing’s attachment angle from the angle to the relative wind. A comparison holds pressure and temperature constant while humidity changes.

**Practice** · `gl3m-01` · Two air samples have the same temperature and pressure. Which one has lower density?

**Next instructor exercise** · Ask the student to sketch the relative wind at two points in a flare and explain how a symmetric airfoil can produce lift.

`gl3/atmo` · `gl3/newton`
[Pilot’s Handbook of Aeronautical Knowledge, FAA-H-8083-25C](https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/phak)

### Chapter 5 · Aerodynamics

The CG demonstration focused on pitch. A search for keel effect returned nothing. Several explanations used forces without identifying the observer’s frame of reference. Students reverse a sideslip and watch roll and yaw change in rear and overhead views. The lesson distinguishes keel effect, dihedral, sweepback and directional stability. The turn and drag pages now explain cockpit sensations and separate the three kinds of parasite drag.

**Practice** · `gl3m-02` · In a sideslip, airflow from the left pushes to the right on side area above the CG. Consider only the roll from that force. Which wing tends to rise?

**Next instructor exercise** · Cover one view. Ask which wing rises, which way the nose moves and where each force acts. Follow up with an airplane whose side area is distributed differently.

`gl3/stab` · `gl3/drag` · `gl3/load` · `fl2/turn`
[Pilot’s Handbook of Aeronautical Knowledge, FAA-H-8083-25C](https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/phak)

### Chapter 6 · Flight controls

The usual control check gave little context for unequal aileron travel. The new comparison explains differential and Frise ailerons, flaperons and fly-by-wire. It keeps other aircraft designs distinct from the 172S.

**Practice** · `gl2m-01` · On a control check, one aileron moves 20° up while the opposite one moves 12° down. The movements reverse when you turn the yoke the other way. Which feature does this illustrate?

**Next instructor exercise** · On the training airplane, have the student verify full, free and correct travel and explain which observations would halt a departure.

`gl2/primary` · `gl1/parts`
[Pilot’s Handbook of Aeronautical Knowledge, FAA-H-8083-25C](https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/phak) · [MOSAIC addendum](https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/PHAK_Addendum_%28MOSAIC%29.pdf)

### Chapter 7 · Aircraft systems

Engine explanations assumed a familiar installation. A pilot switching aircraft might misread a steady RPM or assume the ignition always has the same power source. The revised pages compare propeller behavior, carburetor ice clues, fuel starvation and exhaustion, electronic engine control, boosting, overspeed and selected turbine terms.

**Practice** · `gl2m-02` · A turbocharged engine maintains rated power during a climb until the air gets too thin for the system to maintain it. What is that limiting altitude called?

**Next instructor exercise** · Give the student a changing manifold pressure, RPM and altitude. Require the correct aircraft checklist. Leave detailed turbine limits to type-specific training.

`gl2/prop` · `gl2/induct` · `gl2/fuel` · `gl2/ignition` · `gl2/other`
[Pilot’s Handbook of Aeronautical Knowledge, FAA-H-8083-25C](https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/phak)

### Chapter 8 · Flight instruments

Two screens could look like independent confirmation. Instrument trends, slip cues and magnetic heading sources needed context. Students interpret a trend vector, compare a yaw string and ball, trace shared attitude inputs, and learn how a magnetometer supplies heading.

**Practice** · `gl13m-01` · Two displays show the same bank angle but share one attitude and heading reference system. Which comparison would give you independent evidence?

**Next instructor exercise** · Simulate a shared failure. Ask which instruments can still provide independent evidence and which ones repeat the failure.

`gl13/asi` · `gl13/turn` · `gl13/aihi` · `gl13/compass`
[Pilot’s Handbook of Aeronautical Knowledge, FAA-H-8083-25C](https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/phak) · [AIM navigation](https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap1_section_1.html)

### Chapter 9 · Aircraft documents and maintenance

A memorized document list left open which installed equipment a supplement covers and who can approve a return to service. The airplane records exercise now checks the installation, applicability, current revisions and radio licensing. The handbook addendum compresses two separate legal questions. The lesson follows 14 CFR 43.3 and 43.7 and the FAA’s McCreary interpretation for the distinction between eligibility to perform a task and authority to approve return to service.

**Practice** · `rg2m-01` · Your rental has a different autopilot from the one described in the general handbook. Where would you check the installed system’s approved limitations?

**Next instructor exercise** · Have the student locate an actual supplement, applicable airworthiness directives and inspection status with an instructor using the specific airplane’s records.

`rg2/docs` · `gl11/maint` · `gl1/papers` · `rg2/insp`
[Pilot’s Handbook of Aeronautical Knowledge, FAA-H-8083-25C](https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/phak) · [MOSAIC addendum](https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/PHAK_Addendum_%28MOSAIC%29.pdf) · [Maintenance rules](https://www.ecfr.gov/current/title-14/chapter-I/subchapter-C/part-43) · [FAA McCreary interpretation](https://www.faa.gov/media/11131)

### Chapter 10 · Weight and balance

The original term defined multiplication. The lesson needed to show why the same load could move the CG without adding weight. A 15 lb bag moves from station 37 to 95. The 870 lb-in change divided by 2,175 lb moves the CG 0.40 in aft. A second problem moves a different load forward. The lesson also distinguishes a moment index from a raw moment and checks floor loading.

**Practice** · `gl5m-01` · A 25 lb bag moves from station 40 to station 88. Both arms are in inches aft of the datum. How does total moment change?

**Next instructor exercise** · Change aircraft and moment divisor. Ask the student to use the current empty-weight record, plot the loading, burn fuel and recheck limits.

`gl5/terms` · `gl5/calc` · `gl5/shift` · `gl5/wbgraph`
[Pilot’s Handbook of Aeronautical Knowledge, FAA-H-8083-25C](https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/phak)

### Chapter 11 · Aircraft performance

The chart tools worked, but the lesson needed clearer boundaries on interpolation and on using climb rate to judge terrain clearance. Students interpolate within a chart and compare two groundspeeds at the same rate of climb. They see why the height gained per mile changes.

**Practice** · `wx4m-01` · You gain 600 ft per minute at 90 kt groundspeed. Assuming both stay constant, how much height do you gain per nautical mile over the ground?

**Next instructor exercise** · Use the actual manual for a hot, short departure with an obstacle and changing wind. Ask which assumptions invalidate the chart and when to decline the flight.

`gl5/tochart` · `wx4/eff` · `gl5/stallchart` · `gl5/perf`
[Pilot’s Handbook of Aeronautical Knowledge, FAA-H-8083-25C](https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/phak)

### Chapter 12 · Weather theory

The cloud lesson mentioned broken and overcast, yet the common phrase cloud cover drew no results. Cloud amount, type, base and ceiling were easy to conflate. Students estimate eighths, distinguish coverage from height, connect rising air and condensation, and recognize mountain-wave clues. The dew-point estimate is scoped to appropriate conditions.

**Practice** · `gl7m-01` · You see cumulus clouds growing into tall towers along a route. What does that vertical development suggest?

**Next instructor exercise** · Pair a sky photograph with a time-matched observation. Have the student explain cloud amount, growth, visibility and what the station cannot see along the route.

`gl7/cloud` · `gl7/moist` · `gl7/stab` · `gl7/local` · `gl7/precip`
[Pilot’s Handbook of Aeronautical Knowledge, FAA-H-8083-25C](https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/phak) · [Aviation Weather Handbook](https://www.faa.gov/sites/faa.gov/files/FAA-H-8083-28B.pdf)

### Chapter 13 · Weather services

A student could decode isolated groups without recognizing a change in ceiling. Chart categories could be mistaken for legal minima. A changing METAR, obscuration, cumulative coverage and a mountain-pass comparison connect observations to decisions. Students distinguish station heights above ground from chart heights above sea level. Chart categories link to the actual weather rules.

**Practice** · `gl8m-02` · A METAR reports FEW006 SCT014 BKN032 OVC070. What is the reported ceiling?

**Next instructor exercise** · Give the student a time-stamped briefing, then a deteriorating report and pilot observation. Ask for a departure or diversion decision with an escape plan.

`gl8/metar` · `gl8/pirep` · `gl8/obs` · `gl8/gfa`
[Aviation Weather Handbook](https://www.faa.gov/sites/faa.gov/files/FAA-H-8083-28B.pdf) · [AIM weather services](https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap7_section_1.html)

### Chapter 14 · Airport operations

The incursion definition suggested another aircraft had to be in conflict. Temporary runway changes and independent warnings needed more context. The revised example covers incorrect presence on a protected surface. Students compare displacement with relocation, identify approach holds and distinguish guard lights from red runway status lights.

**Practice** · `ap5m-01` · Stopped short of the runway, you receive a crossing clearance while the red runway entrance lights are on. What should you do?

**Next instructor exercise** · Combine a real airport diagram, a current closure and a clearance. Ask for the route, readback, hold points and usable runway length. Introduce a conflicting light.

`gl4/incursion` · `ap2/disp` · `ap2/elem` · `ap3/twy` · `ap4/learn` · `ap5/rwy`
[AIM airport lights](https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap2_section_1.html) · [Runway safety](https://www.faa.gov/airports/runway_safety/resources/runway_incursions)

### Chapter 15 · Airspace

Class rules were easier to find than practical decisions near special-use airspace, jump activity or an unbroken cloud deck. New comparisons separate warning areas, controlled firing areas and national security areas. Students distinguish VFR over the top from an IFR VFR-on-top authorization and consider student pilot limits.

**Practice** · `gl10m-01` · In this exercise, R-9901 covers 3,000 to 8,000 ft MSL. You plan to cross at 5,500 ft MSL at 1630Z. The schedule reads “1300–1500Z and by NOTAM.” How do you decide if you can cross?

**Next instructor exercise** · Give a time, route, chart and notices. Require a status check, a contact plan and a route around the activity. Change a voluntary avoidance request into a restriction and ask what changes.

`gl10/sua` · `gl10/other` · `gl10/wx`
[Pilot rules](https://www.ecfr.gov/current/title-14/chapter-I/subchapter-D/part-61) · [Operating rules](https://www.ecfr.gov/current/title-14/chapter-I/subchapter-F/part-91) · [AIM airspace](https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap3_section_4.html)

### Chapter 16 · Navigation

The calculation tools were strong. A student could still confuse heading, course and track or trust two maps fed by the same receiver. Worked examples cover drift, variation, station passage, bearing interpretation, a date change and independent position checks when GPS evidence conflicts with landmarks.

**Practice** · `gl14m-02` · The panel GPS and a tablet receiving its position agree. The highway and reservoir below do not match either display. What is an independent way to check position in VMC?

**Next instructor exercise** · Delay a checkpoint, remove the GPS position and require a new ETA, fuel estimate and diversion using independent information.

`gl14/wind` · `gl14/vor` · `gl14/gps` · `gl14/latlong`
[AIM navigation](https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap1_section_1.html)

### Chapter 17 · Aeromedical factors

Diving dominated the decompression example. The medical and illusion material needed greater precision about eligibility, acceleration and misleading lights. The revision adds altitude exposure, Coriolis and elevator illusions, night traffic ambiguity, fixation and the difference between synthetic imagery and sensor imagery. It distinguishes medical options and sport pilot conditions.

**Practice** · `gl15m-01` · A road beside the airport and the runway both appear as straight rows of lights. You can’t yet confirm which is which. What should guide your next move?

**Next instructor exercise** · Use a passenger history and a night approach illustration. Ask which questions remain unanswered, which cues are unreliable and when qualified medical input is needed.

`gl17/sd` · `gl17/dcs` · `gl17/med` · `gl15/illus` · `gl15/equip`
[MOSAIC addendum](https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/PHAK_Addendum_%28MOSAIC%29.pdf) · [Pilot rules](https://www.ecfr.gov/current/title-14/chapter-I/subchapter-D/part-61) · [AIM aeromedical factors](https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap8_section_1.html)

### Appendix A · Aircraft performance tables

The handbook’s 172R and Challenger examples are easy to mistake for interchangeable data. A new question asks the student to choose the correct airplane’s performance chart before calculating anything. The course worksheets continue to use their identified trainer.

**Practice** · `gl5m-02` · A friend brings a handbook performance chart for a 172R. You are planning a flight in a 172S. Which chart should you use for the takeoff calculation?

**Next instructor exercise** · Work a second, clearly labeled loading and performance packet. Check that the student finds the correct model, configuration, units and notes before calculating.

`gl5/perf` · `gl5/tochart`
[Pilot’s Handbook of Aeronautical Knowledge, FAA-H-8083-25C](https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/phak)

### Appendix B · Abbreviations and notices

Knowing an abbreviation in isolation did little to prepare a student to change a taxi plan. A short notice uses TWY, RWY and CLSD in context. A new question asks which part of the route is affected.

**Practice** · `gl4m-01` · A current airport notice includes TWY B CLSD. What part of your plan needs a new route?

**Next instructor exercise** · Use a fresh notice. Check the identifier, affected segment, time window and operational consequence against the airport diagram.

`gl4/kinds`
[Pilot’s Handbook of Aeronautical Knowledge, FAA-H-8083-25C](https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/phak)

### Appendix C · Airport signs and markings

The sign drill covered recognition. Holding clear of an approach path away from the runway itself was less explicit. The 15-APCH example connects the marking to where the entire airplane must stop in response to a hold instruction.

**Practice** · `ap4m-01` · Ground says to hold short of the Runway 15 approach area. You reach a red 15-APCH sign and the holding position marking before the runway pavement. Where do you stop?

**Next instructor exercise** · Ask the student to trace the path on a diagram and mark the stopping point before showing the sign.

`ap4/learn` · `ap4/drill` · `ap2/disp`
[Pilot’s Handbook of Aeronautical Knowledge, FAA-H-8083-25C](https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/phak) · [AIM airport lights](https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap2_section_1.html)

## Maintenance

After editing a lesson, regenerate the catalog, page and coverage indexes. Follow the [maintenance and browser checks](README.md#edit-the-course). `node tests/knowledge-areas.mjs` also checks every chapter example against its question and reading. On a new handbook edition, verify the printed glossary page numbers in `data/phak-pages.js` and recheck addenda, changed rules and weather products before reusing the chapter links.
