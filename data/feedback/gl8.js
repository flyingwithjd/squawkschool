import rev from "../revisions/gl8.js?v=026efb1c50";
import { applyFeedback } from "../revisions/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "gl8-01": {
    "Outlook briefing": "An outlook helps you plan when departure is at least six hours away. You leave in one hour and need the full picture, including current hazards and route forecasts. Request a standard briefing.",
    "Abbreviated briefing": "An abbreviated briefing can fill a gap or update earlier information. With no earlier information and a whole flight to check, ask for a standard briefing. Give the briefer your route, altitude and timing."
  },
  "gl8-02": {
    "The synopsis of weather systems": "The synopsis explains what weather systems are moving your way. Losing the only runway could change your destination altogether, so expect the closure up front with adverse conditions.",
    "Current weather at the departure point": "A VFR report at departure tells you little about where you can land. A closed runway at the other end belongs with adverse conditions. Check whether the closure covers your arrival.",
    "The forecast winds along the route": "Winds aloft help you estimate when you’ll arrive. First you need to know whether there’s a runway to land on. Flight Service flags a closure like this early under adverse conditions."
  },
  "gl8-03": {
    "The briefer has formally closed the route to every VFR flight.": "The briefer is warning that VFR through the pass looks doubtful. The pilot still decides whether to fly. Find out where conditions deteriorate and consider a different route or a delay.",
    "Only the departure airport’s VFR weather matters if you can see the pass.": "You can see a pass from miles away and still find clouds against the ridge when you reach it. Ask what conditions prompted the warning and compare them with your limits for the crossing.",
    "An instrument-rated passenger can remove the restriction.": "A passenger’s instrument rating can’t change your privileges. As a student pilot in command you can’t carry passengers. Take the briefer’s warning seriously and reassess the pass for VFR."
  },
  "gl8-04": {
    "Standard briefing": "Save the standard briefing for closer to launch, when current reports will tell you more. Seven hours out, an outlook gives you the forecasts to start weighing routes and departure times.",
    "Abbreviated briefing": "An abbreviated briefing works well for a specific question or an update. For a first look at the whole trip seven hours out, request an outlook. It’s designed for departures at least six hours away."
  },
  "gl8-05": {
    "57 minutes": "Subtracting 1753 from 1810 gives 57. That treats each hour as 100 minutes. Count to the hour instead. From 1753Z to 1800Z is 7 minutes, then 10 more to 1810Z makes 17 minutes.",
    "2 hours 10 minutes": "The first 16 is the day of the month. Read the next four digits as 1753Z. That’s 7 minutes before 1800Z, so by 1810Z the report is 17 minutes old."
  },
  "gl8-06": {
    "From 140° magnetic at 21 kt, gusting to 26": "The speeds are right. A coded METAR measures the wind direction from true north. Enter 140° true and allow for magnetic variation if you compare it with a magnetic runway heading.",
    "From 140° true at 21 kt, gusting to 47": "Read G26 aloud as “gusting to twenty-six.” That’s the peak speed. The gust was 5 kt faster than the reported 21 kt. A peak of 47 would read G47.",
    "From 140° magnetic at 21 kt, gusting to 47": "Split the group into 140, 21 and G26. The METAR uses true north for direction. Wind from 140° true averaged 21 kt and reached 26 kt in gusts."
  },
  "gl8-07": {
    "The station distinguishes liquid from frozen precipitation": "AO2 identifies equipment that can distinguish liquid from frozen precipitation. AUTO next to the time tells you the equipment produced this observation without help from an observer.",
    "An observer corrected an earlier report": "Look for COR when a report has been corrected. AUTO tells you how this observation was made. The station supplied the whole report without human input.",
    "The field operates without a control tower": "A tower handles traffic. AUTO only describes who made the weather observation. The equipment did it on its own, which tells you nothing about whether a tower is operating."
  },
  "gl8-08": {
    "Severe thunderstorm with moderate rain and mist": "Put the plus sign with RA when you say it aloud. The rain is heavy. TS identifies a thunderstorm and BR means mist. Rain intensity alone can’t establish storm severity.",
    "Thunderstorm with heavy rain and fog": "The heavy rain and thunderstorm are there in +TSRA. The last two letters change the picture. BR means mist. A report of fog would use FG."
  },
  "gl8-09": {
    "2,600 ft MSL": "Adding 1,200 ft to the field elevation puts you at the overcast. Stop one layer sooner. BKN008 already qualifies as a ceiling, 800 ft above 1,400 ft MSL, or 2,200 ft MSL.",
    "800 ft MSL": "BKN008 gives you the 800 ft gap between runway and cloud. The runway is already 1,400 ft above sea level. Add the two distances for a ceiling at 2,200 ft MSL.",
    "1,200 ft MSL": "A ceiling at 1,200 ft MSL would be below this runway. Start at the 1,400 ft field elevation and add the lowest qualifying layer, BKN008. That puts the ceiling at 2,200 ft MSL."
  },
  "gl8-10": {
    "FEW020": "FEW stops at two eighths. Four eighths covers half the sky, the upper end of scattered. Keep 020 for the 2,000 ft base and write SCT020.",
    "BKN020": "One more eighth would make this layer broken and give you a ceiling. At exactly half the sky it’s still scattered. SCT020 reports those clouds at 2,000 ft.",
    "OVC020": "Overcast would fill the entire sky. Here half the sky is still open. Four eighths at 2,000 ft gives SCT020. You still need room to keep clear of those clouds."
  },
  "gl8-11": {
    "−5 °C and −2 °C": "Read across the slash in the order you’d say “temperature and dew point.” The air is at −2 °C and the dew point is −5 °C, three degrees cooler.",
    "+2 °C and −5 °C": "Each M applies to the number immediately after it. The first M puts the air temperature two degrees below zero. The second makes the dew point −5 °C.",
    "+5 °C and +2 °C": "Take the left side first. M02 means an air temperature of −2 °C. Across the slash, M05 gives a dew point of −5 °C. Both numbers carry their own minus sign."
  },
  "gl8-12": {
    "Altimeter setting of 30.70 inHg": "Keep the first two digits together as whole inches. The last two are hundredths. A2970 gives 29.70 inHg. A setting of 30.70 would start with A30.",
    "Sea-level pressure of 997.0 hPa": "Look for SLP in the remarks for sea-level pressure in hectopascals. The A in the body of this report marks the altimeter setting in inches of mercury. Read 2970 as 29.70."
  },
  "gl8-13": {
    "There was no cloud anywhere within 5 SM of the airport": "The sensor samples the sky over the station. CLR means it detected no layers through 12,000 ft AGL. A cloud bank a few miles away could miss the sensor completely.",
    "The station detected scattered clouds but no ceiling": "A scattered layer within reporting range would get an SCT group even though it gives no ceiling. CLR tells you the sensor detected no layers through 12,000 ft AGL.",
    "Visibility at the field was at least 10 SM": "Look for a separate group ending in SM for visibility. Haze can cut the horizontal view even when the cloud sensor detects no layers through 12,000 ft AGL and reports CLR."
  },
  "gl8-14": {
    "5 nautical miles": "Five is the right radius. The U.S. TAF uses statute miles, the same unit you see in a visibility group like 3SM. A circle of 5 nautical miles would extend farther.",
    "10 statute miles": "Vicinity groups such as VCTS can flag weather 5 to 10 statute miles out. The main terminal forecast covers the inner 5 statute miles from the center of the runway complex.",
    "10 nautical miles": "Check both the unit and where you start measuring. The main forecast spans 10 statute miles across the circle. From the center of the runway complex to the edge is 5 statute miles."
  },
  "gl8-15": {
    "From 1130Z on the 11th to 1212Z on the 12th": "The forecaster issued this TAF at 1130Z. Move to the slash group for the forecast itself. It starts 30 minutes later, at 12Z on the 11th, and ends at 12Z on the 12th.",
    "From 1112Z to 1212Z on the same day": "Split each side into day and hour. The day changes from 11 to 12 while the hour stays at 12Z. That’s a full 24 hours of forecast.",
    "From noon local time on the 11th to noon local time on the 12th": "The Z on the issue time is a reminder to keep the whole forecast in UTC. This one runs from 1200 UTC on the 11th to 1200 UTC on the 12th. Convert your arrival to match."
  },
  "gl8-16": {
    "A temporary change during the hour ending at 1500Z": "TEMPO would mark temporary changes within a window. FM means “from.” Split 111500 into day 11 and 1500Z. A new set of prevailing conditions starts at that minute.",
    "A forecast issued at 1500Z on the 11th": "Look near the station identifier for the issue time ending in Z. FM111500 appears in the forecast itself. From 1500Z on the 11th, use the new prevailing wind, visibility, weather and sky conditions."
  },
  "gl8-17": {
    "One continuous four-hour period beginning at 1600Z": "The four hours tell you when to watch for changes. Each spell can last up to one hour, with less than two hours altogether. Even one spell could cover your entire approach.",
    "Up to two hours each, totaling less than four hours": "Half of four hours gives the limit for all the fluctuations combined. Their total must stay under two hours. Each individual change can last at most one hour."
  },
  "gl8-18": {
    "Visibility increases to exactly 10 statute miles": "Ten miles would fit, and so would seven. P6SM groups all forecasts above 6 statute miles together. The precise visibility beyond that threshold is left open.",
    "Visibility increases to exactly 10 nautical miles": "There’s no ten-mile value in this group. P means “more than” and SM names the unit. The forecast improves from 6 statute miles in mist to more than 6 statute miles.",
    "Visibility increases above 6 nautical miles": "You might measure your leg in nautical miles. For visibility, follow the unit printed in the forecast. SM means statute miles and P puts the value above six."
  },
  "gl8-19": {
    "Cumulonimbus in the scattered layer": "Keep CB with the height it touches. BKN040CB places cumulonimbus in the broken layer at 4,000 ft. SCT025 gives only the coverage and base of the lower layer.",
    "Cumulus in both layers": "SCT and BKN tell you how much sky is covered. Only the second group names a cloud type. CB at the end of BKN040CB means cumulonimbus in the broken layer."
  },
  "gl8-20": {
    "270° true": "A course of 270° true takes you straight into this wind. For a tailwind, turn the direction around by 180°. The air is moving east along 090° true.",
    "360° true": "Picture yourself facing north. West is on your left, so the wind would blow across your course. Follow the air east on 090° true to put it directly behind you.",
    "180° true": "Flying south puts the west wind on your right. Draw an arrow starting in the west and pointing east. Its arrowhead gives the course for a full tailwind, 090° true."
  },
  "gl8-21": {
    "131 kt": "You’d make 131 kt on the reciprocal course, 050° true. On 230° true you face the wind head-on. Subtract its full 21 kt from 110 kt for 89 kt over the ground.",
    "106 kt": "The −04 on the end is the temperature in Celsius. Take the wind speed from the middle pair, 21 kt. The wind is directly against you, so 110 − 21 gives 89 kt.",
    "110 kt": "In one hour you move 110 NM through the air while the wind carries that air 21 NM back along your course. You gain 89 NM over the ground, a groundspeed of 89 kt."
  },
  "gl8-22": {
    "230° true at 19 kt, −60 °C": "The unusually large 73 tells you to adjust two pairs together. Subtract 50 to get 23 for 230° true, then restore 100 kt to the speed. The 19 stands for 119 kt.",
    "230° true at 119 kt, +60 °C": "The wind is decoded correctly. Above 24,000 ft the table leaves off the minus sign. At 39,000 ft, read the last pair as −60 °C.",
    "230° true at 19 kt, +60 °C": "There’s no 730° wind direction. The 73 flags a fast wind from 230° true, so the 19 needs another 100 kt. At 34,000 ft the final 60 means −60 °C."
  },
  "gl8-23": {
    "The wind is light and variable": "A forecast of light and variable wind would fill the slot with 9900. At Amarillo, the 3,000 ft level lies about 600 ft below the airport. There’s no wind forecast there.",
    "This product always starts at 6,000 ft": "Lower stations can have a 3,000 ft wind forecast. The table skips levels within 1,500 ft of station elevation. At Amarillo the field itself is already above 3,000 ft MSL."
  },
  "gl8-24": {
    "Tango": "Tango can warn of turbulence from a mountain wave, even with the ridge in sight. For a pass hidden by clouds or fog, look for mountain obscuration under Sierra. Check the pass even if both fields are clear.",
    "Zulu": "Zulu helps locate icing and freezing levels. A pass can be hidden in cloud even on a warm day. Sierra covers widespread mountain obscuration and IFR conditions."
  },
  "gl8-25": {
    "Moderate is an exact ride forecast for every airplane at that altitude": "Two airplanes can react quite differently to the same gust. It can toss a light trainer around much more than a transport. Compare recent reports from similar aircraft at your altitude before choosing the route.",
    "It means severe thunderstorms have formed at that altitude": "Mountain waves can produce moderate turbulence in clear air. The Tango gives you reason to check the altitude range and nearby reports because a light trainer can respond more sharply than a heavier airplane."
  },
  "gl8-26": {
    "Moderate turbulence at cruising altitude": "Check G-AIRMET Tango for moderate turbulence. A domestic SIGMET covers severe or extreme turbulence. Severe icing also qualifies because it can threaten every category of aircraft.",
    "Mountain obscuration along a ridge": "A ridge disappearing into cloud can stop a VFR trip. Look for widespread mountain obscuration under G-AIRMET Sierra. Severe icing warrants a domestic SIGMET because it can endanger any aircraft."
  },
  "gl8-27": {
    "A broad area of low stratus with mountain obscuration": "Stratus hiding a ridge points to Sierra. Look for thunderstorms here. An hour of embedded storms exceeds the 30-minute threshold, and surrounding clouds make the cells hard to spot.",
    "A band of moderate icing outside convective clouds": "For moderate icing outside convection, check G-AIRMET Zulu. The thunderstorm forecast matters here because the cells are embedded and expected to persist for more than 30 minutes."
  },
  "gl8-28": {
    "The departure airport’s current METAR": "The departure METAR gives you a starting point. Use the GFA to follow conditions beyond that station and compare observations with the forecasts for when you’ll reach each leg.",
    "One pilot report near the destination": "A pilot report describes one encounter at a particular time and altitude. Use the GFA to compare that report with observations and forecasts for the rest of the route.",
    "The terminal forecast for the halfway airport": "The main TAF area extends 5 statute miles from the center of the runway complex. Use the GFA to check what you’ll encounter on the way to that airport and after you pass it."
  },
  "gl8-29": {
    "It predicts the next few hours at the destination": "A destination forecast can help with the next few hours. A pilot report tells you what someone actually encountered along your route. Check when and where it happened and how close it was to your planned altitude.",
    "It averages all aircraft observations across the region": "Look for the reporting aircraft’s type, location, time and altitude. Those details tie a pilot report to a specific encounter. Compare other reports and forecasts before assuming that ride extends across the region."
  },
  "gl8-30": {
    "Pick a narrow gap using the latest screen refresh": "A fresh screen update can include radar scans 15 to 20 minutes older than the displayed age. A gap can close in that time. Use the storm trend to detour well clear or turn back early.",
    "Choose a turning point between nearby returns": "A turn between echoes would depend on knowing both cells’ positions right now. The mosaic combines older scans, and turbulence can extend beyond the rain. Choose a wide route around the whole area while you have room."
  },
  "gl8x-01": {
    "The tower phone number in the Chart Supplement": "The tower number reaches one airport. For a route briefing in the contiguous U.S., contact Flight Service at 1-800-WX-BRIEF or 1800wxbrief.com. Have your route, altitude and departure time ready.",
    "The local automated weather line": "An automated line lets you hear an observation at one field. To check hazards along the way and conditions around arrival time, reach Flight Service at 1800wxbrief.com or 1-800-WX-BRIEF."
  },
  "gl8x-02": {
    "122.0 MHz as a dedicated Flight Watch channel everywhere": "The old dedicated Flight Watch service on 122.0 ended. Check the published Flight Service outlet for your route and altitude. Many stations share 122.2 MHz for en route calls.",
    "121.5 MHz for a routine briefing update": "Reserve 121.5 MHz for emergencies. For a routine update, check the local Flight Service listing for transmit and receive frequencies. If in doubt, try 122.2 MHz where coverage permits.",
    "The nearest airport’s recorded information frequency": "A recorded broadcast gives local airport information. To ask about changing conditions farther along, call Flight Service on a published frequency for your area. A common one is 122.2 MHz."
  },
  "gl8x-03": {
    "Cloud bases allow VFR wherever the image is clear": "Low stratus or fog can hide a runway without producing a rain echo. All you know is that the image shows no precipitation there at its stated time. Check ceilings, visibility and recent pilot reports.",
    "The route is clear of turbulence between returns": "Rough air can extend outside the rain and between cells. The blank area shows only a lack of displayed precipitation at image time. Check turbulence reports and forecasts, and stay well clear of storms."
  },
  "gl8x-04": {
    "Longwave infrared": "Clouds keep emitting infrared energy after dark, so longwave infrared can still show their tops. Visible imagery needs sunlight reflected from those clouds, which fades at sunset.",
    "Upper-level water vapor": "The upper-level water vapor channel senses infrared energy from high in the atmosphere, even at night. The visible channel loses its source of light when the sun goes down.",
    "Mid-level water vapor": "You can still follow mid-level moisture overnight because the instrument measures emitted infrared energy. It’s the visible image that depends on daylight reflecting off the clouds."
  },
  "gl8x-05": {
    "A lower cloud base": "The satellite looks down on the top of the cloud. A colder top usually means a higher top. To find out how much room lies underneath, compare reported bases and ceilings.",
    "Heavier surface rain": "High, thin cirrus can be very cold without dropping rain on the airport. Colder tops generally sit higher. Check radar and local reports for what’s reaching the surface."
  },
  "gl8x-06": {
    "At exactly 1200 UTC": "At release the instrument is still near the surface. To sample many altitudes for the 1200 UTC observation, a typical station gives it about an hour’s head start and launches around 1100.",
    "Around 1300 UTC": "Count back from the observation time to allow for the climb. A 1300 UTC launch would miss the 1200 observation. The usual release for that observation is near 1100 UTC.",
    "Around 0000 UTC the previous night": "Midnight UTC is the other routine observation time. For the 1200 UTC sounding, crews typically release a fresh balloon around 1100 UTC so it can sample the air as it climbs."
  },
  "gl8x-07": {
    "VFR": "Six miles passes the visibility test for a green marker. The ceiling would also have to be above 3,000 ft. A 2,500 ft ceiling keeps the station in MVFR.",
    "IFR": "You’d need a ceiling below 1,000 ft or visibility below 3 SM to reach IFR or worse. Here the 2,500 ft ceiling falls in the marginal band, so the station shows MVFR.",
    "LIFR": "Low IFR takes a ceiling below 500 ft or visibility under 1 SM. Here the limiting value is 2,500 ft, well inside the MVFR ceiling range of 1,000 through 3,000 ft."
  },
  "gl8x-08": {
    "MVFR": "Four miles in mist does give marginal visibility. Now check BKN008. The broken layer sets an 800 ft ceiling, so the more restrictive IFR category wins.",
    "LIFR": "At 800 ft the ceiling is low, but the LIFR band starts below 500 ft. With 4 SM visibility, the 800 ft ceiling puts this forecast in IFR.",
    "VFR": "Check each group against the VFR thresholds. Four miles falls short of the visibility needed for green. The bigger problem is BKN008, an 800 ft ceiling that puts the forecast in IFR."
  },
  "gl8x-09": {
    "Weather expected at the next forecast valid time": "A surface prog chart shows where the front is expected later. For its analyzed position, check the time on the surface analysis and trace the blue triangles. Forecasters place that line using observations.",
    "The actual track of every thunderstorm": "Thunderstorms can develop well ahead of a front. Find the blue triangles to see where observations put the cold front at analysis time. Check recent radar and reports separately for storm activity."
  },
  "gl8x-10": {
    "1 mb": "Try stepping up one millibar per line from 1008. The third line would read only 1010. To reach 1016 in two steps, each step needs to be 4 mb.",
    "2 mb": "Put a label on the middle line first. Halfway from 1008 to 1016 is 1012. That’s 4 mb above the first line and 4 mb below the last.",
    "8 mb": "Eight millibars spans the whole set. Count the gaps between the lines. Three lines make two gaps, so divide the 8 mb change by two for 4 mb per interval."
  },
  "gl8x-11": {
    "Use it to forecast tomorrow’s visibility": "An analysis helps you judge what’s happening now. Check its estimates against current nearby METARs. For tomorrow’s visibility, switch to a forecast valid near your arrival.",
    "Treat every point as a surface observation": "A colored patch between stations can come from estimates based on nearby observations. A valley there could fill with fog first. Compare the map with actual station reports and local terrain."
  },
  "gl8x-12": {
    "The latest surface analysis chart": "The latest analysis locates the warm front using recent observations. Switch to the surface prog valid tomorrow morning to see where the front and the rain ahead of it are expected by then.",
    "The latest ceiling and visibility analysis": "A ceiling and visibility analysis can help locate low cloud now. For tomorrow morning’s front and rain, find the matching surface prog. Check the forecast ceilings separately along your route.",
    "The current radar composite": "A radar composite shows recent precipitation echoes, some well above the surface. For tomorrow morning, the short-range surface prog shows the expected position of the front and where rain is likely."
  },
  "gl8x-13": {
    "MODERATE": "Moderate tops out at 40 dBZ on this display. The extra 5 dBZ puts the echo in the heavy band. Ask for room to avoid it early.",
    "LIGHT": "A light return would be below 26 dBZ. This one is already above the 40 dBZ upper limit for moderate, so you’d hear the controller call heavy precipitation.",
    "EXTREME": "Extreme takes a return above 50 dBZ. At 45 dBZ you’re midway through the heavy band. That’s a measure of echo strength, with no precise indication of the ride."
  },
  "gl8x-14": {
    "Only a light return is visible to the controller": "Light would be an intensity estimate. Here the equipment gives the controller a location without a strength reading. A strong return is possible, so allow room to avoid the area.",
    "The controller has identified rain that evaporates before reaching the ground": "Rain can evaporate on the way down, but this call can’t establish that. The controller’s display shows where the precipitation is without indicating its strength.",
    "Only turbulence without precipitation has been detected": "ATC radar can’t measure turbulence. Here Approach sees a precipitation echo but the equipment can’t show its strength. Check recent pilot reports for the ride."
  },
  "gl8x-15": {
    "Only the few seconds it takes to draw the screen": "Most of the delay can happen before anything reaches your screen. Scans from different sites have to be combined. Some weather can be 15 to 20 minutes older than the displayed age.",
    "One minute at most": "A quick update can still carry an old scan. With three minutes on the display, an extra 15 to 20 minutes could put part of the picture 18 to 23 minutes in the past.",
    "Each radar scan is the indicated age": "Think of the age as a time stamp on the assembled picture. Each radar took its own scan earlier. Some scans could already have been 15 to 20 minutes old when the picture was made."
  },
  "gl8x-16": {
    "Pick the widest gap between cells": "Even the widest gap can shrink while scans are being collected and sent to you. Use the storm pattern to choose a wide route around the entire area before you get close.",
    "Decide which edge to skim on final": "On final there’s little time to react if the cell has moved or its outflow reaches the runway. Use the delayed picture much earlier to decide where you can divert well clear."
  },
  "gl8c-01": {
    "Convert each degree of cooling directly into wind speed": "Cooling between two altitudes gives you a temperature lapse rate. For wind, follow the package across the map. Its direction and distance traveled over time reveal the horizontal flow.",
    "Apply the surface wind unchanged to the whole sounding": "A calm launch site can have a strong wind overhead. As the balloon climbs, the station tracks how far and which way it drifts in each layer to measure that change.",
    "Use the balloon’s ascent rate as horizontal wind speed": "A balloon can climb rapidly in calm air. The direction it drifts across the ground gives the wind’s movement. Divide that horizontal distance by elapsed time for wind speed."
  },
  "gl8c-02": {
    "They replace surface reports throughout the region until the next launch": "The balloon quickly leaves the surface behind. Its climb gives forecast models a profile of the air you’ll cross at cruise. Keep checking airport reports for changes near the ground.",
    "They supply a direct observation at every point along your route": "A balloon samples the air along its own drifting path. Models combine that profile with other observations to estimate the winds and temperatures you’ll find elsewhere along your route.",
    "They determine the condition code for a wet runway": "Look to the airport for runway condition reports. The balloon measures the atmosphere as it climbs, helping forecasters predict temperatures and the wind that affects your cruise time."
  },
  "gl8c-04": {
    "The strongest echo gives the precise turbulence category at your altitude": "Radar reflectivity measures how strongly precipitation sends energy back. Heavy rain or hail can give a strong echo. For the actual ride at your altitude, check nearby pilot reports and avoid the cells.",
    "Any patch between intense echoes can be treated as smooth": "A weak patch may have fewer raindrops to reflect the beam. Turbulence can still extend into clear air around a storm. Give the whole area a wide berth.",
    "A return above the airplane means the route underneath is safe": "A composite can pick up strong precipitation far above you. That says little about downdrafts or wind shear below the cell. Avoid the storm well to the side and stay clear of the anvil."
  },
  "gl8c-06": {
    "“Give me headings around the strongest cells.”": "Ask ATC for help with vectors if you need them and keep plenty of room around storms. Flight Service can relay recent pilot reports about conditions in the pass.",
    "“Clear me through the nearby Class B airspace.”": "Class B entry requires clearance from the ATC facility responsible for that airspace. For Flight Service, ask what pilots have reported about the route through the pass.",
    "“Can you approve a descent below the cloud clearance requirement?”": "Flight Service can help you find out where the cloud bases are. It can’t waive your cloud clearance requirements. Ask for reports from the pass while you still have room to change course."
  },
  "gl8c-07": {
    "9 minutes": "Nine minutes gets you from the scan to the moment the picture was assembled. The picture has aged another three minutes since then. The scan is now 12 minutes old.",
    "3 minutes": "Suppose the radar scanned at 1600Z. The mosaic was made at 1609Z and you’re looking at it at 1612Z. The screen shows three minutes for the mosaic while the scan is already twelve minutes old."
  },
  "gl8c-08": {
    "An outlook briefing because the schedule changed": "An outlook helps with early planning six or more hours ahead. You already have a briefing. Give its source and time, explain the 45-minute delay and request an abbreviated update.",
    "A new flight plan filing in place of an update": "Filing tells Flight Service what you intend to fly. To find out what’s changed, give the new departure time and the source and time of your self-brief. Ask for an abbreviated briefing.",
    "A destination observation alone": "A destination report misses changes between the airports during the delay. Ask for an abbreviated briefing covering the revised route times, and tell the specialist where and when you last checked."
  },
  "gl8c-09": {
    "Abbreviated, because outlook starts only beyond six hours": "Count the six hours from 1200Z to 1800Z. Exactly six qualifies for an outlook. An abbreviated briefing can help later when you want to update information or fill a particular gap.",
    "Standard now, with no need for a later update": "A lot can change before 1800Z, including runway availability. Use an outlook for planning at 1200Z. Get current conditions, forecasts and notices closer to launch.",
    "No briefing is available until four hours before departure": "You can call Flight Service now. An outlook covers departures six or more hours away, and 1800Z is exactly six hours away. Follow up closer to departure as the weather develops."
  },
  "gl8c-10": {
    "Destination forecast": "The destination forecast tells you what to expect at one airport near arrival. The synopsis follows the eastbound cold front that could change conditions at several points along your route.",
    "Winds aloft": "The wind at cruise helps you predict your arrival time. To understand why winds could shift across the route, listen for the front’s location and movement in the synopsis.",
    "Runway conditions": "Runway reports help you judge the landing surface. The synopsis puts the approaching cold front in context, including which way it’s moving and what part of your trip it could affect."
  },
  "gl8c-11": {
    "UA is from the surface and UUA is from aloft": "Both are pilot reports. Look at /FL for the encounter altitude in each one. The extra U flags an urgent hazard in the valley, while UA marks a routine report.",
    "UA is unverified and UUA is confirmed by radar": "A pilot can encounter severe turbulence in clear air with nothing on weather radar. That merits a UUA for urgency. UA marks a routine report. Neither prefix tells you about radar confirmation.",
    "UA is current and UUA is older than one hour": "Use /TM to compare when the pilots crossed the valley. UUA marks an urgent report and UA a routine one. Read the urgent hazard promptly and check the time and altitude of both."
  },
  "gl8c-12": {
    "Report the forecast turbulence and leave out what you experienced": "A pilot report adds what actually happened. Say the ride was smooth over the ridge and give your position, time, altitude and aircraft type so others can compare your flight with theirs.",
    "Ask ATC to cancel the advisory because of your smooth ride": "Your smooth crossing samples one altitude at one time. Another pilot could hit bumps nearby. Report where and when the air was smooth so forecasters can weigh that evidence alongside other reports.",
    "Wait to report until another aircraft confirms the same ride": "Waiting for another airplane could make your information less useful. Report the smooth air when able, including where, when, how high and what you flew. Another pilot’s experience can add to yours."
  },
  "gl8c-14": {
    "The 15Z area stays fixed until the 18Z graphic takes effect.": "The 15Z outline describes one forecast instant. The hazard can reach your route before the next picture. Since 18Z shows it at your altitude, account for it at 17Z unless more specific timing says otherwise.",
    "The 18Z outline gives the exact time the hazard begins.": "The 18Z graphic shows where the hazard is expected by then. It could arrive any time after 15Z. Without a stated start time, include the hazard in your 17Z plan and check for updates."
  },
  "gl8c-16": {
    "Fly the same route after reducing to maneuvering speed.": "Maneuvering speed offers no guarantee against violent gusts or loss of control. The SIGMET puts severe turbulence right where and when you plan to fly. Wait or choose a route well clear.",
    "Keep the route if a nearby airport reports clear skies.": "Clear skies tell you about cloud cover at that airport. Severe turbulence can occur in clear air at cruise. With your flight inside the SIGMET area and altitude range, reroute well clear or delay."
  },
  "gl8c-17": {
    "Moderate turbulence, moderate icing and strong winds at the surface": "Moderate understates what a convective SIGMET implies. Plan for severe or worse turbulence, severe icing and low-level wind shear. A sudden change in wind near the ground can be dangerous even with modest surface winds.",
    "Low ceilings, mountain obscuration and nonconvective wind shear": "Look to Sierra for obscured mountains and Tango for nonconvective low-level shear. A convective SIGMET warns you to expect storm hazards including low-level wind shear, severe icing and at least severe turbulence."
  },
  "gl8c-18": {
    "1555Z": "Going straight to 1555Z skips a bulletin. Add one hour to 1355Z for the next routine issue at 1455Z, just five minutes before your crossing. Plan a detour now. Storms can outlast an advisory.",
    "1955Z": "Six hours would take you to 1955Z. Routine U.S. Convective SIGMET bulletins come at 55 past every hour. Expect the next at 1455Z. Plan a diversion or delay now so you have more than five minutes to act."
  },
  "gl8c-19": {
    "Steady north wind at exactly zero knots": "Read all four digits together. In a winds aloft forecast, 9900 means light and variable below 5 kt. There’s no fixed direction or exact speed to take from the two pairs.",
    "Missing wind data because the station is too high": "An omitted wind forecast would leave this slot empty. The four digits give you useful information at 3,000 ft. Expect light and variable wind under 5 kt.",
    "Wind at 100 kt with the direction encoded": "High-speed wind codes start with 51 through 86. The 99 falls outside that range. Set 9900 apart as the special group for light and variable wind under 5 kt."
  },
  "gl8c-20": {
    "A wind group with no temperature": "A wind alone is possible where the level clears the 1,500 ft wind threshold but falls short of 2,500 ft for temperature. Here 6,000 − 4,900 leaves just 1,100 ft. Both entries drop out.",
    "A temperature group with no wind": "Temperature needs even more height above the station than wind does. This level is only 1,100 ft above the site, too close for either forecast. Expect a blank.",
    "9900 because the level is so close to the field": "9900 would predict a light and variable wind. The 1,100 ft gap here tells you only that the forecast level is too close to the station for either wind or temperature to be published."
  },
  "gl8c-22": {
    "A weaker pressure gradient and lighter winds": "Squeeze the same pressure change into one fifth the distance and the gradient gets five times stronger. Those closer northern isobars are a reason to check for stronger winds.",
    "Higher pressure at every point": "The labels tell you how high the pressure is. The spacing tells you how fast it changes across the ground. Four millibars in just 30 miles gives the north a stronger gradient and possibly stronger winds.",
    "Lower ceilings throughout the route": "You’ll need cloud reports to compare ceilings. Here the northern lines pack the same pressure change into 30 miles instead of 150. Check for stronger winds along that route."
  },
  "gl8c-23": {
    "A crossing exactly six hours after the analysis": "Six hours is halfway between the maps. The front could speed up or slow down. Plan for a crossing on the return and pick places to land before reaching the weather.",
    "The same conditions you saw outbound": "On the way out both airports may be on the same side of the front. The return forecast puts them on opposite sides. Recheck its progress and have a way to stop short.",
    "Clear weather until the front reaches the destination": "Rain and low cloud can spread ahead of a front. You may encounter them well before the destination. With a crossing possible, choose a turnback point while you still have good conditions."
  },
  "gl8c-24": {
    "Surface prog shading at the planned time": "Surface prog shading shows where rain is likely. On the GFA, select the planned time and compare the ceiling and turbulence forecasts. Open the icing display for freezing levels along your route.",
    "Station plots on the latest surface analysis": "Station plots describe observed conditions at individual sites. Set the GFA to your flight time and trace the route across the ceiling, turbulence and icing products. The icing display includes freezing levels.",
    "One winds and temperatures aloft forecast": "A temperature near zero at one level gives you a clue about freezing. You still need ceiling and turbulence forecasts. Check those GFA layers alongside the freezing level on the icing display."
  },
  "gl8c-25": {
    "The departure at 0900Z on the 16th": "At 0900Z the forecaster released the map. Count ahead 15 hours to the weather it depicts, midnight at the start of the 17th. The 2350Z return comes just ten minutes before that.",
    "The fuel stop at 1200Z on the 16th": "From the 1200Z fuel stop you still have twelve hours until 00Z on the 17th. From the 2350Z return you have only ten minutes. The forecast fits that return much better.",
    "The departure at 0800Z on the 17th": "The date matches, but 0800Z is eight hours after the panel’s valid time. Step back across midnight and 2350Z on the 16th is just ten minutes away."
  },
  "gl8c-26": {
    "The location and height of the cloud tops": "A cloud can extend well above the rain it produces. The controller can describe where the precipitation echoes are and how strong they appear. Look for a recent pilot report if you need cloud tops.",
    "The location and severity of clear-air turbulence": "The intensity levels describe precipitation at a location. Severe turbulence can extend into clear air beyond those echoes. Ask about pilot reports of turbulence and arrange a wide detour."
  },
  "gl8c-27": {
    "WARP only displays weather above 18,000 feet": "The clue is how lightly it’s raining. Center’s usual WARP display leaves out light precipitation. A blank spot can occur at your altitude even with raindrops hitting the windshield.",
    "ATC displays turbulence instead of precipitation": "Center sees precipitation echoes on WARP. Its display omits light returns, which can explain the missing rain. ATC radar also can’t tell you whether the air there is smooth.",
    "WARP excludes rain that reaches the ground": "Whether the drops reach the runway is a separate question. WARP filters by echo strength. Light rain can reach your airplane and the ground without appearing on Center’s usual display."
  },
  "gl8c-28": {
    "Air behind the first cell is guaranteed to be dry": "The beam has to travel through the nearer cell twice to show a target beyond it. Heavy rain can weaken it on both trips. Treat the dark wedge as a possible radar shadow.",
    "The dark area is a delayed ground radar scan": "This image comes from the antenna on your airplane. An intense cell can scatter or absorb so much of the outgoing beam that another cell behind it disappears from your display.",
    "The storm has cleared the route behind it": "Notice where the darkness starts, directly behind the strongest echo. That shape suggests a radar shadow. There could be another storm in the blind spot, so route well clear of both."
  },
  "gl8c-29": {
    "Pick a turn through the gap on the latest image": "The clouds you see building outside may have grown into the gap since the scans were taken. Use the display to plan a wide detour while you still have room to turn.",
    "Use the gap to confirm the air ahead is smooth": "The gap shows a break in earlier precipitation echoes. Strong updrafts and turbulence can extend beyond the rain. Use the trend to choose a route well clear while you have room."
  },
  "gl8c-30": {
    "The time your app retrieved the destination forecast": "A map downloaded seconds ago could still be set to your original arrival. Recalculate the arrival after the two-hour delay, then match the forecast’s valid time to that new estimate.",
    "The time the departure airport issued its last report": "The departure observation tells you what happened at the field you’re leaving. For landing conditions after the delay, select the destination forecast valid when you now expect to get there."
  },
  "gl8c-31": {
    "Whether you filed a VFR flight plan and saved the confirmation": "A filing confirmation shows that you submitted a plan. The pilot’s duty is to become familiar with all available information for the flight. A thorough online briefing can do that, including notices, weather and performance.",
    "Whether both airports report VFR at the time of your briefing": "Both fields can be VFR with a pass closed in by cloud halfway between them. A self-brief needs to cover all available information for your flight, including route hazards, fuel and alternatives."
  },
  "gl8m-01": {
    "Two radar elevations and the radar echo-top display": "More radar angles won’t reliably reveal a fog bank that produces little echo. Compare the satellite cloud pattern with coastal station visibility, ceilings and what pilots have seen along the shoreline.",
    "Rainfall totals and lightning reports along the shoreline": "A solid deck of coastal stratus can form with neither rain nor lightning. Use satellite imagery to trace its extent and nearby observations and pilot reports to judge how low it reaches.",
    "Winds aloft and the surface pressure trend offshore": "Wind and pressure can help explain why a marine layer might move inland. To see whether it has, check satellite imagery against cloud bases and visibility reported by coastal stations and pilots."
  },
  "gl8m-02": {
    "600 ft AGL": "Those first clouds really are only 600 ft above the field. FEW means they cover too little sky to set a ceiling. Keep reading to BKN032 for the 3,200 ft ceiling.",
    "1,400 ft AGL": "Scattered clouds can cover up to half the sky without setting a ceiling. The next group is BKN032, so multiply 32 by 100 for a ceiling 3,200 ft above the station.",
    "7,000 ft AGL": "You can stop looking as soon as you find broken or overcast. The broken layer at 3,200 ft already sets a ceiling, well below the 7,000 ft overcast."
  },
  "gl8-31": {
    "The display waits for an uplink from ATC": "The airplane’s radar measures motion in precipitation using its own beam. In clear air it can lack moving drops to track, so take the pilot’s report seriously even with a blank display.",
    "The antenna must look down to detect turbulence": "Changing antenna tilt changes where the beam looks. It can’t supply the precipitation this turbulence mode needs to measure motion. Dry air ahead can still be rough at your altitude."
  },
  "gl8p-01": {
    "6,500 ft AGL": "Keep the 6,500 ft and change the reference. A PIREP gives the encounter altitude above mean sea level. Finding the height above the ground would require knowing the terrain below the airplane.",
    "650 ft MSL": "Each unit after /FL stands for 100 ft. Multiply 65 by 100 for 6,500 ft MSL. A later call from lower down still describes that first encounter.",
    "650 ft AGL": "Think of 065 as 60 plus 5, each in hundreds of feet. That’s 6,000 plus 500 ft. The pilot first encountered the weather at 6,500 ft above sea level."
  },
  "gl8p-02": {
    "3,500 ft MSL": "BKN035 gives the underside of the layer at 3,500 ft MSL. Follow the dash to TOP055. The top is 5,500 ft MSL, making this layer about 2,000 ft thick where reported.",
    "5,500 ft AGL": "TOP055 is already measured above sea level. If those 5,500 ft MSL tops extended over the 1,500 ft airport, they’d be 4,000 ft above the field.",
    "3,500 ft AGL": "The first number gives the base. Read the number after TOP for the upper surface. Both use hundreds of feet MSL, so TOP055 puts the tops at 5,500 ft MSL without adding airport elevation."
  },
  "gl8p-03": {
    "Light chop at 3,000 ft": "Light chop causes slight bumps with little change in altitude or attitude. It’s worth a routine report. Severe turbulence can throw an airplane out of control and calls for an urgent report.",
    "Haze with 5 SM visibility": "Five miles in haze is useful in a routine report. Severe turbulence can cause abrupt altitude changes or loss of control. That’s the hazard other pilots need to hear about urgently.",
    "A scattered layer at 4,000 ft": "A scattered layer at 4,000 ft ordinarily goes in a routine report. Severe turbulence puts control of the airplane at risk. As soon as able, tell ATC or Flight Service where and when it happened."
  },
  "gl8p-04": {
    "From 270° magnetic at 42 kt, −3 °C": "Use the same north reference for wind and course. This forecast gives wind from 270° true at 42 kt, with −3 °C. If you work in true directions first, apply magnetic variation after finding your true heading.",
    "From 270° true at 42 kt, +3 °C": "At 12,000 ft the temperature sign is printed. The dash before 03 means three degrees below zero Celsius. Keep the wind from 270° true at 42 kt and enter −3 °C.",
    "From 270° magnetic at 42 kt, +3 °C": "Read 27 as tens of degrees from true north, so the wind blows from 270° true. The next pair gives 42 kt. The minus sign belongs to 03, giving −3 °C."
  },
  "gl8p-05": {
    "From 280° true at 32 kt, −45 °C": "Turning 78 into 28 for direction is half the decoding job. That same high-speed code hides 100 kt. Add it to 32 for wind from 280° true at 132 kt.",
    "From 280° true at 32 kt, +45 °C": "Split 783245 into pairs. The opening 78 means 280° true with 100 kt to add to 32. The last pair at 30,000 ft carries an implied minus sign. That gives 132 kt and −45 °C.",
    "From 280° true at 132 kt, +45 °C": "The 132 kt wind from 280° true is right. The table prints temperature signs through 24,000 ft. At 30,000 ft the sign is understood, so 45 means 45 degrees below zero Celsius."
  },
  "gl8p-06": {
    "138 kt": "Turning west puts the 28 kt wind that helped on the way out directly on the nose. Keep 110 kt through the air and subtract 28 for 82 kt over the ground.",
    "110 kt": "The airplane still moves through the air at 110 kt. That air is moving east at 28 kt while you’re trying to go west. Your progress westward is 82 kt.",
    "107 kt": "The +03 is a temperature of 3 °C. Use the 28 in the middle for wind speed. Flying toward 270° true puts all 28 kt against you, giving 110 − 28 = 82 kt."
  },
  "gl8p-07": {
    "Exactly standard": "Start at 15 °C and subtract about 2 °C per 1,000 ft. Nine steps take you down 18 °C to about −3 °C. The forecast is +3 °C, about six degrees warmer.",
    "About 6 °C colder than standard": "Measure from standard to the forecast on a thermometer. From −3 °C up to zero is three degrees and up to +3 °C adds three more. That’s about six degrees warmer.",
    "About 12 °C warmer than standard": "Twelve degrees is the difference between standard at sea level and this forecast. At 9,000 ft, standard has already dropped about 18 °C to −3 °C. The forecast sits about six degrees above that."
  },
  "gl8p-08": {
    "IFR": "An 800 ft ceiling would put this report in IFR. FEW008 has too little coverage to count as a ceiling. Start with BKN025 at 2,500 ft. With 9 SM visibility, that gives MVFR.",
    "VFR": "Nine miles meets the visibility test for a green VFR marker. The ceiling also has to be above 3,000 ft. BKN025 sets it at 2,500 ft, making MVFR the more restrictive category.",
    "LIFR": "LIFR takes a ceiling below 500 ft or visibility under 1 SM. FEW008 gives no ceiling. The broken layer at 2,500 ft sets the ceiling and puts this 9 SM report in MVFR."
  },
  "gl8p-09": {
    "MVFR": "Marginal visibility starts at 3 SM. The group in effect at 1630Z forecasts just 2 SM in mist, which falls in the IFR band even with a high ceiling.",
    "VFR": "OVC045 puts the ceiling at 4,500 ft, enough for the VFR category on that measure. Check the horizontal view too. At 1630Z the 2 SM visibility sets the category at IFR.",
    "LIFR": "Mist alone doesn’t tell you how restricted the view will be. The forecast gives 2 SM, within IFR. LIFR would take visibility below 1 SM or a ceiling below 500 ft."
  },
  "gl8p-10": {
    "IFR": "The key boundary here is 500 ft. OVC004 gives only 400 ft, low enough for the more restrictive LIFR category even after visibility improves.",
    "MVFR": "At exactly 3 SM, visibility has made it into the marginal band. The overcast is still at 400 ft. That’s below 500 ft, so the station remains LIFR.",
    "VFR": "Three miles alone gives MVFR on the map. Look up as well. The overcast starts just 400 ft above the airport, and that ceiling keeps the report in LIFR."
  },
  "gl8p-11": {
    "A cold front": "Look at the shape of the leading edge. A cold front has blue triangles. These red semicircles mark a warm front and point in its direction of advance.",
    "An occluded front": "An occluded front uses both triangles and semicircles on the same side of a purple line. Here every mark is rounded and the line is red, the symbol for a warm front.",
    "A trough": "A trough usually appears as a dashed line tracing an elongated area of low pressure. The red semicircles here show warm air advancing into cooler air along a warm front."
  },
  "gl8p-12": {
    "Rain will be heavier at A": "Dark green at A on the surface forecast means at least a 55% chance of measurable rain. The rain itself could still be light. Use radar and reports to check intensity as the time approaches.",
    "Visibility will be better at B": "Light green at B means a lower chance of measurable rain than dark green at A. Fog alone could cut visibility at B. Check visibility separately even though rain is more likely in the darker area.",
    "The front has passed B already": "Follow the front’s line and symbols to locate the boundary. The greens show rain probability at the valid time, from 25% to under 55% in light green and at least 55% in dark green."
  },
  "gl8p-13": {
    "5,500 ft above the field, or 9,500 ft MSL": "A METAR gives cloud height above the station. The static Aviation Clouds Forecast uses mean sea level. Read 055 as 5,500 ft MSL, then subtract 4,000 ft for about 1,500 ft above the field.",
    "550 ft above the field, or 4,550 ft MSL": "The static Aviation Clouds Forecast uses hundreds of feet MSL. Multiply 55 by 100 to get 5,500 ft above sea level. The field already sits 4,000 ft above sea level, leaving about 1,500 ft between field and cloud.",
    "550 ft MSL, well below the field": "Sea level is the right reference. The static Aviation Clouds Forecast uses hundreds of feet, so 055 means 5,500 ft MSL. Subtract the 4,000 ft field elevation to get 1,500 ft above the field."
  },
  "gl8p-14": {
    "Rely on the last hour that shows all of your chosen layers": "The short-range slider stops at 18 hours. Weather can change before you fly back. Switch to extended range, select tomorrow evening and check which layers have forecasts for that time.",
    "Increase the forecast altitude to extend the valid period": "Moving the altitude control shows a different slice of the atmosphere at the same time. Change the time slider to extended range instead, then see which forecasts cover your return.",
    "Use the current METAR and check the winds aloft for the return": "Today’s METAR can’t tell you tomorrow evening’s ceiling, and a wind forecast leaves that gap open. Extended range reaches seven days for some products. Check availability and update again closer to departure."
  },
  "gl8p-15": {
    "MRGL": "The two greens can be easy to confuse. Dark green MRGL is the first numbered severe risk. Look for pale green TSTM for general thunderstorms outside that scale.",
    "SLGT": "Slight sounds mild, but SLGT is level 2 for severe weather. The general thunderstorm area is labeled TSTM. Even storms there can produce dangerous outflow and lightning.",
    "ENH": "ENH is short for Enhanced, level 3 on the severe weather scale. Look outside the numbered areas for TSTM. Those general thunderstorms still call for a wide detour."
  },
  "gl8p-16": {
    "The outlook confirms a storm is at the airport now.": "TSTM marks an area where thunderstorms are possible during the outlook period. It gives no exact storm location at this moment. The airport can be clear now and have storms by the time you need fuel.",
    "The clear report cancels the local thunderstorm forecast.": "A clear METAR describes one place at observation time. Day 1 covers many hours, so both reports can fit. Check the outlook discussion for timing and pick a backup fuel stop before storms could block this one."
  },
  "fg12-1": {
    "From 110° magnetic at 12 kt, gusting to 18 kt": "The speeds are right. A coded METAR gives direction from true north, so KINK reports wind from 110° true at 12 kt gusting to 18. Account for variation before comparing it with a magnetic runway heading.",
    "From 110° true at 12 kt, gusting to 30 kt": "G18 already gives the peak speed, 18 kt. The increase over 12 kt is just 6 kt. Read the whole group as wind from 110° true at 12 kt gusting to 18.",
    "From 110° magnetic at 12 kt, gusting to 30 kt": "Split 11012G18KT at the G. The first part uses true north and gives wind from 110° true at 12 kt. The gust peaked at 18 kt, just 6 kt faster. A 30 kt gust would read G30."
  },
  "fg12-2": {
    "1856Z": "KMDW made this special observation at 1856Z. Go to the remarks for the start of the rain. Read RAB35 as “rain began at minute 35,” or 1835Z.",
    "1821Z": "The 35 is a minute on the clock. Subtracting 35 minutes from 1856Z would give 1821Z. Instead, keep the hour and use minute 35. The rain began at 1835Z.",
    "1735Z": "When the hour differs from the observation hour, the remark includes it. Here B35 gives minutes alone. Use the 18 from KMDW’s 1856Z report to get 1835Z."
  },
  "fg12-3": {
    "Overcast at 5,000 ft, RVR 2,200 ft on runway 04": "Keep the visual range of 2,200 ft on Runway 04. For OVC005, multiply 5 by 100 to get a 500 ft ceiling. A 5,000 ft layer would read OVC050.",
    "Overcast at 500 ft, RVR 400 ft on runway 22": "Read R04/2200 from left to right. The runway number comes first, then the range along it. At KJFK that gives 2,200 ft on Runway 04 under a 500 ft overcast.",
    "Overcast at 5,000 ft, RVR 400 ft on runway 22": "OVC005 gives a 500 ft ceiling. Read R04/2200 as Runway 04 with a visual range of 2,200 ft. Today a U.S. report would spell out the unit with R04/2200FT."
  },
  "fg12-4": {
    "700 ft AGL, setting the ceiling": "The 700 ft base is right. Look at the letters before both heights on the KLAX line. Both say SCT, so neither layer covers enough sky to establish a ceiling.",
    "7,000 ft AGL, with no reported ceiling": "Multiply 007 by 100 to put the scattered clouds 700 ft above KLAX. A 7,000 ft base would read SCT070. Either way, a scattered layer alone gives no ceiling.",
    "7,000 ft AGL, setting the ceiling": "Read the amount and height separately. SCT tells you this layer falls short of ceiling coverage. The 007 puts it only 700 ft above KLAX. The higher SCT250 also leaves the report without a ceiling."
  },
  "fg15-1": {
    "0000Z at the start of the 13th": "In 1324 the 24 marks midnight at the end of the 13th. Stopping at the start of the 13th would skip that whole day. KMEM’s forecast ends as the 14th begins.",
    "1800Z on the 14th": "The 18 in 1218 belongs to the start of the KMEM forecast. For the end, read 1324 as 24Z on day 13. That’s the same midnight as 0000Z on day 14.",
    "1800Z on the 13th": "From 1800Z on the 12th to 1800Z on the 13th covers 24 hours. KMEM’s 1324 gives you another six hours, taking this 30-hour forecast to 0000Z on the 14th."
  },
  "fg15-2": {
    "Prevailing mist for the entire forecast": "KOKC starts with 5 SM in mist. TEMPO 0513/0516 allows brief drops to 1½ SM between 13Z and 16Z, including 1430Z. The new prevailing group at 1600Z forecasts visibility over 6 SM.",
    "A 40% chance of thunderstorms with rain": "Check the day on PROB40 0600/0606. That storm chance belongs to the 6th in this older example. At 1430Z on the 5th, TEMPO 0513/0516 warns of temporary visibility of 1½ SM in mist."
  },
  "fg15-3": {
    "Thunderstorms with rain, 2 SM and an 800 ft overcast for 40% of the 00Z–06Z period on day 6": "In this older KOKC forecast, PROB40 gives a 40% chance of the listed storm conditions between 00Z and 06Z on day 6. It gives no duration. Current NWS TAFs use PROB30 for probability groups.",
    "A 40% chance of thunderstorms with rain, 2 SM and an 8,000 ft overcast from 00Z to 06Z on day 6": "Keep the 40% chance and check OVC008CB. Multiply 8 by 100 for an 800 ft overcast with cumulonimbus. An 8,000 ft overcast would have 080 between OVC and CB.",
    "Thunderstorms with rain, 2 SM and an 8,000 ft overcast for 40% of the 00Z–06Z period on day 6": "Read PROB40 as a 40% chance during the six-hour window, with no promise about duration. OVC008CB puts the overcast at 800 ft. Those conditions include thunderstorms with rain and just 2 SM visibility."
  },
  "fg17-1": {
    "From 210° true at 23 kt, +4 °C": "Keep the two blank spaces on the DEN row. At 9,000 ft, split 2321-04 into pairs. The wind is from 230° true at 21 kt. The sign on the last pair gives −4 °C.",
    "From 230° true at 21 kt, +4 °C": "The wind is correct. Compare DEN’s 2321-04 with STL’s 2332+02 in the same column. The sign before the last pair matters. Denver has −4 °C with wind from 230° true at 21 kt.",
    "From 210° true at 23 kt, −4 °C": "Wind direction comes first. In 2321-04, multiply 23 by ten for 230° true. Take the next pair directly as 21 kt. The final −4 °C is right."
  },
  "fg17-2": {
    "From 230° true at 119 kt, −60 °C": "Those numbers fit STL at 39,000 ft. Move left one column to 730649. The 73 still gives 230° true, but adding 100 to 06 gives 106 kt and the final 49 means −49 °C.",
    "From 230° true at 106 kt, −60 °C": "Stay in the same box for wind and temperature. The 106 kt wind comes from 730649. Its last two digits give −49 °C. The 60 belongs to the neighboring 39,000 ft column.",
    "From 230° true at 119 kt, −49 °C": "Both STL groups start with 73, so use the temperature to hold your place. The group ending in 49 has 06 in the middle. Restore 100 kt for 106 kt at 34,000 ft."
  },
  "fg17-3": {
    "HLC, because 6,000 ft is within 2,500 ft of the station": "HLC shows 1707-01, which includes −1 °C. AMA’s 2714 is the group with no temperature.",
    "AMA, because the temperature there is 0 °C": "A zero temperature is printed as +00, as in AMA’s 9,000 ft group. A missing temperature means the level is within 2,500 ft of the station.",
    "HLC, because the temperature there is 0 °C": "HLC’s 1707-01 includes a temperature of −1 °C. The group without one is AMA’s 2714, and a missing temperature is not the same as 0 °C."
  },
  "gl8t-01": {
    "4,000 ft AGL from the 1353Z METAR": "The 4,000 ft ceiling was current at 1353Z. Look at the special report just eight minutes before your check. By 1412Z the lower clouds were broken, setting a new ceiling at 900 ft.",
    "4,000 ft AGL from the 1412Z SPECI": "You’re in the newest report. Work up from the lowest layer and stop at the first broken or overcast group. BKN009 sets a 900 ft ceiling before you reach OVC040.",
    "900 ft AGL from the 1353Z METAR": "At 1353Z those 900 ft clouds were scattered, too little coverage for a ceiling. The change to broken in the 1412Z SPECI is what makes 900 ft the new ceiling."
  },
  "gl8t-02": {
    "Only the earlier arrival falls in the probability window": "The probability window crosses midnight. Read 1901 as 0100Z on the 19th. At 0030Z you’re still inside it by half an hour, so the delay leaves both arrivals exposed to the storm risk.",
    "Only the later arrival falls in the probability window": "Start at 1822, or 2200Z on the 18th. The original 2330Z arrival is already 90 minutes into the window. It stays open until 0100Z on the 19th, covering the later arrival too.",
    "Neither arrival falls in the probability window": "The good visibility in the FM group is the prevailing forecast. Check the overlapping PROB30 separately. From 2200Z through midnight to 0100Z, thunderstorms are possible at either arrival time."
  },
  "gl8t-03": {
    "The original outlook and the fact that home is still VFR": "The early rain is evidence that the outlook’s timing may be off. Even while home stays VFR, check recent reports ahead, the latest forecasts and any route hazards before deciding.",
    "The nearest station with good weather, regardless of the route": "A nearby airport works as a diversion only if you can reach it safely. Compare the rain’s actual progress with updated forecasts along the route and check for hazards between you and that airport."
  },
  "gl8t-04": {
    "Check only whether the lunch airport’s runway will still be open": "You could have an open runway after lunch and a front across the route home. Try a later departure on the forecast map and find a safe place to stop or wait.",
    "Use the outbound observations for both legs since the route is the same": "The airports stay put while the front moves. Slide your return an hour later and check each leg again. Decide where you could land early or whether you’d stay at the lunch stop."
  },
  "gl8t-05": {
    "/TM 1620 /FL270 /TP B738 /TB LGT": "The jet’s timing fits, but it was at FL270, far above your crossing. A C172 at 6,500 ft reported moderate turbulence at the same time. Give that report more weight and reconsider the crossing.",
    "/TM 0930 /FL065 /TP C172 /TB LGT": "The 0930Z Skyhawk flew at your altitude a full seven hours before your ETA. At 1620Z a Skyhawk found moderate turbulence at that same altitude. Reconsider the ridge crossing in light of that change.",
    "/TM 0930 /FL270 /TP B738 /TB MOD": "The jet also reported moderate turbulence, but at FL270 seven hours earlier. The 1620Z Skyhawk gives you a closer comparison. It’s a similar airplane at your crossing altitude just ten minutes before your ETA."
  },
  "gl8t-06": {
    "Radar displays only liquid rain that reaches the surface": "Radar can pick up rain, snow or hail aloft even if nothing reaches the ground. It can also miss rain near the surface when a ridge blocks the beam or the beam passes above it.",
    "The rain report must be a forecast from the radar site": "The station can observe raindrops directly while a distant radar samples air well above them. A ridge can also block the beam. Take the rain report seriously even with no echo displayed."
  },
  "gl8t-07": {
    "It improves to VFR with the visibility": "Six miles clears the visibility threshold. Check the ceiling boundary carefully. BKN030 puts it exactly at 3,000 ft, still MVFR. For green, a reported ceiling has to be higher than that.",
    "It stays MVFR because of the visibility": "The limiting factor changes. At 5 SM both values were marginal. At 6 SM visibility qualifies for VFR, leaving the 3,000 ft broken layer as the reason the station stays MVFR."
  },
  "gl8t-08": {
    "BKN050": "BKN050 would put the base 5,000 ft above this airport, or 8,000 ft MSL. The forecast base at 5,000 ft MSL is only 2,000 ft above the runway. That would read BKN020.",
    "BKN030": "The 3,000 ft marks where the runway sits above sea level. Measure upward from there to the forecast base at 5,000 ft MSL. That leaves 2,000 ft above the station, coded BKN020."
  },
  "gl8t-09": {
    "Moderate turbulence on the downwind side of the pass": "Check Tango for turbulence downwind of the ridge. Sierra can warn of mountain obscuration or IFR conditions. Compare cloud bases in feet MSL with the 6,000 ft pass even when both airports report VFR.",
    "Moderate icing in clouds over the higher terrain": "For moderate icing you’d check Zulu. Sierra can flag a ridge hidden by cloud even in warm air. Check whether you’ll be able to see and safely clear the pass at your planned time."
  },
  "gl8t-10": {
    "The peak intensity of the next storm on your route": "Enhanced is level 3 for the regional risk of severe storms. Individual cells can vary greatly. Check the discussion for timing and get fresh reports before committing to tomorrow’s return.",
    "The chance of any rain at your destination": "A forecast for rain at the destination answers a different question. Enhanced describes severe storm risk across the region. A storm could block the route home while the runway stays dry."
  },
  "gl8t-11": {
    "At least 10 miles": "Ten miles puts you only halfway to the AIM’s recommended minimum here. The intense echo alone calls for at least 20 miles, even without a severe warning. Stay well clear of the anvil.",
    "At least 5 miles": "Marginal describes the region’s severe weather risk. A single intense cell can still produce dangerous turbulence well beyond the rain. Give this storm at least 20 miles and more room as needed."
  }
};

export default applyFeedback(notes, rev);
