import rev from "../lessons/rev/fl2.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "fl2-04": ["The ridge ahead slopes down to your right, but a flat horizon is visible farther away. Which line is the better bank reference?","The distant natural horizon","The closer mountain ridgeline","A sloping ridge can make level wings look banked. Use a reliable horizon and confirm with the attitude indicator."],
  "fl2-03": ["You’ve leveled off after a climb. As cruise speed settles, you still need steady forward pressure. Which way should you trim while holding the new attitude?","Toward nose-down trim","Toward nose-up trim","Trim should relieve the push you’re holding. Make small nose-down trim changes while maintaining attitude with the yoke. Cross-check altitude as the speed settles."],
  "fl2-05": ["You’re rolling out of a right turn with left aileron. Which way does adverse yaw tend to move the nose now?","Toward the right","Toward the left","The right aileron goes down to lift the right wing. Its added drag can yaw the nose right. Coordinate the left roll with rudder."],
  "fl2-06": ["You level the wings but keep all the extra back pressure used in the turn. At the same speed, what tends to happen?","The airplane starts to climb","The airplane starts to descend","As the wings level, more of that lift points up. Ease the added pressure in step with the changing bank."],
  "fl2-10": ["Your climb rate drops from 800 to 400 ft per minute near a target of 4,000 ft. Using the 10% rule of thumb, about where would you start leveling off now?","Near 3,960 ft",null,"Use the current rate. At 400 fpm, 10% suggests 40 ft of lead. Keep checking the trend during the transition."],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {
  "fl2-10": [{"label":"Altitude (ft)","value":3960}],
};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "fl2-01": ["On a clear day a student spends half of each turn watching the heading indicator. How would you change that scan?","Aim for about 90% of your attention outside. A distant landmark helps you judge the turn while you scan for traffic. Use brief glances inside to check heading and altitude."],
  "fl2-02": ["A student plans to slow in straight-and-level flight by managing pitch and bank. Which two parts of attitude control are missing?","Power and trim. Reducing power lets the airplane slow while pitch adjustments help hold altitude. Trim relieves the steady pressure needed to hold the new attitude."],
  "fl2-03": ["At a steady descent speed, a student adds nose-up trim until a light pull becomes a push. Where was the stopping point?","Stop when the steady pull disappears and the desired attitude holds with a light touch. Needing a push to keep the nose down means the trim change went too far."],
  "fl2-04": ["You raise your seat before a lesson. How can you learn the straight-and-level picture again on a clear day?","With altitude and heading steady, notice the cowling’s position against the natural horizon for pitch. Compare both wingtips with the horizon for bank. Changing eye height can change the picture."],
  "fl2-05": ["A gust leaves the left wing low in cruise. As the pilot rolls back to level, which way might the nose swing without rudder coordination?","Left. Rolling right raises the left wing and increases its drag. Enough right rudder during the roll counters that adverse yaw."],
  "fl2-06": ["In a coordinated level turn at constant airspeed, why does increasing bank from 20° to 35° usually take more back pressure?","A smaller fraction of lift points up at 35°. Back pressure raises angle of attack so the wing produces enough extra lift to keep supporting the full weight."],
  "fl2-07": ["A student keeps the original left aileron input and rolls past a planned 30° bank. What should change as the trainer approaches 30°?","Ease the ailerons toward neutral as the bank reaches the target. Many trainers tend to hold a medium bank. Holding the original roll input can keep the bank increasing."],
  "fl2-08": ["In a steep right turn, both wingtips complete a circle together. Why might the left wing keep rising even with the ailerons centered?","The left wing has farther to go in the same time. Its higher airspeed can produce extra lift and roll the airplane farther right. That’s the overbanking tendency."],
  "fl2-09": ["At 95 KTAS in still air, how would changing from 30° to 20° of bank affect the time and space for a coordinated level 90° turn?","Allow more time and a wider arc. At the shallower bank, less lift acts sideways, so heading changes more slowly and the turn radius grows."],
  "fl2-11": ["Two identical trainers level off at 80 kt, and one immediately sets cruise power. Why might the other reach 100 kt sooner by briefly keeping climb power?","Once altitude is steady, the extra power can go into acceleration. Within engine limits, let speed build, set cruise power at the target and trim as the airplane settles."],
  "fl2-12": ["A 172S accelerates as the pilot lowers the nose slightly in a high-power climb. Why might the right rudder pressure ease?","As the propeller shaft aligns more closely with the airflow, the descending blade on the right loses some of its thrust advantage. Less left yaw from P-factor can mean less right rudder for coordination."],
  "fl2-14": ["A trainer is descending at 300 fpm while holding 90 kt. How could the pilot increase the descent rate to 500 fpm without changing airspeed or configuration?","Reduce power a little and adjust pitch to hold 90 kt. With less power from the engine, the airplane gives up altitude faster to supply the energy needed to overcome drag."],
  "fl2-15": ["A pilot slowing for the pattern trims at 90 kt in level flight. Why might holding altitude take another steady pull by 80 kt?","The airflow over the tail changed as the airplane slowed. Hold altitude with the flight controls and refine the trim as speed settles. A setting that felt right at 90 kt may need adjusting."],
  "fl2-16": ["After a turn in clear air the wings look level and the nose looks a little high. How can you tell whether you’re climbing?","Check for increasing altitude and cross-check vertical speed, then return to the horizon and traffic scan. The nose shows pitch. The instruments help confirm the flight path."],
  "fl2-17": ["In smooth air a stable trainer needs light left aileron to hold 10° of left bank in a coordinated turn. What tendency is the pilot balancing?","At this shallow bank, the airplane’s lateral stability tends to level the wings. A little aileron into the turn can keep the bank from fading away."],
  "fl2-18": ["A camera shows the right aileron moving down as the left one rises. Without a rudder correction, which way would the airplane roll and yaw initially?","Expect a left roll and a tendency to yaw right. The lowered right aileron adds lift, raising that wing. Its extra drag pulls the nose toward the rising wing."],
  "fl2t-01": ["A pilot budgets 20% more radius for a coordinated level turn at 120 KTAS instead of 100 KTAS. In still air at unchanged bank, is that enough?","Allow 44% more radius. At a fixed bank, square the speed ratio. Multiplying 1.2 by 1.2 gives 1.44 times the original radius."],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["fl2/att","trim-pressure","Feel the pull ease",["fl2-03"],{"start":"pull"}],
  ["fl2/att","sight-picture","Sight picture",["fl2-04"]],
  ["gl2/primary","controls","Coordinating a right roll",["fl2-05"],{"initial":{"preset":"roll"}}],
  ["fl9/forces","steepturn","Why holding altitude in a turn raises stall speed",["fl2-06"]],
  ["fl2/turn","turn-space","Bank angle and turn radius",["fl2-09"],{"draft":{"state":{"speed":90}}}],
  ["fl11/cp","instpanel","Leveling off from a climb",["fl2-10"],{"initial":{"maneuver":"Level off"}}],
  ["gl3/left","leftturn","Blade thrust in a climb",["fl2-12"],{"initial":{"mode":"pf"}}],
  ["fl2/climb","worked","Power in a steady descent",["fl2-14"],{"initial":2}],
  ["fl2/att","trim-pressure","Relieve a steady push",["fl2-15"],{"start":"push"}],
  ["fl2/att","sight-picture","Checking the outside picture",["fl2-16"],{"draft":{"state":{"index":"1"}}}],
  ["gl2/primary","controls","Starting a right roll",["fl2-18"],{"initial":{"preset":"roll"}}],
  ["fl9/fly","worked","Rollout from a 45° bank",["fl2-19"]],
  ["fl11/cp","instpanel","Descending toward a target altitude",["fl2-20"],{"initial":{"maneuver":"Drift"},"draft":{"phase":2}}],
  ["fl2/turn","turn-space","Speed and turn radius",["fl2t-01"]],
];

applyPractice({ comparisons, entries, situations }, rev);
