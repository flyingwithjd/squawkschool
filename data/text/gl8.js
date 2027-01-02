// GL8 lesson text
export default {
  sections: [
    { id: "brief", label: "Briefings · PHAK 13", title: "Weather briefings",
      body: `<p>On the 12th you plan to leave home at 16Z (1600 UTC) and return at 18Z. Your home airport forecast for the 12th includes <code>TEMPO 1217/1219 2SM BR BKN008</code>. Between 17Z and 19Z, mist could temporarily cut visibility to 2 statute miles and lower the ceiling to 800 ft above the field. How could sunshine now turn into a one-way trip? Build a weather picture for the whole trip, including the times and places where you could change plans. These reports are for practice only.</p>
<p>A pilot can self-brief or get help from Flight Service. Gather all available information relevant to the flight, including weather, notices, restrictions, runway data, fuel and alternatives. Check for updates before leaving. <span class="src">14 CFR 91.103 · AC 91-92</span></p>
<ul><li><strong>[[Outlook briefing]].</strong> Planning at least six hours ahead? Start here. Get a standard or abbreviated briefing closer to departure.</li>
<li><strong>[[Standard briefing]].</strong> Starting from scratch for an upcoming flight? Listen early for adverse conditions, including airport closures. The briefer can combine these with a VFR warning and the [[synopsis|Synopsis]] in any order. Expect current conditions as applicable, forecasts, winds aloft, NOTAMs and other relevant information.</li>
<li><strong>[[Abbreviated briefing]].</strong> Updating an earlier briefing or filling a specific gap? Give the source and time of the information you have and say what you need.</li></ul>
<p>If you hear “[[VFR flight not recommended]],” ask which conditions led to it. Take that advice seriously. Recheck legal limits, your instructor’s restrictions and your own margins before deciding. <span class="src">AIM 7-1 · 14 CFR 61.89</span></p>
<p><strong>Tell the briefer what you’re planning.</strong> Include your aircraft identification and type, flight rules, departure point and time, route, altitude, destination and estimated time en route. Try asking, “The front is moving toward home. If we arrive an hour late, where could the ceiling come down first?”</p>
<p>The synopsis explains the weather system driving the change. Compare it with the actual observations. If the front is running ahead of the forecast, move your decision point earlier. <span class="src">PHAK 13 · AIM 7-1-5</span></p>`,
      viz: [{ type: "worked", opts: { example: "gl8/brief" } }, { type: "briefing-time" }],
      kdr: { k: "An abbreviated briefing updates an earlier one. Give Flight Service the source and time of your earlier information.", d: "Your return slips an hour as a front approaches. Ask the briefer one question that could change your plan.", r: "Sunshine at takeoff can hide a problem on the way home. Check both legs before leaving.", codes: ["PA.I.C.K1", "PA.I.C.K2"] } },
    { id: "metar", label: "METAR · PHAK 13", title: "Reading a METAR",
      body: `<p><strong>Right airport, right time?</strong> A [[METAR]] describes an observation at one station. Find the station first. Then split <code>121653Z</code> into the 12th at 1653 [[UTC]]. If a newer [[SPECI]] reports a change, use it. Weather can change again before you get there.</p>
<p>Read in groups. In a U.S. report, read the wind direction in degrees true and speed in knots. Then look for visibility in statute miles, any significant [[present weather]], cloud cover, temperature and dew point in °C, altimeter setting and remarks. Try <strong>Find it</strong> to locate three clues in each report. <span class="src">AWH 24</span></p>`,
      viz: { type: "metar", opts: { kind: "metar", kinds: ["metar", "metar2"] } },
      body2: `<p><strong>Now select 1653Z.</strong> The practice observation starts <code>METAR KDSM 121653Z</code>. At Des Moines, <code>BKN012 OVC030</code> puts the ceiling 1,200 ft above the field with overcast at 3,000 ft. <code>14012G20KT</code> gives wind from 140° true at 12 kt, gusting to 20. <code>3SM -RA BR</code> gives 3 statute miles in light rain and mist. <code>17/16</code> is only a 1 °C spread. Check the next observation for lower cloud or visibility. <code>A2978</code> sets the altimeter to 29.78 inHg.</p>
<p><strong>Read the [[cloud cover]].</strong> Multiply the three digits by 100 for feet above the station. In <code>FEW008 SCT015 BKN028 OVC060</code>, the lowest base is 800 ft up. The first broken layer sets a 2,800 ft ceiling. Each layer already counts the sky covered below it.</p>
<p><strong>Comparing a reported base to your altimeter?</strong> Add the field elevation. At an airport 1,200 ft MSL, <code>BKN028</code> starts around 1,200 + 2,800 = <strong>4,000 ft MSL</strong> over the field.</p>
<p>If the only layers are <code>FEW008 SCT015</code>, there’s no reported ceiling. Cloud clearance still matters. Now your instructor reads “broken at fifteen hundred” from a new METAR. Change that last group to <code>BKN015</code>. The base stays at 1,500 ft above the station. The extra coverage gives you a ceiling.</p>
<p>If fog hides the sky, <code>VV002</code> gives 200 ft of [[vertical visibility]]. That’s the indefinite ceiling. <span class="src">AWH 24</span></p>
<details class="worked"><summary>How much of the sky can an automatic station see?</summary><p>Check what the station measures. An [[ASOS]] has a cloud height sensor. An [[AWOS]] A reports only an altimeter setting. A broadcast that gives no cloud information can’t tell you the sky is clear. <span class="src">AIM 7-1-10 · AC 150/5220-16E</span></p><p><code>CLR</code> means the station detected no layers through 12,000 ft AGL. Clouds can be higher, or nearby but away from the sensor. <code>SKC</code> is a human observer’s clear sky report.</p><p><code>AUTO</code> after the time means the report was fully automatic. <code>COR</code> flags a correction. Look after <code>RMK</code> for <code>AO2</code> if the station can distinguish liquid from frozen precipitation, or <code>AO1</code> if it can’t. A station with that sensor can still have an observer. <span class="src">AWH 24</span></p></details>
<details class="worked"><summary>Read the smaller groups in FAA Figure 12</summary><p><code>RAB35</code> means rain began at 35 minutes past the hour. <code>RAE45</code> would mean it ended at minute 45. A group like <code>R04/2200FT</code> means 2,200 ft of [[runway visual range|RVR]] on Runway 04. Older examples may omit the final <code>FT</code>.</p><p>Watch placement. A leading <code>M</code> in <code>M02/M05</code> means minus. A leading plus or minus before <code>TSRA</code> tells you how hard it’s raining in a thunderstorm. Keep clear even if the rain is light. <span class="src">AWH 24 · AIM 7-1</span></p></details>`,
      kdr: { k: "The lowest broken or overcast layer sets the ceiling. If the sky is obscured, look for vertical visibility.", d: "Read FEW008 SCT015 BKN028 OVC060 aloud. Give the lowest base and the ceiling in feet above the field.", r: "A newer SPECI can undo an hourly METAR’s good news. Check the station and observation time.", codes: ["PA.I.C.K2a", "PA.I.C.R2b"] } },
    { id: "taf", label: "TAF · PHAK 13", title: "Reading a TAF",
      body: `<p><strong>Start with your arrival time in UTC.</strong> A routine U.S. [[TAF]] forecasts conditions within 5 statute miles of the center of an airport’s runway complex, usually for 24 or 30 hours. Check for amendments (<code>AMD</code>) and use other products along the route.</p>
<p>Find your estimated time of arrival ([[ETA]]) in UTC. The issue time ends in Z. Read the day-hour pairs in <code>1112/1212</code> as 12Z on day 11 through 12Z on day 12. An ending hour of 24 means midnight at the <em>end</em> of that day.</p>
<p><strong>Find the prevailing conditions.</strong> Start with the first wind group. Each <code>FM</code> replaces the prevailing forecast at a particular minute. <code>FM111500</code> starts at 1500Z on the 11th. <code>P6SM</code> means visibility over 6 statute miles. Read the same cloud heights as a METAR. <code>CB</code> marks cumulonimbus. <span class="src">AWH 27</span></p>
<p><strong>Check what could overlap.</strong> In a National Weather Service (NWS) forecast, <code>TEMPO</code> warns of short changes, each up to one hour, together covering less than half the window. If the group lists rain and clouds but leaves out wind, keep the prevailing wind. Even a brief drop in visibility could cover your whole approach.</p>
<p>For example, <code>10006KT P6SM SCT020 TEMPO 1112/1114 3SM BR BKN008</code> gives a prevailing wind from 100° true at 6 kt, over 6 SM and scattered clouds at 2,000 ft. From 12Z to 14Z on the 11th, allow for temporary mist, 3 SM and an 800 ft ceiling. The wind stays the same. At <code>FM111500 16012G22KT P6SM SCT040 BKN090</code> the new wind is from 160° true at 12 kt gusting to 22.</p>
<p><code>PROB30 1202/1205 3SM TSRA BKN030CB</code> means a 30% chance of the listed thunderstorm conditions from 02Z to 05Z on day 12. It gives no duration. Plan a way to stay clear, with enough fuel to use it. <span class="src">AWH 27 · AIM 7-1</span></p>
<details class="worked"><summary>Why does FAA Figure 15 also show <code>PROB40</code> and <code>BECMG</code>?</summary><p>That figure includes older example groups. Read <code>PROB40</code> as a 40% chance, and <code>BECMG</code> as a change during the stated period. The NWS uses <code>PROB30</code> for probability and excludes <code>BECMG</code>. You may encounter the other groups in international or military forecasts. <span class="src">AIM 7-1 · AWH 27</span></p></details>`,
      viz: [{ type: "metar", opts: { kind: "taf", kinds: ["taf"] } }, { type: "experiment", opts: { id: "timing" } }],
      kdr: { k: "An FM group replaces the prevailing forecast. TEMPO changes only the elements it lists.", d: "On day 11 the TAF shows 10006KT P6SM SCT020 TEMPO 1112/1114 3SM BR BKN008 FM111500 16012G22KT P6SM SCT040 BKN090. Brief the wind at 13Z and 15Z.", r: "A temporary drop in visibility can cover your whole approach. Check every group that overlaps your arrival.", codes: ["PA.I.C.K2c"] } },
    { id: "fb", label: "Winds aloft · AWH 27 · PHAK 13", title: "Winds aloft forecast",
      body: `<p><strong>Get your [[winds aloft]] from a forecast map or from Flight Service.</strong> The wind at cruise altitude sets your heading, groundspeed and fuel burn. The temperature tells you how well the airplane will perform and where ice could form. The old coded text table, the FB forecast, ended in November 2026. <span class="src">Aviation Weather Center · AWH 27.2 · PHAK 11, 16</span></p>
<h3>Where to get winds and temperatures aloft</h3>
<ul><li><strong>Forecast map.</strong> Open the <a href="https://aviationweather.gov/gfa/#winds" target="_blank" rel="noopener">Winds</a> and <strong>Temperature</strong> views in Graphical Forecasts for Aviation ([[GFA]]) on the Aviation Weather Center site. This is the source the weather service recommends.</li>
<li><strong>Flight Service.</strong> A standard briefing includes winds aloft for your planned altitude. The briefer estimates values between forecast levels. Ask for temperatures aloft, which come on request. You can also self-brief at 1800wxbrief.com. <span class="src">AIM 7-1-5 · FAA Flight Service</span></li>
<li><strong>Planning software.</strong> Flight planning apps import winds and temperatures from computer weather models. Two apps using different models can disagree, so leave a margin in your fuel plan. <span class="src">AWH 27.2</span></li></ul>
<h3>Read the forecast map</h3>
<p><strong>Set the altitude and the time first.</strong> The level slider steps every 3,000 ft above sea level up to 30,000 ft. It counts in hundreds of feet, so <code>090</code> means 9,000 ft MSL. Move the time slider to the hour you’ll be on that leg. Hourly forecasts reach about 18 hours ahead, and the extended range reaches four days. <span class="src">AWC GFA Help</span></p>
<p>The <code>Max</code> setting shows the strongest wind at any altitude over each point. That can be the jet stream far above you. Select the level nearest your cruise altitude before you write down a wind.</p>
<p>Color shows wind speed. Each <a href="/lesson/gl7/press">wind barb</a> has a shaft that points toward where the wind comes from. Add 10 kt for each full barb, 5 kt for a half barb and 50 kt for a pennant. Zoom in for more barbs along your route. On the temperature view, read the units in the legend, because the map can display Celsius or Fahrenheit. <span class="src">AWC GFA Help</span></p>
<h3>Put the numbers to work</h3>
<p><strong>Compare the wind with your true course.</strong> Forecast winds aloft give the direction the wind blows from, in degrees true, with speed in knots. Suppose the 9,000 ft forecast is from 230° true at 21 kt. On a course of 230° true it’s a direct headwind. At 110 kt true airspeed you make 89 kt over the ground. Turn around to 050° and the same wind pushes you along at 131 kt. If your course is magnetic, convert one of them so both use the same north. <span class="src">AIM 7-1-5 · PHAK 16</span></p>
<p>Flying between two levels? Estimate the wind in between. If the wind is from the west at 16 kt at 6,000 ft and 28 kt at 9,000 ft, plan on about 22 kt at 7,500 ft. Read the forecast again where your route turns or the pattern on the map changes. <span class="src">AIM 7-1-5 · PHAK 16</span></p>
<p><strong>Use the temperature too.</strong> Air warmer than standard lowers performance. Air near or below freezing combined with visible moisture can put ice on the airplane. Find where the forecast crosses 0 °C and keep clear of clouds and precipitation there. <span class="src">PHAK 11, 12</span></p>
<h3>Legacy FB table for the knowledge test</h3>
<p>The National Weather Service stopped issuing the coded FB table for the contiguous U.S., Alaska and Hawaii on November 3, 2026. The ACS still names it, and the FAA is phasing it out of knowledge tests during the first quarter of 2027. Learn to decode it for the test and use a current source for flight planning. <span class="src">ACS PA.I.C.K2e · Aviation Weather Center</span></p>
<p>The header gives a <code>VALID</code> time and a <code>FOR USE</code> interval. Find the station row and follow it to the altitude column. Blank slots hold their place. Skipping one gives you the wind for the wrong altitude.</p>
<p>Read <code>2321-04</code> in pairs. The wind is from <strong>230° true</strong> at 21 kt and the temperature is −4 °C. <span class="src">AWH 27.2</span></p>
<ul><li>Read <code>9900</code> as light and variable, under 5 kt. Look for this code before applying the high-speed rule.</li>
<li>If the first pair is 51–86, subtract 50 and multiply by 10 for degrees true. Add 100 to the speed. <code>731960</code> gives 230° at 119 kt and −60 °C. Above 24,000 ft the minus sign is left off. A decoded 199 kt means 199 kt or more.</li>
<li>The table omits wind for levels within 1,500 ft of the station elevation and temperature within 2,500 ft. The 3,000 ft column has no temperature. At Amarillo the 6,000 ft level is about 2,400 ft above the station, so you get the wind alone.</li></ul>
<p>The practice decoder uses separate samples from FAA Figure 17 and the Aviation Weather Handbook. <span class="src">PHAK 13 · AWH 27.2</span></p>`,
      viz: { type: "metar", after: "end", opts: { kind: "fb", kinds: ["fb"] } },
      kdr: { k: "Get winds aloft from the GFA map or Flight Service. Directions are true, so compare them with your true course.", d: "The forecast wind is from 230° true at 21 kt. Sketch it beside a course of 230° true, then reverse the course.", r: "The Max setting on the wind map can show a jet stream wind far above your altitude. Set the level and time first.", codes: ["PA.I.C.K2e"] } },
    { id: "adv", label: "Inflight advisories · PHAK 13; AWH 26", title: "Will the hazard reach your route?",
      body: `<p>Check <strong>where, when and how high</strong>. If a 6,500 ft route is outside an advisory at 15Z but inside at 18Z, how would you plan for a 17Z crossing?</p>
<p>In the lower 48, the [[G-AIRMET]] replaced the old text [[AIRMET]]. Compare the forecast times on either side of your crossing. <strong>Plan for the hazard between snapshots</strong> if it appears at either end, unless more specific timing is given. Forecast times are at most three hours apart. Look for extra snapshots in the first six hours. A new set comes out every six hours, with updates as needed. <span class="src">AWH 26 · NWS SCN 24-92</span></p>
<ul><li><strong>[[Sierra|AIRMET Sierra]]</strong> flags IFR conditions or widespread mountain obscuration. Both airports could be clear while a ridge between them disappears in cloud.</li>
<li><strong>[[Tango|AIRMET Tango]]</strong> covers moderate turbulence, strong sustained surface winds and nonconvective low-level wind shear. Check for a mountain wave on the lee side of a range. A light trainer can get a much rougher ride than a jet in the same air. Look for a recent [[PIREP]] from a similar airplane at your altitude. <span class="src">NWS SCN 26-17</span></li>
<li><strong>[[Zulu|AIRMET Zulu]]</strong> shows moderate icing and freezing levels. Check for moisture as well as temperature.</li></ul>
<h3>What if the hazard is more severe?</h3>
<p>A domestic nonconvective [[SIGMET]] in the lower 48 can warn of severe icing, severe or extreme turbulence, volcanic ash, or widespread dust or sand cutting surface visibility below three miles. Check the stated times. These can be valid for up to four hours. <span class="src">AIM 7-1 · AWH 26</span></p>
<p>A [[Convective SIGMET]] covers dangerous thunderstorms, including qualifying lines, areas, embedded or severe storms. Assume severe or greater turbulence, severe icing and low-level wind shear. Plan to stay <strong>at least 20 NM from each storm</strong>, even without an advisory. Allow more room for growth, movement and delays in the radar picture. If you can’t keep that margin, wait or divert. <span class="src">AC 91-92 §8.2 · AIM 7-1-27</span></p>
<p><strong>Read the expiration.</strong> A 1355Z bulletin says <code>VALID UNTIL 1455Z</code>. You expect to reach the area at 1500Z. Would you count on the storms ending in time? Plan a detour or delay now and check for updates.</p>
<p>U.S. Convective SIGMETs cover up to <strong>one hour</strong>. Routine bulletins come at 55 past the hour. Special bulletins can come sooner. Since December 2026, the bulletin points to other NWS products for the longer outlook. <span class="src">NWS SCN 26-85 · Aviation Weather Center</span></p>
<p>Also check for a [[Center Weather Advisory|CWA]]. It can flag a developing hazard or refine an existing warning for up to two hours. A small area can still cover your whole route. <span class="src">AWH 26</span></p>`,
      viz: [{ type: "worked", opts: { example: "gl8/adv" } }, { type: "storm-time" }],
      kdr: { k: "Between G-AIRMET forecasts, plan for hazards shown on either map along your route unless more precise timing is given.", d: "Moderate turbulence is forecast west of the ridge at 15Z and over it at 18Z. How would you plan for a 17Z crossing?", r: "A Convective SIGMET can expire while storms still block the route. Check the next bulletin and current reports.", codes: ["PA.I.C.K2g", "PA.I.C.K2d", "PA.I.C.R1c"] } },
    { id: "pirep", label: "PIREPs and in-cockpit weather · PHAK 13", title: "PIREPs: pilot weather reports",
      body: `<p>You’re considering a 5,000 ft crossing. A nearby pilot report ([[PIREP]]) includes <code>/OV ABC090020 /TM 1645 /FL065 /TP C172</code>, <code>/WX FV05SM HZ</code> and <code>/TB LGT-MOD 040-060</code>. Should you ignore it because that’s 1,500 ft higher? Find the <code>/TB</code> group before you decide.</p>
<p>Locate <code>/OV</code> for position, <code>/TM</code> for encounter time, <code>/FL</code> for the altitude where the pilot first met the reported weather and <code>/TP</code> for aircraft type. Start at the ground radio station ([[VOR]]) marked <code>ABC</code>. Trace the line going east from the station. That direction, <code>090</code> degrees magnetic, names the [[radial]]. The last three digits, <code>020</code>, put the pilot 20 nautical miles along it. The airplane could be heading any direction.</p>
<p>At 1645 UTC this descending Skyhawk first met haze at 6,500 ft MSL, with 5 statute miles of flight visibility. <code>/FL065</code> records that first encounter, even if the call came later and lower. Each layer below it carries its own heights. The <strong>turbulence layer</strong> runs from 4,000 to 6,000 ft MSL, right through your planned altitude. Other reports can give a position relative to an airport or along a route. <span class="src">AWH 24.5</span></p>
<p>Compare the bases too. In this report, <code>/SK BKN035-TOP055</code> puts the broken layer between 3,500 and 5,500 ft MSL. A nearby METAR gives heights above the station. Check the terrain and your way out before you commit to a crossing.</p>
<h3>What would help the next pilot?</h3>
<p>You can report turbulence from a light airplane. Include the type. A Cessna 172 and a transport jet may experience the same air differently. Tell ATC or Flight Service what happened in plain language. Try this separate example. “Ten miles west of Summit at 1630 Zulu, Skyhawk, moderate turbulence between four and six thousand on descent.” Add how long it lasted and what it did to the airplane. Even a smooth ride in an area of forecast turbulence is worth reporting.</p>
<p><code>UA</code> marks a [[routine pilot report]]. <code>UUA</code> flags an [[urgent pilot report]], for instance severe turbulence, severe icing, hail or volcanic ash. For low-level wind shear within 2,000 ft of the surface, report the airspeed change if known. Flight Service treats that wind shear report as urgent if the airspeed fluctuates by at least 10 kt or you can’t give a value. Fly the airplane first and report promptly when able. <span class="src">AIM 7-1-18 · FAA JO 7110.10, Ch 8 · AWH 24</span></p>
<p>Cross-check reports with your briefing. Cockpit NEXRAD can lag behind a storm. Use it to <a href="/lesson/gl8/sources">plan a wide detour</a> early. <span class="src">AIM 7-1-9</span></p>`,
      kdr: { k: "A PIREP’s /FL gives the altitude where the weather was first met. Read /TB for the heights of a turbulence layer.", d: "Your Skyhawk met moderate turbulence on descent through 6,000 to 4,000 ft MSL, 10 NM west of Summit at 1630Z. Give a short pilot report.", r: "A jet’s smooth ride can be misleading in a trainer. Check aircraft type as well as time and altitude.", codes: ["PA.I.C.K4", "PA.I.C.R2a", "PA.I.C.K2a", "PA.I.C.R2c"] },
      viz: { type: "metar", opts: { kind: "pirep", kinds: ["pirep"] } } },
    { id: "scn", label: "Flight decisions", title: "When the forecast changes",
      body: `<p>In each situation, name the cue that would make you change course or delay. Choose an action. Then compare it with the next report or the view outside. Would you still make the same call?</p>`,
      viz: { type: "scenario", opts: { set: "gl8" } },
      kdr: { k: "Pick a backup airport and decide what weather change would send you there while the route is still clear.", d: "Sketch a thin, even fog layer over a runway. Which view passes through more fog, overhead or on final?", r: "Waiting for a better report can use up the fuel you need to reach a clear airport.", codes: ["PA.I.C.R1", "PA.VI.C.R3"] } },
  ],
};

