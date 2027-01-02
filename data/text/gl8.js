// GL8 lesson text
export default {
  sections: [
    { id: "self", label: "Self-briefing · AC 91-92", title: "Conducting a self-briefing",
      body: `<p>The FAA accepts that a self-briefing can satisfy the preflight requirement. Work from the big picture down to details, in the same order a briefer uses, so a showstopper turns up before you spend time on fuel math. <span class="src">AC 91-92 §7 · 14 CFR 91.103</span></p>
<p>Follow one example: a two-hour VFR flight east from A to B, departing 14Z, with personal minimums of a 3,000 ft ceiling and 5 SM.</p>
<h3>Before you open a map</h3>
<p>Write down the route, altitude, departure time and time en route in UTC, plus candidate alternates. Every later step is judged against those times.</p>
<h3>The order</h3>
<ol><li><strong>Adverse conditions.</strong> Scan G-AIRMETs, SIGMETs, flight restrictions and closures. Here the 18Z G-AIRMET shows no turbulence on the route and the 21Z snapshot does, so assume it could begin any time after 18Z, two hours after you land.</li>
<li><strong>Synopsis.</strong> Use the <a href="/lesson/gl8/charts">surface analysis and prog charts</a> to find what is driving the weather. A cold front moving south reaches the route near 18Z. That becomes your deadline.</li>
<li><strong>Current conditions.</strong> Read METARs, radar, satellite and pilot reports at departure, en route and destination. Both fields are clear. You may skip this step if departure is over two hours away.</li>
<li><strong>En route forecast.</strong> Step the <a href="/lesson/gl8/gfa">GFA</a> through climb, cruise and descent at the times you’ll be there.</li>
<li><strong>Destination forecast.</strong> Include the hour before and after arrival. For a 16Z arrival, read 15Z to 17Z. Showers possible from 18Z leave little slack.</li>
<li><strong>Winds aloft.</strong> Interpolate for your altitude. A sharp change along the route often marks a front.</li>
<li><strong>NOTAMs and airspace.</strong> Read airport, special use airspace and [[TFR]] notices, then any ATC delays. B’s crosswind runway is closed. <span class="src">AC 91-92 §7.4</span></li></ol>
<h3>Make the decision</h3>
<p>Compare what you found with your [[personal minimums]], fuel needs and runway performance. The 14Z departure is a go with conditions: a latest takeoff time, an alternate south of the route and a point where you’ll turn around. Slide the same flight to 18Z and several items fail, so it’s a no-go.</p>
<p>If your briefing is an hour old or the weather is questionable, get an abbreviated update just before takeoff. Even a narrow update covers new adverse conditions, changes since the last briefing and new flight restrictions. Call Flight Service when something doesn’t add up. <span class="src">AC 91-92 §7.5, §8.1</span></p>
<h3>Common mistakes</h3>
<ul><li>Reading only the two airport reports. Weather between stations can be worse, especially with a temperature–dew point spread of 3 °C or less.</li>
<li>Checking the forecast for now instead of for the time you’ll arrive.</li>
<li>Relying on cockpit weather for the briefing. FIS-B omits some products and older NOTAMs. <span class="src">AC 91-92 §7.7, §8.2</span></li></ul>`,
      viz: {"type":"skill","opts":{"id":"self-brief"}},
      kdr: {"k":"Brief from hazards and the big picture down to the details for your times.","d":"List the self-briefing steps in order.","r":"Clear reports at both airports can hide poor weather between them.","codes":["PA.I.C.K1","PA.I.C.K2","PA.I.C.R1","PA.I.C.S1"]} },

    { id: "codes", label: "Weather codes · AWH 24", title: "METAR and TAF weather codes",
      body: `<p>Weather groups are built from a small set of two-letter codes in a fixed order: <strong>intensity or proximity, descriptor, phenomenon</strong>. <code>-SHRA</code> is light rain showers and <code>+TSRA</code> is a thunderstorm with heavy rain. The same codes appear in a [[TAF]]. <span class="src">AWH 24.4.3.8</span></p>
<table><tr><th>Part</th><th>Codes</th></tr>
<tr><td>Intensity</td><td><code>-</code> light, no sign moderate, <code>+</code> heavy</td></tr>
<tr><td>Proximity</td><td><code>VC</code> in the vicinity, 5–10 SM away</td></tr>
<tr><td>Descriptor</td><td><code>TS</code> thunderstorm, <code>SH</code> showers, <code>FZ</code> freezing, <code>BL</code> blowing, <code>MI</code> shallow, <code>BC</code> patches</td></tr>
<tr><td>Precipitation</td><td><code>RA</code> rain, <code>DZ</code> drizzle, <code>SN</code> snow, <code>PL</code> ice pellets, <code>GR</code> hail, <code>UP</code> unknown</td></tr>
<tr><td>Obscuration</td><td><code>BR</code> mist, <code>FG</code> fog, <code>HZ</code> haze, <code>FU</code> smoke, <code>DU</code> dust, <code>VA</code> volcanic ash</td></tr>
<tr><td>Other</td><td><code>SQ</code> squall, <code>FC</code> funnel cloud, <code>+FC</code> tornado</td></tr></table>
<p>The intensity sign applies to precipitation. <code>-TSRA</code> is still a thunderstorm. When two kinds fall together, the most dominant comes first, as in <code>RASN</code>.</p>
<h3>Sky, wind and visibility</h3>
<ul><li><code>FEW</code>, <code>SCT</code>, <code>BKN</code> and <code>OVC</code> give cover, followed by height in hundreds of feet above ground. <code>VV</code> is vertical visibility into an obscured sky.</li>
<li><code>CB</code> or <code>TCU</code> after a layer marks cumulonimbus or towering cumulus. A TAF uses only <code>CB</code>.</li>
<li><code>CLR</code> means an automated station saw no layers at or below 12,000 ft. <code>SKC</code> is clear from an observer or in a TAF.</li>
<li><code>00000KT</code> is calm and <code>VRB</code> is variable. <code>180V250</code> gives the swing in direction.</li>
<li><code>M1/4SM</code> is less than a quarter mile. <code>P6SM</code> in a TAF is more than 6. <span class="src">AWH 24.4, 27.4</span></li></ul>
<h3>Remarks</h3>
<p>After <code>RMK</code>, times are usually minutes past the hour.</p>
<ul><li><code>AO2</code>: automated station that tells liquid from frozen precipitation.</li>
<li><code>PK WND 28045/15</code>: peak wind 280° at 45 kt at :15.</li>
<li><code>WSHFT 30 FROPA</code>: wind shift at :30 from a frontal passage.</li>
<li><code>RAB05E30</code>, <code>TSB25</code>: began (B) and ended (E).</li>
<li><code>TS SE MOV NE</code>: storm to the southeast moving northeast. <code>LTG DSNT W</code> is lightning beyond 10 SM.</li>
<li><code>CIG 005V010</code>: ceiling varying from 500 to 1,000 ft.</li>
<li><code>PRESFR</code>, <code>PRESRR</code>: pressure falling or rising rapidly.</li>
<li><code>SLP132</code>: sea-level pressure 1,013.2 mb. <span class="src">AWH 24.4.3.13</span></li></ul>
<h3>Codes specific to forecasts</h3>
<p><code>FM</code> starts a new period, <code>TEMPO</code> marks brief fluctuations and <code>PROB30</code> a 30 percent chance. <code>WS</code> is low-level wind shear and <code>NSW</code> means significant weather ends. The <a href="/lesson/gl8/taf">TAF lesson</a> covers how to use them.</p>
<p><strong>Common misreads.</strong> <code>BR</code> is mist and <code>FU</code> is smoke. <code>M</code> means minus before a temperature but “less than” before visibility. <code>BKN009</code> is 900 ft, so count the zeros. And stopping at <code>RMK</code> can hide a storm moving toward the field.</p>`,
      viz: {"type":"skill","opts":{"id":"wx-codes"}},
      kdr: {"k":"Read a weather group as intensity, descriptor, then phenomenon.","d":"Decode -FZDZ and RMK TSB20.","r":"A minus sign before TSRA describes light rain on a real thunderstorm.","codes":["PA.I.C.K2a","PA.I.C.K2c"]} },





    { id: "brief", label: "Briefings · PHAK 13", title: "Weather briefings",
      body: `<p>A briefing pulls the products in this unit into one decision. Here you leave at 16Z on the 12th and return at 18Z. Home forecasts <code>TEMPO 1217/1219 2SM BR BKN008</code>: mist, 2 SM and an 800 ft ceiling at times between 17Z and 19Z.</p>
<p>A pilot can self-brief or get help from Flight Service. Either way, you must gather all available information for the flight: weather, notices, restrictions, runway data, fuel and alternatives. The <a href="/lesson/gl8/self">self-briefing lesson</a> walks through one. <span class="src">14 CFR 91.103 · AC 91-92</span></p>
<ul><li><strong>[[Outlook briefing]].</strong> For planning six or more hours ahead. Get a standard or abbreviated briefing closer to departure.</li>
<li><strong>[[Standard briefing]].</strong> For an upcoming flight when you have no earlier information. Adverse conditions, including airport closures, come early, along with any VFR warning and the [[synopsis|Synopsis]]. Current conditions, forecasts, winds aloft and NOTAMs follow.</li>
<li><strong>[[Abbreviated briefing]].</strong> To update earlier information or fill a specific gap. Give the source and time of the information you have and say what you need.</li></ul>
<p><strong>Ask for what the briefer leaves out.</strong> Current conditions are omitted when departure is more than two hours away. Temperatures aloft and notices for military operations areas and training routes come on request. <span class="src">AIM 7-1-5</span></p>
<p>“[[VFR flight not recommended]]” is advice, and the decision is yours. Ask which conditions led to it and weigh them against legal limits, your instructor’s restrictions and your own margins. <span class="src">AIM 7-1 · 14 CFR 61.89</span></p>
<p><strong>Tell the briefer what you’re planning.</strong> Include your aircraft identification and type, flight rules, departure point and time, route, altitude, destination and estimated time en route. Try asking, “The front is moving toward home. If we arrive an hour late, where could the ceiling come down first?”</p>
<p>The synopsis explains the weather system driving the change. If observations show the front running early, move your decision point earlier. <span class="src">PHAK 13 · AIM 7-1-5</span></p>`,
      viz: [{ type: "worked", opts: { example: "gl8/brief" } }, { type: "briefing-time" }],
      kdr: { k: "An abbreviated briefing updates an earlier one. Give Flight Service the source and time of your earlier information.", d: "Your return slips an hour as a front approaches. Ask the briefer one question that could change your plan.", r: "Sunshine at takeoff can hide a problem on the way home. Check both legs before leaving.", codes: ["PA.I.C.K1", "PA.I.C.K2"] } },
    { id: "metar", label: "METAR · PHAK 13", title: "Reading a METAR",
      body: `<p><strong>Right airport, right time?</strong> A routine aviation weather report ([[METAR]]) describes an observation at one station. Find the station first. Then split <code>121653Z</code> into the 12th at 1653 [[UTC]]. If a newer special report ([[SPECI]]) shows a change, use it.</p>
<p>Read in groups. In a U.S. report, read the wind direction in degrees true and speed in knots. Then look for visibility in statute miles, any significant [[present weather]], cloud cover, temperature and dew point in °C, altimeter setting and remarks. <span class="src">AWH 24</span></p>`,
      viz: { type: "metar", opts: { kind: "metar", kinds: ["metar", "metar2"] } },
      body2: `<p><strong>Read a full report.</strong> The practice observation starts <code>METAR KDSM 121653Z</code>. At Des Moines, <code>BKN012 OVC030</code> puts the ceiling 1,200 ft above the field with overcast at 3,000 ft. <code>14012G20KT</code> gives wind from 140° true at 12 kt, gusting to 20. <code>3SM -RA BR</code> gives 3 statute miles in light rain and mist. <code>17/16</code> is only a 1 °C spread. <code>A2978</code> sets the altimeter to 29.78 inHg.</p>
<p>The <a href="/lesson/gl8/codes">next lesson</a> decodes the full set of weather, sky and remarks codes.</p>
<p><strong>Read the [[cloud cover]].</strong> The digits give hundreds of feet above the station, and the lowest broken or overcast layer sets the <a href="/lesson/gl7/cloud">ceiling</a>. In <code>FEW008 SCT015 BKN028 OVC060</code> that’s 2,800 ft. Add field elevation to compare with your altimeter: at a 1,200 ft field the base is near 4,000 ft MSL. <code>VV002</code> gives 200 ft of [[vertical visibility]] into an obscuration, an indefinite ceiling. <span class="src">AWH 24</span></p>
<details class="worked"><summary>How much of the sky can an automatic station see?</summary><p>An [[ASOS]] has a cloud height sensor. An [[AWOS]] A reports only an altimeter setting. A broadcast that gives no cloud information can’t tell you the sky is clear. <span class="src">AIM 7-1-10 · AC 150/5220-16E</span></p><p><code>CLR</code> means the station detected no layers through 12,000 ft AGL. Clouds can be higher, or nearby but away from the sensor. <code>SKC</code> is a human observer’s clear sky report.</p><p><code>AUTO</code> after the time means the report was fully automatic. <code>COR</code> flags a correction. Look after <code>RMK</code> for <code>AO2</code> if the station can distinguish liquid from frozen precipitation, or <code>AO1</code> if it can’t. A station with that sensor can still have an observer. <span class="src">AWH 24</span></p></details>
<details class="worked"><summary>Read the smaller groups in FAA Figure 12</summary><p><code>RAB35</code> means rain began at 35 minutes past the hour. <code>RAE45</code> would mean it ended at minute 45. A group like <code>R04/2200FT</code> means 2,200 ft of [[runway visual range|RVR]] on Runway 04. Older examples may omit the final <code>FT</code>.</p><p>Watch placement. A leading <code>M</code> in <code>M02/M05</code> means minus. A leading plus or minus before <code>TSRA</code> tells you how hard it’s raining in a thunderstorm. Keep clear even if the rain is light. <span class="src">AWH 24 · AIM 7-1</span></p></details>`,
      kdr: { k: "The lowest broken or overcast layer sets the ceiling. If the sky is obscured, look for vertical visibility.", d: "Read FEW008 SCT015 BKN028 OVC060 aloud. Give the lowest base and the ceiling in feet above the field.", r: "A newer SPECI can undo an hourly METAR’s good news. Check the station and observation time.", codes: ["PA.I.C.K2a", "PA.I.C.R2b"] } },
    { id: "taf", label: "TAF · PHAK 13", title: "Reading a TAF",
      body: `<p><strong>Start with your arrival time in UTC.</strong> A terminal aerodrome forecast ([[TAF]]) covers 5 statute miles around the center of an airport’s runway complex for 24 or 30 hours. Scheduled TAFs are issued four times a day, and <code>AMD</code> marks an amendment.</p>
<p>The issue time ends in Z. Read the day-hour pairs in <code>1112/1212</code> as 12Z on day 11 through 12Z on day 12. An ending hour of 24 means midnight at the <em>end</em> of that day.</p>
<p><strong>Find the prevailing conditions.</strong> Start with the first wind group. Each <code>FM</code> replaces the prevailing forecast at a particular minute. <code>FM111500</code> starts at 1500Z on the 11th. <code>P6SM</code> means visibility over 6 statute miles. Read the same cloud heights as a METAR. <code>CB</code> marks cumulonimbus. <span class="src">AWH 27</span></p>
<p><strong>Check what could overlap.</strong> In a National Weather Service (NWS) forecast, <code>TEMPO</code> warns of short changes, each up to one hour, together covering less than half the window. If the group lists rain and clouds but leaves out wind, keep the prevailing wind. Even a brief drop in visibility could cover your whole approach.</p>
<p>For example, <code>10006KT P6SM SCT020 TEMPO 1112/1114 3SM BR BKN008</code> gives a prevailing wind from 100° true at 6 kt, over 6 SM and scattered clouds at 2,000 ft. From 12Z to 14Z on the 11th, allow for temporary mist, 3 SM and an 800 ft ceiling. The wind stays the same. At <code>FM111500 16012G22KT P6SM SCT040 BKN090</code> the new wind is from 160° true at 12 kt gusting to 22.</p>
<p><code>PROB30 1202/1205 3SM TSRA BKN030CB</code> means a 30% chance of the listed thunderstorm conditions from 02Z to 05Z on day 12. It gives no duration. Plan a way to stay clear, with enough fuel to use it. A <code>WS</code> group forecasts <a href="/lesson/gl7/llws">low-level wind shear</a>. <span class="src">AWH 27 · AIM 7-1</span></p>
<p><strong>No TAF at your airport?</strong> Use the GFA map for that spot. [[LAMP]] guidance also gives computer-generated forecasts for over 2,000 stations. The Aviation Forecast Discussion explains the reasoning behind a forecaster’s TAFs. <span class="src">AWH 27.16, 27.19</span></p>
<details class="worked"><summary>Why does FAA Figure 15 also show <code>PROB40</code> and <code>BECMG</code>?</summary><p>That figure includes older example groups. Read <code>PROB40</code> as a 40% chance, and <code>BECMG</code> as a change during the stated period. The NWS uses <code>PROB30</code> for probability and excludes <code>BECMG</code>. You may encounter the other groups in international or military forecasts. <span class="src">AIM 7-1 · AWH 27</span></p></details>`,
      viz: [{ type: "metar", opts: { kind: "taf", kinds: ["taf"] } }, { type: "experiment", opts: { id: "timing" } }],
      kdr: { k: "An FM group replaces the prevailing forecast. TEMPO changes only the elements it lists.", d: "On day 11 the TAF shows 10006KT P6SM SCT020 TEMPO 1112/1114 3SM BR BKN008 FM111500 16012G22KT P6SM SCT040 BKN090. Brief the wind at 13Z and 15Z.", r: "A temporary drop in visibility can cover your whole approach. Check every group that overlaps your arrival.", codes: ["PA.I.C.K2c"] } },
    { id: "fb", readFirst: true, label: "Winds aloft · AWH 27 · PHAK 13", title: "Winds aloft forecast",
      body: `<p><strong>Get your [[winds aloft]] from the [[GFA]] forecast map or from planning software that imports model winds.</strong> The wind at cruise altitude sets your heading, groundspeed and fuel burn. The temperature tells you how well the airplane will perform and where ice could form. The old coded text table, the FB forecast, ended in November 2026. <span class="src">Aviation Weather Center · AWH 27.2 · PHAK 11, 16</span></p>
<h3>Where to get winds and temperatures aloft</h3>
<ul><li><strong>Forecast map.</strong> Open the <a href="https://aviationweather.gov/gfa/#winds" target="_blank" rel="noopener">Winds</a> and <strong>Temperature</strong> views in Graphical Forecasts for Aviation (GFA) on the Aviation Weather Center site. This is the source the weather service recommends.</li>
<li><strong>Flight Service.</strong> The AIM lists winds aloft in a standard briefing, interpolated for your altitude, with temperatures on request. Since the FB table ended, Flight Service directs pilots to the GFA Winds view, so get your winds there and ask a specialist if you have questions. <span class="src">AIM 7-1-5 · FAA Flight Service</span></li>
<li><strong>Planning software.</strong> Flight planning apps import winds and temperatures from computer weather models. Two apps using different models can disagree, so leave a margin in your fuel plan. <span class="src">AWH 27.2</span></li></ul>
<h3>Read the forecast map</h3>
<p><strong>Set the altitude and the time first.</strong> The level slider steps every 3,000 ft above sea level up to 30,000 ft. It counts in hundreds of feet, so <code>090</code> means 9,000 ft MSL. Move the time slider to the hour you’ll be on that leg. Hourly forecasts reach about 18 hours ahead, and the extended range reaches four days. <span class="src">AWC GFA Help</span></p>
<p>The <code>Max</code> setting shows the strongest wind at any altitude over each point. That can be the jet stream far above you. Select the level nearest your cruise altitude before you write down a wind.</p>
<p>Color shows wind speed. Each <a href="/lesson/gl7/press">wind barb</a> has a shaft that points toward where the wind comes from. Add 10 kt for each full barb, 5 kt for a half barb and 50 kt for a pennant. Zoom in for more barbs along your route. On the temperature view, read the units in the legend, because the map can display Celsius or Fahrenheit. <span class="src">AWC GFA Help</span></p>
<h3>Put the numbers to work</h3>
<p><strong>Compare the wind with your true course.</strong> Forecast winds aloft give the direction the wind blows from, in degrees true, with speed in knots. Suppose the 9,000 ft forecast is from 230° true at 21 kt. On a course of 230° true it’s a direct headwind. At 110 kt true airspeed you make 89 kt over the ground. Turn around to 050° and the same wind pushes you along at 131 kt. If your course is magnetic, convert one of them so both use the same north. <span class="src">AIM 7-1-5 · PHAK 16</span></p>
<p>Read the forecast again where your route turns or the pattern on the map changes. The <a href="/lesson/gl8/fbcalc">next lesson</a> covers flying between two levels. <span class="src">PHAK 16</span></p>
<p><strong>Use the temperature too.</strong> Air warmer than standard lowers performance. Air near or below freezing combined with visible moisture can put ice on the airplane. Find the <a href="/lesson/gl7/ice">freezing level</a> and keep clear of clouds and precipitation there. <span class="src">PHAK 11, 12</span></p>
<h3>Legacy FB table for the knowledge test</h3>
<p>The National Weather Service stopped issuing the coded FB table for the contiguous U.S., Alaska and Hawaii on November 3, 2026. The ACS still names it, and the FAA is phasing it out of knowledge tests during the first quarter of 2027. Learn to decode it for the test and use a current source for flight planning. <span class="src">NWS SCN 26-47 · FAA ATCA Dec 2026 · ACS PA.I.C.K2e</span></p>
<p>The header gives a <code>VALID</code> time and a <code>FOR USE</code> interval. Find the station row and follow it to the altitude column. Blank slots hold their place. Skipping one gives you the wind for the wrong altitude.</p>
<p>Read <code>2321-04</code> in pairs. The wind is from <strong>230° true</strong> at 21 kt and the temperature is −4 °C. <span class="src">AWH 27.2</span></p>
<ul><li>Read <code>9900</code> as light and variable, under 5 kt. Look for this code before applying the high-speed rule.</li>
<li>If the first pair is 51–86, subtract 50 and multiply by 10 for degrees true. Add 100 to the speed. <code>731960</code> gives 230° at 119 kt and −60 °C. Above 24,000 ft the minus sign is left off. A decoded 199 kt means 199 kt or more.</li>
<li>The table omits wind for levels within 1,500 ft of the station elevation and temperature within 2,500 ft. The 3,000 ft column has no temperature. At Amarillo the 6,000 ft level is about 2,400 ft above the station, so you get the wind alone.</li></ul>
<p>The decoder below uses separate samples from FAA Figure 17 and the Aviation Weather Handbook. <span class="src">PHAK 13 · AWH 27.2</span></p>`,
      viz: { type: "metar", opts: { kind: "fb", kinds: ["fb"] } },
      kdr: { k: "Get winds aloft from the GFA map or planning software. Directions are true, so compare them with your true course.", d: "The forecast wind is from 230° true at 21 kt. Sketch it beside a course of 230° true, then reverse the course.", r: "The Max setting on the wind map can show a jet stream wind far above your altitude. Set the level and time first.", codes: ["PA.I.C.K2e"] } },
    { id: "adv", label: "Inflight advisories · PHAK 13; AWH 26", title: "AIRMETs, SIGMETs and other advisories",
      body: `<p>Match every advisory to your route in <strong>place, time and altitude</strong>. In the lower 48, the graphical [[G-AIRMET]] replaced the old text [[AIRMET]]. It gives snapshots up to 12 hours ahead, at most three hours apart, issued every six hours and updated as needed. <strong>Plan for the hazard between snapshots</strong> if it appears at either end, unless more specific timing is given. <span class="src">AWH 26 · NWS SCN 24-92</span></p>
<ul><li><strong>[[Sierra|AIRMET Sierra]]</strong> flags IFR conditions or widespread mountain obscuration. Both airports could be clear while a ridge between them disappears in cloud.</li>
<li><strong>[[Tango|AIRMET Tango]]</strong> covers moderate turbulence, sustained surface winds over 30 kt and nonconvective low-level wind shear. It can flag mountain wave turbulence. A light trainer gets a rougher ride than a jet in the same air. <span class="src">NWS SCN 26-17</span></li>
<li><strong>[[Zulu|AIRMET Zulu]]</strong> shows moderate icing and freezing levels, including areas with more than one freezing level.</li></ul>
<h3>SIGMETs</h3>
<p>A domestic nonconvective [[SIGMET]] in the lower 48 can warn of severe icing, severe or extreme turbulence, volcanic ash, or widespread dust or sand cutting surface visibility below three miles. These can be valid for up to four hours. <span class="src">AIM 7-1 · AWH 26</span></p>
<p>A [[Convective SIGMET]] covers dangerous thunderstorms, including qualifying lines, areas, embedded or severe storms. Assume severe or greater turbulence, severe icing and low-level wind shear. Keep the usual <a href="/lesson/gl7/ts"><strong>20 NM</strong> from each storm</a>, with or without an advisory. <span class="src">AC 91-92 §8.2 · AIM 7-1-27</span></p>
<p><strong>Read the expiration.</strong> U.S. Convective SIGMETs last up to <strong>one hour</strong>. Routine bulletins come at 55 past the hour, and specials can come sooner. The outline shows where storms were at issue time, so fast storms can leave it within the hour. Storms often outlast the bulletin. For the hours beyond it, use the Storm Prediction Center outlooks or the GFA thunderstorm forecast. <span class="src">NWS SCN 26-85 · AWH 26.2.4.2 · Aviation Weather Center</span></p>
<p>A [[Center Weather Advisory|CWA]] can flag a developing hazard or refine an existing warning for up to two hours. <span class="src">AWH 26</span></p>
<p>Older guides mention a text area forecast. In the lower 48 the GFA replaced it for weather along the route. <span class="src">AWH 27.6</span></p>`,
      viz: [{ type: "worked", opts: { example: "gl8/adv" } }, { type: "storm-time" }],
      kdr: { k: "Between G-AIRMET forecasts, plan for hazards shown on either map along your route unless more precise timing is given.", d: "Moderate turbulence is forecast west of the ridge at 15Z and over it at 18Z. How would you plan for a 17Z crossing?", r: "A Convective SIGMET can expire while storms still block the route. Check the next bulletin and current reports.", codes: ["PA.I.C.K2g", "PA.I.C.K2d", "PA.I.C.R1c"] } },
    { id: "pirep", label: "Pilot reports · PHAK 13", title: "Pilot weather reports (PIREPs)",
      body: `<p>You plan to cross at 5,000 ft. A nearby pilot report ([[PIREP]]) includes <code>/OV ABC090020 /TM 1645 /FL065 /TP C172</code>, <code>/WX FV05SM HZ</code> and <code>/TB LGT-MOD 040-060</code>.</p>
<p>Locate <code>/OV</code> for position, <code>/TM</code> for encounter time, <code>/FL</code> for the altitude where the pilot first met the reported weather and <code>/TP</code> for aircraft type. Start at the ground radio station ([[VOR]]) marked <code>ABC</code>. Trace the line going east from the station. That direction, <code>090</code> degrees magnetic, names the [[radial]]. The last three digits, <code>020</code>, put the pilot 20 nautical miles along it. The airplane could be heading any direction.</p>
<p>At 1645 UTC this descending Skyhawk first met haze at 6,500 ft MSL, with 5 statute miles of flight visibility. <code>/FL065</code> records that first encounter, even if the call came later and lower. Each layer below it carries its own heights. The <strong>turbulence layer</strong> runs from 4,000 to 6,000 ft MSL, right through your planned altitude. Other reports can give a position relative to an airport or along a route. <span class="src">AWH 24.5</span></p>
<p>All PIREP heights are MSL, unlike METAR heights above the station. <code>/SK BKN035-TOP055</code> puts the broken layer between 3,500 and 5,500 ft MSL. <code>/TA 08</code> is 8 °C, <code>/IC NEG</code> means no icing, and <code>/WV 27025KT</code> is wind from 270° <em>magnetic</em> at 25 kt.</p>
<table><tr><th>Turbulence</th><th>What it feels like</th></tr>
<tr><td>Light (<code>LGT</code>)</td><td>Slight, erratic changes in altitude or attitude</td></tr>
<tr><td>Moderate (<code>MOD</code>)</td><td>Stronger changes and varying airspeed, airplane stays in control</td></tr>
<tr><td>Severe (<code>SEV</code>)</td><td>Large, abrupt changes, airplane may be momentarily out of control</td></tr>
<tr><td>Extreme (<code>EXTRM</code>)</td><td>Airplane is practically impossible to control</td></tr></table>
<p><strong>Chop</strong> is rapid bumpiness without much change in altitude or attitude. Occasional means less than a third of the time, intermittent a third to two thirds, and continuous more than two thirds. <span class="src">AIM 7-1-21</span></p>
<h3>Giving a pilot report</h3>
<p>Include your aircraft type. A Cessna 172 and a transport jet may experience the same air differently. Tell ATC or Flight Service what happened in plain language. “Ten miles west of Summit at 1630 Zulu, Skyhawk, moderate turbulence between four and six thousand on descent.” Add how long it lasted and what it did to the airplane. Even a smooth ride in an area of forecast turbulence is worth reporting.</p>
<p><code>UA</code> marks a [[routine pilot report]]. <code>UUA</code> flags an [[urgent pilot report]], for severe turbulence, severe icing, hail, tornadoes or volcanic ash. For low-level wind shear within 2,000 ft of the surface, report the airspeed change if known. Flight Service treats that wind shear report as urgent if the airspeed fluctuates by at least 10 kt or you can’t give a value. Fly the airplane first and report promptly when able. <span class="src">AIM 7-1-18 · FAA JO 7110.10, Ch 8 · AWH 24</span></p>`,
      kdr: { k: "A PIREP’s /FL gives the altitude where the weather was first met. Read /TB for the heights of a turbulence layer.", d: "Your Skyhawk met moderate turbulence on descent through 6,000 to 4,000 ft MSL, 10 NM west of Summit at 1630Z. Give a short pilot report.", r: "A jet’s smooth ride can be misleading in a trainer. Check aircraft type as well as time and altitude.", codes: ["PA.I.C.K4", "PA.I.C.R2a", "PA.I.C.K2a", "PA.I.C.R2c"] },
      viz: { type: "metar", opts: { kind: "pirep", kinds: ["pirep"] } } },
    { id: "scn", label: "Flight decisions", title: "Weather briefing decisions",
      body: `<p>In each situation, name the cue that would make you change course or delay. Choose an action. Then compare it with the next report or the view outside. Would you still make the same call?</p>`,
      viz: { type: "scenario", opts: { set: "gl8" } },
      kdr: { k: "Pick a backup airport and decide what weather change would send you there while the route is still clear.", d: "Sketch a thin, even fog layer over a runway. Which view passes through more fog, overhead or on final?", r: "Waiting for a better report can use up the fuel you need to reach a clear airport.", codes: ["PA.I.C.R1", "PA.VI.C.R3"] } },
  ],
};

