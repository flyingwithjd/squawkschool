// GL4 lesson text
export default {
  sections: [
    { id: "legs", label: "The traffic pattern · AC 90-66C", title: "The legs of the traffic pattern",
      body: `<p>The [[traffic pattern]] is a route around the airport. Each straight part is called a leg. Picture a left pattern for eastbound Runway 9 in calm wind. After takeoff you’ll fly east, north, west, south and finally east again.</p>
<ul><li><strong>Departure.</strong> Climb straight out along the extended runway centerline. If the tower says “extend upwind,” keep flying along that line for spacing.</li>
<li><strong>Crosswind.</strong> Beyond the departure end, turn to fly perpendicular to the runway.</li>
<li><strong>Downwind.</strong> Fly parallel to the runway, opposite the landing direction.</li>
<li><strong>Base.</strong> Fly back toward the extended centerline beyond the approach end.</li>
<li><strong>Final.</strong> Line up with the runway and descend toward touchdown. <span class="src">AIM 4-3-2, 4-3-3</span></li></ul>`,
      viz: { type: "pattern" },
      body2: `<p><strong>Read the height trace.</strong> The dashed line shows [[traffic pattern altitude]] (TPA). Check the FAA’s [[Chart Supplement]], a directory of airport information. Here the pattern for light piston airplanes is 1,000 ft above the airport. The field sits 630 ft above mean sea level (MSL). With the correct local altimeter setting, look for <strong>630 + 1,000 = 1,630 ft MSL</strong> on downwind. Watch for faster turbine airplanes that may fly a higher pattern. Keep the required distance from clouds.</p>
<p><strong>Staying in the pattern?</strong> In this nontowered example, climb straight out until you’re at least half a mile beyond the departure end and within 300 ft of TPA. For a 1,000 ft pattern, that means climbing to at least 700 ft above the field as well as reaching the distance cue. Check for traffic before turning crosswind. Turn downwind at TPA. Hold that height until at least abeam the approach end, when the threshold is directly off your wing.</p>
<p>Start looking for the base turn as the approach end moves about 45° behind your wing. Plan to finish the turn to final at least a quarter mile out. Adapt for wind and traffic. <span class="src">AC 90-66C 11.4, 11.7 and App A · AIM 4-3-2, 4-3-3</span></p>`,
      kdr: { k: "Downwind runs opposite the landing direction. Base brings you back toward the extended runway centerline.", d: "Sketch a left pattern for eastbound Runway 9. Mark the point on downwind where the Runway 9 numbers are directly off your left wing.", r: "With runway still ahead, it’s too early for crosswind in this nontowered pattern, even within 300 ft of pattern altitude.", codes: ["PA.III.B.K2"] } },
    { id: "entry", label: "Entering and leaving · AC 90-66C", title: "Entering and leaving the pattern",
      body: `<p>You’re approaching a nontowered airport from the side opposite downwind. If you cross above the pattern, where can you descend clear of other traffic? First check wind, runway, traffic direction and published pattern altitude. Listen, look and announce your intentions.</p>
<p>Compare two ways to cross. <strong>Overfly + 45°</strong> takes you above the pattern and then away from it to descend. <strong>Direct midfield</strong> keeps you level at pattern altitude as you cross. The usual entry from the pattern side is a 45° join to downwind, level at pattern altitude abeam midfield. Yield to aircraft already established. <span class="src">AC 90-66C 11.2–11.3 and App A · AFH 8</span></p>`,
      viz: { type: "pattern", opts: { entries: true } },
      body2: `<p><strong>Overfly and return.</strong> The trace here crosses at 1,500 ft AGL, 500 ft above the light airplane pattern. But that can put you <em>in</em> a turbine pattern. Where large or turbine airplanes operate, the FAA suggests 2,000 ft AGL in this example. Check airspace, clouds, terrain and traffic. Descend well clear of the pattern, about two miles out, and return level on the 45°. <span class="src">AFH 8</span></p>
<p><strong>Direct midfield.</strong> This alternate entry crosses <em>at</em> pattern altitude and turns directly onto downwind. Avoid it in a busy pattern. Yield to airplanes joining on the 45° and those already on downwind. If you can’t tell where the other airplanes are, stay outside the pattern until you can identify a safe opening.</p>
<p><strong>Straight in?</strong> The FAA discourages VFR straight-ins at nontowered airports because of collision risk. A pilot flying one should announce 8 to 10 miles out and coordinate with traffic. The choice of entry gives no special priority. <span class="src">AC 90-66C 9.11.1 · 14 CFR 91.113</span></p>
<p><strong>Leaving?</strong> Continue straight out or, beyond the departure end and after reaching pattern altitude, turn 45° in the pattern direction when clear. <span class="src">AFH 8 · AC 90-66C 11.8 and App A</span></p>
<p><strong>Parallel runways.</strong> A tailwind on base can carry you past your runway’s extended centerline and into the path of an airplane on the other final. Check both approaches, confirm your runway number and letter, and allow for drift before you turn. If you can’t line up safely, go around. Keep the other runway’s traffic in sight and resist the urge to tighten the turn. <span class="src">PHAK 14 · AIM 4-3</span></p>`,
      kdr: { k: "The usual nontowered entry joins downwind at midfield on a 45° angle, level at pattern altitude.", d: "You cross midfield 500 ft above the only traffic pattern at this airport. Where should you descend before you join downwind?", r: "Crossing 500 ft above the light airplane pattern can put you right at turbine pattern altitude.", codes: ["PA.III.B.K2", "PA.III.B.R1"] } },
    { id: "dir", label: "Pattern direction · 14 CFR 91.126", title: "Traffic pattern direction",
      body: `<p>Nontowered means no control tower is operating. The airspace class tells you which rules apply. At a nontowered Class G airport, make <strong>left turns</strong> when approaching to land in an airplane unless approved light signals or visual markings indicate right turns. The rule also applies at nontowered Class E airports unless otherwise directed or required. <span class="src">14 CFR 91.126(b), 91.127</span></p>
<p>A <strong>sectional</strong> is an aviation chart. Look beside the airport symbol for the runway numbers after <strong>[[RP]]</strong> (right pattern). For example, <strong>RP 18</strong> calls for right turns when landing on Runway 18. Check Runway 36 separately, even though it’s the same pavement. Check the [[Chart Supplement]] and look for indicators at the [[segmented circle]] if present. <span class="src">FAA Chart Users’ Guide · AC 90-66C</span></p>
<p><strong>Try the north–south runway.</strong> Choose 18, Right and Downwind. Face south, the way you’ll land. Your right hand points west. That’s where to look for the airplane flying north. You can compare both patterns here. At an airport, fly the published one.</p>
<p>Favor a suitable operating runway aligned into the wind. If you need another runway, avoid the primary traffic flow. <span class="src">AC 90-66C 11.5</span></p>
<p><strong>Listen again on downwind.</strong> “Squawk Field traffic” tells you which airport. “Skyhawk One Seven Two Sierra Papa” identifies the airplane, <code>N172SP</code>. Sierra and Papa stand for S and P. Listen for the leg and runway to know where to look. “Full stop” means the pilot plans to land and exit the runway. <span class="src">AIM 4-1-9, 4-2-3, 4-2-7</span></p>`,
      viz: { type: "traffic-call" },
      checkImage: {src:"/assets/fig/pattern-note.svg",alt:"Practice sectional. Squawk Field has a north–south runway. Below the airport name are 630 L 38, 122.8 with a circled C, and RP 18.", width:336, height:112},
      kdr: { k: "Face the landing direction. Right downwind lies to your right, with traffic moving the opposite way.", d: "Runway 9 points east. Sketch a left and a right pattern. On which side of the runway is each downwind leg, and which way does traffic move?", r: "The windsock shows wind direction. Check the published traffic pattern and indicators for each runway end.", codes: ["PA.III.B.K2"] } },
    { id: "tower", label: "Towered vs non-towered · AIM 4-1, 4-3", title: "Towered vs non-towered airports",
      first: { more: "When do I need radio contact?", text: `<strong>Check the chart and tower hours first.</strong> Tower open? Call the right controller early and get the required clearance. Tower closed? Verify the airspace and published traffic frequency for those hours. A quiet radio tells you little about who else is flying.` },
      body: `<p><strong>Is the tower open?</strong> Verify operating hours and current airspace. With the tower open, get clearance before you taxi onto the movement area, the part of the airport where ATC controls ground traffic. You also need clearance to enter or cross a runway, take off or land. Keep looking for traffic. <span class="src">14 CFR 91.129(i) · AIM 4-3-18</span></p>
<p>Look up the airspace class before you arrive. For a normal VFR arrival without special authorization, the question is whether you need radio contact or specific permission to enter.</p>
<ul><li><strong>Class C or D.</strong> Establish two-way communication with the appropriate ATC facility before crossing the boundary. If you’re Skyhawk 316MF, “Skyhawk Three One Six Mike Foxtrot, standby” establishes communications. “Aircraft calling, standby” leaves you outside. If instructed to remain outside, stay out even if they used your callsign. <span class="src">AIM 3-2-4, 3-2-5</span></li>
<li><strong>Class B.</strong> Wait for an explicit clearance to enter Class B, pronounced “Bravo.” The same “standby” with your callsign leaves you outside Class B. <span class="src">AIM 3-2-3</span></li>
<li><strong>Operating tower in Class E or G.</strong> At or below 2,500 ft AGL, establish two-way contact with the tower before coming within 4 NM of the airport. <span class="src">14 CFR 91.126(d), 91.127(c), 91.129(c), 91.130(c), 91.131(a)</span></li></ul>
<p><strong>The tower just closed. What changed?</strong> At a part-time Class D airport, check the Chart Supplement’s airspace entry and current [[NOTAMs|NOTAM]], notices about changes such as a runway closure or revised hours. Look for “other times” to see whether Class E or Class G reaches the surface when the tower closes. <span class="src">AIM 3-2-5</span></p>
<p><strong>Without an operating tower</strong>, pilots use the common traffic advisory frequency ([[CTAF]]) to tell each other where they are. Verify the published frequency. Monitor and report inbound about 10 miles out, then report on downwind, base, final and when clear. Departing, listen from startup and announce before taxi and before entering the runway. Normally keep monitoring until 10 miles out unless regulations or local procedures require otherwise. [[UNICOM]] can provide information. Nobody there clears you to land. Use a parallel taxiway when available to avoid back-taxiing into landing traffic. <span class="src">AC 90-66C 10.4 · AIM 4-1-9</span></p>
<p><strong>Can you start your takeoff roll?</strong> “Runway Two Seven, line up and wait” permits entering and aligning on that runway. Wait for takeoff clearance. If something seems wrong, query the tower immediately. At a non-towered field a self-announcement gives you no comparable authority over other aircraft.</p><p><strong>How much runway is available?</strong> “Runway Two Seven shortened” warns that the usable runway differs from the normal one. Find out which end is affected. Tower can tell you the distance to the runway end. If the airport publishes declared distances, the lengths available for specific uses such as the takeoff run, check those too. Apply current notices and recompute performance from your starting point. Ask for time or decline if you need to. <span class="src">PHAK 14 · AIM 4-3, 4-3-6</span></p>
<p><strong>Would you accept Bravo?</strong> A 5,000 ft runway has 1,000 ft closed at the far end. Taxiway Bravo meets it 900 ft from the near end. With no other reductions, you have 5,000 − 900 − 1,000 = <strong>3,100 ft</strong> ahead. If your takeoff needs 3,200 ft including your margin, you’re 100 ft short. Decline Bravo. Starting at the near end leaves 4,000 ft. Confirm the actual distances and recheck climb and obstacle clearance before deciding. <span class="src">AIM 4-3-10</span></p>`,
      viz: { type: "experiment", opts: { id: "available" } },
      kdr: { k: "With the tower open, you need landing clearance. At a nontowered field, CTAF calls help pilots coordinate.", d: "A 5,000 ft runway has its last 1,000 ft closed. At Charlie you’re 1,500 ft from the start. With no other reductions, how much is left for takeoff?", r: "A takeoff clearance says little about your performance margin. Check the usable distance from your starting point.", codes: ["PA.III.B.K1", "PA.III.A.K2"] } },
    { id: "row", label: "Right-of-way · 14 CFR 91.113", title: "Right-of-way rules",
      body: `<p>Whether VFR or IFR, <strong>see and avoid</strong> whenever weather permits. Give way early. Never pass over, under or ahead of traffic you must yield to unless you are well clear. An aircraft in distress has priority over all other air traffic. <span class="src">14 CFR 91.113(b), (c)</span></p>`,
      viz: { type: "rightofway" },
      body2: `<p><strong>Which way is the other airplane moving?</strong> Compare what each pilot sees.</p>
<ul><li><strong>Converging.</strong> Same category, about the same altitude? If the other aircraft is on your right, you give way.</li>
<li><strong>Head-on or nearly so.</strong> Both pilots turn right.</li>
<li><strong>Overtaking.</strong> The overtaking pilot turns right to pass well clear. The aircraft being passed has priority.</li>
<li><strong>Approaching to land.</strong> The lower aircraft generally has priority. It may never use that rule to cut in front of or overtake traffic already on final. Give way to aircraft on final or landing. If you’re on final and the airplane ahead has landed and is trying to exit, you can’t force it off the runway. Go around if there isn’t room to land safely. <span class="src">14 CFR 91.113(d)–(g)</span></li></ul>
<p><strong>Different categories converging?</strong> A balloon has priority over other categories, a glider over powered aircraft, and an airship over most other powered traffic. A powered aircraft towing or refueling another aircraft takes priority over all other powered traffic. <span class="src">14 CFR 91.113(d)</span></p>`,
      kdr: { k: "When two airplanes converge on crossing courses at the same altitude, the one on the right normally has priority.", d: "Sketch a crossing from each cockpit. Replace one airplane with a glider and explain who yields now.", r: "Being lower on base never lets you cut in ahead of an airplane on final.", codes: ["PA.III.B.K3"] } },
    { id: "see", label: "Collision avoidance · AIM 8-1", title: "Spotting traffic and clearing turns",
      body: `<p>You’re holding a steady heading. One airplane moves across your windshield. A second stays beside the same windshield post but looks larger each time you glance back. Which one shows the classic warning of a collision?</p>
<p><strong>Steady bearing, closing range.</strong> If an airplane looks stationary against your windshield but grows larger, you may be on a collision course. Take prompt action to avoid it. Don’t wait for the picture to develop as it does in the replay. Keep scanning outside even on a clear day, with radar traffic advisories or when you have the right of way. <span class="src">AIM 8-1-8 · 14 CFR 91.113</span></p>
<p>Scan in short steps of <strong>10° or less</strong>. Pause for at least one second in each area. The center of your vision picks up fine detail you can miss during a fast sweep. <span class="src">AIM 8-1-6 · AC 90-48E</span></p>
<p><strong>Can you trust the traffic on your tablet?</strong> Use it to help you look outside. An airplane can be missing from the display if it has no transmitting equipment or is outside surveillance coverage. A quiet frequency and a blank screen can both miss the same airplane. <span class="src">AIM 4-5-7, 4-5-8</span></p>
<p><strong>Clear the turn.</strong> Part of the sky can hide behind the wing. When safe, briefly raise the wing on the side of the intended turn in a high-wing airplane. In a low-wing airplane briefly lower it. Look into the space you’re about to enter. Clear above, below and behind you before maneuvers. <span class="src">AIM 4-4-15</span></p>
<p>Before taking a runway, check both directions and the approach paths. In long climbs or descents, gentle clearing banks when appropriate help uncover blind spots. Check for traffic on final before turning base. Keep looking as you turn. <span class="src">AIM 4-4-15 · AC 90-48E</span></p>
<p><strong>After a close call.</strong> Once safe, be specific about <a href="/lesson/gl11/asrs/view/2">reporting a near midair collision</a>. Tell ATC, “I wish to report a near midair collision.” A comment like “That was close” can leave the controller unsure whether you’re making a report. <span class="src">AIM 7-7-3</span></p>`,
      viz: [{ type: "bearing" }, { type: "clear-turn" }],
      kdr: { k: "On a steady heading, traffic growing larger in one spot on the windshield calls for prompt avoidance.", d: "One airplane slides across your view and another grows larger at the same spot on the windshield. Which should concern you most, and why?", r: "A quick sweep can miss traffic. In daylight, pause at least a second every 10° or less.", codes: ["PA.III.B.R1", "PA.III.B.R2"] } },
    { id: "scn", label: "Flight decisions", title: "Who moves next?",
      body: `<p>Look beyond the radio call. Where is the other traffic, and what space do you need to keep clear?</p>`,
      viz: { type: "scenario", opts: { set: "gl4" } },
      kdr: { k: "At a nontowered field, traffic on final still has priority even if the pilot makes no call.", d: "Ground says “Runway Nine, taxi via Bravo, hold short of Runway One Eight.” Read it back. Which runway is your destination and where must you stop?", r: "A jet that floats can leave too little runway to land beyond its touchdown and still stop safely.", codes: ["PA.III.B.R1", "PA.IV.A.R7", "PA.II.D.R2", "PA.II.D.R4", "PA.III.B.R3"] } },
  ],
};

