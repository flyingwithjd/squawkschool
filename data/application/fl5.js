import rev from "../lessons/rev/fl5.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "fl5-01": ["In a power-off approach at idle you lower the nose to lose extra height without adding drag. How might that affect the landing?","More airspeed and a longer float","Less airspeed and a shorter float","Trading height for speed can put you over the runway too fast. A planned slip increases drag, letting you lose height while managing speed.","AFH 9"],
  "fl5-03": ["A right crosswind is pushing you left during a practice forward slip. Which combination uses the upwind wing correctly?","Right wing low with left rudder","Left wing low with right rudder","The airplane slips toward the low wing. Slipping into the wind helps you stay on track while the nose is yawed away.","AFH 9"],
  "fl5-09": ["You’re considering a prolonged slip with little fuel in the tanks. Even with flaps up, which fuel-system risk does the NAV III 172S handbook describe?","Fuel can move away from an outlet and interrupt flow","Fuel can collect over an outlet and raise pump pressure","With little fuel, uncoordinated flight can uncover an outlet and starve the engine. Check the actual handbook’s fuel limits as well as its flap guidance. Plan a stable approach or go around.","AFH 9 · 172SPHBUS-04 pp. 7-45, 2-18, 4-43"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "fl5-01": ["A trainer without flaps is intentionally high on a practice approach. With slips approved and plenty of recovery room, how could you lose height at the planned speed?","A forward slip exposes more of the fuselage to the airflow. The extra drag steepens the descent while you use pitch to hold the target speed."],
  "fl5-02": ["In calm air, a trainer lowers its right wing in a forward slip on final. Where should the nose point as it tracks the centerline?","Left of the centerline. Left rudder yaws the nose away from the low wing. The bank and rudder together keep the airplane moving along the original path."],
  "fl5-03": ["You’re planning a forward slip to Runway 36 with a tower wind report of 270° at 8 kt. Which bank and rudder inputs fit?","As you face north, the wind comes from your left. Lower the left wing and use right rudder as needed. Slipping into the wind helps counter drift to the right."],
  "fl5-04": ["In a forward slip at idle, the descent rate is right but the nose has dropped and speed is building. How would you manage the speed?","Use elevator to restore the pitch attitude for the planned speed. Bank primarily sets the steepness of the slip. Cross-check airflow sound and control feel because indicated speed can be misleading."],
  "fl5-05": ["A trainer in a straight forward slip needs full left rudder to hold its track. At the same airspeed, what would more right bank do?","The airplane would start turning right. Even if the ailerons can steepen the bank, there’s no opposite rudder left to counter the added turning tendency."],
  "fl5-06": ["In practice, a trainer shows different indicated speeds in left and right slips despite similar attitudes, airflow sounds and control feel. What could explain that?","Air can meet the pitot tube or static ports differently in opposite slips. The resulting pressure error can shift indicated speed either way. Cross-check attitude, sound and feel before reacting."],
  "fl5-07": ["In a left crosswind, a forward slip brings you back to the glidepath with the nose still pointing right. How should the correction change for touchdown?","Ease out of the forward slip into a sideslip. Keep enough left bank to stop the drift and just enough right rudder to align the nose with the runway."],
  "fl5-08": ["A strong crosswind is within your limits, but a flaps-up landing would need too much runway. How would you plan the approach in a Nav III 172S?","Use the least flap that meets the field length requirement and favor the wing-low method for control. Choose another runway if you can’t meet both distance and control needs.","172SPHAUS-04 p. 4-47"],
  "fl5-09": ["Last week’s steep slip at 30° flaps felt smooth in a Nav III 172S. What could change after moving baggage aft within limits?","Moving the baggage changes the center of gravity. Above 20° of flap, some combinations of loading, airspeed and slip angle can cause a slight elevator oscillation in a steep slip.","172SPHAUS-04 p. 4-46"],
  "fl5-10": ["A private pilot examiner specifies a touchdown point 800 ft past the threshold for a forward slip landing. Where does the acceptable distance range begin and end?","From 800 through 1,200 ft past the threshold. You have 400 ft beyond the point and no allowance short. Proper pitch, centerline alignment and zero sideways drift still matter."],
  "fl5-11": ["A student sees opposite control inputs in both a landing sideslip and a skidding turn to final. Why is pulling in the skidding turn especially dangerous?","Excess inside rudder is already yawing the airplane. Pulling can raise the angle of attack to a stall, and the yaw can start a spin. Go around early if the turn runs wide."],
  "fl5-12": ["A pilot briefs a forward slip with low fuel and flaps extended, planning to hold speed by the needle alone. What concerns would you raise?","Fuel can shift away from an outlet. Flaps can change airflow over the tail and increase tail stall risk in some airplanes. Angled airflow can distort the airspeed reading, making speed control harder.","ACS PA.IV.M.R7 · AFH 9"],
  "fl5-13": ["Two airplanes track final with their noses angled off the runway, one in a crab and one in a forward slip. Which has extra fuselage drag, and why?","The slipping airplane does. Bank and opposite rudder expose the side of the fuselage to the airflow. In a coordinated crab, the air still comes nearly straight over the nose."],
  "fl5-14": ["In a crosswind a trainer tracks the centerline with its nose aligned, and the right main touches first. What correction and wind direction fit?","A wing-low sideslip with wind from the right. Right bank stops the leftward drift and left rudder keeps the nose aligned, leaving the right wheel lower."],
  "fl5-15": ["At idle in calm air, a trainer glides and then enters a forward slip at the same airspeed. How does distance covered per 100 ft lost change?","The forward slip covers less ground. Air striking the side of the fuselage increases drag. To keep the same speed, the airplane gives up height faster and follows a steeper path."],
  "fl5-16": ["A student wants more bank to steepen a practice forward slip but still has the throttle at approach power. What part of the demonstration was missed?","Power normally comes back to idle for this demonstration. Extra thrust offsets some of the drag you’re counting on to lose height. Follow the aircraft procedure and your instructor’s plan."],
  "fl5-17": ["In calm air the nose snaps into line and speed builds as a pilot exits a forward slip. How could the pilot smooth out that recovery?","Ease off the rudder while leveling the wings and restoring the normal glide attitude. Releasing rudder too quickly can start that sudden swing and let the airplane accelerate."],
  "fl5-18": ["A Nav III 172S has BOTH selected, one tank dry and the other a quarter full. Its handbook limits slips with one tank dry to 30 seconds. How would you assess a planned 40-second slip?","With one tank dry, this handbook limits slips or skids to 30 seconds. Even on BOTH, fuel can move away from the remaining tank’s outlet and interrupt flow to the engine."],
  "fl5-19": ["On final for Runway 18, you lowered the right wing into a direct crosswind for a forward slip. If you use Runway 36 in the same wind, which wing and rudder would you use?","The wind now comes from the left. Lower the left wing and use right rudder as needed. Reversing runway direction reverses which wing is upwind."],
  "fl5-20": ["In still air a pilot carries power through a forward slip and arrives high. At the same airspeed, bank and slip angle, how would idle change the path?","Expect a steeper descent and more height lost over the same distance. With less thrust offsetting drag, more of the energy has to come from giving up altitude."],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["fl5/fwd","slip","Managing height in a forward slip",["fl5-01","fl5-17"]],
  ["fl5/fwd","slip","Heading and track in a forward slip",["fl5-02"],{"draft":{"slip":{"mode":"fwd","kt":0}}}],
  ["fl5/fwd","slip","Slipping in a left crosswind",["fl5-03","fl5-19"],{"draft":{"slip":{"mode":"fwd","kt":-8}}}],
  ["fl5/fwd","slip","Lining up for touchdown",["fl5-07"],{"mode":"side"}],
  ["fl10/other","worked","A turn to final runs wide",["fl5-11"]],
  ["fl5/what","slip","How a slip differs from a crab",["fl5-13"],{"mode":"fwd"}],
  ["fl5/what","slip","Nose alignment in a crosswind",["fl5-14"],{"mode":"side"}],
  ["fl5/what","slip","Glidepath in a forward slip",["fl5-15"],{"draft":{"slip":{"mode":"fwd","kt":0}}}],
  ["gl2/fuellim","fuellim","A slip with little fuel left",["fl5-18"],{"draft":{"qL":8,"qR":0,"flight":"slip"}}],
];

applyPractice({ comparisons, entries, situations }, rev);
