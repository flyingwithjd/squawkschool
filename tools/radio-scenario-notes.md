# Radio School · What changes the pilot’s next move?

## Instructor notes

Try these as a pair. In **Check the sign**, Ground has the right runway and the wrong intersection. Ask the student to identify the mismatch and make the clarification call. Then start **Which lights are you following?** and ask them to compare the intended landing surface with what they see. In the debrief, ask which cue changed their plan and what they would have done if the frequency was busy.

The nine flights listed below use original dialogue, fictional callsigns and simulated airports. Timings and distances are compressed for teaching. Use the examples to practice communication with an instructor. They are not navigation data or flight authorizations.

| Airport | Flight | What to listen or look for |
|---|---|---|
| Butler County | [The runway is still occupied](../radio/?flight=county-go-around) | Fly the go-around, announce it when able and rejoin the left pattern. |
| Twin Star | [A gap after the arrival](../radio/?flight=twin-departure-gap) | A clear-of-runway call accounts for one aircraft. Scan again before departure. |
| Liberty Municipal | [Too high for a short approach](../radio/?flight=liberty-full-stop) | Decline the short approach. Remember who will call the base turn. |
| Squawk Regional | [A change on Bravo](../radio/?flight=regional-revision) | Replace the original route limit. Wait for Ground to release the hold. |
| Squawk International | [A correction before takeoff](../radio/?flight=international-correction) | Compare the corrected assignment with the sign and retain the heading. |
| Squawk International | [When you need the whole runway](../radio/?flight=international-lahso) | A student pilot declines a land and hold short clearance. Listen for the subsequent instruction. |
| Squawk International | [From touchdown to cargo](../radio/?flight=international-cargo) | Exit on Charlie. Resolve the short frequency and two separate crossing points. |
| Squawk International | [Check the sign](../radio/?flight=international-verify) | Stop at Kilo and query the unexpected reference to Mike. |
| Squawk International | [Which lights are you following?](../radio/?flight=international-alignment) | Recognize an unstable approach toward a taxiway. Go around and advise Tower. |

The [crosswind pair](../radio/?flight=international-hotel) and [three parallels](../radio/?flight=international-taxi) link these skills. The first asks students to spot traffic from the right. The second changes the direction, adds another crossing and puts a landing aircraft across the departure path. Run them again in Practice with examples hidden.

## Listening log

