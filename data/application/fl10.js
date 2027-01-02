import rev from "../lessons/rev/fl10.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "fl10-01": ["You’re low, slow and outside your stability limits on final. The engine is available and there’s no stall warning. Which response protects your options?","Start the go-around you briefed for this approach","Ease the nose up to reach the aiming point","Pulling to stretch the glide uses up stall margin. Go around early. If a warning occurs, reduce angle of attack immediately and follow the airplane’s procedure.","AFH 5, 9"],
  "fl10-05": ["You used right rudder to stay coordinated in a high-power climb. As you lower the nose and gain speed, the ball moves left. What adjustment fits?","Ease off some right rudder","Add a little more right rudder","The rudder correction that worked a moment ago can now be too much. With the ball to the left, ease the right pressure toward coordination. Keep checking yaw as pitch, power and speed change.","PHAK 5, 8 · AFH 5"],
  "fl10-06": ["An airplane stalls at 50 KCAS at 1 g. During a wings-level pullout at the same weight and configuration, the load reaches 2 g. About where could it stall?","71 KCAS",null,"Load can rise even with level wings. At 2 g, multiply the 1 g stall speed by the square root of 2, about 1.41. The wing can reach its critical angle at roughly 71 KCAS.","PHAK 5 · AFH 5"],
  "fl10-07": ["On straight final with wind from the left, you lower the left wing to check drift and use right rudder to keep the nose aligned with the runway. Which condition does that describe?","An intentional sideslip","A skidding turn","In a skid the pilot forces the nose into the turn with excess inside rudder. This pilot is maintaining alignment and correcting drift. Speed, angle of attack and aircraft limitations still matter.","AFH 5, 9"],
  "fl10-09": ["During recovery you start raising the nose and feel buffet again. The airplane is still descending. Which action helps prevent a secondary stall?","Ease the back pressure to reduce angle of attack","Maintain back pressure while adding more power","The renewed load can take the wing back to its critical angle of attack. Reduce angle of attack promptly and follow the aircraft’s recovery procedure. Restore the flight path smoothly.","AFH 5"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {
  "fl10-06": [{"label":"Stall speed (KCAS)","value":71,"decimal":true,"tolerance":1}],
};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "fl10-01": ["A student’s plan for a power-off stall goes straight from level cruise to raising the nose. What’s missing from the entry?","Start with a stabilized descent in the assigned approach or landing configuration at practice altitude, then change pitch smoothly. This models the risk of pulling as speed falls on final."],
  "fl10-02": ["A student wants to start a single-engine stall demonstration at 4,800 ft MSL over terrain at 3,300 ft MSL. The private pilot standard calls for finishing at or above 1,500 ft AGL. What’s wrong with that plan?","That leaves 1,500 ft AGL, the minimum for finishing the task. Any height lost would put the airplane below it. Plan a higher entry with room for recovery and a safety margin."],
  "fl10-03": ["After a planned full-stall demonstration, the stall warning sounds unexpectedly on the flight back to the airport. How does the cue to start recovery differ now?","Reduce angle of attack immediately, control yaw and follow the airplane’s stall recovery procedure. This warning is unexpected. Waiting for a full stall belongs to the supervised demonstration."],
  "fl10-04": ["An examiner assigns 70% power for a private pilot power-on stall. Can the applicant substitute the minimum permitted setting?","Use the assigned 70%. The 65% minimum is the lowest setting an examiner may assign. The applicant must meet the actual assignment."],
  "fl10-05": ["During a slow, high-power Skyhawk climb, propwash pushes the tail right. Which way does the nose swing, and what keeps the airplane coordinated?","The nose swings left as the tail moves right. Use enough right rudder to counter the yaw. Staying coordinated matters especially near a stall, when yaw can lead to a spin."],
  "fl10-06": ["A simulator records a stall in a 30° turn after a smooth 45° turn at the same speed, weight and configuration. What would you check in the replay?","Compare the load factors. A hard pull in the shallower turn can demand more lift than the steeper turn did. At the same speed, that can push the wing past its critical angle of attack."],
  "fl10-07": ["A trainee proposes limiting bank to 20° and steering with rudder whenever the turn to final runs wide. What’s wrong with that rule?","Extra inside rudder can start a skid. Opposite aileron to hold the bank and a pull can then produce a cross-controlled stall and spin. Go around early when a coordinated turn won’t fit."],
  "fl10-08": ["With nose-up approach trim, a student reaches for the trim wheel as go-around power sends the nose above the intended climb attitude. What comes first?","Control pitch with forward pressure as needed and stay coordinated. Propwash over the tail with nose-up approach trim can pitch the airplane toward a stall. Establish a safe climb attitude and airspeed, then retrim."],
  "fl10-09": ["A student’s stall recovery plan calls for zero altitude loss, even if that takes an immediate hard pull. What risk does that create?","A secondary stall. A sharp pull can drive the wing past its critical angle again. Reduce angle of attack, stay coordinated and follow the airplane’s recovery procedure, accepting any necessary height loss."],
  "fl10-10": ["A simulator replay shows a trainer rolling and turning on its own after stalling with yaw. What sustains that motion even with neutral ailerons?","A spin can develop when yaw accompanies a stall. One wing stalls more deeply, and the resulting differences in lift and drag can sustain the rotation."],
  "fl10-11": ["In a 172S NAV III spin with power idle and ailerons neutral, the magenta turn vector shows left rotation while the compass card moves right. Which rudder input fits?","Hold full right rudder against the left spin. The card moves opposite the airplane. Just after full rudder, push the wheel briskly forward enough to break the stall. Hold until rotation stops, then center rudder and recover smoothly."],
  "fl10-12": ["A trainer allows intentional spins only in the utility category. What changes if adding fuel puts the airplane outside utility limits but still within normal limits?","Skip the intentional spin. The approval depends on the airplane’s actual loading. Check its approved handbook and placards for the required category, weight, center of gravity and configuration."],
  "fl10t-01": ["During a glide the wing chord stays 2° below horizontal as the path through the air steepens from 6° down to 11° down. How does stall margin change?","Angle of attack rises from 4° to 9° as the path falls farther below the chord, leaving less margin. Protect the recommended glide speed and choose a landing site within reach."],
  "fl10t-02": ["At full power after liftoff, a trainer’s climb flattens and stall buffet begins despite steady pitch. What changed, and what comes first?","As the flight path flattened, angle of attack increased. Full power can’t prevent a stall. Reduce angle of attack immediately, control yaw and follow the airplane’s stall recovery procedure."],
  "fl10t-03": ["A student copies last week’s power-on stall RPM for a much higher practice area today. Does matching RPM confirm the same power with a fixed-pitch propeller?","The same RPM can mean less power in thinner air. With the instructor, compare engine indications with the airplane’s applicable power data for today’s conditions.","PHAK 7 · ACS PA.VII.C.S4"],
  "fl10t-04": ["After spin rotation stops, the rudder is centered and speed is already above the published 1 g stall speed. What could still go wrong during pullout?","A hard pull increases the load and raises stall speed. The wing can stall again even with airspeed climbing. Follow the airplane’s procedure and ease out smoothly within speed and load limits."],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["fl10/poweroff","worked","Altitude for stall practice",["fl10-02"],{"initial":1}],
  ["fl10/poweroff","worked","Power-off stalls",["fl10-03"]],
  ["gl3/left","leftturn","Left-turning tendencies",["fl10-05"]],
  ["gl3/load","loadfactor","What happens to the stall margin",["fl10-06"],{"initial":{"bank":60}}],
  ["fl10/other","worked","A turn to final runs wide",["fl10-07"]],
  ["fl4/exec","leftturn","Landing trim and go-around power",["fl10-08"],{"initial":{"mode":"trim"}}],
  ["fl10/spin","spin","Spin awareness",["fl10-10"]],
  ["gl3/lift","experiment","Wing angle in a glide",["fl10t-01"],{"initial":{"chord":-2,"path":-6}}],
  ["fl10/poweron","worked","Pitch and a sinking flight path",["fl10t-02"],{"initial":1}],
  ["fl10/spin","spin","Pullout after a spin",["fl10t-04"],{"draft":{"state":{"phase":"rec"}}}],
];

applyPractice({ comparisons, entries, situations }, rev);