export const reasoning = {
  "outlook": {
    question: "Your detour stays outside all the numbered severe weather areas on the outlook. Could you still encounter thunderstorms along the route?",
    why: "The outlook ranks the risk of severe weather across a region over many hours. Even a thunderstorm below those thresholds can make the airport unusable.",
    change: "Your friend sees 15% on a Day 1 hail probability chart. Does that limit the affected part of your route to 15%?",
    answer: "No. It means a 15% chance of severe hail within 25 statute miles of a point during the forecast period. Trace the entire route, check the discussion and update before flying.",
    find: "SPC outlook, severe weather risk, general thunderstorms, 25 miles, route around storms, TSRA",
    source: "AWH 27.17.1 · NWSI 10-512 §§2–3 · AIM 7-1-27",
  },
  "gfa": {
    question: "At 18Z both airports show VFR. How can the pass between them still be in cloud?",
    why: "The pass rises to 6,000 ft MSL. Over the pass the forecast cloud layer starts at 5,500 ft MSL. Both airports can be clear of that layer while the terrain on your route reaches into it.",
    change: "You’ll cross a 6,000 ft MSL pass. The forecast cloud base rises from 5,500 ft MSL at 18Z to 6,600 ft MSL at 20Z. Is that enough to call the later crossing safe?",
    answer: "The projected base has risen to 6,600 ft MSL. That leaves only 600 ft over the pass. You still have to account for cloud clearance, terrain, visibility, wind and space to turn around. Change the plan.",
    find: "cloud base MSL versus AGL, mountain obscuration, terrain clearance, valid time slider, forecast route",
    source: "AWH 27.5 · AWC GFA Help · 14 CFR 91.155",
  },
  "fbcalc": {
    question: "Why does a headwind on the return cost more time than the outbound tailwind saves?",
    why: "Travel time is distance divided by groundspeed. A slower ground leg exposes you to the headwind for longer. The outward and return speed changes are equal, but the time changes are different.",
    change: "You turn north at 110 kt true airspeed. The wind is now directly across the track at 42 kt. Will you still make 110 kt over the ground along that track?",
    answer: "No. Part of your airspeed must cancel sideways drift. Turning about 22° into the wind leaves roughly 102 kt along the intended course.",
    find: "wind correction angle, round trip headwind, crosswind groundspeed, forecast levels, true versus magnetic, tailwind climb tradeoff",
    source: "PHAK 16 · AWH 27.2 · 14 CFR 91.159",
  },
  "catgame": {
    question: "You’ve got 10 statute miles of visibility and scattered clouds at 800 ft. What category would you expect on a weather map? What if those clouds fill more of the sky?",
    why: "The station color uses the ceiling and visibility. Few or scattered clouds leave at least half the sky open and don’t set a ceiling. You still have to avoid the clouds.",
    change: "Your report changes from 10SM SCT008 to 10SM BKN008. Where would the dot move on the color scale?",
    answer: "From green VFR to red IFR. Visibility hasn’t changed, but the broken layer now puts the ceiling at 800 ft AGL. Recheck your route and legal limits before flying.",
    find: "METAR color code, flight category chart, green VFR, marginal VFR, IFR LIFR, BKN, FEW SCT, weather minimums",
    source: "AWH 3.4.2.14 · 14 CFR 91.155",
  },
  "atcwx/2": {
    question: "Heavy rain is just ahead of your airplane. Would your airborne radar show a new storm directly behind that downpour?",
    why: "The near downpour absorbs and scatters energy. Too little gets through to the far storm and back to the receiver. Two very different skies can produce one radar picture.",
    change: "Two storms lie along your radar beam. As rain in the nearer storm eases, a second echo appears behind it. How could that happen without a new storm forming?",
    answer: "Light rain lets more energy pass each way. The second storm was there the whole time. Keep a wide margin around storms even when a display looks blank behind them.",
    find: "attenuation, radar shadow, blocked radar beam, radar blind spot, airborne weather radar, storms hidden by heavy rain",
    source: "AWH 15.2.5, 22.8.1",
  },
  "atcwx": {
    question: "A controller offers a heading, called a vector, through a gap between radar echoes. Could that heading still take you into a cloud?",
    why: "A precipitation echo tells you what reflected radar energy. You still need outside references and cloud clearance. A controller can miss the cloud that blocks your view.",
    change: "An assigned vector is taking you toward a lowering cloud deck. What can you do while the way back is clear?",
    answer: "Tell ATC you’re unable to accept the heading due to weather and request a change or a return. Act early enough to stay in visual conditions. Use emergency authority if necessary.",
    find: "radar separation, intensity unknown, VFR vectors, weather deviation request, controller weather assistance",
    source: "AIM 7-1-12 · 14 CFR 91.123, 91.155",
  },
  "charts": {
    question: "The latest surface analysis places a front west of Airport A. Why check a forecast for the return leg before you leave A for B?",
    why: "A surface analysis is tied to one time. The return crosses the same ground hours later. Movement of the front can put a wind shift or a band of rain between two airports that were both clear on departure.",
    change: "Your prog puts the front west of A until 00Z. At 21Z, A reports a wind shift, falling temperature and rising pressure. Which should you check first?",
    answer: "Look at new reports either side of A and the latest analysis. The front may have arrived early. Update the return plan while you can still stay on the clear side.",
    find: "weather charts, WPC isobars, pressure gradient, front passage, prog chart, SIGWX, time valid, precipitation probability",
    source: "AWH 11, 25, 27",
  },
  "pirep": {
    question: "A descending Skyhawk first meets haze at 6,500 ft and also reports turbulence. You plan to fly at 5,000 ft. Which part of the pilot report tells you whether you’ll cross the rough layer?",
    why: "Read the turbulence group. The report’s main altitude, 6,500 ft MSL, marks where the pilot first met weather. The turbulence group puts light to moderate turbulence between 4,000 and 6,000 ft MSL, including 5,000 ft.",
    change: "Two aircraft report different rides at the same spot. A jet was smooth at 15,000 ft. A Skyhawk at 5,000 ft reports moderate turbulence ten minutes later. You fly a trainer at 5,500 ft. Which carries more weight?",
    answer: "The recent trainer report is closer in altitude, time and aircraft type. Plan for a rough ride in that region and look for safer options. One smooth report higher up cannot resolve the risk below.",
    find: "pilot report decoding,UA UUA,PIREP altitude turbulence,/TB,/FL,pilot report,submit a PIREP,give a PIREP,file a PIREP,make a pilot report,report turbulence",
    source: "AIM 7-1-18 · AWH 24.5",
  },
  "obs": {
    question: "Why compare two satellite images of the same cloud?",
    why: "A visible picture shows reflected sunlight. Infrared gives a temperature clue. Comparing them at the same time can distinguish a bright low deck from very cold high tops. Neither gives a reliable cloud base.",
    change: "After sunset a warm patch appears over a valley on the infrared map. Can you count on seeing the ground?",
    answer: "No. Low clouds or fog may be close to the surface temperature. Compare local observations and pilot reports, account for terrain and keep a way out while conditions are still good.",
    find: "infrared satellite, visible satellite imagery, water vapor, cloud top temperature, radiosonde",
    source: "AWH 24.7",
  },
  "obs/2": {
    question: "Why might two radars disagree about the same shower?",
    why: "Beam height and width grow with range. A distant radar might look over the shower while a nearer one sees it. A ridge can also block the beam.",
    change: "One display shows no echo, yet a nearby station reports a 600 ft ceiling in drizzle. Which observation tells you more about the approach?",
    answer: "The station reports the ceiling directly above the airport. The radar may miss shallow drizzle and cannot measure the ceiling. Check times, coverage, reports and a safe alternative.",
    find: "beam overshoot, weather radar coverage, NEXRAD limitations, terrain blockage",
    source: "AWH 15, 24.6",
  },
  "adv": {
    initial: 1,
    question: "You’re crossing a ridge at 17Z. A graphical weather advisory (G-AIRMET) shows turbulence west of the ridge at 15Z. Why check the 18Z forecast too?",
    why: "An area of turbulence shown over your route at 18Z may already be there at 17Z. Compare the location and altitude on both forecasts. Unless the advisory gives more precise times, plan for the hazard between them.",
    change: "A turbulence advisory covers 5,000 to 12,000 ft MSL. Would simply descending to 4,500 ft solve the problem over a ridge?",
    answer: "No. First check terrain and obstacle margins, clouds, winds, downdrafts, pilot reports and escape options. The forecast boundary gives no promise of smooth air just outside it. Delay or reroute if needed.",
    find: "G-AIRMET snapshots, Sierra Tango Zulu, convective SIGMET validity, center weather advisory, mountain wave",
    source: "AWH 26 · AIM 7-1 · NWS SCN 26-85",
  },
  "adv/2": {
    question: "A Convective SIGMET warns of dangerous thunderstorm activity along your route. It expires at 1455Z. Would a 1500Z crossing put you clear of the storms?",
    why: "The bulletin has an expiration time. The thunderstorms don’t. Check the next advisory and the weather trend. While you’re on the ground, plan how to stay well clear of the whole area or delay the flight.",
    change: "The latest Convective SIGMET leaves your river crossing outside its outline. A pilot just reported a thunderstorm at the crossing. Would you fly direct?",
    answer: "No. A single storm can block the crossing even without an advisory. Stay well clear, get current reports and check the detour. If you can’t keep a wide margin, wait on the ground.",
    find: "Convective SIGMET, VALID UNTIL, 1355Z, 1455Z, 1500Z, routine bulletin, thunderstorm avoidance, delay, detour",
    source: "NWS SCN 26-85 · Aviation Weather Center · AIM 7-1-27 · AC 91-92 §8.2",
  },
  "sources": {
    question: "The radar picture just refreshed on your screen. Did the radar scan that storm just now?",
    why: "The scan, the combined picture and cockpit reception happen at different times. The display can receive a brand-new transmission carrying a return from much earlier.",
    change: "The display age resets to zero when a mosaic is built at 1609Z. The storm was scanned at 1600Z. How old is the radar return at that moment?",
    answer: "It’s already nine minutes old. The cell could have moved or grown since the scan. Compare times, seek current reports and divert well clear before options narrow.",
    find: "mosaic scan delay, 122.2 en route flight service, RCO decommissioned, Flight Service frequency, FIS-B weather latency",
    source: "AIM 4-2-14 · AIM 7-1-9 · NTSB SA-017 · FAA Flight Service",
  },
  "brief/2": {
    question: "It’s 20Z and you plan to depart at 02Z the next day. Is departure still far enough away for an outlook briefing?",
    why: "It’s exactly six hours. Count four hours to midnight, then two more to departure. An outlook briefing fits at six hours or more. It’s for planning, so follow up before you leave.",
    change: "You received a standard briefing earlier, and now your departure is delayed. How do you ask for only the changes?",
    answer: "Request an abbreviated briefing. Give the source and time of your previous briefing, your revised schedule and what you need checked.",
    find: "call Flight Service, outlook briefing, standard and abbreviated briefings, six hours, UTC midnight",
    source: "AIM 7-1-5",
  },
  "brief": {
    question: "The sky is clear now. You plan to be home at 18Z. What in the forecast could keep you from getting back?",
    why: "The forecast warns of mist, 2 miles of visibility and an 800 ft ceiling at times between 17Z and 19Z. Your 18Z return falls inside that window. Decide before leaving where you could wait it out.",
    change: "You need a 3,000 ft ceiling to return at 18Z. A low deck was forecast from 19Z, but a special report at 17Z already shows BKN008. Can you count on getting home ahead of the low clouds?",
    answer: "No. The lower ceiling is already there. Check the latest conditions and forecasts against terrain, legal limits and your own margins. Stay put or choose a suitable alternative if the return won’t work.",
    find: "return flight, VFR not recommended, standard abbreviated outlook briefing, self-brief",
    source: "AIM 7-1-5 · AC 91-92 · 14 CFR 91.103",
  },
  "metar": {
    lessonStart: true,
    initial: {series:"ceiling"},
    question: "A METAR tells you what an airport observed. At Des Moines (KDSM) the ceiling drops from 4,000 to 1,200 ft in an hour. How can that happen when neither layer moves down?",
    why: "At 1253Z, SCT012 means scattered clouds at 1,200 ft. The first broken layer is up at 4,000 ft. At 1353Z, BKN012 tells you the lower layer now covers at least five eighths of the sky. That makes it the ceiling.",
    change: "KDSM reports 10SM BKN012 BKN040 at 1353Z, then 2SM BR SCT012 BKN040 at 1453Z. Has the whole picture improved?",
    answer: "The ceiling improved to 4,000 ft, but the visibility is now poor. Cloud clearance still matters at 1,200 ft. Recheck the complete observation and your plan before relying on one improvement.",
    find: "how to read a METAR, cloud cover, scattered versus broken, low ceiling, visibility limits, wind varies, altimeter, negative temperatures, ceiling with multiple layers, broken layer height",
    source: "AWH 24",
  },
  "taf": {
    question: "You plan to arrive at 13Z on the 11th. The airport forecast includes TEMPO 1112/1114 3SM BR BKN008. What could you encounter at arrival time?",
    why: "The 12Z to 14Z window includes your arrival. The prevailing forecast calls for over 6 statute miles and scattered clouds at 2,000 ft. For a time, you could find 3 miles in mist and a broken ceiling at 800 ft. Plan for both possibilities before heading there.",
    change: "You’ll arrive at 1430Z on day 11. The TAF reads 10006KT P6SM SCT020 TEMPO 1112/1114 3SM BR BKN008 FM111500 16012G22KT P6SM SCT040 BKN090. Which conditions apply?",
    answer: "The 12–14Z temporary window has ended. The first wind still applies until 15Z, so use 100° true at 6 kt, over 6 SM and scattered clouds at 2,000 ft. Check observations and updates too.",
    find: "TAF issue time vs valid time, TAF PROB30, change groups, FM time, forecast at arrival, temporary window, temporary forecast, TEMPO group",
    source: "AWH 27",
  },
  "taf/2": {
    question: "A temporary change mentions rain and cloud but leaves out wind. Which wind applies?",
    why: "TEMPO lists only the elements expected to change. Start with the latest prevailing forecast for the arrival time, then apply the temporary changes on top. A new FM group replaces the prevailing conditions.",
    change: "The TAF reads 24008KT P6SM BKN035 TEMPO 1816/1818 2SM RA BKN008 FM181800 27010KT P6SM SCT040. Arrival slips from 1745Z to 1815Z on the 18th. Does the earlier wind still apply?",
    answer: "The new group starts at 1800Z. Use 270° at 10 kt with visibility over 6 SM and scattered clouds at 4,000 ft. The timed change is a forecast, so confirm it with observations.",
    find: "forecast timing, crossing FM boundary, TAF changes, TEMPO omitted wind",
    source: "AWH 27",
  },
  "fb": {
    question: "You open the winds aloft map to plan a flight at 9,000 ft. Where do you get that forecast today, and what do you set before reading a wind?",
    why: "Use the Winds view in Graphical Forecasts for Aviation (GFA), or ask Flight Service. Set the map to 9,000 ft and to the time you’ll fly. The Max setting shows the strongest wind at any altitude, which can be far above you.",
    change: "Fly two 90 NM legs at 110 kt true airspeed, first into a 21 kt headwind and then with a 21 kt tailwind. Ignoring climb and descent, is that faster or slower than 180 NM in calm air?",
    answer: "Slower. You spend more time fighting the wind than it spends helping you. Allow about 61 minutes out plus 41 back, roughly 102 minutes. In calm air 180 NM at 110 kt takes about 98 minutes. Recalculate the fuel for both legs.",
    find: "winds aloft, winds and temperatures aloft, GFA winds, where to get winds aloft, FB winds aloft discontinued, legacy FB, headwind versus tailwind, 9900, wind forecast, groundspeed time",
    source: "AWC GFA Help · AIM 7-1-5 · PHAK 16",
  },
};
