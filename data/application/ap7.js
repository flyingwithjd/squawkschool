import rev from "../lessons/rev/ap7.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "ap7-04": ["Two nearby airports share a CTAF. A pilot calls “left base Two Seven” without naming an airport, and you’re also on base for 27. Which response best helps resolve the conflict?","Report your airport, position and intentions and ask which field they’re at","Report your aircraft type and ask for their callsign and pattern altitude","Keep scanning and maintain separation. The same runway number can put two pilots at different fields. Use the airport name at both ends of your own call and clarify the other pilot’s position.","AIM 4-1-9"],
  "ap7-11": ["At a nontowered airport Runways 09 and 27 are both suitable. Wind is from 070° magnetic. With no traffic or local preference, which runway gives you a headwind?","Runway 09","Runway 27","Face about 090°. A wind from 070° meets the nose from slightly left. Face the opposite direction and the same wind is mostly a tailwind.","AC 90-66C 11.5"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "ap7-01": ["A chart shows a circled C beside the tower frequency 118.6 and lists UNICOM on 122.95. With the tower closed, where would you listen for traffic?","Use 118.6 MHz. The circled C identifies the common traffic advisory frequency. A tower frequency can serve that purpose after hours even when UNICOM has a separate channel.","AIM 4-1-9 · Chart Guide"],
  "ap7-02": ["Two nearby strips with no tower, FSS or UNICOM show identical traffic frequencies. Which frequency would make sense for both?","Both may use MULTICOM 122.9 MHz for self-announcing. Verify each published CTAF and listen for the airport name so you can tell the two traffic patterns apart."],
  "ap7-03": ["You’re 16 miles from a nontowered airport, closing at two miles a minute. About how soon should you expect to make your first routine inbound report?","In about three minutes. That covers the six miles to the usual ten-mile reporting point. Monitor CTAF by then so you can start locating traffic before joining the pattern."],
  "ap7-04": ["On a CTAF shared by Pine and Mason, static clips the start of one taxi call and the end of another. How could both still identify the airport?","Say the published airport name at both ends of each transmission. A pilot who hears either end can place the taxiing airplane at the right field."],
  "ap7-05": ["Skyhawk 46T is turning final for a full stop on Runway 16 at Cedar. How would you alert traffic without asking everyone nearby to check in?","“Cedar traffic, Skyhawk Four Six Tango, final Runway One Six, full stop, Cedar.” Pilots can picture your path. Asking for replies could still miss someone flying without a radio."],
  "ap7-06": ["UNICOM recommends Runway 22, but you spot an airplane on short final for Runway 4. How should you use the recommendation?","Stay clear of the arrival and reassess the wind and traffic. UNICOM offers information. It can’t clear you to land or guarantee that other pilots are using the suggested runway."],
  "ap7-07": ["Runway 9 has left traffic at 2,300 ft MSL. Arriving from the north at this nontowered field, where and how would you normally join?","Join westbound downwind north of the runway, level at 2,300 ft MSL. Approach downwind at 45° opposite midfield so you have time to look along the leg before merging.","AC 90-66C 11.3 · AFH 8"],
  "ap7-09": ["You’re past the runway end but 200 ft below pattern altitude at a nontowered field with right traffic. When and which way could you make a 45° exit?","Keep climbing straight ahead to pattern altitude. Then check for inbound traffic before turning 45° right. The earlier crosswind turn applies to airplanes staying in the pattern.","AC 90-66C 11.7, 11.8"],
  "ap7-10": ["On base at a nontowered field, you’re lower than a pilot who called a straight-in. May you use that height difference to turn just ahead of them?","You should give way to the airplane on final. The straight-in call earns no special priority, but being lower never entitles you to cut in front of landing traffic."],
  "ap7-11": ["At a nontowered field the windsock’s narrow end points east. With no traffic or local preference and both ends of Runway 9/27 suitable, which would you favor?","Favor Runway 27. The narrow end blows downwind, so the air is coming from the west. Landing west puts the wind on your nose.","AC 90-66C 11.5 · AIM 4-3-4"],
  "ap7-13": ["A NOTAM confirms the tower is closed all morning and there’s no FSS. Before taxiing at sunrise, who should hear your plans and on what frequency?","Address nearby pilots on the published CTAF. With the tower closed, your self-announcement tells traffic where you’re starting and which runway you plan to use. Check the route for conflicts."],
  "ap7-14": ["While checking the windsock from above the pattern, you lose sight of a trainer on downwind beneath your wing. How would you plan the descent?","Stay above the pattern until well clear. Locate the traffic and descend outside the flow before coming back level at pattern altitude. An airplane hidden below could be directly in your descent path."],
  "ap7-15": ["Two suitable runways point 360° and 060° magnetic. With wind from 350° magnetic, which gets more headwind and how far off each runway is the wind?","Favor Runway 36. From 350° to 360° is just 10°, so nearly all the wind acts as a headwind. Count across north to 060° and the angle opens to 70°.","AC 90-66C 11.5 · AIM 4-3-3, 4-3-6"],
  "ap7-16": ["A student sketches a crossing 500 ft above the pattern followed by an immediate turn onto downwind. How would you fix the high entry?","Extend the crossing well beyond the pattern, scan, descend clear of traffic and return level on the 45°. Turning directly onto downwind belongs to the alternate crossing at pattern altitude."],
  "ap7-17": ["You’re lined up and waiting on Runway 14 when the crossing traffic Tower mentioned clears. What has to happen before you start rolling?","Wait for an explicit takeoff clearance for your airplane and runway, then check that it’s safe. Seeing the traffic clear doesn’t change the instruction to wait."],
  "ap7-18": ["Ground assigned Skyhawk 462MT Runway 22 via Delta, hold short of Runway 14. How would you correct the readback “Runway Two Two via Delta, Skyhawk 426MT”?","“Runway Two Two via Delta, hold short of Runway One Four, Skyhawk Four Six Two Mike Tango.” Restore the hold instruction and put the digits back in order so Ground knows who answered."],
  "ap7-19": ["After Tower clears you to land in good visibility, you spot a trainer entering your runway while you’re on short final. What takes priority?","Avoid the trainer. Go around if safe, keep clear of its flight path and alert Tower as soon as you can. The landing clearance still leaves you responsible for seeing and avoiding traffic.","14 CFR 91.113(b) · AFH 8"],
  "ap7-20": ["Your notes list Ground, Tower and UNICOM. If you’ll depart before the tower opens, what settles which frequency to use for traffic?","Check the current Chart Supplement for tower hours and the designated CTAF, then check NOTAMs for changes. A tower frequency often doubles as the CTAF after hours.","AIM 4-1-9, 5-1-1"],
  "ap7t-01": ["The crosswind exceeds your limit on the runway in use at a nontowered field. What needs checking if your alternate runway’s final crosses the departure path?","Make sure you can stay clear of departures and go-arounds on the first runway. Coordinate with other pilots. If the paths could conflict, wait clear or divert."],
  "ap7t-02": ["Just after announcing a 45° entry at a nontowered field, you see the gap between two trainers on downwind closing fast. What would you change?","Stay outside the flow, update your intentions and rejoin when there’s room. The call helps the trainers find you. It doesn’t oblige either pilot to make space."],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["gl14/charts","sectional","Find the CTAF beside the tower frequency",["ap7-01"],{"draft":{"key":"twr"}}],
  ["rc1/call","radio","Ten miles out",["ap7-03"],{"draft":{"leg":"in"}}],
  ["rc1/call","radio","Listen for the airport name twice",["ap7-04"],{"draft":{"leg":"dep"}}],
  ["rc1/call","radio","Make a final approach call",["ap7-05"],{"draft":{"leg":"fin","tail":"N46T"}}],
  ["ap7/entry","pattern","45° entry",["ap7-07"],{"initial":{"mode":"e45"}}],
  ["ap7/entry","pattern","Departure with right traffic",["ap7-09"],{"initial":{"mode":"out"},"right":true}],
  ["ap7/entry","pattern","Straight-in and pattern traffic",["ap7-10"],{"initial":{"mode":"si"}}],
  ["ap7/rwy","segcircle","Read the windsock",["ap7-11"],{"wind":270}],
  ["ap7/twr","worked","Tower closed",["ap7-13"],{"initial":1}],
  ["ap7/entry","pattern","Descend clear of downwind",["ap7-14"],{"initial":{"mode":"high"}}],
  ["wx1/comp","xwind","Compare Runways 36 and 6",["ap7-15"],{"draft":{"state":{"course":360,"from":350,"kt":12}}}],
  ["ap7/entry","pattern","Overfly and return on the 45°",["ap7-16"],{"initial":{"mode":"high"}}],
  ["ap7/twr","readback","Line up and wait",["ap7-17"],{"draft":{"clearance":{"index":3}}}],
  ["ap7/twr","readback","Read back the hold short instruction",["ap7-18"],{"draft":{"clearance":{"index":0}}}],
  ["gl10/classes","tower-final","Cleared to land",["ap7-19"],{"initial":1}],
  ["gl14/charts","sectional","A part-time tower",["ap7-20"],{"draft":{"key":"twr"}}],
];

applyPractice({ comparisons, entries, situations }, rev);
