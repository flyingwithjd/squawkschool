// GL7 lesson text
export default {
  sections: [
    { id: "ice", label: "Icing · AWH 20", title: "Structural icing and the freezing level",
      body: `<p>Structural ice forms when <strong>supercooled water</strong>, liquid below 0 °C, strikes the airframe and freezes. It takes both visible moisture and freezing temperatures. The weight matters far less than the disturbed airflow: a coating as rough as coarse sandpaper can cut lift by 30 percent and add 40 percent drag. The wing then stalls at a higher speed. <span class="src">AWH 20.2, 20.3.10</span></p>
<h3>Where icing happens</h3>
<p>Start with the [[freezing level]], the lowest altitude where the air reaches 0 °C. Almost all icing occurs between 0 and −20 °C. For a rough estimate use 2 °C per 1,000 ft: 8 °C at a 1,000 ft field puts freezing near 5,000 ft MSL. Real lapse rates vary, so use the forecast from the icing G-AIRMET or the GFA icing layer. <span class="src">AWH 5.8, 20.3.4, 27.12</span></p>
<ul><li><strong>Layer clouds</strong> usually hold icing in a band 3,000 to 4,000 ft thick that can stretch for a long way.</li>
<li><strong>Towering clouds</strong> hold heavier icing through a greater depth.</li>
<li><strong>Fronts</strong> account for most icing reports. Rain falling from warm air into freezing air below becomes freezing rain, made of [[supercooled large drops]].</li>
<li><strong>Mountains</strong> make icing worse above crests and on the windward side, where terrain may block a descent. <span class="src">AWH 20.3.5–20.3.8</span></li></ul>
<p>[[Clear ice]] tends to form above −10 °C, [[rime ice]] below −15 °C and [[mixed ice]] in between. An inversion can create several freezing levels, so warmer air may lie above you. <span class="src">AWH 20.3.4 · AIM 7-1-19</span></p>
<h3>Recognizing it</h3>
<p>Thin surfaces collect ice most efficiently, including small protrusions, the outer wing and the tail, which you can’t see. Watch the leading edges and windshield. Lost airspeed or climb, a vibrating antenna or odd handling are also signs. <span class="src">AC 91-74B</span></p>
<h3>Escaping ice in a 172S</h3>
<p>Flight into [[known icing]] is prohibited in the 172S. If you meet ice anyway:</p>
<ol><li>Turn pitot heat on.</li>
<li>Turn back or change altitude to get out of the icing air.</li>
<li>Pull cabin heat full out and open the defroster.</li>
<li>Watch for an unexplained RPM loss from an iced intake, and adjust throttle and mixture.</li>
<li>Land at the nearest airport, or off airport if ice builds extremely fast.</li>
<li>If ice blocks the windshield, open the left window and scrape some off if practical. Use a forward slip on approach if you need it to see.</li>
<li>Leave the flaps up, approach at 65 to 75 KIAS and land in a level attitude. <span class="src">C172S POH 2, 3</span></li></ol>
<p><strong>Call for help.</strong> Start your exit first, then tell ATC right away. The FAA advises pilots of airplanes not approved for icing to declare an emergency. Give your aircraft type and what you’re doing. <span class="src">AC 91-74B · AIM 7-1-19</span></p>
<p>With a quarter inch or more on the leading edges, expect to need much more power, a much higher stall speed and a longer roll. Avoid a go-around if you can, because climb performance is severely reduced. Extending flaps with ice on the tail can cost you elevator control. <span class="src">C172S POH 3</span></p>
<p><strong>The usual mistake</strong> is pressing on and hoping the ice stops. Icing is cumulative, so act at the first sign. A second mistake is assuming down is always warmer. In freezing rain the cold air is below, which is why you learn the temperature profile before takeoff. <span class="src">AWH 20 · AIM 7-1-19</span></p>`,
      viz: [{"type":"skill","opts":{"id":"icing-profile"}}, {type: "ice-shapes"}],
      kdr: {"k":"Structural icing needs visible moisture and freezing air, mostly between 0 and −20 °C.","d":"Recite the first three steps for inadvertent icing in a 172S.","r":"In freezing rain, warmer air may be above you.","codes":["PA.I.C.K3i","PA.I.C.R1"]} },



    { id: "press", label: "Pressure and wind · PHAK 12", title: "Station plots and pressure systems",
      body: `<p>A <strong>station plot</strong> packs one station’s weather around a small circle. The shading inside the circle shows sky cover.</p>
<p><strong>Start at the station circle.</strong> The shaft points toward the direction the air comes <em>from</em>, measured from true north on a surface analysis. At this station the wind is from 330° true, so the balloon moves toward 150°, to the southeast. A pennant counts 50 kt, a full barb 10 kt and a half barb 5 kt. Two circles with no shaft show calm. <span class="src">PHAK 12 · AWH 25</span></p>`,
      viz: [{type:"station"}, {type:"experiment",opts:{id:"barb"}}],
      body2: `<h3>Weather around highs and lows</h3>
<p><strong>Apply the circulation pattern.</strong> The [[Coriolis force]] turns moving air to the right in the Northern Hemisphere. It is strongest at the poles and for faster air, and zero at the equator. Use the <a href="/lesson/gl7/circ">clockwise flow around a high</a> to find a tailwind: westbound, look south of a high or north of a low. <span class="src">PHAK 12 · AWH 10</span></p>
<p>Air sinking under a high compresses and warms. That dries the air relative to saturation, so tall clouds have a harder time growing. A stable layer can still trap haze or smoke. Air rising near a low can cool enough to form clouds and rain. <span class="src">AWH 12</span></p>
<p>Low pressure and heat also raise <a href="/lesson/wx4/da">density altitude</a> and lengthen the takeoff.</p>
<h3>Which chart are you reading?</h3>
<p>On a general surface analysis, the upper right of a land station plot shows sea-level pressure. Restore a leading 9 or 10 and put the decimal before the last digit. Choose the value that fits the surrounding pressures. Near 1,010 mb, <strong>110</strong> means 1,011.0 mb. Near 997 mb, 972 means 997.2 mb.</p>
<p><strong>Pressure tendency</strong> describes change over time at one station. On the general plot, −24 and a downward slant mean a steady fall of 2.4 mb in three hours, a sign that a low may be approaching. <span class="src">PHAK 12 · AWH 25</span></p>
<p>The Weather Prediction Center (WPC) aviation surface analysis uses the same spot for something else. There <strong>110</strong> at upper right is a ceiling of 11,000 ft AGL, and visibility in statute miles goes below the circle. Read the legend to know which plot you have. <span class="src">AWH 25</span></p>`,
      kdr: { k: "A station’s wind shaft points toward the source of the wind. A balloon drifts the other way.", d: "At 18Z the wind shaft points toward 330° true with two full barbs and one half barb. Which way and how fast would a balloon drift?", r: "The upper right of a plot shows sea-level pressure on the general chart and ceiling on the aviation chart.", codes: ["PA.I.C.K3b"] } },
    { id: "stab", label: "Lapse rates and stability · PHAK 12", title: "Atmospheric stability and lapse rates",
      body: `<p><strong>Lift a pocket of air</strong>, called a parcel. In this model it and its surroundings start at 20 °C. Over a 3,000 ft rise, the surrounding air cools 2 °C per 1,000 ft to 14 °C. An unsaturated parcel cooling 3 °C per 1,000 ft reaches 11 °C. A warmer parcel is less dense and tends to keep rising. A cooler parcel tends to sink back. That resistance to vertical motion is [[atmospheric stability]]. <span class="src">AWH 13</span></p>`,
      viz: { type: "parcel" },
      body2: `<h3>Why the lines separate</h3>
<p>The solid blue line shows the surrounding air. The <a href="/lesson/gl3/atmo">standard atmosphere</a> cools about 2 °C per 1,000 ft, from 15 °C at sea level to about 7 °C at 4,000 ft. The actual [[lapse rate]] on a given day can be quite different.</p>
<p>The dashed gold line follows the lifted air. Lower pressure lets it expand. This [[adiabatic cooling]] is about 3 °C per 1,000 ft while the parcel is unsaturated. Descending air compresses and warms by [[adiabatic heating]].</p>
<p><strong>Change only the moisture.</strong> When the parcel is saturated, [[condensation]] releases latent heat, the energy water absorbed when it evaporated. It cools more slowly as it rises. For a saturated parcel starting at 20 °C, assume 1.5 °C of cooling per 1,000 ft. After a 3,000 ft rise the parcel is at 15.5 °C, warmer than the surrounding 14 °C air. The actual rate varies. If the saturated parcel rises on its own after release while the unsaturated one sinks back, the layer is <strong>conditionally unstable</strong>. <span class="src">AWH 12, 13</span></p>
<h3>Recognizing stable and unstable air</h3>
<table><tr><th></th><th>Stable air</th><th>Unstable air</th></tr>
<tr><td>Clouds</td><td>Flat layers (stratus), fog</td><td>Puffy, growing upward (cumulus)</td></tr>
<tr><td>Precipitation</td><td>Steady rain or drizzle</td><td>Showers</td></tr>
<tr><td>Ride</td><td>Smooth</td><td>Bumpy</td></tr>
<tr><td>Surface visibility</td><td>Often poor</td><td>Good outside showers</td></tr></table>
<p>Heating from below makes air unstable. Cooling from below makes it stable. If temperature increases with height, you have an [[inversion]], a very stable layer that traps haze, smoke and fog near the ground. <span class="src">PHAK 12 · AWH 11, 13</span></p>`,
      kdr: { k: "A lifted parcel tends to keep rising if it’s warmer than the surrounding air at the same height.", d: "Set the surrounding air to cool 2 °C per 1,000 ft. Switch between Unsaturated and Saturated. Which parcel stays warmer than the air around it?", r: "Smooth air can come with poor visibility. An inversion can trap smoke near the runway.", codes: ["PA.I.C.K3a", "PA.I.C.K3c"] } },
    { id: "moist", label: "Dew point and cloud base · PHAK 12", title: "Dew point and cloud base",
      body: `<p>The air temperature is 72 °F and the [[dew point]] is 61 °F. The 11 °F difference is called the spread. A pocket of warm air rising from the surface is a thermal.</p>
<p><strong>Track the gap.</strong> Every 1,000 ft the air rises, it cools about 5.4 °F until it reaches saturation. Its dew point falls about 1 °F. The two lines close by 4.4 °F per 1,000 ft. Divide 11 by 4.4 and you get 2.5 thousand feet. Where the lines meet, a cumulus [[cloud base]] could form about <strong>2,500 ft above the ground</strong>. <span class="src">PHAK 12</span></p>`,
      viz: { type: "cloudbase", opts: {t:72, d:61} },
      body2: `<h3>Use a weather report</h3>
<p>In a METAR, <strong>24/16</strong> means an air temperature of 24 °C and a dew point of 16 °C. In the rising air they fall about 3 °C and 0.5 °C per 1,000 ft, so the gap closes by about 2.5 °C. That’s roughly 400 ft per degree. Multiply the 8 °C spread by 400 for <strong>3,200 ft AGL</strong>. At a 1,300 ft field that’s about 4,500 ft MSL. <span class="src">AWH 12, 24</span></p>
<p><strong>Where the estimate stops.</strong> This assumes air rising from the surface. A layer drifting in from the coast can have a different base. Use reports to find the actual layers, coverage and ceiling.</p>
<h3>Humidity and phase changes</h3>
<p>Humidity can rise without added water. [[Relative humidity]] compares the actual water vapor pressure with saturation vapor pressure at the current temperature. Cooling lowers that saturation value. Cool the air to its dew point at constant pressure and it reaches 100% relative humidity. Watch a shrinking spread near sunset for possible fog.</p>
<p>Moisture can also reach the air by [[evaporation]] from a wet ramp, or rain evaporating below a cloud. Snow shrinking directly into vapor is [[sublimation]]. Vapor turning directly to ice on a cold wing is [[deposition]]. Each change exchanges latent heat: evaporation and sublimation absorb it from the air, and condensation and deposition release it. <span class="src">PHAK 12 · AWH 6</span></p>`,
      kdr: { k: "For surface-based cumulus, estimate 400 ft above the field per degree Celsius between temperature and dew point.", d: "Leave both temperatures alone and raise the field 1,000 ft. What changes about the estimated cloud base above the runway? What about above sea level?", r: "A layer drifting in can sit well below your estimate. Check the reported cloud layers for the actual ceiling.", codes: ["PA.I.C.K3d"] } },
    { id: "fog", label: "Fog and frost · PHAK 12", title: "Fog and frost",
      body: `<p><strong>How did the air reach saturation?</strong> If you know what cooled the air or added the moisture, you can make a better guess about whether the fog will persist.</p>
<ul><li><strong>Radiation fog.</strong> The ground loses heat to a clear night sky. The air next to it cools to its dew point. Watch low ground in light winds. Sunlight and a stronger wind help clear it. A layer under 20 ft thick is ground fog.</li>
<li><strong>Advection fog.</strong> Wind brings moist air over a colder surface. Winds up to 15 kt let it form and deepen. Stronger wind usually lifts it into low stratus. A steady supply of moist air can keep coastal fog in place for days.</li>
<li><strong>Upslope fog.</strong> Wind pushes moist, stable air uphill. As pressure drops, the air expands and cools. A pass can disappear first.</li>
<li><strong>Steam fog.</strong> Water evaporates from a warm lake into much colder air and condenses into wisps. Watch for turbulence and icing.</li>
<li><strong>Frontal fog.</strong> Precipitation evaporating into cool air below a front can bring that air to saturation. <span class="src">PHAK 12 · AWH 18</span></li></ul>
<h3>Fog below freezing</h3>
<p>In <strong>ice fog</strong>, tiny ice crystals hang in extremely cold air. In <strong>freezing fog</strong> (<code>FZFG</code>), supercooled liquid droplets can freeze on contact with the airplane. <span class="src">AWH 18, 24</span></p>`,
      viz: [{ type: "fogtypes" }, { type: "fog-sight" }],
      body2: `<p><strong>The strip looks clear from overhead.</strong> You can pick out the numbers through a thin layer of fog.</p>
<p>Compare looking straight down through 80 ft of fog with looking toward the runway just 3° below the horizon. Light from the runway travels through more fog to reach your eye. Droplets scatter the light and wash out the markings. Trust the surface report over the view from above, and divert early. <span class="src">AWH 18 · AWH Fig 24-3</span></p>
<h3>Frost</h3>
<p>On a clear night the wing can cool below the reported air temperature, and water vapor deposits directly as [[frost]]. Even a thin rough coating disrupts airflow, reduces lift and increases drag, so <a href="/lesson/gl2/icing">remove all of it</a> before flight. <span class="src">PHAK 12</span></p>`,
      kdr: { k: "Fog can form when cooling or added moisture brings air near the ground to saturation.", d: "Look straight down through the fog, then look along a 3° approach. Why might the runway markings disappear on final?", r: "Even in above-freezing air, a wing can get cold enough for frost. Check the whole surface.", codes: ["PA.I.C.K3j", "PA.I.C.K3k"] } },
    { id: "cloud", label: "Clouds and ceilings · PHAK 12", title: "Cloud cover, cloud types and ceilings",
      body: `<p><strong>How much sky is covered?</strong> Observers describe [[cloud cover]] in eighths, or oktas. The three digits after the code give the base in hundreds of feet above the station, so <code>SCT018</code> is scattered at 1,800 ft.</p>
<ul><li><code>FEW</code> covers a trace through 2/8 of the sky.</li><li><code>SCT</code> means scattered, 3/8 or 4/8.</li><li><code>BKN</code> means broken, 5/8 through 7/8.</li><li><code>OVC</code> means overcast, 8/8.</li></ul>
<p>The first broken or overcast layer sets the <strong>[[ceiling]]</strong>. If fog hides the sky, reported [[vertical visibility]] gives an indefinite ceiling. <code>VV003</code> means 300 ft upward into the obscuration. Its top is unknown. <span class="src">AWH 24</span></p>`,
      viz: [{ type: "worked", opts: { example: "gl7/cloud" } }, {type:"cloud-field"}, { type: "experiment", opts: { id: "cover" } }],
      body2: `<h3>Read a layered sky</h3>
<p>To put a ceiling on your altimeter, add field elevation. At a station 1,200 ft above sea level, <code>SCT020 OVC060</code> gives a ceiling 6,000 ft above the station, or 7,200 ft MSL. Keep the required clearance from the scattered clouds below it too.</p>
<p>Coverage at each reported height includes the sky hidden by clouds beneath it. Read from the lowest layer upward. A report stops at the first overcast layer, so it can leave weather above that layer hidden. <span class="src">AWH 24</span></p>
<h3>What does the shape suggest?</h3>
<ul><li><strong>Low layers</strong>, up to about 6,500 ft AGL. Stratus can cover a pass while the airport below stays clear. Ragged pieces called <em>fractus</em> can hide terrain under a higher deck. Stratocumulus has a lumpy or rolled texture. Nimbostratus often brings widespread steady precipitation.</li>
<li><strong>Towers.</strong> Cumulus shows rising air. Rapid growth into towering cumulus ([[TCU]]) warns of strong updrafts. A cumulonimbus (<strong>CB</strong>) can hide in layers of cloud and produce a thunderstorm.</li>
<li><strong>Middle levels</strong>, about 6,500 to 20,000 ft AGL. Altostratus spreads like a sheet. Altocumulus appears in patches or rolls. Small turrets called <em>castellanus</em> hint at instability aloft. Smooth lenses called <em>lenticularis</em> can mark mountain waves. Cold clouds here can contain supercooled water.</li>
<li><strong>High levels</strong>, above 20,000 ft AGL. Look for wispy cirrus, a thin veil of cirrostratus or tiny ripples of cirrocumulus. High clouds often contain ice crystals. <span class="src">PHAK 12 · AWH 12, 16, App A</span></li></ul>`,
      kdr: { k: "The lowest broken or overcast layer sets the ceiling. When the sky is completely obscured, use reported vertical visibility.", d: "Under a 6,000 ft overcast, clouds at 2,000 ft grow from four eighths of the sky to five. What happens to the ceiling?", r: "Scattered clouds below a high ceiling can hide a pass. Allow the required clearance from those clouds too.", codes: ["PA.I.C.K3f", "PA.I.C.K3d"] } },
    { id: "front", label: "Fronts · PHAK 12", title: "Fronts and the weather at your airport",
      body: `<p><strong>Which air mass is taking over?</strong> The transition between air masses is a [[front]]. At a cold front the colder air advances. At a warm front warmer air replaces cooler air. In both cases, follow the <strong>warmer air</strong> to see what’s rising.</p>
<ul><li><strong>Cold front.</strong> Dense air wedges underneath. A [[fast-moving cold front]] can lift moist, unstable air rapidly enough to build a narrow band of showers or thunderstorms. A squall line can form well ahead. Stay clear of the whole line. Watch successive reports as the front passes. Temperature and dew point often drop, winds shift and falling pressure turns to a rise. Gusts can persist even after the sky clears. <span class="src">AWH 11 · PHAK 12</span></li>
<li><strong>Warm front.</strong> Warm air rises more gradually over retreating cold air. Far ahead of the surface boundary, high wisps of cirrus can give way to a veil of cirrostratus, then lower altostratus and nimbostratus. Watch for falling ceilings, steady rain, fog and storms hidden in the layers. <span class="src">AWH 11</span></li></ul>
<p>A marked wind shift together with a temperature change is a sign that a front has passed. If the wind swings from straight down the runway to across it, work out the new <a href="/lesson/wx1/comp">crosswind component</a>, including gusts, before landing.</p>`,
      body2: `<p><strong>Follow the line.</strong> A surface chart shows where the boundary meets the ground at the chart’s valid time. The slope extends into the air. Cloud or rain can arrive before the line reaches you.</p>
<ul><li>Blue triangles point where a <strong>cold front</strong> is moving. Red semicircles face the advance of a <strong>warm front</strong>.</li>
<li>Red semicircles and blue triangles on <strong>opposite sides</strong> mark a <strong>[[stationary front]]</strong>. Neither air mass gains much ground. Clouds and rain can linger for days even with wind along the boundary.</li>
<li>Purple triangles and semicircles on the <strong>same side</strong> mark an <strong>[[occluded front]]</strong>. A cold front has caught up with a warm front and lifted the warm air off the surface. Layers and embedded storms can occur on either side. <span class="src">PHAK 12 · AWH 11, 25</span></li></ul>
<p>In the cold front example, the field goes from 23 °C at <strong>15Z</strong> (1500 UTC) to 14 °C at 18Z. <strong>30016G26KT</strong> means wind from 300° true at 16 kt gusting to 26 kt.</p>
<p>In the warm front example the front stays west of the field from 15Z to 18Z. Even so, the ceiling falls from 2,500 to 600 ft above the field and visibility drops from 6 to 2 SM.</p>
<p>A wind shift also changes your drift correction. Update the altimeter setting en route, because flying toward lower pressure on the old setting puts you lower than indicated. <span class="src">PHAK 8, 12</span></p>`,
      viz: [{ type: "front" }, { type: "front-chart" }],
      kdr: { k: "Ahead of a warm front, rising air can lower ceilings long before the surface boundary reaches the airport.", d: "The warm front stays west of the field. The overcast drops from OVC025 to OVC006. Each number gives hundreds of feet above the airport. How far did the ceiling fall?", r: "Even after the rain stops, a wind shift and gusts can leave you with too much crosswind.", codes: ["PA.I.C.K3e"] } },
    { id: "ts", label: "Thunderstorms · PHAK 12", title: "Thunderstorms",
      body: `<p><strong>Watch the air inside one cell.</strong> A thunderstorm needs moisture, unstable air and lift. Lift starts the air rising, and instability keeps it going. In the <strong>cumulus stage</strong> an updraft builds a towering cloud. One cell typically lives about 30 minutes.</p>
<p>Falling precipitation drags air down, and evaporation cools it further. The <strong>mature stage</strong> begins when precipitation reaches the surface. Updrafts and downdrafts exist side by side, making it the most violent stage. In the <strong>dissipating stage</strong> downdrafts take over and cut off the supply of warm, moist air. Even then a cell can send a [[gust front]] across the airport. That leading edge of outflow can shift the runway wind suddenly, before a drop of rain falls. <span class="src">PHAK 12 · AWH 22</span></p>
<p><strong>Leave room on the map.</strong> Stay at least <strong>20 NM</strong> from each thunderstorm, and farther from one that is growing or moving toward you. Hail, lightning, turbulence and outflow reach beyond the rain. <span class="src">AC 91-92 p. 15 · AIM 7-1-27</span></p>
<ul><li>Don’t take off or land in the face of an approaching thunderstorm.</li>
<li>Don’t fly under a storm or its anvil, even if you can see through.</li>
<li>Go around the whole area if storms cover 6/10 of it. Detour well clear of a [[squall line]] or wait. <span class="src">AIM 7-1-27</span></li></ul>
<details class="worked"><summary>What can the rain hide?</summary><p>Inside a rain shaft, heavy rain and hail can disrupt an engine. A storm embedded in other clouds can be invisible. Even a tornado, a rotating column of air reaching the ground, may show only part of a funnel. Keep your distance even if you can see daylight beyond the rain. <span class="src">AWH 22</span></p></details>`,
      viz: { type: "tslife" },
      body2: `<p><strong>Can you get wing ice without a storm?</strong> Yes. Any cloud or precipitation with liquid drops below freezing can coat a wing with [[rime ice]], [[clear ice]] or [[mixed ice]]. The <a href="/lesson/gl7/ice">icing lesson</a> covers where it forms and how to escape it. <span class="src">AWH 20</span></p>`,
      kdr: { k: "A thunderstorm’s downdraft spreads out at the surface. Its gust front can reach the runway before the rain.", d: "Sketch a detour at least 20 NM from each thunderstorm. Where would you leave extra room for growth and movement?", r: "A gust front or hail can reach you well outside the visible rain.", codes: ["PA.I.C.K3h", "PA.I.C.K3i", "PA.I.C.R1c"] } },
    { id: "scn", label: "Flight decisions", title: "Weather decisions",
      body: `<p>Start with a flight window, then use the new wind and cloud clues to decide whether you’d still go.</p>`,
      viz: { type: "scenario", opts: { set: "gl7" } },
      kdr: { k: "A stationary, lens-shaped cloud can mark a mountain wave. Strong winds can flow right through it.", d: "Sketch the ridge and wind. Mark the lee side and a way back toward open terrain.", r: "A short local flight can put your return right at frontal passage. Check the gusts expected at landing time.", codes: ["PA.I.C.R1", "PA.I.D.R3"] } },
  ],
};

