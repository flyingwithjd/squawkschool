// GL10 lesson text · Airspace. Sources: PHAK Ch 15; AIM Ch 3; 14 CFR 91.117, 91.126–91.135, 91.155–91.159, 91.215, 91.225, 61.89, 61.95; FAA Chart Users' Guide.
export default {
  sections: [
    { id: "overview", label: "Airspace overview · PHAK 15 · AIM 3-1", title: "What airspace are you in?",
      body: `<p><strong>You’re 15 NM from the airport at 2,500 ft MSL.</strong> Another pilot says, “We’re under Bravo, so let’s stay level.” Can you still enter Class B without climbing?</p>
<p><strong>Start at the runway.</strong> Choose B in the 3D model. The central area reaches the ground. Each section with a raised floor is an [[airspace shelf|Airspace shelf]]. Turn the model with View and follow the bottom edges inward. The dimensions are examples. Airports here sit on flat ground at sea level.</p>`,
      viz: [{ type: "airspace" },{ type: "shelf-flight" }],
      body2: `<p><strong>Try a crossing.</strong> In Fly a route, follow the dot at the center of the airplane. At 15 NM, Class B starts at 3,000 ft MSL. At 2,500 ft you’re in Class E. Climbing 500 ft puts you on the floor of Bravo. If you stay level and fly inward instead, <strong>the floor drops to the surface at 10 NM</strong>. Either way you need clearance before you reach Bravo. Leave yourself room to turn away.</p>
<h3>What does controlled mean?</h3>
<p>In the U.S., [[controlled airspace|Controlled airspace]] includes A, B, C, D and E. ATC services vary with the class and whether you’re flying IFR or VFR. Class E is controlled even though a basic VFR crossing generally needs no call. Class G is [[uncontrolled airspace|Uncontrolled airspace]]. Weather and operating rules still apply. <span class="src">PHAK 15 · AIM 3-2-1 · AIM 3-3</span></p>
<p><strong>Trace each leg.</strong> Find your class at the planned altitude, then check pilot privileges, radio calls, equipment and weather. Check for [[special use airspace|SUA]], TFRs and military training routes too. These can affect a flight through several classes.</p>
<p><strong>Who is responsible for entry?</strong> You are, even with flight following. If Center ends radar service before you reach a Class C shelf, call the facility providing Class C service early enough to stay outside if necessary. A squawk code from Center can’t establish communication with the next controller. <span class="src">AIM 3-2-1 · AIM 3-2-4</span></p>`,
      kdr: { k: "Airspace classes and their requirements.", d: "Identify the class at any point on your route and what it requires.", r: "Assuming 'controlled' means 'clearance required.'", codes: ["PA.I.E.K1", "PA.I.E.K2"] } },
    { id: "classes", label: "Classes A–D · AIM 3-2", title: "Airspace classes A–D",
      body: `<p><strong>Your VFR route leads straight into a busy airport’s airspace.</strong> Call the facility providing service early enough to turn away. If the reply is “stand by,” listen for two things. Did the controller use your call sign? Does this particular boundary require a clearance?</p>
<ul><li><strong>Class C or D.</strong> For normal VFR arrival or transit, establish and maintain two-way communication. “Skyhawk One Two Three Alpha Bravo, stand by” establishes contact. “Aircraft calling, stand by” leaves you outside. Obey any instruction to remain outside, even if you hear your call sign.</li>
<li><strong>Class B.</strong> Wait for an explicit clearance into Bravo. Flight following, a transponder code and “radar contact” all leave that task open.</li>
<li><strong>Class A.</strong> Plan to stay out on a VFR flight. [[Class A airspace]] generally runs from 18,000 ft MSL through FL600 and requires IFR unless specifically authorized.</li></ul>
<p>At a towered airport <strong>clearance to land is a separate step.</strong> At a part-time Class D field, check the Chart Supplement and current NOTAMs for hours and the class when the tower closes. It may become Class E or G. <span class="src">AIM 3-2-2 to 3-2-5 · 14 CFR 91.129–91.135</span></p>
<h3>Sketch the shape before you go</h3>
<p>The chart gives actual limits in MSL. Start with these typical shapes, then check the specific airport.</p>
<ul><li>[[Class B airspace]] fits local traffic flows, often with a surface core and shelves reaching 10,000 ft MSL.</li>
<li>[[Class C airspace]] usually has a 5 NM surface core and a shelf out to 10 NM. The shelf often begins 1,200 ft above the airport. The core and shelf typically end 4,000 ft above the airport. A separate outer area usually reaches 20 NM. VFR participation in Class C services there is voluntary.</li>
<li>[[Class D airspace]] typically extends from the surface to 2,500 ft above the airport.</li></ul>
<p>In a typical trainer, plan on a two-way radio, altitude-reporting transponder and ADS-B Out for B and C. Equipment requirements also extend above them and through some surrounding airspace. D alone requires two-way communication for normal VFR entry. Check for overlapping equipment rules. <span class="src">AIM 3-2 · 14 CFR 91.215, 91.225</span></p>
<p class="note"><strong>Flying solo as a student?</strong> For a private pilot student, a Bravo transit requires specific training and a current endorsement for that Class B area. Takeoff or landing at a Class B airport has separate training and endorsement requirements. Each endorsement must be within the preceding 90 days. Some primary airports bar student takeoffs and landings altogether. <span class="src">14 CFR 61.95 · 91.131 · Part 91 App D §4</span></p>`,
      viz: { type: "worked", opts: { example: "gl10/classes" } },
      kdr: { k: "Class A, B, C and D dimensions, entry and equipment.", d: "Get a Class B clearance; establish two-way communication for C and D.", r: "Entering Class C or D after 'aircraft calling, standby.'", codes: ["PA.I.E.K1", "PA.III.A.K4", "PA.I.E.R1"] } },
    { id: "eg", label: "Class E and G · AIM 3-2-6, 3-3", title: "Class E and Class G airspace",
      body: `<p>Follow the airplane from the map strip to the side view at <strong>4,900 ft MSL</strong>. The ground stays at 4,000 ft MSL, so you are 900 ft above it. The open circle marks the other side at the same altitude. The gold bracket shows how far the airplane is from the Class E floor. Switch from <strong>West</strong> to <strong>East</strong> without climbing. Why do the daytime cloud rules change?</p>
<p>On the west side, [[Class E airspace]] starts at 1,200 ft AGL. On the east side a [[magenta vignette|Magenta vignette]] brings the floor down to 700 ft AGL. You go from uncontrolled <strong>Class G</strong> into controlled <strong>Class E</strong> at the same altitude. Under basic VFR, Class E alone requires no call or clearance. Equipment, weather and local rules still apply. <span class="src">AIM 3-2-6, 3-3 · FAA Aeronautical Chart User's Guide</span></p>
<p>Try <strong>4,700 ft MSL</strong> on the east side, then move up one tick. Exactly at the base, use the weather minimums for the airspace directly below. This example is away from airport surface areas and traffic patterns. It only compares weather rules. Allow room for terrain, obstacles, altitude error and changing weather. <span class="src">14 CFR 91.155(e) · 61.89</span></p>
<h3>Other Class E floors and equipment</h3>
<p>Dashed magenta outlines a Class E surface area. A blue vignette can show a floor of 1,200 ft AGL or higher next to Class G. Read the labels and the current legend. If no other designation applies, expect 1,200 ft AGL on a U.S. sectional. <span class="src">FAA Aeronautical Chart User’s Guide</span></p>
<p>[[Victor airways|Victor airway]] usually have a Class E base at 1,200 ft AGL and extend to just below 18,000 ft MSL. A lower designation can still put you in Echo below the airway. In the contiguous U.S. the general Class E layer runs from 14,500 ft MSL to just below 18,000 ft, excluding airspace below 1,500 ft AGL and certain special use areas. Most routes have a lower Class E floor. Class E also lies above FL600. <span class="src">14 CFR 71.71 · AIM 3-2-6</span></p>
<p><strong>A tower in Class G?</strong> Yes. Even there, a VFR flight to, from, through or on the airport normally needs two-way tower communication while the tower operates. At or below 2,500 ft AGL establish it before coming within 4 NM unless ATC directs or authorizes otherwise. <span class="src">14 CFR 91.126(d)</span></p>
<p>In Class E over the contiguous U.S., a normally equipped Skyhawk generally needs an altitude-reporting transponder and ADS-B Out at and above 10,000 ft MSL when more than 2,500 ft AGL. Other rules can require equipment lower. <span class="src">14 CFR 91.215, 91.225</span></p>`,
      viz: { type: "efloor" },
      kdr: { k: "Class E and Class G; chart depiction.", d: "Read vignettes and dashed lines to find the floor of controlled airspace.", r: "Confusing the 700-ft transition area with a surface area.", codes: ["PA.I.E.K1", "PA.I.E.K2"] } },
    { id: "chart", label: "Airspace on the chart · Chart User's Guide · AIM 3-2", title: "How each class looks on a sectional",
      body: `<p><strong>Follow the route in from the west.</strong> You’re at 2,500 ft MSL. You’ve already checked that the airplane has the required equipment. Why can you pass one blue line on the Bravo example and need clearance at the next?</p>
<p><strong>Read the sector.</strong> Put a finger where you plan to cross. Follow the line around that point to its label. Check where the next sector begins.</p>
<ul><li><strong>Solid blue</strong> outlines Class B and <strong>solid magenta</strong> outlines Class C. Read ceiling over floor in hundreds of feet MSL. A label of 41 over 13 means 1,300 to 4,100 ft MSL. SFC means the surface.</li>
<li><strong>Dashed blue</strong> outlines Class D. A boxed 42 includes 4,200 ft MSL. A minus sign before 42 excludes the top altitude.</li>
<li><strong>Dashed magenta</strong> marks Class E at the surface. A soft magenta band marks a change to a 700 ft AGL floor on the faded side. Check what lies below it.</li></ul>
<p><strong>Check the small print.</strong> A + before a Bravo floor means Class B starts <em>above</em> that altitude. A T for a Charlie ceiling takes Charlie up to, but excludes, the overlying Bravo floor. <span class="src">FAA Aeronautical Chart User’s Guide · AIM 3-2</span></p>`,
      viz: [{ type: "airchart" }, { type: "sectional-find" }],
      body2: `<p><strong>Try Norfolk.</strong> On the FAA practice figure, the shelf west of the airport starts at 2,000 ft MSL. To the south the floor is only 1,200 ft MSL. At 1,500 ft you can be below one shelf and inside the other. Check the entire route for other airspace and obstacles. Use current charts and NOTAMs for flight.</p>
<h3>Read the rest of the chart</h3>
<ul><li>At an obstruction, the top number gives the elevation of the tip in feet MSL. The number in parentheses gives the height above the ground. Compare your MSL altitude with the top number.</li>
<li>RP 20 indicates a right pattern for Runway 20. A circled C identifies the common traffic advisory frequency (CTAF). A star after the tower frequency indicates part-time operation. Check the Chart Supplement for details.</li>
<li>An offshore W- label identifies a warning area. These areas start 3 NM outward from the U.S. coast. Look up the limits, times and activity before deciding whether to cross. <span class="src">FAA Aeronautical Chart User’s Guide · AIM 3-4-4</span></li></ul>`,
      kdr: { k: "Identify Class B, C, D, E and G on a sectional, including shelf labels and vignettes.", d: "Find the floor and ceiling of every airspace along your route on the chart.", r: "Climbing into a Class B or C shelf because you misread its floor.", codes: ["PA.I.E.K1", "PA.I.E.K2"] } },
    { id: "wx", label: "Basic VFR weather minimums · 14 CFR 91.155", title: "Basic VFR weather minimums",
      body: `<p>At 4,500 ft MSL in Class E you can see 8 miles. A flat cloud base is at 4,900 ft MSL. Would you fly underneath at this altitude? <strong>You’re 100 ft short.</strong> Good [[flight visibility]] helps you spot traffic ahead. [[Cloud clearance]] also buys time if an airplane emerges from a cloud.</p>
<p><strong>Class C, D and E below 10,000 ft MSL</strong> use <strong>3–152</strong>. Picture yourself between layers. You need 3 statute miles (SM) of flight visibility, 1,000 ft above the tops below you, 500 ft below the base overhead and 2,000 ft horizontally beside a cloud. Try each measurement on the airplane.</p>
<p>In <strong>Class B</strong> keep 3 SM and stay clear of clouds. In <strong>Class E at or above 10,000 ft MSL</strong>, allow 5 SM, 1,000 ft both above and below, and 1 SM horizontally. Exactly at the base of a Class E area, apply the weather minimums of the airspace directly below. <span class="src">14 CFR 91.155</span></p>
<p class="note"><strong>Solo student?</strong> Flight or surface visibility below 3 SM by day or 5 SM at night rules out solo flight. You also need visual reference to the surface. Honor any stricter instructor limits and leave a margin for change. <span class="src">14 CFR 61.89(a)</span></p>`,
      viz: [{ type: "vfrmins" }, { type: "experiment", opts: { id: "margin" } }],
      body2: `<p><strong>Does the cloud leave you a way through?</strong> At a field 1,000 ft above sea level, [[BKN030|Cloud cover]] means a broken layer 3,000 ft above the field. That puts the base at 4,000 ft MSL. Directly underneath in Class E, subtract 500 ft. Compare the resulting 3,500 ft with your terrain and personal limits. Lower the base in the diagram. If the gap closes, turn away while you have room.</p>
<h3>Which visibility counts at the airport?</h3>
<p>Inside a B, C, D or E surface area designated for an airport, basic VFR flight under a [[ceiling]] lower than 1,000 ft is prohibited. To take off, land or enter the pattern, you also need 3 SM reported [[ground visibility]]. Use flight visibility for that test only if ground visibility is unreported. Being able to see a distant tower through a gap in the mist can fool you. <span class="src">14 CFR 91.155(c), (d)</span></p>
<h3>Class G by day and night</h3>
<p><strong>At or below 1,200 ft AGL</strong> by day, use 1 SM and stay clear of clouds. By night use 3 SM and 1,000 above, 500 below, 2,000 horizontal in feet. A narrow night exception allows an airplane below 1,200 ft AGL in the traffic pattern within ½ mile of the intended runway to stay clear of clouds with at least 1 SM when visibility is below 3 SM. Student solo limits still apply.</p>
<p><strong>Above 1,200 ft AGL</strong> and below 10,000 ft MSL, use 1 SM by day or 3 SM by night and the same cloud distances as Class D. Above 1,200 ft AGL and at or above 10,000 ft MSL, use the high Class E minimums. <span class="src">14 CFR 91.155(a), (b)</span></p>
<h3>Can you go above that layer?</h3>
<p>You’re flying solo as a student. A solid cloud deck ahead would hide the ground. Keep visual reference to the surface and change the plan early. Flying VFR above an undercast is called [[VFR over the top]]. A similar phrase, [[VFR-on-top]], describes an ATC authorization for an IFR flight. <span class="src">14 CFR 61.89(a)(7) · AIM 4-4 · PHAK Glossary</span></p>
<h3>What changes with special VFR?</h3>
<p>[[Special VFR]] requires an <strong>ATC clearance</strong>. It can apply below 10,000 ft MSL within the lateral limits of controlled airspace extending to the surface for an airport. Check for fixed-wing exclusions in Part 91 Appendix D, section 3. In an airplane stay clear of clouds with at least 1 SM flight visibility. For takeoff or landing you also need at least 1 SM ground visibility if reported.</p>
<p>Outside sunrise to sunset the pilot must meet the applicable instrument flight requirements and the airplane must be IFR equipped. Alaska uses the sun 6° below the horizon as the cutoff. Student solo limits still apply. If the lower route would box you in, wait or divert. <span class="src">14 CFR 91.157 · 91.205(d) · 61.89</span></p>`,
      kdr: { k: "Basic and special VFR weather minimums.", d: "Compute the minimums for any class and altitude, day or night.", r: "Scud running in Class G; mixing up the 10,000-ft change.", codes: ["PA.I.E.K1", "PA.I.E.K4"] } },
    { id: "sua", label: "Special use airspace · AIM 3-4", title: "Special use airspace",
      body: `<p><strong>Read the label.</strong> Two blue hatched boundaries cross your route. One reads R- and the other P-. Does the same decision apply? [[Special use airspace|SUA]] confines certain activities, limits other flights or does both. Color narrows the choices. Read the identifier to decide what to do.</p>
<p>Two types are <strong>regulatory</strong>. A [[prohibited area]] (P-) protects a security or national interest. Remain outside unless the using agency has authorized you. A [[restricted area]] (R-) can protect you from invisible hazards such as artillery fire. Check the area, altitudes and times. If restrictions apply, get advance permission from the using or controlling agency or stay clear. <span class="src">14 CFR 73.13 · 73.83 · 91.133</span></p>
<p>Blue hatching offshore with a W- marks a [[warning area]]. It extends from 3 NM off the U.S. coast and can include international waters. Find out what hazardous activity is taking place before deciding to cross. <span class="src">AIM 3-4-4</span></p>
<h3>What about magenta?</h3>
<ul><li>A named [[military operations area|MOA]] separates military training from IFR traffic. VFR pilots may enter, but a jet can change altitude and direction very quickly. Check status with Flight Service. Contact the controlling agency for traffic advisories before entering an active MOA. Use extreme caution and consider going around.</li>
<li>An [[alert area]] (A-) warns of intensive training or unusual flight activity. Everyone shares responsibility for avoiding collisions.</li>
<li>Look for a security note beside a broken magenta boundary. Pilots are asked to avoid a national security area ([[NSA]]) voluntarily. A temporary prohibition announced by NOTAM makes avoidance mandatory. <span class="src">AIM 3-4-5, 3-4-6, 3-4-8 · 14 CFR 99.7</span></li></ul>`,
      viz: [{type:"suachart"}, {type:"sua-crossing"}],
      body2: `<p><strong>Read the margin.</strong> Find the identifier in the chart’s special use airspace table. Compare the published altitude limits and hours with your planned crossing. Identify the controlling agency and frequency when shown. In the exercise, try the same route at 5,500 and 9,500 ft MSL.</p>
<p><strong>Is it active now?</strong> Read the full schedule. “And by NOTAM” allows additional times. Routine published times may have no activation NOTAM. Check current notices, including Center NOTAMs, and ask the using or controlling agency for status. Plan a way around if you can’t confirm the route is available. <span class="src">AIM 3-4-9 · FAA Aeronautical Chart User’s Guide</span></p>
<p>Temporary restricted areas and temporary MOAs can intersect your route with no boundary on the sectional. Check Domestic Notices, FAA special use airspace information and the appropriate ATC facility. Controlled firing areas ([[CFA]]) stay off the chart for a different reason. Observers suspend hazardous activity as soon as a nonparticipating aircraft might approach. <span class="src">AIM 3-4-1, 3-4-7</span></p>`,
      kdr: { k: "Special use airspace types and how to check status.", d: "Find the times and controlling agency in the chart margin.", r: "Entering an active restricted area; assuming a MOA is inactive.", codes: ["PA.I.E.K3", "PA.I.D.K1a"] } },
    { id: "other", label: "Other airspace areas · AIM 3-5", title: "What else crosses your route?",
      body: `<h3>Crossing VR1207?</h3>
<p>A [[military training route]] (MTR) can carry traffic faster than 250 knots below 10,000 ft MSL. <strong>IR</strong> operations use IFR even in clear weather. <strong>VR</strong> operations use VFR. The digits tell you something different.</p>
<ul><li><strong>VR1207</strong> has four digits. No segment is above 1,500 ft <strong>AGL</strong>. At 5,500 ft MSL over terrain at 4,300 ft MSL, you’re only 1,200 ft AGL.</li>
<li><strong>[[IR21|Military training route]]</strong> represents <code>IR021</code>. The chart drops leading zeros. Three digits or fewer on the chart mean at least one segment is above 1,500 ft AGL. It could be another segment entirely.</li></ul>
<p>The line shows the center. Traffic may be several miles either side. Ask Flight Service about timing, width and altitudes in use. Check the chart note for a [[special military activity route]] where unmanned operations are possible. <span class="src">AIM 3-5-2 · FAA Aeronautical Chart User’s Guide</span></p>
<h3>Flyways, corridors and transition routes</h3>
<p><strong>Where are you relative to Bravo?</strong> A [[VFR flyway]] suggests a path around or beneath it. A [[VFR corridor]] gives you a published opening with vertical and lateral limits. Stay within that opening and watch for traffic funneled into the same space.</p>
<p>A [[VFR transition route]] gives a specific course. Contact ATC where it crosses B, C or D. Give position, altitude, requested route and direction. Remain outside Bravo until explicitly cleared in. Follow the published or assigned route and altitude. <span class="src">AIM 3-5-5</span></p>
<h3>What changed overnight?</h3>
<p><strong>Your route worked yesterday.</strong> Today a wildfire closes part of it at 1400Z. You’ll be inside from 1355Z to 1407Z. That’s seven minutes of overlap even though you arrived before the restriction began. Plan around it or change the timing. Leave room for delays.</p>
<p>Look for [[temporary flight restrictions|TFR]] in the current route NOTAMs. A hazard, relief flights, a major event or a VIP movement can change the route. Read the actual limits, times and exceptions. Recheck before departure and monitor changes. <span class="src">AIM 3-5-3 · 14 CFR 91.137 · 91.141 · 91.145</span></p>
<h3>Which services and local rules apply?</h3>
<ul><li><strong>Radar.</strong> A black [[terminal radar service area|TRSA]] (TRSA) boundary adds optional, encouraged radar service for VFR pilots. Normal rules still apply, including two-way contact before entering the active Class D around the primary airport.</li>
<li><strong>Alaska.</strong> An on-field Flight Service station may offer [[Local Airport Advisory]] within 10 statute miles when there’s no operating tower. You make the landing decision. <span class="src">AIM 3-5-1, 3-5-6 · AIM 4-1-9</span></li>
<li><strong>Special flight rules.</strong> Check Part 93 and current notices for any [[SFRA]]. Near Washington, DC, the inner [[flight restricted zone]] adds tighter restrictions. A separate rule generally requires VFR pilots serving as PIC or second in command within 60 NM of the Washington, DC VOR/DME (<code>DCA</code>) to complete special awareness training and hold the certificate. The training itself gives no entry permission. <span class="src">AIM 3-5-7, 3-5-8 · 14 CFR 91.161 · 93.339</span></li></ul>
<h3>“Jumpers away” near your checkpoint</h3>
<p>For a [[parachute jump area]], check the Chart Supplement, notices and listed contact. Ask for an update early. Look above and ahead for the jump airplane, freefalling jumpers and drifting canopies. Allow room downwind and choose another checkpoint. Silence on frequency proves little. <span class="src">AIM 3-5-4</span></p>
<p><strong>There’s a balloon above the route. Is there room underneath?</strong> An [[unmanned free balloon]] can trail a payload or long antenna that you won’t see until you’re close. Stay well clear, avoid flying beneath it and report the sighting to the nearest FAA ground facility you’re in contact with. <span class="src">AIM 7-6-5</span></p>
<p>Keep looking outside for small targets too. A Part 103 [[ultralight vehicle]] is for one person’s sport or recreation and must meet specific limits. An unmanned aircraft system ([[UAS]]) can be hard to see near a launch or recovery site. Neither a quiet radio nor a blank traffic display guarantees an empty sky. <span class="src">PHAK 15 · AIM 3-5-4 · 14 CFR 103.1 · 105.13</span></p>`,
      viz: [{type:"mtr"}, {type:"vfr-routes"}, {type:"experiment", opts:{id:"avoid"}}, {type:"sky-scan"}],
      kdr: { k: "TFRs, MTRs, published VFR routes, TRSAs, SFRAs.", d: "Check NOTAMs for TFRs; identify MTRs on the route.", r: "TFR violations; low-level military traffic.", codes: ["PA.I.E.K3"] } },
    { id: "rules", label: "Operating rules and equipment · 14 CFR 91", title: "Airspace rules: speed, transponders, altitudes",
      first: { more: "Equipment, speeds and flight following", text: `Your nose points 174° but your <strong>magnetic course</strong> is 182°. Which one counts? In level VFR cruise more than 3,000 ft above the surface, use the course. Below 18,000 ft MSL, that puts you in the even thousands plus 500 ft group. Step back across 180° and see what changes.</p><p>Now put your route just under a Bravo shelf. You might be clear of Class B and still need an altitude-reporting [[transponder|Transponder]] and [[ADS-B Out]]. Look for the [[Mode C veil]]. <span class="src">14 CFR 91.159, 91.215, 91.225</span>` },
      body: `<p><strong>VFR cruising altitudes.</strong> The nose can point east of south while you track west of south. The magnetic course over the ground controls. More than 3,000 ft above the surface and below 18,000 ft MSL in level VFR cruise, use the following altitudes unless ATC authorizes otherwise.</p>
<ul><li><strong>000° through 179°</strong> takes odd thousands plus 500 ft, like 3,500 or 5,500 MSL.</li><li><strong>180° through 359°</strong> takes even thousands plus 500 ft, like 4,500 or 6,500 MSL.</li></ul>
<p>The rule excepts turns and holding in a holding pattern of two minutes or less. At exactly 3,000 ft AGL the rule doesn’t apply. In every case, check terrain, airspace and weather before accepting any altitude. <span class="src">14 CFR 91.159</span></p>
<h3>Where do you need both?</h3>
<p>Take a conventional Skyhawk with an electrical system. Plan on an altitude-reporting transponder and [[ADS-B Out]] in these places.</p>
<ul><li>In Class A, B and C. Also above B and C within their lateral boundaries up to 10,000 ft MSL.</li><li>In the [[Mode C veil]] around each airport listed in Part 91 Appendix D, section 1. The veil reaches 30 NM from the airport and runs from the surface to 10,000 ft MSL.</li><li>In Class E over the lower 48 and D.C. at or above 10,000 ft MSL when <em>more than</em> 2,500 ft above the surface. The transponder rule at those heights covers all airspace there.</li></ul>
<p><strong>Check each rule separately.</strong> Over the Gulf of America, Class E from the U.S. coast out to 12 NM at or above 3,000 ft MSL also requires ADS-B Out. The coastal rule alone doesn’t require a transponder. Review the regulations for aircraft exceptions and deviation procedures. A traffic display using [[ADS-B In]] can’t fulfill an Out requirement. <span class="src">14 CFR 91.215, 91.225 · AIM 4-1-20</span></p>
<h3>Speed and traffic</h3>
<p><strong>Start with indicated airspeed.</strong> Below 10,000 ft MSL the general cap is 250 KIAS. Beneath Bravo or in a designated VFR corridor through it, the limit is 200 KIAS. Outside Bravo, 200 KIAS also applies within 4 NM of a Class C or D primary airport at or below 2,500 ft above the surface unless ATC authorizes or requires otherwise. If an operation requires a higher minimum safe airspeed, §91.117(d) allows that minimum. <span class="src">14 CFR 91.117</span></p>
<p><strong>What does [[flight following|Flight following]] buy you?</strong> Another set of eyes. Radar advisories depend on workload. Safety alerts take priority when ATC recognizes dangerous proximity to traffic, terrain or obstructions. There may be no warning if a conflict goes undetected. Keep scanning and maintain VFR weather minimums.</p>
<p>In Class B, ATC separates VFR flights from other aircraft. In Class C, ATC separates VFR from IFR. Basic advisories in D and E don’t promise separation. Additional services can apply, for example when participating in a TRSA. <span class="src">14 CFR 91.113 · AIM 3-2, 4-1-16, 4-1-18</span></p>`,
      viz: [{ type: "cruisealt" }, {type:"equipment"}],
      kdr: { k: "Speed limits, transponder/ADS-B rules, VFR cruising altitudes, ATC services.", d: "Pick a legal cruising altitude from the magnetic course.", r: "Relying on ATC for separation in Class D or E.", codes: ["PA.I.E.K1", "PA.I.D.K2", "PA.VI.B.K4"] } },
    { id: "scn", label: "Flight decisions", title: "Are you clear to enter?",
      body: `<p>Listen for the words that change what you can do. Check where the next boundary lies.</p>`,
      viz: { type: "scenario", opts: { set: "gl10" } },
      kdr: { k: "Airspace decisions: Class B, Class D and TFRs.", d: "Enter airspace only with the right communication or clearance.", r: "Airspace violations and TFR intercepts.", codes: ["PA.I.D.R3", "PA.VI.A.R1", "PA.III.A.R1", "PA.II.A.R5"] } },
  ],
};

