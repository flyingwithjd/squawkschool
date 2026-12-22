// GL8 lesson text
export default {
  sections: [
    { id: "brief", label: "Briefings · PHAK 13", title: "Weather briefings",
      body: `<p>You plan to leave home at 16Z and fly back into the same field at 18Z. How could sunshine now turn into a one-way trip? Build a weather picture for the whole trip, including the times and places where you could change plans. These reports are for practice only.</p>
<p>A pilot can self-brief or get help from Flight Service. Gather all available information relevant to the flight, including weather, notices, restrictions, runway data, fuel and alternatives. Check for updates before leaving. <span class="src">14 CFR 91.103 · AC 91-92</span></p>
<ul><li><strong>[[Outlook briefing]].</strong> Planning at least six hours ahead? Start here. Get a standard or abbreviated briefing closer to departure.</li>
<li><strong>[[Standard briefing]].</strong> Starting from scratch for an upcoming flight? Expect adverse conditions first. That includes an airport closure. Listen for any VFR warning, then the [[synopsis|Synopsis]], current conditions as applicable, forecasts, winds aloft, NOTAMs and other relevant information.</li>
<li><strong>[[Abbreviated briefing]].</strong> Updating an earlier briefing or filling a specific gap? Give the source and time of the information you have and say what you need.</li></ul>
<p>If you hear “[[VFR flight not recommended]],” ask which conditions led to it. Take that advice seriously. Recheck legal limits, your instructor’s restrictions and your own margins before deciding. <span class="src">AIM 7-1 · 14 CFR 61.89</span></p>
<p><strong>Give the briefer a decision to help with.</strong> Give your identification, flight rules, type, departure point, route, destination, altitude, departure time and time en route. Try asking, “The front is moving toward home. If we arrive an hour late, where could the ceiling come down first?”</p>
<p>The synopsis explains the weather system driving the change. Compare it with the actual observations. If the front is running ahead of the forecast, move your decision point earlier. <span class="src">PHAK 13 · AIM 7-1-5</span></p>`,
      viz: { type: "worked", opts: { example: "gl8/brief" } },
      kdr: { k: "Explain when each briefing fits and why adverse conditions come first.", d: "Choose a briefing and check departure, route, arrival and alternatives.", r: "Skipping a briefing because the sky looks fine.", codes: ["PA.I.C.K1", "PA.I.C.K2"] } },
    { id: "metar", label: "METAR · PHAK 13", title: "Reading a METAR",
      body: `<p><strong>Right airport, right time?</strong> A [[METAR]] describes an observation at one station. Find the station first. Then split <code>121653Z</code> into the 12th at 1653 [[UTC]]. If a newer [[SPECI]] reports a change, use it. Weather can change again before you get there.</p>
<p>Read in groups. After the time and any modifier, expect wind from degrees true in knots, visibility in statute miles, any significant [[present weather]], cloud cover, temperature and dew point in °C, altimeter setting and remarks. Try <strong>Find it</strong> to locate three clues in each report. <span class="src">AWH 24</span></p>`,
      viz: { type: "metar", opts: { kind: "metar", kinds: ["metar", "metar2"] } },
      body2: `<p><strong>Talk through the first report.</strong> <code>14012G20KT</code> gives wind from 140° true at 12 kt, gusting to 20. <code>3SM -RA BR</code> gives 3 statute miles in light rain and mist. <code>17/16</code> is only a 1 °C spread. Check the next observation for lower cloud or visibility. <code>A2978</code> sets the altimeter to 29.78 inHg.</p>
<p><strong>Read the [[cloud cover]].</strong> Multiply each base by 100. In <code>FEW008 SCT015 BKN028 OVC060</code> the lowest cloud is 800 ft above the field, but the first broken layer sets a 2,800 ft ceiling. Each layer includes the sky already covered below it. Adding the fractions would double-count that sky.</p>
<p>If the groups end at <code>SCT015</code>, there’s no reported ceiling. Cloud clearance still matters. Now your instructor reads “broken at fifteen hundred” from a new METAR. Change that last group to <code>BKN015</code>. The base stays at 1,500 ft above the station. The extra coverage gives you a ceiling.</p>
<p>If fog hides the sky, <code>VV002</code> gives 200 ft of [[vertical visibility]]. That’s the indefinite ceiling. <span class="src">AWH 24</span></p>
<details class="worked"><summary>How much of the sky can an automatic station see?</summary><p>Check what the station measures. An [[ASOS]] has a cloud height sensor. An [[AWOS]] A reports only an altimeter setting. A broadcast that gives no cloud information can’t tell you the sky is clear. <span class="src">AIM 7-1-10 · AC 150/5220-16E</span></p><p><code>CLR</code> means the station detected no layers through 12,000 ft AGL. Clouds can be higher, or nearby but away from the sensor. <code>SKC</code> is a human observer’s clear sky report.</p><p><code>AUTO</code> after the time means the report was fully automatic. <code>COR</code> flags a correction. Look after <code>RMK</code> for <code>AO2</code> if the station can distinguish liquid from frozen precipitation, or <code>AO1</code> if it can’t. A station with that sensor can still have an observer. <span class="src">AWH 24</span></p></details>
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
      body: `<p>Check <strong>where, when and how high</strong>. If a 6,500 ft route is outside an advisory at 15Z but inside at 18Z, how would you plan for a 17Z crossing?</p>
<p>In the lower 48, the [[G-AIRMET]] replaced the old text [[AIRMET]]. Compare the forecast times on either side of your crossing. <strong>Plan for the hazard between snapshots</strong> if it appears at either end, unless more specific timing is given. Forecasts are three hours apart. New sets come every six hours with updates as needed. <span class="src">AWH 26 · NWS SCN 24-92</span></p>
<ul><li><strong>[[Sierra|AIRMET Sierra]]</strong> flags IFR conditions or mountain obscuration. Both airports could be clear while a ridge between them disappears in cloud.</li>
<li><strong>[[Tango|AIRMET Tango]]</strong> covers moderate turbulence, strong sustained surface winds and nonconvective low-level wind shear. A turbulence area can carry a mountain wave label. Check the lee side of the range. <span class="src">NWS SCN 26-17</span></li>
<li><strong>[[Zulu|AIRMET Zulu]]</strong> shows moderate icing and freezing levels. Check for moisture as well as temperature.</li></ul>
<h4>What if the hazard is more severe?</h4>
<p>A domestic nonconvective [[SIGMET]] in the lower 48 can warn of severe icing, severe or extreme turbulence, volcanic ash, or widespread dust or sand cutting surface visibility below three miles. Check the stated times. These can be valid for up to four hours. <span class="src">AIM 7-1 · AWH 26</span></p>
<p>A [[Convective SIGMET]] covers dangerous thunderstorms, including qualifying lines, areas, embedded or severe storms. Assume severe or greater turbulence, severe icing and low-level wind shear. Give storms a wide berth even if you see no advisory.</p>
<p><strong>Read the expiration.</strong> A routine 1355Z bulletin with <code>VALID UNTIL 1455Z</code> needs an update for a 1500Z crossing. The U.S. product changed from two hours to <strong>one hour</strong> in December 2026. Routine bulletins arrive at 55 past the hour, with special updates as needed. Storms can last much longer. <span class="src">NWS SCN 26-85 · Aviation Weather Center</span></p>
<p>Also check for a [[Center Weather Advisory|CWA]]. It can flag a developing hazard or refine an existing warning for up to two hours. A small area can still cover your whole route. <span class="src">AWH 26</span></p>`,
      viz: { type: "worked", opts: { example: "gl8/adv" } },
      kdr: { k: "Advisory types, criteria and validity.", d: "Check every advisory along your route during the briefing.", r: "Treating an AIRMET as 'only moderate' in a trainer.", codes: ["PA.I.C.K2g", "PA.I.C.K2d", "PA.I.C.R1c"] } },
    { id: "pirep", label: "PIREPs and in-cockpit weather · PHAK 13", title: "PIREPs: pilot weather reports",
      body: `<p>You’re considering a 5,000 ft crossing. A nearby [[PIREP]] has <code>/FL065</code> in it. Should you ignore it because that’s 1,500 ft higher? Find the <code>/TB</code> group before you decide.</p>
<p>Locate <code>/OV</code> for position, <code>/TM</code> for encounter time, <code>/FL</code> for initial encounter altitude and <code>/TP</code> for aircraft type. The call could come later. This pilot was descending. The <strong>turbulence layer</strong> runs from 4,000 to 6,000 ft MSL, right through your planned altitude. <span class="src">AWH 24.5</span></p>
<p>Compare the bases too. In this report, <code>/SK BKN035-TOP055</code> puts the broken layer between 3,500 and 5,500 ft MSL. A nearby METAR gives heights above the station. Check the terrain and your way out before you commit to a crossing.</p>
<h4>What would help the next pilot?</h4>
<p>You can report turbulence from a light airplane. Include the type. A Cessna 172 and a transport jet may experience the same air differently. Tell ATC or Flight Service what happened in plain language. Try this separate example. “Ten miles west of Summit at 1630 Zulu, Skyhawk, moderate turbulence between four and six thousand on descent.” Add how long it lasted and what it did to the airplane. Even a smooth ride in an area of forecast turbulence is worth reporting.</p>
<p><code>UA</code> marks a [[routine pilot report]]. <code>UUA</code> flags an [[urgent pilot report]], for instance severe turbulence, severe icing, hail or volcanic ash. For low-level wind shear within 2,000 ft of the surface, report the airspeed change if known. A fluctuation of at least 10 kt or an unspecified change is treated as urgent. Fly the airplane first and report promptly when able. <span class="src">AIM 7-1-18 · AWH 24</span></p>
<p>Cross-check reports with your briefing. Use cockpit NEXRAD to <a href="#/lesson/gl8/sources">plan well ahead of the weather</a>. <span class="src">AIM 7-1-9</span></p>`,
      kdr: { k: "Locate the conditions, altitude range and time in a PIREP.", d: "Give a pilot report with location, time, altitude, aircraft type and conditions.", r: "Missing a hazard because its layer differs from the initial altitude.", codes: ["PA.I.C.K4", "PA.I.C.R2a"] },
      viz: { type: "metar", opts: { kind: "pirep", kinds: ["pirep"] } } },
    { id: "scn", label: "Flight decisions", title: "When the forecast changes",
      body: `<p>In each situation, name the cue that would make you change course or delay. Choose an action. Then compare it with the next report or the view outside. Would you still make the same call?</p>`,
      viz: { type: "scenario", opts: { set: "gl8" } },
      kdr: { k: "Weather decisions: forecasts below your minimums, thunderstorms and fog.", d: "Make and revise a go/no-go or continue/divert decision.", r: "Continued VFR into IMC and old datalink weather.", codes: ["PA.I.C.R1", "PA.VI.C.R3"] } },
  ],
};

export const reasoning = {
  "outlook": {
    question: "Could an airport report a thunderstorm even if your detour stays south of every numbered area?",
    why: "The outlook ranks the risk of severe weather across a region over many hours. Even a thunderstorm below those thresholds can make the airport unusable.",
    change: "Your friend sees 15% on a Day 1 hail probability chart. Does that limit the affected part of your route to 15%?",
    answer: "No. It means a 15% chance of severe hail within 25 statute miles of a point during the forecast period. Trace the entire route, check the discussion and update before flying.",
    find: "SPC outlook, severe weather risk, general thunderstorms, 25 miles, route around storms, TSRA",
    source: "AWH 27.17.1 · NWSI 10-512 §§2–3 · AIM 7-1-26",
  },
  "gfa": {
    question: "Why might waiting for Airport A to turn green leave you with worse conditions on the route?",
    why: "A moving layer can leave the airport and settle against higher ground farther along. Compare the weather and the terrain at the place and time you expect to be there.",
    change: "Your pass crossing slips from 18Z to 20Z. Has the training forecast improved enough to call the route safe?",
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
    question: "Why can an airport with clouds at 800 ft still show green?",
    why: "The station color uses the ceiling and visibility. Few or scattered clouds leave at least half the sky open and don’t set a ceiling. You still have to avoid the clouds.",
    change: "Your report changes from 10SM SCT008 to 10SM BKN008. Where would the dot move on the color scale?",
    answer: "From green VFR to red IFR. Visibility hasn’t changed, but the broken layer now puts the ceiling at 800 ft AGL. Recheck your route and legal limits before flying.",
    find: "METAR color code, flight category chart, green VFR, marginal VFR, IFR LIFR, BKN, FEW SCT, weather minimums",
    source: "AWH 3.4.2.14 · 14 CFR 91.155",
  },
  "atcwx/2": {
    question: "With heavy rain nearby, switch the far storm off and on. What changes on radar?",
    why: "The near downpour absorbs and scatters energy. Too little gets through to the far storm and back to the receiver. Two very different skies can produce one radar picture.",
    change: "Put the far storm back and change the near rain to light. What would make the second echo appear without a new storm forming?",
    answer: "Light rain lets more energy pass each way. The second storm was there the whole time. Keep a wide margin around storms even when a display looks blank behind them.",
    find: "attenuation, radar shadow, blocked radar beam, radar blind spot, airborne weather radar, storms hidden by heavy rain",
    source: "AWH 15.2.5, 22.8.1",
  },
  "atcwx": {
    question: "Can a gap between radar echoes or an ATC vector still lead a VFR pilot into cloud?",
    why: "A precipitation echo tells you what reflected radar energy. You still need outside references and cloud clearance. A controller can miss the cloud that blocks your view.",
    change: "An assigned vector is taking you toward a lowering cloud deck. What can you do while the way back is clear?",
    answer: "Tell ATC you’re unable to accept the heading due to weather and request a change or a return. Act early enough to stay in visual conditions. Use emergency authority if necessary.",
    find: "radar separation, intensity unknown, VFR vectors, weather deviation request, controller weather assistance",
    source: "AIM 7-1-12 · 14 CFR 91.123, 91.155",
  },
  "charts": {
    question: "If the front is still west of A, why think twice about a trip from A to B and back?",
    why: "A surface analysis is tied to one time. The return crosses the same ground hours later. Movement of the front can put a wind shift or a band of rain between two airports that were both clear on departure.",
    change: "Your prog puts the front west of A until 00Z. At 21Z, A reports a wind shift, falling temperature and rising pressure. Which should you check first?",
    answer: "Look at new reports either side of A and the latest analysis. The front may have arrived early. Update the return plan while you can still stay on the clear side.",
    find: "weather charts, WPC isobars, pressure gradient, front passage, prog chart, SIGWX, time valid, precipitation probability",
    source: "AWH 11, 25, 27",
  },
  "pirep": {
    question: "The altitude says 6,500 ft. Why would someone at 5,000 ft care?",
    why: "A report can cover several layers and the call can come later. Check the altitude in the condition group as well as the altitude of the initial encounter.",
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
    question: "The nearest forecast time is after you cross. Why look at it now?",
    why: "Wind and air can change between forecast times. Compare the region, height band and times on both sides of your crossing. Unless timing is specified, allow for the hazard in between.",
    change: "A turbulence advisory covers 5,000 to 12,000 ft MSL. Would simply descending to 4,500 ft solve the problem over a ridge?",
    answer: "No. First check terrain and obstacle margins, clouds, winds, downdrafts, pilot reports and escape options. The forecast boundary gives no promise of smooth air just outside it. Delay or reroute if needed.",
    find: "G-AIRMET snapshots, Sierra Tango Zulu, convective SIGMET validity, center weather advisory, mountain wave",
    source: "AWH 26 · AIM 7-1 · NWS SCN 26-85",
  },
  "sources": {
    question: "The display just updated. Where was the weather when it was measured?",
    why: "The scan, the combined picture and cockpit reception happen at different times. The display can receive a brand-new transmission carrying a return from much earlier.",
    change: "The display age resets to zero when a mosaic is built at 1609Z. The storm was scanned at 1600Z. Has it stopped moving?",
    answer: "The return is already nine minutes old. Growth and movement since then are unknown. Compare times, seek current reports and divert well clear before options narrow.",
    find: "mosaic scan delay, 122.2 en route flight service, FIS-B weather latency",
    source: "AIM 4-2-14 · AIM 7-1-9 · NTSB SA-017",
  },
  "brief": {
    question: "Could you end up stuck away from home on a sunny day?",
    why: "The weather that lets you depart may be gone by your return. Check both legs at the actual flight times. Choose where to stop and when to change the plan while you still have options.",
    change: "You checked everything at 1400Z. Lunch runs long, and the home forecast looks worse. What do you ask Flight Service for?",
    answer: "Request an abbreviated briefing. Give the source and time of the original, your route, revised departure and arrival times and what has changed. Recheck weather, notices, fuel, limits and places to stay.",
    find: "return flight, VFR not recommended, standard abbreviated outlook briefing, self-brief",
    source: "AIM 7-1-5 · AC 91-92 · 14 CFR 91.103",
  },
  "metar": {
    initial: {series:"ceiling"},
    question: "A new report keeps the cloud bases at 1,200 and 4,000 ft. How could your ceiling drop by 2,800 ft?",
    why: "The lower layer went from scattered to broken. At first only the 4,000 ft layer covered enough sky to count. Once the lower one covered at least five eighths, it set the ceiling. Read both the letters and the number.",
    change: "The lower layer breaks up to SCT012, the upper one stays BKN040 and visibility falls to 2 SM. Has the whole picture improved?",
    answer: "The ceiling improved to 4,000 ft, but the visibility is now poor. Cloud clearance still matters at 1,200 ft. Recheck the complete observation and your plan before relying on one improvement.",
    find: "how to read a METAR, cloud cover, scattered versus broken, low ceiling, visibility limits, wind varies, altimeter, negative temperatures, ceiling with multiple layers, broken layer height",
    source: "AWH 24",
  },
  "taf": {
    question: "The TAF gives good visibility at 13Z. Why make another plan for that same time?",
    why: "There can be two forecasts to account for at one instant. The prevailing line gives the baseline. A temporary group can put mist or an unexpectedly low ceiling over the airport just when you need it.",
    change: "Your time changes to 1430Z on day 11. Which wind, visibility and clouds apply now?",
    answer: "The 12–14Z temporary window has ended. The first wind still applies until 15Z, so use 100° true at 6 kt, over 6 SM and scattered clouds at 2,000 ft. Check observations and updates too.",
    find: "TAF issue time vs valid time, TAF PROB30, change groups, FM time, forecast at arrival, temporary window, temporary forecast, TEMPO group",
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
