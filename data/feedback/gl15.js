import rev from "../lessons/rev/gl15.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "gl15-01": {
    "Three takeoffs and full-stop landings from 1810 to 1850": "Even a full stop at 1850 is ten minutes early. Add an hour to sunset and subtract an hour from sunrise. All three takeoffs and three full-stop landings must fall between 1900 and 0500.",
    "Three takeoffs and touch-and-go landings from 2000 to 2100": "The 2000 start works. Now count the landings that ended with the airplane stopped. Three touch-and-goes leave that count at zero. You need three full stops as well as three takeoffs in the 1900 to 0500 window.",
    "Three takeoffs and touch-and-go landings from 1810 to 1850": "Check the clock and the kind of landing separately. The 1810 session ends before the 1900 opening, and each landing rolls straight into another takeoff. The later full-stop session meets both tests."
  },
  "gl15-02": {
    "Only between the two civil twilights": "Civil twilight sets the boundaries for logging night time. You can still be logging day while the position lights are required. In the lower 48, have them on from sunset to sunrise.",
    "From one hour after sunset to sunrise": "Night passenger currency comes into play one hour after sunset. Waiting that hour to turn on your position lights would leave a gap. The lights must be on from sunset to sunrise here.",
    "Whenever the tower beacon is on": "An airport beacon may operate in daylight during poor weather. Your position lights follow local sunset and sunrise in the contiguous U.S., even when no beacon is visible."
  },
  "gl15-03": {
    "1935 to 0602": "At 1935 you still have 29 minutes of evening civil twilight. Start logging night at 2004, when that twilight ends. Your morning cutoff of 0602 works.",
    "2004 to 0630": "Morning civil twilight begins 28 minutes before sunrise here. Stop counting night at 0602. Waiting until 0630 would put those 28 minutes in the wrong column.",
    "1935 to 0630": "Sunset to sunrise is the position light window in the lower 48. For the logbook, leave out both stretches of civil twilight. That gives you 2004 to 0602."
  },
  "gl15-04": {
    "3 hours, a 100 NM cross-country, 10 takeoffs and 10 full-stop landings": "Halve each round trip. You need to land more than 50 NM from departure and fly over 100 NM total. The 50 NM turnaround just misses both tests. Landing 55 NM away and returning meets both.",
    "3 hours, a 100 NM cross-country, 10 takeoffs and 10 touch-and-goes": "Exactly 100 NM total with a landing 50 NM away falls short on both distances. Choose the 55 NM turnaround for 110 NM total. The three hours of night training also need ten takeoffs and ten full-stop pattern landings.",
    "3 hours, a 110 NM cross-country, 10 takeoffs and 10 touch-and-goes": "The 110 NM trip works because you land 55 NM from home. Check the landing column too. Each of the ten required pattern landings must end with the airplane at a full stop."
  },
  "gl15-05": {
    "A daytime checkout at the airport and three night landings elsewhere": "Night landings elsewhere leave out this airport’s lighting and approaches. Practice night takeoffs, approaches, landings and go-arounds here, plus local night navigation. Get your instructor’s night solo endorsement for the make and model.",
    "A night cross-country briefing and a daytime solo endorsement in the same model": "A briefing can’t replace night training in airport procedures here and navigation nearby. The instructor who gave that training within the preceding 90 days must endorse your logbook for night solo in this make and model."
  },
  "gl15-06": {
    "The optic nerve leaves the center of the fovea": "The blind spot where the optic nerve leaves the retina is off center. Looking straight at the light puts its image on cones that need more light. Look about 10° to one side so rods can detect it.",
    "Peripheral cones block light from reaching the rods": "Rods and cones each detect light. The dim image can disappear because there are no rods at the very center of your gaze. Glance a little above the light to bring more sensitive rods into play."
  },
  "gl15-07": {
    "About 5 minutes": "Seeing the nearest tie-down after five minutes is a sign of progress. Your rods are still gaining sensitivity to dim objects farther out. Allow about 30 minutes in darkness for full adaptation.",
    "About 90 minutes": "Rods take about half an hour in darkness to reach full sensitivity. Bright light can cost you much of that gain in seconds, so shield your eyes from glare even after the wait."
  },
  "gl15-08": {
    "Look directly at the target for at least 10 seconds": "Direct vision gives sharp detail in daylight. In darkness it puts a dim light on cones that may miss it. Look about 10° to one side and shift your gaze again within two or three seconds.",
    "Sweep across the horizon at a continuous rate": "Give your eyes a chance to pick up a faint light. Pause briefly about 10° off target to use the rods. Move on within two or three seconds and overlap the area you just scanned."
  },
  "gl15-09": {
    "Photopic": "Photopic vision is what lets you read fine print in bright light. At dusk the cones still give some detail as the rods take on more work. That overlap is mesopic vision.",
    "Scotopic": "In scotopic vision the rods do the work and color disappears. Fading color with some detail left puts you in between daylight and darkness. Think of the M in mesopic as “middle.”"
  },
  "gl15-10": {
    "Brighter red light restores the missing colors": "Turning up the red beam gives the chart more of the same color. A little white light lets you distinguish the magenta marking from its background.",
    "Red light makes dark adaptation impossible": "You can adapt to darkness under dim red lighting. The problem here is telling colors apart. Use just enough white light to identify the marking.",
    "A very bright white light speeds dark adaptation": "Bright white light can cost you sensitivity in seconds, and full recovery can take about half an hour. Dim white light reveals the chart colors with less glare."
  },
  "gl15-11": {
    "It should be unaffected below 12,500 ft": "12,500 ft comes from the oxygen rule. Night vision can suffer much lower. The handbook reports measurable loss above about 4,000 ft pressure altitude, well below your 6,500 ft cabin altitude.",
    "The first effect should be sharper detail": "At 6,500 ft the rods have less oxygen available. A distant airplane’s light that you could pick up at a lower altitude may now be harder to spot.",
    "Only daylight color vision is affected": "Cones give you daylight color. The rods you rely on for faint lights also need oxygen, so night traffic can be harder to detect at 6,500 ft."
  },
  "gl15-12": {
    "You feel low and risk flying too high": "A wide runway can make you feel low. Here the water offers few clues to height, so even a normal approach can feel high. Guard against descending too far by checking altitude and available glidepath guidance.",
    "You sense a bank and roll toward the lights": "A sloping row of lights can fool you about bank. The dark water takes away height cues. Feeling high can draw you below the safe path, so compare altitude with distance and check available glidepath lights."
  },
  "gl15-13": {
    "False horizon": "A false horizon gives you a misleading line to level the wings against. A single fixed light that seems to move as you stare is autokinesis. Break the stare and compare several references.",
    "Coriolis illusion": "A quick head movement in a prolonged turn can make you feel as if you’re tumbling. Here the light itself seems to drift after a long look. That’s autokinesis. Resume your scan.",
    "Empty-field myopia": "In a blank sky your eyes can settle at a near focus and miss distant traffic. Here you see the light, then it appears to wander. That apparent motion is autokinesis. Shift your gaze."
  },
  "gl15-14": {
    "The runway seems farther away, so you go low": "Haze can make a runway seem farther away. Unusually bright runway lights can make it seem close enough to delay descent, leaving you high. Check altitude against distance and use available glidepath guidance.",
    "The runway appears wider, so you dive toward it": "Runway width can affect perceived height. Here the striking clue is brightness. The field can seem closer than it is, so you may stay high. Cross-check the glidepath before changing your descent.",
    "The runway appears tilted, so you bank left": "A slanted line of lights can suggest a false horizon. Here the contrast with the dark surroundings can make the runway look closer and tempt you to fly high. Verify height against distance."
  },
  "gl15-15": {
    "Autokinesis": "With autokinesis, a single fixed light seems to drift when you stare at it. Here a line of lights forms a false horizon. Check your bank on the attitude indicator.",
    "Somatogravic illusion": "Rapid acceleration can make the nose feel high. Here the stars and ground lights form a false horizon. Check your bank and heading to see whether you’re turning.",
    "Elevator illusion": "A sudden updraft can make you feel as if you’re climbing. Here the lights look level and tempt you into a bank. Cross-check that false horizon against the attitude indicator."
  },
  "gl15-16": {
    "Hold the runway at its usual apparent width throughout final": "A narrower runway can look small even at the proper height. Descending to make it look familiar risks landing short. Compare altitude with distance and check the PAPI or VASI if available.",
    "Follow the slope of the nearest road lights until short final": "Road lights follow the terrain and may slope away from the runway. Once aligned, check available glidepath lights and compare altitude with distance. Go around if the picture remains doubtful."
  },
  "gl15-17": {
    "Fuel quantity indicators": "Day VFR already requires a gauge showing the fuel quantity in each tank. The night list carries that requirement forward and adds approved position lights so others can judge your airplane’s orientation.",
    "An airspeed indicator": "Look for the airspeed indicator first on the day list. You still need it at night. Approved position lights are an addition that helps other pilots tell which way your airplane faces."
  },
  "gl15-18": {
    "No. The night VFR list requires both installed lights to work": "One working electric landing light meets the count for this operation. The airplane’s own requirements could still call for both. Check those and apply §91.213 to the failed light before takeoff.",
    "Yes. Meeting the minimum cancels the need to assess the failure": "The working lamp covers the minimum of one. The broken one is still installed, so you need to determine whether it can safely and legally stay inoperative under §91.213.",
    "Yes. A lighted runway allows the pilot to disregard the failure": "Runway lights outline the pavement. They leave the airplane’s equipment requirements unchanged. You have the one working light required for hire, but the failed lamp still needs review under §91.213."
  },
  "gl15-19": {
    "Keep the strobes on and switch off the position lights": "The flashes are causing the glare. Keep the required position lights on so others can judge your orientation. The pilot in command may switch off the dazzling strobes.",
    "Switch the strobes off only after getting tower approval": "You can act as soon as the flashes interfere with the other pilot’s vision. The pilot in command makes that safety decision under §91.209 without waiting for tower approval.",
    "Switch off all exterior lights until airborne": "The safety exception covers anticollision lights. It lets you stop the glare while the hazard lasts. Keep your required position lights on during night taxi."
  },
  "gl15-20": {
    "Red-only flashlight with fresh batteries": "Fresh batteries won’t help you tell chart colors apart under red light. Pack a light with white for the tire inspection, a dim setting for charts and spare batteries.",
    "Bright fixed white inspection light alone": "That beam helps you spot tire damage, but its glare can cost you night vision in the cockpit. Choose a dimmable white/red light and keep spare batteries handy.",
    "Blue instrument lamp with a red chart filter": "Neither blue nor red alone shows chart colors faithfully. A dimmable flashlight gives you white for the tire inspection and a low white setting for the chart. Pack spare batteries too."
  },
  "gl15-21": {
    "You are overtaking the airplane from behind": "From directly behind, you’d expect a white tail light. Red on your right puts the other pilot’s left wing opposite your right, consistent with facing each other. If head-on or nearly so, both pilots turn right.",
    "The airplane is crossing left to right": "A crossing airplane may show just one wing color. Here you see both, with the green light on your left. Its right wing faces you. If the airplanes are approaching head-on or nearly so, both pilots turn right."
  },
  "gl15-22": {
    "It does, because you can see its red light": "Red identifies the other pilot’s left wing. Now check where that airplane is relative to you. It’s on your right in this crossing, so give way early and stay well clear.",
    "Both pilots turn right as in a head-on encounter": "Both pilots turn right when approaching head-on or nearly so. These airplanes are crossing at about the same altitude. The airplane to your right has priority, so you must give way.",
    "It does, because it would cross ahead of you": "Speed affects which airplane gets there first. Relative position decides who gives way in this crossing. The other airplane is on your right, so give way and avoid crossing ahead unless well clear."
  },
  "gl15-23": {
    "Both pilots turn right because the light is white": "Both pilots turn right in a head-on encounter. You’ve identified the tail and you’re gaining from behind. As the overtaking pilot, alter course right and pass well clear.",
    "The slower airplane gives way to the faster one": "Your extra speed is closing the gap. That makes you the overtaking pilot. The airplane ahead has priority, so give way and alter course right to pass well clear.",
    "You give way and pass on whichever side is closer": "Passing on the nearer side could put you too close. The overtaking rule specifies both the direction and the clearance. Alter course to the right and pass well clear."
  },
  "gl15-24": {
    "A lighted civilian water airport": "Look at the color between white flashes. Yellow would point to a water airport. Green indicates land, and the single white flash in each cycle identifies this as a civilian airport.",
    "A lighted military land airport": "Military land airports use the same colors with a quick pair of white flashes between greens. Count just one white flash each time and you’re seeing the pattern for a lighted civilian land airport."
  },
  "gl15-26": {
    "The last 2,000 ft or half the length, whichever is longer": "Try a 3,000 ft instrument runway. Half is 1,500 ft. Choosing the longer distance would put yellow lights before the midpoint. The yellow section is limited to half the runway or 2,000 ft, whichever is shorter.",
    "The last 1,000 ft or half the length, whichever is less": "The last 1,000 ft is where equipped runways show solid red centerline lights. You’re looking at the edges. Compare 2,000 ft with half the runway length and use the smaller distance for yellow.",
    "The last 1,000 ft or half the length, whichever is longer": "On a 6,000 ft runway, the longer choice would give 3,000 ft of yellow. Even on a long runway the yellow section covers at most 2,000 ft. Use half the runway when that’s shorter."
  },
  "gl15-27": {
    "5 clicks in 7 seconds for another 15 minutes": "Keep the clicks inside five seconds. Five clicks can select a lower intensity. To request maximum brightness and a fresh 15 minutes, key the microphone seven times within five seconds on the published frequency.",
    "3 clicks in 5 seconds for another 30 minutes": "Three clicks request the lowest available intensity on the standard system. The lighting interval lasts 15 minutes. For maximum intensity and a fresh interval, use seven clicks within five seconds on the published frequency.",
    "Leave them alone until you see them dim": "The lights could go out on short final with no dimming to warn you. On the standard system, seven clicks within five seconds on the published frequency request maximum intensity and restart the 15 minutes."
  },
  "gl15-28": {
    "The lights change as the departing airplane reaches them": "Both pilots can see their colors at the same instant. The fixtures send green outward toward arriving traffic and red back along the runway toward departing traffic.",
    "The tower has closed that end to all departing traffic": "Red facing down the runway marks the runway end for departing traffic. The green face marks the landing threshold. This pair of colors is normal on an open runway.",
    "The wind favors landing from your direction": "The wind could reverse and the same row would still look green from your approach. The light faces are fixed, with green facing out and red facing the runway."
  },
  "gl15-29": {
    "Improving visibility as the temperature spread grows": "Subtract the dew point from the temperature each time. The gap shrank from 4°C to 1°C. A little more cooling could bring the air to saturation. Check the forecast for fog or low clouds and review alternatives.",
    "The onset of freezing fog at the surface": "The air is still 9°C, well above freezing. The more immediate concern is how close it is to the 8°C dew point. Check forecasts and observations for fog or low cloud as the air cools."
  },
  "gl15-30": {
    "Continue if it stays lit through the run-up": "Vibration can make a loose connection fail again in flight. A steady light during run-up leaves the earlier flicker unexplained. Have the fault identified and corrected before this night departure.",
    "Use the strobes in place of the faulty light": "Strobes draw attention. The steady red light also tells other pilots they’re looking at your left wing. You need the approved position lights for this flight, so resolve the flicker before leaving."
  },
  "gl15-31": {
    "It makes the line visible only in red light": "Draw a red line beside a black one on scrap paper. Under your red lamp the red line can nearly disappear. Black stands out under both red and dim white light.",
    "It matches the color of controlled airspace": "Airspace boundaries use several chart colors. You want to find your own course quickly in a dim cockpit. Draw it in black and check it under your planned lighting."
  },
  "gl15-32": {
    "It confirms the heading indicator matches the runway": "Check heading against the runway direction when you line up. At run-up power you could be rolling with the same heading. Hold the brakes and watch for movement against a fixed point beside you.",
    "It helps set the correct engine speed in a crosswind": "Use the tachometer and checklist for run-up speed. As power increases, keep holding the brakes. A nearby sign shifting aft in your side window can reveal that the airplane is creeping forward."
  },
  "gl15-33": {
    "Keep rolling slowly to the next intersection": "Even at walking speed the next intersection could put you across a hold line. You’re clear of the runways now. Stop, tell Ground which signs you see and ask for help locating the airplane.",
    "Reverse course on the taxiway to the last sign": "Turning back could put you face-to-face with traffic Ground sent behind you. Stop on the taxiway, report the signs you can identify and ask Ground to verify your location. Request progressive taxi if needed."
  },
  "gl15-34": {
    "The VSI shows climb attitude without any delay": "The VSI measures vertical speed. Its rate indication can lag while the airplane changes flight path. Cross-check a rising altimeter and the expected airspeed with pitch and the VSI trend to confirm the climb.",
    "An increasing airspeed confirms a positive climb": "You can gain airspeed while descending, even with the nose above the horizon. Look for altitude increasing, check the VSI trend and compare your airspeed with the target for the climb."
  },
  "gl15-35": {
    "The view below proves visibility is adequate ahead.": "Looking down through a shallow haze layer, you may see lights clearly. Looking ahead, you’re peering through more haze. Turn toward known clear conditions while you have room and terrain clearance.",
    "Dark adaptation is reducing your ability to see distant lights.": "As your eyes adapt, faint lights usually get easier to see. Lights steadily fading ahead can warn of cloud or haze. Keep a clear route back or divert early.",
    "Raise the panel lighting to restore contrast with the ground.": "A brighter panel can add windshield reflections and make the view worse. Treat the fading lights as a warning of reduced visibility ahead. Preserve VFR and a safe way out."
  },
  "gl15-36": {
    "Clear-air turbulence": "Turbulence might shake the airplane. A halo is a visibility clue. As the air cools to its dew point, tiny droplets can form and scatter the light. Watch for developing ground fog.",
    "Blowing dust from strong surface winds": "It’s calm on the surface, so there’s little wind to lift dust. With the temperature close to the dew point, even a little more cooling could bring ground fog. Recheck visibility now.",
    "Mountain wave in strong flow": "Mountain waves need air flowing across a ridge. The clues here are halos around ground lights and a narrowing gap between temperature and dew point. Check for fog before continuing."
  },
  "gl15-37": {
    "Fly a shallower descent to pick up surface details sooner": "Flying lower to see the ground sooner can cost you clearance over unseen obstacles. Keep normal approach speeds, check height against distance and use available glidepath lights. Go around if the approach is in doubt.",
    "Carry extra speed until you can judge height by eye": "Extra speed can turn into a long float without making the terrain any easier to see. Fly the recommended speeds and cross-check altitude, distance and descent rate. Go around if you can’t stay stabilized."
  },
  "gl15-38": {
    "The near threshold lights first move below the nose": "The near lights can slip under the nose while you’re still high. The handbook cue is at the far end, where the lights seem to rise above the nose. Go around if unsure.",
    "The runway edges first appear to meet in the distance": "Parallel edges can look as though they meet from miles away. Watch for the far-end lights beginning to rise above the nose. Practice judging that cue with your instructor."
  },
  "gl15-39": {
    "Use the brightest lights as your touchdown point": "Bright lights can mark buildings or traffic. Maintain the glide and use an unlighted portion of the area you already know is suitable. Avoid a tailwind if possible and use the landing light to check for obstacles.",
    "Turn downwind and aim at a lighted roadway": "A road can have wires and moving traffic, and a tailwind increases touchdown groundspeed. Protect your glide to the known suitable area. Favor an unlighted part and avoid landing downwind if you can."
  },
  "gl15-40": {
    "To restore normal output from the failed alternator": "With the alternator still offline, reducing the load slows the discharge. Every light and radio drawing current uses battery power you may need for landing. Follow the airplane’s checklist promptly and land as soon as practical.",
    "To keep the engine’s magnetos firing at idle": "The engine drives its own magnetos. Ignition can continue as the lights and radios lose power. Use the airplane’s checklist to shed loads promptly, save battery power for landing and land as soon as practical."
  },
  "gl15c-01": {
    "A brighter setting on the same panel lighting circuit": "Turning up the dimmer won’t help if the circuit loses power. A flashlight within reach has its own power source. Test it before departure and pack spare batteries.",
    "An extra chart with every checkpoint marked in red": "Even a carefully marked chart needs light, and red ink can fade under a red lamp. Keep a flashlight with a dim white setting and spare batteries where you can reach them."
  },
  "gl15c-02": {
    "Check only the pavement in the landing-light beam": "The landing light may show clear pavement ahead while a ladder sits in a wing’s path. Walk around with a white flashlight and check the full area you’ll move through.",
    "Inspect the ground from the cockpit after starting": "Once seated you can lose sight of a chock or a hole close to a wheel. Use a white flashlight to check around the gear and wings before boarding.",
    "Ask a nearby pilot if the centerline is clear": "The nosewheel can follow a clear line while a wingtip clips an obstacle. Sweep both sides of your taxi path with a white flashlight before you climb in."
  },
  "gl15c-03": {
    "Reset the leg timer at the first cluster you see": "At 21:02 you’re eight minutes short of the planned crossing. Keep the timer running. Match the junction’s shape and bearing to the chart before using it to start a new leg.",
    "Head for the lights and resolve the timing later": "Turning toward an unverified cluster changes the track you planned to check. Compare the lights with the expected bearing, road layout and 21:10 timing first. Confirm your position independently.",
    "Assume the earlier arrival proves a stronger tailwind": "You can see a lit junction long before you reach it. Seeing lights eight minutes early says little about groundspeed. Check the road pattern, bearing and actual crossing time."
  },
  "gl15c-04": {
    "Assume the larger group of lights is the closer town": "A big town farther away can fill more of the windshield than a small town nearby. Check where both should lie on the chart from your GPS position.",
    "Identify the town by light intensity alone": "A distant shopping district can outshine a nearby neighborhood. Compare each town’s bearing from your GPS position with the chart and see whether the timing fits."
  },
  "gl15c-05": {
    "A loss of night vision in both eyes": "You can still pick out towns on both sides. A cloud may be hiding just the lights ahead. Stay in clear conditions and change course while you still have room.",
    "A runway width illusion on final": "Runway width can fool you about approach height. Here lights are vanishing along your route. That may be your first warning of cloud ahead. Keep a safe way back to clear air.",
    "An increase in cockpit reflections": "Panel reflections can mask a view, but a vanishing row of ground lights can also reveal an otherwise invisible cloud. Protect your route to clear air before troubleshooting glare."
  },
  "gl15c-06": {
    "Check the fuel system for a restart": "A fuel check might restore power, but airspeed can decay while you look down. Establish the recommended glide, head toward a reachable site and use the restart checklist as time permits.",
    "Make a detailed emergency radio call": "A long transmission can take your attention off a falling airspeed. Establish best glide and protect a landing option. Declare the emergency as soon as workload allows.",
    "Check whether the landing light works": "The light helps you spot obstacles later in the descent. First set the pitch and configuration for best glide and turn toward a suitable landing area within reach."
  },
  "gl15c-07": {
    "Delay testing the light until the main wheels touch down": "At wheel contact you’ve already crossed the approach obstacles. Check the light aloft while workload permits, then turn it on in time to see the terrain before touchdown.",
    "Use short flashes only to signal people on the ground": "Brief flashes would leave you guessing what lies in your path between them. Test the lamp aloft and use its beam to look for terrain and obstacles as you come within range."
  },
  "gl15c-08": {
    "The direct mechanical connection from yoke to elevator": "Your hands move the 172S elevator through cables and mechanical linkages. That connection still works as the batteries discharge. Panel lighting and powered displays can go dark.",
    "The magnetic heading in the standalone wet compass": "The wet compass senses Earth’s magnetic field directly. Its lamp can go dark along with the panel displays, so keep a flashlight handy to read the heading.",
    "The spark from both engine-driven magnetos": "Both magnetos generate electricity for the spark plugs as the engine turns. The engine can keep running even when the batteries can no longer power the lights and displays."
  },
  "gl15c-09": {
    "Street lighting makes the wires easier to rule out": "Roadside wires can stay hidden even under streetlights. Check the approach for hazards first. With two equally suitable fields, nearby access could help rescuers get to you.",
    "The road provides a reliable visual glidepath reference": "Road lights follow the terrain and give no reliable descent angle to the field. Once you’ve checked the glide and approach, road access may shorten the wait for help.",
    "The adjacent pavement guarantees a firm surface": "A paved road can border a soft field. Judge the landing surface separately. When both fields check out equally well, the road can make it easier for help to reach you."
  },
  "gl15c-10": {
    "A bend in an unlit river and a field boundary": "The river bend and the field edge can both blend into dark ground. A lit junction gives you a shape to match and a beacon gives you a flash pattern to check.",
    "An unlit railway crossing and a narrow tree line": "A rail crossing and tree line depend on contrast that can disappear after dark. Plan around distinctive lights such as a highway junction and airport beacon. Check each against your timing and bearing."
  },
  "gl15c-11": {
    "Finish troubleshooting before deciding where to glide": "Every minute spent troubleshooting uses height, and a field behind you may slip out of reach. Turn toward a suitable site now. Use the emergency checklist as time permits.",
    "Enter the nearest airport in the GPS regardless of glide range": "The nearest airport can still be beyond your glide. Account for wind, remaining height and terrain, then head toward a suitable site you can actually reach."
  },
  "gl15m-01": {
    "Line up with the brightest string and identify it on short final": "The brighter row could be the road. Match your position and the runway direction to the airport diagram, then check the threshold, edges and far end. Go around if unsure on final.",
    "Follow the moving lights because they mark a runway in use": "Moving headlights can draw a convincing line beside an airport. Look for fixed runway lights in the expected position and direction. Keep a safe altitude until you can positively identify the runway."
  },
  "gl15-44": {
    "Call clear twice and start if nobody answers": "Someone beside the nose may never hear the call. Silence tells you nothing about their location. Keep the engine off until you locate them and verify the whole propeller area is clear.",
    "Start once the person is out of the landing light beam": "The beam lights only part of the ramp. A person in shadow could still be within the propeller arc. Delay the start until you can see that everyone is clear."
  },
  "gl15-45": {
    "Leave it on to show you’ve stopped": "Another pilot could read the lit taxi light as intent to move. While you’re stopped and yielding, consider switching it off to remove the glare.",
    "Flash it to signal the other pilot to proceed": "Flashing the beam can dazzle the other pilot and can’t give them clearance. The AIM suggests you consider turning the taxi light off while you yield."
  },
  "gl15-42": {
    "An approach lighting system leading to a runway": "Approach lights extend outward from a runway. Here the flashes change height on each riverbank. That middle, top, lower sequence warns of wires crossing the dark gap between the towers.",
    "A pair of beacons marking a water airport": "Look for yellow in a lighted water airport’s beacon. This sequence of white flashes marks a wire crossing. The lowest light gives only a rough height for the low part of the span."
  },
  "gl15-43": {
    "White obstruction lights just dim at night. The red ones mark a different tower": "Some white systems do dim at night. A tower with dual lighting switches to flashing and steady red lights instead. Check the tower’s bearing and charted position before changing course.",
    "The tower is probably unlit. The red lights must mark a nearby runway end": "A runway end shows a row of red lights toward the runway. A tower can switch from daytime white flashes to red at night. Compare the pattern and location with your chart."
  },
  "gl15-41": {
    "The edge lights may wash out its reflection": "You see the edge lights directly. To see the pavement, your beam has to reach it and reflect back. Early on final you may still be too far away.",
    "The beam may be aimed for the flare attitude": "Even a properly aimed light has limited reach. Early on final, the pavement may still be beyond its useful range. Check alignment and glidepath independently of the beam."
  },
  "gl15t-01": {
    "Use the brightest overhead light and look outside immediately": "Looking outside right away won’t undo the effect of a bright overhead light. Let the markings guide the setting. Turn up dim white light only until you can tell them apart.",
    "Increase only the red light until the colors look different": "More red can make both markings brighter while leaving them hard to distinguish. Switch to a low white setting so you can compare colors without flooding the cockpit with light."
  },
  "gl15t-02": {
    "The apparent tilt of the lights along a distant shoreline": "Shore lights can create a false horizon and tell you little about the airplane’s direction. Check which position lights you can see and track their movement against a reliable reference.",
    "Only the apparent size of the silhouette in the dark": "The same outline can look like a nose or a tail. Check position lights and relative motion. If it grows larger at a steady bearing, act promptly to avoid a collision."
  },
  "gl15t-03": {
    "About 3,000 ft": "You have 3,000 ft left at the first alternating lights. That includes the final 1,000 ft of solid red. Subtract that last stretch to get 2,000 ft of red and white.",
    "About 1,000 ft": "The all-red section is 1,000 ft long. Work back from the runway end. The stretch from 1,000 to 3,000 ft remaining gives you 2,000 ft of alternating colors."
  },
  "gl15t-04": {
    "A real-time measurement of distance to the next cloud": "The display places your airplane against stored terrain. A cloud can move across your path without changing that picture. Maintain VFR and turn toward clear conditions while you have room.",
    "A live optical image of the visibility along your route": "A camera would sample the scene outside. Synthetic vision draws it from position, attitude and stored data, so the screen can stay clear as actual flight visibility drops. Preserve a safe VFR exit."
  },
  "gl15t-05": {
    "Start the roll and use the next painted marking to confirm": "The first few seconds of a takeoff roll could carry you toward traffic on the wrong surface. Stay stopped, tell ATC about the 185° indication and verify the runway and clearance before adding power.",
    "Assume a normal difference between runway number and heading": "Runway 27 should point roughly west, around 270°. A heading of 185° is almost south, far beyond ordinary rounding. Hold position and resolve the runway identity, heading and clearance with ATC."
  },
  "gl15t-06": {
    "A line of lights with roughly the expected spacing": "Streetlights can have convincing spacing too. Hold a safe altitude, scan for traffic and match the runway direction, threshold and edge lights with the airport diagram before descending.",
    "A direct course to the beacon at the usual final descent rate": "The beacon helps locate the airport and may sit well away from the runway. Before descending, identify the landing surface, check terrain clearance and locate other pattern traffic."
  }
};

export default applyFeedback(notes, rev);
