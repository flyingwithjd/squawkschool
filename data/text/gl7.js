// GL7 lesson text
export default {
  sections: [
    { id: "press", label: "Pressure and wind · PHAK 12", title: "Which way is the wind blowing?",
      body: `<p>Find the wind shaft on the station plot. It points up and left. Would this wind carry a balloon toward the northwest or the southeast?</p>
<p><strong>Start at the station circle.</strong> The shaft points toward the direction the air comes <em>from</em>, measured from true north on a surface analysis. At this station the wind is from 330° true, so the balloon moves toward 150°, to the southeast. Now switch to <strong>Wind barb</strong>. A pennant counts 50 kt, a full barb 10 kt and a half barb 5 kt. Two circles with no shaft show calm. <span class="src">PHAK 12 · AWH 25</span></p>`,
      viz: [{type:"station"}, {type:"experiment",opts:{id:"barb"}}],
      body2: `<h3>Why does the shaft turn from station to station?</h3>
<p>Uneven heating creates pressure differences. The pressure gradient force pushes toward lower pressure. Earth’s rotation causes an apparent deflection of moving air, the [[Coriolis force]]. In the Northern Hemisphere it acts to the right of the motion. Surface winds spiral clockwise out of a high and counterclockwise into a low. <span class="src">AWH 10</span></p>
<p><strong>Try a route.</strong> On the north side of a high, follow the clockwise circulation eastward. That’s a westerly wind, useful on an eastbound leg. You can find a similar tailwind south of a low. The actual forecast may change your choice.</p>
<p>Descending air under a high often limits cloud growth, but a stable layer can trap haze or smoke. Air rising near a low may cool enough to form clouds and rain. Check visibility and ceilings at your airports.</p>
<p><strong>Check the takeoff numbers too.</strong> Lower pressure or higher temperature can raise [[density altitude]]. In a normally aspirated airplane, expect less power and thrust. In calm air you need more ground speed for the same indicated liftoff speed. Recheck runway and climb margins. <span class="src">PHAK 11</span></p>
<h3>Which chart are you reading?</h3>
<p>On a general surface analysis, the upper right of a land station plot shows sea-level pressure. Restore a leading 9 or 10 and put the decimal before the last digit. Choose the value that fits the surrounding pressures. Near 1,010 mb, <strong>105</strong> means 1,010.5 mb. Near 997 mb, 972 means 997.2 mb.</p>
<p>On the WPC aviation surface analysis shown here, <strong>105</strong> in that spot gives a ceiling of 10,500 ft AGL. Visibility in statute miles goes below the circle. The shaded part of the circle shows sky cover on both charts. Check the product legend before using a number. <span class="src">AWH 25</span></p>
<p><strong>Pressure tendency</strong> describes change over time at one station. On the general land plot, −24 and a downward slant mean a steady fall of 2.4 mb in three hours. Falling pressure may signal an approaching low. <strong>Isobar spacing</strong> shows change over distance at one time. Check the chart and the local trend together. <span class="src">PHAK 12 · AWH 25</span></p>`,
      kdr: { k: "Read station wind, rotation around highs and lows, and pressure trends.", d: "Check wind direction along the route against forecast speeds and headings.", r: "Confusing where air comes from with the direction it carries the airplane.", codes: ["PA.I.C.K3b"] } },
    { id: "stab", label: "Lapse rates and stability · PHAK 12", title: "Will a lifted parcel keep rising?",
      body: `<p>At one airport the air is smooth but hazy. At another, puffy clouds build over the fields and you feel bumps. What makes air rise easily in one place and resist it in another?</p>
<p><strong>Lift a pocket of air.</strong> Both it and its surroundings start at 20 °C. At 3,000 ft, compare the two temperatures at the same height. In this model a warmer parcel is less dense and tends to keep rising. A cooler parcel tends to sink back. That resistance to vertical motion is [[atmospheric stability]]. <span class="src">AWH 13</span></p>`,
      viz: { type: "parcel" },
      body2: `<h3>Why the lines separate</h3>
<p>The solid blue line shows the surrounding air. Its temperature falls about 2 °C per 1,000 ft in the standard lower atmosphere. The actual [[lapse rate]] on a given day can be quite different.</p>
<p>The dashed gold line follows the lifted air. Lower pressure lets it expand. This [[adiabatic cooling]] is about 3 °C per 1,000 ft while the parcel is unsaturated. Descending air compresses and warms by [[adiabatic heating]].</p>
<p><strong>Change only the moisture.</strong> When the parcel is saturated, [[condensation]] releases heat. It cools more slowly as it rises. The diagram uses 1.5 °C per 1,000 ft for this warm parcel. The actual rate varies. If the saturated parcel rises on its own after release while the unsaturated one sinks back, the layer is <strong>conditionally unstable</strong>. <span class="src">AWH 12, 13</span></p>
<h3>What would you see outside?</h3>
<p>Stable air often means a smoother ride. If temperature increases with height, you have an [[inversion]]. That stable layer can trap haze, smoke or fog near the ground. With enough moisture, stable air forced upward may form sheets of stratus.</p>
<p>Heating from below can make air unstable. Look for building cumulus, showers and bumps. Check observations and pilot reports for conditions between the clouds too. <span class="src">PHAK 12</span></p>`,
      kdr: { k: "Distinguish the surrounding lapse rate from the cooling of a rising parcel.", d: "Relate stability to the ride, cloud shapes and visibility.", r: "Assuming smooth air means good visibility.", codes: ["PA.I.C.K3a", "PA.I.C.K3c"] } },
    { id: "moist", label: "Dew point and cloud base · PHAK 12", title: "Dew point and cloud base",
      body: `<p>At the surface it’s 72 °F. The [[dew point]] is 61 °F. As a thermal rises, the air cools, but its dew point also falls. How far must that air rise before a cloud could form?</p>
<p><strong>Track the gap.</strong> Every 1,000 ft of lift cools unsaturated air about 5.4 °F. The dew point drops about 1 °F. The gap closes by 4.4 °F. An 11 °F spread needs about 2,500 ft of lift. That estimates a cumulus [[cloud base]] <strong>above the ground</strong>. <span class="src">PHAK 12</span></p>`,
      viz: { type: "cloudbase" },
      body2: `<h3>Use a weather report</h3>
<p>In a METAR, <strong>24/16</strong> gives air temperature and dew point in Celsius. In the rising air they fall about 3 °C and 0.5 °C per 1,000 ft, so the gap closes by about 2.5 °C. That’s roughly 400 ft per degree. Multiply the 8 °C spread by 400 for <strong>3,200 ft AGL</strong>. At a 1,300 ft field that’s about 4,500 ft MSL. Both unit shortcuts use rounded rates. <span class="src">AWH 12, 24</span></p>
<p><strong>Where the estimate stops.</strong> This assumes air rising from the surface. A layer drifting in from the coast can have a different base. Use reports to find the actual layers, coverage and ceiling.</p>
<h3>Can humidity increase without adding water?</h3>
<p>Yes. [[Relative humidity]] compares the actual water vapor pressure with saturation vapor pressure at the current temperature. Cooling lowers that saturation value. Cool the air to its dew point at constant pressure and it reaches 100% relative humidity. Watch a shrinking spread near sunset for possible fog.</p>
<p>Moisture can also reach the air by [[evaporation]] from a wet ramp, or rain evaporating below a cloud. Snow shrinking directly into vapor is [[sublimation]]. Vapor turning directly to ice on a cold wing is [[deposition]]. <span class="src">PHAK 12 · AWH 6</span></p>`,
      kdr: { k: "Relate dew point, temperature spread and relative humidity.", d: "Estimate a cumulus base from temperatures in °F or °C, then compare it with observations.", r: "Treating an estimate as a reported ceiling.", codes: ["PA.I.C.K3d"] } },
    { id: "fog", label: "Fog and frost · PHAK 12", title: "Fog and frost",
      body: `<ul><li><strong>Radiation fog</strong> favors clear nights, light wind and low ground. Sunlight and mixing may clear it. Check before counting on that.</li><li><strong>Advection fog</strong> forms as warm, moist air moves over a colder surface. Coastal fog can linger for days.</li><li><strong>Upslope fog</strong> develops as wind pushes moist, stable air up rising terrain and the air cools.</li><li><strong>Steam fog</strong> forms as water evaporates into cold air over warm water. Watch for low-level turbulence and icing.</li><li><strong>Frontal fog</strong> can form when precipitation evaporates into cool air below a front, raising the dew point.</li><li><strong>Ice fog</strong> consists of tiny ice crystals suspended in extremely cold air. <strong>Freezing fog</strong> (FZFG) contains supercooled liquid drops that can freeze on contact.</li></ul><p>Use the surface report and trend. A view straight down through a shallow layer can look clear while the slant view on final is poor. <span class="src">AWH 18</span></p>`,
      viz: { type: "fogtypes" },
      body2: `<p>On clear, calm nights a wing can cool below the reported air temperature. Moisture may condense as dew or deposit directly as [[frost]] on a freezing surface. Frost disrupts airflow, cuts lift and raises drag. Remove all of it before flight. <span class="src">PHAK 12</span></p>`,
      kdr: { k: "Fog types and what forms and clears them; frost.", d: "Predict fog from a narrowing spread and calm, clear skies.", r: "Departing at dawn into fog that has not yet burned off; frost on the wings.", codes: ["PA.I.C.K3j", "PA.I.C.K3k"] } },
    { id: "cloud", label: "Clouds and ceilings · PHAK 12", title: "Cloud cover, cloud types and ceilings",
      body: `<p>How much sky is covered? <strong>[[Cloud cover]]</strong> is measured in eighths, also called oktas. Picture the sky divided into eight equal pieces and count how many are covered.</p>
<ul><li><code>FEW</code> means a trace through 2/8.</li><li><code>SCT</code> means scattered, 3/8 or 4/8.</li><li><code>BKN</code> means broken, 5/8 through 7/8.</li><li><code>OVC</code> means overcast, 8/8.</li></ul>
<p>The first broken or overcast layer sets the <strong>[[ceiling]]</strong>. If the sky is completely obscured, reported [[vertical visibility]] gives an indefinite ceiling. Scattered clouds can sit well below the ceiling and still require you to keep your distance. <span class="src">PHAK 12, 13 · AIM 7-1</span></p>`,
      viz: [{ type: "worked", opts: { example: "gl7/cloud" } }, { type: "experiment", opts: { id: "cover" } }],
      body2: `<p><strong>What does the shape suggest?</strong> Low stratus and stratocumulus spread in layers. Nimbostratus often brings steady precipitation. Middle clouds include altostratus and altocumulus, which can contain supercooled water. High cirrus, cirrostratus and cirrocumulus consist mostly of ice crystals. Watch for vertical growth into towering cumulus ([[TCU]]) and cumulonimbus (CB). <span class="src">PHAK 12</span></p>
<p><strong>Read the shape as well as the amount.</strong> A smooth lens, <em>lenticularis</em>, can stay in one place as strong wave flow passes through. Small turrets, <em>castellanus</em>, hint at instability aloft. Ragged <em>fractus</em> can hide ridges beneath a higher deck. The rain root <em>nimb-</em> occurs in both widespread nimbostratus and towering cumulonimbus. Only one of those is a thunderstorm cloud. <span class="src">PHAK 12 · AWH</span></p>`,
      kdr: { k: "Cloud cover, cloud families and ceilings.", d: "Name the cloud you see and what it implies.", r: "Embedded thunderstorms hidden in other cloud.", codes: ["PA.I.C.K3f", "PA.I.C.K3d"] } },
    { id: "front", label: "Air masses and fronts · PHAK 12", title: "Fronts: where two air masses meet",
      body: `<p>An air mass takes on the temperature and moisture of its source region (polar or tropical, continental or maritime). A [[front]] is the boundary between two, named by whether the advancing air is warmer or colder: warm, cold, stationary or occluded. Look for changes in wind, temperature, pressure and visibility as a front passes. Pick a front and walk through it. <span class="src">PHAK 12</span></p>`,
      body2: `<ul><li><strong>Warm front</strong>: warm air slides up over cooler air. Expect widespread stratiform clouds, steady precipitation and poor visibility, often hundreds of miles ahead of the surface front.</li>
<li><strong>Cold front</strong>: denser cold air wedges under warm air. A fast-moving one brings cumuliform clouds, showers, gusty winds and possible thunderstorms, then clearing and good visibility behind it.</li>
<li><strong>Stationary front</strong>: neither air mass is replacing the other, so its weather can sit over an area for days.</li>
<li><strong>Occluded front</strong>: a fast cold front catches up with a warm front. Its weather can combine both, including embedded thunderstorms.</li></ul><span class="src">PHAK 12</span>
<p><strong>Which airport deteriorates first?</strong> Ahead of a warm front, the flatter slope can put lowering ceilings and steady precipitation far ahead of the surface boundary. Along a fast cold front a much shorter stretch may hold a line of storms, strong outflow and a sharp wind shift. Check reports upstream as well as at the field.</p><p>Crossing into lower pressure with the old higher setting leaves the altimeter reading too high. The airplane is lower than indicated. Update the setting and leave terrain margin, especially in colder air. <span class="src">PHAK 12 · AWH</span></p>`,
      viz: { type: "front" },
      kdr: { k: "Air mass classification; the four front types and their weather.", d: "Predict what a forecast frontal passage means for your flight.", r: "Trying to fly through or under a squall line along a cold front.", codes: ["PA.I.C.K3e"] } },
    { id: "ts", label: "Thunderstorms and icing · PHAK 12", title: "Thunderstorms and icing",
      body: `<p>Thunderstorms need <strong>moisture, instability and lift</strong>. During the cumulus stage, updrafts build the cloud. Falling precipitation and downdrafts alongside updrafts mark the mature stage, usually the most violent. Downdrafts dominate as the storm dissipates. <span class="src">PHAK 12</span></p>`,
      viz: { type: "tslife" },
      body2: `<p>Hail, lightning, turbulence, wind shear and icing can threaten you beyond the visible cloud. Avoid thunderstorms. Give severe storms and those with intense radar echoes at least 20 miles, especially under the anvil. Go around a [[squall line]] or wait it out. <span class="src">AIM 7-1</span></p>
<p><strong>Structural icing</strong> can begin when supercooled liquid drops hit and freeze on the airplane. Small drops freezing quickly leave rough white [[rime ice]]. Larger drops can spread before freezing into [[clear ice]] (glaze). [[Mixed ice]] has features of both.</p>
<p>Check temperatures and visible moisture together, including freezing rain below clouds. Avoid icing in this 172S. Flight into known icing conditions is prohibited. <span class="src">PHAK 12 · AIM 7-1 · POH 2</span></p>
<p><strong>Why is a rain shaft more than a visibility problem?</strong> Precipitation can drag air downward, and evaporation accelerates the cooling. A powerful downdraft can spread beyond the rain. Intense rain or hail ingestion can even disrupt an engine. Avoid the storm and its outflow instead of looking for a way through on the display. <span class="src">PHAK 12 · AIM 7-1</span></p>
<p><strong>No funnel visible?</strong> A tornado is a violently rotating column in contact with the surface. Condensation may show only part of it and rain can hide it. Treat rotating storms as hazards well beyond the visible cloud. Never try to get under one for a better look. <span class="src">PHAK 12 · AWH</span></p>`,
      kdr: { k: "Thunderstorm ingredients, life cycle and hazards; icing conditions.", d: "Plan around storms with a 20 NM margin, or wait.", r: "Thinking a gap or a dark area under a storm is safe to fly through.", codes: ["PA.I.C.K3h", "PA.I.C.K3i", "PA.I.C.R1c"] } },
    { id: "scn", label: "Flight decisions", title: "Read the sky before you go",
      body: `<p>Use the shape of the clouds and the wind to decide if your plan still works.</p>`,
      viz: { type: "scenario", opts: { set: "gl7" } },
      kdr: { k: "Weather theory decisions: cold fronts and mountain wave.", d: "Predict the weather a front or ridge will bring.", r: "Fronts and terrain-driven turbulence.", codes: ["PA.I.C.R1", "PA.I.D.R3"] } },
  ],
};

