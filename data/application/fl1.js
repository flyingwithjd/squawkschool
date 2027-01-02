import rev from "../lessons/rev/fl1.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "fl1-01": ["All the left-wing samples are clear, but the right-wing sample has a separate layer at the bottom. Can both results be genuine with the selector on BOTH?","Yes, contamination can collect at one low point","No, BOTH mixes the contents of the two tanks","BOTH selects fuel sources for the engine. It doesn’t blend every low point. Follow the checklist for contaminated fuel, resample all required drains and resolve the problem before flight."],
  "fl1-14": ["You offer your instructor the flight controls, but a radio call masks the reply. What should you do?","Keep flying and confirm the exchange aloud and visually","Relax your grip and look for the instructor’s control input","Keep flying, clarify and finish the agreed exchange. Check visually. A transfer needs confirmation from both pilots."],
  "fl1-05": ["You’re taxiing a 172S with wind from the right rear. Which control positions fit this quartering tailwind?","Right aileron down, elevator down","Right aileron up, elevator neutral","With a quartering tailwind, turn the yoke away from the wind and move it forward. Here that’s left and forward. Recheck the wind as you turn."],
  "fl1-10": ["The tachometer reads 1,800 RPM on BOTH and 1,670 on R. After returning to 1,800 on BOTH, you get 1,700 on L. What difference between drops belongs in your check?","30 RPM",null,"The right drop is 130 RPM and the left drop is 100. Their difference is 30. Check each drop and the difference against the limits for the airplane, and check for roughness."],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {
  "fl1-10": [{"label":"Difference (RPM)","value":30}],
};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "fl1-01": ["You ordered 100LL for a 172S. Dark flecks settle out of a blue sample at one drain. What does the color leave unresolved?","Verify the grade and treat the flecks as possible contamination. Sediment can collect at any low point. Check every drain as directed and stay grounded for maintenance if contamination persists."],
  "fl1-02": ["A round-gauge 172S has 5 US quarts on the dipstick. The plan changes to an extended flight. How far short is that reading?","Three US quarts. Five is the operating minimum. The extended-flight target is 8 on the dipstick. Follow the servicing instructions, recheck the level and secure the cap.","172SIM p. 4-10"],
  "fl1-03": ["A rental’s fuel receipt says “filled to the tabs,” but the gauges disagree. How would you settle the question before planning the flight?","Check the level against the tab in each tank and compare with both gauges. A receipt records a delivery but can’t rule out a leak since fueling. Resolve the discrepancy before departure."],
  "fl1-04": ["A bead of hydraulic fluid is forming on the right brake hose. Which way might the airplane pull under braking?","It could pull left. A leak can reduce pressure at the right caliper, leaving the left wheel braking harder. Have the leak resolved before taxi."],
  "fl1-05": ["Taxiing straight in a 172S with wind from about two o’clock, how can you keep the right wing down while following the centerline?","Turn the yoke right and keep the elevator neutral. Raising the right aileron reduces the wind’s tendency to lift that wing. Steer with the pedals."],
  "fl1-06": ["Wind reaches a taxiing 172S from about eight o’clock. The yoke is turned right but centered fore and aft. What still needs attention?","Push forward too. Right yoke lowers the left aileron. Lowering the elevator helps keep this quartering tailwind from getting under the tail and lifting it."],
  "fl1-07": ["Your first taxi turn is a long way off. When would you check for a weak right brake, and what if you find one?","Check each brake as soon as the airplane rolls slowly in a clear area. Uneven braking can cause a swerve. If braking is poor, stop, shut down immediately and resolve the problem."],
  "fl1-08": ["A gap opens behind the airplane ahead of you just before a blind corner on the ramp. How fast should you take the turn?","Slow before the turn so you can spot a hazard and stop within the clear space you can see. Extra speed in a tight turn increases side loads on the gear."],
  "fl1-09": ["As you taxi past parked airplanes, your tablet loses the airport diagram. How would you handle a search through several menus?","Keep scanning outside, side to side and near to far. Stop safely, clear of runways and traffic, before searching. A tug or person could emerge from behind a wing."],
  "fl1-10": ["A student uses the R reading to calculate the drop on L during a 172S magneto check. What starting point should both calculations use?","Use 1,800 RPM on BOTH before each selection. Returning to BOTH helps clear the plugs and restores the starting point. Comparing R and L directly gives only the difference between drops."],
  "fl1-11": ["From 1,800 RPM on BOTH, a 172S shows 1,690 on R and 1,620 on L. How do the drops compare with limits of 150 each and 50 apart?","The drops are 110 on R and 180 on L. The L drop exceeds 150 RPM, and the 70 RPM difference also exceeds 50. Resolve both findings before takeoff."],
  "fl1-12": ["A 172S holds 1,800 RPM when the switch moves from BOTH to R. Which magneto might still be firing when it shouldn’t?","The left magneto. Selecting R normally grounds the left. A broken ground lead could leave both firing. Advanced timing can also mask the drop. Resolve the abnormal check and treat the propeller as live.","172SPHAUS-04 p. 4-29 · AFH 2"],
  "fl1-13": ["A Nav III 172S passed its 1,800 RPM magneto check at 3,600 ft pressure altitude. What separate check establishes the takeoff mixture?","Above 3,000 ft pressure altitude, this procedure calls for leaning to maximum RPM at full throttle while stationary. The magneto check uses partial power, so it can’t show which mixture gives full takeoff power."],
  "fl1-14": ["Your instructor finishes demonstrating a turn and says, “You have the flight controls.” What should each of you say next?","Answer, “I have the flight controls.” Your instructor confirms, “You have the flight controls.” That last call and a visual check help both pilots agree on who’s flying."],
  "fl1-15": ["The rear seats in a U.S.-registered 172 have different buckles from the front seats. What should your restraint briefing cover for the adults in back?","Before takeoff, brief each passenger on fastening and releasing their own belt and shoulder harness. Even someone who can buckle up may need help finding the release."],
  "fl1-16": ["A round-gauge 172S run-up plan goes straight from checking the magnetos to checking idle. What would that skip?","Back on BOTH at 1,800 RPM, check vacuum, engine instruments, the ammeter and annunciators. Idle won’t show how those systems perform at run-up power. Check idle next, then set 1,000 RPM or less."],
  "fl1-17": ["During your turn, the instructor rests a hand on the yoke without saying anything. How would you handle that?","Keep flying and clarify who has control. A hand on the yoke might mean your instructor is just following along. Confirm any transfer aloud and visually."],
  "fl1-18": ["After preflight, the fueler adds just two gallons to the left tank of a 172S. How much of the fuel check needs repeating?","Recheck the quantity in each tank, grade, caps and vents. Sample every specified drain, including those under the fuselage. Even a small top-off can introduce contamination.","172SPHAUS-04 pp. 4-9, 4-10, 4-11"],
  "fl1-19": ["A 172S taxis north, then turns east. The wind stays out of the southeast. How should the yoke position change?","Northbound, wind from the right rear calls for left yoke and forward pressure. Eastbound, it’s from the right front. Turn the yoke right and neutralize the elevator. The upwind aileron now goes up."],
  "fl1-20": ["For this Nav III 172S the limits are 175 RPM per magneto and 50 between drops. If R drops 165 RPM, how small can L’s drop be?","A drop of 115 RPM is exactly 50 below 165. Anything smaller would put the two too far apart even though each individual drop is below 175 RPM."],
  "fl1-21": ["A warehouse now fills the field beyond your departure runway. What needs a fresh look in the briefing for engine failure just after liftoff?","Brief when you could land on the remaining runway and identify other reachable areas ahead with your instructor. Once you’ve lowered the nose to protect airspeed, you may have only seconds to decide.","AFH 2, 18 · ACS PA.II.F"],
  "fl1t-01": ["Your instructor plans to take over at 3,500 ft. You reach that altitude just as the intercom fails. Who’s flying?","You keep flying until you can positively confirm the handoff. The altitude tells you when you planned to transfer control. It can’t tell you whether your instructor has accepted."],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["gl2/refuel","samples","What settles in a sample",["fl1-01"],{"initial":{"kind":"dirt"}}],
  ["gl2/fuellim","fueltab","Gauge reading and actual fuel level",["fl1-03"],{"initial":{"level":"limit"}}],
  ["gl2/other","hydraulics","Brake lines and calipers",["fl1-04"],{"initial":{"brake":"left"}}],
  ["fl1/taxi","taxi-corner","Wind through a turn",["fl1-19"],{"start":"NW"}],
  ["fl1/taxi","worked","Holding short",["fl1-05"],{"initial":0}],
  ["fl1/taxi","taxi-corner","Wind from the left rear",["fl1-06"],{"start":"SW"}],
  ["gl2/ignition","magcheck","What the magneto check tells you",["fl1-10"]],
  ["fl1/run","runup-limits","Magneto drops",["fl1-11"]],
  ["gl2/ignition","magcheck","When engine speed stays steady",["fl1-12"],{"draft":{"fault":"nodrop"}}],
  ["gl16/sa","mnemo","Briefing passengers about restraints",["fl1-15"],{"focus":"safety","letter":"s"}],
  ["gl2/refuel","samples","Fuel checks after refueling",["fl1-18"],{"initial":{"kind":"normal"}}],
  ["fl1/run","worked","A different runway",["fl1-20"],{"initial":1}],
  ["gl9/eft","experiment","Height after a power loss",["fl1-21"]],
];

applyPractice({ comparisons, entries, situations }, rev);
