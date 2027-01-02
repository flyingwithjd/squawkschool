import rev from "../lessons/rev/ap1.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "ap1-01": {
    "19": "Compare 183° with the two nearest tens. It’s 3° from 180° and 7° from 190°. The closer one, 180°, gives you Runway 18.",
    "36": "Runway 36 would take you almost due north. Your landing direction of 183° is nearly south, so expect 18. You’d see 36 on approach from the other end.",
    "183": "The compass shows degrees. Runway numbers represent tens of degrees, so divide 183 by 10 and round 18.3 to 18. Add the zero back for a quick heading check."
  },
  "ap1-02": {
    "8": "Runway 8 would suggest 080°. Compare the gaps from 087°. You’re 7° from 080° but only 3° from 090°, so round up to Runway 9.",
    "87": "The compass gives you degrees. Runway numbers count tens of degrees. Round 087° to 090° first, then drop the final zero to get 9.",
    "27": "Face 087° and you’re looking almost due east, along Runway 9. Turn around and you’d face 267°, the direction marked 27."
  },
  "ap1-03": {
    "The runway’s true direction on the sectional": "True north and magnetic north can differ enough to change the number. Use the centerline’s magnetic direction as seen on approach. An alignment of 273° magnetic gives Runway 27.",
    "The bearing to the nearest navigation aid": "A nearby navigation aid could be off your wing. Look straight along the centerline in the landing direction and round its magnetic direction to the nearest ten degrees.",
    "The prevailing wind direction at the airport": "Wind helps you choose which end to use. Each end keeps its published number when the wind shifts because the number comes from the centerline’s magnetic direction."
  },
  "ap1-04": {
    "24": "A change of 10 runway numbers turns you only 100°. Picture Runway 14 pointing roughly southeast. Add 180° to 140° for the northwest direction, 320°, or Runway 32.",
    "31": "Check the difference between the two runway numbers. From 14 to 31 is only 17. Opposite ends differ by 18, so add 18 to 14 to get 32.",
    "34": "Going from 14 to 34 adds 20 runway numbers, or 200°. That’s 20° past a half turn. Back up two runway numbers to 32."
  },
  "ap1-05": {
    "027°, roughly north-northeast": "Put the zero after 27. The number counts tens of degrees, so the centerline leads about 270° magnetic, toward the west.",
    "090°, east": "Eastbound at 090° you’d see a 9 at your end of the pavement. Approaching 27 puts you on the same strip facing west, about 270° magnetic.",
    "180°, south": "Due south is 180°, the direction you’d expect on Runway 18. Continue another quarter turn clockwise on the compass to 270° for Runway 27."
  },
  "ap1-06": {
    "The number changes with the direction of the wind": "Wind can change which end you use. The choice between 18 and 19 comes from the centerline being exactly 5° from both 180° and 190°.",
    "The number depends on the tower’s operating hours": "The painted number still applies after the tower closes. At 185° the centerline is equally close to 180° and 190°, so check which number the airport publishes.",
    "Every runway can use two numbers in one direction": "You’ll use one published number for this direction. Here, 185° falls exactly midway between 180° and 190°. Even a degree either way would break the tie."
  },
  "ap1-07": {
    "The eastern strip, on your right": "From the south you’re flying north. Your right wing points east toward 36R. Look across to the western strip and confirm 36L on the pavement.",
    "Whichever strip is closest to the tower": "Picture the view through your windshield on final. The L refers to your left as you face north, which puts 36L west of its neighbor wherever the tower stands.",
    "Whichever strip has more available length": "Check length separately when planning the landing. The letter tells you where to look. Facing north, the western strip is on your left, even if it’s shorter."
  },
  "ap1-08": {
    "18L": "The number changes correctly to 18. Now face south. The strip that was on your left looking north lies on your right looking south, so look for 18R.",
    "16R": "The letter switches to R. For the number, reverse direction by 180°, or 18 runway numbers. Subtract 18 from 36 to get 18R.",
    "16L": "Picture the western strip of a north–south pair. Facing north it’s on your left. Facing south it’s on your right. A half turn changes 360° to 180°, so the other end is 18R."
  },
  "ap1-09": {
    "Both to your left": "With both runways to your left, you’re on the far right, lined up with 18R. On final for 18C, you’d have one runway on each side.",
    "Both to your right": "Look across the airport from left to right on final. If both other runways lie to your right, you’re lined up with 18L. Your clearance is for the middle one.",
    "Their position can vary": "A heading near 180° fits all three centerlines. Check for a runway on each side and the 18C marking. If you’re unsure on short final, go around and tell Tower."
  },
  "ap1-10": {
    "The airport elevation on the sectional": "Field elevation gives you height above sea level. For the local risk, match HS 2 on this airport’s diagram to its entry in the Chart Supplement’s airport diagrams section.",
    "The runway length table in your airplane handbook": "Your handbook helps you work out how much runway the airplane needs. Open the airport diagrams section of the Chart Supplement for this airport’s description of HS 2.",
    "The standard legend for all runway signs": "A legend helps decode a symbol anywhere. For the local story behind HS 2, open the Chart Supplement to the airport diagrams section and match the number to your airport."
  },
  "ap1-11": {
    "Use the sectional to find every taxiway along the route": "You need enough detail to pick out individual turns and runway crossings. Trace your clearance on the airport diagram and identify the hot spots and places you must stop.",
    "Follow the aircraft ahead until you reach the first crossing": "The pilot ahead may have permission to cross a runway where you must stop. Trace your own route on the diagram, brief each hot spot and confirm exactly which crossings Ground authorized."
  },
  "ap1-12": {
    "True degrees and mph": "Picture facing 240° magnetic. You’d feel the full 12 knots on your nose. Tower gives the direction the wind comes from and reports speed in knots.",
    "Magnetic degrees and mph": "You can compare 240° directly with a magnetic runway direction. Keep the speed in knots too. The “twelve” means 12 nautical miles per hour.",
    "True degrees and knots": "True north applies to the coded wind in a METAR. Tower has given you a magnetic direction, so compare 240° at 12 knots directly with the magnetic runway alignment."
  },
  "ap1-13": {
    "Runway 22": "Runway 22 shares that pavement, but facing 220° would put the nose southwest. At 040° you’re looking northeast along Runway 4. Check the painted number against your clearance.",
    "Runway 13": "Add a zero to 13 and you get about 130°, a quarter turn from the indicated 040°. A northeast heading fits Runway 4. Confirm the marking before takeoff.",
    "Runway 31": "Runway 31 leads northwest at about 310°. Your indicator is east of north at 040°, which matches Runway 4. Verify the runway and clearance before starting the roll."
  },
  "ap1-14": {
    "Normal rounding of the magnetic runway heading": "Rounding accounts for a few degrees. Runway 27 points roughly west, and 088° points east, close to Runway 9. Don’t start the roll. Alert Tower if operating and verify the runway, clearance and instruments.",
    "A difference between true and magnetic north": "Runway numbers and a properly set magnetic heading indicator use the same reference here. An indication near 090° suggests the opposite direction from 27. Hold off on takeoff and resolve the discrepancy with ATC if operating.",
    "The crab angle needed in a crosswind": "A crab offsets drift in flight. On the ground, this indication is nearly 180° from the expected heading. Don’t start the takeoff. Advise the tower if operating and check your alignment and instruments."
  },
  "ap1-15": {
    "9": "The pavement stays the same, but the pilot at the other end is looking west. That’s about 270° magnetic, so the number facing that pilot is 27.",
    "18": "Going from 9 to 18 changes direction only 90°. The other pilot faces a full 180° away, so add 18 runway numbers to 9 and you get 27.",
    "36": "Runway 36 would point north. Reverse the eastbound direction of Runway 9 and you’re looking west instead. Think 090° plus 180°, or 270° for Runway 27."
  },
  "ap1-16": {
    "Magnetic north": "Tower winds use magnetic north. The coded observation and forecast both use true north. Apply local variation before comparing either wind group with a magnetic runway direction.",
    "The active runway": "Changing the active runway could turn a headwind into a tailwind without changing the wind report. Both the METAR and TAF give the direction the wind comes from relative to true north.",
    "Grid north": "You can decode the wind without a chart grid. In either report, a wind group beginning with 270 gives you wind from 270° true, due west."
  },
  "ap1-17": {
    "Mostly headwind with some wind from the right": "Imagine 220° straight ahead on the heading indicator. The 210° mark sits just to the left. Wind from there gives you nearly 10 knots of headwind and a small left crosswind.",
    "Mostly tailwind with some wind from the left": "The wind report names where the air comes from. At 210° that’s only 10° left of your nose on 220°, so the wind is blowing almost straight at you.",
    "Mostly tailwind with some wind from the right": "A direct tailwind on 22 would come from 040°. Tower’s 210° puts the wind ahead and slightly left, giving you mostly headwind."
  },
  "ap1-18": {
    "9L": "Facing east gives you the 9. Now count neighbors. The middle strip still has one runway on each side, so look for 9C.",
    "7C": "Keep the C and check the turn. Reversing direction takes 180° off 270°, leaving 090°. That makes the other end 9C.",
    "7L": "Runway 7L suggests a left strip pointing about 070°. Reverse 27C and you face east at about 090°, still between the other two runways. Look for 9C."
  },
  "ap1-19": {
    "A confusing taxi intersection beside the ramp": "An HS circle or ellipse can warn you about an intersection on your taxi route. The arrival graphic shows how a similar-looking surface could draw you off the right approach.",
    "A temporary taxiway closure for repairs": "Check current NOTAMs for temporary closures. An arrival alert shows a mix-up you could make looking out the windshield, such as lining up with a parallel taxiway.",
    "A hold line set well back from a runway": "A hold line matters during ground movement. Read the HS note for the taxi risk. The arrival graphic helps you recognize the correct landing surface from the air."
  },
  "ap1-20": {
    "Brief the first turn and check crossings as you roll": "A runway could be just around that first turn. While stopped, trace the entire new route, identify each hold and check which crossings Ground actually cleared.",
    "Follow the old route to the same departure runway": "Two routes to the same runway can have different crossings. Start at your present position on the diagram, follow the new instructions and settle any doubts with Ground before moving.",
    "Check the moving map for crossing authorization": "The moving map can help locate your airplane. Crossing authority comes from ATC. Match each runway on the new route to a specific crossing clearance or plan to hold short."
  }
};

export default applyFeedback(notes, rev);
