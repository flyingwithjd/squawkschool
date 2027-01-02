import rev from "../lessons/rev/fl6.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "fl6-01": {
    "1,500 to 2,000 ft AGL": "You may recognize 1,500 ft AGL as the minimum height to finish a single-engine stall exercise. For ground reference work, choose an area where you can safely and legally enter at 600–1,000 ft AGL.",
    "1,500 to 2,000 ft MSL": "Over terrain at 1,500 ft MSL, even 2,000 ft MSL gives just 500 ft of height. Add the 600–1,000 ft entry band to the terrain elevation to plan your altitude.",
    "600 to 1,000 ft MSL": "Those numbers measure height above the local ground. Over a field at 800 ft MSL, entering 600–1,000 ft above it would put you at 1,400–1,800 ft MSL."
  },
  "fl6-02": {
    "With the lowest groundspeed, into the wind": "Heading into the wind, you cover less ground each second and need the least bank. Directly downwind you move fastest over the ground and need the most bank to keep the circle from widening.",
    "With the greatest crosswind, wind abeam": "Wind across your track calls for a crab to counter drift. The steepest bank comes directly downwind, where the same arc takes the least time to fly. If that bank would be excessive, exit and set up wider."
  },
  "fl6-03": {
    "Flying crosswind": "From a crosswind heading, watch how the ground slows beneath you as you turn upwind. Ease the bank as groundspeed falls. Both reach their minimum with the wind straight on the nose.",
    "Flying downwind": "Downwind you cover the most ground each second, so a shallow bank would let the circle widen. Save the shallowest bank for the slowest part of the circle, directly upwind."
  },
  "fl6-04": {
    "Crosswind through the center": "Flying through the center takes you right over the point. Join the edge of the circle heading downwind, with the point off your wing. That puts the fastest part of the turn first.",
    "Upwind at the planned radius": "An upwind entry starts with the lowest groundspeed. You could get halfway around before discovering the bank needed downwind is excessive. Enter downwind so you can judge that bank right away."
  },
  "fl6-05": {
    "Estimating altitude from the horizon": "The horizon helps you judge attitude. For spacing, check the gap to the runway at two points along downwind. If it’s closing, angle the nose a little farther into the wind.",
    "Pointing the nose parallel to the runway": "The airplane moves through air that’s drifting toward the runway. With the nose parallel, you drift with it. Point slightly away from the runway to make the track over the ground parallel."
  },
  "fl6-06": {
    "±50 ft and ±5 kt": "Both numbers cut the test tolerances in half. Aim to hold your chosen altitude and airspeed closely. The evaluator checks for deviations within 100 ft and 10 kt either way.",
    "±50 ft and ±10 kt": "The speed allowance is 10 kt each way. For altitude, picture a 900 ft target with 100 ft on either side, from 800 to 1,000 ft. Keep terrain and obstacle clearance in mind.",
    "±100 ft and ±5 kt": "The altitude figure fits. For a 90 kt target, the ACS airspeed check extends from 80 to 100 kt. Keep aiming for 90 as you vary bank around the point."
  },
  "fl6-07": {
    "Choosing a more prominent ground reference": "The steady radius shows you could already judge your distance from the barn. Use brief looks at it between traffic scans and instrument checks so you catch a descent early.",
    "Choosing a larger radius on the downwind side": "Widening only the downwind side would spoil a circle you already held. The 150 ft loss and the unseen airplane call for more frequent altitude checks and a better lookout.",
    "Judging the initial bank angle from the horizon": "A good roll-in sets up the first part of the circle. The rest still takes a moving scan. Check attitude, traffic and altitude between glances at the barn."
  },
  "fl6-09": {
    "The speed for best glide distance": "Best glide gives the most miles per foot of height. For the most minutes, look for the fewest feet lost per minute. That’s minimum sink. After a power loss, fly the airplane’s prescribed glide speed.",
    "The speed for best rate of climb": "Best rate of climb depends on engine power. With the engine off, each minute costs altitude. Minimum sink loses the fewest feet each minute. Use the published emergency procedure in an actual engine failure."
  },
  "fl6-10": {
    "Extends the glide": "A tailwind carries you farther. A headwind reduces groundspeed, so you cover fewer miles in the same minutes of descent. Recheck your landing site early and leave room for the approach.",
    "Leaves distance unchanged": "You keep the same glide through the air. Over the ground, a steady 12 kt headwind costs you 1 NM in five minutes. A field you could reach in still air can slip out of range."
  },
  "fl6-11": {
    "At the higher weight it flies farther because it has more momentum": "Extra weight calls for more lift and a higher best glide speed. The best lift-to-drag ratio stays about the same. In still air the heavier airplane follows much the same slope and gets there sooner.",
    "At the lower weight it travels the same distance in less time": "The lighter airplane needs less speed for its best glide angle. Both follow roughly the same path through still air, so the lighter one takes longer. The heavier one descends faster.",
    "The best glide speed stays fixed and the angle changes markedly": "The airplane needs more speed to support the extra weight at the angle of attack for best glide. At the right speed for each weight, both glides cover about the same distance in still air."
  },
  "fl6-12": {
    "Recommended best glide ±5 knots": "Holding within 5 kt would meet the speed requirement. The ACS allows 10 kt either side of the recommended best glide speed. Aim for that speed to preserve your range.",
    "Minimum sink speed +10/−0 knots": "Minimum sink buys time aloft. Reaching a field depends on distance, so the ACS uses recommended best glide and checks deviations in both directions, up to 10 kt each way.",
    "Minimum sink speed ±5 knots": "You could hold minimum sink very precisely and still give up distance in calm air. Fly the airplane’s recommended best glide speed. The test tolerance around that target is ±10 kt."
  },
  "fl6-13": {
    "At the field": "In calm air you’d just reach the field. Divide 3,000 by 600 for five minutes of glide. A 12 kt headwind costs 1 NM in that time. Choose a closer landing area with room to line up.",
    "1 NM beyond it": "Going 7 NM in five minutes would take a 12 kt tailwind. Subtract this headwind from 72 kt. At 60 kt you cover 1 NM each minute. The 3,000 ft lasts five minutes, leaving you 1 NM short."
  },
  "fl6-14": {
    "Crab toward the runway": "Pointing toward the runway adds to the drift that’s already closing the gap. Angle the nose slightly away, into the wind. Compare your spacing at two points along the runway.",
    "Keep the nose parallel to the runway": "A parallel heading would work in calm air. Here the wind moves you sideways throughout downwind. Crab away from the runway just enough to keep the distance from it steady."
  },
  "fl6m-01": {
    "Tracking one object continuously": "You can keep the barn in sight and miss an airplane crossing your path. Glance at the reference between traffic scans and checks of attitude, altitude and airspeed.",
    "Holding a constant heading into each turn": "Each turn changes how the wind acts on your track. You’re learning to judge drift while keeping the airplane under control and looking out for traffic."
  },
  "fl6-15": {
    "Use extra inside rudder to hold the point": "Extra inside rudder can skid the airplane near the ground. Leave the maneuver, clear the area again and start farther from the point. A wider circle takes less bank at the same groundspeed.",
    "Increase speed to shorten the ground radius": "Going faster at the same bank widens your path. Holding the original circle would take even more bank. Exit and plan a wider radius that keeps the downwind bank within 45°.",
    "Descend to keep the point in sight": "Descending changes the view and takes away recovery height. The turning force required at this groundspeed still depends on the radius. Exit, clear the area and set up for a larger circle."
  },
  "fl6-16": {
    "At 45° to the upwind leg": "The angle fits. Find the side you’ll fly with the wind behind you and plan a 45° join there. Either a left or a right rectangular course uses that downwind entry.",
    "At 90° to the downwind leg": "A right-angle crossing belongs in the S-turn exercise. For a rectangular course, picture joining the downwind leg diagonally, halfway between parallel and perpendicular. That’s 45°.",
    "At 90° to the upwind leg": "Start with the wind direction. The upwind leg takes you into the wind. Choose the leg with a tailwind instead and join it diagonally at 45°."
  },
  "fl6-17": {
    "At a right angle, holding the previous bank": "You’ve got the crossing angle. Holding bank past the road would carry the first arc too far. Time the rollout so the wings pass through level right over the road as you reverse.",
    "At a 45° angle, rolling through wings level": "Think of the road as the diameter of each half-circle. The path meets it squarely at both ends. At the shared crossing, roll through wings level as you change turn direction.",
    "At a 45° angle, holding the previous bank": "Trace the first half-circle back to the road. You should be heading straight across it in the opposite direction from entry, with the wings passing through level for the new arc."
  },
  "fl6-18": {
    "Finish the checklist and radio call before setting up to land": "A field you can reach now may slip out of range during a long radio call. Protect airspeed and fly toward a suitable landing area. Use the aircraft procedure and declare as soon as able.",
    "Work through the five letters in order before turning toward a field": "Choosing the best field includes flying toward it while you can still get there. Keep control and protect airspeed. Use the letters to recall priorities as you follow the aircraft procedure with the time available."
  },
  "fl6-19": {
    "Complete the checks in a circle before continuing toward the field": "A full circle can use up height without getting you any closer. Keep gliding toward the field as you try the restart, checking that you still have room to line up and land.",
    "Wait until you have landing flaps set on final to begin the checks": "Final is when you’ll need your attention for speed, obstacles and touchdown. Use the time you have now for the restart checks while flying the approach and leave time for the forced-landing procedure."
  }
};

export default applyFeedback(notes, rev);