export const reasoning = {
  "rules": {
    question: "Why would you change cruising altitude if the nose still points in the same direction?",
    why: "The magnetic course sets the altitude group. Wind correction can put the nose on the other side of 180°. First check the height above the surface, then use the course for level VFR cruise.",
    change: "You’re level at 4,500 ft MSL over terrain at 1,500 ft MSL on a course of 095°. Does the odd-plus-500 rule apply right here?",
    answer: "No. Subtract the terrain elevation. At exactly 3,000 ft AGL you haven’t crossed the threshold. Over lower ground at this altitude, check again before continuing.",
    find: "hemispheric rule, odd even plus 500, east odd west even, course vs heading, cruising altitude",
    source: "14 CFR 91.159",
  },
  "rules/2": {
    question: "How can a flight avoid Bravo and still need both pieces of equipment?",
    why: "The shelf has a floor. The Mode C veil starts at the surface. In a conventional trainer within the veil, ducking under the shelf can change your clearance requirement while leaving the transponder and ADS-B Out requirements in place.",
    change: "You’re under a Charlie shelf at 700 ft MSL, away from every veil and any other equipment rule. Does Charlie alone require either item here?",
    answer: "No. Below this shelf, Charlie by itself doesn’t require either. Crossing into it adds both, and you need two-way contact before entry. Being outside a carriage rule is no reason to switch equipment off.",
    find: "30 mile circle, under Charlie, Mode C veil, ADS-B In vs Out, transponder required",
    source: "14 CFR 91.215, 91.225 · AIM 4-1-20",
  },
  "other": {
    question: "Could you encounter military traffic two miles before the line on your chart?",
    why: "Yes. The line is the center of a route that can extend several miles on either side. Check the actual segment width, timing and altitudes in use. Start the scan early.",
    change: "You’re at 5,500 ft MSL over 4,300 ft terrain. Does a four-digit route guarantee all traffic is below you?",
    answer: "No. You are only 1,200 ft AGL, within the possible height band. Four digits put every segment at or below 1,500 ft AGL. Get current information for this segment.",
    find: "MTR digits, VR1207, IR21, route width, 1500 feet AGL, military route",
    source: "AIM 3-5-2 · FAA Aeronautical Chart User’s Guide",
  },
  "other/2": {
    question: "Why can two published VFR routes near the same airport have different clearance requirements?",
    why: "Look at the airspace the route actually uses. A flyway avoids Bravo. A true corridor is an opening excluded from it. A transition route can go through Bravo, so that segment requires an explicit clearance.",
    change: "Approach calls you by name and says “stand by” as you approach the Bravo transition. May you enter now?",
    answer: "No. They have heard you, but you still need explicit authorization to enter Class B. Continue on a path outside until cleared.",
    find: "Class B transition, corridor vs flyway, Bravo clearance, stand by, TAC",
    source: "AIM 3-5-5 · 14 CFR 91.131",
  },
  "other/4": {
    question: "The balloon appears well above your path. What could still cross your windshield?",
    why: "An unmanned balloon can trail instruments and a wire. A pilot might see the balloon long before the line becomes visible. Stay well clear, avoid passing underneath and report the sighting.",
    change: "Switch to Jump area. You see one open canopy after a jump call. What would you miss if you watched only that parachute?",
    answer: "Other jumpers may still be in freefall. The open canopy can turn or drift, and the jump airplane may descend. Keep scanning and plan to stay clear of the activity.",
    find: "unmanned free balloons, weather balloon, suspension line, trailing wire antenna, jumpers away, parachute drop zone, skydivers, freefall",
    source: "AIM 7-6-5 · AIM 3-5-4",
  },
  "other/3": {
    question: "Why can an earlier departure still put you inside an active TFR?",
    why: "The relevant times are when you enter and leave the affected airspace. Compare the whole interval with the notice, including its horizontal and vertical limits. Recheck if timing or the notice changes.",
    change: "At your altitude a restriction starts at 1400Z. You expect to enter at 1347Z and exit at 1359Z. Does a two-minute delay matter?",
    answer: "Yes. Now you expect to leave at 1401Z, after activation. A one-minute margin was fragile even before the delay. Change the route or timing.",
    find: "temporarily restricted flight, TFR time overlap, wildfire, NOTAM, VIP",
    source: "AIM 3-5-3 · 14 CFR 91.137",
  },
  "sua": {
    question: "Can you decide whether to cross from the color of a hatched boundary?",
    why: "No. Blue hatching can outline a prohibited, restricted or warning area. Read the label, then check the limits, hours, current status and authority for entry. Hazards such as firing can be invisible from the cockpit.",
    change: "A second blue boundary is offshore with a W instead of an R. Does W itself require advance permission to enter?",
    answer: "No. It warns of potentially hazardous activity over water. Check conditions and other restrictions before deciding whether the risk is worth it.",
    find: "special use airspace,blue hatching,warning area,restricted area,prohibited area,MOA,fly through a MOA,active MOA,military operations area",
    source: "AIM 3-4 · 14 CFR 91.133",
  },
  "sua/2": {
    question: "Why check a restricted area after its printed daily hours end?",
    why: "The schedule may allow activation at additional times by NOTAM. Check notices and confirm status with the using or controlling agency. Keep an alternate route until you know your crossing is available.",
    change: "There is no activation NOTAM at your planned time. The time falls inside the normal published hours. Does the silence mean inactive?",
    answer: "No. Normal times of use can apply without a new activation notice. Verify status and stay clear if you cannot establish that transit is allowed.",
    find: "restricted airspace schedule, chart margin, special use airspace table, active by NOTAM, controlling agency",
    source: "AIM 3-4-9 · 14 CFR 73.13",
  },
  "wx": {
    question: "How can eight miles of visibility still leave you too close to a cloud?",
    why: "Flight visibility measures what you can see ahead. An airplane can emerge from the cloud above, beneath or beside you. Each direction has its own clearance test, even on a day you can see for miles.",
    change: "In Class E at 9,500 ft MSL you are 700 ft above the tops. Would the same gap below a cloud give the same result?",
    answer: "No. You need 1,000 ft above the tops. A 700 ft gap below a cloud meets the 500 ft below requirement at this altitude. Check visibility and the other distances separately.",
    find: "vfr cloud clearance, 3 152, 500 below 1000 above, visibility minimums",
    source: "14 CFR 91.155",
  },
  "wx/2": {
    question: "How could a lowering ceiling erase your route even while the airport still reports VFR?",
    why: "Convert the cloud height above the field to an altitude, then subtract the required distance below the clouds. Terrain, obstacles and your own minimum safe altitude limit you from the other side. A report at one airport cannot guarantee a usable route.",
    change: "The field is at 1,000 ft MSL. With BKN020, could you stay at or above your personal floor of 2,700 ft MSL directly below this layer in Class E?",
    answer: "No. The base is 3,000 ft MSL and you need 500 ft below it. Even 2,500 ft would be 200 ft below your personal minimum. Take another route, divert or wait.",
    find: "scud running, ceiling agl msl, weather minimums, space below a cloud, personal minimums",
    source: "14 CFR 91.155 · AIM 7-1",
  },
  "chart": {
    question: "Is every airplane inside a solid blue line in Class B?",
    why: "Read both numbers in your sector. The line tells you where to look for the floor. At 2,500 ft MSL a floor of 30 leaves you under the shelf. A floor marked SFC would put you inside if the top is above you.",
    change: "The next Bravo floor is marked +30. Would 3,000 ft MSL be inside that sector of Bravo?",
    answer: "The plus means above 3,000 ft. That exact altitude is outside this sector. Allow room for error and check for other requirements and adjacent sectors.",
    find: "plus sign class B, sectional chart, SFC, boxed numbers, dashed blue, airspace limits",
    source: "FAA Chart User’s Guide · AIM 3-2-3",
  },
  "chart/2": {
    question: "Why trace the whole sector if the chart already gives the floor?",
    why: "An airport can have several shelf floors. A label in one sector may tell you nothing about the one next door. Trace the lines around each point along your route.",
    change: "In Figure 20 a pilot checks only the 40 over 20 west of Norfolk. Does staying at 1,500 ft keep them below the southern shelf?",
    answer: "No. The southern sector shows 40 over 12. At 1,500 ft MSL in that sector they would be in Class C and would need two-way communication before entering.",
    find: "Norfolk, sectional excerpt, chart reading, obstruction, FAA figure 20, FAA figure 21, CTAF, chart symbols",
    source: "FAA Chart User’s Guide · AIM 3-2-4",
  },
  "eg": {
    question: "Which side of the fuzzy magenta line has the lower Class E floor?",
    why: "From above, follow the fading color. On that side Echo begins at 700 ft AGL. Compare your height above the ground there with that floor. The same altitude above sea level can put you in a different class.",
    change: "In this daytime example move to 4,700 ft on the east side. Which weather minimums apply at the exact floor? What if you climb to 4,800 ft?",
    answer: "For basic VFR weather at the exact base, apply the minimums from the airspace just below, here Class G. A climb puts you in Class E conditions. Keep practical margins and check separate solo limits.",
    find: "Class G vs E, faded magenta, vignette, Class E floor, 700 AGL, transition area, boundary",
    source: "14 CFR 91.155(e) · AIM 3-2-6 · FAA Chart User’s Guide",
  },
  "overview": {
    question: "How can I be under Bravo and still in controlled airspace?",
    why: "The colored steps show only Bravo. Below a raised floor there can be another controlled class, such as E, with different weather and equipment rules.",
    change: "You fly at 2,500 ft under the 3,000 ft shelf in this model. Does a climb to the charted floor leave you below Bravo?",
    answer: "No. The floor is included. Plan a margin below it or get a Bravo clearance before reaching it. Also check what lies below you.",
    find: "bravo shelves, airspace floor, mode C veil, controlled vs uncontrolled",
    source: "AIM 3-2-1 · AIM 3-2-3 · 14 CFR 91.131",
  },
  "overview/2": {
    question: "How can I enter controlled airspace while flying level?",
    why: "Either the ground or the base of a layer can change along a route. In the example the Bravo floor steps down. Distance to the airport matters even at constant altitude.",
    change: "At 8 NM from the model’s Class C airport, compare 1,000 ft with 1,500 ft MSL. Will a 500 ft climb put you in Charlie?",
    answer: "Yes. Here the shelf begins at 1,200 ft MSL because the example field is at sea level. Establish two-way communication before reaching it. Verify the actual chart on a real flight.",
    find: "airspace shelves, class c dimensions, crossing class B at constant altitude, floor and ceiling",
    source: "AIM 3-2-3 · AIM 3-2-4",
  },
  "classes": {
    question: "Does hearing “stand by” mean I have to stay outside?",
    why: "The key is who answered, whom they addressed and what the class requires. At Charlie or Delta, the right facility answering with your identification establishes two-way contact. At Bravo you also need explicit clearance.",
    change: "Tower says “Skyhawk Three Alpha Bravo, remain outside Delta.” You heard your call sign. May you cross?",
    answer: "Stay outside. Contact is established but the controller gave you a specific instruction. Acknowledge it and stay clear until ATC permits entry.",
    find: "standby, stand by, tail number, callsign, two way radio communication, radar contact, VFR clearance",
    source: "AIM 3-2-3 · AIM 3-2-4 · AIM 3-2-5",
  },
};