I listened to 37 short recordings from [Carnegie Mellon’s TartanAviation project](https://theairlab.org/tartanaviation/), using the [segmented audio release by twangodev](https://huggingface.co/datasets/twangodev/tartanaviation-atc-adsb-utterances/tree/bc588362d2f877e6ba0910fe7b6e035649d43918). There are 28 from towered Allegheny County (KAGC) and nine from non-towered Butler County (KBTP). These are targeted examples, not a sample for measuring how often events happen. The exercises use new audio. No source recordings or pilot identities are distributed here.

Each ID is the release’s utterance_id. Times are offsets inside each individual clip, rounded to a tenth of a second. They are not time-of-day estimates. Automatic labels helped locate relevant clips. The notes summarize the portion audible in each one. Adjacent clips do not establish the full context or the outcome of a flight.

| Recording ID | Reviewed | What I heard | Use in training |
|---|---|---|---|
| `kagc/06-14-22/24/3` | 00:00–00:07.1 | Runway 28. Around 00:04–00:07, Tower starts a different number, corrects it, then finishes the takeoff clearance. The runway heading instruction still applies. | A correction before takeoff. Listen through the whole call. |
| `kagc/12-31-21/85/54` | 00:00–00:07.8 | Tower moves a helicopter traffic report from one wing to the other with a correction. | Listening. Which side should you search? |
| `kagc/04-07-22/50/3` | 00:00–00:02.7 | The pilot can choose a suitable left exit. Listen for the abbreviated Ground frequency, point seven. The automatic label confused the turn qualifier with a refusal. | Listening and From touchdown to cargo. Distinguish a discretionary exit from an assigned one. |
| `kagc/03-20-22/75/3` | 00:00–00:03.6 | A left exit and a runway crossing arrive in one transmission. | From touchdown to cargo splits the exit and crossing so each can be checked. |
| `kagc/02-02-22/89/4` | 00:00–00:06.0 | A taxi route includes a crossing and a later report when ready. | Across three parallels. Flag a future report-ready variation. |
| `kagc/02-02-22/73/5` | 00:00–00:09.3 | Tower cites both a release and a Cessna on short final while the departure holds. | Listening. One visible aircraft clearing solves only one delay. |
| `kagc/06-14-22/107/1` | 00:00–00:03.7 | A pilot waiting for a release is told to hold short. | Pair with the previous release question. Wait for an explicit instruction. |
| `kagc/06-14-22/115/1` | 00:00–00:04.2 | Hold short for landing traffic. | The crosswind pair and Across three parallels. Locate the arrival before crossing. |
| `kagc/02-02-22/47/12` | 00:00–00:02.9 | Hold short for departing traffic. | Flag a departing-traffic variant of the same hold. |
| `kagc/02-02-22/84/9` | 00:00–00:04.3 | Hold position for a departure. The end of this recording is incomplete. | A change on Bravo. Focus on stopping now versus a later limit. |
| `kagc/02-02-22/36/13` | 00:00–00:06.5 | Hold at Alpha in front of the tower. The controller wants the pilot to give way to a helicopter. | Listening and A change on Bravo. The flight uses a fixed-wing aircraft. |
| `kagc/02-02-22/75/5` | 00:00–00:04.0 | Turn off on a numbered connector and remain on the same frequency. | Compare with combined-frequency practice. Flag an alphanumeric exit. |
| `kagc/02-02-22/146/0` | 00:00–00:04.2 | Tower asks if the pilot can shorten the approach. An instruction and landing clearance come in a separate transmission. | Too high for a short approach and Listening. The student can decline. |
| `kagc/02-02-22/146/2` | 00:00–00:04.0 | The controller subsequently issues a specific approach instruction and landing clearance. | Contrast a question about ability with authorization. |
| `kagc/02-02-22/74/11` | 00:00–00:04.3 | A short approach and touch-and-go are issued together. | Flag a two-part readback with different word order. |
| `kagc/02-02-22/74/12` | 00:00–00:03.4 | The pilot repeats those instructions in a different order. | Accept equivalent grouping while checking runway and operation. |
| `kagc/02-02-22/43/17` | 00:00–00:05.3 | An option clearance includes subsequent closed traffic. | Existing pattern and option work. Ask what happens after the option. |
| `kagc/06-14-22/96/19` | 00:00–00:03.2 | Continue inbound while a departure goes out. | International arrival. Distinguish continuing from a landing clearance. |
| `kagc/12-31-21/55/18` | 00:00–00:02.3 | A brief go-around is issued when spacing will not work. | Related tower go-around practice. The non-towered course uses a pilot decision. |
| `kagc/04-07-22/82/3` | 00:00–00:04.6 | Tower changes the landing runway, then issues a landing clearance. | Flag a new assignment on base. Check the new runway and stability. |
| `kagc/02-02-22/141/3` | 00:00–00:05.3 | The controller checks whether the pilot can actually see the other aircraft. | Flag a two-way visual-contact branch. |
| `kagc/02-02-22/141/7` | 00:00–00:07.6 | A number-two sequence combines following traffic, wake caution and landing clearance. The traffic identifier is noisy. | Use only the clear parts. Pair with the visual-contact branch. |
| `kagc/12-31-21/57/42` | 00:00–00:06.2 | Tower combines visual separation, a wake warning and an option clearance. | Flag a high-workload listening drill about three separate details. |
| `kagc/12-31-21/106/10` | 00:00–00:04.9 | Takeoff clearance with a turn instruction. | Flag a departure-direction variant. |
| `kagc/12-31-21/106/11` | 00:00–00:03.1 | Pilot gives the turn and clearance back in a different order. | Treat independent items differently from the ordered taxi route. |
| `kagc/02-02-22/78/4` | 00:00–00:03.5 | Controller corrects the requested reporting point. | Flag a correction to a position report as a transfer exercise. |
| `kagc/02-02-22/90/4` | 00:00–00:06.4 | Pilot requests flight following with route and altitude information. | Compare with Twin Star to Regional. |
| `kagc/03-20-22/114/2` | 00:00–00:03.1 | Frequency change is approved leaving the local airspace. | Flag a transition from Tower to a nearby CTAF. |
| `kbtp/06-13-22/53/31` | 00:00–00:05.3 | After going around, a pilot announces a northwest departure. | Listening. The student should update the traffic picture instead of assuming another lap. |
| `kbtp/06-13-22/51/31` | 00:00–00:06.7 | A pilot announces an intention to stay in the pattern and gives an altitude. | Flag a changing-intentions follow-up. |
| `kbtp/06-13-22/56/16` | 00:00–00:06.1 | A pilot turning final reports visual contact. | Related to the busy non-towered arrival flight. |
| `kbtp/06-13-22/68/13` | 00:00–00:05.1 | Pilot announces a departure that will remain in the pattern. | Compare with Twin Star’s northbound departure. |
| `kbtp/06-13-22/69/55` | 00:00–00:04.3 | Pilot sequences behind departing traffic and reports closed left traffic. | A gap after the arrival changes the conflict type. Stay outside the runway until safe. |
| `kbtp/06-13-22/69/58` | 00:00–00:04.7 | A pilot reports clear of the runway. | The runway is still occupied and A gap after the arrival. Look for the entire aircraft to clear. |
| `kbtp/06-13-22/72/6` | 00:00–00:09.1 | The aircraft is 15 miles west-northwest. Crossing overhead for left traffic on Runway 26 is the pilot’s plan. | Existing midfield entry. Compare the present position with the future route. |
| `kbtp/06-13-22/72/37` | 00:00–00:04.4 | The speaker sees the Seneca and plans to fly outbound to increase spacing. The last words about the next turn are less distinct. | Flag an extend-or-resequence decision. |
| `kbtp/06-13-22/75/13` | 00:00–00:05.0 | Pilot announces a midfield crossing above the pattern. | Use airport-specific pattern conditions for the exercise. Do not turn this pilot's altitude into a general rule. |

## Two scenarios informed by incident investigations

The [NTSB investigation at San Francisco in 2017](https://www.ntsb.gov/investigations/AccidentReports/Reports/AIR1801.pdf) documents an approach toward an occupied parallel taxiway. In the exercise Tower queries alignment early, and the student is responsible for recognizing the unstable approach. [FAA tower guidance on alignment](https://www.faa.gov/air_traffic/publications/atpubs/atc_html/chap3_section_10.html) informed the controller’s question.

At [Kennedy in 2023](https://www.ntsb.gov/investigations/pages/dca23la125.aspx), an aircraft deviated from its taxi instructions and crossed a runway without clearance. The simulator deliberately changes the setup. Ground names the wrong intersection for the student's actual position, creating an opportunity to prevent an unauthorized crossing. The exercise does not attribute that fictional error to the real controller.

These are report-based adaptations. No audio from the incidents was used. The airport diagram is an original staggered field with four physical intersections. It does not reproduce either airport.

## Short scenarios for dual practice

Use **Find a call** in [Radio Trainer](../radio/). There are 115 short situations alongside 26 full flights. A student can search an expression they heard, fly one situation or use **Practice 3**. Under **Compare three situations**, ask them to explain what changed before each call. **Reference** plays sample calls using the selected aircraft and tail number. **Listening** tests the decision. Use **Single calls** when only one part needs another try.

### Start with the two common traps

1. **“Crosswind departure to the southeast.”** First establish where the airplane is and who’s on frequency. In the [Butler County exercise](../radio/?flight=radio-crosswind-departure) you’re already on left crosswind for Runway 24. With the sample aircraft, one call is “Butler County traffic, Skyhawk One Seven Two Sierra Papa, left crosswind Runway Two Four, departing the pattern southeast, Butler County.” Another airplane may be expecting you to turn downwind. Compare [staying in the pattern](../radio/?flight=radio-crosswind) and [requesting a departure from Tower](../radio/?flight=radio-crosswind-request). For a planned departure from takeoff at a non-towered airport, practice [straight out](../radio/?flight=radio-straight-out) and [the 45° exit](../radio/?flight=radio-forty-five-out). Check local procedures. See [AC 90-66C, section 11 and Appendix A](https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_90-66C.pdf) and [AIM 4-3-3](https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap4_section_3.html).
2. **“Who shortened the ID?”** In [When Tower shortens your callsign](../radio/?flight=radio-last-three), start with the full ID and keep it during the hold-short readback. Listen for Tower to initiate the abbreviation. The [AIM 4-2-4](https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap4_section_2.html) example retains the prefix, as in “Skyhawk Two Sierra Papa.” In this exchange the simulator also gives full credit for “Runway Three Two, cleared for takeoff, Two Sierra Papa.” That shorter form reflects real pilot replies. Start over with full identification on a [new controller’s frequency](../radio/?flight=radio-contact-ground). Use the full ID for [similar callsigns](../radio/?flight=radio-similar-callsigns) and CTAF reports. An ambiguous clearance calls for verification before action.

### Change a single condition

| Practice pair | Question to ask the student |
|---|---|
| [Report right base](../radio/?flight=radio-base-report) and [I’ll call your base](../radio/?flight=radio-base) | Listen for who makes the next call. When should you turn, and when should you report? |
| [Extend upwind](../radio/?flight=radio-extend-upwind) and [extend downwind](../radio/?flight=radio-base) | Who decides when the next turn begins? |
| [Say direction of flight](../radio/?flight=radio-say-direction) and [delayed turnout](../radio/?flight=radio-delayed-turnout) | Has Tower approved a turn yet? |
| [Report a two-mile final](../radio/?flight=radio-report-final) and [ask how far out](../radio/?flight=radio-ask-final) | Whose distance matters, and when? Locate both airplanes on the map. |
| [Make a 360](../radio/?flight=radio-spacing-turn) and [fly heading 360](../radio/?flight=radio-heading-check) | In which direction will the nose point at the end? |
| [Maintain visual separation](../radio/?flight=radio-maintain-visual) and [lost traffic](../radio/?flight=radio-lost-traffic) | Can you still see the aircraft? What does ATC need to know if you lose it? |
| [Change runways](../radio/?flight=radio-parallel-change) and [confirm landing clearance](../radio/?flight=radio-confirm-landing) | Which surface are you cleared to land on? Try accepting and declining the switch. |
| [Missed turn](../radio/?flight=radio-missed-turn) and [unfamiliar airport](../radio/?flight=radio-unfamiliar) | Can you give Ground a useful position and ask for help before moving? |
| [Monitor Ground](../radio/?flight=radio-monitor-ground) and [remain on this frequency](../radio/?flight=radio-combined) | Change the radio or keep it? Who speaks first? |
| [Contact Departure](../radio/?flight=radio-departure-check) and [frequency change approved](../radio/?flight=radio-new-service) | Is a controller expecting you or are you asking for a new service? |
| [Class D transition](../radio/?flight=radio-delta-transition) and [remain outside](../radio/?flight=radio-delta-outside) | Did the controller acknowledge the aircraft? What restriction is still in force? |

Try omitting only the position from the [Liberty arrival](../radio/?flight=radio-entry-ksqm). Respond to the controller’s follow-up with position and ID. Repeat without the ATIS letter. If you don’t have the current information, say so, listen to ATIS and return with the correct letter.

In [Copy the departure frequency and squawk](../radio/?flight=radio-copy-code), try “say again squawk” or “say again departure frequency” with your callsign. Listen to which part is repeated. Practice the exchange in [Regional’s departure](../radio/?flight=sqr-cold-dep) and try “say again heading” during [the vector](../radio/?flight=radio-vector). Read the complete instruction back. Repeats have no score cost. Conditional clearances and corrections stay together.

### Additional listening notes

These are observations from individual TartanAviation excerpts. A short reply in isolation cannot establish what ATC said previously or what a local procedure permits. Use the FAA references below to review procedure. The scenarios and recorded practice lines are original. No source recordings are distributed with these exercises.

| Recording IDs | Detail that informed the exercises |
|---|---|
| `kagc/11-02-21/99/1`, `kagc/09-16-22/47/1` | Tower uses November and a full registration in one call and the make and a full registration in another. A pilot should recognize either address for the same airplane. |
| `kagc/11-02-21/142/14`, `kagc/11-02-21/49/21` | A November prefix with a three-character ID in landing and frequency-change calls. |
| `kagc/11-03-21/134/9`, `kagc/11-03-21/136/10`, `kagc/11-03-21/115/10` | Controllers use just three characters in a touch-and-go clearance, a short approach and a departure instruction. Include those as listening practice. |
| `kbtp/01-08-22/28/48`, `kbtp/09-27-20/17/5`, `kbtp/06-18-22/25/6`, `kbtp/06-18-22/44/8` | Pilots report crosswind, direction and sometimes altitude. One reports just the direction of pattern departure. Coach the missing leg separately from a conflicting direction. |
| `kbtp/08-30-22/76/43` | A pilot asks how far out the traffic is. Use a distance and the correct runway to resolve uncertainty. |
| `kagc/12-14-22/49/25`, `kagc/11-02-21/76/68` | Pilots end taxi and frequency acknowledgments with just the final three characters. Preserve the runway and hold-short checks independently. |
| `kagc/11-03-21/153/1`, `kagc/07-08-22/130/4`, `kagc/10-28-22/16/2` | Extended legs, Tower retaining the base call, and a pilot confirming the restriction with a traffic report. |
| `kagc/09-15-22/75/28`, `kagc/02-16-23/28/6`, `kagc/10-28-22/31/4` | A parking or direction question can arrive in the same transmission as an instruction. |
| `kagc/07-08-22/83/8`, `kagc/02-16-23/54/3`, `kagc/09-16-22/123/1`, `kagc/09-15-22/142/3` | Taxi while staying on the current frequency. A pilot saying “with you” may be acknowledging that instruction. |
| `kagc/07-08-22/62/1`, `kagc/10-28-22/28/0` | Visual separation and wake caution, and a heading assignment that sounds like a spacing turn. |

### Regression checks

In [When Tower shortens your callsign](../radio/?flight=radio-last-three), start with the make or model and the full number. Tower should answer with November and the full number. Keep the full ID in the hold-short readback. Listen for the last three on the next clearance. Try [similar callsigns](../radio/?flight=radio-similar-callsigns) and a [handoff](../radio/?flight=radio-contact-ground) to hear when a short response would be inappropriate.

[JO 7110.65, 2-4-9 and 2-4-20](https://www.faa.gov/air_traffic/publications/atpubs/atc_html/chap2_section_4.html) give the controller format. Use [AIM 4-2-4](https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap4_section_2.html) for the pilot examples. The standard abbreviation retains the prefix. The trainer also recognizes a suffix alone after that controller has shortened a distinct ID.

- Run `node tests/radio-real-phrases.mjs`, `node tests/radio-abbreviations.mjs` and `node tests/radio-callsign-sweep.mjs` for spoken and typed forms, wrong IDs, different runways and changed intentions.
- Set `RADIO_URL` to the local `/radio/` URL for `tests/radio-follow-ups.mjs` and `tests/radio-practice-library.mjs`. Add `WEBKIT=1` for the WebKit pass. These exercise student controls, navigation, questions, retries and branches in a browser.
- With the same `RADIO_URL`, run `node tests/radio-clarification-audio.mjs --situations` to send the new short exercises’ examples through the on-device recognizer and the grader, including the last three after ATC abbreviates. This uses the actual example recordings. Include live student checks when testing microphones.
- Run `node tools/build-radio-directory.mjs` when the scenarios change. The Reference examples and the in-flight scripts share a source. Test the motion and audio suites after changing a route or transmission.
- Speech recognition can lose a digit on noisy audio. Check the displayed transcript against what the student said. The trainer must never supply a missing digit simply because it matches the expected call.

## Instructor review references

The radio exchanges are paraphrased teaching material. The procedure checks used the FAA’s [airport communications guidance](https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap4_section_1.html), [AC 90-66C](https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_90-66C.pdf) and [airport operations guidance](https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap4_section_3.html). For the towered tasks, compare [taxi clearances](https://www.faa.gov/air_traffic/publications/atpubs/atc_html/chap3_section_7.html), [spacing and sequencing](https://www.faa.gov/air_traffic/publications/atpubs/atc_html/chap3_section_8.html) and [departure phraseology](https://www.faa.gov/air_traffic/publications/atpubs/atc_html/chap3_section_9.html).

The student refusal exercise is based on [AIM 4-3-11](https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap4_section_3.html) and [JO 7110.118C §§15–16](https://www.faa.gov/documentLibrary/media/Order/Order_JO_7110.118C_Land_and_Hold_Short_Operations_LAHSO_FINAL.pdf#page=8). Its premise is that ATIS announced the operation and the pilot has yet to identify as a student. The learner declines the restriction and responds to the new instruction.

For the shorter exercises, compare [AIM 4-2 on radio technique and aircraft identification](https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap4_section_2.html), [AIM 3-2 on controlled airspace](https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap3_section_2.html), [AIM 5-3-1 on a new radar frequency](https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap5_section_3.html), [JO 7110.65 on frequency changes](https://www.faa.gov/air_traffic/publications/atpubs/atc_html/chap2_section_1.html), [ATIS](https://www.faa.gov/air_traffic/publications/atpubs/atc_html/chap2_section_9.html), [arrival and runway exit instructions](https://www.faa.gov/air_traffic/publications/atpubs/atc_html/chap3_section_10.html) and [visual separation](https://www.faa.gov/air_traffic/publications/atpubs/atc_html/chap7_section_2.html).
