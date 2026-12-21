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
      body: `<p><strong>Right airport, right time?</strong> A [[METAR]] describes an observation at one station. Find the station first. Then split <code>121653Z</code> into the 12th at 1653 [[UTC]]. If a newer [[SPECI]] reports a change, use it. Weather can change again before you get there.</p>
<p>Read in groups. After the time and any modifier, expect wind from degrees true in knots, visibility in statute miles, any significant weather, cloud cover, temperature and dew point in °C, altimeter setting and remarks. Try <strong>Find it</strong> to locate three clues in each report. <span class="src">AWH 24</span></p>`,
      viz: { type: "metar", opts: { kind: "metar", kinds: ["metar", "metar2"] } },
      body2: `<p><strong>Talk through the first report.</strong> <code>14012G20KT</code> gives wind from 140° true at 12 kt, gusting to 20. <code>3SM -RA BR</code> gives 3 statute miles in light rain and mist. <code>17/16</code> is only a 1 °C spread. Check the next observation for lower cloud or visibility. <code>A2978</code> sets the altimeter to 29.78 inHg.</p>
<p><strong>Read the [[cloud cover]].</strong> Multiply each base by 100. In <code>FEW008 SCT015 BKN028 OVC060</code> the lowest cloud is 800 ft above the field, but the first broken layer sets a 2,800 ft ceiling. Each layer includes the sky already covered below it. Adding the fractions would double-count that sky.</p>
<p>If the groups end at <code>SCT015</code>, there’s no reported ceiling. Cloud clearance still matters. If fog hides the sky, <code>VV002</code> gives an indefinite ceiling of 200 ft. <span class="src">AWH 24</span></p>
<details class="worked"><summary>How much of the sky can an automatic station see?</summary><p><code>CLR</code> means the station detected no layers through 12,000 ft AGL. Clouds can be higher, or nearby but away from the sensor. <code>SKC</code> is a human observer’s clear sky report.</p><p><code>AUTO</code> after the time means the report was fully automatic. <code>COR</code> flags a correction. Look after <code>RMK</code> for <code>AO2</code> if the station can distinguish liquid from frozen precipitation, or <code>AO1</code> if it can’t. A station with that sensor can still have an observer. <span class="src">AWH 24</span></p></details>
<details class="worked"><summary>Read the smaller groups in FAA Figure 12</summary><p><code>RAB35</code> means rain began at 35 minutes past the hour. <code>RAE45</code> would mean it ended at minute 45. A group like <code>R04/2200FT</code> means 2,200 ft of [[runway visual range|RVR]] on Runway 04. Older examples may omit the final <code>FT</code>.</p><p>Watch placement. A leading <code>M</code> in <code>M02/M05</code> means minus. A leading plus or minus before <code>TSRA</code> tells you how hard it’s raining in a thunderstorm. Keep clear even if the rain is light. <span class="src">AWH 24 · AIM 7-1</span></p></details>`,
      kdr: { k: "METAR groups, cloud cover, ceilings and automated-station limits.", d: "Choose the latest report and distinguish the cloud base from the ceiling.", r: "Reading wind as magnetic or heights as MSL.", codes: ["PA.I.C.K2a", "PA.I.C.R2b"] } },
    { id: "taf", label: "TAF · PHAK 13", title: "Reading a TAF",
      body: `<p><strong>Start with your arrival time in UTC.</strong> A routine U.S. [[TAF]] forecasts conditions within 5 statute miles of the center of an airport’s runway complex, usually for 24 or 30 hours. Check for amendments (<code>AMD</code>) and use other products along the route.</p>
<p>The issue time ends in Z. Read the day-hour pairs in <code>1112/1212</code> as 12Z on day 11 through 12Z on day 12. An ending hour of 24 means midnight at the <em>end</em> of that day.</p>
<p><strong>Find the prevailing conditions.</strong> Start with the first wind group. Each <code>FM</code> replaces the prevailing forecast at a particular minute. <code>FM111500</code> starts at 1500Z on the 11th. <code>P6SM</code> means visibility over 6 statute miles. Read the same cloud heights as a METAR. <code>CB</code> marks cumulonimbus. <span class="src">AWH 27</span></p>
<p><strong>Check what could overlap.</strong> In a National Weather Service (NWS) forecast, <code>TEMPO</code> warns of short changes, each up to one hour, together covering less than half the window. The omitted elements still follow the prevailing forecast. A short change can cover your entire approach.</p>
<p><code>PROB30 1202/1205 3SM TSRA BKN030CB</code> means a 30% chance of the listed thunderstorm conditions from 02Z to 05Z on day 12. It gives no duration. Plan a way to stay clear, with enough fuel to use it. <span class="src">AWH 27 · AIM 7-1</span></p>
<details class="worked"><summary>Why does FAA Figure 15 also show <code>PROB40</code> and <code>BECMG</code>?</summary><p>That figure includes older example groups. Read <code>PROB40</code> as a 40% chance, and <code>BECMG</code> as a change during the stated period. The NWS uses <code>PROB30</code> for probability and excludes <code>BECMG</code>. You may encounter the other groups in international or military forecasts. <span class="src">AIM 7-1 · AWH 27</span></p></details>`,
      viz: [{ type: "metar", opts: { kind: "taf", kinds: ["taf"] } }, { type: "experiment", opts: { id: "timing" } }],
      kdr: { k: "TAF valid periods, change groups and limits.", d: "Find the block that covers your arrival time.", r: "Ignoring a TEMPO or PROB30 thunderstorm that overlaps your ETA.", codes: ["PA.I.C.K2c"] } },
    { id: "fb", label: "Winds aloft · PHAK 13", title: "Winds aloft forecast",
      body: `<p><strong>Match the forecast to your flight.</strong> In a [[winds aloft]] table, check the time marked <code>VALID</code> and the <code>FOR USE</code> interval. Find the station row and follow it to the flight altitude. Blank slots matter. Skipping one can give you the wind thousands of feet too high.</p>
<p>Read <code>2321-04</code> in pairs. From <strong>230° true</strong> at 21 kt, temperature −4 °C. On a course of 230° true the wind is directly against you. On the return it’s behind you. Use the same north reference for both wind and course. <span class="src">AWH 27</span></p>
<h3>Light wind, fast wind and missing numbers</h3>
<ul><li>Read <code>9900</code> as light and variable, under 5 kt. Check for this code before the high-speed rule.</li>
<li>If the first pair is 51–86, subtract 50 and add 100 to the wind speed. <code>731960</code> gives 230° at 119 kt and −60 °C. Above 24,000 ft the minus sign is understood. A decoded 199 kt can mean 199 kt or more.</li>
<li>Wind is omitted within 1,500 ft of station elevation. Temperature is omitted within 2,500 ft and throughout the 3,000 ft column. At Amarillo the 6,000 ft level is roughly 2,400 ft above the station. You get the wind alone.</li></ul>
<p>These are separate samples from FAA Figure 17 and the Aviation Weather Handbook. The table uses feet for the low levels. The 39,000 ft column represents flight level 390. <span class="src">PHAK 13 · AWH 27</span></p>`,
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

export const reasoning = {
  "metar": {
    question: "A new report keeps the cloud bases at 1,200 and 4,000 ft. How could your ceiling drop by 2,800 ft?",
    why: "The lower layer went from scattered to broken. At first only the 4,000 ft layer covered enough sky to count. Once the lower one covered at least five eighths, it set the ceiling. Read both the letters and the number.",
    change: "The lower layer breaks up to SCT012, the upper one stays BKN040 and visibility falls to 2 SM. Has the whole picture improved?",
    answer: "The ceiling improved to 4,000 ft, but the visibility is now poor. Cloud clearance still matters at 1,200 ft. Recheck the complete observation and your plan before relying on one improvement.",
    find: "how to read a METAR, cloud cover, scattered versus broken, low ceiling, visibility limits, wind varies, altimeter, negative temperatures",
    source: "AWH 24",
  },
  "taf": {
    question: "The TAF gives good visibility at 13Z. Why make another plan for that same time?",
    why: "There can be two forecasts to account for at one instant. The prevailing line gives the baseline. A temporary group can put mist or an unexpectedly low ceiling over the airport just when you need it.",
    change: "Your time changes to 1430Z on day 11. Which wind, visibility and clouds apply now?",
    answer: "The 12–14Z temporary window has ended. The first wind still applies until 15Z, so use 100° true at 6 kt, over 6 SM and scattered clouds at 2,000 ft. Check observations and updates too.",
    find: "TAF issue time vs valid time, TAF PROB30, change groups, FM time, forecast at arrival, temporary window",
    source: "AWH 27",
  },
  "taf/2": {
    question: "A temporary change mentions rain and cloud but leaves out wind. Which wind applies?",
    why: "TEMPO lists only the elements expected to change. Start with the latest prevailing forecast for the arrival time, then apply the temporary changes on top. A new FM group replaces the prevailing conditions.",
    change: "In the day 18 example, your arrival moves from 1745Z to 1815Z. Do you still carry the earlier wind forward?",
    answer: "The new group starts at 1800Z. Use 270° at 10 kt with visibility over 6 SM and scattered clouds at 4,000 ft. The timed change is a forecast, so confirm it with observations.",
    find: "forecast timing, crossing FM boundary, TAF changes, TEMPO omitted wind",
    source: "AWH 27",
  },
  "fb": {
    question: "A forecast of 21 kt makes your trip longer in one direction and shorter coming back. Will the minutes cancel?",
    why: "No. The slower leg lasts longer, so you spend more time fighting the wind. At 110 kt true airspeed a direct 21 kt wind gives 89 kt out and 131 kt back.",
    change: "Each leg is 90 NM. Ignoring climb and descent, is that faster or slower than 180 NM in calm air?",
    answer: "Slower. Allow about 61 minutes out plus 41 back, roughly 102 minutes. In calm air 180 NM at 110 kt takes about 98 minutes. Recalculate the fuel for both legs.",
    find: "FB winds aloft, winds and temperatures aloft, headwind versus tailwind, 9900, wind forecast, groundspeed time",
    source: "AWH 27 · PHAK 16",
  },
};