// Questions for discussion, a causal explanation and a second case with one change.
export const reasoning = {
  "incursion": {
    question: "How can your wheels be clear and the runway still occupied?",
    why: "The fuselage extends behind the main wheels. Leaving the runway normally means passing the dashed lines and then the solid lines with every part of the aircraft, including the tail.",
    change: "Reverse direction. You approach the same runway on the same taxiway. Which part must you watch now?",
    answer: "The solid lines come first. Keep the nose, propeller, wings and every other part behind the marking until authorized. Check for traffic before entering.",
    find: "hold short line, runway holding position marking, taxi clear, tail clearance, dashed vs solid, runway incursion",
    source: "AIM 2-3-5, 4-3-18, 4-3-21",
  },
  "incursion/2": {
    question: "Your ramp is south of two parallel runways. You taxi north on Mike toward Runway 27R. Why do you reach 27L first?",
    why: "Picture yourself on final for Runway 27, looking west. The runway on your left is south of the other one. Coming from the south ramp, you reach its holding position first.",
    change: "Ground tells you to hold short of 27L on Mike for landing traffic. The airplane lands and turns off. Can you cross now?",
    answer: "Keep holding. The other airplane leaving the runway doesn’t release you. Wait for Ground to clear you across 27L at Mike, read it back and check the runway and both approaches before crossing.",
    find: "amended taxi clearance, hold short readback, parallel runways, runway 27L and 27R, cross at Mike, traffic on final",
    source: "AIM 2-3-3, 2-3-5, 4-3-18 · 14 CFR 91.123",
  },
  "kinds": {
    question: "A runway closure starts at 2320 UTC on the 22nd. You need the runway from 2315 to 2330. Will you finish in time?",
    why: "No. The runway closes five minutes after you start, with ten minutes of planned use still to go. The chart shows the layout, but current notices can change when you may use it.",
    change: "An airport notice says “TWY A CLSD.” Does that close Runway 9/27?",
    answer: "That closes Taxiway Alpha. Check what part and when. Look for an approved route to and from the usable runway before relying on it.",
    find: "NOTAM, notice to airmen, notice to air missions, closure times, UTC, Chart Supplement, FDC NOTAM",
    source: "AIM 5-1-3 · PHAK 14 · 14 CFR 91.103",
  },
  "tower": {
    question: "You need 3,200 ft for takeoff. The last 1,000 ft of a 5,000 ft runway is closed. Tower offers a start at Taxiway B, 900 ft down the runway. Would you take it?",
    why: "No. Taking off where a taxiway joins partway down the runway is an intersection departure. You lose 900 ft behind you and 1,000 ft ahead. That leaves 3,100 ft, or 100 ft less than you need. Tell Tower you need more runway.",
    change: "Tower offers a start at the near end of the 5,000 ft runway. Its last 1,000 ft are still closed. How much pavement can you use?",
    answer: "With no other reductions, 5,000 − 1,000 leaves 4,000 ft. You regain the distance behind Bravo but the closure still applies. Check current notices and performance before accepting.",
    find: "runway shortened, intersection takeoff, full length, construction, tower open, remaining runway",
    source: "AIM 4-3-10, 4-3-18 · PHAK 14",
  },
  "radar": {
    question: "Air traffic control (ATC) can see your airplane on the radar screen. How could the controller know where you are but have no altitude for you?",
    why: "A primary radar echo can supply range and bearing even when there’s no transponder reply. A Mode A reply adds a code. Pressure altitude needs another source such as Mode C.",
    change: "The pilot reports a working transponder but the aircraft is low behind a ridge. What changes?",
    answer: "The ridge can block both the interrogation and the echo. A different sensor may still see the airplane. An empty display never guarantees clear air.",
    find: "radar coverage, ATCRBS, traffic advisories, squawk, ident, radio shadow, transponder, Mode S, aircraft address, 1090ES, extended squitter, ADS-B",
    source: "AIM 4-5-1, 4-5-2, 4-5-7",
  },
  "radar/2": {
    question: "Approach has told you to contact the next controller, Center, on 125.20. You’ve put it in standby. Who will hear you if you transmit now?",
    why: "Approach, the controller you’re leaving. The transmitter uses the active frequency, and 125.20 is still in standby. Swap it to active, verify it on the selected radio, then listen for a gap before you call.",
    change: "The new controller is silent after repeated calls. What do you check next?",
    answer: "Keep flying. Verify the frequency, volume, audio panel and selected transmitter. If contact still fails, return to the previous frequency promptly for help.",
    find: "ATC handoff, frequency change, COM1, standby, lost contact, frequency transfer",
    source: "AIM 4-2-3, 5-3-1, 6-4",
  },
  "legs": {
    question: "You’ve taken off and you’re staying at the airport to practice landings. When should you make the first turn, onto the crosswind leg?",
    why: "Turn once you’re at least half a mile beyond the departure end and within 300 ft of pattern altitude. Turning earlier cuts across the expected path and puts you low in the traffic flow.",
    change: "You reach 800 ft AGL with a 1,000 ft pattern, but there’s still pavement ahead. Turn now?",
    answer: "Continue straight ahead. You meet the height cue but need to be at least half a mile beyond the departure end and clear of traffic. Account for local procedures.",
    find: "traffic pattern legs, 300 feet below pattern altitude, TPA, abeam threshold, extend upwind",
    source: "AC 90-66C 11.4, 11.7 · AIM 4-3-2, 4-3-3",
  },
  "dir": {
    initial: {rwy:27,hand:"right",leg:"downwind"}, lessonStart: true,
    question: "You hear “right downwind, Runway 27.” Should you look north or south of this east-west runway?",
    why: "Look north. Imagine facing west on final. The right side of the airplane points north, so a right circuit puts downwind there. Traffic on downwind travels east.",
    change: "If Runway 27 has left traffic instead of right traffic, does the direction of travel on downwind reverse?",
    answer: "It still goes east, opposite the landing direction. The circuit moves to the south side and the position report changes to left downwind.",
    find: "left traffic, right traffic, RP, pattern direction, locating traffic, right turns",
    source: "14 CFR 91.126, 91.127 · AIM 4-3",
  },
  "entry": {
    question: "You arrive from the side opposite downwind and cross above the middle of the runway. Why keep flying away from the field before turning back to join the pattern?",
    why: "The downwind can be full of airplanes at the height you need. Flying well clear gives you room to scan, descend and come back level at pattern altitude. Watch for higher traffic before crossing.",
    change: "You find a 1,500 ft turbine pattern over a 1,000 ft light aircraft pattern. Is a 1,500 ft crossing still a good plan?",
    answer: "That puts you at the turbine traffic’s altitude. The FAA example suggests 2,000 ft AGL when large or turbine airplanes operate. Check terrain, cloud clearance, airspace and other traffic before choosing a safe entry.",
    find: "teardrop entry, midfield overflight, 45 degree entry, direct midfield, straight in, turbine pattern",
    source: "AFH 8 · AC 90-66C 11.3 and App A",
  },
  "see": {
    question: "Why can the most threatening traffic be the hardest to notice?",
    why: "Movement draws your eye. A converging airplane can grow without sliding across the windshield. A deliberate scan with brief stops brings that quiet spot into central vision.",
    change: "An airplane grows larger without moving across the windshield. Your traffic display is empty. Does that reduce the danger?",
    answer: "No. The collision risk is unchanged. A display can miss traffic. Take prompt avoiding action and check that separation is increasing.",
    find: "constant bearing decreasing range, collision course, traffic scan, see and avoid, collision avoidance, stationary airplane on windshield, traffic getting bigger",
    source: "AIM 4-4-15, 8-1-8 · AC 90-48E",
  },
  "see/2": {
    question: "Why briefly lift the left wing of a high-wing trainer before a left turn?",
    why: "The wing can hide the airspace you’re about to enter. Raising it briefly when safe lets you look underneath before rolling into the turn. Continue looking as the wing moves.",
    change: "Same turn in a low-wing airplane. What changes?",
    answer: "The wing is now below your eye. Briefly lower the left wing when safe to look over it. Windshield posts can still mask traffic, so move your head and scan.",
    find: "clearing turns, blind spot, high wing vs low wing, raise the wing",
    source: "AIM 4-4-15",
  },
  "row": {
    question: "You’re flying north in airplane A. Airplane B is coming from the east at your altitude. Who gives way?",
    why: "You do. Look out your right window. That’s where B is coming from, so B has the right of way. Stay well clear and don’t cross in front.",
    change: "Switch to Head-on. You’re flying east and the other pilot is flying west. If you both turn right, which way does each airplane go?",
    answer: "You turn south. The other pilot turns north. You’re facing opposite directions, so each right turn takes you away from the other airplane.",
    find: "right of way, who gives way, converging aircraft, head on, overtaking, landing priority",
    source: "14 CFR 91.113",
  },
};
