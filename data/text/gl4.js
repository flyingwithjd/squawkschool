// GL4 lesson text
export default {
  sections: [
    { id: "legs", label: "The traffic pattern · AC 90-66C", title: "The legs of the traffic pattern",
      body: `<p>The [[traffic pattern]] is a route around the airport. Each straight part is called a leg. Picture a left pattern for eastbound Runway 9 in calm wind. After takeoff you’ll fly east, north, west, south and finally east again.</p>
<ul><li><strong>Departure.</strong> Climb straight out along the extended runway centerline. If the tower says “extend upwind,” keep flying along that line for spacing.</li>
<li><strong>Crosswind.</strong> Beyond the departure end, turn to fly perpendicular to the runway.</li>
<li><strong>Downwind.</strong> Fly parallel to the runway, opposite the landing direction, about ½ to 1 mile out.</li>
<li><strong>Base.</strong> Fly back toward the extended centerline beyond the approach end.</li>
<li><strong>Final.</strong> Line up with the runway and descend toward touchdown. <span class="src">AIM 4-3-2, 4-3-3 · AFH 8</span></li></ul>`,
      viz: { type: "pattern" },
      body2: `<p><strong>Pattern altitude.</strong> Unless the [[Chart Supplement]] publishes another [[traffic pattern altitude]] (TPA), propeller airplanes fly 1,000 ft above the airport and large or turbine airplanes fly at least 1,500 ft. Your altimeter reads height above mean sea level (MSL), so add the field elevation. Here that’s <strong>630 + 1,000 = 1,630 ft MSL</strong>.</p>
<p><strong>Flying the lap.</strong> At a nontowered airport, climb straight out until you’re at least half a mile beyond the departure end and within 300 ft of TPA, which is 700 ft above the field in a 1,000 ft pattern. Look for traffic, turn crosswind, and turn downwind at TPA. Hold that altitude until at least abeam the approach end, with the threshold directly off your wing.</p>
<p>Turn base when the approach end is about 45° behind your wing, and finish the turn to final at least a quarter mile out. Adjust both for wind and traffic. <span class="src">AC 90-66C 11.4, 11.7 and App A · AIM 4-3-2, 4-3-3</span></p>`,
      kdr: { k: "Downwind runs opposite the landing direction. Base brings you back toward the extended runway centerline.", d: "Sketch a left pattern for eastbound Runway 9. Mark the point on downwind where the Runway 9 numbers are directly off your left wing.", r: "With runway still ahead, it’s too early for crosswind in this nontowered pattern, even within 300 ft of pattern altitude.", codes: ["PA.III.B.K2"] } },
    { id: "entry", label: "Entering and leaving · AC 90-66C", title: "Entering and leaving the pattern",
      body: `<p>The standard entry at a nontowered airport joins downwind at a <strong>45° angle</strong> abeam midfield, in level flight at pattern altitude. Reach that altitude well before you arrive, because descending into the pattern hides traffic below you. Yield to aircraft already established. If there’s no room, turn away and come back for another try. <span class="src">AC 90-66C 11.2–11.3 · AFH 8</span></p>
<p>Arriving from the side opposite downwind, you have two ways across.</p>`,
      viz: { type: "pattern", opts: { entries: true } },
      body2: `<p><strong>Overfly and return.</strong> Announce your intentions and cross midfield at least 500 ft above pattern altitude, normally 1,500 ft above ground level (AGL). Where large or turbine airplanes operate, use 2,000 ft AGL to stay above their pattern. Fly about two miles clear, descend to pattern altitude, and turn back to join on the 45°. <span class="src">AFH 8</span></p>
<p><strong>Direct midfield.</strong> Cross <em>at</em> pattern altitude and turn directly onto downwind. Yield to traffic on downwind and on the 45°, and don’t use this entry when the pattern is busy. <span class="src">AFH 8</span></p>
<p><strong>Straight-in approaches.</strong> The FAA discourages them for visual traffic at nontowered airports because of the collision risk. A pilot who flies one should call 8 to 10 miles out and coordinate with traffic. A straight-in earns no special priority. <span class="src">AC 90-66C 9.11.1 · 14 CFR 91.113</span></p>
<p><strong>Leaving the pattern.</strong> Continue straight out, or turn 45° in the pattern direction once you’re beyond the departure end and at pattern altitude. <span class="src">AFH 8 · AC 90-66C 11.8 and App A</span></p>
<p><strong>Parallel runways.</strong> A tailwind on base can carry you through your centerline and into the other runway’s final. Start the turn early enough to allow for drift. If you can’t line up safely, go around and stay out of the other runway’s approach path. <span class="src">PHAK 14 · AIM 4-3-3</span></p>`,
      kdr: { k: "The usual nontowered entry joins downwind at midfield on a 45° angle, level at pattern altitude.", d: "You cross midfield 500 ft above the only traffic pattern at this airport. Where should you descend before you join downwind?", r: "Crossing 500 ft above the light airplane pattern can put you right at turbine pattern altitude.", codes: ["PA.III.B.K2", "PA.III.B.R1"] } },
    { id: "dir", label: "Pattern direction · 14 CFR 91.126", title: "Traffic pattern direction",
      body: `<p>At an airport without an operating tower, airplanes approaching to land make <strong>left turns</strong> unless approved light signals or visual markings call for right turns. The rule covers both Class G and Class E, the airspace around most nontowered fields. <span class="src">14 CFR 91.126(b), 91.127</span></p>
<p>On a <strong>sectional</strong> chart, <strong>[[RP]]</strong> (right pattern) beside the airport lists the runways with right traffic. <strong>RP 18</strong> applies to Runway 18 only. Runway 36 uses the same pavement, and without its own listing it keeps left traffic. The [[Chart Supplement]] and the <a href="/lesson/ap6/seg">segmented circle</a> show the same information. <span class="src">FAA Chart Users’ Guide · AC 90-66C</span></p>
<p>To picture any pattern, face the landing direction. Landing south on Runway 18, your right hand points west, so right downwind lies west of the runway with traffic flying north.</p>
<p>Use the runway most nearly aligned into the wind. If you must use another, stay out of the main traffic flow. <span class="src">AC 90-66C 11.5</span></p>`,
      viz: { type: "traffic-call" },
      checkImage: { src: "/assets/fig/pattern-note.svg", alt: "Practice sectional. Squawk Field has a north–south runway. Below the airport name are 630 L 38, 122.8 with a circled C, and RP 18.", width: 336, height: 112 },
      kdr: { k: "Face the landing direction. Right downwind lies to your right, with traffic moving the opposite way.", d: "Runway 9 points east. Sketch a left and a right pattern. On which side of the runway is each downwind leg, and which way does traffic move?", r: "The windsock shows wind direction. Check the published traffic pattern and indicators for each runway end.", codes: ["PA.III.B.K2"] } },
    { id: "tower", label: "Towered vs nontowered · AIM 4-1, 4-3", title: "Towered and nontowered airport operations",
      body: `<p><strong>With the tower open,</strong> you need clearance to taxi onto the movement area, enter or cross a runway, take off and land. A clearance never relieves you of looking for traffic. <span class="src">14 CFR 91.129(i) · AIM 4-3-18</span></p>
<p>Establish two-way radio contact before entering the tower’s airspace. Contact is established when the controller answers with your call sign. In Class B, around the busiest airports, you also need an explicit clearance. At a tower in Class E or G, call before coming within 4 nautical miles at or below 2,500 ft AGL. <a href="/lesson/gl10/classes">Airspace classes</a> covers the details. <span class="src">14 CFR 91.126(d), 91.127(c), 91.129(c), 91.130(c), 91.131(a)</span></p>
<p><strong>When a part-time tower closes,</strong> the surface airspace may change from Class D to Class E or G. The Chart Supplement lists the hours and what applies at “other times.” <span class="src">AIM 3-2-5</span></p>
<p><strong>Without an operating tower,</strong> nobody clears you. Pilots <a href="/lesson/rc1/call">announce themselves</a> on the common traffic advisory frequency ([[CTAF]]) from 10 miles out. Departing pilots listen from startup and keep monitoring until 10 miles away. A [[UNICOM]] operator can offer information but can’t clear you. Use a parallel taxiway when there is one, so you don’t back-taxi toward landing traffic. <span class="src">AC 90-66C 10.4 · AIM 4-1-9</span></p>
<p><strong>Takeoff instructions.</strong> “Runway Two Seven, line up and wait” lets you enter and line up. Hold there until you hear “cleared for takeoff.” “Runway Two Seven shortened” warns that less than the usual length is usable, so find out which end is closed. <span class="src">PHAK 14 · AIM 4-3, 5-2-5</span></p>
<p><strong>Intersection departures.</strong> A controller may offer a takeoff partway down the runway. You can ask for the distance remaining or decline for any reason. Subtract the distance behind you from the runway length and from any published declared distances. In the example, 5,000 − 900 behind Bravo − 1,000 closed = <strong>3,100 ft</strong>. If you need 3,200 ft, decline and ask for the full length, which leaves 4,000 ft. <span class="src">AIM 4-3-10, 4-3-6</span></p>`,
      viz: { type: "experiment", opts: { id: "available" } },
      kdr: { k: "With the tower open, you need landing clearance. At a nontowered field, CTAF calls help pilots coordinate.", d: "A 5,000 ft runway has its last 1,000 ft closed. At Charlie you’re 1,500 ft from the start. With no other reductions, how much is left for takeoff?", r: "A takeoff clearance says little about your performance margin. Check the usable distance from your starting point.", codes: ["PA.III.B.K1", "PA.III.A.K2"] } },
    { id: "row", label: "Right-of-way · 14 CFR 91.113", title: "Right-of-way rules",
      body: `<p>Under visual or instrument flight rules, <strong>see and avoid</strong> whenever weather permits. Give way early. Never pass over, under or ahead of traffic you must yield to unless you are well clear. An aircraft in distress has priority over all other air traffic. <span class="src">14 CFR 91.113(b), (c)</span></p>`,
      viz: { type: "rightofway" },
      body2: `<ul><li><strong>Converging.</strong> Between aircraft of the same category at about the same altitude, the one on the right has the right of way.</li>
<li><strong>Head-on or nearly so.</strong> Both pilots turn right.</li>
<li><strong>Overtaking.</strong> The overtaking pilot turns right to pass well clear. The aircraft being passed has priority.</li>
<li><strong>Approaching to land.</strong> The lower aircraft generally has priority. It may never use that rule to cut in front of or overtake traffic already on final. Give way to aircraft on final or landing. If you’re on final and the airplane ahead has landed and is trying to exit, you can’t force it off the runway. Go around if there isn’t room to land safely. <span class="src">14 CFR 91.113(d)–(g)</span></li></ul>
<p><strong>Different categories converging.</strong> A balloon has priority over other categories, a glider over powered aircraft, and an airship over most other powered traffic. A powered aircraft towing or refueling another aircraft takes priority over all other powered traffic. <span class="src">14 CFR 91.113(d)</span></p>`,
      kdr: { k: "When two airplanes converge on crossing courses at the same altitude, the one on the right normally has priority.", d: "Sketch a crossing from each cockpit. Replace one airplane with a glider and explain who yields now.", r: "Being lower on base never lets you cut in ahead of an airplane on final.", codes: ["PA.III.B.K3"] } },
    { id: "see", label: "Collision avoidance · AIM 8-1", title: "Spotting traffic and clearing turns",
      body: `<p><strong>Steady bearing, closing range.</strong> If an airplane looks stationary against your windshield but grows larger, you may be on a collision course. Take prompt action to avoid it. Don’t wait for the picture to develop as it does in the replay. Keep scanning outside even on a clear day, with radar traffic advisories or when you have the right of way. <span class="src">AIM 8-1-8 · 14 CFR 91.113</span></p>
<p>Scan in short steps of <strong>10° or less</strong>. Pause for at least one second in each area. The center of your vision picks up fine detail you can miss during a fast sweep. <span class="src">AIM 8-1-6 · AC 90-48E</span></p>
<p><strong>Traffic displays.</strong> Use a tablet display to help you look outside. An airplane can be missing from the display if it has no transmitting equipment or is outside surveillance coverage. A quiet frequency and a blank screen can both miss the same airplane. <span class="src">AIM 4-5-7, 4-5-8</span></p>
<p><strong>Clear the turn.</strong> Part of the sky can hide behind the wing. When safe, briefly raise the wing on the side of the intended turn in a high-wing airplane. In a low-wing airplane briefly lower it. Look into the space you’re about to enter and call out “clear left” or “clear right.” <span class="src">AIM 4-4-15</span></p>
<p><strong>Clearing turns.</strong> Before any practice maneuver, make sure its path won’t cross another aircraft’s. A common method is two 90° turns in opposite directions, for example 90° left and then 90° right. Scan left, right, above and below throughout. If you spot traffic, wait or move before you start. Your instructor may teach a variation, but the purpose is the same. <span class="src">AFH 1, 7 · AIM 4-4-15</span></p>
<p>Look along the runway and both approaches before taking it. In long climbs or descents, bank gently left and right to uncover blind spots. Look for traffic on final before turning base. <span class="src">AIM 4-4-15 · AC 90-48E</span></p>
<p><strong>After a close call.</strong> Once safe, be specific about <a href="/lesson/gl11/asrs/view/2">reporting a near midair collision</a>. Tell ATC, “I wish to report a near midair collision.” A comment like “That was close” can leave the controller unsure whether you’re making a report. <span class="src">AIM 7-7-3</span></p>`,
      viz: [{ type: "bearing" }, { type: "clear-turn" }],
      kdr: { k: "On a steady heading, traffic growing larger in one spot on the windshield calls for prompt avoidance.", d: "One airplane slides across your view and another grows larger at the same spot on the windshield. Which should concern you most, and why?", r: "A quick sweep can miss traffic. In daylight, pause at least a second every 10° or less.", codes: ["PA.III.B.R1", "PA.III.B.R2"] } },
    { id: "scn", label: "Flight decisions", title: "Who moves next?",
      body: `<p>Look beyond the radio call. Where is the other traffic, and what space do you need to keep clear?</p>`,
      viz: { type: "scenario", opts: { set: "gl4" } },
      kdr: { k: "At a nontowered field, traffic on final still has priority even if the pilot makes no call.", d: "Ground says “Runway Niner, taxi via Bravo, hold short of Runway One Eight.” Read it back. Which runway is your destination and where must you stop?", r: "A jet that floats can leave too little runway to land beyond its touchdown and still stop safely.", codes: ["PA.III.B.R1", "PA.IV.A.R7", "PA.II.D.R2", "PA.II.D.R4", "PA.III.B.R3"] } },
  ],
};

