import rev from "../lessons/rev/ap3.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "ap3-01": {
    "The dashed side": "You’d meet the dashes first while leaving the runway. Coming the other way, stop before the solid lines. With the tower operating, wait for clearance to enter or cross.",
    "Between the two sets of lines": "Treat all four stripes as one boundary. If your nosewheel is between them, part of the airplane is already too far forward. Hold with even the propeller short of the first solid stripe."
  },
  "ap3-02": {
    "Cross after checking both approaches for traffic": "Check both approaches even with a clearance. Here Ground has only given you the route to 28. Stop before the solid lines for 19 and request permission to cross that runway.",
    "Read back the route again, then cross Runway 19": "Repeating “via Alpha” confirms the taxiway. You still need Ground to authorize the crossing of 19. Hold the whole airplane short and ask for that specific crossing."
  },
  "ap3-03": {
    "Just past the last rung of the ladder": "Past the last rung, your nose is already inside the area protecting the landing signal. Stop before the first line of the yellow ladder, leaving room for the propeller.",
    "At the four runway hold lines": "You’d have to cross the ILS boundary to reach the runway hold. An airplane can disturb the guidance signal that far from the runway. Keep the whole airplane short of the ladder.",
    "At the runway edge lights": "Edge lights show you the runway itself. The protected area around the ILS equipment begins sooner on this taxi route. Stop short of the ladder until ATC clears you to proceed."
  },
  "ap3-04": {
    "Wait for UNICOM to authorize the crossing": "UNICOM can pass along airport information but can’t clear you across. Check both approaches and the runway yourself. Make sure you have room to cross clear of aircraft, vehicles and people.",
    "Call again and cross if the frequency stays quiet": "A second call still won’t reach a pilot without a radio. Scan both approaches and the full runway for traffic, vehicles and people. Stay short until you have adequate separation."
  },
  "ap3-05": {
    "Clear once the main wheels pass": "Look at what’s behind the main wheels. The tail still occupies part of the protected area, so wait until the whole airplane is beyond the ladder before reporting clear.",
    "Clear if the localizer needle is centered": "A centered localizer needle on the ground can’t confirm reliable guidance for another aircraft on final. Your tail still overlaps the ladder, so the critical area remains occupied.",
    "Clear as soon as the nose passes": "The nose crosses first on the way out. Wait for the last part of the airplane to clear the marking. Here the tail still occupies the critical area."
  },
  "ap3-06": {
    "The dashed double edge along Bravo": "The dashed pair runs along Bravo beside pavement meant for aircraft. For the hold at Alpha, look across your path for one dashed yellow line and stop short of it.",
    "A dashed white roadway stripe": "White dashes divide lanes on a vehicle road. Your hold is the single yellow dashed line across Bravo. Keep the whole airplane behind it so traffic can pass on Alpha.",
    "Two solid yellow edge lines": "Two solid lines can separate a taxiway from its shoulder. To hold short of Alpha, find the single dashed yellow line across Bravo and stop before any part of the airplane crosses it."
  },
  "ap3-07": {
    "The end of usable pavement": "An edge marking runs along the side of a taxiway. These dashes flank the line under your nosewheel. Expect a runway hold within 150 ft and be ready to stop before the solid lines.",
    "A taxiway junction exactly 150 feet away": "The 150 ft is a maximum warning distance. The runway holding position could be much closer. Look for the four lines across your path now and check your clearance."
  },
  "ap3-08": {
    "Clearance is assured for both tips": "A parked airplane’s wing can reach over the taxiway while your nosewheel tracks the line perfectly. Check both tips and stop if there’s any doubt about the gap.",
    "Only the parked aircraft’s pilot must check": "The parked airplane could be empty. As the pilot moving past, you still need to judge the space your wings will sweep through. Stop if you can’t confirm clearance."
  },
  "ap3-09": {
    "A boundary with usable apron pavement": "An apron intended for aircraft can have a broken double yellow edge. Here both lines run solid, so keep your wheels on the taxiway side.",
    "An enhanced taxiway centerline": "An enhanced centerline has a solid line down the middle and dashes on both sides. Two solid lines together mark the edge. Stay off the pavement beyond them."
  },
  "ap3-10": {
    "The runway heading on the compass": "Even 36L could give you a perfect 360° heading. Find 36R with the other runway to your left. If you’re still unsure, go around and tell Tower.",
    "The longer of the two centerlines": "The longer runway could be on the left. Look for the strip on your right as you approach and confirm the 36R marking. If you’re uncertain, go around and tell Tower.",
    "The strip used by the airplane ahead": "Traffic on the other runway can draw your eye away from your assignment. Confirm the right strip and its 36R marking against your clearance. Go around if alignment is uncertain."
  },
  "ap3-11": {
    "Engine run-ups permitted near both runway ends": "A hot spot gives no permission to stop for a run-up. It warns of a potential conflict. Read the matching description in the Chart Supplement before you taxi through that junction.",
    "Frequent low-level wind shear on the departure path": "Look at the pavement where the taxiways meet. The hazard here is a possible collision or runway incursion on the ground. Trace where another aircraft might cross your route."
  },
  "ap3-12": {
    "On Runway 9, approaching Alpha": "Read the black panel first. Its yellow A puts you on Alpha. The red 9–27 warns that the holding position for that runway is ahead.",
    "Cleared across Runway 27 via Alpha": "The paint would look exactly the same if Ground had told you to hold short. You’re on Alpha approaching 9–27. With the tower operating, cross only with specific ATC clearance.",
    "On the ramp, turn right for Alpha": "A right turn onto Alpha would have a black arrow and letter on yellow. This yellow A on black confirms you’re already on Alpha, approaching the runway hold for 9–27."
  },
  "ap3-13": {
    "White": "A white dashed centerline helps you align for takeoff or landing on a runway. To taxi, look for a single solid yellow line along your assigned path.",
    "Blue": "Blue lights outline the taxiway edges. Bring your eyes back toward the middle of the pavement and look for one continuous yellow line.",
    "Green": "In poor visibility, a row of green lights can help you follow the taxiway centerline. Look between the lights for the solid yellow paint."
  },
  "ap3-14": {
    "The double lines mark a runway holding position": "A runway hold has two solid and two dashed lines across your path. This solid pair runs beside you, along the edge of a shoulder that may give way under a wheel.",
    "The shoulder is reserved for passing in one direction": "Smooth pavement can protect the edge from erosion yet lack the strength to carry an airplane. Stay inside the solid pair and ask for another route if traffic blocks the taxiway."
  },
  "ap3-15": {
    "One dashed line": "One dashed line across your path can be a hold for an intersecting taxiway. Look along your assigned route for the single continuous yellow centerline.",
    "Two solid lines": "Two continuous yellow lines alongside each other mark an edge, often next to a shoulder. The normal taxi path runs along one continuous yellow line.",
    "Two dashed lines": "A pair of dashes along the edge can border an apron. Follow the single solid line in the middle and check the turn against your taxi instructions."
  },
  "ap3-16": {
    "Follow the airplane ahead across": "The stop bar can come back on after the first airplane crosses. Stay behind the lit red bar and tell Ground. Wait for the lights to go out and confirm your own clearance.",
    "Proceed after reading back the clearance": "Your readback confirms what you heard. The red bar still blocks the crossing. Remain stopped and tell ATC about the conflict. Never cross a lit stop bar.",
    "Cross if the runway looks empty": "Traffic may be hard to see, especially in the low visibility these lights are designed for. Hold position and contact ATC. Cross only with the bar out, clearance confirmed and the way clear."
  },
  "ap3-17": {
    "Passing through the next runway crossing": "Even with a crossing clearance, you need to watch both approaches and the runway. Save the radio setup and diagram study for a safe stop clear of runways.",
    "Rolling slowly along a taxiway centerline": "At walking speed you can still miss a hold line while looking down. Find a safe place to stop clear of runways before you study the route and tune the radio.",
    "With the tail across the runway hold lines": "If you stop with the tail over the hold lines, part of the airplane is still inside the runway safety area. Finish clearing the runway and stop somewhere safe before studying the diagram."
  },
  "ap3-18": {
    "“Alpha, taxi up to Runway 18, Skyhawk 345.”": "“Taxi up to” names a destination. Ground needs to hear your stopping limit. Include “hold short of Runway 18” with Alpha and your call sign, Skyhawk 345.",
    "“Alpha, report reaching Runway 18, Skyhawk 345.”": "“Report reaching” promises a radio call. Ground needs confirmation now that you’ll stop. Read back “Alpha, hold short of Runway 18, Skyhawk 345.”",
    "“Alpha, traffic in sight on Runway 18, Skyhawk 345.”": "“Traffic in sight” leaves the stop unconfirmed. Ground needs to hear Skyhawk 345 acknowledge “hold short of Runway 18.” Even after the traffic passes, wait for ATC to release the hold."
  },
  "ap3-19": {
    "Continue to the next intersection to identify it": "The next intersection could be a runway crossing you weren’t expecting. You’re clear of runways now, so stop, describe the signs to Ground and ask for progressive taxi instructions.",
    "Follow the airplane ahead to the ramp": "The airplane ahead may be going to a different ramp by a different route. Stop here and ask Ground to guide you one turn at a time from your actual position.",
    "Reverse the route without checking with Ground": "Turning around could put you nose to nose with traffic following you. Stop clear of runways, tell Ground your position is uncertain and request step-by-step taxi instructions."
  },
  "ap3-20": {
    "The nearest ladder and ILS sign": "A ladder and ILS sign protect radio guidance. Your instruction protects the path of aircraft approaching Runway 15. Stop with the whole airplane short of the marking beside 15-APCH.",
    "The edge of the Runway 15 pavement": "This taxiway can pass under arriving aircraft without ever touching Runway 15. Keep your tail out of their flight path by holding before the marking at 15-APCH.",
    "The start of the touchdown zone": "Touchdown zone bars are on the runway beyond the threshold. Look on your taxiway for the red 15-APCH sign and stop before its marking to protect aircraft still on final."
  },
  "ap3r-01": {
    "Ask for the available distance and accept": "The distance helps a qualified pilot judge whether the airplane can stop in time. The FAA advises students to decline even with room to spare. Request the full length and wait for a revised clearance.",
    "Accept and read back the hold-short point": "A full readback follows an acceptance. As a student, decline the offer promptly so Tower can resequence traffic. Give your call sign and say “Unable land and hold short, request full length.”",
    "Accept subject to your instructor’s approval": "An instructor’s approval would still leave a student flying solo. The FAA advises students to decline LAHSO. Tell Tower you need the full runway and wait for a clearance you can accept."
  },
  "ap3r-02": {
    "Touchdown to crossing runway centerline": "The 2,800 ft includes the distance you fly past the threshold before touchdown. It ends at the hold-short point before the crossing runway’s centerline. Student pilots should decline LAHSO.",
    "Landing threshold to crossing runway centerline": "Start at the threshold, then stop measuring at the assigned hold-short point. The crossing runway’s centerline lies beyond that limit and traffic may be using it. Student pilots should decline LAHSO.",
    "Touchdown to hold-short point": "The airborne part counts too. Touch down 800 ft beyond the threshold and you’ve already used 800 of the 2,800 ft, leaving 2,000 ft to the hold-short point. Students should decline LAHSO."
  },
  "ap3r-03": {
    "Continue and ask to cross during rollout": "The controller may already have traffic headed through the intersection. You can still reject the landing after accepting LAHSO. Go around, keep clear of that traffic and tell Tower promptly.",
    "Aim short of the threshold to gain room": "The threshold marks the start of the landing area. A short touchdown could put you into obstacles or unusable pavement. Go around, maintain separation and advise Tower you can’t meet the limit.",
    "Land and alert ATC if braking falls short": "You already know on final that you can’t stop in time. Waiting until rollout leaves less room to avoid crossing traffic. Reject the landing now, stay clear of others and notify ATC promptly."
  },
  "fg64-1": {
    "Report clear once the nosewheel passes D": "Moving left toward D, you see solid lines first. You’re approaching a hold, so keep the whole airplane short until cleared across. Even on exit, the tail has to pass before you’re clear.",
    "Continue to the edge of the intersecting runway": "The protected area starts before you reach the intersecting pavement. Trace your route left to the first solid yellow line at D. Stop the entire airplane short of it unless ATC clears you across.",
    "Hold only when an airplane is on final": "An empty final leaves open the possibility of departing or crossing traffic. With the tower open, hold before the solids at D until ATC authorizes that crossing. Check for traffic too."
  },
  "fg64-2": {
    "Aircraft taking off from the apron": "Look beside the terminal at the dashed lane dividers between white edges. The two examples at C show roads across the apron, so watch for vehicles as you taxi.",
    "A ramp boundary requiring clearance": "Find the yellow solid and dashed pair just left of the white lines. That’s the movement area boundary. Both white patterns at C mark roads where vehicles can cross your path.",
    "A taxiway junction hold": "At E a single dashed yellow line marks a taxiway hold. At C the solid white edges and white zipper pattern both outline vehicle roads. Watch for crossing traffic."
  },
  "ap3t-01": {
    "When the nose points parallel to the runway": "Turning the nose tells you which way you’re taxiing. Your tail may still be inside the protected area. Continue clear of the marking with the whole airplane before calling clear.",
    "When the mains reach the double solid lines": "From the runway you pass the dashes first, then the solids. The tail still trails the main wheels. Check that the last part of the airplane is beyond the solid pair before reporting clear."
  },
  "ap3t-02": {
    "The area beyond the line has the same weight limit": "The dashes tell you the apron is meant for aircraft. They give no load rating. Check any weight restrictions for that pavement before taking your airplane onto it.",
    "You have permission to turn onto the apron at this point": "Aircraft can use the pavement on both sides, but the dashes say nothing about your assigned turn. Check the taxi route and get any needed authorization before leaving the taxiway."
  },
  "ap3t-03": {
    "“We can accept with maximum braking.”": "Your plan already needs 300 ft more than the 3,000 ft available. Counting on harder braking leaves the shortfall unresolved. Decline the hold and request the full length.",
    "“We can accept with 6,000 feet of runway.”": "The proposed hold divides that 6,000 ft runway in half. You need 3,300 ft and have only 3,000 ft before the limit. Say “Unable” and wait for a full-length landing clearance."
  }
};

export default applyFeedback(notes, rev);
