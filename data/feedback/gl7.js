import rev from "../revisions/gl7.js?v=026efb1c50";
import { applyFeedback } from "../revisions/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "gl7k-01": {"An overcast, windy night with the wing surface below freezing": "Cloud cover slows the loss of heat from the surface, and wind mixes the air. Clear, calm nights let the wing cool the most.", "A clear, calm night with the wing surface well above freezing": "Moisture deposited on a surface well above freezing forms dew. Frost needs a surface below freezing."},
  "gl7k-02": {"Add a few knots to rotation speed and depart": "Extra speed doesn’t remove the hazard. Frost can sharply reduce lift and add drag, so the airplane must be free of frost before flight.", "Clear frost from the windshield and leading edges only": "Frost anywhere on the wing disturbs the airflow. Clean the entire airplane of frost before beginning the flight."},
  "gl7-01": {
    "Toward the west": "Face north, the direction the air is traveling. West is on your left. In the Northern Hemisphere the Coriolis effect acts to the right. Your right hand points east.",
    "Toward the south": "South would be straight back along the air’s path. Picture a sideways bend. Air moving north in the Northern Hemisphere bends to its right, which is east."
  },
  "gl7-02": {
    "Counterclockwise": "Counterclockwise takes you around a Northern Hemisphere low. Put a clock face over the high instead. The wind aloft generally moves from twelve toward three.",
    "Straight in toward the center": "Pressure is highest at the center, so the pressure difference pushes air away from it. Earth’s rotation deflects the moving air to the right, giving clockwise flow around the high.",
    "Straight out from the center": "Straight out shows which way the pressure difference pushes. Add the rightward deflection due to Earth’s rotation and the wind aloft generally follows the contours clockwise."
  },
  "gl7-03": {
    "Descending air expands and cools": "Follow the pressure as the air sinks. It increases, squeezing the air and warming it. That warming moves the air farther from saturation and makes cloud growth harder.",
    "Rising air dries as it reaches saturation": "Lift moist air to saturation and water can start condensing into cloud. A broad high often does the reverse. Sinking air warms under compression, tending to evaporate cloud droplets.",
    "High pressure removes all low-level moisture": "A foggy morning under a high is quite possible. Sinking air warms aloft and can leave a stable layer over damp surface air, slowing the upward mixing that builds towers."
  },
  "gl7-04": {
    "South of a high or north of a low": "Both of those paths favor a westbound flight. For eastward flow, trace the arrows on the opposite sides of the circles, north of a clockwise high or south of a counterclockwise low.",
    "North of either pressure center": "North works for a high. Trace the top of a low counterclockwise and your finger moves west. Move to the bottom of that same circle for an eastbound tailwind.",
    "South of either pressure center": "The south side of a low can help you east. On the south side of a high, clockwise flow heads west. Try the north side of the high and check winds aloft."
  },
  "gl7-05": {
    "15 kt from the left": "The air travels left across your path. The shaft points back toward its source in the east. That’s on your right as you face north. The two barbs give 10 plus 5, or 15 kt.",
    "10 kt from the right": "East is on your right. The full barb accounts for 10 kt and the short barb adds another 5 kt. Count both for a 15 kt wind from the right.",
    "10 kt from the left": "Follow the shaft east from the circle to find the wind’s source. That puts it on your right heading north. Add 10 kt for the long barb and 5 kt for the short one to get 15 kt."
  },
  "gl7-06": {
    "3 °C": "At 3 °C per thousand feet, an unsaturated parcel would cool from 15 to 3 °C. The surrounding standard air cools only about 2 °C per thousand, reaching 7 °C.",
    "11 °C": "An 11 °C reading fits about 2,000 ft in this standard atmosphere. Go up another 2,000 ft and subtract another 4 °C to reach 7 °C.",
    "23 °C": "The 8 °C difference has the right size. Standard temperature falls as you climb through this layer, so count down from 15 °C to 7 °C."
  },
  "gl7-07": {
    "About 4 °C cooler": "The standard atmosphere gets about 4 °C cooler over 2,000 ft. Follow the rising air itself. While unsaturated, it cools about 3 °C per thousand feet, or 6 °C over this climb.",
    "About 3 °C warmer": "Compression would warm a sinking parcel. On the way up, falling pressure lets this parcel expand. While unsaturated it cools about 3 °C each 1,000 ft, for a total drop of 6 °C."
  },
  "gl7-08": {
    "Stable for either parcel": "Condensation releases heat in the saturated parcel. It cools just 1.5 °C in 1,000 ft, ending up half a degree warmer than its surroundings. It tends to keep rising while the unsaturated parcel would sink back.",
    "Unstable for either parcel": "Lift the unsaturated parcel 1,000 ft. It cools a degree more than its surroundings and tends to sink back. Only the saturated parcel stays warmer here, so the instability is conditional.",
    "Neutral for either parcel": "A neutral parcel would cool at the same rate as its surroundings. Here 2 falls between 1.5 and 3. Whether the lifted parcel ends up warmer or cooler depends on saturation."
  },
  "gl7-09": {
    "An unstable layer with strong surface mixing": "Picture lifting a little of that 6 °C air. It cools on the way up while the air around it gets warmer. The parcel tends to sink back, keeping smoke low.",
    "Neutral air that follows the dry lapse rate": "For dry neutral air, you’d expect a drop from 6 °C to about 3 °C in 1,000 ft. The rise to 9 °C reveals an inversion that resists mixing.",
    "A temperature decrease at the standard rate": "A standard decrease from 6 °C would put you near 4 °C at the top. The actual 9 °C puts warmer air over cooler air, a stable arrangement that can trap smoke."
  },
  "gl7-10": {
    "Stable air with stratus and drizzle": "Stratus and drizzle fit air that resists vertical motion. Here the ground warms the lowest air first. Pockets rise and expand, and with enough moisture they can build into cumulus and produce showers.",
    "A surface inversion and poor visibility": "A surface inversion puts the coldest air next to the ground. This warm surface heats the air from below, helping it rise and mix. With enough moisture, look for puffy clouds and showers."
  },
  "gl7-11": {
    "The temperature of the ground beneath the report site": "The report gives two properties of the air. It’s 18 °C now. Cool that air by 5 °C at constant pressure without changing its moisture and it reaches saturation. That makes 13 °C the dew point.",
    "The temperature at the base of the lowest cloud": "A rising parcel’s dew point changes as pressure falls, so the cloud base can have a different temperature. Here 13 °C is where the station air would saturate if cooled at constant pressure with unchanged moisture."
  },
  "gl7-12": {
    "About 1,400 ft AGL": "After 1,400 ft of lift, the 14 °F gap would have closed by only about 6 °F. Allow about 4.4 °F per 1,000 ft. Closing the full gap takes roughly 3,200 ft above the field.",
    "About 5,600 ft AGL": "The 400 ft per degree shortcut uses Celsius. With a 14 °F spread, divide by 4.4 °F per thousand feet. That gives about 3,200 ft above the field. Check reports for actual bases.",
    "About 14,000 ft AGL": "The dew point falls about 1 °F per 1,000 ft, while the rising air cools about 5.4 °F. The gap closes by 4.4 °F per thousand. Divide 14 by 4.4 for a base about 3,200 ft above the field."
  },
  "gl7-13": {
    "The standard atmosphere cools by that much every 1,000 ft": "The standard rate describes the surroundings. Inside rising unsaturated air, the temperature drops 5.4 °F per thousand feet while the dew point drops about 1 °F. That closes the gap by 4.4 °F.",
    "A saturated parcel and its surroundings cool at that rate": "Once the parcel reaches saturation, its temperature and dew point already match. The 4.4 °F measures how much closer they get per thousand feet on the way up to the cumulus base."
  },
  "gl7-14": {
    "Humidity rises and the spread grows": "A wider spread means the air is farther from saturation. Warming raises the saturation vapor pressure, so the same amount of vapor at this pressure gives a smaller percentage.",
    "Humidity falls and the spread shrinks": "Hold the dew point steady and move the temperature up a few degrees. The gap gets wider. With the air farther from saturation, relative humidity drops.",
    "Both stay the same": "The water vapor stays about the same, which keeps the dew point nearly steady. The rising temperature opens up the spread and increases the amount of vapor needed for saturation, so relative humidity falls."
  },
  "gl7-15": {
    "The weight shifts the center of gravity far aft": "With so little added weight, a large balance shift is unlikely. Even a thin coating roughens the wing, disrupting airflow and reducing lift. Stall speed can rise. Inspect all surfaces and remove all frost before flight.",
    "Its main effect is blocking engine cooling air": "Even with the engine cooling openings clear, frost on a wing can reduce lift and add drag. The airplane may struggle to climb away. Check the whole airplane and remove all frost before takeoff."
  },
  "gl7-16": {
    "Cold, dry air crossing much warmer water": "Warm water can supply moisture to cold air and produce steam fog. For radiation fog, picture a damp field losing heat to a clear night sky. Light wind lets air near the ground cool to its dew point.",
    "Moist air blowing steadily up a mountainside": "Wind pushing moist air uphill cools it by expansion, producing upslope fog. Over the damp field, radiation fog favors a clear night and light wind as the cooling ground chills the air touching it."
  },
  "gl7-17": {
    "The ground loses heat to a clear night sky": "Cooling under a clear night sky favors radiation fog. At the coast, wind can keep bringing moist air over a colder surface. As that air cools to its dew point, advection fog can develop even at midday.",
    "Cold air picks up moisture over warm water": "Cold air gaining moisture from warm water can make steam fog. For advection fog, reverse the temperature difference. Wind moves moist air over a colder surface, which can cool it to saturation even during daylight."
  },
  "gl7-18": {
    "Radiation fog": "Radiation fog often starts on low ground cooled overnight. Here the pass clouds over first because the wind carries moist air uphill, where it expands and cools to its dew point.",
    "Steam fog": "Think of steam fog as wisps rising from warm water into cold air. This air already has the moisture it needs. Lifting it up the slope supplies the cooling.",
    "Ice fog": "Ice fog would take extremely cold air and suspended ice crystals. The clue at this pass is the uphill wind. It keeps feeding moist air up the slope until cooling brings it to saturation."
  },
  "gl7-19": {
    "800 ft above the surface": "The 800 ft clouds matter for clearance. Scattered coverage reaches at most half the sky, short of a ceiling. The broken layer at 2,300 ft above the field is the first one that qualifies.",
    "4,000 ft above the surface": "A ceiling can have gaps. Broken coverage starts at five eighths of the sky. You reach it at 2,300 ft above the field, well before the overcast at 4,000 ft."
  },
  "gl7-20": {
    "Cirrus": "Cirrus looks wispy, and you might see similar ice clouds spreading from a storm top. Follow the whole tower as it grows. The thunderstorm cloud itself is cumulonimbus, coded CB.",
    "Stratus": "Stratus spreads in a low sheet. TCU means towering cumulus, built by rising air. If that tower develops into a thunderstorm, look for CB, the code for cumulonimbus.",
    "Altostratus": "Altostratus forms a broad middle-level layer. A growing tower can extend right through that height. When the tower produces a thunderstorm, the whole cloud is called cumulonimbus."
  },
  "gl7-21": {
    "A completely frozen column up to the warm layer": "Freezing takes time. The drops that reached the ramp as pellets could have been liquid just below that warm layer. Supercooled rain there can cause severe icing. Wait until you can avoid it.",
    "Hail from a storm directly above the field": "Hail grows in thunderstorm updrafts. Here snow can melt in the warm layer and refreeze on the way down. Near the top of the cold layer, supercooled rain may still be falling. Keep clear of that icing risk.",
    "Only dry snow below the warm layer": "Snow passing through the warm layer can melt. Some drops may stay liquid below freezing before becoming pellets farther down. Treat the pellets as a warning of possible severe icing above and avoid that departure path."
  },
  "gl7-22": {
    "Evaporation could warm the air and start a thermal": "Think how cool a wet hand feels as it dries. Evaporating rain takes heat from the nearby air. Under those fading streaks, cooled air can rush down into the valley.",
    "Moisture could freeze into frost in midair": "Frost forms on a cold surface. Those fading streaks are virga. Rain evaporating into dry air cools it, and the resulting downdraft can reach the valley floor even when the rain doesn’t.",
    "The air could become buoyant as it cools": "Compare the cooled air with the warmer air beside it. Cooling makes it denser, so it can accelerate downward and spread across the valley floor. Give the virga a wide berth."
  },
  "gl7-23": {
    "A warm front": "The warm air is rising because colder air is pushing beneath it. Name the front for the air taking over at the surface. Here it’s the colder air, so a cold front is passing.",
    "A stationary front": "At a stationary front neither air mass makes much headway. Here the colder air is gaining ground and replacing warmer air at the airport, the defining clue for a cold front."
  },
  "gl7-24": {
    "A gentle slope lifting air over a wide area": "A gentle slope spreads the lift over many miles, as often happens at a warm front. This fast cold front forces moist, unstable air up a steep slope in a short distance.",
    "Cold air warming and sinking from above": "Look near the ground for the advancing cold air. It pushes under the warmer air like a wedge. The abrupt lift can concentrate storms along or ahead of the front.",
    "Warmer air spreading under the colder air": "Put the denser air on the bottom. The advancing cold air forces warm, moist air up its steep leading edge. Once lifted, that unstable air can keep climbing and build storms."
  },
  "gl7-25": {
    "An approaching cold front": "Cold fronts can bring rain too. The stronger clue is the long progression from high wisps to steadily lower layers. That fits moist air rising gradually over a warm front.",
    "A high-pressure ridge": "Sinking air in a ridge often limits cloud growth. Here the thickening layers and steady rain point to sustained lift as warmer air rides over cooler air ahead of a warm front.",
    "A dissipating thunderstorm": "A fading storm may leave high wisps from its anvil. Look at what follows here. Successively lower sheets and steady rain fit the long slope of an approaching warm front."
  },
  "gl7-26": {
    "A rise in pressure with steady headwind": "A pressure rise calls for a fresh altimeter setting and affects performance on both runways. A wind shift can favor one runway heading over another by changing your headwind and crosswind.",
    "A cooler temperature with steady headwind": "Cooler air can improve takeoff performance on either runway. For runway choice, compare the latest wind with both headings. A gust across one runway might blow nearly straight down the other.",
    "A rise in the cloud base with steady wind": "A higher base can help with cloud clearance on either approach. A frontal wind shift can turn a headwind into a tailwind, so reassess both runways using the latest wind and gusts."
  },
  "gl7-27": {
    "Moisture, stable air and a wind shift": "A wind shift may mark a boundary where air rises. Stable air resists that rise. A thunderstorm needs enough moisture, lift to start the ascent and instability to sustain it.",
    "Unstable air, dry air and mountain lift": "A mountain can lift dry air, and instability can make the ride bumpy. To build the storm cloud, the rising air also needs enough water vapor to condense.",
    "Moisture, sinking air and a strong inversion": "Sinking air warms, and a strong inversion can keep moist air trapped underneath. For a storm to build, something must lift the moist air high enough for instability to carry it farther."
  },
  "gl7-28": {
    "Cumulus": "The growing cumulus stage is dominated by rising air. Once falling precipitation drags air down alongside the continuing updraft, the cell is mature. Crossing between those currents can produce violent turbulence.",
    "Dissipating": "By the dissipating stage, downdrafts have largely taken over, though dangerous outflow can continue. Strong rising and sinking currents side by side are typical of the mature stage, when turbulence is often worst."
  },
  "gl7-29": {
    "At least 10 NM": "Ten nautical miles is only half the spacing AC 91-92 advises. Hail and severe turbulence can reach beyond the visible cloud. Plan at least 20 NM from each storm and allow more room for growth and movement.",
    "At least 5 NM": "A storm’s outflow can reach well past the rain shaft. Even clear air 5 NM away can be dangerous. AC 91-92 advises at least 20 NM. Detour wider or wait if storms could close in."
  },
  "gl7-30": {
    "Clouds with only ice crystals at −32 °C": "The crystals at −32 °C are already frozen. The −4 °C layer contains liquid drops that can freeze on the wing. Even smooth-looking cloud can pose an icing hazard.",
    "Haze in dry air at −5 °C": "Dry haze can hurt visibility at −5 °C. For wing ice, look for liquid water below freezing. The droplets in that −4 °C cloud can freeze on impact.",
    "Light rain with air and aircraft surfaces at +8 °C": "At +8 °C the air and the wing are both above freezing. The liquid drops at −4 °C are supercooled and can freeze on contact. This 172S prohibits flight into known icing conditions."
  },
  "gl7x-01": {
    "Earth’s rotation deflecting upper winds": "Earth’s rotation bends the path of air that’s already moving. Start one step earlier. The Sun heats the equator more than the poles, creating temperature and pressure differences that set air in motion.",
    "Air rising over mountain ranges": "A ridge can force an approaching wind upward. What got that wind moving in the first place? Uneven heating creates pressure differences, and those differences push air toward lower pressure."
  },
  "gl7x-02": {
    "Northeast trades": "The northeast trades blow toward the southwest in the tropics. For an eastbound trip across the middle latitudes, look for air coming from the west. That’s what westerly means.",
    "Polar easterlies": "An easterly comes from the east, giving you a headwind on an eastbound leg. The polar belt also lies farther north. The middle latitudes favor westerlies aloft.",
    "Equatorial calms": "Calm air adds nothing to your groundspeed, and the equator is well south of this route. Check the midlatitude westerlies at cruise altitude for an eastward push."
  },
  "gl7x-03": {
    "Station pressure at field elevation": "Station pressure is the actual pressure up here at 5,000 ft. Dial in the current local altimeter setting and check that the instrument shows close to 5,000 ft on the ground.",
    "Sea-level pressure read from the map": "The map adjusts pressure so you can compare weather systems across different elevations. For the cockpit, use the current local altimeter setting and check for an indication near 5,000 ft on the ramp.",
    "Station pressure plus exactly 5 inHg": "Adding five inches treats each thousand feet as exactly one inch of mercury. That’s a rough estimate near sea level. Dial in the reported local setting and check against 5,000 ft."
  },
  "gl7x-04": {
    "A building high and clearing conditions": "A building high usually brings rising pressure. Several stations reporting a steady fall give you reason to look for an approaching low and check whether ceilings or visibility are dropping too.",
    "A surface inversion with strengthening pressure": "An inversion shows up in temperature increasing with height. Here pressure is falling over time across several stations. Check the surface chart and forecasts for an approaching low and worsening weather."
  },
  "gl7x-05": {
    "Cool dense air sinking toward the field": "Sinking air could carry you short. Over that sunlit soil, air heats up and rises. The updraft can flatten your descent and move touchdown farther down the runway.",
    "A land breeze flowing offshore": "A land breeze blows from cooler land toward warmer water, often at night. Here the afternoon sun heats the plowed field, creating rising air that can lift you above the glidepath.",
    "The surface inversion deepening at noon": "A surface inversion tends to keep cool air near the ground. Hot soil favors a rising thermal instead. If it carries you high and the approach becomes unstable, go around early."
  },
  "gl7x-06": {
    "From land to sea, offshore": "An offshore breeze is more likely after dark when the land cools faster. This afternoon, air warmed over land rises and cooler air moves in from the sea to replace it.",
    "Parallel to the coast": "The biggest heating difference here is across the shoreline. As warm air rises over the land, cooler surface air from over the water flows inland. Look for an onshore breeze at the runway.",
    "Calm over the shoreline": "Light prevailing wind makes the local breeze easier to notice. Sunlight heats the land faster, air rises over it, and cooler air from the sea moves toward the runway."
  },
  "gl7x-07": {
    "On the west slope, facing the wind": "The west face meets the wind first and forces air uphill. Trace the airflow over the crest to the east side, where a downdraft can exceed your airplane’s climb rate.",
    "At the base of the western slope": "At the base of the west slope, the wind is approaching rising terrain. Trace it up and over the crest. The main sinking air is downwind on the east side. Keep an escape path toward lower terrain."
  },
  "gl7x-08": {
    "Well above the layer of strongest wind": "Look for the biggest change in wind over the shortest distance. Here it’s near the inversion top, where calm air meets fast-moving air. Descending through it could take away a headwind in seconds.",
    "Near the previous afternoon’s mixing height": "Afternoon mixing can fade as the ground cools overnight. Use tonight’s wind profile. The sharp change from calm to strong wind near the top of the shallow inversion is the shear risk."
  },
  "gl7x-09": {
    "Take off while the headwind is strongest to shorten the roll": "That headwind can disappear just after liftoff. A downdraft followed by a tailwind can cost you airspeed and climb performance when you have little height to recover. Wait out the hazard.",
    "Begin the takeoff if the surface wind remains below the crosswind limit": "Even a wind straight down the runway can reverse as you cross a microburst. A crosswind check misses both that airspeed loss and the downdraft. Delay departure."
  },
  "gl7x-10": {
    "Airspeed rises and lift increases": "A growing headwind can give you that brief boost on the way in. Here the wind swings behind you. Less airspeed means less lift at the same angle of attack.",
    "Only groundspeed changes at first": "Inertia keeps your speed over the ground nearly steady at first. The air suddenly moves along with you, so the wing sees less airflow and lift can drop before you accelerate."
  },
  "gl7x-11": {
    "Wind from 360° true at 45 kt at 1,200 ft MSL": "At 1,200 ft MSL you’d be 3,600 ft below this airport. Read 012 as 12 × 100 ft above the field. That puts the 45 kt wind from true north near 6,000 ft MSL.",
    "Wind from 360° magnetic at 45 kt at 1,200 ft above the airport": "Use the same north reference for both TAF winds. Both come from true north, at 6 kt on the surface and 45 kt at 1,200 ft above the field.",
    "Wind from 360° magnetic at 45 kt at 1,200 ft MSL": "Read each side of the slash separately. WS012 puts the top of the shear layer 1,200 ft above the airport. The wind there comes from 360° true at 45 kt."
  },
  "gl7x-12": {
    "PL for ice pellets": "Ice pellets reach the ground already frozen. These tiny drops are still liquid. Closely spaced drops under 0.02 inches across fit drizzle, coded DZ.",
    "SN for snow": "Look at what’s falling from the stratus. Snow reaches you as ice crystals or flakes. A fine spray of closely spaced drops points to drizzle, which can sharply cut visibility.",
    "GR for hail": "Hail grows as ice in a storm updraft. The low sheet of stratus and tiny liquid drops here point to drizzle. Watch for FZDZ if those drops freeze on contact."
  },
  "gl7x-13": {
    "How high the first solid cloud layer is": "SM means statute miles. The station reports 4 miles of horizontal visibility. Read cloud height from BKN018, which puts a broken layer 1,800 ft above the station. A broken layer can still have gaps.",
    "How far a pilot can see on final": "The 4 statute miles describe horizontal visibility at the station. Your forward view from the cockpit can be shorter if rain or fog lies along final, even with a good view at the field."
  },
  "gl7x-14": {
    "Snowflakes melt completely into rain": "Melting snow gives you liquid rain. A hailstone gains a layer of ice when supercooled drops strike it and freeze onto its surface while the updraft keeps it aloft.",
    "Air cools enough to remove all liquid water": "Some drops stay liquid below freezing. With all the liquid gone, the stone would lose a key source of growth. It gains layers by collecting those supercooled drops as they freeze.",
    "Rain evaporates into air beneath the cloud": "Evaporation below the cloud can cool the air and strengthen a downdraft. Hail grows higher up, where an updraft holds the stone among supercooled drops that freeze onto it."
  },
  "gl7x-15": {
    "Warm and dry": "Warm, dry air fits a tropical land source such as a desert. Over a warm ocean, evaporation supplies moisture. That makes the air maritime tropical, warm and moist near its source.",
    "Cold and moist": "The ocean explains the moisture. Look next at latitude. Cold ocean air could come from a polar region. This air formed over warm tropical water, so expect it to be both warm and moist."
  },
  "gl7x-16": {
    "Unstable air and showers": "Showers are more likely when a warm surface makes the lowest air buoyant. This cold surface chills the moist air from below, making it more stable. Cooling to the dew point can produce fog.",
    "Strong thermal turbulence": "Thermals need pockets of air warm enough to rise. Over this colder surface, dense air tends to stay down. Check for poor visibility as the moist air cools toward its dew point."
  },
  "gl7c-02": {
    "More drag slows the wind and increases Coriolis deflection": "The trees do slow the air. At the same latitude a slower wind feels a weaker Coriolis force, so the push toward low pressure turns it farther across the isobars.",
    "Less drag speeds the wind and reduces Coriolis deflection": "The smooth lake offers less resistance than the forest. Over the trees, drag slows the wind and weakens the sideways Coriolis force, letting the air turn more toward lower pressure.",
    "Less drag over the trees strengthens the pressure gradient": "The isobar spacing stays the same in this comparison. What changes is the surface. Rough treetops slow the wind, reducing Coriolis deflection and giving the air a larger angle across the isobars."
  },
  "gl7c-03": {
    "1,800 ft MSL and 3 SM": "Start your height measurement at the station. The 18 means 1,800 ft above that spot. You’d need the station elevation to convert it to MSL. Visibility is 3 SM.",
    "1,800 ft AGL and 3 NM": "Keep the 1,800 ft ceiling above the field. Route distances often use nautical miles, but this plot uses the same visibility unit as a U.S. METAR. The 3 means three statute miles.",
    "1,800 ft MSL and 3 NM": "Picture standing at the station. Look up for the ceiling, 18 × 100 ft above you. Look across the field for visibility, measured here in statute miles. That gives 1,800 ft AGL and 3 SM."
  },
  "gl7c-04": {
    "A thermometer": "A thermometer would give you degrees Celsius or Fahrenheit. The hPa after 1,012 stands for hectopascals, a pressure unit. A barometer measures that pressure.",
    "An anemometer": "An anemometer measures how fast the wind blows, often reported in knots. Even on a calm day the air has pressure, which a barometer can measure in hectopascals.",
    "A hygrometer": "A hygrometer could give you relative humidity as a percentage. The 1,012 hPa reading is air pressure, close to standard sea-level pressure. It comes from a barometer."
  },
  "gl7c-05": {
    "To remove pressure changes from fronts": "You want to see pressure changes associated with fronts. Putting every station on the same reference level helps separate those weather differences from the effects of hills and valleys.",
    "To show the altimeter reading at each field": "Pilots check the altimeter against field elevation. On a weather map, adjusting pressures to sea level keeps a mountain airport from looking like a low just because it sits high."
  },
  "gl7c-06": {
    "Lower true liftoff speed and less engine power": "Less power means slower acceleration. You also have to move faster through thinner air to reach the same liftoff indication. With no wind, that extra true airspeed means extra groundspeed too.",
    "Same true liftoff speed and unchanged power": "The airspeed indicator can show the same number on both takeoffs. Thinner air calls for higher true speed to produce the same lift, and each cylinder takes in less oxygen, reducing power.",
    "Higher true liftoff speed and more engine power": "Higher true speed is what you need at liftoff. Getting there takes longer because a normally aspirated engine draws in less oxygen per stroke in thinner air. Check the takeoff chart."
  },
  "gl7c-07": {
    "The sheltered windsock gives the wind everywhere on final": "The sock behind the hangars samples one patch of air. You could have steady wind on final and enter swirling air just as you flare. Be ready to go around.",
    "Hangars shield the whole runway from crosswind gusts": "A hangar can shelter a windsock while wind spilling over its roof stirs up the air beyond it. Look at which part of the runway lies downwind of those roofs.",
    "Only the wind at the midpoint affects the landing": "You can meet a gust in the flare well before reaching midfield. Compare both socks and look upwind of your touchdown point for buildings that could send turbulent air over the runway."
  },
  "gl7c-08": {
    "Dawn, when the air near the ground is coolest": "Cool, dense air near the ground tends to stay put. By midafternoon the pavement may be heating the air much faster than the woods, producing rising pockets that bump the airplane.",
    "Dawn, when the ground is losing heat fastest": "Overnight heat loss tends to stabilize the lowest air. After hours of sunshine you can fly from sinking air over cooler woods into a rising thermal over hot pavement.",
    "Both equally, since surface winds are light": "Light surface wind tells you little about vertical currents. By afternoon the sun has warmed the pavement and woods unevenly. Expect more bumps as you cross between those surfaces."
  },
  "gl7c-09": {
    "Water drops suspended in the air": "The station can report 70% in perfectly clear air. Water vapor is invisible. Its pressure here is seven tenths of the saturation vapor pressure for this temperature.",
    "The spread between temperature and dew point": "The temperature spread is a useful clue. It shrinks as air approaches saturation. The percentage itself comes from dividing actual water vapor pressure by saturation vapor pressure at the current temperature."
  },
  "gl7c-10": {
    "Improving visibility as the spread widens": "Subtract the second number from the first in each report. The spread goes from 6 °C to just 2 °C. Further cooling could bring fog, so follow the visibility and ceiling reports.",
    "An immediate shower because humidity rose": "A shower needs moisture through a deeper layer. These readings show surface air getting close to saturation. In light wind, watch for fog or low stratus as the temperature approaches 12 °C.",
    "A lower dew point as dry air moves in": "Read the number after each slash. The dew point holds at 12 °C while the air cools by four degrees. With just two degrees left between them, check for falling visibility and low clouds."
  },
  "gl7c-11": {
    "2,400 ft MSL": "The 2,400 ft is how far a thermal would rise from the airport to form cumulus. Add that rise to the field elevation of 1,800 ft MSL for an estimate near 4,200 ft MSL.",
    "600 ft MSL": "A base at 600 ft MSL would be below the runway. Start at field elevation, 1,800 ft. The 6 °C gap suggests another 6 × 400 ft of lift, putting the estimate near 4,200 ft MSL."
  },
  "gl7c-12": {
    "3,300 ft MSL": "At 3,300 ft MSL you’ve found SCT018. Keep those scattered clouds in mind for clearance. The first broken layer, BKN032, sets the ceiling at 1,500 plus 3,200, or 4,700 ft MSL.",
    "7,000 ft MSL": "The overcast does begin at 7,000 ft MSL. A broken layer already counts as a ceiling, though. BKN032 puts the first one 3,200 ft above the field, or 4,700 ft MSL.",
    "3,200 ft MSL": "BKN032 gives you the height above the station. Put the bottom of your measuring tape at the runway, already 1,500 ft MSL. Another 3,200 ft takes you to 4,700 ft MSL."
  },
  "gl7c-13": {
    "SCT030": "Four eighths is the upper end of scattered. Cover one more eighth and the layer becomes broken, creating a ceiling. Keep 030 for the unchanged height of 3,000 ft.",
    "OVC030": "Overcast would cover the whole sky. Five to seven eighths count as broken, so BKN030 gives a ceiling at 3,000 ft with some sky still visible.",
    "BKN005": "The letters tell you how much sky is covered. Five eighths gives BKN. The digits tell you how high. 005 would put the layer at 500 ft, so use 030 for 3,000 ft."
  },
  "gl7c-14": {
    "A narrow line of violent showers as the main feature": "A narrow storm line fits rapid lifting of unstable air along a fast cold front. Here a long, gentle slope lifts stable, moist air, favoring widespread layers, steady rain and reduced visibility.",
    "Dry, gusty air with improving visibility": "Dry, gusty weather can follow a fast cold front. Ahead of this warm front, lifting cools moist air toward saturation. Expect layers of cloud and possible rain and fog over a long stretch.",
    "Rapidly building towers with strong thermals": "Strong towers need air that keeps rising on its own. This stable air rises as the slope forces it upward. Cloud can spread in sheets with steady rain and poor visibility underneath."
  },
  "gl7c-15": {
    "An overcast ceiling at just 350 feet": "SCT035 means scattered clouds at 3,500 ft above the station. Scattered clouds don’t set a ceiling. Check how much of the 26 kt gust blows across your runway.",
    "Visibility below three statute miles": "The 10SM report puts visibility well above three statute miles. Check the crosswind at 26 kt. The wind comes from 300° true, so use the same north reference for the runway direction.",
    "A steady 26-knot wind without gusts": "Read the G as the dividing point. The wind averages 16 kt and gusts to 26 kt. Use the gust speed to check how large the crosswind could get on your runway."
  },
  "gl7c-16": {
    "Occluded front": "An occlusion tells you a cold front caught a warm front and lifted the warm air. Here you know how far the boundary moved. With neither side gaining ground, it’s stationary.",
    "Advancing cold front": "An advancing cold front would bring colder air into places that had warmer air. Compare the boundary on successive charts. If it barely changes position, it fits a stationary front."
  },
  "gl7c-17": {
    "It wedged underneath both colder air masses": "The warm air is the least dense of the three. When the cold front catches the warm front, cooler air occupies the ground and the warm air ends up above it.",
    "It stopped all motion along the boundary": "Purple symbols on the same side mark an occlusion. A cold front caught a warm front and lifted the warm air. Even a stationary front can have wind blowing along it.",
    "It replaced both colder air masses at the surface": "Warm air taking over at the surface would fit an advancing warm front. Here the cold front caught up, lifting the warm air away from the surface between the two cooler air masses."
  },
  "gl7c-18": {
    "Only a local wind shift beside a large hangar": "A hangar can turn the wind in its immediate surroundings. Look across several stations for a broader change. Cooler, drier air arriving as pressure starts to rise suggests a cold front.",
    "Temperature rises as a low cloud layer lifts": "A rising temperature and lifting clouds could fit a warm front passing. After a typical cold front, look for both temperature and dew point to fall as pressure turns upward.",
    "The wind returns to its earlier direction over the next field": "A wind shift that disappears by the next field could be local. Check nearby reports for a change of air mass. Falling temperature and dew point with rising pressure support a cold front."
  },
  "gl7c-19": {
    "A sealed flexible capsule that contracts": "The capsule contracts when rising static pressure squeezes it, as in a descent. Climb into lower pressure and the squeeze eases. The capsule expands and the altitude indication rises.",
    "A mercury column that gets taller": "A mercury barometer uses liquid, and its column would fall as pressure drops. An aneroid altimeter has a sealed capsule instead. It expands in the lower pressure aloft.",
    "A temperature probe that gets colder": "You could climb through an inversion and see the temperature rise. The altimeter still senses the drop in static pressure. That lets its sealed capsule expand and move the pointers."
  },
  "gl7c-20": {
    "29.92 inHg and 1,000 hPa": "The familiar 29.92 is standard in inches of mercury. In hectopascals, standard sea-level pressure is about 1,013. The round 1,000 hPa value is roughly 13 hPa too low.",
    "30.12 inHg and 1,013 hPa": "The 1,013 hPa value is close to standard. Match it with 29.92 on an inches-of-mercury scale. A setting of 30.12 would be 0.20 inHg higher.",
    "30.12 inHg and 1,000 hPa": "Check which side of standard each value falls on. The 30.12 is above 29.92 inHg, while 1,000 is below 1,013 hPa. They’re on opposite sides of the same reference pressure."
  },
  "gl7c-21": {
    "A cold front will move away at the speed of the upper wind": "The red semicircles opposite the blue triangles make this a stationary front. Air can move along it while the boundary stays nearly put. Check tomorrow’s route for lingering cloud and rain.",
    "Skies must clear as soon as the surface wind becomes calm": "Calm wind at one airport tells you little about lift along the front. With neither air mass gaining ground, moist air can keep rising over the same route and producing cloud or rain."
  },
  "gl7c-22": {
    "A solid blue line with triangles pointing in the direction of movement": "Blue triangles alone mark an advancing cold front. For a stationary front, look across the line from those triangles. Red semicircles face the other way because neither air mass is gaining much ground.",
    "A solid red line with semicircles": "Red semicircles on their own show a warm front. On a stationary front the warm and cold symbols alternate, with blue triangles pointing across the line the other way.",
    "A purple line with both symbols on the same side": "Placement settles this one. Purple triangles and semicircles on the same side mark an occlusion. For a stationary front, look for red semicircles and blue triangles on opposite sides."
  },
  "gl7c-23": {
    "Only high cirrus above a dry surface": "An occlusion can leave more than high wisps behind it. Frontal lift can persist over the destination, forming lower layers that hide thunderstorms if the air is unstable.",
    "Rapid clearing as the warm air rises": "Rising warm air cools and can form more cloud. That lift can extend behind the surface front and build storms inside the layers. Check conditions west of the line too."
  },
  "gl7m-01": {
    "Stable layers and mostly smooth air": "Stable air tends to resist vertical growth. A tower getting taller shows an updraft feeding the cloud. Expect possible turbulence and reconsider the route before rain appears.",
    "Shallow surface fog under an inversion": "An inversion can keep moist air in a shallow layer near the ground. These clouds are growing upward, evidence of active convection. Strong updrafts can make the air rough nearby."
  },
  "gl7p-01": {
    "Counterclockwise and outward": "Keep the counterclockwise turn. Near the ground, friction slows the air and weakens the Coriolis force. The pressure difference then draws the wind across the isobars toward the center.",
    "Clockwise and inward": "Start just north of the low and picture air moving south toward it. Deflect that motion to the right, toward the west. That starts a counterclockwise turn, with some inward flow near the surface.",
    "Clockwise and outward": "Clockwise and outward fits a Northern Hemisphere high. Reverse both arrows for a surface low. Air spirals counterclockwise and converges toward the lower pressure in the center."
  },
  "gl7p-02": {
    "Coriolis deflection increases as the air slows": "Slowing the wind weakens the Coriolis force. Friction near the airport does just that, so the surface wind can angle more toward low pressure than the faster flow above.",
    "Pressure gradients disappear at cruise altitude": "Pressure differences drive winds aloft too. Near the runway the ground adds drag, slowing the wind and changing its direction. Higher up, winds tend to follow the pressure contours more closely.",
    "A windsock indicates wind at pattern altitude": "The windsock responds to the air flowing past the fabric. Surface friction and nearby obstacles can slow or turn that air. Check the winds aloft separately for the climb."
  },
  "gl7p-03": {
    "It is 3 °C warmer and tends to rise": "The rising parcel cools faster than its surroundings. In 3,000 ft the parcel loses about 9 °C while the surrounding air loses 6 °C. That puts the parcel 3 °C colder, so it tends to sink.",
    "It matches the surrounding temperature": "The temperatures start together and then separate. Every 1,000 ft, the unsaturated parcel cools about 3 °C and the surrounding air only 2 °C. After 3,000 ft the parcel is 3 °C colder and tends to sink.",
    "It saturates as soon as it stops rising": "Saturation depends on reaching the dew point. Stopping the lift provides no extra cooling. The parcel has cooled 9 °C while its surroundings cooled 6 °C. Now 3 °C colder and denser, the parcel tends to sink."
  },
  "gl7p-04": {
    "The parcel is 1 °C colder": "Which temperature falls farther? The surroundings cool by 4 °C while the parcel cools by 3 °C. From the same start, the smaller drop leaves the parcel a degree warmer.",
    "They reach the same temperature": "At each thousand feet the parcel cools half a degree less than its surroundings. Over two thousand feet that difference doubles. The parcel reaches 12 °C in air at 11 °C."
  },
  "gl7p-05": {
    "The slant view passes through less fog": "Looking straight down gives the shortest path through the fog. On final you’re looking almost along the layer. More droplets scatter the runway light before it reaches you.",
    "The layer must have become deeper": "Keep the layer the same depth and picture the line from your eye to the runway numbers. It cuts through more fog at a shallow angle, so those numbers can fade from sight.",
    "The air below the airplane must be warming": "Even at a steady temperature, the viewing angle changes. A shallow view crosses more fog than the overhead view. Keep a clear way out and decide early if visibility is in doubt."
  },
  "gl7p-06": {
    "The wind shift shows the cell has spent its energy": "Even a fading cell can send a strong downdraft spreading across the ground. The wind shift and dust may mark its leading edge at the runway. Stay clear of the outflow.",
    "Dry air at the field prevents a downdraft from reaching it": "Dry air can make the downdraft stronger. As rain evaporates, it cools the air, which can sink fast and spread toward the field. The gusts can arrive over dry pavement.",
    "An approaching gust front affects visibility first and wind only after rain starts": "What lifted the dust? The wind has already changed. Air from the storm can spread along the ground ahead of the rain, bringing dangerous shear to the approach."
  },
  "gl7t-01": {
    "Both equally, since each leg crosses four lines": "Four consecutive lines give three pressure intervals on each leg. The same change is packed into just 50 NM in the west, giving a steeper gradient and favoring stronger winds there.",
    "East, where the isobars cover a wider area": "Think of contour lines on a hill. Wider spacing means a gentler slope. Here 200 divided by 50 gives a pressure gradient four times as steep in the west. Wind speed needn’t quadruple."
  },
  "gl7t-02": {
    "High pressure prevents a low-level inversion": "A high can favor an inversion. Sinking air warms aloft while the ground cools overnight. That warm layer above cooler air can keep smoke near the runway and cut forward visibility.",
    "Rising air in the high forces the smoke downward": "Smoke can stay low without being pushed down. Air sinking under the high warms as it compresses and limits mixing from below. Check how far you can see horizontally through the smoke."
  },
  "gl7t-03": {
    "Water can cool faster and strengthen the sea breeze": "Water usually holds its heat longer than land. After sunset cooler air over land can start flowing offshore. Check the windsock again because the earlier headwind could now be a tailwind.",
    "Land can cool faster and draw more air in from the sea": "Follow the cool air at the surface. Once the land is cooler than the water, dense air can move out to sea beneath rising air over the water. That can reverse your runway choice."
  },
  "gl7t-04": {
    "In the upper layer, near 1,500 ft": "The temperature does drop above 1,000 ft, but smoke would first have to cross the inversion below. Air warming from 8 °C to 13 °C with height makes that upward mixing difficult.",
    "Mixed evenly from the ground to 2,000 ft": "Split the sounding at 1,000 ft. The upper layer cools with height, while the lower one warms by 5 °C. That stable lower layer can keep smoke concentrated near the ground."
  },
  "gl7t-05": {
    "About 2,500 ft higher on Tuesday": "With the same dew point, cooler air starts closer to saturation and needs less lift. Tuesday’s 11 °F spread is half Monday’s, so the estimated cumulus base drops from 5,000 to 2,500 ft AGL.",
    "About 5,000 ft lower on Tuesday": "The 5,000 ft figure is Monday’s estimated base. Tuesday still has an 11 °F gap to close. That takes about 11 ÷ 4.4 × 1,000 = 2,500 ft of lift, putting the base 2,500 ft lower.",
    "About 5,000 ft higher on Tuesday": "Compare the spreads first. They shrink from 22 °F to 11 °F. Each 4.4 °F less means about 1,000 ft less lift to form cumulus, putting Tuesday’s estimate 2,500 ft lower."
  },
  "gl7t-06": {
    "An indefinite ceiling of 3,000 ft AGL": "Count hundreds of feet after VV. Multiply 003 by 100 to get 300 ft above the station. An indefinite ceiling of 3,000 ft would read VV030.",
    "A measured cloud base of 300 ft AGL": "The 300 ft figure tells you how far upward the station can see into the fog. With the sky hidden, there’s no distinct cloud base to measure. Report the ceiling as indefinite.",
    "A measured cloud base of 3,000 ft AGL": "Fog blocks the view of any cloud base. VV gives vertical visibility into that fog, and 003 means 3 × 100 ft. Use 300 ft AGL as the indefinite ceiling."
  },
  "gl7t-07": {
    "Upslope fog along the hilltop ridges": "Upslope fog needs a wind carrying moist air up rising terrain. Here the hilltop is clear while cold air can pool beside the river. Check the valley for radiation fog before descending.",
    "Advection fog spreading across both airports": "Advection fog forms as moist air travels over a colder surface. In this valley the ground itself cooled overnight under clear skies. That favors patches of radiation fog on the valley floor."
  },
  "gl7t-08": {
    "The flight visibility along the approach": "Flight visibility describes how far ahead you can identify objects looking horizontally from the cockpit. Airport instruments estimate a different distance here, 2,400 ft of visual range along Runway 27.",
    "The length of pavement available on 27": "The pavement length can stay the same while that number changes with fog. The station reports one mile of prevailing visibility and a runway visual range of 2,400 ft along Runway 27."
  },
  "gl7t-09": {
    "It became cooler and drier over the lake": "Follow the heat from the warmer water into the cold air. Evaporation adds moisture too. The warmer, moister air near the lake surface can rise, cool and form clouds downwind.",
    "It stayed unchanged until a front arrived": "The air mass can change from the bottom up without meeting another air mass. The lake supplies heat and water vapor along the crossing, so the far shore can have clouds or showers."
  },
  "gl7t-10": {
    "Cold air must have reached the field first for the clouds to lower": "The cooler air can already be sitting at the airport. As warm, moist air slides up over it, cooling and condensation can lower the ceiling long before the warm front arrives at ground level.",
    "The front cannot influence the field until the surface wind shifts": "The line on the chart marks where the front meets the ground. Its slope can reach over the field much earlier. Rising air can form low cloud overhead before the windsock turns."
  },
  "gl7t-11": {
    "Water vapor forming dry frost on a parked airplane": "On a parked airplane, water vapor can deposit directly as frost. Here large supercooled drops can flow aft before freezing into clear ice. If encountered, leave the icing promptly and follow the aircraft checklist.",
    "Small droplets freezing immediately into rough rime": "Small drops that freeze on impact tend to leave rough rime near the leading edge. Larger drops can spread aft before freezing into clear ice. Even a smooth coating can disrupt lift."
  }
};

export default applyFeedback(notes, rev);
