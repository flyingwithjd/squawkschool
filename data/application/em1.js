import rev from "../lessons/rev/em1.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "em1-01": ["In the round-gauge 172S at 2,550 lb the engine quits immediately after liftoff. Flaps are up. Which airspeed is listed for this emergency?","70 KIAS","68 KIAS","Use the procedure for the phase of flight. The immediate after-takeoff checklist gives 70 KIAS with flaps up. The 68 KIAS maximum glide figure describes a different setup. Protect airspeed and land ahead as briefed.","172SIM §3"],
  "em1-03": ["You reject a takeoff in the round-gauge 172S after a loss of power on the roll. The throttle is at idle. Which comes next in the example checklist?","Apply brakes, then retract flaps","Retract flaps, then apply brakes","Keep directional control. The checklist calls for braking right after closing the throttle. Flap retraction follows. Don’t delay braking to reach for the flap switch.","172SIM §3"],
  "em1-18": ["You’re briefing an engine failure after liftoff. An instructor draws a 180° turn in still air with a radius of 500 ft. At rollout, how far to the side of the departure track would you be?","1,000 ft",null,"Draw half a circle. You end up a full diameter away, twice the radius. Turning back would take more room and height to realign. This sketch can’t tell you a safe turnback altitude. Brief reachable options ahead.","AFH 18"],
  "em1-14": ["After a restart at altitude in the round-gauge 172S, you switch off the auxiliary fuel pump as directed. Fuel flow immediately drops to zero. What does the checklist note tell you to do?","Turn the auxiliary pump back on","Leave it off and reselect BOTH","That immediate drop points to failure of the engine-driven pump. The checklist directs you to restore the auxiliary pump. Keep the airplane under control and a landing area within reach.","172SIM §3, 7"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {
  "em1-18": [{"label":"Offset (ft)","value":1000}],
};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "em1-01": ["A student labels 70 KIAS “maximum glide” for a 2,550 lb 172S in still air, flaps up and propeller windmilling. How would you correct that note?","Use 68 KIAS for maximum glide. With flaps up, 70 KIAS applies if the engine quits immediately after takeoff or when approaching to land without power."],
  "em1-02": ["In still air, a student wants to slow below best glide to reach a distant strip with more height left. How would that affect a steady glide?","The glide would steepen. Best glide covers the most distance per foot lost. Minimum sink buys time aloft, but you lose more height covering the same miles."],
  "em1-03": ["Your 172S engine cuts out and surges back while all three wheels are still on the runway. How do you begin the rejected takeoff?","Keep straight, bring the throttle to idle and apply the brakes. Closing the throttle reduces any remaining thrust so the brakes can slow the airplane on the runway available."],
  "em1-04": ["Power fails just after liftoff in a 172S with room to land and stop straight ahead. Should a student turn toward a longer runway abeam?","Lower the nose promptly to protect airspeed and use the runway ahead. Turning toward the longer pavement would spend height you need to line up and flare."],
  "em1-05": ["A 172S briefing calls for 65 KIAS if power fails immediately after liftoff with 10° of flap. What changes for a flaps-up departure?","Brief 70 KIAS with flaps up. The target depends on flap position. In either case, lower the nose promptly after a power loss and plan to land ahead."],
  "em1-06": ["A 172S loses power in cruise with RIGHT selected and no usable fuel in that wing. How does the restart checklist make fuel in the left tank available?","Check the shutoff fully in, then select BOTH. That opens a path from the left wing even with no usable fuel on the right. The auxiliary pump step follows."],
  "em1-07": ["At the ignition step of a 172S restart, the key is on BOTH but the propeller is motionless. What’s missing?","BOTH selects the magnetos. Only START engages the starter to crank a stopped engine. Use START here and follow the checklist’s throttle and mixture note while keeping the field in reach.","172SIM §§3, 7"],
  "em1-08": ["After a 172S restart, fuel flow vanished the instant the electric pump went off and returned when it came back on. What failure fits, and what now?","Suspect an engine-driven pump failure. Keep the auxiliary pump on to supply pressure, keep a landing option in reach and land as soon as practical for repairs."],
  "em1-09": ["A round-gauge 172S is gliding without power or signs of fire. Is it time for master OFF if you’re still unsure of clearing the trees?","Keep power available for the radio and electric flaps. The checklist puts flap selection first and calls for master OFF once you’re sure you can land."],
  "em1-10": ["A passenger suggests waiting until the 172S stops to release both the door latch and seat belt during a forced landing. How do their timings differ?","Unlatch the doors before touchdown in case impact bends a frame and jams a latch. Keep everyone belted through the stop to protect them during impact and rollout."],
  "em1-11": ["For a forced landing in a pasture, a 172S pilot wants all three tires down together to start braking. How should the wheels meet the ground?","Touch down slightly tail low so the main wheels take the initial load. Let the nosewheel settle and keep the airplane tracking straight as you brake."],
  "em1-12": ["You’re talking to Approach on 124.2 MHz and squawking 4523 when the engine fails. Which frequency and code should you use to declare distress?","Call Mayday on 124.2 and keep 4523 with altitude reporting unless directed otherwise. Approach already has contact. Without immediate ATC contact, squawk 7700 with altitude reporting if equipped and try 121.5 MHz."],
  "em1-13": ["A round-gauge 172S is braking straight ahead after an engine failure on the takeoff roll with 10° of flap. What sequence finishes the checklist?","Retract the flaps to put more weight on the tires for braking. As time permits, move the mixture to idle cutoff, switch off the ignition, then switch off the master."],
  "em1-14": ["In a round-gauge 172S, the glide is established toward a field and there’s time for a restart. Which fuel checks precede the mixture step?","Push the shutoff fully in, select BOTH, then turn on the auxiliary pump. That opens the common line, connects both tanks and supplies pressure. Set full rich if the engine still hasn’t restarted."],
  "em1-15": ["Power fails just after liftoff in a round-gauge 172S. If time allows, which shutdown steps come between establishing airspeed and selecting flaps?","Move the mixture to idle cutoff, pull the fuel shutoff to OFF, then switch off the ignition. That cuts fuel and spark while leaving power for flap selection. Keep flying toward the landing area."],
  "em1-16": ["Halfway through a Mayday call after losing power, you notice the airplane slowing below glide speed. What can wait?","Pause the call and adjust pitch to recover the published glide speed. Keep the landing site in reach. The rest of the message can wait until the airplane is under control."],
  "em1-17": ["At altitude after a power loss, you’re gliding away from the only suitable field in reach while troubleshooting. How would you change that plan?","Turn toward the field now. Each second takes away height while the distance back grows. Resume the checklist only if you can still fly a safe approach."],
  "em1-18": ["A simulated turnback ends with the heading reversed and the airplane descending parallel to the runway. Why hasn’t that demonstrated a safe return?","The airplane is still off the centerline. Realigning, reaching the runway and flaring take room and height. Students should plan to land ahead if power fails low on departure."],
  "em1-19": ["Tower changes your departure runway just before lineup. What part of your engine failure plan needs a fresh look?","Recheck where you could stop on the remaining runway and where you could land ahead as you climb. The new direction changes which obstacles, wind components and landing areas matter."],
  "em1-20": ["After a power loss in a round-gauge 172S, the propeller is turning and the tachometer still shows RPM. Why keep planning for a forced landing?","Airflow can turn the propeller and crankshaft together. The tachometer shows rotation even when the engine produces no useful power. Keep the landing site in reach.","172SIM §§3, 7"],
  "em1-21": ["A round-gauge 172S will inspect a pasture under power before a precautionary landing. How do airspeed and flaps compare on the inspection pass and final?","Both use 65 KIAS. Inspect the terrain and obstacles with 20° of flap. Retract at a safe altitude and airspeed after the pass. The final approach calls for 30°."],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["vs1/dial","vspeeds","Best glide on the airspeed indicator",["em1-01"],{"initial":{"focus":"vg"}}],
  ["gl3/drag","experiment","Best glide and minimum sink",["em1-02"],{"initial":{"u":100}}],
  ["gl2/fuellim","fuellim","Fuel left in one wing",["em1-06"],{"draft":{"qL":13.5,"qR":1.5,"sel":"RIGHT","flight":"level","edp":true,"aux":false}}],
  ["gl2/fuellim","fuellim","Which pump supplies pressure?",["em1-08"],{"draft":{"sel":"BOTH","flight":"level","edp":false,"aux":true}}],
  ["gl9/help","worked","Already in contact",["em1-12"],{"initial":0}],
  ["gl2/fuel","fuel3d","Follow the fuel from wing to cylinder",["em1-14"]],
  ["em1/fly","mnemo","Airspeed and the distress call",["em1-16"],{"draft":{"bySet":{"abcde":{"open":[true,false,false,true]}}}}],
  ["em1/fly","mnemo","The field and the checklist",["em1-17"],{"draft":{"bySet":{"abcde":{"open":[false,true,true]}}}}],
  ["gl9/eft","turn-cost","After reversing heading",["em1-18"],{"initial":{"turnStage":2}}],
];

applyPractice({ comparisons, entries, situations }, rev);
