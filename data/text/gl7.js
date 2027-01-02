// GL7 lesson text
export default {
  sections: [
    { id: "press", label: "Pressure and wind · PHAK 12", title: "Which way is the wind blowing?",
      body: `<p>Find the wind shaft on the station plot. It points up and left. Would this wind carry a balloon toward the northwest or the southeast?</p>
<p><strong>Start at the station circle.</strong> The shaft points toward the direction the air comes <em>from</em>, measured from true north on a surface analysis. At this station the wind is from 330° true, so the balloon moves toward 150°, to the southeast. Now switch to <strong>Wind barb</strong>. A pennant counts 50 kt, a full barb 10 kt and a half barb 5 kt. Two circles with no shaft show calm. <span class="src">PHAK 12 · AWH 25</span></p>`,
      viz: [{type:"station"}, {type:"experiment",opts:{id:"barb"}}],
      body2: `<h3>Why does the shaft turn from station to station?</h3>
<p>Uneven heating creates pressure differences. The pressure gradient force pushes toward lower pressure. Earth’s rotation causes an apparent deflection of moving air, the [[Coriolis force]]. In the Northern Hemisphere it acts to the right of the motion. Surface winds spiral clockwise out of a high and counterclockwise into a low. <span class="src">AWH 10</span></p>
<p><strong>Try a route.</strong> On the north side of a high, follow the clockwise circulation eastward. That’s a westerly wind, useful on an eastbound leg. You can find a similar tailwind south of a low. Before choosing a route, compare winds aloft at your cruise altitude and check for clouds and rain near the low.</p>
<p>Air sinking under a high compresses and warms. With the same water vapor, the warmer air has lower relative humidity, so tall clouds have a harder time growing. A stable layer can still trap haze or smoke. Air rising near a low can cool enough to form clouds and rain. Check visibility and ceilings at your airports. <span class="src">AWH 12</span></p>
<p><strong>Check the takeoff numbers too.</strong> Lower pressure or higher temperature can raise [[density altitude]]. In a normally aspirated airplane, expect less power and thrust. In calm air you need more ground speed for the same indicated liftoff speed. Recheck runway and climb margins. <span class="src">PHAK 11</span></p>
<h3>Which chart are you reading?</h3>
<p>On a general surface analysis, the upper right of a land station plot shows sea-level pressure. Restore a leading 9 or 10 and put the decimal before the last digit. Choose the value that fits the surrounding pressures. Near 1,010 mb, <strong>110</strong> means 1,011.0 mb. Near 997 mb, 972 means 997.2 mb.</p>
<p>On the Weather Prediction Center (WPC) aviation surface analysis, <strong>110</strong> at upper right gives a ceiling of 11,000 ft AGL. Visibility in statute miles goes below the circle. The shaded part of the circle shows sky cover on both charts. Check the product legend before using a number. <span class="src">AWH 25</span></p>
<p><strong>Pressure tendency</strong> describes change over time at one station. On the general land plot, −24 and a downward slant mean a steady fall of 2.4 mb in three hours. Falling pressure may signal an approaching low. <strong>Isobar spacing</strong> shows change over distance at one time. Check the chart and the local trend together. <span class="src">PHAK 12 · AWH 25</span></p>`,
      kdr: { k: "A station’s wind shaft points toward the source of the wind. A balloon drifts the other way.", d: "At 18Z the wind shaft points toward 330° true with two full barbs and one half barb. Which way and how fast would a balloon drift?", r: "Check the legend. The upper right shows sea-level pressure on the general plot and ceiling on the aviation plot.", codes: ["PA.I.C.K3b"] } },
    { id: "stab", label: "Lapse rates and stability · PHAK 12", title: "Will a lifted parcel keep rising?",
      body: `<p>At one airport the air is smooth but hazy. At another, puffy clouds build over the fields and you feel bumps. What makes air rise easily in one place and resist it in another?</p>
<p><strong>Lift a pocket of air.</strong> Both it and its surroundings start at 20 °C. Over a 3,000 ft rise, the surrounding air cools 2 °C per 1,000 ft to 14 °C. An unsaturated parcel cooling 3 °C per 1,000 ft reaches 11 °C. In this model a warmer parcel is less dense and tends to keep rising. A cooler parcel tends to sink back. That resistance to vertical motion is [[atmospheric stability]]. <span class="src">AWH 13</span></p>`,
      viz: { type: "parcel" },
      body2: `<h3>Why the lines separate</h3>
<p>The solid blue line shows the surrounding air. In a standard atmosphere it starts at 15 °C at sea level and drops about 2 °C per 1,000 ft in the lower atmosphere. Four thousand feet up, that’s about 7 °C. The actual [[lapse rate]] on a given day can be quite different.</p>
<p>The dashed gold line follows the lifted air. Lower pressure lets it expand. This [[adiabatic cooling]] is about 3 °C per 1,000 ft while the parcel is unsaturated. Descending air compresses and warms by [[adiabatic heating]].</p>
<p><strong>Change only the moisture.</strong> When the parcel is saturated, [[condensation]] releases heat. It cools more slowly as it rises. For a saturated parcel starting at 20 °C, assume 1.5 °C of cooling per 1,000 ft. After a 3,000 ft rise the parcel is at 15.5 °C, warmer than the surrounding 14 °C air. The actual rate varies. If the saturated parcel rises on its own after release while the unsaturated one sinks back, the layer is <strong>conditionally unstable</strong>. <span class="src">AWH 12, 13</span></p>
<h3>What would you see outside?</h3>
<p>Stable air often means a smoother ride. If temperature increases with height, you have an [[inversion]]. That stable layer can trap haze, smoke or fog near the ground. Lift moist, stable air and you may see a flat layer of cloud called stratus.</p>
<p>Heating from below can make air unstable. Look for puffy clouds growing upward (cumulus), showers and bumps. Check observations and pilot reports for conditions between the clouds too. <span class="src">PHAK 12</span></p>`,
      kdr: { k: "A lifted parcel tends to keep rising if it’s warmer than the surrounding air at the same height.", d: "Set the surrounding air to cool 2 °C per 1,000 ft. Switch between Unsaturated and Saturated. Which parcel stays warmer than the air around it?", r: "Smooth air can come with poor visibility. An inversion can trap smoke near the runway.", codes: ["PA.I.C.K3a", "PA.I.C.K3c"] } },
    { id: "moist", label: "Dew point and cloud base · PHAK 12", title: "Dew point and cloud base",
      body: `<p>Start with the gold and blue dots on the ground. The air temperature is 72 °F and the [[dew point]] is 61 °F. The 11 °F difference is called the spread. Now follow a pocket of warm air rising from the surface. Pilots call that rising air a thermal.</p>
<p><strong>Track the gap.</strong> Every 1,000 ft the air rises, it cools about 5.4 °F until it reaches saturation. Its dew point falls about 1 °F. The two lines close by 4.4 °F per 1,000 ft. Divide 11 by 4.4 and you get 2.5 thousand feet. Where the lines meet, a cumulus [[cloud base]] could form about <strong>2,500 ft above the ground</strong>. <span class="src">PHAK 12</span></p>`,
      viz: { type: "cloudbase", opts: {t:72, d:61} },
      body2: `<h3>Use a weather report</h3>
<p>Choose <strong>METAR · °C</strong> for a different observation. In a METAR, <strong>24/16</strong> means an air temperature of 24 °C and a dew point of 16 °C. In the rising air they fall about 3 °C and 0.5 °C per 1,000 ft, so the gap closes by about 2.5 °C. That’s roughly 400 ft per degree. Multiply the 8 °C spread by 400 for <strong>3,200 ft AGL</strong>. At a 1,300 ft field that’s about 4,500 ft MSL. Both shortcuts use rounded rates. Change just the field elevation. The height above the field stays the same, but the altitude above sea level changes. <span class="src">AWH 12, 24</span></p>
<p><strong>Where the estimate stops.</strong> This assumes air rising from the surface. A layer drifting in from the coast can have a different base. Use reports to find the actual layers, coverage and ceiling.</p>
<h3>Can humidity increase without adding water?</h3>
<p>Yes. [[Relative humidity]] compares the actual water vapor pressure with saturation vapor pressure at the current temperature. Cooling lowers that saturation value. Cool the air to its dew point at constant pressure and it reaches 100% relative humidity. Watch a shrinking spread near sunset for possible fog.</p>
<p>Moisture can also reach the air by [[evaporation]] from a wet ramp, or rain evaporating below a cloud. Snow shrinking directly into vapor is [[sublimation]]. Vapor turning directly to ice on a cold wing is [[deposition]]. <span class="src">PHAK 12 · AWH 6</span></p>`,
      kdr: { k: "For surface-based cumulus, estimate 400 ft above the field per degree Celsius between temperature and dew point.", d: "Leave both temperatures alone and raise the field 1,000 ft. What changes about the estimated cloud base above the runway? What about above sea level?", r: "A layer drifting in can sit well below your estimate. Check the reported cloud layers for the actual ceiling.", codes: ["PA.I.C.K3d"] } },
    { id: "fog", label: "Fog and frost · PHAK 12", title: "Fog and frost",
      body: `<p><strong>How did the air reach saturation?</strong> If you know what cooled the air or added the moisture, you can make a better guess about whether the fog will persist.</p>
<ul><li><strong>Radiation fog.</strong> The ground loses heat to a clear night sky. The air next to it cools to its dew point. Watch low ground in light winds. Sunlight and mixing may clear it, but check before counting on that.</li>
<li><strong>Advection fog.</strong> Wind brings moist air over a colder surface. A steady supply of moist air can keep coastal fog in place for days.</li>
<li><strong>Upslope fog.</strong> Wind pushes moist, stable air uphill. As pressure drops, the air expands and cools. A pass can disappear first.</li>
<li><strong>Steam fog.</strong> Water evaporates from a warm lake into much colder air and condenses into wisps. Watch for turbulence and icing.</li>
<li><strong>Frontal fog.</strong> Precipitation evaporating into cool air below a front can bring that air to saturation. <span class="src">AWH 18</span></li></ul>
<h3>What if it’s below freezing?</h3>
<p>In <strong>ice fog</strong>, tiny ice crystals hang in extremely cold air. In <strong>freezing fog</strong> (<code>FZFG</code>), supercooled liquid droplets can freeze on contact with the airplane. <span class="src">AWH 18, 24</span></p>`,
      viz: [{ type: "fogtypes" }, { type: "fog-sight" }],
      body2: `<p><strong>The strip looks clear from overhead.</strong> You can pick out the numbers through a thin layer of fog. Would you see them from farther away?</p>
<p>Compare looking straight down through 80 ft of fog with looking toward the runway just 3° below the horizon. Light from the runway travels through more fog to reach your eye. Droplets scatter the light and wash out the markings. The angle in the picture is where you’re looking, independent of your flight path. Check the latest surface report and trend. Keep a clear route out and divert early if necessary. <span class="src">AWH 18 · AWH Fig 24-3</span></p>
<h3>What if the field is clear but the wing isn’t?</h3>
<p>On a clear night the wing itself can cool below the reported air temperature. Water vapor may deposit directly as [[frost]] on the cold skin. Even a thin rough coating disrupts airflow, reduces lift and increases drag. Inspect the whole surface and remove all frost before flight. <span class="src">PHAK 12</span></p>`,
      kdr: { k: "Fog can form when cooling or added moisture brings air near the ground to saturation.", d: "Look straight down through the fog, then look along a 3° approach. Why might the runway markings disappear on final?", r: "Even in above-freezing air, a wing can get cold enough for frost. Check the whole surface.", codes: ["PA.I.C.K3j", "PA.I.C.K3k"] } },
    { id: "cloud", label: "Clouds and ceilings · PHAK 12", title: "Cloud cover, cloud types and ceilings",
      body: `<p>A single layer at 1,800 ft above the station changes from four eighths of the sky (<code>SCT018</code>) to five eighths (<code>BKN018</code>). The report goes from no ceiling to a ceiling at 1,800 ft. <strong>How much sky is covered?</strong></p>
<p>Observers describe [[cloud cover]] in eighths, or oktas. From the field, imagine dividing the sky into eight equal parts.</p>
<ul><li><code>FEW</code> covers a trace through 2/8 of the sky.</li><li><code>SCT</code> means scattered, 3/8 or 4/8.</li><li><code>BKN</code> means broken, 5/8 through 7/8.</li><li><code>OVC</code> means overcast, 8/8.</li></ul>
<p>The first broken or overcast layer sets the <strong>[[ceiling]]</strong>. If fog hides the sky, reported [[vertical visibility]] gives an indefinite ceiling. <code>VV003</code> means 300 ft upward into the obscuration. Its top is unknown. <span class="src">AWH 24</span></p>`,
      viz: [{ type: "worked", opts: { example: "gl7/cloud" } }, {type:"cloud-field"}, { type: "experiment", opts: { id: "cover" } }],
      body2: `<h3>Read a layered sky</h3>
<p>At a station 1,200 ft above sea level, <code>SCT020 OVC060</code> gives scattered clouds at 2,000 ft and a ceiling 6,000 ft above the station. Add field elevation for 7,200 ft MSL. Still watch the lower clouds and maintain the required separation.</p>
<p>Coverage at each reported height includes the sky hidden by clouds beneath it. Read from the lowest layer upward. A report stops at the first overcast layer, so it can leave weather above that layer hidden. <span class="src">AWH 24</span></p>
<h3>What does the shape suggest?</h3>
<ul><li><strong>Layers.</strong> Stratus can cover a pass while the airport below stays clear. Ragged pieces called <em>fractus</em> can hide terrain under a higher deck. Stratocumulus has a lumpy or rolled texture. Nimbostratus often brings widespread steady precipitation.</li>
<li><strong>Towers.</strong> Cumulus shows rising air. Rapid growth into towering cumulus ([[TCU]]) warns of strong updrafts. A cumulonimbus (<strong>CB</strong>) can hide in layers of cloud and produce a thunderstorm.</li>
<li><strong>Middle levels.</strong> Altostratus spreads like a sheet. Altocumulus appears in patches or rolls. Small turrets called <em>castellanus</em> hint at instability aloft. Smooth lenses called <em>lenticularis</em> can mark mountain waves. Cold clouds here can contain supercooled water.</li>
<li><strong>High levels.</strong> Look for wispy cirrus, a thin veil of cirrostratus or tiny ripples of cirrocumulus. High clouds often contain ice crystals. Watch the trend as a veil spreads and thickens.</li></ul>
<p>The shape gives clues. Check actual heights, movement, precipitation and pilot reports before choosing a route. <span class="src">PHAK 12 · AWH 12, 16, App A</span></p>`,
      kdr: { k: "The lowest broken or overcast layer sets the ceiling. When the sky is completely obscured, use reported vertical visibility.", d: "Under a 6,000 ft overcast, clouds at 2,000 ft grow from four eighths of the sky to five. What happens to the ceiling?", r: "Scattered clouds below a high ceiling can hide a pass. Allow the required clearance from those clouds too.", codes: ["PA.I.C.K3f", "PA.I.C.K3d"] } },
    { id: "front", label: "Air masses and fronts · PHAK 12", title: "Fronts and the weather at your airport",
      body: `<p><strong>Which air mass is taking over?</strong> The transition between air masses is a [[front]]. At a cold front the colder air advances. At a warm front warmer air replaces cooler air. In both cases, follow the <strong>warmer air</strong> to see what’s rising.</p>
<ul><li><strong>Cold front.</strong> Dense air wedges underneath. A [[fast-moving cold front]] can lift moist, unstable air rapidly enough to build a narrow band of showers or thunderstorms. A squall line can form well ahead. Stay clear of the whole line. Watch successive reports as the front passes. Temperature and dew point often drop, winds shift and falling pressure turns to a rise. Gusts can persist even after the sky clears. <span class="src">AWH 11 · PHAK 12</span></li>
<li><strong>Warm front.</strong> Warm air rises more gradually over retreating cold air. Far ahead of the surface boundary, high wisps of cirrus can give way to a veil of cirrostratus, then lower altostratus and nimbostratus. Watch for falling ceilings, steady rain, fog and storms hidden in the layers. <span class="src">AWH 11</span></li></ul>
<p>Try <strong>Passing</strong> and <strong>Behind</strong>. Look for a wind shift, a change in temperature and dew point, and a change in the pressure trend. Suppose the wind shifts from straight down the runway to nearly across it. Even if the rain has stopped, check the crosswind, including gusts, before you commit to landing.</p>`,
      body2: `<p><strong>Follow the line.</strong> A surface chart shows where the boundary meets the ground at the chart’s valid time. The slope extends into the air. Cloud or rain can arrive before the line reaches you.</p>
<ul><li>Blue triangles point where a <strong>cold front</strong> is moving. Red semicircles face the advance of a <strong>warm front</strong>.</li>
<li>Red semicircles and blue triangles on <strong>opposite sides</strong> mark a <strong>[[stationary front]]</strong>. Neither air mass gains much ground. Clouds and rain can linger for days even with wind along the boundary.</li>
<li>Purple triangles and semicircles on the <strong>same side</strong> mark an <strong>[[occluded front]]</strong>. A cold front has caught up with a warm front and lifted the warm air off the surface. Layers and embedded storms can occur on either side. <span class="src">PHAK 12 · AWH 11, 25</span></li></ul>
<p>In the cold front example, the field reports 23 °C and wind from 190° true at 12 kt at <strong>15Z</strong> (1500 UTC). By 18Z the front has crossed the field. It’s 14 °C and <strong>30016G26KT</strong> means wind from 300° true at 16 kt gusting to 26 kt.</p>
<p>In the warm front example the front stays west of the field from 15Z to 18Z. Even so, the ceiling falls from 2,500 to 600 ft above the field and visibility drops from 6 to 2 SM.</p>
<p>A wind shift also changes your drift correction en route. Check pressure along the trip. Flying toward lower pressure with the old higher altimeter setting puts you lower than indicated. <span class="src">PHAK 8, 12</span></p>`,
      viz: [{ type: "front" }, { type: "front-chart" }],
      kdr: { k: "Ahead of a warm front, rising air can lower ceilings long before the surface boundary reaches the airport.", d: "The warm front stays west of the field. The overcast drops from OVC025 to OVC006. Each number gives hundreds of feet above the airport. How far did the ceiling fall?", r: "Even after the rain stops, a wind shift and gusts can leave you with too much crosswind.", codes: ["PA.I.C.K3e"] } },
    { id: "ts", label: "Thunderstorms and icing · PHAK 12", title: "Thunderstorms and icing",
      body: `<p><strong>Watch the air inside one cell.</strong> Lift starts moist air rising. Instability lets it keep going. An updraft builds a towering cloud in the cumulus stage.</p>
<p>Falling precipitation drags air down. Evaporation cools the air, strengthening the descent. Now rising and sinking air meet in the <strong>mature stage</strong>, usually the most violent. Downdrafts eventually cut off the supply of warm, moist air. Even a dissipating cell can send a [[gust front]] across the airport. That leading edge of outflow can shift the runway wind suddenly, before a drop of rain falls. <span class="src">PHAK 12 · AWH 22</span></p>
<p><strong>Leave room on the map.</strong> Plan to stay at least <strong>20 NM</strong> from each thunderstorm. Hail, lightning, turbulence and outflow can reach beyond the rain, especially under an anvil. Allow extra room for growth, movement and radar delay. Detour well clear of a [[squall line]] or wait. Never try to slip under, over or between its cells. <span class="src">AC 91-92 p. 15 · AIM 7-1-27</span></p>
<details class="worked"><summary>What can the rain hide?</summary><p>Inside a rain shaft, heavy rain and hail can disrupt an engine. A storm embedded in other clouds can be invisible. Even a tornado, a rotating column of air reaching the ground, may show only part of a funnel. Keep your distance even if you can see daylight beyond the rain. <span class="src">AWH 22</span></p></details>`,
      viz: [{ type: "tslife" }, {type: "ice-shapes"}],
      body2: `<p><strong>Can you get wing ice without a storm?</strong> Yes. Even quiet layers of cloud can hold supercooled water, liquid drops below freezing. Watch especially from 0 to −20 °C in visible moisture. Colder air can contain liquid drops too. <span class="src">AWH 20</span></p>
<p>Small drops that freeze on impact trap air in rough, white [[rime ice]]. Larger drops can flow back before freezing into [[clear ice]] or glaze. [[Mixed ice]] combines the textures. All three can disrupt airflow and raise stall speed.</p>
<p><strong>Look below the cloud too.</strong> Freezing rain or drizzle can deliver supercooled large drops (SLD) well aft of the leading edge. Pitot heat won’t protect the wings. This 172S prohibits flight into known icing conditions. Avoid the hazard and, if surprised, exit promptly using the aircraft checklist. <span class="src">AWH 20 · 172S POH 2, 3</span></p>`,
      kdr: { k: "A thunderstorm’s downdraft spreads out at the surface. Its gust front can reach the runway before the rain.", d: "Sketch a detour at least 20 NM from each thunderstorm. Where would you leave extra room for growth and movement?", r: "Freezing drizzle can coat the wings even below cloud base. Pitot heat leaves the wings unprotected.", codes: ["PA.I.C.K3h", "PA.I.C.K3i", "PA.I.C.R1c"] } },
    { id: "scn", label: "Flight decisions", title: "Read the sky before you go",
      body: `<p>Start with a flight window, then use the new wind and cloud clues to decide whether you’d still go.</p>`,
      viz: { type: "scenario", opts: { set: "gl7" } },
      kdr: { k: "A stationary, lens-shaped cloud can mark a mountain wave. Strong winds can flow right through it.", d: "Sketch the ridge and wind. Mark the lee side and a way back toward open terrain.", r: "A short local flight can put your return right at frontal passage. Check the gusts expected at landing time.", codes: ["PA.I.C.R1", "PA.I.D.R3"] } },
  ],
};

