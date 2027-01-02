import rev from "../lessons/rev/fl11.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "fl11-01": ["You’ve set the planned descent attitude and power. Two seconds later a conventional VSI still shows nearly zero. What would you do next?","Cross-check altitude and airspeed as the VSI settles","Lower the nose again to get the planned VSI reading","A conventional VSI takes several seconds to settle. Check the result of the first pitch and power change before chasing a lagging indication.","IFH 5, 6, 7"],
  "fl11-02": ["Your eyes keep moving between the attitude indicator, airspeed and altimeter. You leave the heading indicator out and miss a 20° drift. What was the scan error?","Omission","Fixation","Attention kept moving. The missing heading check let the turn escape notice. Return to a reliable attitude reference between checks.","IFH 6"],
  "fl11-04": ["On the private pilot instrument task for turns to headings, the rollout tolerance is ±10°. You’re assigned 270°. Which rollout meets the heading standard?","278°","285°","For a turn to an assigned heading, use ±10°. A rollout at 278° misses by 8°, while 285° misses by 15°. The ±20° straight-and-level tolerance belongs to a different task.","ACS PA.VIII.D.S1"],
  "fl11-08": ["In cloud, you’ve contacted ATC and are considering a shallow 180° right turn. Even in still air, where would you finish relative to the track you came in on?","On a parallel track to the right of the original one","Back over the original track in the opposite direction","Picture half a circle. Its diameter is the sideways distance you need, and a shallow bank makes it wider at a given speed. Keep control and coordinate a safe way out with ATC, allowing for terrain and wind.","AFH 18 · AIM 6-2"],
  "fl11-06": ["The main attitude display suddenly shows a steep nose-up pitch. An independent standby indicator remains level. Airspeed, altitude and vertical speed stay steady. Which fault is more likely?","An error in the main attitude indication","An error in the standby attitude indication","A sustained steep pitch change should show up in performance. Cross-check the independent references, maintain control and follow the failure procedure. A sudden push based on a single bad reading can create a real upset.","IFH 7 · ACS PA.VIII.E"],
  "fl11-07": ["As you roll level during a nose-low recovery, the nose is still below the horizon. Airspeed is rising and altitude is falling. What remains to be done?","Ease the nose up while checking speed and load","Hold the present pitch until airspeed stabilizes","Level wings stop the turn. They can still leave you descending and accelerating. Recover pitch smoothly in accordance with the airplane’s procedure and check the altitude and airspeed trends.","AFH 5 · IFH 7 · ACS PA.VIII.E"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "fl11-01": ["A trainer with a fixed-pitch propeller is leveling off after a climb. In the control and performance method, which instruments show the settings and which confirm the result?","Read pitch and bank on the attitude indicator and power on the tachometer. Trim off steady pressure, then check that the altimeter holds steady and airspeed settles at the target."],
  "fl11-02": ["After a power change, a student watches the airspeed needle settle before looking anywhere else. What scan error could hide a developing turn?","That long look is fixation. Heading or altitude can change while airspeed settles. Return promptly to a reliable attitude indicator and continue checking the other instruments as the airplane responds."],
  "fl11-03": ["During a level-off, a student’s eyes jump straight from airspeed to altitude. In a radial scan, what look belongs between those checks?","Return to the reliable attitude indicator. It shows pitch and bank together, so you can catch a change as you check whether the airplane is leveling off at the right speed."],
  "fl11-04": ["Your straight-and-level instrument targets are 5,500 ft, 355° and 95 kt. Private pilot tolerances are ±200 ft, ±20° and ±10 kt. At 5,320 ft, 010° and 107 kt, which reading exceeds tolerance?","Only airspeed. It’s 12 knots high against a 10-knot tolerance. Altitude is 180 ft low, within 200 ft. Across north, the heading error is just 15°, within 20°."],
  "fl11-06": ["In a nose-high instrument upset, a pilot adds power but the airplane keeps climbing and slowing. What’s missing from the recovery?","Lower the nose promptly to prevent a stall and correct bank with coordinated controls. These actions can accompany the power increase. Check that airspeed recovers and altitude stabilizes."],
  "fl11-07": ["A simulator freezes as a pilot pulls hard in a fast spiral dive. What will happen to the turn, and how should recovery begin?","The pull can tighten the turn and overload the airplane because much of the lift acts sideways. Reduce power, ease the load, roll level with coordinated controls and then raise the nose smoothly."],
  "fl11-08": ["In cloud, a VFR pilot with little instrument experience keeps overbanking during a turn toward clear air. With ATC help and a safe route, how could the pilot simplify it?","Use the shallowest practical bank, at most 10°. Leveling the wings between smaller heading changes can interrupt the tendency to overbank. Keep flying by instruments and coordinate with ATC."],
  "fl11-09": ["A pilot budgets 30 seconds for a 90° turn at 100 kt true airspeed. At 10° bank and about 1.9° per second, how much extra time is needed?","About 17 seconds. The budget assumes standard rate, 3° per second. At this shallower bank, dividing 90° by 1.9° per second gives about 47 seconds, excluding roll-in and rollout.","PHAK 5 · IFH 4, 7 · AFH 18"],
  "fl11t-01": ["A pilot cycles through attitude, heading and airspeed while trying to hold altitude. Which scan error could let a slow climb slip by?","That’s omission. The scan keeps moving but skips the altitude check. Include the altimeter and vertical speed indicator between looks at attitude. A steady heading can hide a climb."],
  "fl11t-02": ["Two trainers begin rolling level at 082° in identical coordinated right turns toward 090°. If one rolls at half the other’s rate, which turns farther?","The trainer rolling out more slowly stays banked longer. Its heading keeps changing as the bank decreases, so it needs more lead to finish on 090°."],
  "fl11t-03": ["A student holds a 700 ft/min climb as speed settles at a safe 80 knots. With climb power set and 85 knots assigned, what should change?","Lower pitch slightly to regain 85 knots. With climb power established, pitch controls airspeed in this exercise. Cross-check the climb, heading and airspeed, then trim when stable."],
  "fl11t-04": ["The main display shows wings level while an independent standby indicator shows right bank. If heading increases steadily and the turn coordinator shows a right turn, which reading is suspect?","Suspect the main attitude display. The standby indicator, changing heading and turn coordinator all support a real right turn. Maintain control using reliable references and follow the airplane’s failure procedure."],
  "fl11t-05": ["A student ends a simulated dive recovery the instant the turn coordinator shows no turn. What evidence would convince you the airplane has returned to straight-and-level flight?","Look for stable altitude, airspeed and heading with the expected level-flight attitude. The turn coordinator can show no turn during a dive, and a conventional vertical speed indicator can lag.","IFH 7 · AFH 5 · PHAK 8"],
  "fl11t-06": ["An eastbound trainer has 1 NM of clear space to the south. In calm air, would a right half-circle of radius 0.6 NM fit?","The turn reaches 1.2 NM south, 0.2 NM beyond the boundary. The center is one radius away and the far edge is another radius beyond it. Allow extra room for real turns."],
  "fl11t-07": ["At 6,500 ft a pilot without an instrument rating loses the horizon in cloud. Once stabilized on instruments, what should replace “Center, Skyhawk 123AB, request vectors”?","“Mayday, Mayday, Mayday, Center, Skyhawk One Two Three Alpha Bravo, in cloud, no instrument rating, six thousand five hundred, need help reaching visual conditions.” Add position if known. A routine request hides the emergency.","AFH 18 · AIM 6-2-1 · AIM 6-3-1 · AIM 6-3-2"],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["fl11/cp","instpanel","Control and performance instruments",["fl11-01"]],
  ["fl11/cp","instpanel","An altitude and heading cross-check",["fl11-02"],{"initial":{"maneuver":"Drift"}}],
  ["fl11/cp","instpanel","A radial scan in a climb",["fl11-03"],{"draft":{"phase":1}}],
  ["gl13/turn","turncoord","Turn coordinator and the ball",["fl11-05"]],
  ["fl11/ua","attind","Unusual attitude recovery",["fl11-06"]],
  ["fl11/ua","attind","Airspeed building in a turn",["fl11-07"],{"initial":{"panel":2}}],
  ["fl11/t180","turn180","Bank angle and time in a turn",["fl11-08"],{"draft":{"bank":5}}],
  ["fl11/t180","turn180","Timing a 90° turn",["fl11-09"],{"draft":{"wind":0}}],
  ["fl11/cp","instpanel","Airspeed during a climb",["fl11t-01"],{"draft":{"phase":1}}],
  ["fl11/man","rollout","Rolling out on a heading",["fl11t-02"]],
  ["fl11/ua","attind","A bank indication with steady heading",["fl11t-04"],{"initial":{"panel":1}}],
  ["fl11/t180","turn180","A 180° turn in calm air",["fl11t-06"],{"draft":{"degrees":180,"wind":0}}],
];

applyPractice({ comparisons, entries, situations }, rev);
