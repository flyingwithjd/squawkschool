// These are reading links. A fourth field selects a one-based diagram pane.
export default {
  "gl7/circ": [
    ["gl8/fb", "Why can the windsock disagree with the wind I’ll fly through?", "Friction slows and turns the wind near the surface. Check the forecast for your cruising altitude before planning your heading."],
    ["gl7/press", "How do I check which way the air is moving at a station?", "The wind shaft extends toward the direction the wind comes from. Air travels toward the station along that line.", 2]
  ],
  "gl7/press": [
    ["wx1/comp", "Why can a lighter wind be the harder one to land in?", "Compare wind from 360° at 10 kt with wind from 300° at 15 kt on Runway 27. The first blows straight across the runway. Only part of the stronger wind pushes sideways.", 1, {from:0,kt:10}],
    ["gl7/circ", "Why should I look at the spacing between isobars?", "A large pressure change over a short distance means a stronger pressure gradient. Other things equal, that favors stronger winds.", 2, {mode:"map"}]
  ],
  "gl7/local": [
    ["wx3/mech", "Why might the ride get rough just past a ridge?", "Wind crossing the ridge can separate from the terrain and tumble on the downwind side. The sheltered side can be the rough side.", 2, {kind:"ridge"}],
    ["gl7/fog", "How can a sea breeze bring fog to an airport?", "If moist air cools to saturation over colder water, wind can carry the resulting fog inland.", 1, {mode:"adv"}]
  ],
  "gl7/stab": [
    ["gl7/cloud", "What can a cloud’s shape tell me about the ride?", "Rising air that keeps climbing favors billowing clouds and bumps. Stable air tends to spread a cloud into layers, though wind shear can still make the ride rough.", 2],
    ["gl7/ts", "What turns a growing cloud into a thunderstorm?", "A lifting force starts moist air rising, and instability lets the updraft carry it high into freezing air. Ice particles collide and separate electric charges, setting up lightning."]
  ],
  "gl7/moist": [
    ["gl7/fog", "Why might a clear night end with a foggy morning?", "Under a clear sky the ground can lose heat quickly. In light winds it can cool the air above it to the dew point, letting fog form."],
    ["gl8/metar", "Where can I see whether the air is getting closer to saturation?", "Compare 18/16 at 1353Z with 17/16 at 1453Z. The spread between temperature and dew point closes from 2°C to 1°C, so less cooling would bring the air to saturation.", 1, {series:"ceiling"}]
  ],
  "gl7/cloud": [
    ["gl8/metar", "Can the ceiling rise while the flight category gets worse?", "Compare 1353Z and 1453Z. The lower layer breaks up, raising the ceiling from 1,200 to 4,000 ft. But visibility falls to 2 miles, and the more restrictive condition sets the category.", 1, {series:"ceiling"}],
    ["gl8/gfa", "Why can a cloud base that looks high at the airport hide a pass?", "Airport cloud heights refer to the ground at the station. Compare the cloud base and rising terrain on a common altitude reference along the route."],
    ["gl7/stab", "Will a parcel of air keep rising after the initial push?", "Compare it with the surrounding air at the same height. A warmer, less dense parcel tends to keep rising, while a cooler, denser parcel tends to sink back."]
  ],
  "gl7/fog": [
    ["gl7/moist", "What can happen to visibility as the temperature approaches the dew point?", "Less cooling is needed to reach saturation. If droplets form near the surface, visibility can fall quickly."],
    ["gl2/icing", "Why worry about a thin coat of frost on the wing?", "Even a rough film can disturb airflow enough to reduce maximum lift and increase drag. Start with clean lifting surfaces."]
  ],
  "gl7/precip": [
    ["gl2/icing", "Why is liquid rain in below-freezing air so dangerous?", "Supercooled drops can freeze as they strike the airplane. Large drops can run back and form ice beyond protected surfaces.", 2],
    ["gl8/pirep", "Which part of a pilot report tells me whether the pilot saw icing?", "Find /IC in this report. NEG means the pilot reported no icing. Check the time, location and altitude before comparing that observation with your route."]
  ],
  "gl7/mass": [
    ["gl7/front", "Why can clouds form where two air masses meet?", "Denser cold air can force warm, moist air upward. The rising air cools and may reach saturation."],
    ["gl7/fog", "What happens when warm, moist air crosses colder ground?", "Cooling from below can bring the air to its dew point and form advection fog, even with wind blowing.", 1, {mode:"adv"}]
  ],
  "gl7/front": [
    ["gl8/charts", "Why check the front again for the flight home?", "The surface analysis places the boundary at one time. Compare it with the forecast chart for your return to see which side of the front each leg may cross."],
    ["gl7/precip", "How can rain fall through freezing air beneath a warm front?", "Snow can melt in warmer air aloft. A shallow cold layer beneath it can leave drops liquid and supercooled all the way to the surface.", 2]
  ],
  "gl7/ts": [
    ["gl7/llws", "Why can a storm upset a landing before the rain reaches the runway?", "Air spreading out from a downdraft can change the headwind rapidly. Airspeed and lift can drop close to the ground."],
    ["gl8/sources", "Why is a gap between radar echoes a poor path through storms?", "Your display combines scans taken earlier. Storms can grow or move into a gap before you reach it, so use the picture for broad avoidance."]
  ],
  "gl7/llws": [
    ["wx3/shear", "Why could the airspeed change suddenly on short final?", "If a headwind abruptly weakens, the airplane keeps nearly the same groundspeed at first. The air moving over the wing slows down, so indicated airspeed can fall sharply."],
    ["gl7/ts", "Where does the gust of wind ahead of a thunderstorm come from?", "A downdraft reaches the surface and spreads outward. Its leading edge can reach the field ahead of the rain.", 1, {mode:"ma"}]
  ],
  "gl7/scn": [
    ["gl8/brief", "How do I turn a sky full of clues into a departure decision?", "Compare what you see with the latest observations and forecasts along the whole trip. Decide where you still have room to turn, wait or land."]
  ],

  "gl8/metar": [
    ["gl7/cloud", "Does every layer above the airport count as a ceiling?", "A few or scattered clouds leave too much sky open to form a ceiling. Look for the lowest broken or overcast layer, or vertical visibility in a complete obscuration.", 3],
    ["gl8/taf", "How do I check whether the forecast is keeping up?", "Compare a recent observation with the forecast that applied at that same time. A mismatch is a reason to look for a trend or amendment before relying on the arrival forecast."]
  ],
  "gl8/taf": [
    ["gl14/latlong", "Why might tomorrow’s date apply to my flight tonight?", "Forecast times use UTC. When your local evening crosses midnight in UTC, the relevant forecast group may already show the next day.", 2],
    ["gl8/gfa", "Why can’t I use the destination forecast for the whole descent?", "A U.S. TAF covers the area within five statute miles of the airport’s runway complex center. Terrain and clouds farther out can block the route before you get there."],
    ["gl8/metar", "What was happening at the airport at observation time?", "Check the station and UTC time in the METAR. The weather groups describe the observed wind, visibility and sky conditions there at that time."]
  ],
  "gl8/catgame": [
    ["gl10/wx", "Does a green airport symbol mean I can fly the route VFR?", "The symbol summarizes reported ceiling and visibility at one field. The rules along your route depend on airspace, altitude, flight visibility and distance from clouds."],
    ["gl7/fog", "Why can it be harder to see the runway than the visibility report suggests?", "A shallow fog layer can look thin from above. On final you may be looking through a much longer stretch of it.", 2]
  ],
  "gl8/fb": [
    ["gl14/wind", "Why does the same forecast wind change both my heading and my arrival time?", "The crosswind component pushes you off course. Pointing into it preserves track but leaves less of your airspeed along the route, and a headwind or tailwind changes progress too."],
    ["gl7/llws", "What if the surface wind is light and the wind just above it is strong?", "A sharp change over a small height can mean low-level wind shear. Check current reports and forecasts for the transition you’ll have to fly through."],
    ["gl8/fbcalc", "How fast are the landmarks passing beneath me?", "Groundspeed tells you how quickly you cover the route. At the same true airspeed a tailwind shortens the time between checkpoints, while a headwind lengthens it."]
  ],
  "gl8/fbcalc": [
    ["wx2/wca", "Why can’t I count on the tailwind home to repay the headwind out?", "At 110 kt true airspeed, compare winds from 360° and 180° on the same northbound course. One leg covers the ground at 90 kt, the other at 130 kt. You spend longer in the headwind than in the tailwind over equal distances.", 1, {from:0,kt:20}],
    ["gl8/fb", "Why should I check the station and altitude before comparing forecast winds?", "Find AMA at 6,000 ft and DEN at 9,000 ft. The airport changes too, so the difference in wind can’t be attributed to altitude alone."]
  ],
  "gl8/sources": [
    ["gl8/obs", "Why could fresh radar still miss low precipitation?", "The radar beam samples higher altitudes as range increases. At a distance it can pass above low weather.", 2],
    ["gl8/atcwx", "What could hide behind a strong return on airborne radar?", "Heavy precipitation can weaken the radar signal so much that weather behind it barely shows. A weak return there can be a shadow.", 2]
  ],
  "gl8/brief": [
    ["gl8/taf", "What conditions are forecast when I expect to arrive?", "Find your arrival time in UTC on the TAF timeline. Check the prevailing and temporary conditions, then move the time later to see what a delay could change.", 2],
    ["gl14/plan", "How can extra flying time use up the fuel margin?", "Increase the minutes flown over the first 30 NM while keeping fuel remaining fixed. If the slower groundspeed continues, the next 90 NM will take more time and fuel.", 2]
  ],
  "gl8/pirep": [
    ["wx3/mech", "Why could a nearby airplane find rough air while mine is still smooth?", "A ridge can shelter one location while the air tumbles downwind. Compare the report’s altitude and position with the wind and terrain on your route.", 2]
  ],
  "gl8/charts": [
    ["gl7/front", "Why might the weather change before the front reaches the airport?", "Along a warm front, moist air can rise over colder air well ahead of the surface boundary. Clouds and precipitation can arrive first."]
  ],
  "gl8/gfa": [
    ["gl10/wx", "Why might flying lower fail to open a route under the clouds?", "Rising terrain narrows the space beneath a cloud deck. You need room for the applicable cloud clearance and a safe altitude over the terrain.", 2]
  ],
  "gl8/adv": [
    ["gl8/pirep", "What can another pilot tell me that a hazard area can’t?", "A report gives an actual encounter at a particular time, altitude and place. It helps check the forecast, though one smooth ride cannot clear an entire route."]
  ],
  "gl8/outlook": [
    ["gl8/adv", "Why check advisories if my detour misses the severe weather risk area?", "An outlook describes a broader risk over time. Compare current hazards and their expected movement with the detour at the time you’ll fly it."]
  ],
  "gl8/obs": [
    ["gl7/cloud", "Why can’t I read the ceiling from a bright satellite image?", "A satellite looks at cloud tops. A ceiling depends on how much sky is obscured from below and the height of the qualifying layer’s base.", 3],
    ["gl8/pirep", "What could tell me what the air feels like between the cloud layers?", "A nearby aircraft can report turbulence, icing and cloud levels along its actual flight path. Check how closely the time, altitude and location match your plan."]
  ],
  "gl8/atcwx": [
    ["gl8/sources", "Why might ATC and my tablet show different storm positions?", "They can be working from different scans and update times. A newly received image can already be minutes behind the storm."]
  ],
  "gl8/scn": [
    ["gl14/lost", "When the weather changes, why might the nearest airport be a poor diversion?", "A short line on the map can cross terrain, airspace or deteriorating weather. Compare reachable airports by the route to each one and the runway you can actually use.", 3]
  ],

  "gl10/overview": [
    ["gl10/chart", "How can I tell where a shelf begins without the 3D view?", "Find the boundary around your position, then read its printed floor and ceiling. Compare those heights with the altitude you plan to fly.", 2],
    ["gl10/rules", "If I stay below a Class B shelf, why check my equipment?", "The surrounding Mode C veil can extend below the shelf. Check the transponder and ADS-B Out requirements for your airplane and route separately.", 2]
  ],
  "gl10/classes": [
    ["gl4/radar", "Does a transponder code mean I can enter Class B?", "A code helps ATC identify your airplane. You still need an explicit Class B clearance before flying into that airspace."],
    ["gl10/overview", "Why might I need a clearance even if I never turn toward the airport?", "A climb on the same ground track can take you up through the floor of a Class B shelf. Hold distance at 15 NM and move altitude from 2,500 to 3,000 ft.", 2]
  ],
  "gl10/eg": [
    ["gl10/wx", "How could climbing a little change the cloud clearance I need?", "You may cross from Class G into Class E. Check the minimums on each side of the boundary for the altitude and time of day."],
    ["gl8/gfa", "Why does height above ground matter so much over a ridge?", "At a constant altitude above sea level, rising ground takes away space beneath you. A cloud layer can close the gap entirely."]
  ],
  "gl10/chart": [
    ["gl10/eg", "Why can a level flight cross an airspace floor that follows the ground?", "A floor defined above ground rises and falls with the terrain. Holding the same altitude above sea level can take you from one side of that floor to the other."]
  ],
  "gl10/wx": [
    ["gl8/catgame", "Why doesn’t the airport’s flight category tell me the legal minimums?", "The category summarizes observed visibility and ceiling. It cannot tell you your distance from clouds or which airspace rules apply along your track."],
    ["rg3/alt", "If I stay far enough below the clouds, what limits how low I can fly?", "Minimum safe altitude rules still apply. Consider the people, structures and terrain below you and where you could land after an engine failure."]
  ],
  "gl10/sua": [
    ["gl10/other", "Why check notices when my sectional shows no restricted area?", "A temporary flight restriction can affect a route that looks clear on the chart. Compare its effective times, boundary and altitude limits with your plan.", 3]
  ],
  "gl10/other": [
    ["gl17/eyes", "Why might fast traffic crossing my route seem almost stationary?", "On a collision course, the other aircraft can keep nearly the same bearing while growing larger. Look for size changes as well as movement.", 3]
  ],
  "gl10/rules": [
    ["gl14/wind", "Why use course for a VFR cruising altitude if the compass shows heading?", "Course describes where you intend to travel over the ground. A crosswind can put the nose on the other side of a magnetic course boundary without changing your planned route."],
    ["gl4/radar", "Why might ATC see a target without its altitude?", "A primary radar return can show range and direction. The altitude readout depends on additional information such as an altitude-reporting transponder."]
  ],
  "gl10/scn": [
    ["gl10/overview", "How could I give myself more time for an unanswered call?", "Find the first boundary your planned track and altitude will meet. Pick a point beforehand where you still have room to stay outside if entry requirements aren’t met.", 2]
  ],

  "gl11/pic": [
    ["gl11/inop", "Why can’t an owner’s approval settle whether I can fly with a failed instrument?", "The required equipment and any permitted deferral depend on the aircraft and the flight. The pilot still has to decide whether the airplane is safe to fly."],
    ["gl11/maint", "What does a maintenance signature actually cover?", "A return-to-service entry can cover only the work described. Check for other unresolved defects and required inspections before relying on it.", 1, {rec:2}]
  ],
  "gl11/inop": [
    ["gl2/koel", "How can an item be required even if it’s missing from my VFR equipment mnemonic?", "The aircraft’s approved equipment requirements can add items for a particular kind of operation. Check the list that applies to your airplane."],
    ["gl15/def", "Why could the time I return change the answer for a failed light?", "The rules for using position lights and the definition of night use different clocks. Check the entire planned flight, including a possible delay.", 1, {time:75}]
  ],
  "gl11/maint": [
    ["gl11/ad", "Why look at aircraft hours again after a recent annual?", "A recurring airworthiness directive can come due between annuals. Compare the last compliance entry and the directive’s interval with the time on the aircraft or part."],
    ["rg2/insp", "Why could two inspections on the same day come due at different times?", "Calendar limits keep running while the airplane is parked. An inspection tied to hours in service depends on how much the airplane flies.", 2]
  ],
  "gl11/ad": [
    ["gl11/maint", "Does a signed maintenance entry mean a directive has been satisfied?", "Read the work described in Entry 3. A signature approving an oil change doesn’t establish compliance with a separate directive. Check the work and records for that directive.", 1, {rec:2}]
  ],
  "gl11/ntsb": [
    ["gl11/asrs", "Why might someone make a safety report even after notifying the NTSB?", "A voluntary NASA report can help other pilots learn about a hazard. It does not satisfy a separate duty to notify the NTSB."]
  ],
  "gl11/asrs": [
    ["gl11/ntsb", "Why check the NTSB rules even when everyone walks away?", "Certain serious incidents require immediate notification even without injuries. What happened can matter as much as the visible damage."]
  ],
  "gl11/system": [
    ["gl10/wx", "Why can two pilots remember different VFR visibility rules and both be right?", "The applicable row can change with airspace, altitude and time of day. Locate the airplane first, then read the visibility and cloud clearance requirements together."]
  ],
  "gl11/course": [
    ["fl8/xwind", "What does understanding a crosswind add to being able to calculate one?", "You can predict which way the wind will move the airplane and explain how to control drift while keeping the wheels aligned for touchdown.", 2]
  ],
  "gl11/presolo": [
    ["rg1/solo", "Why isn’t passing the knowledge test enough to fly solo?", "Your instructor also has to verify the required training and proficiency. The endorsement must cover the airplane you’ll fly and be current for that flight."],
    ["gl4/dir", "Why learn the traffic pattern again at a different airport?", "The runway number tells you its approximate direction. Published procedures and traffic pattern indicators tell you which way to turn."]
  ],
  "gl11/priv": [
    ["gl11/current", "If my friends ride for free, why do I still check my logbook?", "Passenger carrying has its own recent experience rules. Those apply even when you cover the entire cost of the flight.", 1, {mode:"pax"}]
  ],
  "gl11/current": [
    ["gl15/def", "Why might a landing logged at night miss the night passenger requirement?", "Logging night time and qualifying for night passenger carriage use different windows. A landing shortly after evening civil twilight may still be too early to count for passengers."]
  ],
  "gl11/scn": [
    ["gl11/inop", "Why revisit a deferred defect if our departure slips into the evening?", "A change from day to night can change the equipment required for the flight. Recheck the deferral for the operation you’ll actually conduct.", 2]
  ],

  "rg1/elig": [
    ["rg1/solo", "Why can’t my student certificate tell me which airplane I can solo?", "The certificate identifies your student status. Your training and instructor endorsements establish which make and model you’re permitted to fly solo."]
  ],
  "rg1/solo": [
    ["gl11/presolo", "Why does a different airport matter if I’m flying the same trainer?", "The airspace, traffic pattern and local procedures can change. Your instructor needs to check your knowledge for the proposed solo airport."]
  ],
  "rg1/lim": [
    ["gl10/wx", "What if the airspace rules allow less visibility than my solo limits?", "Both sets of rules apply, along with any tighter limits in your instructor’s endorsement. Meeting the airspace minimum alone does not establish that you can go."]
  ],
  "rg1/scn": [
    ["wx1/lim", "How could a wind shift put a solo flight outside my instructor’s limit?", "Keep wind speed at 18 kt and turn the wind from 240° toward 180°. Watch the crosswind component move across the 12 kt limit in this example."]
  ],
  "rg2/pic": [
    ["gl11/pic", "Why can a legal airplane at departure become unsafe in flight?", "A new fault can affect whether the airplane can keep flying safely. The pilot must discontinue the flight when an unairworthy mechanical, electrical or structural condition occurs."]
  ],
  "rg2/docs": [
    ["gl1/papers", "Why won’t the documents in the airplane tell me whether an inspection is current?", "The onboard documents and maintenance records answer different questions. Find the applicable inspection entry and compare its date or hours with the flight you plan.", 2]
  ],
  "rg2/insp": [
    ["gl11/ad", "Why might an inspection apply to only one of two identical airplanes?", "Compare the installed part’s model and serial number with the directive. Try FM-4A at 540 and then 541. One digit changes whether this fictional directive applies.", 2]
  ],
  "rg3/eq": [
    ["gl11/inop", "If a broken instrument is optional, why can’t I just ignore it?", "A deferral has to follow the applicable procedure, including any required deactivation or removal and placarding. The fault must also be evaluated for hazards."]
  ],
  "rg3/pre": [
    ["gl5/perf", "Will yesterday’s runway still be long enough today?", "Changes in weight, temperature or wind can change how much runway you need. Compare today’s performance with the distance actually available."]
  ],
  "rg3/fuel": [
    ["gl14/plan", "What does a late checkpoint tell me about the fuel reserve?", "A lower groundspeed may mean more time at the same hourly fuel burn. Use the actual time and fuel remaining to update the plan while alternatives are still available.", 2]
  ],
  "rg3/alc": [
    ["gl17/alc", "How could a cold remedy affect tomorrow morning’s flight?", "A sedating medicine can slow reactions after the symptoms improve. Check the active ingredients and applicable waiting guidance, and consider the illness itself.", 2]
  ],
  "rg3/alt": [
    ["gl9/terrain", "Why consider the wind when deciding whether I’m high enough over rough ground?", "A headwind shortens the ground distance you can glide. A field within reach downwind may be out of reach in the other direction.", 1, {wind:-20}]
  ],
  "rg3/scn": [
    ["gl14/calc", "Why check the fuel plan again when a delay changes my arrival time?", "The wind you expect at the new time can change groundspeed and fuel use. Also check whether the flight now needs a larger night reserve.", 1, {mode:"fuel"}]
  ],

  "gl9/kinds": [
    ["gl9/terrain", "Why choose a landing site while the engine still runs?", "Remaining power can give you time to inspect the approach, compare surfaces and avoid obstacles. Those options shrink if the engine stops.", 2]
  ],
  "gl9/safety": [
    ["gl9/terrain", "Why look beyond the point where I expect to touch down?", "The airplane still needs space to lose its forward speed. A ditch or fence just beyond touchdown can stop the cabin very abruptly.", 2]
  ],
  "gl9/terrain": [
    ["gl9/safety", "Why could a tailwind make the same field much less forgiving?", "At a given touchdown airspeed a tailwind increases groundspeed. The energy to dissipate grows with the square of groundspeed."],
    ["gl9/eft", "Why leave extra room for a turn when judging glide range?", "A turn uses time and height, and reaching the field may still leave you pointed across it. Allow space to line up as well as arrive.", 2, {turnStage:2}]
  ],
  "gl9/eft": [
    ["fl9/forces", "Why is pulling harder in a steep turn back so dangerous?", "The extra load raises stall speed. A tight turn close to the ground leaves little room to recover from a stall.", 1, {bank:60}]
  ],
  "gl9/descent": [
    ["gl13/vsi", "Why cross-check altitude instead of watching the descent rate alone?", "Select Descent and step from 10 to 12 seconds. The airplane starts leveling off before the conventional VSI catches up. Check how much altitude you’re actually losing before changing pitch again.", 1, {seconds:12}]
  ],
  "gl9/fire": [
    ["em2/elec", "Why could a panel stay powered with the master off?", "A separate standby battery may still feed an essential bus. The electrical fire checklist depends on which power sources the airplane has."],
    ["em2/eng", "Why does a suspected engine fire change the usual restart plan?", "Restoring fuel could feed the fire. The fire procedure addresses that hazard while you protect a landing option."]
  ],
  "gl9/ctrl": [
    ["gl2/secctl", "Why might a no-flap approach carry farther than expected?", "Without landing flaps the airplane has less drag and may require a higher approach speed. Both can increase the room needed to land."]
  ],
  "gl9/gear": [
    ["fl8/xwind", "How can a pilot influence which main wheel touches first?", "A small bank lowers the wheel on that side. In a crosswind landing, the pilot combines bank to control drift with rudder to align the airplane.", 2]
  ],
  "gl9/systems": [
    ["gl13/block", "How can one blockage make three instruments disagree with the flight path?", "The airspeed indicator, altimeter and vertical speed indicator all use static pressure. Trapping that pressure affects each reading differently.", 2],
    ["em2/chg", "Why can the radio still work after an alternator failure?", "The battery can supply the electrical load for a limited time. A working radio alone tells you little about whether the battery is charging."]
  ],
  "gl9/door": [
    ["gl16/work", "Why is reaching for a latch particularly distracting just after takeoff?", "A noisy surprise competes with flying the climb and watching for traffic. Keep control and defer troubleshooting until the flight path is secure."]
  ],
  "gl9/imc": [
    ["gl17/sd", "Why might leveling the wings feel like starting a turn?", "Your inner ear can adapt to a sustained turn. Rolling level may then feel like a turn in the opposite direction.", 2, {phase:"stop"}],
    ["fl11/cp", "Why keep scanning if I’m holding the assigned heading?", "Compare the heading with the altitude and vertical speed in Drift. The heading is right, yet the airplane is already high and still climbing.", 1, {maneuver:"Drift"}]
  ],
  "gl9/help": [
    ["gl4/radar", "Why give my position if I’ve already been talking to a controller?", "Radar coverage can disappear as you descend behind terrain. A useful position report can help locate you if the controller loses the target."]
  ],
  "gl9/scn": [
    ["gl9/kinds", "Why consider landing before the problem gets any worse?", "A precautionary landing can preserve control over where and when you land. Waiting for a complete failure may take that choice away."]
  ],
  "em1/fly": [
    ["gl9/terrain", "Why does a glide chart give me more range than I might actually use?", "A headwind reduces distance over the ground. Turns, obstacles and the need to set up an approach also use some of the available height."]
  ],
  "em1/to": [
    ["gl9/eft", "Why can the runway look close but still be out of reach behind me?", "Reacting, establishing a glide and turning back all cost height. Reversing direction alone still leaves the airplane displaced from the centerline.", 2]
  ],
  "em1/restart": [
    ["gl2/fuel", "How could the tanks be full while the engine gets no fuel?", "Fuel has to travel through the entire supply path. On the training Skyhawk, a separate shutoff valve can interrupt flow even with both tanks selected."]
  ],
  "em1/forced": [
    ["gl3/drag", "Why can pulling back to stretch the glide make me fall shorter?", "Below best glide speed, slowing further increases induced drag and worsens the still-air glide ratio. The wing also gets closer to its critical angle.", 1, {speed:80}]
  ],
  "em2/eng": [
    ["gl2/fuel", "Why does an engine fire checklist address more than the mixture?", "Fuel can feed a fire through a damaged line before reaching the engine’s metering system. Tracing the fuel path shows what each shutoff can isolate."]
  ],
  "em2/elec": [
    ["gl2/elec", "Why could switching off the alternator leave a fault energized?", "The battery can still supply the affected circuit. Use the checklist for the installed electrical system to identify the relevant power sources."]
  ],
  "em2/chg": [
    ["gl9/systems", "Why plan for a loss of displays before the battery runs down?", "A single electrical failure can take away several indications. Identify which backups have an independent power source while the main display still works.", 2]
  ],

  "fl8/normal": [
    ["wx4/da", "Why can the runway go by faster on a hot day at the same indicated speed?", "At higher density altitude, the same indicated airspeed corresponds to a higher true airspeed. In calm wind that also means higher groundspeed.", 2]
  ],
  "fl8/xwind": [
    ["wx2/crab", "Why can I be tracking the centerline with the wheels pointing sideways?", "A crab points the nose into the wind to hold the desired ground track. Before touchdown the pilot needs both alignment with the runway and control of sideways drift."]
  ],
  "fl8/stab": [
    ["gl3/ge", "Why does a little extra speed turn into a long float?", "Close to the runway, ground effect reduces induced drag. Excess speed can take longer to bleed off while the wing keeps producing lift."],
    ["fl4/exec", "Why does going around take more than adding power?", "A power change can alter pitch and yaw. The pilot must control attitude, stay coordinated and manage the configuration as the climb develops.", 1, {mode:"trim"}]
  ],
  "fl8/short": [
    ["gl5/speeds", "Why might the fastest climb leave less room over the trees?", "Best rate gives the most altitude per minute. Best angle gives the most height per horizontal distance in still air, which matters near an obstacle."]
  ],
  "fl8/soft": [
    ["gl3/ge", "Why can I lift off a soft surface before I can climb away?", "Ground effect reduces induced drag near the surface. Climbing away too slowly can bring the drag back before enough speed has built up."]
  ],
  "fl8/scn": [
    ["gl5/tochart", "Why compare more than ground roll with the available runway?", "An obstacle can require additional distance before or after the wheels are on the pavement. Use the chart and procedure that match the actual operation."]
  ],
  "fl9/forces": [
    ["gl3/load", "How can the same airplane stall at a higher speed without gaining weight?", "In a coordinated level turn the wing supports a greater load. It reaches the critical angle of attack at a higher airspeed for the same configuration.", 1, {bank:60}]
  ],
  "fl9/fly": [
    ["fl2/turn", "Why does flying the same bank faster use more space?", "At a fixed bank in a coordinated level turn, increasing true airspeed increases turn radius. The airplane also takes longer to change heading by the same amount."]
  ],
  "fl9/risk": [
    ["gl3/load", "Why can pulling to regain altitude make a steep turn worse?", "Pulling to hold altitude in a steep bank raises the load on the wing and the stall speed. At 60° compare holding altitude with easing to 1 G.", 1, {bank:60}]
  ],
  "fl10/poweroff": [
    ["gl3/lift", "How can the wing stall while the nose points downhill?", "The flight path can slope downward more steeply than the wing’s chord line. That can produce a high angle of attack even with a low nose.", 2, {chord:-2,path:-10}]
  ],
  "fl10/poweron": [
    ["gl3/left", "Why does the nose want to swing as I add power at low speed?", "In a typical Skyhawk, high power and high angle of attack strengthen left-turning tendencies. Unequal propeller thrust and spiraling airflow both contribute."]
  ],
  "fl10/other": [
    ["fl3/spin", "Why is skidding the turn to final especially dangerous near a stall?", "Yaw during a stall can make one wing stall more deeply than the other. The resulting roll and yaw can develop into a spin."]
  ],
  "fl10/spin": [
    ["gl3/lift", "Why does a stall warning matter even if the wings still look level?", "A wing can reach its critical angle at many attitudes and airspeeds. Even with wings level, pulling too hard can bring the wing close to a stall.", 1, {angle:12}]
  ],
  "fl10/scn": [
    ["fl9/forces", "Why can a tightening level turn use up my stall margin so quickly?", "As bank steepens, more total lift is needed to hold altitude. At the same speed that requires a higher angle of attack.", 1, {bank:60}]
  ],
  "gl12/what": [
    ["gl8/taf", "Why check the forecast for a range of arrival times?", "A headwind or delay can move the arrival into another forecast period. Check temporary conditions as well as the prevailing forecast across that window.", 2]
  ],
  "gl12/how": [
    ["gl8/gfa", "Why can the airports on both ends look good while the valley route closes?", "The terrain between stations may rise into a cloud deck. Compare terrain and cloud elevations along the route using the same reference."]
  ]
};
