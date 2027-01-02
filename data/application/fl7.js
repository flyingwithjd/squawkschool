import rev from "../lessons/rev/fl7.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "fl7-01": ["In the 172SPHBUS-04 example, the limits are 175 RPM on either magneto and 50 RPM difference. Your drops are 90 and 160 RPM. How does the difference compare with its limit?","The difference exceeds its limit by 20 RPM",null,"Each drop is within 175 RPM, but 160 − 90 is 70 RPM. That’s 20 RPM over the allowed difference. Resolve the discrepancy before flight. Verify the limits in your airplane’s handbook.","172SPHBUS-04 §4"],
  "fl7-02": ["You passed your 500 ft stability check. At 250 ft a gust puts you high and fast, outside your agreed limits. What should you do?","Go around when the approach becomes unstable","Continue to the aiming point and check again","Passing the earlier check tells you how the approach looked then. Keep monitoring it all the way down and go around promptly when it becomes unstable.","AFH 9"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {
  "fl7-01": [{"label":"Margin (RPM)","value":20},{"label":"Difference vs. limit","value":"Over","options":["Over","Under"],"error":"Choose Over or Under."}],
};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "fl7-01": ["A 172S allows a 150 RPM drop per magneto and 50 RPM difference. The drops are 160 and 130 RPM. What should happen before takeoff?","Stay on the ground and have the discrepancy resolved. The drops differ by only 30 RPM, but the larger drop exceeds its own limit by 10 RPM. Both tests matter."],
  "fl7-02": ["At your approach stability check, airspeed is on target but you’re descending at 1,100 ft/min against a briefed maximum of 700 ft/min. What’s the call?","Go around now. You’re sinking 400 ft/min faster than briefed. Even with the right airspeed, a steep descent can leave too little room to arrest the sink before touchdown."],
  "fl7-03": ["In a steep left turn, your instructor holds a little right aileron. Why do you keep turning left?","The faster outside wing can produce extra lift. Slight right aileron checks the tendency to bank farther left. The bank you keep still tilts lift into the turn."],
  "fl7-04": ["A tailwind on base carries a trainer wide. Why is forcing the nose around with rudder and pulling dangerous even in a shallow bank?","Excess inside rudder creates a skid even in a shallow bank. Pulling can stall the wing while the airplane is yawing, setting up a spin. Go around if a normal turn won’t work."],
  "fl7-05": ["A student uses abrupt aileron to lift a low wing during a hand-flown stall. Why might that worsen the roll, and what comes first?","Reduce angle of attack first so the airflow can reattach. Deflecting the low wing’s aileron down can deepen its stall. Control yaw with rudder and roll level with coordinated controls as the wing recovers."],
  "fl7-06": ["In a simulated engine failure during a climb at altitude, a student holds the climb attitude to save height. Why change it immediately?","Without thrust, holding that attitude can quickly bring the wing near a stall. Lower the nose as needed to establish the published glide speed, then choose a reachable landing area."],
  "fl7-07": ["Circling a barn at 90 KTAS in a steady 20 kt south wind, how should bank compare heading north and south to hold the same radius?","Bank more steeply heading north. The tailwind gives 110 kt over the ground there, versus 70 kt heading south. More bank provides the extra turning force needed to hold that radius."],
  "fl7-08": ["A 172S taxis north, then east, in a southwest wind. How should the yoke position change between those two headings?","Start forward and right, then switch to forward and left. The wind moves from left rear to right rear. Keep the elevator down and turn away from the wind to lower the upwind aileron."],
  "fl7-09": ["In slow flight, easing the nose down restores target speed, but a sink develops. With power available, how would you regain level flight?","Add power to arrest the sink, adjust pitch for the target speed and stay coordinated. Pulling alone can increase induced drag and cost you the speed you just regained."],
  "fl7-10": ["A crosswind pushes a trainer right of centerline. In a planned forward slip approved for this configuration, which wing goes low and which way should the nose point?","Lower the left wing into the wind. Right rudder points the nose right of the ground track. That combination lets the pilot track the centerline while extra drag steepens the descent."],
  "fl7-11": ["After several short nights, you struggle to follow a familiar taxi route during the briefing. Would switching to a few trips around the pattern solve the problem?","Postpone the flight and tell your instructor what happened. Fatigue can build over several nights, and even one circuit needs close attention to traffic, calls and airspeed."],
  "fl7-12": ["On a 172 go-around with landing trim, the nose shoots up and swings left. Why would reaching for the trim wheel first cost precious time?","The angle of attack can rise toward a stall immediately. Use forward pressure as needed to control pitch and right rudder to check the yaw. Retrim once the attitude is under control."],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["gl2/ignition","magcheck","Compare two magneto limits",["fl7-01"],{"draft":{"fault":"limit","pos":"BOTH"}}],
  ["fl4/dec","worked","Airspeed outside the approach brief",["fl7-02"],{"initial":0}],
  ["fl10/other","worked","A skidding turn onto final",["fl7-04"],{"initial":0}],
  ["gl3/lift","aoa","Airflow beyond the stall angle",["fl7-05"],{"initial":{"angle":18}}],
  ["em1/fly","mnemo","Glide speed and a landing site",["fl7-06"],{"draft":{"bySet":{"abcde":{"open":[true,true]}}}}],
  ["fl6/point","groundref","Circling in a 20 kt south wind",["fl7-07"],{"draft":{"track":{"mode":"point","from":180,"kt":20,"u":0,"fly":false}}}],
  ["fl1/taxi","taxi-corner","Southwest wind through a taxi turn",["fl7-08"],{"draft":{"from":"SW","track":"0"}}],
  ["gl3/drag","experiment","How slow flight changes power required",["fl7-09"],{"initial":{"u":65}}],
  ["fl5/fwd","slip","Forward slip in a left crosswind",["fl7-10"],{"draft":{"slip":{"mode":"fwd","kt":-10}}}],
  ["gl17/stress","sleep-log","Sleep over several nights",["fl7-11"],{"initial":{"week":"short"}}],
  ["fl4/exec","leftturn","Go-around with landing trim",["fl7-12"],{"initial":{"mode":"trim"}}],
];

applyPractice({ comparisons, entries, situations }, rev);
