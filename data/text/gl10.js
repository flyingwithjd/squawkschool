// GL10 lesson text · Airspace. Sources: PHAK Ch 15; AIM Ch 3; 14 CFR 91.117, 91.126–91.135, 91.155–91.159, 91.215, 91.225, 61.89, 61.95; FAA Chart Users' Guide.
import { regulationUrl } from "../source-links.js?v=c2f8d58401";
export default {
  sections: [
    { id: "overview", label: "Airspace overview · PHAK 15 · AIM 3-1", title: "Airspace structure", 
      body: `<p><strong>Start at the runway.</strong> In Class B, the central part of the airspace reaches the ground. Each section with a raised floor is an [[airspace shelf|Airspace shelf]]. The floors step down toward the airport, so some Class B areas resemble an upside-down wedding cake.</p>`, 
      viz: [{"type":"airspace"},{"type":"shelf-flight"}], 
      body2: `<p><strong>Try a crossing.</strong> In the example, at 15 NM from the airport Class B starts at 3,000 ft MSL. At 2,500 ft you’re in Class E. Climbing 500 ft puts you on the floor of Bravo. If you stay level and fly inward instead, <strong>the floor drops to the surface at 10 NM</strong>. Either way you need clearance before you reach Bravo. Leave yourself room to turn away.</p>
<h3>What does controlled mean?</h3>
<p>In the U.S., [[controlled airspace|Controlled airspace]] includes A, B, C, D and E. ATC services vary with the class and whether you’re flying IFR or VFR. [[Class E airspace]] is controlled even though basic VFR entry generally needs no call or clearance. Class G is [[uncontrolled airspace|Uncontrolled airspace]]. Weather and operating rules still apply. <span class="src">PHAK 15 · AIM 3-2-1 · AIM 3-3</span></p>
<p>For each leg of a flight, find the class at your planned altitude. That class sets the radio, equipment and weather rules. [[Special use airspace|SUA]] and temporary restrictions can overlap several classes.</p>
<p><strong>You are responsible for entry</strong>, even with flight following. If Center ends radar service before you reach a Class C shelf, call the facility providing Class C service early enough to stay outside if necessary. A squawk code from Center can’t establish communication with the next controller. <span class="src">AIM 3-2-1 · AIM 3-2-4</span></p>`, 
      kdr: {"k":"A shelf floor can drop below you while you fly level. Check each sector at your planned altitude.","d":"You’re flying inward at 2,500 ft MSL under a 3,000 ft Bravo shelf. At 10 NM the floor drops to the surface. Where must you have clearance?","r":"Even under a Bravo shelf you can be in controlled airspace. Check which class lies underneath.","codes":["PA.I.E.K1","PA.I.E.K2"]} },
    { id: "classes", label: "Classes A–D · AIM 3-2", title: "Airspace classes A–D", 
      body: `<p><strong>Your VFR route leads straight into a busy airport’s airspace.</strong> Call the facility providing service early enough to turn away. What you need to hear depends on the class.</p>
<ul><li><strong>Class C or D.</strong> For a normal VFR arrival or crossing, establish two-way contact with the right ATC facility before you enter and maintain it while inside. “Skyhawk One Two Three Alpha Bravo, stand by” establishes contact. “Aircraft calling, stand by” leaves you outside. Obey any instruction to remain outside, even if you hear your call sign.</li>
<li><strong>Class B.</strong> Wait for an explicit clearance into Bravo. Flight following, a transponder code and “radar contact” are not a clearance.</li>
<li><strong>Class A.</strong> Plan to stay out on a VFR flight. [[Class A airspace]] generally runs from 18,000 ft MSL up to and including flight level 600, about 60,000 ft, and requires IFR unless specifically authorized.</li></ul>
<p><strong>What if you start inside Charlie or Delta?</strong> With an operating tower, establish and maintain two-way contact with the tower, then follow ATC instructions. A <strong>satellite airport</strong> is another airport inside the primary airport’s airspace. If you depart a satellite with no operating tower, establish two-way contact with the ATC facility responsible for that airspace as soon as practicable after takeoff. Stay in touch while inside unless ATC directs otherwise. <span class="src">14 CFR 91.129(c), 91.130(c)</span></p>
<p>Arriving at a non-towered satellite such as Pine, stay with Approach until ATC approves the change to the common traffic advisory frequency ([[CTAF]]). As a student, add “student pilot” to your first call to each ATC facility. <span class="src">AIM 3-2-4 · 4-1-9 · 4-2-4</span></p>
<p>At an airport with an operating tower, <strong>clearance to land is a separate step.</strong> “Continue” on final still leaves you waiting for that clearance. If you’re unsure, ask Tower. Go around if clearance doesn’t come in time. Even after “cleared to land,” Tower can send you around. Fly the go-around first and answer when able. <span class="src">14 CFR 91.129(i), 91.123</span></p>
<p>At a part-time Class D field, check the Chart Supplement and current NOTAMs for hours and the class when the tower closes. It may become Class E or G. <span class="src">AIM 3-2-5 · 14 CFR 91.129</span></p>
<h3>Typical shapes</h3>
<p>These are typical dimensions. The chart shows the actual limits in feet MSL.</p>
<ul><li>[[Class B airspace]] fits local traffic flows, often with a surface core and shelves reaching 10,000 ft MSL.</li>
<li>[[Class C airspace]] usually has a 5 NM surface core and a shelf out to 10 NM. The shelf often begins 1,200 ft above the airport. The core and shelf typically end 4,000 ft above the airport. A separate, uncharted outer area normally reaches 20 NM from the primary airport. VFR participation there is voluntary.</li>
<li>[[Class D airspace]] typically extends from the surface to 2,500 ft above the airport.</li></ul>
<p>Classes B and C require a two-way radio, an altitude-reporting transponder and [[ADS-B Out]]. Class D requires only the radio. The <a href="/lesson/gl10/rules">equipment rules</a> also reach above and around B and C. <span class="src">AIM 3-2 · 14 CFR 91.215, 91.225</span></p>
<p class="note"><strong>Student solo in Class B.</strong> You need ground and flight training in that specific Class B area, plus separate training for any airport inside it that you use. The instructor who gave the flight training must endorse your logbook within the 90 days before the flight. A few of the busiest airports, listed in Part 91 Appendix D, bar student solo takeoffs and landings entirely. <span class="src">14 CFR 61.95 · 91.131 · Part 91 App D §4</span></p>`, 
      viz: [{"type":"worked","opts":{"example":"gl10/classes"}},{"type":"charlie-calls"},{"type":"tower-final"}], 
      kdr: {"k":"Normal VFR entry into Charlie or Delta requires two-way contact with the right controller. Bravo requires explicit clearance.","d":"You’re Skyhawk 831FW. Liberty Tower replies “Aircraft calling, stand by,” then “Skyhawk Eight Three One Foxtrot Whiskey, stand by.” Which reply identifies you?","r":"Hearing your call sign can distract you from “remain outside.” That instruction still applies.","codes":["PA.I.E.K1","PA.III.A.K4","PA.I.E.R1"]} },
    { id: "eg", label: "Class E and G · AIM 3-2-6, 3-3", title: "Class E and Class G airspace", 
      body: `<p>Class G fills the space below Class E. Because the floor of Class E changes height, you can cross from one to the other in level flight. In the example you’re at <strong>4,900 ft MSL</strong> over ground at 4,000 ft, so you’re 900 ft above the ground.</p>
<p>On the west side, [[Class E airspace]] starts at 1,200 ft AGL. On the east side a [[magenta vignette|Magenta vignette]] brings the floor down to 700 ft AGL. You go from uncontrolled <strong>Class G</strong> into controlled <strong>Class E</strong> at the same altitude. VFR flight in Class E needs no call or clearance, but it has stricter <a href="/lesson/gl10/wx">weather minimums</a> than Class G. ATC doesn’t separate traffic in Class G. <span class="src">AIM 3-2-6, 3-3 · FAA Aeronautical Chart User's Guide</span></p>
<p>Exactly at the base of Class E, here 4,700 ft MSL on the east side, the weather minimums of the airspace below apply. <span class="src">14 CFR 91.155(e)</span></p>
<h3>Other Class E floors</h3>
<p>Dashed magenta outlines a Class E surface area. A blue vignette can show a floor of 1,200 ft AGL or higher next to Class G. On a U.S. sectional, expect 1,200 ft AGL unless another floor is shown. <span class="src">FAA Aeronautical Chart User’s Guide</span></p>
<p>[[Victor airways|Victor airway]] usually have a Class E base at 1,200 ft AGL and extend to just below 18,000 ft MSL. A lower designation can still put you in Echo below the airway. In the contiguous U.S. the general Class E layer runs from 14,500 ft MSL to just below 18,000 ft, excluding airspace below 1,500 ft AGL. Most routes have a lower Class E floor. Class E also lies above FL600. <span class="src">14 CFR 71.71 · AIM 3-2-6</span></p>
<p><strong>Towers in Class G or E.</strong> If a tower is operating, maintain two-way radio contact for operations to, from, through or on that airport. Approaching at or below 2,500 ft AGL, establish contact before you come within 4 NM unless ATC authorizes or requires otherwise. <span class="src">14 CFR 91.126(d), 91.127(c)</span></p>
<p>High in Class E, <a href="/lesson/gl10/rules">transponder and ADS-B Out requirements</a> apply.</p>`, 
      viz: {"type":"efloor"}, 
      kdr: {"k":"The faded side of a magenta band marks a 700 ft AGL Class E floor. Dashed magenta marks surface Echo.","d":"The ground is at 4,000 ft MSL. Class G lies below a Class E floor of 700 ft AGL. What daytime cloud clearance does an airplane need at 4,700 ft MSL and 100 ft higher?","r":"Right at the Class E base, use the basic VFR weather minimums of the airspace directly below.","codes":["PA.I.E.K1","PA.I.E.K2"]} },
    { id: "chart", label: "Airspace on the chart · Chart User's Guide · AIM 3-2", title: "Airspace on sectional charts", 
      body: `<p>A line on the chart shows only the lateral edge of a sector. The numbers inside it tell you whether you’re in that airspace at your altitude.</p>
<p><strong>Read the sector.</strong> Put a finger where you plan to cross. Follow the line around that point to its label. Check where the next sector begins.</p>
<ul><li><strong>Solid blue</strong> outlines Class B and <strong>solid magenta</strong> outlines Class C. Read ceiling over floor in hundreds of feet MSL. A label of 41 over 13 means 1,300 to 4,100 ft MSL. SFC means the surface.</li>
<li><strong>Dashed blue</strong> outlines Class D. A boxed 42 includes 4,200 ft MSL. A minus sign before 42 excludes the top altitude.</li>
<li><strong>Dashed magenta</strong> marks Class E at the surface. A soft magenta band marks a change to a 700 ft AGL floor on the faded side.</li></ul>
<p><strong>Check the small print.</strong> A + before a Bravo floor means Class B starts <em>above</em> that altitude. A T for a Charlie ceiling takes Charlie up to, but excludes, the overlying Bravo floor. <span class="src">FAA Aeronautical Chart User’s Guide · AIM 3-2</span></p>`, 
      viz: [{"type":"airchart"},{"type":"sectional-find"}], 
      body2: `<p><strong>Try Norfolk.</strong> On <a href="/figures/20">FAA Figure 20</a>, the Class C shelf west of Norfolk International reads 40 over 20, from 2,000 to 4,000 ft MSL. To the south, 40 over 12 lowers the floor to 1,200 ft MSL. At 1,500 ft you can be below one shelf and inside the other.</p>
<h3>Read the rest of the chart</h3>
<ul><li>At an obstruction, the top number gives the elevation of the tip in feet MSL. The number in parentheses gives the height above the ground. Compare your MSL altitude with the top number.</li>
<li>RP 20 indicates a right pattern for Runway 20. A circled C identifies the common traffic advisory frequency (CTAF). A star after the tower frequency indicates part-time operation. Check the Chart Supplement for details.</li>
<li>Hatched boundaries mark special use airspace. Magenta hatching with a name, such as <strong>Devils Lake West [[MOA]]</strong> on <a href="/figures/21">FAA Figure 21</a>, is a military operations area, where you check activity and use extreme caution. Blue hatching with R- is a [[restricted area]], which needs permission when active. W- offshore is a warning area. <a href="/lesson/gl10/sua">Special use airspace</a> covers each type. <span class="src">AIM 3-4-4, 3-4-5 · 14 CFR 91.133</span></li></ul>`, 
      kdr: {"k":"Read Class B and C shelf labels from top to bottom, ceiling over floor in hundreds of feet MSL.","d":"In FAA Figure 20, Norfolk’s west shelf reads 40 over 20 and its south shelf reads 40 over 12. Where would you be in Class C at 1,500 ft MSL?","r":"The nearest altitude label may belong to another sector. Trace your boundary before using the numbers.","codes":["PA.I.E.K1","PA.I.E.K2"]} },
    { id: "wx", label: "Basic VFR weather minimums · 14 CFR 91.155", title: "Basic VFR weather minimums", 
      body: `<p>Basic VFR sets two separate requirements. [[Flight visibility]] lets you spot traffic ahead, and [[cloud clearance]] gives you time to react if an airplane comes out of a cloud. Meeting one doesn’t excuse the other.</p>
<p>Open the <a href="${regulationUrl("91.155")}" target="_blank" rel="noopener">basic VFR weather table in 14 CFR §91.155(a)</a>. Find your airspace and altitude, then read across.</p>
<p><strong>Remember 3–152</strong> in Class C and D, and in Class E below 10,000 ft MSL. The 3 means at least 3 statute miles (SM) of flight visibility. For cloud clearance, picture your airplane between layers. The 1 means 1,000 ft above the cloud tops below you, the 5 means 500 ft below the base overhead, and the 2 means 2,000 ft horizontally from a cloud beside you.</p>
<p>In <strong>Class B</strong> keep 3 SM and stay clear of clouds. In <strong>Class E at or above 10,000 ft MSL</strong>, allow 5 SM, 1,000 ft both above and below, and 1 SM horizontally. The 250-knot speed limit ends at that altitude. Exactly at the base of a Class E area, apply the weather minimums of the airspace directly below. <span class="src">14 CFR 91.155</span></p>
<p class="note"><strong>Solo students</strong> have their own floor: flight or surface visibility below 3 SM by day or 5 SM at night rules out solo flight. You also need visual reference to the surface. See <a href="/lesson/rg1/lim">student pilot limitations</a>. <span class="src">14 CFR 61.89(a)</span></p>`, 
      viz: [{"type":"vfrmins"},{"type":"experiment","opts":{"id":"margin"}}], 
      body2: `<p><strong>Does the cloud leave you a way through?</strong> At a field 1,000 ft above sea level, [[BKN030|Cloud cover]] means a broken layer 3,000 ft above the field. That puts the base at 4,000 ft MSL. Directly underneath in Class E, subtract 500 ft. Compare the resulting 3,500 ft with your terrain and personal limits. If the gap closes, turn away while you have room.</p>
<h3>Which visibility counts at the airport?</h3>
<p>Inside a B, C, D or E surface area designated for an airport, basic VFR flight under a [[ceiling]] lower than 1,000 ft is prohibited. To take off, land or enter the pattern, you also need 3 SM reported [[ground visibility]]. Use flight visibility for that test only if ground visibility is unreported. <span class="src">14 CFR 91.155(c), (d)</span></p>
<h3>Class G by day and night</h3>
<p><strong>At or below 1,200 ft AGL</strong> by day, use 1 SM and stay clear of clouds. At night, use 3 SM and stay 1,000 ft above, 500 ft below and 2,000 ft horizontally from clouds.</p>
<p><strong>One narrow night exception.</strong> If visibility is at least 1 SM but less than 3 SM, an airplane can stay clear of clouds in the airport traffic pattern within ½ mile of the runway and below 1,200 ft AGL. The exception doesn’t apply at exactly 1,200 ft.</p>
<p><strong>Above 1,200 ft AGL</strong> and below 10,000 ft MSL, use 1 SM by day or 3 SM by night and the same cloud distances as Class D. Above 1,200 ft AGL and at or above 10,000 ft MSL, you need 5 SM of flight visibility, 1,000 ft above and below clouds, and 1 SM horizontally. <span class="src">14 CFR 91.155(a), (b)</span></p>
<h3>Flying above a layer</h3>
<p>Flying VFR above an undercast is called [[VFR over the top]]. A student on a solo flight must keep visual reference to the surface, so a solid deck rules it out. The similar phrase [[VFR-on-top]] is an ATC authorization for an IFR flight. <span class="src">14 CFR 61.89(a)(7) · AIM 4-4 · PHAK Glossary</span></p>
<h3>Special VFR</h3>
<p>[[Special VFR]] lets you fly in an airport’s surface area, below 10,000 ft MSL, when the weather is under basic VFR minimums. Request it from ATC and receive an <strong>ATC clearance</strong> before entering. In an airplane, stay clear of clouds with at least 1 SM flight visibility. Takeoff and landing also need 1 SM reported ground visibility, or flight visibility if none is reported. Some busy airports prohibit it for airplanes.</p>
<p>Between sunset and sunrise, special VFR in an airplane requires an instrument-rated, current pilot and an IFR-equipped airplane.</p>
<p>A student can’t use special VFR to solo in 2 SM, because the clearance doesn’t lower the 3 SM student minimum. <span class="src">14 CFR 91.157 · 91.205(d) · 61.89 · AIM 4-4-6</span></p>`, 
      kdr: {"k":"Below 10,000 ft MSL inside Class E, basic VFR requires at least 500 ft below clouds and 1,000 ft above.","d":"You’re in Class E at 4,500 ft MSL. The cloud base overhead is at 4,900 ft MSL. How far short of the required vertical clearance are you?","r":"Descending for cloud clearance can leave too little room above terrain. Plan another route early.","codes":["PA.I.E.K1","PA.I.E.K4"]} },
    { id: "sua", label: "Special use airspace · AIM 3-4", title: "Special use airspace", 
      body: `<p><strong>Read the label.</strong> [[Special use airspace|SUA]] confines certain activities, limits other flights or does both. Several types share the same hatching, so the identifier tells you which rules apply.</p>
<p>Two types are <strong>regulatory</strong>. A [[prohibited area]] (P-) protects a security or national interest. Remain outside unless the using agency has authorized you. A [[restricted area]] (R-) can protect you from invisible hazards such as artillery fire. Check the area, altitudes and times. If restrictions apply, get advance permission from the using or controlling agency or stay clear. <span class="src">14 CFR 73.13, 73.83, 91.133</span></p>
<p>Blue hatching offshore with a W- marks a [[warning area]]. It extends from 3 NM off the U.S. coast and can include international waters. Find out what hazardous activity is taking place before deciding to cross. <span class="src">AIM 3-4-4</span></p>
<h3>Areas shown in magenta</h3>
<ul><li>A named [[military operations area|MOA]] separates military training from IFR traffic. VFR pilots may enter, but a jet can change altitude and direction very quickly. Check status with Flight Service. Contact the controlling agency for traffic advisories before entering an active MOA. Use extreme caution and consider going around.</li>
<li>An [[alert area]] (A-) warns of intensive training or unusual flight activity. Everyone shares responsibility for avoiding collisions.</li>
<li>Look for a security note beside a broken magenta boundary. Pilots are asked to avoid a national security area ([[NSA]]) voluntarily. A temporary prohibition announced by NOTAM makes avoidance mandatory. <span class="src">AIM 3-4-5, 3-4-6, 3-4-8 · 14 CFR 99.7</span></li></ul>`, 
      viz: [{"type":"suachart"},{"type":"sua-crossing"}], 
      body2: `<p><strong>Read the margin.</strong> Find the identifier in the chart’s special use airspace table. Compare the published altitude limits and hours with your planned crossing. Identify the controlling agency and frequency when shown. In this exercise, fictional R-9901 runs from 3,000 to 8,000 ft MSL, daily 1300–1500Z and by NOTAM. A route at 5,500 ft MSL crosses that height band. At 9,500 ft you’re above it.</p>
<p><strong>Confirm current status.</strong> “And by NOTAM” allows additional times. For example, at 1330Z Cypress Center confirms R-9901 is active. At 1630Z it’s still active because a NOTAM extends activity to 1800Z. At 1930Z Center confirms the area is inactive and released. Routine published times may have no activation NOTAM. Check current notices, including Center NOTAMs, and ask the using or controlling agency for status. Plan a way around if you can’t confirm the route is available. <span class="src">AIM 3-4-9 · FAA Aeronautical Chart User’s Guide</span></p>
<p>Temporary restricted areas and temporary MOAs can intersect your route with no boundary on the sectional. Check Domestic Notices, FAA special use airspace information and the appropriate ATC facility. Controlled firing areas ([[CFA]]) stay off the chart for a different reason. Observers suspend hazardous activity as soon as a nonparticipating aircraft might approach. <span class="src">AIM 3-4-1, 3-4-7</span></p>`, 
      kdr: {"k":"Before crossing a restricted area, compare your altitude and time with the published limits and verify current status.","d":"R-9901 covers 3,000–8,000 ft MSL. Center says “active, unable transit” at 1330Z and “inactive and released” at 1930Z. How does that affect a crossing at 5,500 ft?","r":"A restricted area can be active without a new NOTAM. Stay clear until you know transit is allowed.","codes":["PA.I.E.K3","PA.I.D.K1a"]} },
    { id: "other", label: "Other airspace areas · AIM 3-5", title: "Military routes, TFRs and other airspace", 
      body: `<h3>Crossing VR1207?</h3>
<p>A [[military training route]] (MTR) can carry traffic faster than 250 knots below 10,000 ft MSL. <strong>IR</strong> operations use IFR even in clear weather. On a <strong>VR</strong> route, crews fly VFR with at least 5 miles of flight visibility and may not fly beneath a ceiling lower than 3,000 ft AGL. The digits describe the route’s height.</p>
<ul><li><strong>VR1207</strong> has four digits. No segment is above 1,500 ft <strong>AGL</strong>. At 5,500 ft MSL over terrain at 4,300 ft MSL, you’re only 1,200 ft AGL.</li>
<li><strong>[[IR21|Military training route]]</strong> represents <code>IR021</code>. The chart drops leading zeros. Three digits or fewer on the chart mean at least one segment is above 1,500 ft AGL. It could be another segment entirely.</li></ul>
<p>The line shows the center. Traffic may be several miles either side. In the practice briefing, activity extends 3 NM west and 2 NM east of the line. At 2 NM west you’re already inside the possible traffic area. Ask Flight Service about timing, width and altitudes in use. Check the chart note for a [[special military activity route]] where unmanned operations are possible. <span class="src">AIM 3-5-2 · FAA Aeronautical Chart User’s Guide</span></p>
<h3>Flyways, corridors and transition routes</h3>
<p>A [[VFR flyway]] suggests a path around or beneath Bravo. A [[VFR corridor]] is a published opening excluded from Bravo. Check its vertical and lateral limits and any special procedures. Stay within that opening and watch for traffic funneled into the same space.</p>
<p>A [[VFR transition route]] gives a specific course. Contact ATC where it crosses B, C or D. Give position, altitude, requested route and direction. Remain outside Bravo until explicitly cleared in. Follow the published or assigned route and altitude. <span class="src">AIM 3-5-5</span></p>
<h3>Temporary flight restrictions</h3>
<p><strong>Your route worked yesterday.</strong> Today a wildfire closes part of it at 1400Z. You’ll be inside from 1355Z to 1407Z. That’s seven minutes of overlap even though you arrived before the restriction began. Plan around it or change the timing. Leave room for delays.</p>
<p>Look for [[temporary flight restrictions|TFR]] in the current route NOTAMs. A hazard, relief flights, a major event or a VIP movement can change the route. Read the actual limits, times and exceptions. Recheck before departure and monitor changes. <span class="src">AIM 3-5-3 · 14 CFR 91.137 · 91.141 · 91.145</span></p>
<p>A standing security restriction covers major sporting events. During Major League Baseball, National Football League and Division I college football games and certain major auto races at venues seating 30,000 or more, flight is generally prohibited within 3 NM and up to 3,000 ft AGL from one hour before the scheduled start until one hour after the event ends. It comes from one standing security NOTAM, so no separate notice is issued for each game. Look for it under NOTAM location <code>KZZZ</code> or ask Flight Service, because a routine briefing may leave it out. <span class="src">FDC NOTAM 0/0367 · 14 CFR 99.7 · AIM 5-1-3</span></p>
<h3>Local services and rules</h3>
<ul><li><strong>Radar.</strong> A black [[terminal radar service area|TRSA]] (TRSA) boundary adds optional, encouraged radar service for VFR pilots. Normal rules still apply, including two-way contact before entering the active Class D around the primary airport.</li>
<li><strong>Alaska.</strong> An on-field Flight Service station may offer [[Local Airport Advisory]] within 10 statute miles when there’s no operating tower. You make the landing decision. <span class="src">AIM 3-5-1, 3-5-6 · AIM 4-1-9</span></li>
<li><strong>No operating tower.</strong> Monitor and announce on the published [[CTAF]], and use [[UNICOM]] and weather broadcasts where available, as in <a href="/lesson/ap7/ctaf">traffic calls</a>. <span class="src">AIM 4-1-9</span></li>
<li><strong>Special flight rules.</strong> Part 93 sets special air traffic rules for certain areas, some of them designated as an [[SFRA]]. Near Washington, DC, the inner [[flight restricted zone]] adds tighter restrictions. A separate rule generally requires VFR pilots serving as PIC or second in command within 60 NM of the Washington, DC VOR/DME (<code>DCA</code>) to complete special awareness training and hold the certificate. The training itself gives no entry permission. <span class="src">AIM 3-5-7, 3-5-8 · 14 CFR 91.161 · 14 CFR 93.339</span></li></ul>
<p><strong>Air defense identification zones.</strong> Along U.S. borders and coasts, an air defense identification zone ([[ADIZ]]) lets authorities identify approaching aircraft early. To fly VFR into or across one, file a defense VFR flight plan giving the time and place you’ll enter, activate it with Flight Service, squawk the assigned discrete code with altitude reporting, and keep two-way radio contact. Code 1200 isn’t allowed, and an unidentified aircraft risks interception. <span class="src">AIM 5-6-4 · 14 CFR 99.11</span></p>
<h3>Parachutes, balloons and small aircraft</h3>
<p>For a [[parachute jump area]], check the Chart Supplement, notices and listed contact. Ask for an update early. Jumpers normally exit the airplane above or well upwind of the airport, far above pattern altitude, so the wind carries them toward the drop zone. Look above and ahead for the jump airplane, freefalling jumpers and drifting canopies. Give the whole area room, including the upwind side, and choose another checkpoint. A quiet frequency proves little, because a broadcast on CTAF is encouraged and may not come. <span class="src">AIM 3-5-4 · AC 90-66C 12.5 · 14 CFR 105.13</span></p>
<p><strong>If there’s a balloon above the route</strong>, don’t pass below it. An [[unmanned free balloon]] can trail a payload or long antenna that you won’t see until you’re close. Stay well clear, avoid flying beneath it and report the sighting to the nearest FAA ground facility you’re in contact with. <span class="src">AIM 7-6-5</span></p>
<p>Keep looking outside for small targets too. A Part 103 [[ultralight vehicle]] is for one person’s sport or recreation and must meet specific limits. An unmanned aircraft system ([[UAS]]) can be hard to see near a launch or recovery site. Neither a quiet radio nor a blank traffic display guarantees an empty sky. <span class="src">PHAK 15 · 14 CFR 103.1</span></p>`, 
      viz: [{"type":"mtr"},{"type":"vfr-routes"},{"type":"experiment","opts":{"id":"avoid"}},{"type":"sky-scan"}], 
      kdr: {"k":"A TFR can start during your crossing. Compare its effective times with both entry and exit.","d":"Your route crosses a wildfire area from 1355Z to 1407Z. A TFR closes it at your altitude from 1400Z to 1500Z. How many minutes overlap?","r":"Military traffic can be miles from a training route’s centerline. Ask Flight Service about the actual width.","codes":["PA.I.E.K3"]} },
    { id: "rules", label: "Operating rules and equipment · 14 CFR 91", title: "Cruising altitudes, transponders and speed limits", 
      body: `<p><strong>VFR cruising altitudes.</strong> Your magnetic course over the ground sets the altitude, whatever heading you hold for wind. More than 3,000 ft above the surface and below 18,000 ft MSL in level VFR cruise, use the following altitudes unless ATC authorizes otherwise.</p>
<ul><li><strong>000° through 179°</strong> takes odd thousands plus 500 ft, like 3,500 or 5,500 MSL.</li><li><strong>180° through 359°</strong> takes even thousands plus 500 ft, like 4,500 or 6,500 MSL.</li></ul>
<p>The rule excepts turns and holding in a holding pattern of two minutes or less. At exactly 3,000 ft AGL the rule doesn’t apply. Lower down, the <a href="/lesson/rg3/alt">minimum safe altitudes</a> over people and obstacles still apply. <span class="src">14 CFR 91.159</span></p>
<h3>Where do you need both?</h3>
<p>A typical trainer needs an altitude-reporting [[transponder|Transponder]] and [[ADS-B Out]] in these places.</p>
<ul><li>In Class A, B and C. Also above B and C within their lateral boundaries up to 10,000 ft MSL.</li><li>In the [[Mode C veil]] around each airport listed in Part 91 Appendix D, section 1. The veil reaches 30 NM from the airport and runs from the surface to 10,000 ft MSL.</li><li>In Class E over the lower 48 and D.C. at or above 10,000 ft MSL when <em>more than</em> 2,500 ft above the surface. The transponder rule at those heights covers all airspace there.</li></ul>
<p><strong>One difference.</strong> Over the Gulf of America, Class E from the U.S. coast out to 12 NM at or above 3,000 ft MSL also requires ADS-B Out. The coastal rule alone doesn’t require a transponder. A traffic display using [[ADS-B In]] can’t fulfill an Out requirement. <span class="src">14 CFR 91.215, 91.225 · AIM 4-1-20</span></p>
<h3>If it’s installed, keep it on</h3>
<p>The list above tells you where an airplane must <em>carry</em> this equipment. A separate pair of rules tells you to <em>operate</em> the equipment your airplane already has.</p>
<ul><li><strong>Transponder.</strong> In all controlled airspace, and anywhere the carriage rules apply, you must operate a working, properly inspected transponder with altitude reporting on. Use 1200 for ordinary VFR flight or the code ATC assigns. In Class G the FAA advises keeping it on too.</li><li><strong>ADS-B Out.</strong> Installed ADS-B Out must transmit at all times, in every class of airspace.</li></ul>
<p>So when you cruise in Class E at 4,500 ft, far from any busy airport, leave both on. Controllers and airplanes with traffic displays can see you and your altitude even when you aren’t talking to anyone. Turn it off in flight only when ATC directs you to. The few other exceptions, such as formation flights and certain government missions, don’t apply to an ordinary training flight. <span class="src">14 CFR 91.215(c), 91.225(f) · AIM 4-1-20</span></p>
<h3>Speed and traffic</h3>
<p><strong>Start with indicated airspeed.</strong> Below 10,000 ft MSL the general cap is 250 KIAS. Under a Bravo shelf or in a designated VFR corridor through it, the limit is 200 KIAS. Outside Bravo, 200 KIAS also applies within 4 NM of a Class C or D primary airport at or below 2,500 ft above the surface unless ATC authorizes or requires otherwise. If an operation requires a higher minimum safe airspeed, §91.117(d) allows that minimum. <span class="src">14 CFR 91.117</span></p>
<p><strong>[[Flight following|Flight following]]</strong> adds another set of eyes. Radar advisories depend on workload. Safety alerts take priority when ATC recognizes dangerous proximity to traffic, terrain or obstructions. There may be no warning if a conflict goes undetected. Keep scanning and maintain VFR weather minimums.</p>
<p>In Class B, ATC separates VFR flights from other aircraft. In Class C, ATC separates VFR from IFR. Basic advisories in D and E don’t promise separation. Additional services can apply, for example when participating in a TRSA. <span class="src">14 CFR 91.113 · AIM 3-2, 4-1-16, 4-1-18</span></p>`, 
      viz: [{"type":"cruisealt"},{"type":"equipment"}], 
      kdr: {"k":"In straight, level VFR cruise above 3,000 ft AGL, magnetic course normally sets your altitude group.","d":"For level VFR cruise at 5,500 ft MSL over 1,500 ft terrain, which magnetic course fits the cruising altitude rule, 179° or 180°?","r":"Passing beneath Bravo can still leave a Skyhawk inside the Mode C veil. Check transponder and ADS-B Out requirements.","codes":["PA.I.E.K1","PA.I.D.K2","PA.VI.B.K4"]} },
    { id: "scn", label: "Flight decisions", title: "Airspace entry decisions", 
      body: `<p>Listen for the words that change what you can do. Check where the next boundary lies.</p>`, 
      viz: {"type":"scenario","opts":{"set":"gl10"}}, 
      kdr: {"k":"A student flying solo through Bravo needs an endorsement for that area and an explicit ATC clearance.","d":"A delay puts your route inside an active TFR. Name two ways to avoid the restriction.","r":"Tower can acknowledge your call without clearing you to land. Listen for a separate landing clearance.","codes":["PA.I.D.R3","PA.VI.A.R1","PA.III.A.R1","PA.II.A.R5"]} },
  ],
};