export const reasoning = {
  "ts": {
    initial: {mode:"di"},
    question: "A thunderstorm is still miles from the runway. Why might the windsock swing around before the rain arrives?",
    why: "As rain evaporates, it cools the air in the storm’s downdraft. When that air hits the ground, it spreads out. Its leading edge, the gust front, can reach the runway well ahead of the rain.",
    change: "You can see the field through a bright gap under the anvil. What could still cross your route?",
    answer: "Hail and turbulent air can reach well beyond the visible cloud. Keep at least 20 NM away and allow more room for a growing or moving storm. If you can’t do that, wait or take a different route.",
    find: "cumulus mature dissipating stages, gust front, anvil, storm avoidance distance, thunderstorm outflow, funnel cloud, thunderstorm avoidance distance, storm separation",
    source: "AWH 22 · AIM 7-1-27 · AC 91-92 §8.2",
  },
  "ts/2": {
    initial: {mode:"clear"},
    question: "Why can a glossy film of ice on the wing be as urgent as a rough white ridge of ice?",
    why: "Water that stays liquid after impact can spread before it freezes. Clear ice can be difficult to see and can change the wing’s shape far back from the leading edge.",
    change: "The cloud base is above the route, but freezing drizzle falls below it. Does flying beneath the cloud solve the problem?",
    answer: "No. Supercooled drops can reach the airplane in the precipitation. Avoid that route. If ice starts to form, leave the icing conditions promptly and follow the airplane’s icing checklist.",
    find: "clear ice vs rime ice, glaze ice, mixed icing, freezing drizzle below cloud, supercooled large drops, wing contamination",
    source: "AWH 20 · 172S POH 2, 3",
  },
  "llws": {
    question: "Why can airspeed change so fast when the airplane hasn’t had time to slow over the ground?",
    why: "The airplane has inertia. Its speed over the ground barely changes at first, but a sudden drop in headwind reduces the flow over the wing. Lift can fall before the pilot sees much change in groundspeed.",
    change: "On climbout the wind changes from a 6 kt headwind to a 35 kt tailwind. Why compare 41 kt instead of 29?",
    answer: "The along-track wind reverses direction. Losing 6 kt of opposing wind and gaining 35 kt from behind makes a 41 kt swing. The airspeed response depends on how fast you cross that change.",
    find: "headwind loss, tailwind gain, wind shear layer, TAF WS group, gust front, microburst, wind shear at night, go around for wind shear",
    source: "AIM 7-1-24 · AWH 19, 22, 27",
  },
  "mass": {
    question: "Cold, dry air leaves a clear shoreline and crosses much warmer water. Why look for snow on the far shore?",
    why: "The lake can add heat and moisture from below. Rising air cools and may form narrow bands of cloud and snow. A small change in wind can shift the band to another airport.",
    change: "Warm, humid air crosses colder water instead. Would you still expect those rising currents?",
    answer: "Cooling from below reduces mixing. Fog or low stratus is possible if the lowest air reaches its dew point. Compare observations along the coast.",
    find: "lake effect snow,air mass modification,source regions,continental polar cP,maritime tropical mT,arctic",
    source: "AWH 11",
  },
  "front": {
    question: "A front is the boundary between two air masses. Which air gets lifted as cold air advances? Now let the warm air advance instead.",
    why: "Warm air rises in both. A cold wedge can force it up abruptly. At a warm front the advancing warmer air climbs a gentler slope that can extend well ahead of the boundary.",
    change: "The rain eases and the air turns cooler. Does that settle the decision to depart?",
    answer: "No. A wind shift and gusts can leave a stronger crosswind. Recheck storms, outflow, the latest wind and runway options along with ceilings and visibility.",
    find: "warm front rising air,cold front slope,frontal passage,pressure trend,wind shift",
    source: "AWH 11 · PHAK 12",
  },
  "front/2": {
    initial: {boundary:"warm"},
    question: "At 15Z your field is east of a warm front. Can low ceilings arrive before the surface front crosses the airport?",
    why: "Yes. The warm air can rise over colder air well ahead of the line. In the practice reports the ceiling falls from 2,500 ft at 15Z to 600 ft at 18Z while the front stays west of the field.",
    change: "Now the analysis shows alternating triangles and semicircles. Does that always mean slow movement?",
    answer: "Check their sides. Opposite sides with alternating blue and red mean a stationary front. Purple shapes on the same side mark an occlusion, which may be moving.",
    find: "stationary front,occluded front,map symbols,surface analysis,front moving through airport",
    source: "AWH 11, 25",
  },
  "fog": {
    initial: {mode:"adv"},
    question: "An onshore breeze is still blowing at noon. Why hasn’t the sun cleared the coastal fog?",
    why: "Moist air moving over a colder surface can keep reaching saturation even in daylight. Ask what the wind is delivering before counting on sunshine to clear advection fog.",
    change: "At an inland field the wind is light and the ground has been losing heat under clear skies all night. Where would you check for the first fog?",
    answer: "Check the valley floor. Cooler air can drain downhill and collect there. If it cools to its dew point, radiation fog can fill the low ground while the hilltops stay clear.",
    find: "radiation fog,advection fog,upslope fog,sea smoke,frontal fog,freezing fog",
    source: "AWH 18",
  },
  "fog/2": {
    question: "Why could the runway numbers disappear on final after you saw them clearly from overhead?",
    why: "A shallow view passes through more of the fog. More light gets scattered on the way to your eye, so markings can blend into the pavement. Check the report and trend and keep a safe way out.",
    change: "It’s clear the next morning and air temperature is 2 °C. Does that rule out frost on an airplane that spent the night outside?",
    answer: "No. A wing facing a clear night sky can radiate enough heat to cool below freezing. Check for contamination even on a clear morning. Remove all frost before flight.",
    find: "slant visibility,shallow fog on final,frost at dawn,ground frost,wing contamination",
    source: "AWH 18, 24 · PHAK 12",
  },
  "precip": {
    question: "The station reports one mile of visibility. Runway 27 reports a runway visual range (RVR) of 2,400 ft. Could both be right?",
    why: "Both can be right. The station describes the local surface conditions while RVR estimates the view along one runway. A patch of fog can affect one part of the airport much more than another.",
    change: "Two miles away you can see fields below, but rain has hidden the hills ahead. Does the airport report tell you your flight visibility?",
    answer: "No. It’s the forward horizontal view from your cockpit that matters. Keep good visual references and change the plan while you still have safe options.",
    find: "flight visibility,prevailing visibility,runway visual range,RVR,statute miles",
    source: "14 CFR 1.1 · AWH 24",
  },
  "precip/2": {
    question: "Snow melts into rain aloft. What if the rain encounters only a thin layer of subfreezing air near the runway?",
    why: "Drops may remain liquid below freezing. They can freeze rapidly on the airplane. Freezing rain can make the approach dangerous even if the runway is in sight.",
    change: "Ice pellets are now bouncing on the ramp. Have the drops frozen before they can reach a climbing airplane?",
    answer: "You can’t count on it. The drops may still be liquid in the subfreezing air above you and freeze into pellets only as they fall farther. Stay out of the icing conditions and reassess the whole route.",
    find: "PL ice pellets,sleet,FZRA freezing rain,freezing drizzle,virga,hail",
    source: "AWH 14, 20, 22",
  },
  "cloud": {
    question: "The cloud base stays at 1,800 ft above the airport. How could the report change from no ceiling to a ceiling at 1,800 ft?",
    why: "At four eighths the layer is scattered. Increase coverage to five eighths and the same layer becomes broken, setting the ceiling if no lower ceiling exists. Cloud clearance still matters either way.",
    change: "The next report replaces the cloud group with VV003. Can you count on being in the clear 300 feet above the station?",
    answer: "No. It means the observer or sensor can see 300 feet upward into a sky obscuration. The report gives an indefinite ceiling. It leaves the top unknown.",
    find: "sky cover,oktas,vertical visibility,VV003,indefinite ceiling,SCT BKN,cloud coverage",
    source: "AWH 24 · AIM 7-1",
  },
  "cloud/2": {
    initial: {mode:"tcu"},
    question: "The airport ceiling hasn’t changed. What might you see in the clouds along your route that would make you turn back?",
    why: "A growing tower can signal strong lift and turbulence. A low layer sliding over a pass can hide terrain. Both can happen beyond the airport sensor’s view. Compare what you see with current reports and trends.",
    change: "A smooth, lens-shaped cloud over a ridge appears motionless. Is the air still?",
    answer: "A smooth lens can stay in one place while air moves rapidly through a standing wave. Expect the possibility of turbulence and strong sink. Check ridge winds and pilot reports and leave room to turn away.",
    find: "cloud families,cloud types,lenticularis,mountain wave cloud,cumulus,TCU,castellanus,fractus,stratus,cirrus",
    source: "AWH 16, Appendix A · PHAK 12",
  },
  "cloud/3": {
    question: "A layer at 2,000 ft changes from scattered to broken below a 6,000 ft overcast. How far did the reported ceiling move?",
    why: "It dropped 4,000 ft. The bases stayed put. The lower layer now meets the coverage requirement, so the upper overcast no longer sets the ceiling.",
    change: "A field at 1,200 ft MSL reports SCT020 OVC060. Does its 7,200 ft MSL ceiling leave the whole space below clear?",
    answer: "No. Scattered clouds remain around 3,200 ft MSL at the field. Look along the route and allow the required separation from every cloud.",
    find: "ceiling AGL MSL,sky cover summation,scattered broken,overcast,field elevation",
    source: "AWH 24 · 14 CFR 91.155",
  },
  "stab": {
    question: "Imagine lifting a small pocket of air, called a parcel, and letting go. Will it sink back or keep rising? Compare its temperature with the air beside it.",
    why: "At the same height, compare each parcel’s temperature with the surrounding air. Condensation releases heat. A saturated parcel may remain warm enough to rise where an unsaturated parcel would cool faster than the environment and sink back.",
    change: "A saturated parcel and its surroundings start at 20 °C. For every 1,000 ft of rise the parcel cools 1.5 °C while the air around it warms 1 °C. Will the parcel tend to keep rising on its own after 3,000 ft?",
    answer: "No. It cools 4.5 °C to 15.5 °C. The air around it warms 3 °C to 23 °C. The parcel is 7.5 °C colder and tends to sink. That inversion resists mixing and can trap smoke.",
    find: "environmental lapse rate,dry adiabatic lapse rate,saturated parcel,conditional instability,inversion,latent heat,unstable air",
    source: "AWH 12, 13 · PHAK 12",
  },
  "moist": {
    question: "Picture clouds forming above two airports, one in a valley and one on a plateau. How could both pilots report the same cloud height above the runway but different altitudes above sea level?",
    why: "With the same gap between air temperature and dew point, the estimate gives the same height above ground level (AGL). Add the elevation of each airport to get altitude above mean sea level (MSL). At a field 1,300 ft above sea level, a base 2,500 ft above the runway is at 3,800 ft MSL.",
    change: "A station at 2,000 ft MSL reports 22/17. The spread suggests cumulus about 2,000 ft AGL. A layer is already moving in lower than that. Which height do you use to plan?",
    answer: "Use the observed layers and forecast along your route. The estimate of 4,000 ft MSL assumes air rising from that field. A layer arriving from elsewhere may have formed in completely different air.",
    find: "cloud base estimate,dewpoint spread,temperature dew point spread,cumulus base,humidity,400 ft per degree Celsius,4.4 Fahrenheit,AGL to MSL",
    source: "PHAK 12 · AWH 6, 12, 24",
  },
  "local": {
    initial: {place:"valley",time:"night"},
    question: "Why could the valley floor be foggy at dawn while the slopes above it are clear?",
    why: "After sunset, denser air can drain off the cooled slopes. It pools near the valley floor. If the air cools enough for water vapor to condense into tiny droplets, fog can cover the runway first. A report from a higher airport could miss it.",
    change: "After sunrise a strong wind develops from the west across the ridge. Is the eastern slope a good place to count on upslope lift?",
    answer: "No. The east side is now downwind. Strong flow over the ridge can produce sink and rotors there even in sunshine. Review winds and pilot reports and keep room to turn away.",
    find: "mountain breeze,valley breeze,downslope wind,upslope wind,diurnal,katabatic drainage,lee side,ridge crossing,terrain winds",
    source: "AWH 10, 16, 18 · AIM 7-6-7",
  },
  "press": {
    question: "At 15Z, switch between the general and aviation charts. Both show 110 at the upper right of the station circle. What does it tell you on each chart?",
    why: "Check the chart key before you use a number. On this general chart, 110 means a sea-level pressure of 1,011.0 millibars. On the aviation chart, 110 means a ceiling of 11,000 ft above the ground. Look below the circle for visibility.",
    change: "At 15Z the station reports 1,011.0 mb, a ceiling of 11,000 ft AGL and 10 SM visibility. At 18Z the general plot reads 086 at upper right. The WPC aviation plot shows 18 at upper right and 3 below the circle. What changed?",
    answer: "Sea-level pressure fell to 1,008.6 mb. The ceiling fell from 11,000 to 1,800 ft AGL and visibility dropped from 10 to 3 SM. Check current reports, trends, terrain and an escape route before proceeding.",
    find: "station model,station plot,decode surface analysis,WPC,ceiling symbol,sky cover,pressure code,SLP,pressure tendency",
    source: "AWH 25",
  },
  "circ": {
    question: "The windsock shows what the air is doing near the ground. Why might a forecast for a few thousand feet overhead show wind from a different direction?",
    why: "Compare Surface and Aloft. Friction near the ground slows the wind and weakens the sideways deflection due to Earth’s rotation. The pressure gradient still pushes the air across the isobars toward lower pressure. Higher up, wind tends to follow them more closely.",
    change: "In this Northern Hemisphere example, which side of a high would you check first for a tailwind flying east above the friction layer?",
    answer: "The north side. Trace the clockwise flow there. It’s moving east. Try Fly east, then reverse the flight. Use actual winds aloft and check for hazards before selecting a route.",
    find: "three cell circulation,wind around high and low,Coriolis effect,friction layer,winds aloft,wind direction,tailwinds around a high",
    source: "PHAK 12 · AWH 9, 10",
  },
  "circ/2": {
    question: "A mountain airport has a lower station pressure than a nearby coastal airport. Is the mountain airport inside a weather low?",
    why: "Pressure falls with elevation. A mountain station has less air above it even in the same weather system. Compare pressures adjusted to sea level, then look at the pattern around the airports.",
    change: "Choose Isobars. Pressure changes by 4 mb over 40 NM in the west and by 4 mb over 160 NM in the east. Where would you look for stronger winds first?",
    answer: "Check the west side. The gradient is four times as steep there. Use observed winds and forecasts because terrain and friction also matter.",
    find: "station pressure,sea level pressure,altimeter setting,pressure gradient,isobar spacing,reduced pressure,barometer,mean sea level,MSLP",
    source: "PHAK 12 · AWH 8, 10",
  },
  "press/2": {
    question: "Why does a shaft pointing east on a station plot mean a westbound airplane could get a tailwind?",
    why: "The shaft points into the wind. Air comes from the east, moves toward the west and can help a westbound flight. Check the wind at the altitude you’ll fly.",
    change: "A station’s wind shaft points east with one pennant, a full barb and a half barb. What wind component would you have heading due east in that air?",
    answer: "About 65 kt of headwind. Add 50, 10 and 5 kt. Reversing your course changes how that wind affects the flight.",
    find: "wind barb,wind staff,station model,wind direction,pressure tendency,isobars,read flags",
    source: "AWH 25 · PHAK 12",
  },
};