export const reasoning = {
  "ice": {
  "question": "It’s 8 °C at sea level and the air cools 2 °C per 1,000 ft. Clouds run from 4,000 to 9,000 ft. Where in that cloud would you expect ice?",
  "why": "Throughout the cloud. The freezing level is right at the 4,000 ft base, so the whole layer holds supercooled water. At 6,000 ft it’s −4 °C, which favors clear ice.",
  "change": "An inversion puts −6 °C air near the ground under +4 °C air at 3,000 ft, and rain is falling. What happens if you descend to escape ice at 1,000 ft?",
  "answer": "You stay in freezing rain all the way down. The above-freezing air is above you. Turning back toward where you came from is often the better exit.",
  "find": "structural icing, airframe icing, freezing level, inadvertent icing encounter, icing escape, supercooled water, flaps up with ice",
  "source": "AWH 20 · C172S POH 3"
},
  "ice/2": {
    initial: {mode:"clear"}, lessonStart: true,
    question: "Why can a glossy film of ice on the wing be as urgent as a rough white ridge of ice?",
    why: "Clear ice spreads back over the wing and changes its shape. Water that stays liquid after impact flows aft before freezing, and the glossy coating is hard to see.",
    change: "Freezing drizzle falls below the cloud base along your route. What does that mean for a flight beneath the cloud?",
    answer: "The supercooled drops will freeze on the airplane there too. Avoid that route. If ice starts to form in a 172S, turn on pitot heat and turn back or change altitude.",
    find: "clear ice vs rime ice, glaze ice, mixed icing, wing contamination",
    source: "AWH 20 · 172S POH 2, 3",
  },



  "ts": {
    initial: {mode:"di"},
    question: "Why might the windsock swing around while a thunderstorm is still miles from the runway?",
    why: "The storm’s outflow got there first. Rain drags and cools the air in the downdraft, which spreads out when it hits the ground. Its leading edge, the gust front, can reach the runway well ahead of the rain.",
    change: "You can see the field through a bright gap under the anvil. What could still cross your route?",
    answer: "Hail and severe turbulence. Stay at least 20 NM away, and wait or reroute if you can’t.",
    find: "cumulus mature dissipating stages, gust front, anvil, storm avoidance distance, thunderstorm outflow, funnel cloud, thunderstorm avoidance distance, storm separation",
    source: "AWH 22 · AIM 7-1-27 · AC 91-92 §8.2",
  },
  "llws": {
    question: "Descending eastbound, your headwind drops suddenly from 40 kt to 6 kt. Why does airspeed fall before the airplane slows over the ground?",
    why: "Inertia holds the groundspeed nearly steady at first. Losing headwind immediately cuts the airflow over the wing, so airspeed and lift drop.",
    change: "On climbout the wind changes from a 6 kt headwind to a 35 kt tailwind. Why compare 41 kt instead of 29?",
    answer: "The along-track wind reverses direction. Losing 6 kt of opposing wind and gaining 35 kt from behind makes a 41 kt swing. The airspeed response depends on how fast you cross that change.",
    find: "headwind loss, tailwind gain, wind shear layer, TAF WS group, gust front, microburst, wind shear at night, go around for wind shear",
    source: "AIM 7-1-24 · AWH 19, 22, 27",
  },
  "mass": {
    question: "Cold, dry air leaves a clear shoreline and crosses much warmer water. Why look for snow on the far shore?",
    why: "The lake adds heat and moisture from below. That makes the air unstable, and rising currents form narrow bands of cloud and snow. A small wind change can shift a band to another airport.",
    change: "Warm, humid air crosses colder water instead. What weather would you expect?",
    answer: "Low stratus or fog. Cooling from below makes the air stable and stops the mixing, so moisture stays near the surface as it reaches its dew point.",
    find: "lake effect snow,air mass modification,source regions,continental polar cP,maritime tropical mT,arctic",
    source: "AWH 11",
  },
  "front": {
    question: "As this cold front advances, which air gets lifted, and why?",
    why: "The warm air. Denser cold air wedges underneath and forces it up abruptly. At a warm front the warm air also rises, climbing a gentler slope far ahead of the boundary.",
    change: "The rain eases and the air turns cooler. What else decides whether it’s a good time to depart?",
    answer: "The new wind. A shift and gusts can leave a stronger crosswind, and storms or outflow may linger nearby.",
    find: "warm front rising air,cold front slope,frontal passage,pressure trend,wind shift",
    source: "AWH 11 · PHAK 12",
  },
  "front/2": {
    initial: {boundary:"warm"}, lessonStart: true,
    question: "At 15Z your field is east of a warm front. Why can the ceiling drop before the surface front arrives?",
    why: "Warm air rises over the colder air well ahead of the line. Here the ceiling falls from 2,500 ft at 15Z to 600 ft at 18Z while the front stays west of the field.",
    change: "Now the analysis shows alternating triangles and semicircles. How do you tell which front it is?",
    answer: "Look at the sides. Alternating blue and red on opposite sides mean a stationary front. Purple shapes on the same side mark an occlusion.",
    find: "stationary front,occluded front,map symbols,surface analysis,front moving through airport",
    source: "AWH 11, 25",
  },
  "fog": {
    initial: {mode:"rad"},
    question: "After a clear, calm night, fog covers the fields at dawn. What cooled the air to its dew point?",
    why: "The ground did. It radiated heat to the clear sky overnight and chilled the air touching it. This is radiation fog, and it collects first in low spots.",
    change: "By afternoon an onshore breeze is still pushing fog across a coastal airport. Why hasn’t the sun cleared it?",
    answer: "This is advection fog. The wind keeps carrying moist air over a colder surface, where it cools to saturation even in daylight.",
    find: "radiation fog,advection fog,upslope fog,sea smoke,frontal fog,freezing fog",
    source: "AWH 18",
  },
  "fog/2": {
    question: "Why could the runway numbers disappear on final after you saw them clearly from overhead?",
    why: "The shallow view passes through more of the fog. More light gets scattered on the way to your eye, so markings blend into the pavement.",
    change: "It’s clear the next morning and the air is 2 °C. How could frost still be on an airplane that spent the night outside?",
    answer: "A wing facing a clear night sky radiates heat and can cool below freezing. Remove all frost before flight.",
    find: "slant visibility,shallow fog on final,frost at dawn,ground frost,wing contamination",
    source: "AWH 18, 24 · PHAK 12",
  },
  "precip": {
    question: "The station reports one mile of visibility while Runway 27 reports a runway visual range (RVR) of 2,400 ft. How can both be right?",
    why: "They measure different views. The station describes visibility around the airport, while RVR estimates the view along one runway. A patch of fog can affect one part of the airport more than another.",
    change: "You can see fields below, but rain has hidden the hills ahead. Which view counts as your flight visibility?",
    answer: "The forward horizontal view from your cockpit. The airport report and the view straight down don’t measure it. Turn away while you still have safe options.",
    find: "flight visibility,prevailing visibility,runway visual range,RVR,statute miles",
    source: "14 CFR 1.1 · AWH 24",
  },
  "precip/2": {
    question: "Snow melts into rain aloft, then falls through a thin layer of subfreezing air near the runway. What reaches the ground?",
    why: "Freezing rain. The drops stay liquid below freezing and freeze on contact with the ground or an airplane.",
    change: "Ice pellets are now bouncing on the ramp. What do they suggest about the air above you?",
    answer: "A warmer layer aloft melted the snow, and a deeper cold layer refroze it. Between the two, drops may still be supercooled liquid. Stay out of those icing conditions.",
    find: "PL ice pellets,sleet,FZRA freezing rain,freezing drizzle,virga,hail",
    source: "AWH 14, 20, 22",
  },
  "cloud": {
    question: "The cloud base stays at 1,800 ft above the airport. How could the report change from no ceiling to a ceiling at 1,800 ft?",
    why: "More of the sky filled in. At four eighths the layer is scattered. At five eighths it becomes broken and sets a ceiling, even though the base didn’t move.",
    change: "The next report replaces the cloud group with VV003. What does 300 ft tell you, and what does it leave out?",
    answer: "The observer or sensor can see 300 feet upward into a sky obscuration. That is an indefinite ceiling. The report leaves the top of the obscuration unknown.",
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
    change: "A field at 1,200 ft MSL reports SCT020 OVC060. What lies below its 7,200 ft MSL ceiling?",
    answer: "Scattered clouds around 3,200 ft MSL. They don’t set the ceiling, but you still keep the required separation from them.",
    find: "ceiling AGL MSL,sky cover summation,scattered broken,overcast,field elevation",
    source: "AWH 24 · 14 CFR 91.155",
  },
  "stab": {
    question: "You lift a pocket of unsaturated air 3,000 ft and let go. Will it sink back or keep rising?",
    why: "It sinks back. The unsaturated parcel cooled faster than the air around it, ending at 11 °C beside 14 °C air, so it is denser. A saturated parcel cools more slowly and can end up warmer and keep rising.",
    change: "A saturated parcel and its surroundings start at 20 °C. For every 1,000 ft of rise the parcel cools 1.5 °C while the air around it warms 1 °C. What does the parcel do when released after 3,000 ft?",
    answer: "It sinks back. It cools 4.5 °C to 15.5 °C while the air around it warms 3 °C to 23 °C, leaving it 7.5 °C colder. That inversion resists mixing and can trap smoke.",
    find: "environmental lapse rate,dry adiabatic lapse rate,saturated parcel,conditional instability,inversion,latent heat,unstable air",
    source: "AWH 12, 13 · PHAK 12",
  },
  "moist": {
    question: "The air is 72 °F with a dew point of 61 °F. If you raise the dew point toward 72 °F, will rising air form a cloud higher or lower?",
    why: "Lower. A smaller spread closes sooner as the air rises. The gap narrows about 4.4 °F per 1,000 ft, so the original 11 °F spread puts the base near 2,500 ft above the ground.",
    change: "A station at 2,000 ft MSL reports 22/17. The spread suggests cumulus about 2,000 ft AGL. A layer is already moving in lower than that. Which height do you use to plan?",
    answer: "Use the observed layers and forecast along your route. The estimate of 4,000 ft MSL assumes air rising from that field. A layer arriving from elsewhere may have formed in completely different air.",
    find: "cloud base estimate,dewpoint spread,temperature dew point spread,cumulus base,humidity,400 ft per degree Celsius,4.4 Fahrenheit,AGL to MSL",
    source: "PHAK 12 · AWH 12",
  },
  "local": {
    initial: {place:"valley",time:"night"},
    question: "On a sunny afternoon at the coast, which way does the surface breeze blow, and why?",
    why: "From the sea toward the land. Land heats faster than water, so air over land rises and cooler air flows in from the sea to replace it.",
    change: "After sunrise a strong wind develops from the west across the ridge. What would you expect over the eastern slope?",
    answer: "Sinking, turbulent air. The east side is now downwind, where strong flow over the ridge produces downdrafts and rotors even in sunshine.",
    find: "mountain breeze,valley breeze,downslope wind,upslope wind,diurnal,katabatic drainage,lee side,ridge crossing,terrain winds, sea breeze, land breeze, mountain wave wind limits",
    source: "PHAK 12 · AWH 10, 16 · AIM 7-6-7",
  },
  "press": {
    question: "On this station plot, the wind shaft points up and left, toward the northwest. Which way would the wind carry a balloon?",
    why: "Toward the southeast. The shaft points to where the wind comes from, here 330° true, so the air and the balloon move toward 150°.",
    change: "At 15Z the station reports 1,011.0 mb, a ceiling of 11,000 ft AGL and 10 SM visibility. At 18Z the general plot reads 086 at upper right. The WPC aviation plot shows 18 at upper right and 3 below the circle. What changed?",
    answer: "Sea-level pressure fell to 1,008.6 mb. The ceiling fell from 11,000 to 1,800 ft AGL and visibility dropped from 10 to 3 SM. Check current reports, trends, terrain and an escape route before proceeding.",
    find: "station model,station plot,decode surface analysis,WPC,ceiling symbol,sky cover,pressure code,SLP,pressure tendency, wind direction on station plot, balloon drift",
    source: "AWH 25",
  },
  "circ": {
    question: "The windsock shows what the air is doing near the ground. Why might a forecast for a few thousand feet overhead show wind from a different direction?",
    why: "Friction with the ground slows and turns the surface wind. Slower air curves less from Earth’s rotation, so it angles across the isobars toward lower pressure. Higher up, wind follows the isobars more closely.",
    change: "In this Northern Hemisphere example, on which side of a high would you look for a tailwind flying east above the friction layer?",
    answer: "The north side. Clockwise flow there moves east. Try Fly east, then reverse the flight.",
    find: "three cell circulation,wind around high and low,Coriolis effect,friction layer,winds aloft,wind direction,tailwinds around a high, conduction, convection, radiation, heat exchange",
    source: "PHAK 12 · AWH 9, 10",
  },
  "circ/2": {
    question: "A mountain airport shows lower station pressure than a nearby coastal airport. Why might that have nothing to do with a weather low?",
    why: "The mountain airport has less air above it. Pressure falls with elevation even in the same weather system, so maps adjust pressures to sea level before comparing them.",
    change: "Choose Isobars. Pressure changes by 4 mb over 40 NM in the west and by 4 mb over 160 NM in the east. Where is stronger wind more likely?",
    answer: "On the west side. The gradient is four times as steep there. Terrain and friction also affect the actual wind.",
    find: "station pressure,sea level pressure,altimeter setting,pressure gradient,isobar spacing,reduced pressure,barometer,mean sea level,MSLP",
    source: "PHAK 12 · AWH 8, 10",
  },
  "press/2": {
    question: "Why does a shaft pointing east on a station plot mean a westbound airplane could get a tailwind?",
    why: "The shaft points into the wind. Air comes from the east, moves toward the west and pushes a westbound flight along.",
    change: "A station’s wind shaft points east with one pennant, a full barb and a half barb. What wind component would you have heading due east in that air?",
    answer: "About 65 kt of headwind. Add 50, 10 and 5 kt. Reversing your course changes how that wind affects the flight.",
    find: "wind barb,wind staff,station model,wind direction,pressure tendency,isobars,read flags",
    source: "AWH 25 · PHAK 12",
  },
};