export const reasoning = {
  "rules": {
    question: "A crosswind makes you aim the nose east of south while your route runs west of south. Which direction counts when you choose a VFR cruising altitude?",
    why: "The magnetic course, which here runs west of south. At 182° that means even thousands plus 500 ft, such as 4,500 or 6,500. The heading only corrects for wind.",
    change: "You’re in level VFR cruise at 4,500 ft MSL over terrain at 1,500 ft MSL on a magnetic course of 095°. Does the odd-plus-500 rule apply right here?",
    answer: "No. You’re exactly 3,000 ft above the ground, and the rule starts above 3,000 ft.",
    find: "speed under the bravo shelf, hemispheric rule, odd even plus 500, east odd west even, course vs heading, cruising altitude",
    source: "14 CFR 91.159",
  },
  "rules/2": {
    question: "Why might a Skyhawk flying below a Class B shelf still need an altitude-reporting transponder and ADS-B Out?",
    why: "Because the 30 NM Mode C veil reaches from the surface to 10,000 ft. Flying under the shelf avoids the need for a Bravo clearance but leaves you inside the veil.",
    change: "A Skyhawk flies at 700 ft MSL under a 1,200 ft MSL Class C shelf, outside any Mode C veil. Does Charlie alone require a transponder or ADS-B Out below the shelf?",
    answer: "No. Below this shelf, Charlie by itself doesn’t require either. Crossing into it adds both, and you need two-way contact before entry. If your Skyhawk has the equipment, keep it on anyway. Installed ADS-B Out must transmit in all airspace. A working transponder with altitude reporting must be on in controlled airspace, and the FAA advises using it in Class G too.",
    find: "30 mile circle, under Charlie, Mode C veil, ADS-B In vs Out, transponder required, transponder on, keep transponder on, ADS-B transmit mode",
    source: "14 CFR 91.215, 91.225 · AIM 4-1-20",
  },
  "other": {
    question: "You’re two miles short of a military training route marked on the chart. Could you already be inside the route?",
    why: "Yes. The charted line is only the centerline, and a route can extend several miles on either side. Ask Flight Service for the width, times and altitudes in use.",
    change: "You’re at 5,500 ft MSL over 4,300 ft terrain. Does a four-digit military training route such as VR1207 guarantee all training traffic is below you?",
    answer: "No. You are only 1,200 ft AGL, within the possible height band. Four digits put every segment at or below 1,500 ft AGL. Get current information for this segment.",
    find: "MTR digits, VR1207, IR21, route width, 1500 feet AGL, military route",
    source: "AIM 3-5-2 · FAA Aeronautical Chart User’s Guide",
  },
  "other/2": {
    question: "Why can two published VFR routes near the same airport have different clearance requirements?",
    why: "Because each route uses different airspace. A flyway goes around or under Bravo and a corridor passes through an opening excluded from it, so neither needs a clearance. A transition route goes through Bravo and needs one.",
    change: "Approach calls you by name and says “stand by” as you approach the Bravo transition. May you enter now?",
    answer: "No. They have heard you, but you still need explicit authorization to enter Class B. Continue on a path outside until cleared.",
    find: "Class B transition, corridor vs flyway, Bravo clearance, stand by, TAC",
    source: "AIM 3-5-5 · 14 CFR 91.131",
  },
  "other/4": {
    question: "An unmanned free balloon appears well above your flight path. What could still cross your windshield?",
    why: "A payload or a long antenna wire hanging far below the balloon. These are hard to see until you’re close, so stay well clear and don’t fly underneath.",
    change: "Near a parachute jump area you hear “jumpers away” and see one open canopy. What would you miss if you watched only that parachute?",
    answer: "Other jumpers may still be in freefall. The open canopy can turn or drift, and the jump airplane may descend. Keep scanning and plan to stay clear of the activity.",
    find: "unmanned free balloons, weather balloon, suspension line, trailing wire antenna, jumpers away, parachute drop zone, skydivers, freefall",
    source: "AIM 7-6-5 · AIM 3-5-4",
  },
  "other/3": {
    question: "A temporary flight restriction starts at 1400Z, and you’ll cross the area from 1355Z to 1407Z. Why doesn’t an early arrival keep you legal?",
    why: "Because the last seven minutes of your crossing fall inside the restriction. Compare both your entry and exit times with the notice, then reroute or change your timing.",
    change: "At your altitude a restriction starts at 1400Z. You expect to enter at 1347Z and exit at 1359Z. Does a two-minute delay matter?",
    answer: "Yes. Now you expect to leave at 1401Z, after activation. A one-minute margin was fragile even before the delay. Change the route or timing.",
    find: "temporarily restricted flight, TFR time overlap, wildfire, NOTAM, VIP",
    source: "AIM 3-5-3 · 14 CFR 91.137",
  },
  "sua": {
    question: "You see short slanted marks, called hatching, along an airspace boundary on the chart. Can you decide whether to cross from the color alone?",
    why: "No. Blue hatching can outline a prohibited, restricted or warning area, and each has different entry rules. Read the identifier, then look up the limits, hours and current status.",
    change: "A second blue boundary is offshore with a W instead of an R. Does W itself require advance permission to enter?",
    answer: "No. It warns of potentially hazardous activity over water. Check conditions and other restrictions before deciding whether the risk is worth it.",
    find: "special use airspace,blue hatching,warning area,restricted area,prohibited area,MOA,fly through a MOA,active MOA,military operations area",
    source: "AIM 3-4 · 14 CFR 91.133",
  },
  "sua/2": {
    question: "Why check a restricted area after its printed daily hours end?",
    why: "Because many schedules add “and by NOTAM,” which allows activation outside the printed hours. Confirm status with the using or controlling agency before crossing.",
    change: "There is no activation NOTAM at your planned time. The time falls inside the normal published hours. Does the silence mean inactive?",
    answer: "No. Normal times of use can apply without a new activation notice. Verify status and stay clear if you cannot establish that transit is allowed.",
    find: "restricted airspace schedule, chart margin, special use airspace table, active by NOTAM, controlling agency",
    source: "AIM 3-4-9 · 14 CFR 73.13",
  },
  "wx": {
    question: "In Class E at 4,500 ft MSL you can see eight miles ahead. The clouds are 400 ft above you. Does that meet basic VFR weather minimums?",
    why: "No. You need at least 500 ft below the cloud, so you’re 100 ft short. Good visibility doesn’t make up for too little cloud clearance.",
    change: "In Class E at 9,500 ft MSL you are 700 ft above the tops. Would the same gap below a cloud give the same result?",
    answer: "No. You need 1,000 ft above the tops but only 500 ft below a cloud, so 700 ft is too little above and enough below.",
    find: "vfr cloud clearance, 3 152, 500 below 1000 above, visibility minimums",
    source: "14 CFR 91.155",
  },
  "wx/2": {
    question: "How could a lowering ceiling erase your route even while the airport still reports VFR?",
    why: "By squeezing the gap between the clouds and the ground. Subtract 500 ft from the cloud base to find your highest altitude. If that falls below the lowest safe altitude over the terrain, the route is closed even with a VFR report.",
    change: "The field is at 1,000 ft MSL. With BKN020, could you stay at or above your personal floor of 2,700 ft MSL directly below this layer in Class E?",
    answer: "No. The base is 3,000 ft MSL and you need 500 ft below it. Even 2,500 ft would be 200 ft below your personal minimum. Take another route, divert or wait.",
    find: "scud running, ceiling agl msl, weather minimums, space below a cloud, personal minimums",
    source: "14 CFR 91.155 · AIM 7-1",
  },
  "chart": {
    question: "Is every airplane inside a solid blue line in Class B?",
    why: "No. The line shows only the lateral edge. At 2,500 ft MSL, a sector marked 100 over 30 has its floor at 3,000 ft, so you’re underneath. In a sector marked SFC you’re inside.",
    change: "A Class B sector is marked 100 over +30. Would 3,000 ft MSL be inside that sector of Bravo?",
    answer: "No. The plus means Bravo starts above 3,000 ft, so exactly 3,000 ft is outside. Leave a margin anyway.",
    find: "plus sign class B, sectional chart, SFC, boxed numbers, dashed blue, airspace limits",
    source: "FAA Chart User’s Guide · AIM 3-2-3",
  },
  "chart/2": {
    question: "Why trace the whole sector if the chart already gives the floor?",
    why: "Because neighboring sectors can have different floors, and the nearest label may belong to another sector. Follow the boundary around your crossing point to find the right numbers.",
    change: "In FAA Figure 20 the shelf west of Norfolk reads 40 over 20. South of the airport the label is 40 over 12. Can you stay below both at 1,500 ft MSL?",
    answer: "No. The southern shelf starts at 1,200 ft, so at 1,500 ft you’d be inside Class C and would need two-way contact before entering.",
    find: "Norfolk, sectional excerpt, chart reading, obstruction, FAA figure 20, FAA figure 21, CTAF, chart symbols",
    source: "FAA Chart User’s Guide · AIM 3-2-4",
  },
  "eg": {
    question: "Look at the magenta band on the map. Does the Class E floor drop on the sharp side of the band or the faded side?",
    why: "It drops on the faded side, east in this example. At 4,900 ft MSL you’re 900 ft above the ground. That puts you below the 1,200 ft floor in the west and above the 700 ft floor in the east, all without climbing.",
    change: "On the east side, terrain is at 4,000 ft MSL. Class G extends up to a Class E floor of 700 ft AGL. In daylight, which basic VFR weather minimums apply to an airplane at 4,700 ft MSL? What changes at 4,800 ft?",
    answer: "4,000 + 700 puts the Class E floor at 4,700 ft MSL. Right at the floor, § 91.155(e) uses the Class G minimums below it. By day, that’s 1 statute mile of flight visibility and clear of clouds. At 4,800 ft in Class E you need 3 miles and cloud clearance of 500 ft below, 1,000 ft above and 2,000 ft horizontally. Student solo limits apply separately.",
    find: "Class G vs E, faded magenta, vignette, Class E floor, 700 AGL, transition area, boundary",
    source: "14 CFR 91.155(e) · AIM 3-2-6 · FAA Chart User’s Guide",
  },
  "overview": {
    question: "Pilots call Class B airspace “Bravo.” If you fly beneath it, what kind of airspace might you be in?",
    why: "Often Class E, which is still controlled airspace. Classes A through E are all controlled, and only Class G is uncontrolled. The floor tells you where Bravo ends, and the chart tells you what lies below.",
    change: "You’re at 2,500 ft MSL below a Bravo shelf whose floor is 3,000 ft. Are you still below Bravo if you climb to exactly 3,000 ft?",
    answer: "No. The floor altitude is part of Bravo. Stay below it with a margin, or get a Bravo clearance first.",
    find: "bravo shelves, airspace floor, mode C veil, controlled vs uncontrolled",
    source: "AIM 3-2-1 · AIM 3-2-3 · 14 CFR 91.131",
  },
  "overview/2": {
    question: "How can I enter Class B while flying level under a Bravo shelf?",
    why: "By flying inward to where the floor steps down. In the example the floor is 3,000 ft at 15 NM and drops to the surface at 10 NM, so level flight at 2,500 ft crosses into Bravo there.",
    change: "You’re at 1,000 ft MSL, 8 NM from a sea-level airport. The Class C shelf there runs from 1,200 to 4,000 ft MSL. Will a 500 ft climb put you in Charlie?",
    answer: "Yes. Here the shelf begins at 1,200 ft MSL because the example field is at sea level. Establish two-way communication before reaching it. Verify the actual chart on a real flight.",
    find: "airspace shelves, class c dimensions, crossing class B at constant altitude, floor and ceiling",
    source: "AIM 3-2-3 · AIM 3-2-4",
  },
  "classes/3": {
    question: "You’re on final and Tower says “continue.” What are you still listening for?",
    why: "“Cleared to land,” with your call sign and runway. “Continue” only lets you keep flying the approach. If clearance doesn’t come in time, ask, and go around if you still don’t have it.",
    change: "You read back “cleared to land.” Then Tower sends you around. Which instruction applies?",
    answer: "The new instruction takes priority. Begin the go-around promptly, follow the heading Tower assigns and acknowledge when able. You can also initiate a go-around yourself.",
    find: "continue approach, cleared to land, landing clearance, short final, go-around, runway heading, tower calls, 28R",
    source: "14 CFR 91.129(i) · 91.123 · AIM 4-3",
  },
  "classes/2": {
    question: "Pine has no tower and sits inside Metro’s Class C surface area. When do you need two-way contact with Metro Approach on arrival and departure?",
    why: "Before entering Class C on arrival, and as soon as practicable after takeoff on departure. A call on the local traffic frequency reaches only nearby pilots.",
    change: "You’re departing a satellite airport inside Class C. It has an operating tower. Who do you call before takeoff?",
    answer: "Establish and maintain two-way contact with that tower. Get your takeoff clearance and follow ATC instructions about when to change frequencies.",
    find: "satellite airport, Class C departure, tower closed, CTAF, Pine, Charlie surface area, after takeoff",
    source: "14 CFR 91.130(c) · 91.129(i) · AIM 3-2-4 · AIM 4-1-9",
  },
  "classes": {
    question: "You call Tower before entering Class D and hear “stand by.” What in that reply decides whether you may enter?",
    why: "Whether the controller used your call sign. In Class C or D, “Skyhawk Eight Three One Foxtrot Whiskey, stand by” establishes two-way contact and you may enter. “Aircraft calling, stand by” doesn’t. In Class B you also need an explicit clearance.",
    change: "Tower says “Skyhawk Three Alpha Bravo, remain outside Delta.” You heard your call sign. May you cross?",
    answer: "No. Stay outside. Contact is established but the controller gave you a specific instruction. Acknowledge it and stay clear until ATC permits entry.",
    find: "standby, stand by, tail number, callsign, two way radio communication, radar contact, VFR clearance",
    source: "AIM 3-2-3 · AIM 3-2-4 · AIM 3-2-5",
  },
};
