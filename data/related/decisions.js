// These are reading links. A fourth field selects a one-based diagram pane.
export default {
  "gl7/circ": [
    ["gl8/fb", "Why can the windsock disagree with the wind I’ll fly through?", "Surface friction can slow and turn the wind at the runway. For cruise, use the forecast along your route at your altitude. This legacy test sample for Denver at 9,000 ft gives wind from 230° true at 21 kt.", 1, {"group":"2321-04"}],
    ["gl7/press", "Does the shaft on a station plot point where the wind is going?", "It points toward the source. A shaft extending east means wind from 090° true, blowing west. Here two long barbs and a short one add up to 25 kt.", 2]
  ],
  "gl7/press": [
    ["wx1/comp", "Why can a lighter wind be the harder one to land in?", "On Runway 27, 10 kt from 360° is all crosswind. A stronger 15 kt wind from 300° is only 30° off the nose, so just half, 7.5 kt, blows across the runway.", 1, {from:0,kt:10}],
    ["gl7/circ", "Why should I look at the spacing between isobars?", "Compare the same pressure change over two distances. Closer lines mean a stronger pressure gradient, which favors stronger winds. Near the ground, friction and terrain can still change the wind you encounter.", 2, {mode:"map"}]
  ],
  "gl7/local": [
    ["wx3/mech", "Why might the ride get rough just past a ridge?", "Air crossing the ridge can sink and tumble on the downwind side. The downdraft can exceed the airplane’s climb rate. Reverse the wind to see which side is exposed and keep room to turn away.", 2, {kind:"ridge"}],
    ["gl7/fog", "How can a sea breeze bring fog to an airport?", "If moist air cools to saturation over colder water, wind can carry the resulting fog inland.", 1, {mode:"adv"}]
  ],
  "gl7/stab": [
    ["gl7/cloud", "What can a cloud’s shape tell me about the ride?", "Rising air that keeps climbing favors billowing clouds and bumps. Stable air tends to spread a cloud into layers, though wind shear can still make the ride rough.", 2, {"mode":"tcu"}],
    ["gl7/ts", "What turns a growing cloud into a thunderstorm?", "Moisture, instability and lift allow a deep updraft to form. Collisions among ice particles help separate electrical charges, leading to lightning. Compare Cumulus and Mature. Strong turbulence can develop before rain reaches the ground."]
  ],
  "gl7/moist": [
    ["gl7/fog", "Why might a clear night end with a foggy morning?", "Under a clear sky the ground can lose heat quickly. In light winds it can cool the air above it to the dew point, letting fog form."],
    ["gl8/metar", "How can I spot air getting closer to saturation in a METAR?", "Compare 18/16 at 1253Z with 17/16 at 1453Z. Temperature and dew point are now just 1°C apart, so less cooling would bring the air to saturation. A small spread alone can’t predict fog.", 1, {"series":"ceiling", "group":"18/16"}]
  ],
  "gl7/cloud": [
    ["gl8/metar", "Can the ceiling rise while the flight category gets worse?", "Yes. Select 1353Z, then 1453Z to see the 1,200 ft layer thin from broken to scattered. The ceiling rises to 4,000 ft, but visibility falls to 2 statute miles, putting the field in the IFR category.", 1, {"series":"ceiling"}],
    ["gl8/gfa", "Why can a cloud base that looks high at the airport hide a pass?", "Cloud bases vary along the route. At A, the 5,400 ft ceiling plus 4,000 ft of field elevation gives a 9,400 ft MSL base. Choose Clouds to see it dip to 5,500 ft MSL at the 6,000 ft pass."],
    ["gl7/stab", "Will a parcel of air keep rising after the initial push?", "A parcel warmer than the air around it tends to rise. A cooler parcel tends to sink. Compare Unsaturated and Saturated at 3,000 ft. Heat released by condensation slows the rising parcel’s cooling."]
  ],
  "gl7/fog": [
    ["gl7/moist", "If temperature and dew point are close, is fog certain?", "No. Lower the temperature to match the 71 °F dew point to see the air reach saturation at the field. A small spread means little cooling is needed, so check visibility, wind and nearby reports for signs of fog."],
    ["gl2/icing", "Why worry about a thin coat of frost on the wing?", "Even thin frost can disturb airflow, reduce maximum lift and add drag. Compare the shaded wing root with the sunlit tip. Remove all frost before takeoff and recheck the surfaces.", 2, {"area":"shade"}]
  ],
  "gl7/precip": [
    ["gl2/icing", "Why is liquid rain in below-freezing air so dangerous?", "Large supercooled drops can freeze on impact or run back and freeze behind a protected leading edge. In the model, choose Heated edge, then Enter icing and look behind the heated strip. Avoid freezing rain even with ice protection.", 1],
    ["gl8/pirep", "Which part of a pilot report tells me whether the pilot saw icing?", "Find /IC NEG. The pilot reported no icing on that part of the flight. Compare the location, time and altitude with your route. One report of no ice doesn’t clear a whole layer."]
  ],
  "gl7/mass": [
    ["gl7/front", "Why can clouds form where two air masses meet?", "Denser cold air can force warm, moist air upward. The rising air cools and may reach saturation."],
    ["gl7/fog", "What happens when warm, moist air crosses colder land or water?", "Cooling from below can bring the air to its dew point and form advection fog, even with wind blowing.", 1, {"mode":"adv"}]
  ],
  "gl7/front": [
    ["gl8/charts", "Why check the front again for the flight home?", "An analysis shows where the boundary was at one time. Compare Analysis with the 12-hour forecast. Locate each airport relative to the front at the time you’ll be there, then check for updates."],
    ["gl7/precip", "How can rain fall through freezing air beneath a warm front?", "Snow melts in warm air aloft. In a shallow cold layer below, drops may stay liquid but supercooled. A deeper cold layer can give them time to refreeze into ice pellets.", 2]
  ],
  "gl7/ice": [
    ["gl7/precip", "What does a warm layer above freezing air do to falling snow?", "It melts into rain. In a shallow cold layer below, the drops stay liquid and freeze on contact. A deeper cold layer turns them into ice pellets.", 2]
  ],
  "gl8/codes": [
    ["gl8/taf", "How does a forecast show that conditions change at a set time?", "An FM group replaces everything before it. TEMPO marks brief fluctuations inside a window."]
  ],
  "gl8/self": [
    ["gl8/adv", "How do I read an advisory that falls between two forecast times?", "Assume the hazard can be present through the interval if either snapshot shows it, unless more precise timing is given.", 1, 1]
  ],
  "gl7/ts": [
    ["gl7/llws", "Why can a storm upset a landing before the rain reaches the runway?", "Storm outflow can reach the runway ahead of the rain. On a left-to-right approach here, a headwind gives way to a tailwind, which can cut airspeed and lift. A U.S. TAF uses WS only for nonconvective shear, so storms can produce shear without that code.", 1, 2],
    ["gl8/sources", "Why is a gap between radar echoes a poor path through storms?", "Here a three-minute display age hides a 12-minute-old radar scan. Choose Show change. A storm can grow or move into a gap as you approach. Use datalink to plan a wide detour."]
  ],
  "gl7/llws": [
    ["wx3/shear", "Why could the airspeed change suddenly on short final?", "Wind shear can change the airflow over the wing before groundspeed changes much. Compare Headwind with Tailwind to see how a brief airspeed gain can turn into a sharp loss. Stay clear of suspected microbursts."],
    ["gl7/ts", "Where does the gust of wind ahead of a thunderstorm come from?", "Downdraft air hits the surface and spreads outward. Its leading edge, the gust front, can arrive before the rain. Compare Mature with Dissipating. A weakening storm can still produce dangerous outflow.", 1, {mode:"ma"}]
  ],
  "gl7/scn": [
    ["gl8/brief", "It looks good for takeoff. What could keep me from getting home?", "Compare forecast conditions for departure and return. Here temporary mist, 2 SM visibility and an 800 ft ceiling could affect the return. Before leaving, decide where to wait or land if conditions worsen."]
  ],

  "gl8/metar": [
    ["gl7/cloud", "Does every layer above the airport count as a ceiling?", "The ceiling is the lowest broken or overcast layer, or vertical visibility in a complete obscuration. Increase the lower layer’s coverage from 4/8 to 5/8. It becomes the ceiling without changing height.", 3],
    ["gl8/taf", "How do I check whether the forecast is keeping up?", "Compare the METAR with the TAF for that airport and time. At 13Z on the 11th, a brief drop to 3 SM visibility and an 800 ft ceiling would fit this TEMPO group. If conditions differ, check for newer reports and forecast amendments.", 1, {"group":"1112/1114"}]
  ],
  "gl8/taf": [
    ["gl14/latlong", "Why might tomorrow’s date apply to my flight tonight?", "TAFs use UTC. Here 21:30 Friday in Eastern daylight time plus four hours gives 0130Z Saturday. Carry the date forward when you cross midnight. Switching to standard time changes the offset.", 2],
    ["gl8/gfa", "Why can’t I use the destination forecast for the whole descent?", "A U.S. TAF covers conditions within five statute miles of the center of the airport’s runway complex. Your descent can start well outside that area. Here both airports show VFR while the pass is in cloud."],
    ["gl8/metar", "How can I tell whether poor conditions are forecast or already happening?", "A METAR reports an observation. In METAR 1, 121653Z means the 12th at 1653 UTC. The station reported 3 statute miles visibility and a 1,200 ft ceiling then. Check the newest report before relying on that picture.", 1, {"group":"121653Z"}]
  ],
  "gl8/catgame": [
    ["gl8/gfa", "Does a green airport symbol mean I can fly the route VFR?", "No. Green describes ceiling and visibility at one field. Select Clouds to see why the pass is blocked even though both airports show VFR. Check terrain, visibility, cloud clearances and any stricter solo limits along the route."],
    ["gl7/fog", "Why can it be harder to see the runway than the visibility report suggests?", "The surface visibility report can miss a patch of fog on final. Compare Down 90° with 3°. A runway visible from overhead can disappear on approach because you’re looking through a much longer stretch of fog.", 2]
  ],
  "gl8/fb": [
    ["gl14/wind", "Why does the same forecast wind change both my heading and my arrival time?", "Pointing into the crosswind keeps you on course but leaves less of your airspeed along the route. Here a headwind slows you further. Set “Wind from” to 225° and watch the correction reverse as groundspeed rises."],
    ["gl7/llws", "What if the surface wind is light and the wind just above it is strong?", "Approaching eastbound, the headwind here changes from 40 kt at 1,500 ft to 6 kt at the surface. The faster that change occurs, the less time the airplane has to respond. Airspeed can fall sharply."],
    ["gl8/fbcalc", "How much can a different wind aloft change my arrival time?", "Here 60 NM takes about 33 minutes at 110 kt over the ground and 24 minutes at 152 kt. Reverse the course and compare again. Include climb and descent time in a real plan."]
  ],
  "gl8/fbcalc": [
    ["wx2/wca", "Why can’t I count on the tailwind home to repay the headwind out?", "You spend more time in the headwind than in the tailwind. Change Course from 360° to 180° to see groundspeed rise from 90 to 130 kt. Two equal legs still take longer than in calm air.", 1, {"from":0, "kt":20}],
    ["gl8/fb", "Why should I check the station and altitude before comparing forecast winds?", "In this legacy sample, compare AMA at 6,000 ft with DEN at 9,000 ft. Wind changes from 270° at 14 kt to 230° at 21 kt. With both location and height changing, you can’t isolate the effect of climbing over AMA.", 1, {"group":"2714"}]
  ],
  "gl8/sources": [
    ["gl8/obs", "Why could fresh radar still miss low precipitation?", "The beam samples higher air as range increases. At 90 NM the lower edge here is about 5,400 ft above the antenna. A shower topping out at 4,000 ft above the antenna can pass entirely underneath.", 2],
    ["gl8/atcwx", "What could hide behind a strong return on airborne radar?", "Heavy rain can absorb and scatter enough radar energy to hide a more distant storm. Leave Heavy rain selected and switch the far storm off and on. The view outside changes while the radar picture stays the same.", 2]
  ],
  "gl8/brief": [
    ["gl8/taf", "Which TAF groups apply at 1715Z?", "Read both the prevailing forecast and the temporary group. At 1715Z, temporary 2-mile visibility in rain and an 800 ft ceiling are possible. Move the arrival to 1800Z and check the new prevailing group.", 2],
    ["gl14/plan", "How can extra flying time use up the fuel margin?", "The next 90 NM is three times the last 30 NM. If that took 20 minutes, allow another hour at the same groundspeed. Burning 10 gal/h leaves 7 of your 17 gallons, below the 10-gallon goal.", 2]
  ],
  "gl8/pirep": [
    ["wx3/mech", "Why could a nearby airplane find rough air while mine is still smooth?", "Air can be smooth on one side of a ridge and rough just downwind. Reverse the wind to see where the eddies move. Compare the report’s altitude and position with the wind and terrain on your route.", 2, {"kind":"ridge"}]
  ],
  "gl8/charts": [
    ["gl7/front", "Why might the weather change before the front reaches the airport?", "Warm, moist air can rise over colder air well ahead of a warm front, bringing clouds and rain. Switch from 15Z to 18Z. The ceiling drops from 2,500 to 600 ft while the surface front is still west of the field.", 2, {"boundary":"warm"}]
  ],
  "gl8/gfa": [
    ["gl10/wx", "Why might flying lower fail to open a route under the clouds?", "The base is 3,000 ft above a 1,000 ft field. Staying 500 ft below it in Class E here limits you to 3,500 ft MSL. Lower the base until that conflicts with the 2,700 ft personal minimum.", 2]
  ],
  "gl8/adv": [
    ["gl8/pirep", "What can another pilot tell me that a hazard area can’t?", "A pilot reports conditions actually encountered. In this descent, /TB places light to moderate turbulence between 4,000 and 6,000 ft MSL. Compare the report’s location, time and aircraft type with your flight.", 1, {"group":"/TB"}]
  ],
  "gl8/outlook": [
    ["gl8/adv", "Why check advisories if my detour misses the severe weather risk area?", "A severe storm outlook can miss other hazards. Here the detour crosses a ridge at 17Z. Compare the 15Z and 18Z turbulence forecasts at your altitude. A hazard can move across your route between forecasts."]
  ],
  "gl8/obs": [
    ["gl7/cloud", "Why can’t I read the ceiling from a bright satellite image?", "A satellite sees the cloud tops. For a ceiling you need cloud coverage and base height from below. Change the lower layer from scattered to broken while keeping its height fixed.", 3],
    ["gl8/pirep", "Can I use a pilot report from 6,500 ft if I’ll fly at 5,000 ft?", "Read the whole report. Here /FL065 marks where the descending pilot first met haze. The /TB group places turbulence from 4,000 to 6,000 ft MSL, including your altitude.", 1, {"group":"/FL065"}]
  ],
  "gl8/atcwx": [
    ["gl8/sources", "Why might ATC and my tablet show different storm positions?", "Different scans and update times can put a moving storm in different places on two displays. Compare Radar scan, Mosaic and Now. Even a new picture can contain old data. Give storms plenty of room."]
  ],
  "gl8/scn": [
    ["gl14/lost", "Why turn back when there’s an airport straight ahead?", "Here the route to Cedar Flat (X34) leads into lowering clouds. Open Compare airport data and look for a suitable runway behind you in clear weather. Check terrain, airspace and fuel while you still have room to turn.", 1, {"mode":"div"}]
  ],

  "gl10/overview": [
    ["gl10/chart", "How can I tell where a shelf begins without the 3D view?", "Find the sector containing your position. A shelf’s top number gives the ceiling and the lower number gives the floor, in hundreds of feet MSL. Check which side of each boundary you’re on.", 2],
    ["gl10/rules", "If I stay below a Class B shelf, why check my equipment?", "This Skyhawk is below Bravo but only 15 NM out, inside the 30 NM Mode C veil. It still needs an altitude-reporting transponder and ADS-B Out. Check the separate rules and exceptions in §§ 91.215 and 91.225.", 2]
  ],
  "gl10/classes": [
    ["gl4/radar", "Does a transponder code mean I can enter Class B?", "No. The code on the radar display helps ATC identify you. Wait for an explicit Class B clearance before entering. Solo students also need the required endorsements and must check airport restrictions.", 1, {"source":"mode"}],
    ["gl10/overview", "Why might I need a clearance even if I never turn toward the airport?", "A climb alone can take you into Bravo. Stay 15 NM out here and climb from 2,500 to 3,000 ft. At the floor you’re already inside. Get the clearance before reaching it.", 2]
  ],
  "gl10/eg": [
    ["gl10/wx", "How could climbing a little change the cloud clearance I need?", "By day in Class G at or below 1,200 ft AGL, stay clear of clouds. If you climb into Class E below 10,000 ft MSL, you need 500 ft below, 1,000 ft above and 2,000 ft horizontally. Select E to check the visibility requirement too.", 1, {"space":"G"}],
    ["gl8/gfa", "Why does height above ground matter so much over a ridge?", "In level flight, each foot of rising ground takes away a foot of terrain clearance. Here the pass reaches 6,000 ft MSL and the cloud base is 5,500 ft MSL. Dropping lower can’t open that route."]
  ],
  "gl10/chart": [
    ["gl10/eg", "Can the airspace change while I hold 4,900 ft?", "Yes. Compare West and East. At 4,900 ft MSL you’re below the 5,200 ft Class E floor on one side and above the 4,700 ft floor on the other. Use the same altitude reference."]
  ],
  "gl10/wx": [
    ["gl8/catgame", "Why doesn’t the airport’s flight category tell me the legal minimums?", "Flight category summarizes ceiling and visibility at the station. It can’t tell you your flight visibility or distance from clouds. Use airspace, altitude and time of day to find your minimums in § 91.155."],
    ["rg3/alt", "If I stay far enough below the clouds, what limits how low I can fly?", "The minimum safe altitude rules still apply. Over the congested town here, the highest obstacle within 2,000 ft horizontally tops out at 2,650 ft MSL. Add 1,000 ft for 3,650 ft MSL. Check emergency landing options too."]
  ],
  "gl10/sua": [
    ["gl10/other", "Why check notices when my sectional shows no restricted area?", "A temporary flight restriction can affect an otherwise clear route. Here you enter at 1355Z and leave at 1407Z. The restriction takes effect at 1400Z, while you’re still inside.", 3]
  ],
  "gl10/other": [
    ["gl17/eyes", "Why might fast traffic crossing my route seem almost stationary?", "On a collision course, the other aircraft can keep nearly the same bearing while growing larger. Look for size changes as well as movement.", 3]
  ],
  "gl10/rules": [
    ["gl14/wind", "Which direction counts for cruising altitude if my wind correction takes my heading across 180°?", "Use magnetic course. With zero variation here, the 175° course calls for odd thousands plus 500 ft MSL even with a 185° heading. The usual § 91.159 rule covers level VFR cruise above 3,000 ft AGL and below 18,000 ft MSL.", 1, {"course":175, "from":265, "speed":20, "tas":115}],
    ["gl4/radar", "Why might ATC see a target without its altitude?", "A primary radar echo gives range and bearing. Reporting altitude requires another source, such as a transponder with altitude reporting. Compare Primary with Mode A/C to see what the transponder adds."]
  ],
  "gl10/scn": [
    ["gl10/overview", "What if I’m almost at the Class B boundary and ATC hasn’t answered?", "Stay outside until cleared. At 2,500 ft and 15 NM out here, you have just 5 NM before entry. Identify the boundary at your altitude and call while there’s room to turn away.", 2]
  ],

  "gl11/pic": [
    ["gl11/inop", "Why can’t an owner’s approval settle whether I can fly with a failed instrument?", "The owner can’t waive an equipment requirement. For this trainer without an approved minimum equipment list, work through all four checks. Even an optional item requires proper handling and a safety determination under § 91.213(d)."],
    ["gl11/maint", "What does a maintenance signature actually cover?", "In Entry 3, the mechanic signs off the oil change. Under § 43.9 that signature approves only the work performed. You still need to check required inspections, outstanding defects and the airplane’s condition today.", 1, {rec:2}]
  ],
  "gl11/inop": [
    ["gl2/koel", "How can an item be required even if it’s missing from my VFR equipment mnemonic?", "Operating limitations can require equipment for a particular flight. Pick an item and compare the day and night columns. Even with a zero, check other rules and the procedure for inoperative equipment."],
    ["gl15/def", "Could a failed position light rule out the return while I’m still logging daytime flight?", "Yes. Here evening civil twilight ends at 20:00, but sunset is 19:30. In the lower 48 you need working position lights from sunset to sunrise. Compare 19:45 with both cutoffs.", 1, {time:75}]
  ],
  "gl11/maint": [
    ["gl11/ad", "Why look at aircraft hours again after a recent annual?", "A recurring airworthiness directive can come due between annuals. Here the next action is due at 1,455 hours and the airplane has 1,452.5. A three-hour trip would run half an hour past the limit."],
    ["rg2/insp", "Why could two inspections on the same day come due at different times?", "An annual approved in April 2025 normally runs through April 30, 2026, even if the airplane sits parked. Where the 100-hour rule applies, track time in service too. Compare April 30 with At 99 h.", 2]
  ],
  "gl11/ad": [
    ["gl11/maint", "Does a signed maintenance entry mean a directive has been satisfied?", "Entry 3 approves an oil change. Look for the specific airworthiness directive number, revision date and method of compliance in the records. If the action recurs, check when it’s due again.", 1, {rec:2}]
  ],
  "gl11/ntsb": [
    ["gl11/asrs", "Why might someone make a safety report even after notifying the NTSB?", "A voluntary NASA report can help others learn what went wrong, though it doesn’t guarantee a penalty waiver. Select Contact and compare NASA with NTSB. After an in-flight collision, the operator must notify the NTSB immediately.", 2]
  ],
  "gl11/asrs": [
    ["gl11/ntsb", "Why check the NTSB rules even when everyone walks away?", "The operator must notify the NTSB immediately after an in-flight fire even without injuries. Compare Lining only with Spar damaged. The extent of damage can affect whether a written report is also required."]
  ],
  "gl11/system": [
    ["gl10/wx", "Why can two pilots remember different VFR visibility rules and both be right?", "In basic daytime airplane VFR, Class G at or below 1,200 ft above the surface requires 1 SM flight visibility. Class E below 10,000 ft MSL requires 3 SM. Check solo student limits too.", 1, {"space":"G"}]
  ],
  "gl11/course": [
    ["fl8/xwind", "I’ve calculated a crosswind from the right. What changes at touchdown?", "In a wing-low landing you bank right to stop leftward drift and use left rudder to align the nose. The right main normally touches first. Reverse the wind and follow each control separately.", 2]
  ],
  "gl11/presolo": [
    ["rg1/solo", "I passed the pre-solo test. Can I go fly by myself?", "Your instructor also needs to review any missed answers, verify your flight training and proficiency, and endorse your logbook. Check the specific make and model, the 90-day window and any limits on the flight."],
    ["gl4/dir", "Why learn the traffic pattern again at a different airport?", "Two airports can both have a Runway 27 and put downwind on opposite sides. Leave 27 selected and compare Left with Right. Check the pattern for the exact airport and runway."]
  ],
  "gl11/priv": [
    ["gl11/current", "If my friends ride for free, why do I still check my logbook?", "Passenger currency still applies. For this daytime Skyhawk flight, look for three qualifying takeoffs and three landings in the preceding 90 days as sole manipulator of the controls. Move Practice past day 90.", 1, {mode:"pax"}]
  ],
  "gl11/current": [
    ["gl15/def", "Why might a landing logged at night miss the night passenger requirement?", "At 20:15 here, civil twilight has ended, so you can log night time. The night passenger window opens an hour after sunset, at 20:30. That landing misses it by 15 minutes."]
  ],
  "gl11/scn": [
    ["gl11/inop", "Why revisit a deferred defect if our departure slips into the evening?", "The deferral covered a particular operation. Working position lights become mandatory here at sunset, before civil twilight ends. Compare your new finish time with sunset before you depart.", 2]
  ],

  "rg1/elig": [
    ["rg1/solo", "Why can’t my student certificate tell me which airplane I can solo?", "Your instructor signs your logbook for a specific make and model after the required training. Compare Skyhawk and Piper, then try After a break. Both the airplane and the date of the flight matter."]
  ],
  "rg1/solo": [
    ["gl11/presolo", "Why does a different airport matter if I’m flying the same trainer?", "The pre-solo test covers the airspace and procedures at the airport where you’ll solo. Compare the two Runway 9 patterns here. Review the new airport and the endorsements needed for your plan with your instructor."]
  ],
  "rg1/lim": [
    ["gl10/wx", "What if the airspace rules allow less visibility than my solo limits?", "Meet every applicable limit. Under § 61.89 a solo student needs both flight and surface visibility of at least 3 SM by day or 5 SM at night, plus visual reference to the surface. Stricter limits still apply.", 1, {"space":"G"}]
  ],
  "rg1/scn": [
    ["wx1/lim", "How could a wind shift put a solo flight outside my instructor’s limit?", "On Runway 18, shift an 18 kt wind from 180° to 240°. The crosswind goes from zero to 15.6 kt, over this instructor’s 12 kt limit. Switching runway ends won’t reduce its size.", 1, {"from":180}]
  ],
  "rg2/pic": [
    ["gl11/pic", "What if the controls bind even though the inspection records look good?", "Stop the check without forcing the controls. Under § 91.7 the pilot in command must determine whether the airplane is safe to fly today. Resolve the fault before flight, even with a current annual."]
  ],
  "rg2/docs": [
    ["gl1/papers", "Where do I check whether this airplane is due for an inspection?", "Check the maintenance records for the last inspection, its approval and time in service since then. Compare School trainer with Your airplane. Who supplies the airplane for paid instruction can change which inspection applies.", 2]
  ],
  "rg2/insp": [
    ["gl11/ad", "Why might a directive apply to only one of two similar airplanes?", "Check the actual installed part. With FM-4A selected, compare serials 540 and 541. This fictional directive covers 541 through 600 inclusive. A match means you need to check the required action and compliance records.", 2]
  ],
  "rg3/eq": [
    ["gl11/inop", "If a broken instrument is optional, why can’t I just ignore it?", "For this trainer without an approved minimum equipment list, § 91.213(d) requires proper removal or deactivation, placarding and any required records. A qualified pilot or maintenance person must also determine the fault poses no hazard."]
  ],
  "rg3/pre": [
    ["gl5/perf", "Will yesterday’s runway still be long enough today?", "Weight, temperature, wind and surface can all change the runway needed. Raise Temperature from 20 to 40 °C on this 2,500 ft runway. The ground roll still fits, but the total distance over a 50 ft obstacle exceeds the runway.", 1, {"rwy":2500}]
  ],
  "rg3/fuel": [
    ["gl14/plan", "What does a late checkpoint tell me about the fuel reserve?", "If 30 NM took 20 minutes, the next 90 NM takes an hour at the same groundspeed. Here that leaves 7 gallons against a 10-gallon target. Verify remaining fuel and consider a closer landing early.", 2]
  ],
  "rg3/alc": [
    ["gl17/alc", "How could a cold remedy affect tomorrow morning’s flight?", "Some cold medicines slow reactions well after you feel better. Compare active ingredients and FAA guidance. The label’s dosing interval alone can’t tell you when it’s safe to fly. Consider the illness too.", 2, {"product":"first"}]
  ],
  "rg3/alt": [
    ["gl9/terrain", "Why consider the wind when deciding whether I’m high enough over rough ground?", "In this straight glide, 3,000 ft above the fields gives 4.5 NM in calm air. A 20 kt headwind cuts that to about 3.2 NM. Leave extra height to turn, clear obstacles and set up the landing.", 1, {wind:-20}]
  ],
  "rg3/scn": [
    ["gl14/calc", "Why check the fuel plan again when a delay changes my arrival time?", "Recheck the winds and whether you’ll fly at night. For VFR in an airplane, § 91.151 requires fuel at departure to reach the first intended landing plus at least 30 minutes by day or 45 at night at normal cruise. Switch to Night to see the extra 2 gallons at 8 gal/h.", 1, {"mode":"fuel", "gph":8, "gs":80}]
  ],

  "gl9/kinds": [
    ["gl9/terrain", "Why choose a landing site while the engine still runs?", "Power can give you time to inspect the approach and choose a safer option. Compare Road with Closer look. A straight, empty surface can hide obstructions. An engine failure may leave little chance to look elsewhere.", 2]
  ],
  "gl9/safety": [
    ["gl9/terrain", "Why look beyond the point where I expect to touch down?", "Touchdown starts the ground roll. A ditch, fence or tree line just beyond that point could stop the airplane abruptly. In Trees, compare the two approaches and the room left to slow down.", 2, 2]
  ],
  "gl9/terrain": [
    ["gl9/safety", "Why could a tailwind make the same field much less forgiving?", "At the same touchdown airspeed a tailwind increases groundspeed. Energy rises with the square of speed. A 20% increase in groundspeed means 44% more energy to absorb at the same weight."],
    ["gl9/eft", "Why leave extra room for a turn when judging glide range?", "Here a 180° turn would leave you about 4,200 ft to one side of the runway, twice the turn radius. The airplane runs out of height before it can finish that turn, much less line up.", 2, {turnStage:2}]
  ],
  "gl9/eft": [
    ["fl9/forces", "Why is pulling harder in a steep turn back so dangerous?", "Pulling harder raises load and stall speed. A stall just after takeoff leaves little recovery room. After an engine failure just airborne in this trainer, protect airspeed and land ahead, turning only as needed to avoid hazards.", 1, {bank:60}]
  ],
  "gl9/descent": [
    ["gl13/vsi", "Why cross-check altitude instead of watching the descent rate alone?", "A conventional vertical speed indicator lags as you level off. Here at 12 seconds the needle still shows 260 ft/min down while the airplane descends at just 10 ft/min. Cross-check attitude and altitude before changing pitch again.", 1, {"seconds":12, "down":true}]
  ],
  "gl9/fire": [
    ["em2/elec", "Why could part of the panel stay powered with the master off?", "Compare Round gauges with G1000. The standby battery in this G1000 example can still feed the essential bus. Its electrical fire checklist addresses that battery separately. Use the procedure for the installed system."],
    ["em2/eng", "Why does a suspected engine fire change the usual restart plan?", "Restoring fuel could feed the fire. Keep control and follow the engine fire procedure for the airplane. In this 172S example it cuts off fuel and leads to a forced landing without a restart attempt."]
  ],
  "gl9/ctrl": [
    ["gl2/secctl", "Why might a no-flap approach carry farther than expected?", "With flaps up you have less drag and may need a higher approach speed. Both can increase landing distance. Increase Deflection to see the drag change, then use the no-flap procedure and performance data for your airplane.", 1, {"device":"slotted", "deflection":0}]
  ],
  "gl9/gear": [
    ["fl8/xwind", "How can a pilot influence which main wheel touches first?", "Bank lowers the wheel on that side. In this crosswind example the right wing is low and the right main touches first. For a flat main tire, the 172S procedure puts the good tire down first.", 2]
  ],
  "gl9/systems": [
    ["gl13/block", "How can one blockage make three instruments disagree with the flight path?", "All three share a blocked static line. The altimeter freezes at 4,500 ft and the vertical speed indicator settles at zero. With the pitot clear, airspeed reads low here. Select Below to see it read high.", 1, {"fault":"static", "position":"climb"}],
    ["em2/chg", "Why can the radio still work after an alternator failure?", "The battery can run the radio for a limited time. Compare Cruise with Later and check the sign of the battery current. A normal-sounding radio can hide a discharge. Follow the charging-system checklist promptly."]
  ],
  "gl9/door": [
    ["gl17/stress", "Why is reaching for a latch particularly distracting just after takeoff?", "Looking down at the latch can hide a growing bank when you’re close to the ground. Fly the airplane first and leave the latch alone. In this radio example, compare Overload with Simplify and watch the bank angle.", 1, {"phase":"busy"}]
  ],
  "gl9/imc": [
    ["gl17/sd", "Why might leveling the wings feel like starting a turn?", "Your inner ear can adapt to a sustained turn. Rolling level may then feel like turning the opposite way. Without a reliable horizon, trust the working flight instruments and keep scanning them.", 2, {phase:"stop"}],
    ["fl11/cp", "Why keep scanning if I’m holding the assigned heading?", "Here the heading is right at 120°, but the airplane is at 4,700 ft against an assigned 4,500 ft and still climbing at 200 ft/min. A scan catches what a single instrument can miss.", 1, {maneuver:"Drift"}]
  ],
  "gl9/help": [
    ["gl4/radar", "Why give my position if I’ve already been talking to a controller?", "A descent behind terrain can cut off radar coverage. Select High ridge. Giving your position, altitude and intentions while you have contact can help ATC locate you and arrange assistance if the target disappears."]
  ],
  "gl9/scn": [
    ["gl9/kinds", "Why consider landing before the problem gets any worse?", "Compare Running rough with Power lost. A precautionary landing while the engine still runs can preserve a choice of where and when to land. Once power is gone, you’re limited to gliding distance."]
  ],
  "em1/fly": [
    ["gl9/terrain", "Why does a glide chart give me more range than I might actually use?", "Here the line runs to ground level in a straight glide. A headwind cuts that distance. You also need height to turn, clear obstacles and line up. A field at the edge leaves no margin.", 1, {"alt":4000}]
  ],
  "em1/to": [
    ["gl9/eft", "Why can the runway look close but still be out of reach behind me?", "In this example, 300 ft lasts just 18 seconds. Subtract four seconds to react and you’ve turned only 42° when you reach the ground. After a failure just airborne, protect airspeed and land ahead, avoiding hazards.", 2]
  ],
  "em1/restart": [
    ["gl2/fuel", "How could the tanks be full while the engine gets no fuel?", "A closed shutoff can block fuel even with BOTH selected. Compare Closed and Open in the model. In flight, protect your glide and landing option first. Attempt a restart only when appropriate and time permits.", 1, {"shut":true}]
  ],
  "em1/forced": [
    ["gl3/drag", "Why can pulling back to stretch the glide make me fall shorter?", "Slowing below best glide increases induced drag, steepens the still-air glide and brings the wing closer to a stall. Move the slider left to see drag rise in this level-flight model. Use the published glide speed for the situation and choose a reachable landing area.", 1, {"speed":80, "curve":"induced"}]
  ],
  "em2/eng": [
    ["gl2/fuel", "Why does an engine fire checklist address more than the mixture?", "Mixture cutoff can’t stop a leak between the shutoff valve and the fuel metering unit. Choose Closed in the drawing to see how the valve blocks fuel from both tanks. Follow the complete fire checklist.", 1, {"part":"shut"}]
  ],
  "em2/elec": [
    ["gl2/elec", "Why could switching off the alternator leave a fault energized?", "The battery can still power the faulty circuit. In the model, turn on the landing light with the alternator offline and watch the battery discharge increase. For an electrical fire, follow the aircraft’s fire checklist.", 1, {"case":"altfail"}]
  ],
  "em2/chg": [
    ["gl9/systems", "Why plan for a loss of displays before the battery runs down?", "A backup display may share the failed screen’s sensors or power. Compare Blank screen with Both screens. Identify independent instruments before you need them and follow the charging-system checklist while electrical power remains.", 2]
  ],

  "fl8/normal": [
    ["gl3/left", "Why do I need right rudder on the takeoff roll?", "At high power and low speed, the propeller’s slipstream and other effects yaw the nose left. Right rudder holds the centerline. As speed builds, the rudder works better and you need less of it."]
  ],
  "fl8/xwind": [
    ["wx2/crab", "Why can the nose point sideways while I track the centerline?", "A crab aims the nose into the wind to cancel drift. Switch to Sideslip. In this trainer, banking into the wind controls drift while opposite rudder aligns the wheels with the runway for touchdown."]
  ],
  "fl8/stab": [
    ["gl3/ge", "Why does a little extra speed turn into a long float?", "Close to the runway, ground effect reduces induced drag. The wing can keep supporting the airplane as excess speed bleeds off slowly. Each extra second airborne uses runway you may need for stopping."]
  ],
  "fl8/short": [
    ["vs1/unmarked", "Why might the fastest climb leave less room over the trees?", "Best rate gains the most height per minute. Best angle gains the most per distance in still air. On a short-field takeoff, use the handbook’s obstacle speed for that flap setting."]
  ],
  "fl8/soft": [
    ["gl3/ge", "Why can I lift off a soft surface before I can climb away?", "Ground effect reduces induced drag near the surface. Climbing away too slowly can bring the drag back before enough speed has built up.", 1, {"height":"tenth"}]
  ],
  "fl8/scn": [
    ["wx1/comp", "How much of a gusty wind acts across the runway?", "Only the crosswind component. At 30° off the runway it’s half the wind speed, and at 60° it’s close to 90%. Apply that to the gust speed when you compare it with your limit."]
  ],
  "fl9/forces": [
    ["gl3/load", "How can the same airplane stall at a higher speed without gaining weight?", "Compare wings level with 60° of bank. In the coordinated level turn, the wings carry twice the load. They reach the critical angle of attack at a higher speed even though weight stays the same.", 1, {bank:60}]
  ],
  "fl9/fly": [
    ["fl2/turn", "Why does flying the same bank faster use more space?", "At a fixed bank in a coordinated level turn, radius grows with true airspeed squared. Compare 90 with 120 kt. Increasing speed by a third increases the radius by about 78% in still air."]
  ],
  "fl9/risk": [
    ["gl3/load", "Why can pulling to regain altitude make a steep turn worse?", "A coordinated level turn at 60° already takes twice the airplane’s weight in lift. Pulling harder adds load and raises stall speed. Choose 45° and watch both drop while the airplane holds altitude.", 1, {"bank":60}]
  ],
  "fl10/poweroff": [
    ["gl3/lift", "How can the wing stall while the nose points downhill?", "Here the wing chord points 2° down but the path through the air points 10° down. The angle between them is 8°. Steepen the descent at the same pitch and that angle grows toward the stall.", 2, {chord:-2,path:-10}]
  ],
  "fl10/poweron": [
    ["gl3/left", "Why does the nose want to swing as I add power at low speed?", "In this Skyhawk, spiraling propeller wash pushes the tail right. At high angle of attack, the descending blade on the right can pull harder too. Compare Slipstream with P-factor. Both can yaw the nose left."]
  ],
  "fl10/other": [
    ["fl3/spin", "Why is skidding the turn to final especially dangerous near a stall?", "Extra inside rudder forces the nose around and adds yaw. If you stall while yawing, one wing can stall more deeply and a spin can develop. Go around if you can’t join final safely."]
  ],
  "fl10/spin": [
    ["gl3/lift", "Why does a stall warning matter even if the wings still look level?", "Wing angle to the airflow matters even when bank is zero. In the drawing, raise angle of attack without changing speed. The flow separates above the critical angle. Reduce angle of attack promptly at the warning.", 1, {angle:12}]
  ],
  "fl10/scn": [
    ["fl9/forces", "Why can a tightening level turn use up my stall margin so quickly?", "As bank steepens, more total lift is needed to hold altitude. At the same speed that requires a higher angle of attack.", 1, {bank:60}]
  ],
  "gl12/what": [
    ["gl8/taf", "Why check the forecast for a range of arrival times?", "A headwind can delay your arrival into different conditions. Here temporary weather is possible until 1800Z, when a new prevailing forecast starts. Check the whole arrival window and get updates before relying on improvement.", 2]
  ],
  "gl12/how": [
    ["gl8/gfa", "Why can the airports on both ends look good while the valley route closes?", "The pass reaches 6,000 ft MSL, above the 5,500 ft cloud base there. Both airports show VFR while the pass is in cloud. Wait or choose a route with room to turn away."]
  ]
};
