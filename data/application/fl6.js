import rev from "../lessons/rev/fl6.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "fl6-10": ["A field lies 3 NM ahead. At your glide speed of 65 KIAS the headwind leaves 50 kt over the ground. With three minutes of glide, how far can you cover before allowing for the approach?","2.5 NM",null,"Three minutes is one twentieth of an hour. Divide 50 kt by 20 for 2.5 NM. You’re already half a mile short before any turns or landing setup. Choose a closer site.","AFH 3"],
  "fl6-02": ["You’re making turns around a point at steady airspeed in a west wind. For a constant ground radius, how should the bank when tracking west compare with the bank when tracking east?","Shallower westbound","Steeper westbound","You are heading into the wind. The lower groundspeed requires less turning force for the same ground radius.","AFH 7"],
  "fl6-14": ["On downwind you’re tracking south with the runway to your left. Wind from the east is widening your spacing. Which correction would keep the track parallel once you regain the desired spacing?","Point a little east of south","Point a little west of south","Facing south, east is on your left. The wind is pushing you away from the runway. Point a little toward it to cancel the drift and watch the spacing.","AFH 7, 8"],
  "fl6-09": ["In a still-air glide a field near the edge of your reach becomes the best landing option. Which speed gives the greatest horizontal distance for the available height?","Best glide","Minimum sink","Minimum sink buys time. Best glide provides the greatest still-air distance per foot of height in the specified configuration.","AFH 3 · C172S POH 3"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {
  "fl6-10": [{"label":"Distance (NM)","value":2.5,"decimal":true}],
};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "fl6-01": ["The private pilot S-turn entry range is 600–1,000 ft AGL. Over a flat practice area at 1,650 ft MSL, what indicated range should you see with the local altimeter setting?","About 2,250–2,650 ft MSL. Add the 600–1,000 ft entry height above ground to the terrain elevation. Choose an area where the exercise is safe and legal."],
  "fl6-02": ["At steady airspeed, your circle around a pond bulges outward whenever the tailwind peaks. How should bank change to keep the radius constant?","Increase bank as groundspeed rises, reaching the steepest bank directly downwind. You have less time to turn there. Plan a wider circle if the required bank would be excessive."],
  "fl6-03": ["A pilot circling a point keeps reducing bank past the upwind heading. With steady wind and airspeed, what happens to the circle?","It widens. The shallowest bank belongs directly upwind, where groundspeed is lowest. Once groundspeed picks up, keeping the same radius takes more bank."],
  "fl6-04": ["Wind is from 030°. What entry track for a turn around a point would reveal right away whether the planned radius requires too much bank?","Enter on a 210° track at the planned radius. That puts the wind directly behind you, so the highest groundspeed and steepest bank come first."],
  "fl6-05": ["The first side of a rectangular course needed no crab. After the corner, your track cuts toward the field. What should change on this leg?","Crab into the crosswind until the gap stays steady. Turning the corner changed the wind’s angle to your track. Recheck drift on every leg, just as in a traffic pattern."],
  "fl6-06": ["Targets for turns around a point are 2,800 ft MSL and 95 KIAS. The test allows ±100 ft and ±10 kt. At 2,710 ft MSL and 106 KIAS, which tolerance have you exceeded?","Airspeed is 11 kt high, 1 kt outside the ±10 kt tolerance. Altitude is 90 ft low, still within ±100 ft. Keep aiming for both targets."],
  "fl6-07": ["A pilot watches the altimeter throughout a turn around a point. Altitude holds steady, but the circle drifts toward a tower. What should change?","Break off to maintain safe clearance. On the next attempt, keep scanning for traffic and obstacles, check the horizon and ground track, and use brief instrument checks."],
  "fl6-09": ["Two simulated glides start at equal heights in still air. Why might the run that lasts longest cover fewer miles?","At minimum sink the airplane loses the fewest feet per minute, so it stays aloft longest. Best glide is faster and covers the most distance per foot of height lost."],
  "fl6-10": ["A six-minute glide leaves 1.2 NM to spare in calm air. With airspeed and sink rate unchanged, what does a 12 kt headwind leave for turning?","The headwind uses up the entire margin. Six minutes is a tenth of an hour, so you lose 1.2 NM of range. Choose a closer suitable site early."],
  "fl6-11": ["Two identical trainers carry different loads on still-air glides from equal heights. At best glide for each weight, which pilot has more time?","The lighter airplane’s pilot. Both cover about the same distance at nearly the same glide angle. The heavier airplane flies that angle faster, losing more altitude each minute."],
  "fl6-12": ["In a simulated engine failure, best glide is 68 KIAS and you settle at 77 KIAS. How would you assess that against the private pilot standard?","You’re 9 kt fast, within the ±10 kt tolerance of 58–78 KIAS. Aim for 68 KIAS to get the best still-air range.","ACS PA.IX.B.S1 · AFH 3"],
  "fl6-14": ["You’re eastbound on downwind with the runway on your left. How should you angle the nose to keep a southwest wind from closing the gap?","Point slightly right, south of east. The wind pushes you north toward the runway. Crabbing a little south cancels that drift."],
  "fl6m-01": ["While you circle a landmark, your instructor asks where you could land if the engine quit. What skill is that question testing?","Dividing attention. Even while holding the circle, you need to control the airplane, watch for traffic, check flight and engine instruments and keep a landing option in mind."],
  "fl6-15": ["Downwind in a turn around a point, the circle starts widening even at 45° of bank. How could you set up a safer second attempt?","Exit safely, clear the area again and start farther from the point. A wider radius requires less bank at the same groundspeed. Steepening a level turn raises stall speed."],
  "fl6-16": ["You sketch a right-hand rectangular course with downwind due east. Approaching from north of that leg, what entry track meets the private pilot standard?","Track southeast, 135°, to join the eastbound 090° leg. The difference is 45°, the required entry angle for either a left or a right rectangular course."],
  "fl6-17": ["During S-turns across a canal perpendicular to the wind, the airplane recrosses at 90° while still banked in the first turn. What needs adjusting?","Time the rollout so the wings pass through level directly over the canal. Keep the 90° crossing and reverse bank there to begin the opposite half-circle."],
  "fl6-18": ["The engine quits just after takeoff. With a clear landing area ahead and a busy radio frequency, how should ABCDE guide those first seconds?","Protect airspeed and fly toward the reachable landing area first. ABCDE is a reminder. With so little height, follow the airplane’s procedure as time allows and declare as soon as workload permits."],
  "fl6-19": ["During a 172S restart attempt, your chosen field slips out of reach and a nearer suitable field is available. What takes priority?","Set troubleshooting aside, maintain glide speed and head for the nearer field. Protect the height you need to line up and allow time for the emergency landing checklist."],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["fl6/point","groundref","Turns around a point",["fl6-02"]],
  ["fl6/point","groundref","Bank halfway around the circle",["fl6-03"],{"draft":{"track":{"mode":"point","from":270,"kt":15,"u":0.5,"fly":false}}}],
  ["fl6/point","groundref","Entry with wind from 030°",["fl6-04"],{"draft":{"track":{"mode":"point","from":30,"kt":15,"u":0,"fly":false}}}],
  ["fl6/rect","groundref","Drift after the first corner",["fl6-05"],{"draft":{"track":{"mode":"rect","from":90,"kt":15,"u":0.347,"fly":false}}}],
  ["fl6/emer","gliderange","Best glide after a simulated engine failure",["fl6-10","fl6-13"]],
  ["fl6/rect","groundref","Eastbound in a southwest wind",["fl6-14"],{"draft":{"track":{"mode":"rect","from":220,"kt":15,"u":0.097,"fly":false}}}],
  ["fl6/rect","groundref","S-turns across a road",["fl6-17"],{"mode":"s"}],
  ["mn1/adm","mnemo","ABCDE",["fl6-18"],{"focus":"abcde","sets":["abcde"],"letter":"d"}],
  ["mn1/adm","mnemo","ABCDE",["fl6-19"],{"focus":"abcde","sets":["abcde"],"letter":"c"}],
];

applyPractice({ comparisons, entries, situations }, rev);
