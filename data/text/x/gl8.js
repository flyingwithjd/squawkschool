// GL8 supplement text: weather sources, observations (radar, satellite, upper air), analysis and prog charts, flight categories, ATC radar weather and datalink limits.
export default {
  sections: [
    { id: "sources", at: "^", label: "Where to get weather · AIM 7-1 · AWH", title: "Your weather sources",
      body: `<p>A radar picture that arrived just now can contain older scans. Move the display clock forward, then compare the cockpit picture with one possible change in the storm.</p>
<p>Weather radar shows precipitation. A <strong>mosaic</strong> combines scans from several sites. Collecting, combining and delivering those scans takes time. The age you see may refer to the mosaic, while an individual return is much older. <span class="src">AIM 7-1-9 · AWH 3</span></p>`,
      viz: { type: "radarage" },
      body2: `<h3>Where to get a weather update</h3>
<p><strong>Before departure</strong>, use Flight Service online at <a href="https://www.1800wxbrief.com/" target="_blank" rel="noopener">1800wxbrief.com</a> or call 1-800-WX-BRIEF. In Alaska, call 1-833-AK-BRIEF. Have your route, times and altitude ready. <span class="src">AIM 7-1-2</span></p>
<p>Use the <a href="https://aviationweather.gov/" target="_blank" rel="noopener">Aviation Weather Center</a> to compare observations with forecasts at the times you plan to fly. Its Graphical Forecasts for Aviation (GFA) tool helps you see the whole route. Check the observation time and the valid time, especially if you delay. <span class="src">AWH 3</span></p>
<p><strong>In flight</strong>, find the published Flight Service frequency for your location. 122.2 is a common frequency, but coverage varies. Ask ATC for help if needed. Flight Information Service-Broadcast (FIS-B) can supplement those updates in a suitably equipped aircraft. Use it for advance planning and keep a wide margin from storms. <span class="src">AIM 7-1-9</span></p>`,
      kdr: { k: "Name the official weather sources and how to reach Flight Service.", d: "Build a complete briefing, note the times and check for updates.", r: "Relying on an unofficial app or an old printout.", codes: ["PA.I.C.K1", "PA.I.C.S1"] } },
    { id: "catgame", at: "taf", label: "Flight category drill · AIM 7-1 · AWH", title: "VFR, MVFR, IFR or LIFR?",
      body: `<p>Briefings, apps and the Ceiling and Visibility Analysis all color airports by <strong>flight category</strong>. You should be able to name it straight from a report: find the <strong>ceiling</strong> (the lowest broken, overcast or obscured layer) and the <strong>visibility</strong>, rate each one, and take the worse of the two. <span class="src">AIM 7-1 · AWH</span></p>`,
      viz: { type: "wxgame" },
      body2: `<p>In a TAF, start with the initial prevailing conditions. Each <code>FM</code> group replaces them from its stated time. Check any <code>TEMPO</code> or <code>PROB30</code> window overlapping your arrival for worse conditions. For legal VFR minimums check airspace, altitude and the applicable visibility and cloud clearance rules separately. <span class="src">AIM 7-1 · 14 CFR 91.155</span></p>`,
      kdr: { k: "Flight categories and how ceiling and visibility set them.", d: "Name the category of each METAR and TAF period on your route.", r: "Counting a FEW or SCT layer as a ceiling, or ignoring low visibility under a high ceiling.", codes: ["PA.I.C.K2a", "PA.I.C.K2b"] } },
    { id: "fbcalc", at: "fb", label: "Winds aloft to groundspeed · PHAK 13 · AWH", title: "Choosing an altitude with winds aloft",
      body: `<p>Once you can decode the [[winds aloft]] forecast, use it. For each level, compare the wind with your <strong>true course</strong>: a wind from ahead costs groundspeed, one from behind adds it, and a crosswind mostly costs a little heading. <span class="src">PHAK 13</span></p>`,
      viz: { type: "fbcalc" },
      body2: `<p>The best wind is only part of the choice. A climb to 12,000 ft takes time and fuel, and you need the cloud clearances, terrain, the hemispheric VFR cruising altitudes and the freezing level to work too. Temperature also tells you something: compare it with the standard (15 °C at sea level, about 2 °C cooler per 1,000 ft) to see how warm the air is, which affects true airspeed and performance. <span class="src">PHAK 13 · 14 CFR 91.159</span></p>`,
      kdr: { k: "Turn the FB forecast into headwind, tailwind and groundspeed for a course.", d: "Choose a cruise altitude using wind, climb cost, clouds and the freezing level.", r: "Climbing for a tailwind that saves less time than the climb costs.", codes: ["PA.I.C.K2e", "PA.I.D.K3c"] } },
    { id: "obs", at: "pirep", label: "Radar, satellite, balloons · AWH 24", title: "Radar, satellite and balloon observations",
      body: `<p><strong>Weather radar (WSR-88D, "NEXRAD")</strong> detects precipitation, not clouds. The network has about 160 radars. One complete scan takes 4–11 minutes, and the product time is the <em>end</em> of the scan. <span class="src">AWH 24.6</span></p>
<p><strong>Satellite imagery</strong> shows clouds where radar can't: <span class="src">AWH 24.7</span></p>
<ul><li><strong>Visible</strong>: reflected sunlight, like a black-and-white photo. Daylight only.</li>
<li><strong>Infrared</strong>: temperature of cloud tops (or the ground). Colder tops usually suggest higher clouds. Works day and night.</li>
<li><strong>Water vapor</strong>: moisture in the middle and upper atmosphere, day and night.</li></ul>
<p><strong>Upper-air observations</strong>: weather balloons carrying radiosondes are launched twice daily, around 1100 and 2300 UTC, and measure pressure, temperature, moisture and wind aloft. Those soundings feed the computer models behind forecasts. <span class="src">AWH 24.8</span></p>
<p><strong>Flight categories.</strong> Use the worse of ceiling (ft AGL) and visibility (statute miles). These are chart categories. For legal VFR minimums, check the <a href="#/lesson/gl10/wx">airspace, altitude and applicable rules</a>. For example, 10 SM with a 700 ft ceiling is IFR. <span class="src">AIM 7-1</span></p>
<ul><li>The <strong>VFR</strong> chart category means visibility above 5 SM and either no ceiling or a ceiling above 3,000 ft.</li>
<li><strong>MVFR</strong> covers a 1,000–3,000 ft ceiling or visibility of 3–5 SM.</li>
<li><strong>IFR</strong> covers a ceiling from 500 to below 1,000 ft or visibility from 1 to below 3 SM.</li>
<li><strong>LIFR</strong> applies below 500 ft or below 1 SM.</li></ul>`,
      kdr: { k: "Explain what radar, satellite and radiosonde observations show, and the flight categories.", d: "Use IR satellite at night and radar for precipitation; treat MVFR as a caution for a new pilot.", r: "Reading a clear radar picture as clear skies.", codes: ["PA.I.C.K2", "PA.I.C.K2a", "PA.I.C.R2b"] } },
    { id: "charts", at: "obs", label: "Charts · AWH 25, 27 · ACS", title: "Weather charts: surface analysis and more",
      body: `<p>The <strong>surface analysis chart</strong> is the classic weather map: isobars (every 4 mb), highs and lows, ridges, troughs, and fronts. Pressure is reduced to sea level; everything else is plotted as observed at the station. It's issued for North America eight times a day, every 3 hours from 00 UTC. <span class="src">AWH 25.2</span></p>`,
      viz: { type: "wxchart" },
      body2: `
<p>The ACS also lists the <strong>Ceiling and Visibility Analysis (CVA)</strong>: a map of current ceiling, visibility and flight category, estimated between reporting stations. Treat it as an overview; confirm with the METARs. <span class="src">FAA-S-ACS-6C PA.I.C.K2b</span></p>
<p><strong>Short-range surface prog charts</strong> are forecasts: snapshots of expected fronts, pressure systems and precipitation at set valid times over several days. Light shading means a <em>chance</em> (25 to under 55%) and dark shading means <em>likely</em> (55% or more). <span class="src">AWH 27.9</span></p>
<p>For a VFR flight, also look at the <strong>GFA</strong> (clouds, weather, ceilings and visibility, G-AIRMETs) and the <strong>convective outlook</strong> before you commit. <span class="src">AWH 3 · FAA-S-ACS-6C PA.I.C.K2</span></p>`,
      kdr: { k: "Read the surface analysis, CVA and prog charts.", d: "Use charts to see the pattern before reading point reports and forecasts.", r: "Treating an interpolated map as an observation.", codes: ["PA.I.C.K2b", "PA.I.C.K2d", "PA.I.C.K2f", "PA.I.C.S3"] } },
    { id: "gfa", at: "charts", label: "GFA · AWH 27, 28 · ACS", title: "The GFA: your route on one map",
      body: `<p>On aviationweather.gov, the [[GFA]] brings observations, forecasts and warnings onto one map. Set the time for each leg and compare layers.</p>
<ul><li><strong>Ceiling and visibility.</strong> Compare flight categories and look for G-AIRMET Sierra for IFR.</li>
<li><strong>Clouds.</strong> Check forecast cloud cover, bases and tops in feet MSL. Look for mountain obscuration on Sierra.</li>
<li><strong>Hazards.</strong> Compare precipitation, thunderstorms, surface wind, icing and turbulence with applicable SIGMETs, G-AIRMETs and Center Weather Advisories.</li></ul>`,
      viz: { type: "gfa" },
      body2: `<p><strong>Can you see the pass?</strong> At an airport 4,000 ft above sea level, <code>BKN015</code> puts the broken layer 1,500 ft above the field, about <strong>5,500 ft MSL</strong>. A nearby 6,000 ft pass could be hidden. That single observation tells you only about the airport.</p>
<p>Compare the GFA Clouds forecast in feet MSL with terrain along your route. Check the valid time, the legend for each layer and recent pilot reports. Conditions can differ from the model between stations. <span class="src">Aviation Weather Center · GFA Products</span></p>`,
      kdr: { k: "What each GFA layer shows and how the time slider works.", d: "Check your route on the GFA for the whole time you'll be flying, then confirm with TAFs and METARs.", r: "Checking only the current hour, or trusting a model grid over a TAF.", codes: ["PA.I.C.K2", "PA.I.C.K2b", "PA.I.C.S1"] } },
    { id: "outlook", at: "gfa", label: "Convective outlook · AWH 27 · SPC", title: "Convective outlooks: where storms are likely",
      body: `<p>The <strong>convective outlook</strong> from the National Weather Service's Storm Prediction Center (SPC) shows where thunderstorms are expected and how likely they are to be severe, for today (Day 1), tomorrow (Day 2) and the day after (Day 3). Use it early, to plan around storms before you look at the details. <span class="src">AWH 27 · spc.noaa.gov</span></p>`,
      viz: { type: "convoutlook" },
      body2: `<p>The categories run from <strong>TSTM</strong> (general thunderstorms) through 1 Marginal, 2 Slight, 3 Enhanced, 4 Moderate and 5 High. They rate <em>severe</em> weather: hail 1 inch or larger, wind gusts of 50 kt or more, or a tornado. A plain "general thunderstorm" area is still dangerous for a light airplane. <span class="src">AWH 27 · spc.noaa.gov</span></p>
<p>Stay at least 20 miles from a severe thunderstorm, never fly under one, and don't try to pick a path between storms with datalink weather. <span class="src">AIM 7-1</span></p>`,
      kdr: { k: "Read the convective outlook categories and what they mean.", d: "Use the outlook to plan a route and time that stays well away from storms.", r: "Reading a TSTM area as safe because it isn't marked severe.", codes: ["PA.I.C.K2", "PA.I.C.K3h", "PA.I.C.R2"] } },
    { id: "atcwx", at: "charts", label: "ATC and datalink weather · AIM 7-1", title: "Weather on ATC's scope and in your cockpit",
      body: `<p>ATC radar can't see clouds, only precipitation, and can't tell rain from hail or virga, so controllers call it all "precipitation." Where they can measure it, they describe intensity as: <span class="src">AIM 7-1</span></p>
<ul><li><strong>LIGHT</strong>: under 26 dBZ</li><li><strong>MODERATE</strong>: 26–40 dBZ</li><li><strong>HEAVY</strong>: over 40–50 dBZ</li><li><strong>EXTREME</strong>: over 50 dBZ</li></ul>
<p>If they can't measure it, they say "intensity unknown." Center's display can be up to 6 minutes old. <span class="src">AIM 7-1</span></p>
<p><strong>Datalink weather</strong> (FIS-B on 978 MHz UAT, or a satellite subscription) shows where the weather <em>was</em>. NEXRAD mosaic images may be <strong>15 to 20 minutes older</strong> than the time on the display. Use it <strong>strategically</strong>, to choose a route that avoids storms entirely, never <strong>tactically</strong> to pick through a gap. FIS-B NOTAMs only go back 30 days (except TFRs). <span class="src">AIM 7-1</span></p>
<p>Stay at least 20 miles from any severe thunderstorm or one that gives an intense radar echo. <span class="src">AIM 7-1</span></p>`,
      body2: `<p>With <strong>airborne weather radar</strong>, what you see depends on antenna tilt and precipitation along the beam. Heavy rain can weaken the return from behind a storm. A dark area could be a radar shadow. No display proves the air is smooth. Plan a wide detour early or stay on the ground. <span class="src">AIM 7-1 · FAA Aviation Weather Handbook</span></p>`,
      viz: { type: "worked", opts: { example: "gl8/atcwx" } },
      kdr: { k: "Explain ATC precipitation intensity terms and the limits of datalink weather.", d: "Use datalink weather to plan a wide avoidance route and ask ATC for help.", r: "Threading cells on a 15–20 minute old image.", codes: ["PA.I.C.K4", "PA.I.C.R2a", "PA.I.C.R2c"] } },
  ],
};
