import rev from "../lessons/rev/fl4.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "fl4-13": ["You passed the stability check on speed and on path. Now a truck has stopped in your touchdown zone. What should you do?","Start a go-around and advise the tower if in contact","Continue to short final while checking whether it moves","A planned check is useful for judging stability. A conflict can end the approach at any height.","AFH 9"],
  "fl4-12": ["You’ve added power but the stall warning sounds as the nose rises. What comes first?","Reduce the angle of attack","Increase pitch to stop the sink","Power can cause a sharp pitch-up with approach trim. Protect control and airspeed before trying to climb away.","AFH 5, 9"],
  "fl4-09": ["You’re climbing on a go-around. An airplane lifting off farther down the runway disappears under your nose. What would help you judge the conflict?","Offset as needed to keep the traffic in view and stay clear","Hold the centerline and use climb rate to judge separation","The nose can hide traffic still ahead. Your own climb rate doesn’t tell you the other airplane’s path. Keep clear, look for other traffic before maneuvering and coordinate with the tower as applicable.","ACS PA.IV.N · AFH 9"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "fl4-01": ["Tower calls for a go-around and a student reaches for the flap switch first. How would you reorder the work?","Apply takeoff power promptly and smoothly, managing pitch and direction as power comes in. Then change configuration per the handbook. Raising flaps first could cost lift while you’re still descending."],
  "fl4-02": ["A pilot expects excess speed to bleed off before touchdown and considers going around a personal failure. What could help before the next approach?","Brief specific go-around criteria and act on them. Landing expectancy makes the pilot discount the extra speed. Pride makes a routine go-around feel like a poor performance."],
  "fl4-03": ["A student plans the usual visual stabilization check at 5,200 ft MSL for a field at 4,850 ft MSL. How would you check that plan?","Add 500 ft to field elevation for 5,350 ft MSL. At 5,200 ft you’d already be 150 ft below that. Go around sooner if a safe landing is doubtful."],
  "fl4-04": ["In a 172 trimmed for landing, a pilot uses forward pressure and right rudder while adding go-around power. What is each input doing?","Forward pressure checks the pitch-up that can come with approach trim and added power. Right rudder counters left yaw as spiraling propeller wash pushes the tail right."],
  "fl4-05": ["A pilot raises all the landing flaps at once on a low go-around. Why might the trainer settle even though drag decreases?","Lift can drop before the airplane gains speed. Retracting flaps in the stages specified for the airplane gives it time to accelerate as drag decreases."],
  "fl4-06": ["A Nav III 172S student has written 65 KIAS beside 20° flaps on a go-around study card. How would you correct the card?","Pair 20° with 60 KIAS for the initial climb at full power. The 65 KIAS check comes later, before raising the last 10° once clear of obstacles at a safe altitude."],
  "fl4-07": ["A Nav III 172S pilot briefs going straight from full flaps to 10° on a go-around with obstacles ahead. How should the sequence change?","Apply full power, then immediately select 20° to cut drag. Climb at 60 KIAS. Use 10° at safe airspeed until clear of obstacles, then wait for a safe altitude and 65 KIAS before flaps up.","172SIMAUS-03 §4 · AFH 9"],
  "fl4-08": ["On a go-around, what happens to the power needed for the same airspeed and lift as the wing climbs from near the pavement to a wingspan up?","Ground effect reduces downwash and induced drag close to the pavement. A wingspan up, much of that benefit is gone. More power goes into overcoming drag, leaving less for climb."],
  "fl4-09": ["A departing airplane turns toward your go-around path over an intersecting runway. How would you keep clear?","Keep the airplane in sight and offset as needed to avoid crossing its path. Check for obstacles and other traffic before maneuvering. Report the conflict promptly if in contact with the tower."],
  "fl4-10": ["After the go-around checklist, a student holds 70 kt for a VY of 76 kt. Is that within the private pilot test tolerance of +10/−5 kt?","That’s 1 kt below the lower limit. Subtract 5 kt and add 10 kt to get 71–86 kt. Aim for 76 kt until reaching a safe maneuvering altitude."],
  "fl4-11": ["On short final the runway marking reads 27L, but the tower cleared you to land on 27R. What comes first?","Go around immediately and advise the tower as soon as able. You’re lined up with the wrong runway. Keep clear of other traffic while sorting out the approach."],
  "fl4-12": ["On a go-around the nose reaches the usual climb attitude, yet the airplane is still sinking and slowing. Why might less pitch help?","While the flight path still slopes down, the wing’s angle of attack can be high. Lowering the nose as needed can protect airspeed and prevent a stall as power takes effect.","AFH 5, 9"],
  "fl4m-01": ["On short final you see two deer step onto the runway, but only one leaves the pavement. What now?","Start a go-around immediately. The second deer may still be in your path and the first could turn back. Report the hazard as workload permits."],
  "fl4-13": ["A piston trainer drifts too far off centerline for a normal correction at 220 ft AGL on final. With airspeed on target, what should happen next?","Go around immediately. Airspeed is only one part of stability. Losing alignment this badly below 300 ft AGL leaves too little room for a safe correction."],
  "fl4-14": ["A pilot keeps expecting the wheels to settle any second while floating well past the planned touchdown area. What’s delaying the go-around?","Landing expectancy. The pilot assumes a good landing is still coming while the runway available for stopping shrinks. Go around as soon as a safe landing is in doubt."],
  "fl4-15": ["A Nav III 172S climbs at 60 KIAS with 20° flaps on a go-around. With trees ahead, which flap setting comes next and for how long?","Use 10° and maintain a safe airspeed until clear of the trees. Even if you reach 65 KIAS early, you still need obstacle clearance and a safe altitude before retracting the last 10°."],
  "fl4-16": ["A Nav III 172S is climbing at 67 KIAS on a go-around, clear of obstacles. What else matters before raising the last 10° of flap?","Check for a safe altitude. A positive climb tells you altitude is increasing, but you could still be low. The handbook requires both a safe altitude and 65 KIAS."],
  "fl4-17": ["A qualified pilot accepts a land and hold short clearance but can’t identify the intersection on final. Must the pilot wait for permission to go around?","Go around without waiting. The clearance allows a rejected landing. Keep clear of crossing traffic and vehicles, follow applicable go-around instructions and notify the controller promptly."],
  "fl4-18": ["On a go-around you’ve moved right of the runway to avoid traffic, but a wind from the right is closing the gap. What needs correcting?","Correct into the wind and watch the other airplane. Even with the nose parallel to the runway, the wind can carry you left across the ground and back toward traffic."],
  "fl4-19": ["Going around after a severe bounce, a student wants to pull harder to keep the mains off the pavement. What’s the safer response?","Continue the go-around, keeping straight and holding a safe climb attitude. The mains may touch again as the descent slows. Pulling hard at low speed risks a stall."],
  "fl4-20": ["On two landings in the same configuration, the trainer pitches up equally when the mains hit. Why might the faster touchdown produce a higher bounce?","As the mains hit, the tail can keep dropping, increasing the wing’s angle of attack. At the same angle of attack, higher airspeed gives the wing more lift."],
  "fl4-21": ["After a nosewheel strike, a student’s delayed pull arrives just as the nose rebounds upward. What could happen next?","The pull adds to the upward swing. Another late correction could drive the nosewheel down even harder. Go around immediately if the porpoising is severe or getting worse."],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["fl4/exec","leftturn","Pitch and yaw during a go-around",["fl4-04"],{"initial":{"mode":"trim"}}],
  ["gl2/secondary","controls","Retracting landing flaps in stages",["fl4-05"],{"initial":{"flap":30}}],
  ["gl3/ge","groundeffect","Climbing out of ground effect",["fl4-08"],{"initial":{"height":"one"}}],
  ["fl4/after","worked","Climb clear of traffic",["fl4-09"]],
  ["fl10/poweron","worked","Pitch and a sinking flight path",["fl4-12"],{"initial":1}],
  ["fl4/dec","worked","High and fast on final",["fl4-13"]],
  ["fl4/after","worked","A land and hold short clearance",["fl4-17"],{"initial":1}],
  ["fl4/dec","bounce","A second touch during a go-around",["fl4-19"],{"draft":{"t":64}}],
  ["fl4/dec","bounce","When the mains hit hard",["fl4-20"]],
  ["fl4/dec","bounce","After the nosewheel strikes",["fl4-21"],{"draft":{"mode":"nose","t":74}}],
];

applyPractice({ comparisons, entries, situations }, rev);