export const reasoning = {
  "stab": {
    question: "How can the same layer resist one rising parcel and encourage another?",
    why: "At the same height, compare each parcel’s temperature with the surrounding air. Condensation releases heat. A saturated parcel may remain warm enough to rise where an unsaturated parcel would cool faster than the environment and sink back.",
    change: "Set the surrounding air to warm by 1 °C per 1,000 ft. Both start at 20 °C. Can the saturated parcel in this model keep rising on its own after 3,000 ft?",
    answer: "No. It cools 4.5 °C to 15.5 °C. The air around it warms 3 °C to 23 °C. The parcel is 7.5 °C colder and tends to sink. That inversion resists mixing and can trap smoke.",
    find: "environmental lapse rate,dry adiabatic lapse rate,saturated parcel,conditional instability,inversion,latent heat,unstable air",
    source: "AWH 12, 13 · PHAK 12",
  },
  "moist": {
    question: "How can a field on a plateau have the same estimated cumulus base as a field by the sea?",
    why: "If both places have the same temperature spread, surface air needs about the same rise to reach saturation. That gives the same height AGL. Your altimeter with the local setting uses a sea-level reference, so add field elevation for the estimated MSL base.",
    change: "A station at 2,000 ft MSL reports 22/17. The spread suggests cumulus about 2,000 ft AGL. A layer is already moving in lower than that. Which height do you use to plan?",
    answer: "Use the observed layers and forecast along your route. The estimate of 4,000 ft MSL assumes air rising from that field. A layer arriving from elsewhere may have formed in completely different air.",
    find: "cloud base estimate,dewpoint spread,temperature dew point spread,cumulus base,humidity,400 ft per degree Celsius,4.4 Fahrenheit,AGL to MSL",
    source: "PHAK 12 · AWH 6, 12, 24",
  },
  "local": {
    question: "Why could the valley floor be foggy at dawn while the slopes above it are clear?",
    why: "After sunset, denser air can drain off the cooled slopes. It pools near the valley floor. If that air cools to saturation, fog may cover the runway first. A report from a higher airport could miss it.",
    change: "After sunrise a strong wind develops from the west across the ridge. Is the eastern slope a good place to count on upslope lift?",
    answer: "No. The east side is now downwind. Strong flow over the ridge can produce sink and rotors there even in sunshine. Review winds and pilot reports and keep room to turn away.",
    find: "mountain breeze,valley breeze,downslope wind,upslope wind,diurnal,katabatic drainage,lee side,ridge crossing,terrain winds",
    source: "AWH 10, 16, 18 · AIM 7-6-7",
  },
  "press": {
    question: "What would you miss by looking at just the upper right of a station plot?",
    why: "The chart key tells you whether that space holds pressure or ceiling. On the aviation plot, pair the ceiling with visibility below the circle. A flight under a cloud layer can still run into poor visibility.",
    change: "At 18Z the general plot reads 081 and the aviation plot shows 18 with 3 below the circle. What changed since 15Z?",
    answer: "Sea-level pressure fell to 1,008.1 mb. The ceiling fell from 10,500 to 1,800 ft AGL and visibility dropped from 10 to 3 SM. Check current reports, trends, terrain and an escape route before proceeding.",
    find: "station model,station plot,decode surface analysis,WPC,ceiling symbol,sky cover,pressure code,SLP,pressure tendency",
    source: "AWH 25",
  },
  "circ": {
    question: "A mountain airport has a lower station pressure than a nearby coastal airport. Is the mountain airport inside a weather low?",
    why: "Pressure falls with elevation. A mountain station has less air above it even in the same weather system. Compare pressures adjusted to sea level, then look at the pattern around the airports.",
    change: "At the same time, the same change in pressure happens over 40 miles west of the coast and 160 miles inland. Where would you look for the stronger winds first?",
    answer: "Check the coastal side. The pressure changes four times as fast with distance there. Use observed winds and forecasts because terrain and friction also matter.",
    find: "station pressure,sea level pressure,altimeter setting,pressure gradient,three cell circulation,wind around high and low",
    source: "PHAK 12 · AWH 8, 10",
  },
  "press/2": {
    question: "Why does a shaft pointing east on a station plot mean a westbound airplane could get a tailwind?",
    why: "The shaft points into the wind. Air comes from the east, moves toward the west and can help a westbound flight. Check the wind at the altitude you’ll fly.",
    change: "Reverse course. The shaft still points east with one pennant, a full barb and a half barb. What component would you have heading due east in that air?",
    answer: "About 65 kt of headwind. Add 50, 10 and 5 kt. Reversing your course changes how that wind affects the flight.",
    find: "wind barb,wind staff,station model,wind direction,pressure tendency,isobars,read flags",
    source: "AWH 25 · PHAK 12",
  },
};
