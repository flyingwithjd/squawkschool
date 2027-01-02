import rev from "../lessons/rev/mn1.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "mn1-13": ["The anticollision system on a small civil airplane certificated under Part 23 in 2001 fails in day VFR. What does §91.205(b)(11) allow if continued flight is safe?","Continue to a place where the light can be repaired","Continue the day’s schedule if you land before sunset","This airplane falls under the day rule because it was certificated after March 11, 1996. The provision for a failed light allows continued operation to a place for repair or replacement. Recheck safety and the airplane’s own requirements.","§§91.205(b)(11), 91.7"],
  "mn1-07": ["You’re well rested, but a bad landing in front of friends left you embarrassed. Now you’re tempted to try again in wind above your usual limit. What should you do with that IMSAFE finding?","Ask what you’d decide with nobody watching, then reassess","Try another circuit solo to see if the feeling passes","Embarrassment can turn a normal wind decision into a chance to prove yourself. Keep your limit, take a break and reassess your readiness before flying again.","PHAK 2"],
  "mn1-06": ["A U.S. airplane carries a radio voluntarily. All flights stay in the U.S., but you plan to call a Canadian flight service station across the border. Does the aircraft still qualify for FCC licensing by rule?","No, the planned communication is international","Yes, the aircraft stays in U.S. airspace","The FCC checks both the flights and the communications. An international radio call takes this station outside §87.18(b), even if the airplane stays in the United States. Check the separate operator permit requirements too.","47 CFR 87.18(b), 87.89"],
  "mn1-08": ["After a power loss you have the glide established and a field in reach. There’s time for a short radio call while you keep the field in sight. How would you use ABCDE?","Declare distress now while keeping the field in reach","Finish the restart checklist before calling for help","Call as soon as practicable. You can add details later. The letters organize your thinking, and flying the airplane and reaching the field take priority throughout.","AIM 6-3-1, 6-3-2 · AFH 18"],
  "mn1-25": ["You’re stopped in the run-up area. A radio call interrupted the cabin check and you can’t recall which passenger confirmed their belt was fastened. Where would you resume?","At a confirmed step before the interruption","At the next item after the belt check","You can remember saying “seats” without having checked them. Repeat the affected items and confirm seats and restraints are secure before moving.","AFH 2 · §91.107"],
  "mn1-27": ["At the hold line, the assigned transponder code is displayed. Can you finish the camera check on that evidence alone?","Check the mode and verify altitude reporting too","Confirm the digits and wait until airborne to check the mode","The correct code can still be displayed in standby. Normally you want altitude reporting on throughout the movement area. Use the airplane’s instructions to identify the right mode.","AIM 4-1-20"],
  "mn1-29": ["After correcting for wind, your true heading is 164°. Variation is 6° west. Which magnetic heading should you look up on the compass correction card?","170° magnetic",null,"Add west variation when converting from true to magnetic. Use the compass card for the resulting magnetic heading.","PHAK 16"],
  "mn1-31": ["You’ve told ATC you’re unsure of your position. Which report gives the controller the best starting point for locating you?","“Over Lake City at 1410 Zulu, heading east since then, 3,500.”","“Planned eastbound via Lake City at 1410 Zulu, filed for 3,500.”","A time over a confirmed fix and the heading since then narrow down where you could be. Give your actual altitude. Keep estimates separate from what you know.","AIM 6-2-1 · AIM 6-3-2 · PHAK 16"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {
  "mn1-29": [{"label":"Magnetic heading (°)","value":170,"min":1,"max":360,"north":true,"digits":3,"error":"Enter a direction from 000° to 360°."}],
};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "mn1-01": ["A twin has two altitude engines. How many manifold pressure indications does the first M in ATOMATOFLAMES call for?","Two. The day VFR rule applies to each altitude engine, so the pilot needs a reading for each one."],
  "mn1-02": ["A required emergency locator transmitter passed inspection last month. It has since transmitted for 70 minutes on its current battery. What else should you check before flight?","Check the battery record. More than one cumulative hour of use requires replacement or, for a rechargeable battery, recharging. The last inspection date alone won’t answer that question."],
  "mn1-03": ["You move from a fixed-gear 172S to a trainer with retractable gear. Both have normally aspirated, air-cooled engines. Which day VFR indication does the change add?","A gear position indication. The fixed wheels on a standard 172S have only one position. With retractable gear, you need a way to check where the gear actually is."],
  "mn1-04": ["The position lights work, but the radio cuts out whenever you switch on the landing light. What part of FLAPS should you question?","The source of electrical energy. The system must supply the installed electrical and radio equipment. One working light tells you very little about what happens under load. Have the fault investigated before flight."],
  "mn1-05": ["Your school provides both the airplane and paid instruction. The trainer has flown 62 hours since its annual. How much of the ordinary 100-hour interval remains?","38 hours in service. An annual inspection also starts the next 100-hour interval. The school is supplying both the airplane and instruction for hire, so both inspection schedules matter."],
  "mn1-06": ["Your U.S. airplane carries a radio voluntarily, with no international flights or communications planned. Which of the two Rs in ARROW still needs a certificate under the ordinary rules?","The registration certificate stays on your list. The aircraft radio station qualifies for licensing by rule under those conditions. Recheck the radio documents before planning an international flight.","14 CFR 91.203 · 47 CFR 87.18(b)"],
  "mn1-07": ["You slept well, but you’ve replayed an upsetting phone call through the entire walkaround. What’s the IMSAFE concern, and what could you do about it?","Emotion. You’re already seeing the distraction on the ground. Pause the departure and reassess when you can give the airplane your full attention."],
  "mn1-08": ["A pilot in a simulated engine failure recites ABCDE perfectly but lets the airspeed decay. Which part of the drill needs attention first?","Aircraft control. Reestablish the appropriate glide speed and keep flying the airplane while you work through the emergency procedure. The letters help you remember priorities."],
  "mn1-09": ["You expect the fog to lift because it did yesterday. Which part of CARE challenges that assumption, and what evidence could you seek?","Reality. Look for a trend in current reports and compare it with the forecast. Decide what you’ll do if the improvement never comes."],
  "mn1-10": ["After missing a checkpoint a pilot says, “I’m lost, so there’s no point trying.” What reply would turn resignation into action?","“I can still help myself. I’ll keep flying the airplane and ask ATC for help now.” Naming one useful action breaks the sense that nothing you do matters.","PHAK 2 · AIM 6-2-1"],
  "mn1-11": ["You’ve switched to a trainer with a liquid-cooled piston engine. Which instruments would you check for the two Ts in ATOMATOFLAMES?","Check the tachometer for engine speed and the temperature gauge for engine temperature. A normal RPM reading can’t tell you whether the engine is overheating."],
  "mn1-12": ["An air-cooled trainer with pressure lubrication has an oil gauge marked in psi. Why does ATOMATOFLAMES send you looking for a second indication?","The gauge marked in pounds per square inch reads oil pressure. Look for oil temperature too. Oil can get too hot even with a normal pressure reading."],
  "mn1-13": ["A small civil airplane was certificated under Part 23 in 2002. It has working position lights. What else does the final A in ATOMATOFLAMES require for day VFR?","An approved aviation red or aviation white anticollision light system. The position lights serve a different purpose. They don’t satisfy the separate anticollision requirement."],
  "mn1-14": ["A friend argues that a dead landing light is fine for a personal night flight because you’re flying for free. What checks are still missing?","Check the aircraft’s equipment and operating requirements, applicable directives and the inoperative equipment rules. The for-hire provision answers only one question. Also consider the risk of landing without that light."],
  "mn1-15": ["You packed a complete spare set of fuses for tonight’s flight. They’re under three bags in a compartment you can’t reach from your seat. What needs to change?","Stow the spares where the pilot can reach them in flight. Having the right quantity on board only meets part of the requirement."],
  "mn1-16": ["You’ll fly IFR in controlled airspace using GPS throughout. You won’t use VOR navigation. Which check still applies to the altitude instruments, and which equipment check can you set aside?","The altimeter, static system and pressure altitude reporting tests still apply. The VOR operational check under §91.171 is tied to using VOR for IFR navigation."],
  "mn1-17": ["A transponder passed its required test on June 6, 2024. Assuming no later work or test, what’s the last day covered for normal operation?","June 30, 2026. Count 24 calendar months to the end of June. An annual inspection in between doesn’t renew that test by itself."],
  "mn1-18": ["The runway is icy and your passenger has a meeting in an hour. Which two parts of PAVE would you discuss separately?","The runway condition belongs under enVironment. The deadline belongs under External pressures. Rescheduling the meeting could ease the pressure while the ice is still there."],
  "mn1-19": ["An unfamiliar airport has a demanding approach. You arrange to make the trip with an instructor experienced there. How does that differ from canceling the flight in TEAM?","Adding the instructor can mitigate risk by giving you another set of trained eyes. Canceling eliminates your exposure to that approach on this trip."],
  "mn1-20": ["You’ve turned away from lowering clouds. What question does the final E in DECIDE ask now?","Evaluate the result. Are conditions actually improving along your new route, and can you still reach a safe landing? If the turn hasn’t helped, make a new decision."],
  "mn1-21": ["The engine quits. A long runway lies beyond gliding range and a suitable open field is within reach. Which location belongs in the B step of ABCDE?","Choose the reachable field. Extra runway length has no value if you can’t get there. Keep the airplane under control and plan a landing you can make."],
  "mn1-22": ["The chart lists two runways, but your briefing mentions construction. How would the N and R in NWKRAFT work together?","Use current NOTAMs to check closure times and any reduction in available length. Then plan with the runway length available when you expect to arrive."],
  "mn1-23": ["You’re staying in the pattern. A friend says you can skip the runway and performance parts of NWKRAFT because it’s a local flight. What would you check?","Check runway lengths and the applicable takeoff and landing distance information for today’s conditions. Those preflight requirements apply to local flights too."],
  "mn1-24": ["Your U.S. private pilot certificate is in your bag. Your only photo ID is at home. Does the airplane’s registration cover that gap?","You still need acceptable photo identification with you or readily accessible in the airplane. Registration identifies the aircraft. The photo ID identifies the person exercising pilot privileges."],
  "mn1-25": ["Your passenger can’t tell you how to release the installed shoulder harness. What needs to happen before you taxi?","Show how to fasten and release the belt and harness, then confirm they’re properly secured. The passenger needs to know how to get out as well as how to buckle up."],
  "mn1-26": ["On downwind in a retractable, the gear handle is down but the expected indications haven’t appeared. What would make the U in GUMPS complete?","Confirm the actual gear position using the airplane’s prescribed checks. A handle position only tells you what was selected. An uncertain indication needs the airplane’s abnormal procedure before you commit to landing."],
  "mn1-27": ["You’re ready to taxi onto the movement area. A student suggests leaving the transponder in standby until the runway check. What would you expect instead?","Normally have the correct code and altitude reporting active on the movement area, including taxiways. Follow the airplane’s instructions. The “camera” cue at the runway gives you a second check."],
  "mn1-28": ["You’re early on downwind with time to spare. Why do the before-landing checks now instead of saving them for the turn to final?","The turn and traffic scan need your attention. Following the airplane’s checklist on downwind leaves time to catch a missed item before workload rises."],
  "mn1-30": ["In one airplane the compass card says to steer 092° for 090°. You need the same magnetic heading in a different airplane. Can you reuse that two-degree correction?","Check the second airplane’s compass card. Deviation comes from magnetic influences in that particular airplane. A number from the first card could steer you off course."],
  "mn1-31": ["You can’t identify the lake beneath you. Your last certain fix was Elm at 1420 Zulu. You’ve flown heading 120° since and are at 3,500 ft. How would you ask Center for help?","After identifying yourself, say “Unsure of position. Last over Elm at one four two zero Zulu, heading one two zero since, three thousand five hundred. Request position assistance.” A confirmed fix is more useful than a guessed lake name."],
  "mn1-32": ["On a VFR flight ATC offers a heading to help you find your position. It would take you into cloud. What does “comply” mean here?","Stay in visual conditions and tell ATC you’re unable due to cloud. Ask for a different heading. A controller needs to know which options you can safely use.","PHAK 16 · AIM 4-4-7 · §91.155"],
  "mn1-33": ["The radio is busy and you’re drifting into a steeper bank as you hunt for a frequency. What deserves your attention first, and why?","Aviate first. Restore a safe attitude and flight path. Then check where the airplane is going before returning to the radio. An exact frequency won’t help you control the bank."],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["mn1/reg","mnemo","ATOMATOFLAMES",["mn1-01"],{"focus":"atomato","sets":["atomato"],"letter":"m1"}],
  ["mn1/reg","mnemo","ATOMATOFLAMES",["mn1-02"],{"focus":"atomato","sets":["atomato"],"letter":"e"}],
  ["mn1/reg","mnemo","ATOMATOFLAMES",["mn1-03"],{"focus":"atomato","sets":["atomato"],"letter":"l"}],
  ["mn1/reg","mnemo","FLAPS",["mn1-04"],{"focus":"flaps","sets":["flaps"],"letter":"s"}],
  ["mn1/reg","mnemo","AV1ATE",["mn1-05"],{"focus":"av1ate","sets":["av1ate"],"letter":"1"}],
  ["mn1/reg","mnemo","ARROW",["mn1-06"],{"focus":"arrow","sets":["arrow"],"letter":"r"}],
  ["mn1/adm","mnemo","IMSAFE",["mn1-07"],{"focus":"imsafe","sets":["imsafe"],"letter":"e"}],
  ["mn1/adm","mnemo","ABCDE",["mn1-08"],{"focus":"abcde","sets":["abcde"],"letter":"a"}],
  ["mn1/adm","mnemo","CARE",["mn1-09"],{"focus":"care","sets":["care"],"letter":"r"}],
  ["mn1/adm","mnemo","Five attitudes",["mn1-10"],{"focus":"attitudes","sets":["attitudes"],"letter":"r"}],
  ["mn1/reg","mnemo","ATOMATOFLAMES",["mn1-11"],{"focus":"atomato","sets":["atomato"],"letter":"t"}],
  ["mn1/reg","mnemo","ATOMATOFLAMES",["mn1-12"],{"focus":"atomato","sets":["atomato"],"letter":"o"}],
  ["mn1/reg","mnemo","ATOMATOFLAMES",["mn1-13"],{"focus":"atomato","sets":["atomato"],"letter":"a3"}],
  ["mn1/reg","mnemo","FLAPS",["mn1-14"],{"focus":"flaps","sets":["flaps"],"letter":"l"}],
  ["mn1/reg","mnemo","FLAPS",["mn1-15"],{"focus":"flaps","sets":["flaps"],"letter":"f"}],
  ["mn1/reg","mnemo","AV1ATE",["mn1-16"],{"focus":"av1ate","sets":["av1ate"]}],
  ["mn1/reg","mnemo","AV1ATE",["mn1-17"],{"focus":"av1ate","sets":["av1ate"],"letter":"t"}],
  ["mn1/adm","mnemo","PAVE",["mn1-18"],{"focus":"pave","sets":["pave"]}],
  ["mn1/adm","mnemo","TEAM",["mn1-19"],{"focus":"team","sets":["team"]}],
  ["mn1/adm","mnemo","DECIDE",["mn1-20"],{"focus":"decide","sets":["decide"],"letter":"e"}],
  ["mn1/adm","mnemo","ABCDE",["mn1-21"],{"focus":"abcde","sets":["abcde"],"letter":"b"}],
  ["mn1/reg","mnemo","NWKRAFT",["mn1-22"],{"focus":"nwkraft","sets":["nwkraft"],"letter":"n"}],
  ["mn1/reg","mnemo","NWKRAFT",["mn1-23"],{"focus":"nwkraft","sets":["nwkraft"]}],
  ["mn1/reg","mnemo","Pilot documents",["mn1-24"],{"focus":"pilotdocs","sets":["pilotdocs"],"letter":"2"}],
  ["mn1/chk","mnemo","CIGARS",["mn1-25"],{"focus":"cigars","sets":["cigars"],"letter":"s"}],
  ["mn1/chk","mnemo","GUMPS",["mn1-26"],{"focus":"gumps","sets":["gumps"],"letter":"u"}],
  ["mn1/chk","mnemo","Lights, camera, action",["mn1-27"],{"focus":"lca","sets":["lca"],"letter":"c"}],
  ["mn1/chk","mnemo","GUMPS",["mn1-28"],{"focus":"gumps","sets":["gumps"]}],
  ["mn1/nav","mnemo","TVMDC",["mn1-29"],{"focus":"tvmdc","sets":["tvmdc"],"letter":"v"}],
  ["mn1/nav","mnemo","TVMDC",["mn1-30"],{"focus":"tvmdc","sets":["tvmdc"],"letter":"d"}],
  ["mn1/nav","mnemo","The five Cs",["mn1-31"],{"focus":"fivec","sets":["fivec"],"letter":"c3"}],
  ["mn1/nav","mnemo","The five Cs",["mn1-32"],{"focus":"fivec","sets":["fivec"],"letter":"c4"}],
  ["mn1/adm","mnemo","Aviate, navigate, communicate",["mn1-33"],{"focus":"anc","sets":["anc"],"letter":"a"}],
];

applyPractice({ comparisons, entries, situations }, rev);
