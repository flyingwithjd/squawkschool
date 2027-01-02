import rev from "../lessons/rev/fl8.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "fl8-01": ["During takeoff your right rudder pressure has the nose aligned with the centerline. As power builds, the left wing starts to rise in a left crosswind. Which control input addresses the roll?","More left aileron","More left rudder","Use aileron into the wind to keep the upwind wing down. Keep using the rudder as needed for directional control. A level wing and a straight nose are two separate checks.","AFH 6"],
  "fl8-03": ["A steady wind is from the left as you slow down after touchdown. How should your aileron input change?","Gradually increase left aileron","Gradually ease off left aileron","Less airflow over the controls means you need more deflection to protect the upwind wing.","AFH 9"],
  "fl8-06": ["Your visual approach plan calls for a stability check 500 ft above an airport at 4,100 ft MSL. With the local altimeter setting, which indicated altitude goes in your brief?","4,600 ft MSL",null,"Add the height above the airport to its elevation. Reassess stability continuously, even below the check.","AFH 9"],
  "fl8-09": ["At 2,550 lb you’ve just cleared the obstacle on a short-field takeoff in the NAV III 172S. You have 10° of flaps and 56 KIAS. When does the checklist call for starting slow retraction?","When airspeed is above 60 KIAS","When airspeed is above 56 KIAS","The checklist uses 56 KIAS for obstacle clearance. Once clear, accelerate toward best rate and retract the flaps slowly when above 60 KIAS in this example. Check the procedure for your airplane.","172SPHBUS-04 §4 p. 4-18 · ACS PA.IV.E.S10–12"],
  "fl8-11": ["On a soft-field takeoff you lift off below climb speed. There’s room to accelerate. Which pitch change helps you build speed in ground effect?","Ease the nose down enough to stay just above the surface","Hold the liftoff attitude to start gaining height right away","The lower induced drag near the surface helps you accelerate. Climbing too soon can use up that advantage and let the airplane settle. Keep clear of the surface and use the published climb speed.","AFH 6 · ACS PA.IV.C"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {
  "fl8-06": [{"label":"Altitude (ft MSL)","value":4600}],
};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "fl8-01": ["Early in a calm-air takeoff roll, right rudder keeps the trainer straight. Why might that same deflection swing the nose right later in the roll?","More airflow makes the rudder more effective. A correction that held the nose straight at low speed can become excessive. Ease right rudder as needed to track the centerline."],
  "fl8-02": ["Two pilots target the recommended 80 KIAS in a normal climb. How do 87 and 73 KIAS compare under the private pilot standard?","The +10/−5 kt tolerance gives 75–90 KIAS. Both readings are 7 kt from the target, but only 87 is inside the band. At 73 you’re 2 kt below it."],
  "fl8-03": ["Facing north on takeoff with wind from the northeast, a pilot holds full right aileron through liftoff. How would the FAA’s general technique differ?","Start full right, then ease the input as airflow builds. Keep enough to prevent the upwind wing from rising. Excessive input can cause a sudden bank at liftoff. Follow the airplane’s procedure."],
  "fl8-04": ["A left crab keeps you centered on final. For a wing-low touchdown, how would you straighten the nose without drifting off the centerline?","Lower the left wing enough to stop drift and use right rudder to align the nose. The left main normally touches first. Go around if you can’t maintain both track and alignment."],
  "fl8-05": ["Your 12 kt crosswind limit includes gusts, and the handbook lists 15 kt demonstrated. What’s your call with 8 kt across the runway, gusting to 14?","Choose a better runway or wait. The gust component exceeds your limit by 2 kt. The demonstrated value records a test result and doesn’t change your personal limit."],
  "fl8-06": ["A visual approach was stable 500 ft above a 900 ft MSL airport. At 1,150 ft MSL the sink rate becomes excessive. What’s the decision?","Go around promptly. You’re only 250 ft above the airport, and the approach has become unstable. Passing the earlier check doesn’t guarantee a safe landing."],
  "fl8-07": ["A student keeps the desired touchdown stripe motionless in the windshield on a steady final. Where would you expect the mains to touch after a normal flare?","Expect touchdown beyond the stripe. That fixed point marks where the original descent path would reach the runway. The roundout flattens the path and carries the airplane farther."],
  "fl8-08": ["On a normal landing, the assigned point is 900 ft beyond the threshold. The private pilot standard allows up to 400 ft beyond that point. How far from the threshold can you touch down and still meet the distance standard?","1,300 ft beyond the threshold. Add 400 ft to the specified point. The entire allowance is on the far side of that point."],
  "fl8-09": ["A short-field briefing for a 2,550 lb NAV III 172S with 10° flaps calls for 51 KIAS until clear of trees. What needs correcting?","The chart uses 51 KIAS at liftoff. The climb target with 10° flaps is 56 KIAS until clear of obstacles. Check which point on the path each speed describes."],
  "fl8-10": ["Your short-field target is 800 ft down the runway. The private pilot standard allows touchdown on that point or up to 200 ft beyond it. How does a touchdown 780 ft down compare?","It’s 20 ft short. The window starts at 800 ft and runs through 1,000 ft because the 200 ft allowance applies only beyond the specified point."],
  "fl8-11": ["Why might a trainer lift off early on a soft-field takeoff, then settle back despite full power?","Ground effect reduces induced drag, so the airplane can lift off below a safe climb speed. Leaving ground effect too soon brings back that drag before the airplane has enough speed to climb."],
  "fl8-12": ["A pilot plans to put the nosewheel down immediately for steering after landing on soft turf. What would you brief instead?","Maintain direction and hold the nosewheel off while the elevator is effective, then lower it gently. Loading the nosewheel abruptly can make it dig into the turf."],
  "fl8-13": ["Your last retractable used one green gear light. What can you conclude from two greens in a trainer that requires three to confirm down and locked?","One gear leg remains unconfirmed. A faulty light and an unlocked gear can look alike. Maintain control and follow the airplane’s abnormal procedure."],
  "fl8-14": ["A strong tailwind will shorten your time on downwind. How would you plan the before-landing checks in a normal rectangular pattern?","Start early enough to finish the airplane’s checklist on downwind before turning base. That leaves more attention for traffic, alignment and airspeed on final."],
  "fl8-15": ["You divert from the coast to a mountain airport. Why review both the landing and go-around mixture procedures before reaching the pattern?","An overly rich mixture at high density altitude can cost power just when a go-around demands it. Check the airplane’s handbook for the setting in each phase under those conditions."],
  "fl8t-01": ["After landing in a steady right crosswind, a pilot centers the yoke when both mains are rolling. Why might the right wing rise despite a straight rollout?","Rudder can keep the nose straight while the wind lifts the upwind wing. Increase right aileron as speed falls because the slower airflow makes it less effective."],
  "fl8t-02": ["You’re floating past the planned touchdown area on a short runway with a clear go-around path. What’s your decision?","Go around promptly using the airplane’s procedure. Every second of float uses runway you counted on for braking. Forcing the nose down risks a bounce or a nosewheel landing."],
  "fl8t-03": ["On a private pilot short-field takeoff with a simulated obstacle, you reach 50 ft AGL. With a clear path, what should the next pitch change accomplish?","Transition smoothly toward VY, the speed for greatest height gain per minute. The simulated obstacle is clear. Follow the handbook’s sequence for flap retraction as the airplane accelerates."],
  "fl8t-04": ["A lighter airplane just departed a strip with tall, wet grass, but your takeoff chart covers dry grass only. What would justify using this runway?","You need reliable performance data for your airplane and the actual surface, with adequate margins. Wet grass can greatly increase wheel resistance. Delay or choose another runway if you can’t verify performance."],
  "fl8t-05": ["The nosewheel is light on a soft-field takeoff, but the mains still roll through the grass. What should happen to their load as speed builds?","As lift builds, the wings carry more of the weight. Less load on the wheels cuts rolling resistance and helps the airplane accelerate."],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["fl8/xwind","slip","Touchdown in a right crosswind",["fl8-04"]],
  ["wx1/lim","xwind","A 13 kt crosswind",["fl8-05"],{"wind":270,"kt":13,"personal":10}],
  ["fl8/stab","fieldprof","The approach stability check",["fl8-06"]],
  ["fl8/stab","fieldprof","Aiming point and touchdown",["fl8-07"],{"startStep":1}],
  ["fl8/stab","fieldprof","Normal landing touchdown standard",["fl8-08"],{"startStep":3}],
  ["vs1/table","worked","Short-field takeoff speed at 50 feet",["fl8-09"]],
  ["fl8/short","fieldprof","Short-field touchdown",["fl8-10"],{"phase":"ld","tech":"short","startStep":3}],
  ["gl3/ge","groundeffect","Liftoff in ground effect",["fl8-11"],{"initial":{"height":"tenth"}}],
  ["fl8/soft","fieldprof","Soft-field touchdown",["fl8-12"],{"phase":"ld","tech":"soft","startStep":3}],
  ["mn1/chk","mnemo","GUMPS",["fl8-13"],{"focus":"gumps","sets":["gumps"],"letter":"u"}],
  ["mn1/chk","mnemo","GUMPS",["fl8-15"],{"focus":"gumps","sets":["gumps"],"letter":"m"}],
  ["fl8/short","fieldprof","Why excess speed matters",["fl8t-02"],{"phase":"ld","tech":"short","startStep":2}],
  ["fl8/short","fieldprof","Just beyond the obstacle",["fl8t-03"],{"startStep":3}],
  ["fl8/soft","fieldprof","Soft-field takeoff and landing",["fl8t-05"]],
];

applyPractice({ comparisons, entries, situations }, rev);
