// GL8 lesson text
export default {
  sections: [
    { id: "brief", label: "Briefings · PHAK 13", title: "Weather briefings",
      body: `<p>Your destination is sunny now. What matters for the return at 18Z? Build a weather picture for the whole trip, including the times and places where you could change plans. These reports are for practice only.</p>
<p>A pilot can self-brief or get help from Flight Service. Gather all available information relevant to the flight, including weather, notices, restrictions, runway data, fuel and alternatives. Check for updates before leaving. <span class="src">14 CFR 91.103 · AC 91-92</span></p>
<ul><li><strong>Outlook.</strong> Planning at least six hours ahead? Start here and get a full briefing closer to departure.</li>
<li><strong>Standard.</strong> Starting from scratch for an upcoming flight? Expect adverse conditions first, a VFR recommendation if applicable, then the weather picture, forecasts, winds, notices and more.</li>
<li><strong>Abbreviated.</strong> Updating earlier information? Tell the specialist what you have, when you got it and what you need.</li></ul>
<p>If you hear “VFR flight not recommended,” ask which conditions led to it. Take that advice seriously. Recheck legal limits, your instructor’s restrictions and your own margins before deciding. <span class="src">AIM 7-1 · 14 CFR 61.89</span></p>
<p><strong>Give the briefer a decision to help with.</strong> State VFR or IFR, aircraft type, route, altitude and timing. Ask where the biggest uncertainty lies. The synopsis explains the weather system driving the change. Compare it with the actual observations. If the front is running ahead of the forecast, move your decision point earlier. <span class="src">PHAK 13 · AIM 7-1</span></p>`,
      viz: { type: "worked", opts: { example: "gl8/brief" } },
      kdr: { k: "Standard, abbreviated and outlook briefings and their order.", d: "Choose a briefing and check departure, route, arrival and alternatives.", r: "Skipping a briefing because the sky looks fine.", codes: ["PA.I.C.K1", "PA.I.C.K2"] } },
    { id: "metar", label: "METAR · PHAK 13", title: "Reading a METAR",
      body: `<p>A [[METAR]] reports observed weather at an airport. A [[SPECI]] is a special observation between routine reports, often after a significant change. Read the groups from left to right for type, station, date and time (UTC), modifier, wind (true, knots), visibility (statute miles), weather, sky (hundreds of feet AGL), temperature/dew point (°C), altimeter and remarks. Tap each group. <span class="src">PHAK 13</span></p>
<p>Try <strong>Find it</strong> to locate three clues. Then switch reports and compare the lowest cloud layer with the ceiling.</p>`,
      viz: { type: "metar", opts: { kind: "metar", kinds: ["metar", "metar2"] } },
      body2: `<p><strong>Read the [[cloud cover]] in <code>FEW008 SCT015 BKN028 OVC060</code>.</strong> Multiply each height by 100. There are a few clouds at 800 ft AGL and scattered clouds at 1,500. The first broken layer gives a <strong>2,800 ft ceiling</strong>. Overcast at 6,000 is higher. Each group describes coverage through that height, so don’t add the fractions.</p>
<p>What if the report ends the sky groups after <code>SCT015</code>? There’s no reported ceiling. Cloud clearance still matters. In dense fog, <code>VV002</code> means an indefinite ceiling of 200 ft.</p>
<p><code>SKC</code> indicates a clear sky in a manual observation. In a U.S. automated report, <code>CLR</code> means no clouds detected below 12,000 ft. Look beyond the sensor for clouds higher up or along your route. <span class="src">PHAK 13 · AIM 7-1</span></p>
<p><strong>Try it aloud.</strong> The report changes from <code>SCT012 BKN040</code> to <code>BKN012 OVC040</code>. The bases stayed put. What changed for you?</p>
<details class="worked"><summary>Check your reasoning</summary><p>The ceiling dropped from 4,000 to 1,200 ft AGL because the lower layer became broken. The earlier scattered clouds mattered for cloud clearance even before they set a ceiling.</p></details>
<p><strong>Confirm the station.</strong> Match the four-letter identifier and observation time to the intended field before using its setting. <code>A2987</code> means 29.87 inches of mercury. A green dot on a graphical map can hide scattered clouds low on your path, gusts across the runway or reduced visibility in one direction. <span class="src">AWH · AIM 7-1</span></p>`,
      kdr: { k: "METAR groups, cloud cover, ceilings and automated-station limits.", d: "Decode a METAR aloud and identify its flight category.", r: "Reading wind as magnetic or heights as MSL.", codes: ["PA.I.C.K2a", "PA.I.C.R2b"] } },
    { id: "taf", label: "TAF · PHAK 13", title: "Reading a TAF",
      body: `<p>Start with the arrival time in UTC. A U.S. [[TAF]] forecasts conditions within 5 statute miles of the airport for 24 or 30 hours. The issue time ends in Z. The two day-and-hour pairs separated by a slash give the valid period.</p>
<p><strong>Find the prevailing conditions.</strong> A group such as <code>FM111500</code> replaces them starting on the 11th at 1500Z. P6SM means more than six statute miles of visibility. Sky groups show coverage and base height above the airport. CB identifies cumulonimbus.</p>
<p><strong>Check what could overlap.</strong> In a <code>TEMPO</code> window each fluctuation lasts less than an hour, with less than half the window affected in total. Unchanged elements carry through. <code>PROB30</code> means a 30% chance of the specified conditions. Include these possibilities in your plan.</p><p class="src">AIM 7-1 · Aviation Weather Handbook</p>
<p><strong>Match the time window.</strong> In a forecast, <code>PROB30 1220/1223 2SM TSRA BKN010CB</code> gives a 30 percent chance of the listed thunderstorm conditions on the 12th from 2000 to 2300 UTC. It does not mean storms last 30 percent of that interval. If arrival overlaps it, have a route and fuel plan outside the threat. <span class="src">AWH · AIM 7-1</span></p>`,
      viz: [{ type: "metar", opts: { kind: "taf", kinds: ["taf"] } }, { type: "experiment", opts: { id: "timing" } }],
      kdr: { k: "TAF valid periods, change groups and limits.", d: "Find the block that covers your arrival time.", r: "Ignoring a TEMPO or PROB30 thunderstorm that overlaps your ETA.", codes: ["PA.I.C.K2c"] } },
    { id: "fb", label: "Winds aloft · PHAK 13", title: "Winds aloft forecast",
      body: `<p>Read a [[winds aloft]] group from left to right. In <code>2321-04</code>, 23 means wind <strong>from 230° true</strong>, 21 means 21 kt and −04 means −4 °C. Select a forecast group and follow the arrow. <span class="src">AWH 27</span></p>
<h3>Light wind, fast wind and missing numbers</h3><ul><li>Read <code>9900</code> as light and variable before applying the high-speed rule.</li><li>For a coded wind of 100 kt or more, subtract 50 from the first pair and add 100 to the speed. A decoded 199 kt can mean 199 kt or more. Above 24,000 ft, temperatures are negative and the sign is omitted.</li><li>The forecast omits winds for levels within 1,500 ft of the station elevation and temperatures within 2,500 ft. The 3,000 ft group has no temperature.</li></ul><span class="src">AWH 27</span><p>The station groups and the last two coding examples are separate samples.</p>`,
      viz: { type: "metar", opts: { kind: "fb", kinds: ["fb"] } },
      kdr: { k: "FB coding and its exceptions.", d: "Choose a cruise altitude with the best wind.", r: "Mixing true wind from the FB with magnetic headings without correcting.", codes: ["PA.I.C.K2e"] } },
    { id: "adv", label: "Inflight advisories · PHAK 13; AWH 26", title: "Will the hazard reach your route?",
      body: `<p>Check <strong>where, when and how high</strong> an advisory applies. In the contiguous U.S., the graphical [[G-AIRMET]] replaced the old text [[AIRMET]]. Compare the three-hour snapshots on both sides of your planned crossing.</p>
<ul><li><strong>Sierra</strong> flags IFR conditions and mountain obscuration. A clear airport can still have a hidden ridge nearby.</li>
<li><strong>Tango</strong> covers moderate turbulence, strong surface winds and nonconvective low-level wind shear.</li>
<li><strong>Zulu</strong> shows moderate icing and freezing levels. Use altitude, moisture and temperatures together.</li></ul>
<p>These hazards deserve particular attention in light airplanes. A lack of shading can still mean conditions exceed your limits. Fresh forecasts appear every six hours with updates as needed.</p>
<p>Look for hazards to all aircraft, too. A U.S. nonconvective [[SIGMET]] can warn of severe icing, severe or extreme turbulence, volcanic ash, or dust or sand cutting visibility below three miles. Most last up to four hours.</p>
<p>A [[Convective SIGMET]] covers dangerous thunderstorms, including qualifying lines, areas, embedded or severe storms. Expect at least severe turbulence, severe icing and low-level wind shear. Look for routine issuances at 55 minutes past each hour, valid up to two hours, and special updates. Give storms a wide berth even without an advisory. <span class="src">AIM 7-1 · NWS SCN 24-92 · Aviation Weather Center</span></p>`,
      viz: { type: "worked", opts: { example: "gl8/adv" } },
      kdr: { k: "Advisory types, criteria and validity.", d: "Check every advisory along your route during the briefing.", r: "Treating an AIRMET as 'only moderate' in a trainer.", codes: ["PA.I.C.K2g", "PA.I.C.K2d", "PA.I.C.R1c"] } },
    { id: "pirep", label: "PIREPs and in-cockpit weather · PHAK 13", title: "PIREPs: pilot weather reports",
      body: `<p>Which part of the climb was bumpy? A [[PIREP]] describes what a pilot actually encountered. <code>UA</code> flags a routine report and <code>UUA</code> an urgent one. Check the location, time, altitude and aircraft type before applying it to your flight. A smooth ride at one height can hide turbulence at another.</p>
<p>Locate <code>/OV</code> for position, <code>/TM</code> for time, <code>/FL</code> for altitude and <code>/TP</code> for aircraft type. Other groups appear as applicable. Here, <code>/TB</code> gives its own altitude range. For low-level reports, <code>/SK BKN055-TOP075</code> puts the broken cloud layer between 5,500 and 7,500 ft MSL. METAR cloud bases use AGL. <span class="src">AIM 7-1-18 · AWH 24</span></p>
<p>Give ATC or Flight Service your location, time, altitude, aircraft type and conditions. Even a report of smooth air where turbulence was forecast can help.</p>
<p>In-cockpit NEXRAD and datalink weather are strategic tools. The image can be older than you think, and it never replaces a preflight briefing. <span class="src">PHAK 13</span></p>`,
      kdr: { k: "PIREP content; datalink weather limits.", d: "Give a simple PIREP: location, time, altitude, aircraft type, what you saw.", r: "Using datalink radar to thread between cells.", codes: ["PA.I.C.K4", "PA.I.C.R2a"] },
      viz: { type: "metar", opts: { kind: "pirep", kinds: ["pirep"] } } },
    { id: "scn", label: "Flight decisions", title: "When the forecast changes",
      body: `<p>Make a weather decision with time to change your mind. Then see what happens along the route.</p>`,
      viz: { type: "scenario", opts: { set: "gl8" } },
      kdr: { k: "Weather decisions: forecasts below your minimums, thunderstorms and fog.", d: "Make and revise a go/no-go or continue/divert decision.", r: "Continued VFR into IMC and old datalink weather.", codes: ["PA.I.C.R1", "PA.VI.C.R3"] } },
  ],
};
