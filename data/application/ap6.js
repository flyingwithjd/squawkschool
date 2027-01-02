import rev from "../lessons/rev/ap6.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "fg49-2": ["You’re landing north on 36. On the pattern indicator for that approach, the short arm extends west from the corner. Which turn takes you from base to final?","A left turn","A right turn","Start at the west tip. Fly east on base, then turn left to face north along the runway. Trace toward the corner, then toward the circle.","AIM 4-3-4"],
  "ap6-15": ["On the ground after landing with a failed radio, you stop clear of the runway. Tower directs a flashing green light at you. What does it mean?","Cleared to taxi","Cleared for takeoff","On the surface, flashing green means taxi. Steady green is the takeoff signal. Keep clear of runways and resolve any uncertainty before moving.","14 CFR 91.125 · AIM 4-3-13"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "ap6-01": ["The airport reports wind from the northwest. Which way should the narrow tail of a freely streaming windsock point?","Southeast. The wide mouth faces northwest into the reported wind. Air fills the sock and carries the narrow tail downwind in the opposite direction."],
  "ap6-02": ["A tetrahedron’s small end points east while the windsock’s tail streams northwest. What does each tell you?","The tetrahedron indicates an eastbound landing. The windsock’s tail points downwind, so the wind comes from the southeast. That puts some wind across the runway from the right."],
  "ap6-03": ["During a gust the windsock swings while the nearby wind tee stays aligned with the runway. Which gives a better clue to the wind shift?","Watch the windsock. Where both are installed together, the tee may be set by hand to show the runway in use. That could keep it fixed through a gust."],
  "ap6-04": ["The reported wind is 15 kt gusting to 24 kt. How much farther should a standard windsock extend in the gust?","It may look just as straight throughout. A standard wind cone is designed to extend fully at 15 kt, leaving no extra length to show the stronger gust."],
  "ap6-05": ["For southbound Runway 18, the segmented circle’s short arm extends west from the corner. Which way would you fly base and turn onto final?","Fly east on base, then turn right to face south. Trace the short arm from its free end toward the corner and follow the long arm toward the circle."],
  "ap6-06": ["At a Class G airport without an operating tower, approved markings show right traffic. Can a pilot landing a powered airplane keep a planned left pattern?","Make right turns in the landing pattern. Left is the default here, but approved markings requiring right turns take precedence for this runway."],
  "ap6-07": ["You see one pair of landing strip indicators running east and west outside a segmented circle. What can you sketch before learning the wind?","Draw an east-west runway. The paired markers show its alignment. You still need other information to choose a landing direction and determine which way the pattern turns."],
  "ap6-08": ["Tower directs a flashing green light at your airplane on Taxiway Alpha. If the route to parking crosses Runway 12, where must you stop?","Hold short of Runway 12. Flashing green on the ground clears you to taxi. Every runway crossing needs explicit authorization from ATC.","AIM 4-3-13, 4-3-18"],
  "ap6-09": ["Tower directs a steady red light at you on downwind with another airplane on base. How should you fit in with that traffic?","Give way to other aircraft and continue circling in the pattern. The steady red is a sequencing instruction. Flashing red would warn that the airport is unsafe."],
  "ap6-10": ["On final after a radio failure, you’ve acknowledged a flashing green tower signal. What’s still missing before you can land?","You still need landing clearance. The flashing green called you back for landing. Acknowledging it only confirms receipt. Watch for steady green and go around if you don’t get clearance.","AIM 4-3-13 · 14 CFR 91.125, 91.129(i) · AFH 9"],
  "ap6-11": ["You started taxiing at the fuel pumps and passed your hangar on the way out. Where does a flashing white tower signal send you?","Back to the fuel pumps. Flashing white on the ground means return to the point where you started, even if the airplane normally parks somewhere else."],
  "ap6-12": ["Tower alternates red and green at an arriving airplane, then gives the same signal to one holding short. How does the meaning change?","Both pilots should exercise extreme caution and look for a hazard. The warning has the same meaning on the ground and in flight. Neither pilot receives a clearance from it."],
  "ap6-13": ["An airplane is back-taxiing on the runway in use. What difference does it make whether the tower’s red signal flashes or stays steady?","Flashing red directs the pilot to taxi clear of the runway in use. Steady red tells a pilot on the ground to stop. Watch for the breaks between flashes."],
  "ap6-14": ["After landing with a failed transmitter in daylight, you’re stopped clear of the runway. How does the way you acknowledge tower change?","On the ground, the pilot signals by moving the ailerons or rudder. In flight, the pilot could rock the wings when safe. Both make the acknowledgment visible to tower.","AIM 4-2-13, 4-3-13"],
  "ap6-15": ["On an authorized departure without two-way radio, the pilot sees flashing green on the taxiway and steady green at the hold line. What did each signal authorize?","The flashes authorized taxi. The steady green cleared the airplane for takeoff. Both are ground signals here, so the change from flashing to steady matters."],
  "ap6-16": ["During a radio failure on final, your passenger says the tower showed green. What detail would distinguish landing clearance from a request to return?","Check whether the green aimed at your airplane was steady. Steady green in flight clears you to land. Flashing green means return for landing and keep watching for clearance."],
  "ap6-17": ["On final the tower’s steady green changes to flashing red, yet the runway looks empty. What should happen next?","Go around. Flashing red means the airport is unsafe for landing. It supersedes the earlier landing clearance even if you can’t see the hazard.","AIM 4-3-13 · 14 CFR 91.125 · AFH 9"],
  "ap6-18": ["An arriving airplane’s transmitter fails on downwind at night. How would the pilot acknowledge tower, and what changes in daylight?","At night the pilot blinks the landing or navigation lights. In daylight, rocking the wings when safe makes the acknowledgment visible to the tower."],
  "ap6-19": ["A pilot traces a segmented circle’s L from the circle outward and gets a left turn. What turn does arriving traffic actually make?","A right turn. Reverse the trace for landing. Follow the short arm toward the corner on base, then the long arm toward the circle on final."],
  "ap6-20": ["The windsock’s tail streams southwest at an empty field with no local runway preference. With 9 and 27 equally suitable, which offers a headwind component?","Runway 9. Wind from the northeast meets an eastbound airplane partly head-on and partly from the left. Landing west on 27 would put some wind behind you."],
  "fg49-1": ["Yesterday’s yellow crosses at both runway ends are gone, but the closure NOTAM is still in effect. Can you use the runway?","Treat the runway as closed. A temporary closure may have no visible markings. The missing crosses don’t cancel an active notice or establish that the runway has reopened."],
  "fg49-2": ["The short arms of both L-shaped markers for Runway 9/27 extend south. How do the turns onto final compare?","Both base legs run north toward their corners. Turn right to face east for 9 and left to face west for 27. Each L shows the turn for its own approach end."],
  "ap6t-01": ["Your sectional shows RP 27, but the wind now favors Runway 9. How does that entry affect the pattern for 9?","RP 27 identifies right traffic for Runway 27 only. Check the Chart Supplement and the indicator for the Runway 9 approach end separately. Wind helps choose the runway, but it can’t set the turns.","AIM 4-3-3, 4-3-4 · 14 CFR 91.126(b)"],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["ap6/seg","segcircle","A northwest wind",["ap6-01"],{"wind":315}],
  ["ap6/seg","segcircle","Compare the tetrahedron and windsock",["ap6-02"],{"wind":135,"initial":{"tetrahedron":true}}],
  ["ap6/seg","segcircle","A fully extended windsock",["ap6-04"],{"wind":270,"speed":15}],
  ["ap6/seg","segcircle","Trace a right turn on Runway 27",["ap6-05"],{"wind":270}],
  ["ap6/seg","segcircle","Compare the two traffic patterns",["ap6-06"],{"wind":270}],
  ["ap6/seg","segcircle","Runway alignment",["ap6-07"],{"wind":90}],
  ["ap6/gun","lightgun","Taxi clearance",["ap6-08"],{"draft":{"state":{"where":"ground","k":"fg"}}}],
  ["ap6/gun","lightgun","Steady red in flight",["ap6-09"],{"draft":{"state":{"where":"air","k":"sr"}}}],
  ["ap6/gun","lightgun","Return for landing",["ap6-10"],{"draft":{"state":{"where":"air","k":"fg"}}}],
  ["ap6/gun","lightgun","Flashing white on the ground",["ap6-11"],{"draft":{"state":{"where":"ground","k":"fw"}}}],
  ["ap6/gun","lightgun","Alternating red and green",["ap6-12"],{"draft":{"state":{"where":"air","k":"rg"}}}],
  ["ap6/gun","lightgun","Flashing red on the runway",["ap6-13"],{"draft":{"state":{"where":"ground","k":"fr"}}}],
  ["ap6/gun","lightgun","Acknowledge on the ground",["ap6-14"],{"draft":{"state":{"where":"ground","k":"fg"}}}],
  ["ap6/gun","lightgun","Steady green at the hold line",["ap6-15"],{"draft":{"state":{"where":"ground","k":"sg"}}}],
  ["ap6/gun","lightgun","Steady green on final",["ap6-16"],{"draft":{"state":{"where":"air","k":"sg"}}}],
  ["ap6/gun","lightgun","Flashing red in flight",["ap6-17"],{"draft":{"state":{"where":"air","k":"fr"}}}],
  ["ap6/seg","segcircle","Trace from base to final",["ap6-19"],{"wind":270}],
  ["ap6/seg","segcircle","A northeast wind",["ap6-20"],{"wind":45}],
  ["gl16/hf","worked","A runway closure without crosses",["fg49-1"],{"initial":2}],
  ["ap6/seg","segcircle","Traffic south of the runway",["fg49-2"],{"wind":90,"initial":{"field":"B"}}],
  ["ap6/seg","segcircle","Check both runway ends",["ap6t-01"],{"wind":90}],
];

applyPractice({ comparisons, entries, situations }, rev);
