import rev from "../lessons/rev/wx3.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "wx3-01": ["On one approach a 12 kt headwind drops to calm. On another it drops from 24 to 21 kt over the same short distance. Which has stronger wind shear?","The approach that starts with 12 kt","The approach that starts with 24 kt","Compare the change. Losing 12 kt of headwind is a larger shift than losing 3 kt, even though the second approach is windier. Either deserves attention close to the ground.","PHAK 12"],
  "wx3-02": ["You’re departing toward the east from a calm runway. Just above a shallow inversion the wind is from the west at 25 kt. What might happen as you enter that layer?","A sudden airspeed loss as the tailwind increases","A sudden airspeed gain as the tailwind increases","The airplane’s speed over the ground can’t change instantly. A sudden tailwind reduces the flow over the wing at first. Look for shear reports and delay if conditions are unsafe.","PHAK 12 · AWH 19"],
  "wx3-06": ["A steady west wind blows over hangars. Which side deserves particular attention on a low approach?","East of the buildings","West of the buildings","A west wind travels east. Trace the airflow from its source over the roofs to the eddies downwind.","PHAK 12"],
  "wx3-09": ["A large jet lands well down the runway. You can’t touch down beyond it and still have enough stopping distance. What’s the safer plan?","Go around, keep clear of the wake and allow more spacing","Touch down before the jet’s touchdown point to save pavement","Vortices shed on short final can sink and drift after touchdown. Stay at or above the larger aircraft’s approach path and land beyond its touchdown point only if you have adequate runway. Otherwise go around.","AIM 7-4-4, 7-4-6"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "wx3-01": ["Across a thin layer the wind switches from 15 kt out of the north to 15 kt out of the south. What hazard does this create?","That’s wind shear. Even with equal wind speeds, the direction reverses over a short distance. A northbound airplane could go from a headwind to a tailwind abruptly."],
  "wx3-02": ["At dawn the windsock hangs limp, yet a pilot reports much warmer air and a 30 kt wind just above the field. What could a descending airplane encounter?","Watch for low-level wind shear. An inversion can separate still surface air from fast air above. A headwind on final could vanish quickly, even under clear skies."],
  "wx3-03": ["A weather replay shows an eastbound aircraft crossing a microburst near the surface. How would the airflow change from the west edge through the center and beyond?","Air rushes west toward the nose, plunges downward in the core, then flows east with the airplane. An initial airspeed gain can give way to sinking air and a sudden airspeed loss."],
  "wx3-04": ["Dust forms an expanding ring beneath a small patch of rain near a runway. Why could a clear stretch beyond the rain still be hazardous?","A microburst can fan out well beyond the rain shaft as the downdraft hits the ground. Strong winds and shear can reach that clear stretch. Stay clear of the outflow."],
  "wx3-05": ["In a simulation, groundspeed stays at 60 kt for an instant as a 10 kt headwind becomes a 5 kt tailwind. What happens to airspeed?","Forward speed through the air drops from 70 to 55 kt. Losing 10 kt of headwind and gaining 5 kt of tailwind both reduce airflow over the wing. Lift can fall abruptly.","PHAK 12 · AWH 22.7.3.4.1"],
  "wx3-06": ["A steady breeze crosses a tall tree line just before reaching short final. Why might a trainer roll abruptly after a smooth descent?","The trees break up the airflow. Eddies downwind can lift one wing while the other sinks. That’s mechanical turbulence, especially hazardous with little height to recover."],
  "wx3-07": ["Your route climbs toward a ridge from the east in a strong west wind. Why might the published climb rate give false confidence?","You’re approaching the lee slope. Turbulent air spilling east over the crest can sink faster than the airplane climbs through it. Plan a route with room to turn toward lower terrain."],
  "wx3-08": ["Your normal final approach speed is 64 KIAS. The direct headwind is 8 kt gusting to 22 kt. If you add half the gust spread, what speed do you get?","The target would be 71 KIAS. The gust spread is 22 minus 8, so add 7 kt to 64. Check the airplane’s guidance and allow for the extra landing distance."],
  "wx3-09": ["A cargo jet returns much lighter after unloading. At the same airspeed, altitude and configuration in level flight, which leg produces stronger wake?","Expect stronger wake outbound. Supporting the cargo requires more lift, and the extra lift strengthens the vortices even when the jet’s speed stays the same."],
  "wx3-10": ["A large jet overtakes your trainer on the same track 500 ft above. What could still reach you after it pulls away?","Its wake can sink several hundred feet per minute into your path and drift with the wind. Move clear laterally, preferably upwind when safe.","AIM 7-4-4 · AIM 7-4-6"],
  "wx3-11": ["Behind a landing jet you have room to stop beyond its touchdown point, but your only stable approach passes below its flight path. What now?","Go around clear of the wake and arrange more spacing. You need a stable approach at or above the jet’s path as well as room to land beyond its touchdown point."],
  "wx3-12": ["At normal speed you could rotate well before the jet ahead did, but you expect to cross below its climb path. What should change?","Wait for more spacing. An earlier rotation at normal speed helps only if you can also stay above the jet’s climb path until turning clear of its wake."],
  "wx3-13": ["Behind a landing jet, the wind blows gently from your left rear. How could wake shed short of the runway end up in the touchdown zone?","The tailwind carries the wake forward. The crosswind can slow the left vortex’s outward movement, keeping it near the runway as it travels. Allow extra spacing."],
  "wx3-14": ["A larger airplane went around over your runway 80 seconds ago. How much longer would meet the AIM’s minimum recommended wake interval before takeoff?","Another 40 seconds brings the interval to two minutes. Vortices can settle into the departure path. Honor any longer ATC interval and wait longer if in doubt."],
  "wx3-15": ["Near the runway a jet’s right vortex would drift 3 kt outward in calm air. With a 3 kt wind from the right, what changes?","The right vortex can linger while still spinning. Its 3 kt motion to the right nearly cancels the wind’s push to the left. The left vortex moves away faster."],
  "wx3-16": ["A pilot reports sudden sink on final as a 20 kt headwind drops to 5 kt. How could that happen while the wind still favors landing?","The wing suddenly loses about 15 kt of airflow before groundspeed can catch up. Lift can drop and descent steepen even with a headwind remaining. Follow the aircraft’s wind shear escape guidance."],
  "wx3-17": ["Tower issues a departure microburst alert for a 35 kt loss one mile out. How should that affect takeoff when the windsock barely moves?","Delay departure and coordinate with the tower. The aircraft could lose 35 kt of airspeed a mile out. The windsock only shows conditions at its own location."],
  "wx3-18": ["The headwind was 10 kt gusting to 24 and is now 18 kt gusting to 28. How do half-gust targets compare for a normal 62 KIAS approach?","The target drops from 69 to 67 KIAS. The spread narrows from 14 to 10 kt, so the addition falls from 7 to 5 kt. Use this technique only where appropriate for the airplane."],
  "wx3-19": ["A north–south runway has hangars along both sides. In a strong west wind, which row is more likely to disturb the air over the pavement?","The west row. Wind crosses those roofs before reaching the runway, carrying eddies down low over the pavement. The east row’s disturbed air moves away from the strip."],
  "wx3-20": ["While you’re on final, a large jet takes off from the same runway. Which point on its roll matters for planning your touchdown, and why?","Mark where its nose rises for rotation. Picture the wake trail starting there as the wings take the load. Plan to land well before that point or arrange more spacing.","AIM 7-4-4 · AIM 7-4-6"],
  "wx3-21": ["Why might a short-winged trainer struggle to stay level in a jet’s vortex when a wider airplane could keep its wings level?","Both ailerons on the trainer may lie inside the rotating flow. Air rises under one wing and sinks under the other, creating a roll that can exceed the trainer’s control authority."],
  "wx3t-01": ["You’re on final for 36L as a heavy jet lands on nearby 36R. With light wind from your right, where could its left vortex go?","Toward 36L. The left vortex tends to move left near the ground and the wind pushes it farther that way. Ask for more spacing if wake could reach your path."],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["gl7/llws","worked","Wind reversing across a layer",["wx3-01"],{"initial":1}],
  ["gl7/llws","worked","Light surface wind and strong wind aloft",["wx3-02"],{"initial":0}],
  ["wx3/shear","worked","Crossing the outflow",["wx3-03"],{"initial":0}],
  ["wx3/shear","worked","Where the downdraft spreads",["wx3-04"],{"initial":1}],
  ["wx3/shear","worked","From headwind to tailwind",["wx3-05"],{"initial":2}],
  ["wx3/mech","lee","Eddies behind an obstacle",["wx3-06"],{"initial":{"kind":"hangar"}}],
  ["wx3/mech","lee","Air crossing a ridge",["wx3-07"],{"initial":{"kind":"ridge"}}],
  ["wx3/mech","worked","Half of the gust spread",["wx3-08"],{"initial":0}],
  ["wx3/wake","wake","Landing behind a jet",["wx3-11"],{"initial":{"mode":"land"}}],
  ["wx3/wake","wake","Compare the climb paths",["wx3-12"],{"initial":{"mode":"dep"}}],
  ["wx3/wake","wake","The crosswind part of a quartering wind",["wx3-13"],{"draft":{"state":{"mode":"xw","wind":3}}}],
  ["wx3/wake","wake","Wake after a go-around",["wx3-14"],{"draft":{"state":{"mode":"miss","position":90}}}],
  ["wx3/wake","wake","A 3 kt wind from the right",["wx3-15"],{"draft":{"state":{"mode":"xw","wind":-3}}}],
  ["gl7/llws","worked","A weakening headwind on final",["wx3-16"],{"initial":0}],
  ["wx3/mech","worked","Compare two gust reports",["wx3-18"],{"initial":1}],
  ["wx3/mech","lee","Wind over the west row of hangars",["wx3-19"],{"draft":{"lee":{"kind":"hangar","from":"west"}}}],
  ["wx3/wake","wake","Landing after a departure",["wx3-20"],{"initial":{"mode":"after"}}],
  ["wx3/wake","wake","Wake drifting toward the left runway",["wx3t-01"],{"draft":{"state":{"mode":"xw","wind":-4}}}],
];

applyPractice({ comparisons, entries, situations }, rev);
