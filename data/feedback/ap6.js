import rev from "../lessons/rev/ap6.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "ap6-01": {
    "The narrow tail": "Try a west wind. The narrow tail streams east, where the air is going. The wide mouth faces west, where the wind report says it’s coming from.",
    "Whichever side is nearest the runway": "Imagine the wind reversing while the runway stays put. The sock swings around so air still enters the wide opening. That end faces the reported wind direction.",
    "The tip of the tetrahedron beside it": "The tetrahedron points the way to land. To read the wind itself, look at the wide mouth of the sock. It faces into the oncoming air."
  },
  "ap6-02": {
    "The direction to turn on downwind": "Picture your airplane rolling from the broad end toward the tip. That’s the indicated landing direction. Check the pattern marker at your approach end to see which way to turn.",
    "The direction the wind is blowing toward": "The narrow tail of a windsock streams downwind. The narrow end of a tetrahedron points the way to land. The two tips can point in opposite directions."
  },
  "ap6-03": {
    "A windsock always points across the runway during a headwind": "A direct headwind on 27 would put the sock roughly parallel to the runway. Here the sock shows a wind at an angle, while someone may have set the tee for landings on 27.",
    "The tee represents the wind at pattern altitude": "Both devices sit in the surface wind. The tee can be set by hand to show Runway 27 in use, leaving the nearby sock to tell you about that wind.",
    "A wind tee shows the direction of traffic pattern turns": "Look to the L-shaped markers for turns. A tee next to a sock can be set to show landings on 27 even while the sock shows some crosswind."
  },
  "ap6-04": {
    "Full extension always means a direct crosswind": "A strong headwind can stretch the sock just as straight. Compare its angle with the runway for crosswind. An FAA standard sock can look fully extended at both 15 and 25 knots.",
    "Each visible stripe adds exactly 5 kt to the wind speed": "The stripes give you no exact speed scale. An FAA standard wind cone is designed to be straight at 15 knots. Once it’s straight, a stronger gust can look the same.",
    "Full extension shows the airport’s maximum permitted wind": "Fifteen knots describes how the standard sock is designed to respond. It sets no operating limit. A stronger wind may look identical, so check the current report and gusts."
  },
  "ap6-05": {
    "Northbound base, then a left turn onto final": "The short arm reaches north, so start north of the centerline and trace it toward the corner. You travel south on base. Turn right there to face west for 27.",
    "Southbound base, then a left turn onto final": "Facing south on base, a left turn would point you east, toward 090°. Runway 27 needs a westbound final. Turn right from south to face west.",
    "Westbound base, then a right turn onto final": "The long arm parallels Runway 27, so the westbound leg is final. Trace the short arm south from its free end to the corner. That’s base, followed by a right turn to final."
  },
  "ap6-06": {
    "Right": "Look for an approved signal or marking that calls for right traffic on your runway. There’s none here, so make left turns as you approach to land.",
    "Whichever keeps the crosswind on your left": "A wind shift might change which runway you favor. It doesn’t change the turn rule for that runway. With no right traffic indicated here, turn left.",
    "Whichever direction the airplane ahead chooses": "The pilot ahead might be flying the wrong pattern. Left turns apply here. If following the published pattern would put you in conflict, stay clear until you can join safely."
  },
  "ap6-07": {
    "The landing direction preferred for today’s wind": "Picture Runway 9–27. The pair would run east and west whichever end is favored. Use the markers for alignment, then check wind and traffic to decide which way to land.",
    "The pattern altitude at each end": "Think of the paired markers as a plan view of the runways. They show which way each strip runs. Look up the published pattern altitude separately in the Chart Supplement.",
    "Which runways are closed": "A pair can still line up with a closed runway. Use the markers to identify the runway axis and check the current NOTAMs for closures."
  },
  "ap6-08": {
    "Cleared for takeoff": "You’re on the ground, so look at how the green light behaves. Flashing clears you to taxi. It takes steady green for a takeoff clearance.",
    "Stop": "On the taxiway a steady red would mean stop. The flashing green authorizes taxi, but you still need a separate clearance to cross a runway.",
    "Return to start point": "Both signals flash, so check the color. White sends you back to your starting point. Green clears you to taxi without specifying a route."
  },
  "ap6-09": {
    "Treat the airport as unsafe and do not land": "A warning that the airport is unsafe would flash red. This light stays red, so keep circling, give way to other aircraft and watch for the tower’s next signal.",
    "Cleared to land": "For landing clearance you’d want a steady green aimed at you. The steady red keeps you in the air, circling and giving way to other traffic.",
    "Return for landing": "Flashing green would bring you back for landing. You’re already in the pattern and the red light is steady. Give way and keep circling."
  },
  "ap6-10": {
    "Yes. A flashing green clears you to land": "Think of the flashes as a call to return. Watch the tower for the next signal. Steady green aimed at your airplane clears you to land.",
    "Yes, once you have acknowledged the signal": "Your acknowledgment tells the controller you understood the request to return. Only the tower can give you the landing clearance. Look for the green to go steady.",
    "No. Leave the area because the airport is unsafe": "A flashing red warns you the airport is unsafe. The flashing green asks you to come back for landing and watch for a separate clearance, shown by steady green."
  },
  "ap6-11": {
    "Taxi clear of the runway in use": "Flashing red would direct you off the runway in use. White flashes tell you to return to the spot on the airport where you started taxiing.",
    "Proceed to the assigned runway": "Think back to where you released the brakes to start this taxi. Flashing white sends you back there, even if the runway was your original destination."
  },
  "ap6-12": {
    "Return for a landing": "To call you back for landing, tower would flash green alone. As soon as you see red alternating with green, treat the pair as a warning to exercise extreme caution.",
    "Give way and continue circling": "A steady red in flight means give way and keep circling. Alternating between red and green carries a broader warning. Exercise extreme caution whether airborne or on the ground.",
    "Stop and wait for a clearance": "Steady red is the stop signal on the ground. Here the colors alternate. Exercise extreme caution and remember that the green part gives you no new clearance."
  },
  "ap6-13": {
    "Stop where you are": "Stopping here would leave you on the runway in use. Steady red would call for a stop. The flashing red directs you to taxi clear of that runway.",
    "Keep taxiing to your original destination": "Your planned route could keep you on the very runway the tower needs clear. Respond to the red flashes by taxiing off the runway in use.",
    "Return to the starting point": "White flashes would send you back to your starting point. Red flashes while you’re on the runway tell you to taxi clear. Watch for further instructions."
  },
  "ap6-14": {
    "Blink the navigation lights": "Blinking the navigation lights works as a nighttime acknowledgment. On the ground in daylight, show the controller you understood by moving the ailerons or rudder.",
    "Key the transmitter three times": "The failed transmitter may send nothing when you press the button. Give the tower a visible reply on the taxiway by moving your ailerons or rudder."
  },
  "ap6-15": {
    "Cleared to taxi": "Flashing green clears an airplane on the ground to taxi. Here the green light is steady, so it clears you for takeoff. Verify it’s for you and check the runway and approach before moving.",
    "Return to the starting point": "The tower would flash white to send you back to your starting point. A steady green aimed at your airplane on the ground clears you for takeoff. Check for traffic before proceeding.",
    "Stop and hold position": "For a stop on the ground, look for steady red. The steady green directed at you here authorizes takeoff. Be sure of the signal and check the runway and final approach before entering."
  },
  "ap6-16": {
    "A landing clearance became a go-around instruction": "The first green flashed, so it called you back for landing. You still needed a clearance to touch down. The steady green on final supplies that clearance. Keep checking for traffic.",
    "Permission to taxi became a takeoff clearance": "Taxi and takeoff are the ground meanings. You’re still airborne for both signals. The flashes tell you to return for landing, and the change to steady green clears you to land."
  },
  "ap6-17": {
    "Give way to other aircraft and continue circling": "With steady red you’d keep circling and give way. The flashes change the message. The airport is unsafe, so do not land.",
    "Cleared to land": "Landing clearance would be steady green directed at your airplane. Flashing red warns of an unsafe airport. Do not land even if the runway looks empty.",
    "Exercise extreme caution": "Red alternating with green means exercise extreme caution. Here the tower is flashing red alone at you in flight. The airport is unsafe. Do not land."
  },
  "ap6-18": {
    "Blink the navigation lights": "Navigation lights are one way to answer at night. In daylight the tower can see your airplane bank, so rock the wings when it’s safe.",
    "Move the rudder": "Moving the rudder is a daylight acknowledgment while on the ground. Airborne in the pattern, keep flying safely and acknowledge by rocking your wings when able.",
    "Flash the landing light": "Save the landing light acknowledgment for a nighttime arrival. In this daylight pattern, rock your wings when safe and keep monitoring the tower on your working receiver."
  },
  "ap6-19": {
    "Final": "Final follows the long arm toward the circle, straight along the runway axis. The short arm brings you to that turn on base.",
    "Downwind": "On downwind you’re still flying parallel to the runway. Turn onto base and you’ll follow the short arm toward the corner, ready to turn final.",
    "Crosswind": "Both crosswind and base run perpendicular to the runway. Crosswind comes after departure. The short arm at the approach end leads into final, so it’s base."
  },
  "ap6-20": {
    "South on Runway 18": "On 18 you’d travel south with the windsock’s tail, giving you a tailwind. The wide opening points into the wind, toward the north. Face that way on 36 for a headwind.",
    "Both have a direct crosswind": "The sock lies parallel to the runway. A direct crosswind would stretch it across that line. Follow the sock from the tail to the wide mouth, facing north on 36 to land into the wind."
  },
  "fg49-1": {
    "Permanently closed": "You can still read 4 and 22, with crosses only at the ends. That suggests temporary closure. Permanent closure normally removes the numbers and repeats crosses every 1,000 feet.",
    "Open for takeoffs only": "Treat 4–22 as closed to takeoffs and landings. Crosses just at the ends suggest temporary closure. The diagram draws them in white, but the standard closure crosses are yellow. Check NOTAMs.",
    "Open, with a displaced threshold": "Compare the arrows leading to the threshold bars on 18–36. Those show displacement. The crosses beside 4 and 22 with both numbers still visible suggest temporary closure."
  },
  "fg49-2": {
    "The best runway for the current wind": "The markers stay in place when the wind changes. Once you’ve chosen a suitable runway, follow its short arm toward the corner, then the long arm toward the circle. That shows the turn from base to final.",
    "Permitted taxi directions on the apron": "Match each long arm to the runway it parallels. The shorter arm shows the direction you’ll come from on base. Together they show which way to turn onto final. Use the airport diagram for taxi routes."
  },
  "ap6t-01": {
    "The side of the pole where the windsock hangs": "The same west wind can favor 27 at two fields with opposite turns. Trace the pattern marker for the approach end of 27 and check the airport’s published information.",
    "The direction the airport beacon appears to rotate": "The beacon helps identify the airport. For turns, check the traffic pattern indicator at the approach end of 27 and the airport entry in the Chart Supplement."
  }
};

export default applyFeedback(notes, rev);