export const reasoning = {
  "self": {
  "question": "Both airports are clear this morning, and a cold front reaches your route around 18Z. What should your briefing for a 14Z departure settle first?",
  "why": "Whether anything hazardous overlaps your flight. Start with advisories and restrictions, then the synopsis. Here the front arrives around 18Z and turbulence could begin any time after that, two hours after you land.",
  "change": "A late passenger pushes departure to 18Z. How does the same briefing change your decision?",
  "answer": "It becomes a no-go. You’d now meet the turbulence advisory, low ceilings en route and showers at arrival, with a crosswind on the one open runway.",
  "find": "self-briefing, self brief, AC 91-92, briefing checklist, go no-go decision, preflight weather briefing order",
  "source": "AC 91-92 §7.4"
},

  "codes": {
  "question": "A METAR shows -SHRA. Which part tells you how hard it’s raining, and what kind of rain is it?",
  "why": "The minus sign means light, and SH means showers. Weather groups run in order: intensity, descriptor, then the precipitation, here RA for rain.",
  "change": "The next report shows VCTS. Where is the thunderstorm?",
  "answer": "In the vicinity, between 5 and 10 statute miles from the station. Look in the remarks for its direction and movement.",
  "find": "METAR codes, weather abbreviations, decode METAR, RMK remarks, FZRA, SHRA, BLSN, PK WND, PRESFR, SLP",
  "source": "AWH 24.4.3.8"
},





  "outlook": {
    question: "Your detour stays outside all the numbered severe weather areas on the outlook. What thunderstorm risk remains along the route?",
    why: "Ordinary thunderstorms can still form there. The numbered areas rank the risk of severe weather across a region over many hours, and any thunderstorm can close an airport.",
    change: "Your friend sees 15% on a Day 1 hail probability chart. What does that number mean for your route?",
    answer: "A 15% chance of severe hail within 25 statute miles of a point during the forecast period. It doesn’t limit the affected share of your route.",
    find: "SPC outlook, severe weather risk, general thunderstorms, 25 miles, route around storms, TSRA",
    source: "AWH 27.17.1 · NWSI 10-512 §§2–3 · AIM 7-1-27",
  },
  "gfa": {
    question: "At 18Z both airports show VFR. How can the pass between them be in cloud?",
    why: "The terrain rises into the clouds. The pass is at 6,000 ft MSL and the forecast cloud base there is 5,500 ft MSL, so the airports below stay clear while the pass is covered.",
    change: "You’ll cross a 6,000 ft MSL pass. The forecast cloud base rises from 5,500 ft MSL at 18Z to 6,600 ft MSL at 20Z. What do you make of the later crossing?",
    answer: "It’s still a poor bet. Only 600 ft separates cloud and terrain, too little for cloud clearance and room to turn around. Change the plan.",
    find: "cloud base MSL versus AGL, mountain obscuration, terrain clearance, valid time slider, forecast route",
    source: "AWH 27.5 · AWC GFA Help · 14 CFR 91.155",
  },
  "fbcalc": {
    question: "Why does a headwind on the return cost more time than the outbound tailwind saves?",
    why: "You spend longer in the headwind. Travel time is distance divided by groundspeed, so equal changes in speed produce unequal changes in time.",
    change: "You turn north at 110 kt true airspeed with a 42 kt wind directly across the track. What happens to your groundspeed?",
    answer: "It drops to about 102 kt. You turn about 22° into the wind, and part of your airspeed goes to canceling drift.",
    find: "wind correction angle, round trip headwind, crosswind groundspeed, forecast levels, true versus magnetic, tailwind climb tradeoff",
    source: "PHAK 16 · AWH 27.2 · 14 CFR 91.159",
  },
  "catgame": {
    question: "You’ve got 10 statute miles of visibility and scattered clouds at 800 ft. Why does the weather map still show this airport in green?",
    why: "Scattered clouds don’t set a ceiling. The color uses ceiling and visibility, so with no ceiling and 10 miles the station is VFR. You still have to avoid the clouds.",
    change: "Your report changes from 10SM SCT008 to 10SM BKN008. Where would the dot move on the color scale?",
    answer: "From green VFR to red IFR. The broken layer now puts the ceiling at 800 ft AGL.",
    find: "METAR color code, flight category chart, green VFR, marginal VFR, IFR LIFR, BKN, FEW SCT, weather minimums",
    source: "AWH 3.4.2.14 · 14 CFR 91.155",
  },
  "atcwx/2": {
    question: "Heavy rain is just ahead of your airplane. Why might airborne radar miss a storm directly behind it?",
    why: "The near downpour absorbs and scatters the beam. Too little energy gets through to the far storm and back, so the area behind looks empty.",
    change: "Two storms lie along your radar beam. As rain in the nearer storm eases, a second echo appears behind it. How could that happen without a new storm forming?",
    answer: "Light rain lets more energy pass each way. The second storm was there the whole time. Keep a wide margin around storms even when a display looks blank behind them.",
    find: "attenuation, radar shadow, blocked radar beam, radar blind spot, airborne weather radar, storms hidden by heavy rain",
    source: "AWH 15.2.5, 22.8.1",
  },
  "atcwx": {
    question: "Your datalink radar shows a narrow gap between two storms. Why is that gap a poor route?",
    why: "The gap may already be closed. Some of the scans are much older than the displayed age, and radar doesn’t show cloud. Go well around both cells or turn back.",
    change: "An assigned vector is taking you toward a lowering cloud deck. What do you do while the way back is clear?",
    answer: "Tell ATC you’re unable to accept the heading due to weather and request another heading or a turn back.",
    find: "radar separation, intensity unknown, VFR vectors, weather deviation request, controller weather assistance",
    source: "AIM 7-1-12 · 14 CFR 91.123, 91.155",
  },
  "charts": {
    question: "The latest surface analysis places a front west of Airport A. Why look at a forecast for the return leg before you leave A for B?",
    why: "The front will have moved. An analysis shows one moment, and hours later the front can put a wind shift or rain between two airports that were clear at departure.",
    change: "Your prog keeps the front west of A until 00Z. At 21Z, A reports a wind shift, falling temperature and rising pressure. What has probably happened?",
    answer: "The front arrived early. Confirm with new reports on either side of A and update the return plan.",
    find: "weather charts, WPC isobars, pressure gradient, front passage, prog chart, SIGWX, time valid, precipitation probability",
    source: "AWH 11, 25, 27",
  },
  "pirep": {
    question: "A descending Skyhawk first meets haze at 6,500 ft and also reports turbulence. You plan to fly at 5,000 ft. Which part of the pilot report tells you whether you’ll cross the rough layer?",
    why: "The turbulence group, /TB. The report’s main altitude, 6,500 ft MSL, marks where the pilot first met weather. /TB puts light to moderate turbulence between 4,000 and 6,000 ft MSL, including 5,000 ft.",
    change: "Two aircraft report different rides at the same spot. A jet was smooth at 15,000 ft. A Skyhawk at 5,000 ft reports moderate turbulence ten minutes later. You fly a trainer at 5,500 ft. Which carries more weight?",
    answer: "The recent trainer report, which is closer in altitude, time and aircraft type. Plan for a rough ride and look for safer options.",
    find: "pilot report decoding,UA UUA,PIREP altitude turbulence,/TB,/FL,pilot report,submit a PIREP,give a PIREP,file a PIREP,make a pilot report,report turbulence, turbulence intensity, light moderate severe chop",
    source: "AIM 7-1-18 · AWH 24.5",
  },
  "obs": {
    question: "Why compare two satellite images of the same cloud?",
    why: "Each shows something different. Visible imagery shows reflected sunlight and infrared shows temperature, so together they separate a bright low deck from very cold high tops.",
    change: "After sunset a warm patch appears over a valley on the infrared map. Why might the valley still be covered?",
    answer: "Low clouds or fog can be close to the surface temperature and blend in. Local observations and pilot reports settle it.",
    find: "infrared satellite, visible satellite imagery, water vapor, cloud top temperature, radiosonde",
    source: "AWH 24.7",
  },
  "obs/2": {
    question: "Why might two radars disagree about the same shower?",
    why: "Their beams sample different heights. Beam height and width grow with range, so a distant radar can look over a shower that a nearer one sees. A ridge can also block the beam.",
    change: "One display shows no echo, yet a nearby station reports a 600 ft ceiling in drizzle. Which observation tells you more about the approach?",
    answer: "The station report, which measures the ceiling directly. Radar may miss shallow drizzle and can’t measure a ceiling.",
    find: "beam overshoot, weather radar coverage, NEXRAD limitations, terrain blockage",
    source: "AWH 15, 24.6",
  },
  "adv": {
    initial: 1, lessonStart: true,
    question: "You’re crossing a ridge at 17Z. A graphical weather advisory (G-AIRMET) shows turbulence west of the ridge at 15Z and over it at 18Z. What should you assume for your crossing?",
    why: "Assume the turbulence may be there at 17Z. Unless the advisory gives more precise times, plan for a hazard shown at either end of the interval.",
    change: "A turbulence advisory covers 5,000 to 12,000 ft MSL. What would you weigh before descending to 4,500 ft over a ridge?",
    answer: "Terrain and obstacle margins, clouds, downdrafts and room to turn around. The boundary gives no promise of smooth air just outside it, so a delay or reroute may be better.",
    find: "G-AIRMET snapshots, Sierra Tango Zulu, convective SIGMET validity, center weather advisory, mountain wave",
    source: "AWH 26 · AIM 7-1 · NWS SCN 26-85",
  },
  "adv/2": {
    question: "A Convective SIGMET along your route expires at 1455Z. Why plan around it now for a 1500Z crossing?",
    why: "The storms can outlast the bulletin. The next routine bulletin comes at 1455Z, five minutes before you arrive, so arrange a wide detour or delay now.",
    change: "The latest Convective SIGMET leaves your river crossing outside its outline. A pilot just reported a thunderstorm there. How do you respond?",
    answer: "Stay well clear. A single storm can block the crossing without an advisory, and moving storms can leave the outline. Wait on the ground if you can’t keep a wide margin.",
    find: "Convective SIGMET, VALID UNTIL, 1355Z, 1455Z, 1500Z, routine bulletin, thunderstorm avoidance, delay, detour",
    source: "NWS SCN 26-85 · Aviation Weather Center · AIM 7-1-27 · AC 91-92 §8.2",
  },
  "sources": {
    question: "The radar picture just refreshed on your screen. Did the radar scan that storm just now?",
    why: "No. The scan, the combined picture and cockpit reception happen at different times, so a brand-new transmission can carry a much older return.",
    change: "The display age resets to zero when a mosaic is built at 1609Z. The storm was scanned at 1600Z. How old is the radar return at that moment?",
    answer: "Nine minutes. The cell could have moved or grown since the scan, so use the picture to plan a wide detour early.",
    find: "mosaic scan delay, 122.2 en route flight service, RCO decommissioned, Flight Service frequency, FIS-B weather latency",
    source: "AIM 4-2-14 · AIM 7-1-9 · NTSB SA-017 · FAA Flight Service",
  },
  "brief/2": {
    question: "It’s 20Z and you plan to depart at 02Z the next day. Which briefing fits a first look at the weather now?",
    why: "An outlook briefing. Departure is exactly six hours away, four hours to midnight plus two, and an outlook fits at six hours or more. Follow up before you leave.",
    change: "You received a standard briefing earlier, and now your departure is delayed. How do you ask for only the changes?",
    answer: "Request an abbreviated briefing. Give the source and time of your previous briefing, your revised schedule and what you need checked.",
    find: "call Flight Service, outlook briefing, standard and abbreviated briefings, six hours, UTC midnight",
    source: "AIM 7-1-5",
  },
  "brief": {
    question: "The sky is clear now. You plan to be home at 18Z. What in the forecast could keep you from getting back?",
    why: "Temporary mist, 2 miles of visibility and an 800 ft ceiling between 17Z and 19Z. Your 18Z return falls inside that window, so decide before leaving where you could wait it out.",
    change: "You need a 3,000 ft ceiling for the 18Z return. A special report at 17Z shows BKN008 at home. What do you do?",
    answer: "Stay where you are or divert to a suitable airport. The forecast low ceiling has arrived. Get an abbreviated briefing before trying again.",
    find: "return flight, VFR not recommended, standard abbreviated outlook briefing, self-brief",
    source: "AIM 7-1-5 · AC 91-92 · 14 CFR 91.103",
  },
  "metar": {
    lessonStart: true,
    initial: {series:"ceiling"},
    question: "A METAR tells you what an airport observed. At Des Moines (KDSM) the ceiling drops from 4,000 to 1,200 ft in an hour. How can that happen when neither layer moves down?",
    why: "The lower layer filled in. At 1253Z, SCT012 meant scattered clouds at 1,200 ft and the ceiling was the broken layer at 4,000 ft. At 1353Z, BKN012 means the lower layer covers at least five eighths of the sky, so it became the ceiling.",
    change: "KDSM reports 10SM BKN012 BKN040 at 1353Z, then 2SM BR SCT012 BKN040 at 1453Z. What improved and what got worse?",
    answer: "The ceiling rose to 4,000 ft, but visibility fell to 2 miles in mist. The scattered clouds at 1,200 ft still need clearance.",
    find: "how to read a METAR, cloud cover, scattered versus broken, low ceiling, visibility limits, wind varies, altimeter, negative temperatures, ceiling with multiple layers, broken layer height",
    source: "AWH 24",
  },
  "taf": {
    question: "You plan to arrive at 13Z on the 11th. The airport forecast includes TEMPO 1112/1114 3SM BR BKN008. What could you encounter at arrival time?",
    why: "The 12Z to 14Z window includes your arrival. The prevailing forecast calls for over 6 statute miles and scattered clouds at 2,000 ft. For a time, you could find 3 miles in mist and a broken ceiling at 800 ft. Plan for both possibilities before heading there.",
    change: "You’ll arrive at 1430Z on day 11. The TAF reads 10006KT P6SM SCT020 TEMPO 1112/1114 3SM BR BKN008 FM111500 16012G22KT P6SM SCT040 BKN090. Which conditions apply?",
    answer: "The 12–14Z temporary window has ended and the first wind still applies until 15Z: 100° true at 6 kt, visibility over 6 SM and scattered clouds at 2,000 ft.",
    find: "TAF issue time vs valid time, TAF PROB30, change groups, FM time, forecast at arrival, temporary window, temporary forecast, TEMPO group",
    source: "AWH 27",
  },
  "taf/2": {
    question: "A temporary change at 1715Z mentions rain and cloud but leaves out wind. Which wind applies?",
    why: "The prevailing wind, 240° at 8 kt. TEMPO lists only the elements expected to change. An FM group replaces the whole prevailing forecast.",
    change: "The TAF reads 24008KT P6SM BKN035 TEMPO 1816/1818 2SM RA BKN008 FM181800 27010KT P6SM SCT040. Arrival slips from 1745Z to 1815Z on the 18th. Which conditions apply now?",
    answer: "Wind from 270° at 10 kt, visibility over 6 SM and scattered clouds at 4,000 ft. The FM group replaced everything at 1800Z.",
    find: "forecast timing, crossing FM boundary, TAF changes, TEMPO omitted wind",
    source: "AWH 27",
  },
  "fb": {
    question: "The forecast wind at 9,000 ft is from 230° at 21 kt. You’re flying a 230° true course at 110 kt true airspeed. What groundspeed do you expect?",
    why: "89 kt. Winds aloft are named for the direction they come from, in degrees true, so this is a direct headwind. Pilots get these forecasts from the GFA map or planning software.",
    change: "You delay departure by four hours. What do you change on the GFA wind map before reusing your plan?",
    answer: "Move the time slider to the new time for each leg and keep the level nearest your cruise altitude. Then recompute groundspeed and fuel.",
    find: "winds aloft, winds and temperatures aloft, GFA winds, where to get winds aloft, FB winds aloft discontinued, legacy FB, headwind versus tailwind, 9900, wind forecast, groundspeed time",
    source: "AIM 7-1-5 · PHAK 16 · AWC GFA Help",
  },
};
