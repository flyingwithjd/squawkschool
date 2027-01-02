import rev from "../lessons/rev/gl4.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "gl4-01": {
    "Upwind": "Upwind also runs parallel to the runway, in the same direction as landing. Reverse that direction for downwind. Landing west on 27? Expect to fly east on downwind.",
    "Base": "On base you’re already heading toward the extended centerline. One leg earlier, with the runway off your wing and your track opposite the landing direction, you’re on downwind.",
    "Crosswind": "Crosswind takes you away from the extended centerline after departure. Turn again to parallel the runway in the opposite direction from landing. That leg is downwind."
  },
  "gl4-02": {
    "Crosswind": "Both legs run at right angles to the runway. Crosswind takes you away from the centerline after takeoff. Base brings you back toward it after downwind.",
    "Final": "On final you’re already following the extended centerline toward the runway. You still have one more turn to line up, so you’re on base.",
    "Departure": "Departure takes you straight out along the centerline after takeoff. Here you’re approaching that line from the side, on the base leg that connects downwind to final."
  },
  "gl4-03": {
    "1,000 ft MSL": "At 1,000 ft MSL you’d be just 180 ft above this airport. Start with the field elevation and add the usual pattern height. That’s 820 + 1,000 = 1,820 ft MSL.",
    "2,320 ft MSL": "Subtract 820 from 2,320 and you get 1,500 ft above the field. You might find turbine traffic there. The usual light piston pattern is 500 ft lower, at 1,820 ft MSL here.",
    "1,520 ft MSL": "That puts you 700 ft above the field. In a 1,000 ft pattern you might be ready to turn crosswind at that height beyond the departure end. Downwind is another 300 ft up at 1,820 ft MSL."
  },
  "gl4-04": {
    "Immediately upon clearing the runway end": "You’ve met the distance cue. Check height too. At 450 ft you’re still 550 ft below pattern altitude. Climb another 250 ft to reach 700 ft AGL before considering the turn, traffic permitting.",
    "Only after climbing to 1,300 ft AGL": "Work down from pattern altitude. The FAA recommends waiting until you’re within 300 ft below it and beyond the departure end. Here 1,000 minus 300 gives 700 ft AGL. Check for traffic before turning."
  },
  "gl4-05": {
    "At midfield to keep the traffic in sight": "Keep watching the airplane on final while you hold pattern altitude. Descending at midfield could leave you low if you need to extend downwind. Wait until at least abeam the approach end.",
    "Only after rolling out on final": "Waiting all the way to final could leave a lot of height to lose in a short distance. Start assessing the descent abeam the approach end, allowing for extra distance behind the other airplane.",
    "Always before reaching the approach end": "If the approach end is still forward of your wing, you haven’t reached the usual descent point. Hold pattern altitude at least until you’re abeam it, and longer if spacing calls for it."
  },
  "gl4-06": {
    "Approach end directly off your wing": "Directly off the wing is the abeam point, a cue to consider descending. For the base turn, watch the approach end slide about halfway from your wing toward your tail. Allow for traffic and wind.",
    "Departure end about 45° ahead of your wing": "The departure end is your reference for the crosswind turn after takeoff. For base, look toward the approach end. When it’s about 45° behind your wing, check final and judge your spacing.",
    "Airport directly behind the tail": "Downwind runs beside the runway, so the field stays off to one side. Look diagonally back over your shoulder for the approach end, about 45° aft of the wing, and adjust for spacing."
  },
  "gl4-07": {
    "500 feet": "Even two 500 ft stretches together fall short of a quarter mile. Plan to roll out at least a quarter mile from the runway so you have time to check alignment and descent.",
    "100 feet": "Picture checking your speed, alignment and descent with just 100 ft of ground left before the runway. The diagram gives you at least a quarter mile on final after you finish turning.",
    "2 miles": "A longer final may suit the traffic or your airplane. The diagram gives a minimum of a quarter mile from rollout on final to the runway. Choose more room when you need it."
  },
  "gl4-08": {
    "Join downwind on a 45° while descending to pattern altitude": "Keep the 45° angle. Descending as you join could put you on top of someone hidden below. Level off at pattern altitude well clear of traffic before joining downwind abeam midfield.",
    "Join from above with a descending turn over the departure end": "A descending turn over the departure end can bring you into the path of climbing traffic. From this side, set up outside the pattern and join downwind level at pattern altitude on the midfield 45°.",
    "Join downwind abeam the approach end, 500 ft below the pattern": "Near the approach end, downwind traffic may start descending right toward you. Join earlier along downwind, abeam midfield, on a 45° angle at pattern altitude where others expect to see you."
  },
  "gl4-09": {
    "In a crowded pattern to avoid sequencing on the 45°": "A direct midfield entry can meet traffic on both downwind and the 45°. Use it only with light traffic, level at pattern altitude and able to yield to both streams. Stay clear when it’s crowded.",
    "From above pattern altitude while descending onto downwind": "Crossing high belongs to the overflight method, with descent well outside the pattern before returning on the 45°. A direct midfield entry stays level at pattern altitude with room to yield to downwind and entering traffic."
  },
  "gl4-10": {
    "Straight ahead or a 45° turn left": "Straight ahead works in either pattern. For a 45° exit, use the same direction you’d turn for crosswind. Here that’s right, once beyond the departure end at pattern altitude and clear of traffic.",
    "A 90° turn left across the departure path": "A 90° turn would take you perpendicular to the runway, and left is opposite this pattern. Check for traffic and exit straight out or turn just 45° to the right.",
    "A reversing turn back across midfield": "Turning back across midfield takes you toward the airport and possible arrivals. You’re already beyond the departure end at pattern altitude. Check for traffic and leave straight ahead or 45° right."
  },
  "gl4-11": {
    "Preferred when the pilot calls 10 miles out": "Calling 8 to 10 miles out helps others locate you. A pilot turning final may still miss you. The FAA discourages VFR straight-ins even when you announce and coordinate.",
    "Prohibited at every nontowered airport": "The FAA discourages straight-ins because two airplanes can reach final from different directions. It also tells pilots who choose one to announce about 8 to 10 miles out, coordinate and observe right-of-way rules.",
    "Required for faster single-engine traffic": "A faster single may need a larger pattern. Speed gives it no special priority on final. The FAA discourages VFR straight-ins because of the risk of meeting traffic turning in from base."
  },
  "gl4-12": {
    "Turn immediately to clear the runway for traffic landing behind you": "An early turn can put you across the path of someone already in the pattern. With no conflict demanding action, keep climbing straight ahead beyond the departure end and check traffic before turning.",
    "Turn toward the downwind": "Downwind runs back alongside the runway. To stay in the pattern, first fly straight beyond the departure end. Wait until you’re within 300 ft below pattern altitude and clear before turning crosswind.",
    "Turn 45° at 1,000 ft, even over the runway": "You could reach 1,000 ft with pavement still ahead. Continue straight beyond the departure end. For a 45° exit, also reach pattern altitude and check for traffic before turning in the pattern direction."
  },
  "gl4-13": {
    "Turn right unless an indicator shows left": "Start with left turns. Right traffic is the exception for a runway where approved lights or visual markings call for it. Check the specific runway, since opposite ends can have different patterns.",
    "Use either direction after a radio call": "A radio report helps other pilots find you. The direction comes from the rule and the airport’s indicators. Make left turns unless approved lights or markings require right turns for that runway."
  },
  "gl4-14": {
    "The greatest length of pavement": "Both runways have enough length here. Favor the one most nearly into the wind. At the same approach airspeed, a stronger headwind slows your progress over the ground.",
    "The shortest taxi to parking": "A shorter taxi saves time after landing. First consider the touchdown itself. With both runways suitable and no established traffic, favor the stronger headwind component to reduce touchdown groundspeed."
  },
  "gl4-15": {
    "Before descending through 1,000 ft AGL": "At 1,500 ft AGL you’re already within the height range of this rule, which extends through 2,500 ft AGL. Even if you stay level, establish two-way contact before coming within 4 NM.",
    "Before entering the downwind leg of the pattern": "You could be well inside 4 NM before joining downwind. At 1,500 ft AGL, call early enough to establish two-way contact with Tower while still more than 4 NM out."
  },
  "gl4-16": {
    "About 5 miles out": "At five miles, you’re already halfway in from the usual reporting point. Call about 10 miles out so others have time to locate you before you join the pattern.",
    "About 15 miles out": "You can listen earlier to build a picture of the traffic. For a routine arrival, the AIM table places the first inbound report about 10 miles from the airport."
  },
  "gl4-17": {
    "From reaching the hold line until liftoff": "An airplane could call base while you’re taxiing and be on short final by the time you reach the hold line. Listen from startup and keep listening as you depart.",
    "From the start of takeoff until turning crosswind": "The decision to enter the runway comes before the takeoff roll. Monitor from startup through taxi and departure, normally until 10 miles out unless local procedures or regulations call for a change."
  },
  "gl4-18": {
    "It keeps you outside the airport movement area": "The movement area includes taxiways as well as runways. Using the parallel taxiway keeps you off the landing surface for more of the trip, reducing the chance of meeting arriving traffic head-on.",
    "It eliminates the need to monitor other aircraft": "A pilot turning off the runway may be heading for your taxiway. Keep scanning and listening there. The parallel route reduces the time you spend on the runway in front of landing traffic."
  },
  "gl4-19": {
    "The other pilot, because you are on that pilot’s left": "Look from your seat first. Facing north, east is on your right. In a crossing between airplanes at the same altitude, you give way to the one on your right. Keep well clear.",
    "Whichever airplane is flying faster": "Speed matters for judging how soon you’ll meet. For these two converging airplanes, the deciding clue is direction. Facing north, you see the other airplane on your right, so you give way.",
    "Whichever pilot made the last radio call": "A traffic call can help both pilots spot each other. To decide who yields, picture east relative to your northbound course. The other airplane is on your right, so give way and stay well clear."
  },
  "gl4-20": {
    "Each pilot turns left": "If you go left and the other pilot follows the rule and goes right, you could both end up on the same side. Each pilot turns to their own right.",
    "Each pilot climbs straight ahead": "Two airplanes climbing together can still meet at the same height. A right turn by each pilot moves the airplanes toward opposite sides of the original flight path.",
    "Both pilots hold course": "Holding course leaves the two airplanes closing on each other. Both pilots have a duty to act. Each turns right and keeps the other airplane in sight."
  },
  "gl4-21": {
    "Pass well clear on the left": "The pilot ahead has priority. Even with plenty of room to the left, the overtaking rule specifies which way to go. Alter course to the right and pass well clear.",
    "Climb slightly and pass directly overhead": "A small climb can put the slower airplane directly under you and out of sight. Leave room to see it by moving to the right and passing well clear.",
    "Ask the slower airplane to move left": "The pilot ahead may never hear you and has the right of way. As the one catching up, you’re responsible for changing course to the right and passing well clear."
  },
  "gl4-22": {
    "Take the first spot because you’re flying lower": "The lower airplane generally has priority when two are coming in to land. You still can’t cut in front of or overtake someone already on final. Give them room.",
    "Turn ahead of the traffic after announcing on CTAF": "A position report helps the other pilot find you. It gives you no right to cut across final. Coordinate spacing and stay clear of the airplane already there, even though you’re lower.",
    "Compare approach speeds and land the slower airplane first": "Use approach speeds to judge how quickly a gap might close. Speed gives neither airplane priority here. Avoid turning ahead of or overtaking the airplane on final. Go around if spacing won’t work."
  },
  "gl4-23": {
    "Your 172": "You’d be on the favored side if another ordinary airplane were converging from the left. This time it’s a glider. Your powered 172 must give way and stay well clear.",
    "Whichever is on the right": "Check the aircraft categories before comparing sides. The right-side rule applies when the categories match. A glider converging with a powered airplane has priority from either side.",
    "Whichever is lower": "The lower-aircraft rule deals with aircraft approaching to land. These two are converging at the same height. The glider has priority over the powered 172."
  },
  "gl4-24": {
    "A balloon cruising nearby": "A balloon has priority over other categories in an ordinary converging encounter. Distress takes precedence over category, so even a balloon must give way to an aircraft in distress.",
    "A glider on downwind": "A glider has priority over powered aircraft when converging. Being on downwind adds no claim over someone in distress. Make room for the aircraft in trouble first.",
    "An airplane on final": "Final approach normally gives landing traffic priority, with limits. If an aircraft in distress needs the runway, even the pilot on final must give way to it."
  },
  "gl4-25": {
    "One continuous sweep without stopping to focus": "Try reading small print while your eyes sweep past it. Fine detail is easier to pick up when you pause. Shift 10° or less at a time and give each area at least a second.",
    "A fixed gaze with attention on peripheral motion": "A closing airplane may grow larger without moving across your view. Bring each area into the center of your daylight vision with shifts of 10° or less, pausing at least a second each time.",
    "Repeated checks of only the last reported bearing": "The reported bearing gives you a starting point. Traffic can move, and another airplane may be nearby. Scan the surrounding sky in steps of 10° or less, pausing at least a second in each area."
  },
  "gl4-26": {
    "The other airplane is traveling parallel at the same speed": "Two airplanes traveling side by side at the same speed would keep about the same separation. This one is getting bigger without shifting in your view. Treat that as a collision threat and act promptly to avoid it.",
    "Separation is increasing as the other airplane turns away": "An airplane opening the distance would tend to look smaller. This one grows while staying in the same spot. The range is closing on a steady bearing. Take evasive action without waiting for sideways movement."
  },
  "gl4-27": {
    "Other pilots may miss a target on a steady bearing": "You may look almost motionless to the other pilot, too. That’s a reason to stay alert even in clear air. If a target grows larger in one spot on the windshield, act promptly to avoid it.",
    "ATC may be unable to report every aircraft": "Allowing for gaps in traffic calls helps keep your eyes outside. The trap is relaxing because you can see for miles. With many arrivals heading for one runway, keep scanning and clear each turn."
  },
  "gl4x-01": {
    "VFR sectional chart": "A sectional can help you find the field and estimate the length of its longest runway. For individual runway lengths and widths, fuel types and local remarks, look up the airport in the Chart Supplement.",
    "Aeronautical Information Manual": "The AIM explains how pilots use airports across the country. To see what’s available at this particular field, read its Chart Supplement entry and check current NOTAMs for changes."
  },
  "gl4x-02": {
    "The sectional chart": "A runway can close this afternoon and still appear on a current sectional. Check the airport’s NOTAMs and compare the closure dates and times with your arrival and departure.",
    "The POH": "The POH helps you work out how much runway the airplane needs. First check current NOTAMs to see which runways will actually be open when you arrive.",
    "The Chart Supplement legend": "The legend helps you decode an airport entry. For changes since publication, pull up the airport’s NOTAMs and check which runway and which hours the closure covers."
  },
  "gl4x-03": {
    "That you’re requesting a taxi route via Bravo": "Listen for the word before Bravo. “Via Bravo” describes a route. “Information Bravo” identifies the ATIS you copied, so Tower knows you may have missed changes in Charlie.",
    "That you have the new message including Charlie": "Charlie replaced Bravo. Reporting Bravo tells the controller exactly where your information stops. Saying Charlie without hearing it could lead Tower to leave out an update you need.",
    "That you want clearance to enter Class B": "Here Bravo is the label on the airport broadcast you heard. It tells Tower you have an earlier update. A Class B entry request is separate and entry requires an explicit clearance."
  },
  "gl4x-04": {
    "The complete ATIS and assigned squawk code": "Use the ATIS letter to confirm the full broadcast. “Have numbers” covers just wind, runway and altimeter setting. An assigned transponder code is a separate ATC instruction.",
    "Departure frequency, runway and taxi route": "The runway belongs on that list. Pair it with the wind and altimeter setting. Ground can still give you a taxi route and ATC can assign a departure frequency separately.",
    "Wind, ceiling and visibility": "Wind is one of the three. Add the runway and altimeter setting. A pilot can have all three and still need to check the ceiling and visibility."
  },
  "gl4x-05": {
    "Call the nearest tower to request landing clearance": "The nearby tower controls its own airport. At this field, listen on the published CTAF and announce where you are and what you plan to do. Look for traffic even if nobody answers.",
    "Monitor guard instead of the local frequency": "Guard is an emergency frequency. The field’s CTAF is where you can hear routine pattern calls. Monitor it and give your own position and intentions so others know where to look.",
    "Call only after you hear another aircraft transmit": "Two pilots waiting for someone else to speak could fly right into the same pattern. Listen and make your own CTAF calls. Keep looking for aircraft that may have no radio."
  },
  "gl4x-06": {
    "7600": "ATC deliberately ended the service. That’s different from losing two-way radio contact, which 7600 signals. Set 1200 for this Skyhawk’s routine VFR flight and leave altitude reporting on.",
    "7700": "Selecting 7700 could trigger an emergency alert during a routine change. “Squawk VFR” here means return to 1200 with altitude reporting enabled.",
    "7500": "A 7500 return alerts ATC to possible unlawful interference. The Skyhawk is simply leaving flight following. Select 1200 and keep reporting altitude."
  },
  "gl4x-07": {
    "Each time you change a code": "Setting the assigned digits changes the code ATC receives. IDENT briefly highlights your target so a controller can pick it out. Press it only when asked.",
    "As soon as you change frequency": "A handoff changes who you’re talking to. Check in on the new frequency and wait for a specific IDENT request before you highlight your target on the controller’s display.",
    "When you first see the airport": "Seeing the airport is something you can report by voice. IDENT helps the controller pick out your airplane on a display. Use it only at ATC’s request."
  },
  "gl4x-08": {
    "Start with the thousands knob, passing through 7700": "Even a brief 7700 can send an emergency indication. Change the second digit first, from 7 to 2. Once you see 2200, changing the first digit to 7 gives the assigned 7200.",
    "Start with the thousands knob and press IDENT": "IDENT highlights a reply and should be used only on ATC request. It won’t prevent an emergency indication. Set the hundreds digit first to reach 2200, then change the thousands digit for 7200.",
    "Set 7600 temporarily while changing codes": "ATC can read 7600 as a communications failure. Keep the first digit at 2 while changing the second to 2. From 2200, set the first digit to 7 and verify 7200."
  },
  "gl4x-09": {
    "Directly over the nose": "Straight over the nose works when heading and track match. ATC’s twelve o’clock follows your northbound track. With the nose pointed 10° right, start about 10° left of it and widen your scan.",
    "About 20° right of the nose": "Picture the track at 360° and the nose at 010°. Twelve o’clock on the controller’s display lies along 360°. Look back toward north, 10° left of the nose, then scan around it.",
    "About 10° right of the nose": "The nose already points right of the track. Looking farther right takes you away from the direction ATC calls twelve o’clock. Look 10° left of the nose first, then scan the surrounding area."
  },
  "gl4x-10": {
    "The controller sees every airplane nearby": "A low airplane behind a ridge can disappear from radar, and a busy controller may miss a chance to call traffic. Keep searching outside even when the frequency goes quiet.",
    "The controller has cleared you into Class B": "Flight following provides traffic advisories as conditions permit. Stay outside Class B until you receive an explicit entry clearance. Keep scanning even when ATC has no traffic to report."
  },
  "gl4x-11": {
    "“Runway Two Seven via Alpha, holding at the runway crossing”": "“The runway crossing” leaves Ground guessing which one you mean. After “Runway Two Seven via Alpha,” say “hold short of Runway One Eight” so a wrong number would be easy to catch.",
    "“Runway One Eight via Alpha, hold short of Runway Two Seven”": "The two runways have traded places in that readback. Your destination is Runway Two Seven via Alpha. The limit on how far you can taxi is “hold short of Runway One Eight.”",
    "“Runway Two Seven via Alpha, cross Runway One Eight”": "“Cross” reverses the instruction. Read back “Runway Two Seven via Alpha, hold short of Runway One Eight.” Keep the whole airplane behind the hold marking on Alpha until Ground clears you across."
  },
  "gl4x-12": {
    "Take off once departing traffic lifts off": "Seeing the other airplane lift off tells you where it is. Only Tower can clear your takeoff here. Check for conflicts, line up on 27 and wait for your own takeoff clearance.",
    "Move to the runway hold line and stop short": "Holding short keeps you off the runway. “Line up” authorizes entry. After checking the runway and approaches for traffic, align on 27. “Wait” keeps you from starting the takeoff roll.",
    "Cross Runway 27 and exit on the far side": "Crossing would take you across the centerline and off the other side. Check for traffic, enter 27, turn to face the departure direction and wait for a separate takeoff clearance."
  },
  "gl4x-13": {
    "Follow the preceding airplane and confirm at the next turn": "The airplane ahead may have permission to cross a runway where you must stop. Since you’re clear of runways, stop safely now. Tell Ground you’re unsure of your position and ask for progressive taxi.",
    "Taxi to the next intersection to look for a location sign": "That next intersection might already be beyond your clearance limit. Stop safely clear of runways and tell Ground what signs you can see. Request progressive taxi for directions one turn at a time."
  },
  "gl4x-14": {
    "While crossing a runway with an explicit clearance": "Permission to cross still leaves you responsible for watching the runway. Keep your attention outside through the crossing. Save the check for a safe stop clear of runways and traffic.",
    "As you roll slowly toward a taxiway intersection": "Even at a crawl, the intersection keeps getting closer while you look down. Find a safe place to stop away from crossings and other traffic before doing the check.",
    "While following another airplane on a straight taxiway": "The airplane ahead could slow or stop while you’re looking down, even on a straight taxiway. Wait until you’re safely stopped clear of runways and other traffic before doing the check."
  },
  "gl4x-15": {
    "Accept, then request a different route after turning": "Your wingtip could reach an obstacle during that first turn. Stay clear of the narrow taxiway and tell Ground “unable” while there’s still room to arrange a different route.",
    "Choose a wider taxiway and advise Ground on arrival": "Ground may already have someone else on that wider route. Keep clear, explain why you can’t use the assigned taxiway and get amended instructions before taking another one.",
    "Wait for another pilot to take that route first": "An airplane that fits may have a shorter wingspan or a different turning radius. You already know yours needs more room. Stay clear and ask Ground for a route you can use."
  },
  "gl4c-01": {
    "Notice to Air Missions": "You may still see “Notice to Air Missions” in study material. In February 2025 the FAA changed the name back to “Notice to Airmen,” the wording used in Order 7930.2U.",
    "Notice of Airspace Management": "Think of who needs the warning. A pilot needs to know about a closed taxiway just as much as an airspace change. The FAA order calls it a Notice to Airmen."
  },
  "gl4c-02": {
    "It requires a new airport diagram before each departure": "Even a freshly printed diagram could show a runway that closed this morning. The rule calls for learning all available information about this flight, including current notices that affect your plan.",
    "It limits the preflight check to weather on local flights": "Even for a local flight, §91.103 specifically includes runway lengths and takeoff and landing distance information. Check what’s available today. A closure could change the runway you can use.",
    "It lets recent experience replace the notice check": "Yesterday’s landing tells you the runway was usable then. You still need all available information for today’s flight. Check current notices against your route and the times you plan to use the airport."
  },
  "gl4c-03": {
    "Use Runway 27 because only 9 is closed": "Runways 9 and 27 are opposite directions on the same pavement. The notice names both. At 0045 UTC both are closed, so find a suitable open runway or use another airport.",
    "Use either end because the start date has passed": "Read across midnight. From 0045 to the listed end at 0130 UTC there are still 45 minutes of closure left. For that arrival, plan on a different usable runway or airport.",
    "Use 9 if the runway lights are still operating": "Lights can help you find the pavement, but they can’t cancel a closure. At 0045 UTC the notice still covers both ends of 9/27. Check wind and performance for a suitable alternative."
  },
  "gl4c-04": {
    "The pilot is declaring a general emergency": "7700 is the general emergency code. Selecting 7600 signals a specific problem with two-way radio communication. The pilot may be unable to hear calls or to answer them.",
    "The aircraft is being hijacked": "7500 alerts ATC to unlawful interference such as a hijacking. With 7600 the pilot is reporting lost two-way radio communication, so an ordinary voice exchange may be impossible.",
    "The altitude encoder has failed": "An encoder failure affects the pressure altitude sent to ATC. The pilot could still talk by radio. Selecting 7600 signals that two-way voice communication has been lost."
  },
  "gl4c-05": {
    "A flashing green light as you cross the threshold": "Flashing green means return for landing, even near the threshold. Stay in at least basic VFR conditions, keep the tower in sight and get landing clearance. A steady green directed at you gives that clearance.",
    "A gap in the pattern after you’ve set the code": "A gap helps with spacing and 7600 alerts ATC to the radio failure. Neither clears you to land. With basic VFR conditions and the tower still in sight, look for a steady green directed at you."
  },
  "gl4c-06": {
    "Return for landing": "Watch whether the light blinks. Flashing green brings you back for landing. When Tower directs a steady green at you in flight, you have landing clearance.",
    "Give way and continue circling": "It’s steady red that tells an airborne pilot to give way and keep circling. The light here is steady green. Tower is clearing you to land.",
    "Airport unsafe, do not land": "Tower uses flashing red to warn an airborne pilot that the airport is unsafe. A steady green signal directed at you in flight gives you clearance to land."
  },
  "gl4c-07": {
    "From an automatic coded reply": "A coded reply takes a working transponder. Primary radar can still get an echo when some of the energy it sends out bounces off the airplane and returns to the antenna.",
    "From a broadcast GPS position": "Sending a GPS position would take transmitting equipment such as ADS-B Out. Primary radar can locate the airplane from the direction of the antenna and the time its own pulse takes to bounce back."
  },
  "gl4c-08": {
    "The pilot switched from an assigned code to 1200": "Switching to 1200 changes the code a beacon receiver sees. Primary radar can still get an echo until something like the valley ridge gets between the antenna and the airplane.",
    "The aircraft’s Mode C encoder stopped working": "A failed Mode C encoder can cost ATC the altitude report while leaving the primary echo intact. As the airplane descends behind a ridge, the terrain can block that echo.",
    "The pilot stopped transmitting on the radio": "An airplane can reflect a radar pulse in complete radio silence. Picture a straight line from the radar site to the descending airplane. The ridge can cut across that line."
  },
  "gl4c-09": {
    "An echo reflected from the airplane’s skin": "An echo sends some of the original energy back to primary radar. In secondary radar the airplane’s transponder receives the question and generates a separate coded answer.",
    "A periodic position broadcast from ADS-B Out": "ADS-B Out sends position updates about once a second on its own. Look for a response triggered by the ground station. That’s the transponder’s coded reply to secondary radar.",
    "A pilot report on the approach frequency": "A pilot can report a position to Approach by voice. A radar interrogation gets an automatic answer from the transponder, even while the pilot is silent."
  },
  "gl4c-10": {
    "The four-digit squawk code": "The code is still coming back in Mode A replies. The encoder supplies pressure altitude for Mode C, so the site can keep receiving your four digits while losing your altitude report.",
    "The time of each Mode A reply": "The ground station can still time the arriving Mode A replies. What it loses is the pressure altitude the encoder normally supplies for Mode C reporting.",
    "The bearing of received replies": "The radar antenna can still distinguish the direction of the replies it receives. The missing measurement comes from the airplane’s Mode C encoder, which reports pressure altitude in 100 ft steps."
  },
  "gl4c-11": {
    "Broadcast your plan and wait for any objections": "Another pilot could be on a different frequency or flying without a radio. Look around before you bank, then use clearing turns to see past the wings and windshield posts.",
    "Climb without turning and check the traffic display": "Climbing can hide more sky behind the nose, and a display can miss a nearby airplane. Scan outside, clear each turn and use the changing view to search blind spots.",
    "Scan only the airspace ahead at your present altitude": "An airplane above or behind you could be headed for the same space. Scan above, below and behind, then look before each gentle clearing turn to uncover the areas your airplane hides."
  },
  "gl4c-12": {
    "Scan the runway only in your intended takeoff direction": "Looking toward the departure end could leave an airplane on short final out of sight. Scan both runway directions and both approaches before entering. Stay clear and tell Tower about any conflict.",
    "Look only for the traffic named in the last radio call": "Recognizing the airplane Tower mentioned accounts for one aircraft. Someone else could have entered by mistake. Check both runway directions and the final approach paths before rolling onto the pavement.",
    "Confirm the traffic display shows no targets at your altitude": "An airplane about to land may still be above you, and some traffic never appears on the display. Look both ways along the runway and scan the approaches before you enter."
  },
  "gl4c-13": {
    "Briefly raise the left wing and look underneath it": "Lifting the wing lets you look under a high wing. Here the left wing is below your eyes. When safe, briefly lower it to open your view over it before turning left.",
    "Keep both wings level and scan straight ahead": "Looking straight ahead leaves the same patch of sky hidden where you plan to turn. If safe, dip the low left wing briefly and look over it into that space.",
    "Start a steep bank and check once established": "A steep bank commits you to a turn into airspace you haven’t checked. First scan around you, briefly lower the left wing when safe, and look into the turn before continuing."
  },
  "gl4c-15": {
    "Mode C increases the strength of the reflection": "Mode C adds pressure altitude to the information available to ATC. The stronger signal comes from the transponder transmitting its own reply, even when rain makes the airplane’s reflection hard to see.",
    "The radar uses the pilot’s radio as a beacon": "The beacon system can work while the pilot is quiet on the radio. A separate transmitter in the transponder answers radar interrogations with a stronger signal than the weak echo.",
    "The assigned code filters out weather echoes": "The assigned code helps ATC identify the target. You can still get weather echoes. What stands out against them is the transponder’s own transmitted reply to the ground station."
  },
  "gl4c-16": {
    "Start the maneuver because the screen shows no conflict": "A nearby airplane without transmitting equipment may never show up on your screen. Delay the maneuver, ask your passenger to point it out and search outside until you can safely clear the area.",
    "Treat the report as valid only after a radio call": "The other pilot may be listening elsewhere or have no radio. Use the passenger’s sighting now. Ask which side of the nose and how high, keep looking and wait until the area is clear."
  },
  "gl4c-17": {
    "Hold a fixed heading and rely on peripheral vision": "Even excellent peripheral vision can’t see through the cowling. When safe, clear each side and bank gently left and right to bring the sky hidden by the nose into view.",
    "Rely on flight following to cover the blind area": "Terrain and workload can limit the traffic calls you get. Keep your own lookout. Where traffic, terrain and your clearance permit, clear each side and use gentle banks to see around the nose."
  },
  "gl4m-01": {
    "Landing on Runway 18 at the airport": "RWY identifies a runway. Here TWY B CLSD closes Taxiway Bravo. Check that you can reach and leave Runway 18 by another available route while the notice is in effect.",
    "Flying left traffic to Runway 18": "Left traffic describes turns in the air. TWY B CLSD affects your path on the ground. Check the closure times and trace a taxi route that avoids Bravo."
  },
  "gl4t-01": {
    "East, heading generally north": "Northbound fits downwind for 18. Now picture final facing south. Right traffic puts the pattern to your right as you face south, on the west side. Keep the runway off your right wing on downwind.",
    "West, heading generally south": "West is the right side of the runway when you’re landing south. On downwind you travel opposite the landing direction. Follow that west side northbound, with the runway off your right wing.",
    "East, heading generally south": "Face south for the landing on 18, then point to your right. That’s west, the side for right traffic. Reverse the direction of travel there to fly downwind heading generally north."
  },
  "gl4t-02": {
    "Over midfield, as you pass through the runway centerline": "Crossing the runway centerline still leaves downwind traffic ahead and below. Cross level, fly well clear of the pattern, then scan and descend outside it before returning on the 45°.",
    "On the 45, directly above the airplane you plan to follow": "From above, the trainer can disappear under your nose as you descend. Stay clear of its path, descend outside the traffic flow and return level at pattern altitude when you have room to join."
  },
  "gl4t-03": {
    "Lower the left wing and scan along the top of the wing": "Lowering a high wing brings more of it into your line of sight. When safe, raise the left wing briefly and look under it into the area you’re about to enter.",
    "Keep the wings level and use only the traffic display": "Traffic hidden behind that wing could be missing from your display. When safe, briefly raise your left wing, look underneath and keep checking outside as you turn."
  },
  "gl4t-04": {
    "Whether the runway lights are still operating": "Lighting can help you find the runway after hours in either Class E or Class G. Read the Chart Supplement’s Airspace entry for the effective times and “other times” class, then check current notices.",
    "Whether there is a ground control frequency listed": "A listed Ground frequency tells you where to call when that service operates. For the surface class after closing, check the published hours, current notices and the Chart Supplement’s “other times” entry for E or G."
  },
  "gl4t-05": {
    "Hold with the tail over the marking and call clear": "The main wheels can be clear while the tail still occupies the protected area. Continue until every part of the airplane is beyond the lines. Then hold unless ATC has given further taxi instructions.",
    "Stop there until authorized to cross the solid pair": "You met the dashes first on exit. The solid pair faces traffic coming toward the runway. With the way clear here, keep taxiing until your tail passes both solids, then hold unless directed otherwise."
  },
  "gl4t-06": {
    "The longer runway’s published landing distance available": "A published distance helps only during the hours that runway is available. Apply the closure to your arrival time, then check the shorter runway’s current landing distance in your direction against today’s performance needs.",
    "The open runway’s full length including the displacement": "The arrows lead to the first pavement available for landing in that direction. Start at the displaced threshold and use the published landing distance available, updated for current notices. Keep an alternate plan if the margin is small."
  },
  "gl4t-07": {
    "A separate digit added to the squawk code": "Both pilots can leave 1200 set. The squawk stays four digits. The station puts the aircraft’s separate 24-bit address in its Mode S request so only the matching transponder replies.",
    "The registration spoken on the frequency": "A spoken tail number lets the controller address a pilot by voice. Mode S addresses the equipment electronically. Each airplane has its own assigned 24-bit address even when both squawk 1200."
  },
  "gl4t-08": {
    "A traffic display and a connected weather receiver": "A receiver and display let you see incoming data. To broadcast your own position on 1090 MHz, verify that the installation includes Mode S Extended Squitter and a compatible approved position source.",
    "Altitude reporting and a recent transponder check": "The transponder can pass its check and report altitude when asked. ADS-B Out broadcasts position without waiting for a request. For 1090 MHz, verify Extended Squitter capability and an approved position source in the installation."
  }
};

export default applyFeedback(notes, rev);
