import rev from "../lessons/rev/wx2.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "wx2-01": ["You need to track due north in an 8 kt direct crosswind from the west. At 80 kt true airspeed, about how many degrees east or west of north will offset the drift?","6° west of north",null,"The wind pushes east. Point west of north to cancel it. For a small correction, 60 × crosswind ÷ true airspeed gives about 6°. Check the actual track and adjust.","PHAK 16"],
  "wx2-05": ["You’re crabbed left on final. You switch to the wing-low method and the nose is aligned, but you’re drifting right. What adjustment checks the drift?","Increase left bank while keeping the nose aligned","Increase right rudder while keeping the wings level","Bank into the wind to stop drift and use rudder to hold runway alignment. If you run out of control authority or can’t stabilize the approach, go around.","AFH 9"],
  "wx2-09": ["At a steady airspeed in a turn around a point you use the same steep bank on the upwind side as you did downwind. What happens to your ground track as you slow over the ground?","It tightens toward the point","It widens away from the point","You cover less ground each second as you lose the tailwind. Ease the bank as groundspeed falls to hold the planned radius. Keep checking the distance and the wind correction.","AFH 7"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {
  "wx2-01": [{"label":"Correction (°)","value":6,"decimal":true,"tolerance":0.5},{"label":"Direction","value":"West","options":["West","East"],"error":"Choose West or East."}],
};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "wx2-01": ["A pilot follows an eastbound highway with the nose pointed slightly north of east. How should the heading change if the north wind strengthens at constant airspeed?","Crab farther left, toward the north. More of the airplane’s motion through the air must offset the stronger southward drift. Check that the track still follows the highway."],
  "wx2-05": ["A trainer tracks final wings level with its nose left of the runway heading. Which way would it drift if the pilot straightened the nose alone?","It would drift right. The left crab gives the airplane enough motion to the left through the air to cancel the wind pushing it right."],
  "wx2-06": ["A student in a light trainer keeps removing the crab too late. Which crosswind technique lets the student check alignment well before touchdown?","Use the wing-low sideslip where the airplane’s guidance permits it. The pilot can check drift with bank and align the nose with rudder before the roundout, reducing the need for last-second timing."],
  "wx2-07": ["On a northbound final with wind from the east, how would a trainer’s pilot use a wing-low sideslip to keep straight over the centerline?","Lower the right wing enough to stop the push toward the west. Left rudder counters the tendency to turn right and keeps the nose pointed north."],
  "wx2-08": ["In a steady left crosswind, the upwind wing starts rising as the trainer slows on rollout. How should the aileron correction change?","Increase aileron input into the wind as needed. Less air flows over the ailerons as the trainer slows, so holding the same input gives less protection against the left wing lifting."],
  "wx2-09": ["A trainer flies a rectangle at 90 kt true airspeed in a 15 kt west wind. Where should the bank be greatest for equal-radius corners?","Near an eastbound track, where the tailwind brings groundspeed to 105 kt. Covering more of the arc each second requires a faster change in direction and more bank."],
  "wx2-10": ["You flew an eastbound base leg in calm air. Next time a wind from the west gives you a tailwind on base. At the same airspeed and bank, when should you start the turn to final?","Start the turn sooner. The west wind pushes you east toward the extended centerline and keeps carrying you that way during the turn. The old turn point risks an overshoot."],
  "wx2-11": ["On an eastbound downwind leg, a south wind is narrowing the gap to the runway on your left. Which way should the nose point to keep your spacing?","A little right of east, away from the runway. The wind pushes you north, so the heading needs a southward component to keep your track parallel."],
  "wx2-15": ["A runway camera shows a trainer’s nose pointing straight down the runway while the airplane slides left in the flare. What could damage the gear?","The wheels could hit while moving sideways. Rudder has aligned the nose, but the pilot still needs enough bank into the wind to stop drift. Go around if both can’t be maintained."],
  "wx2-16": ["A video of a steady wing-low crosswind landing shows the right main touching first. Which side was upwind, and how can you tell?","The right side was upwind. The pilot lowered that wing to stop drift, bringing the right main closer to the pavement than the left."],
  "wx2-17": ["In a right crosswind, stopping drift swings the nose right even with full left rudder. Would leveling the wings solve the landing problem?","Leveling the wings would let the airplane drift left again. With too little rudder to hold alignment and stop drift together, go around and seek a more favorable runway."],
  "wx2-18": ["At constant airspeed a practice turn carries you from northbound to westbound into a west wind. How should bank change to hold the same ground radius?","Gradually shallow the bank toward westbound. Groundspeed reaches its minimum directly into the wind, so less turning force is needed to follow the same arc over the ground."],
  "wx2-19": ["A tailwind on base carries a trainer through final. What’s the danger of trying to salvage the approach with inside rudder, and what’s the safer move?","Excess inside rudder can cause a skid. A stall in that turn can lead to a spin close to the ground. Go around, watch for traffic and plan an earlier turn next time."],
  "wx2-20": ["A north wind requires a crab on a westbound downwind. What happens to that correction after turning onto a due south base leg?","The crab drops to zero. The wind now pushes straight along base, increasing groundspeed. Check the turn point for final because the centerline will come up faster."],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["wx2/wca","xwind","Holding an eastbound course",["wx2-01"],{"draft":{"state":{"course":90,"from":0,"kt":10,"tas":100}}}],
  ["wx2/wca","xwind","A 16 kt direct crosswind",["wx2-02"],{"draft":{"state":{"from":90,"kt":16,"tas":120}}}],
  ["wx2/wca","xwind","Airspeed and wind correction",["wx2-03"],{"draft":{"state":{"from":90,"kt":20,"tas":120,"view":"vectors"}}}],
  ["wx2/wca","xwind","Groundspeed in a direct headwind",["wx2-04"],{"draft":{"state":{"from":0,"kt":15,"tas":105,"view":"vectors"}}}],
  ["wx2/crab","slip","Tracking final in a left crab",["wx2-05"],{"draft":{"slip":{"mode":"crab","kt":-9}}}],
  ["wx2/crab","slip","Alignment before the roundout",["wx2-06"],{"draft":{"slip":{"mode":"side","kt":-8}}}],
  ["wx2/crab","slip","A right crosswind on final",["wx2-07"],{"draft":{"slip":{"mode":"side","kt":8}}}],
  ["wx2/pat","groundref","Turning off the fastest leg",["wx2-09"],{"draft":{"track":{"mode":"rect","from":270,"kt":15,"u":0.203,"fly":false}}}],
  ["wx2/pat","final-turn","A west wind on base",["wx2-10"],{"initial":{"wind":15,"shift":0}}],
  ["wx2/pat","groundref","Wind pushing toward the field",["wx2-11"],{"draft":{"track":{"mode":"rect","from":180,"kt":15,"u":0.097,"fly":false}}}],
  ["wx2/wca","xwind","Groundspeed in a direct tailwind",["wx2-12"],{"draft":{"state":{"from":180,"kt":15,"tas":90,"view":"vectors"}}}],
  ["wx2/wca","xwind","A 20 kt direct crosswind",["wx2-13"],{"draft":{"state":{"from":90,"kt":20,"tas":100}}}],
  ["gl14/wind","windtri","Wind correction on a northbound course",["wx2-14"],{"initial":{"from":330,"speed":35,"course":0,"tas":125}}],
  ["wx2/crab","slip","Hold the line with the nose aligned",["wx2-15"],{"draft":{"slip":{"mode":"side","kt":9}}}],
  ["wx2/crab","slip","Which main wheel is lower?",["wx2-16"],{"draft":{"slip":{"mode":"side","kt":10}}}],
  ["wx2/crab","slip","Two jobs in a sideslip",["wx2-17"],{"draft":{"slip":{"mode":"side","kt":12}}}],
  ["wx2/pat","groundref","Turning into a headwind",["wx2-18"],{"draft":{"track":{"mode":"rect","from":270,"kt":15,"u":0.387,"fly":false}}}],
  ["wx2/pat","final-turn","Past the extended centerline",["wx2-19"],{"initial":{"wind":15,"shift":120}}],
  ["wx2/pat","groundref","From crosswind to tailwind",["wx2-20"],{"draft":{"track":{"mode":"rect","from":0,"kt":15,"u":0.597,"fly":false}}}],
];

applyPractice({ comparisons, entries, situations }, rev);