export const reasoning = {
  "incursion": {
    question: "How can your wheels be clear and the runway still occupied?",
    why: "The tail extends behind the main wheels. With the wheels past the lines, the tail can still be inside the protected area, so the runway counts as occupied.",
    change: "Reverse direction. You approach the same runway on the same taxiway. Which part must you watch now?",
    answer: "The nose and propeller, which reach ahead of the nosewheel. Stop with every part behind the solid lines.",
    find: "hold short line, runway holding position marking, taxi clear, tail clearance, dashed vs solid, runway incursion",
    source: "AIM 2-3-5, 4-3-18, 4-3-21",
  },
  "incursion/2": {
    question: "Your ramp is south of two parallel runways. You taxi north on Mike toward Runway 27R. Why do you reach 27L first?",
    why: "Because 27L is the southern runway. Facing west on final for 27, the left runway is to the south, so a northbound taxi from the south ramp reaches it first.",
    change: "Ground tells you to hold short of 27L on Mike for landing traffic. The airplane lands and turns off. Can you cross now?",
    answer: "No. The other airplane leaving doesn’t release you. Wait for a new clearance across 27L at Mike and read it back.",
    find: "amended taxi clearance, hold short readback, parallel runways, runway 27L and 27R, cross at Mike, traffic on final",
    source: "AIM 2-3-3, 2-3-5, 4-3-18 · 14 CFR 91.123",
  },
  "kinds": {
    question: "A runway closure starts at 2320 UTC on the 22nd. You need the runway from 2315 to 2330. Will you finish in time?",
    why: "No. The runway closes five minutes after you start, with ten minutes of planned use still to go. The chart shows the layout, but current notices can change when you may use it.",
    change: "An airport notice says “TWY A CLSD.” Does that close Runway 9/27?",
    answer: "No. It closes Taxiway Alpha. Find an open route between the ramp and the runway.",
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
    why: "The controller is seeing a primary radar echo, which gives range and bearing only. Altitude has to come from the airplane, through a Mode C reply or ADS-B.",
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
    answer: "No. Continue straight ahead. You meet the height cue but still need to be at least half a mile beyond the departure end and clear of traffic.",
    find: "traffic pattern legs, 300 feet below pattern altitude, TPA, abeam threshold, extend upwind",
    source: "AC 90-66C 11.4, 11.7 · AIM 4-3-2, 4-3-3",
  },
  "dir": {
    initial: { rwy: 27, hand: "right", leg: "downwind" },
    lessonStart: true,
    question: "You hear “right downwind, Runway 27.” Should you look north or south of this east-west runway?",
    why: "Look north. Imagine facing west on final. The right side of the airplane points north, so a right circuit puts downwind there. Traffic on downwind travels east.",
    change: "If Runway 27 has left traffic instead of right traffic, does the direction of travel on downwind reverse?",
    answer: "No. It still goes east, opposite the landing direction. Only the side changes: the circuit moves south and the call becomes left downwind.",
    find: "left traffic, right traffic, RP, pattern direction, locating traffic, right turns",
    source: "14 CFR 91.126, 91.127 · AIM 4-3",
  },
  "entry": {
    initial: { mode: "high" },
    lessonStart: true,
    question: "You arrive from the side opposite downwind and cross above the middle of the runway. Why keep flying away from the field before turning back to join the pattern?",
    why: "To descend clear of traffic. Downwind may hold airplanes at the altitude you need. Flying about two miles out gives you room to scan, descend and return level on the 45°.",
    change: "You find a 1,500 ft turbine pattern over a 1,000 ft light aircraft pattern. Is a 1,500 ft crossing still a good plan?",
    answer: "No. That puts you at the turbine traffic’s altitude. The FAA suggests 2,000 ft AGL where large or turbine airplanes operate. Make sure airspace and clouds allow it.",
    find: "teardrop entry, midfield overflight, 45 degree entry, direct midfield, straight in, turbine pattern",
    source: "AFH 8 · AC 90-66C 11.3 and App A",
  },
  "see": {
    question: "Why can the most threatening traffic be the hardest to notice?",
    why: "Because it doesn’t appear to move. Movement draws your eye, and an airplane on a collision course grows in one spot on the windshield. Scanning in short steps with pauses brings that spot into central vision.",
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
    find: "clearing turns, blind spot, high wing vs low wing, raise the wing, clearing turns, two 90 degree turns",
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
