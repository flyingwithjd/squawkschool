// GL4 lesson text
export default {
  sections: [
    { id: "legs", label: "The traffic pattern · AC 90-66C", title: "The legs of the traffic pattern",
      body: `<p>Picture the [[traffic pattern]] as a shared route. In this example you climb straight out on <strong>departure</strong>, then fly crosswind, downwind, base and final. If the tower tells you to extend upwind, keep going straight beyond the departure climb. <span class="src">AIM 4-3-3</span></p>
<p>Check the [[Chart Supplement]] first. A common [[traffic pattern altitude]] for a light piston airplane is 1,000 ft above the airport. Tap a leg to stop the airplane there. Use Play to follow the whole circuit.</p>`,
      viz: { type: "pattern" },
      body2: `<p><strong>Staying in the pattern?</strong> In the standard nontowered example, wait until past the departure end and within 300 ft of pattern altitude before turning crosswind. Turn downwind at pattern altitude. Hold it until at least abeam the approach end. The base turn is often near the point where the runway end is 45° behind the wing. Plan to finish the turn to final at least a quarter mile out. Adapt for wind and traffic. <span class="src">AC 90-66C 11.4, 11.7 and App A</span></p>`,
      kdr: { k: "Names and purposes of the pattern legs; pattern altitude.", d: "Fly a rectangular pattern at the correct altitude with wind correction.", r: "Low, tight or descending patterns raise collision and stall-spin risk.", codes: ["PA.III.B.K2"] } },
    { id: "entry", label: "Entering and leaving · AC 90-66C", title: "Entering and leaving the pattern",
      body: `<p>You’re approaching from the far side of the runway. Where will you lose altitude without descending into other traffic? First check wind, runway, traffic direction and published pattern altitude. Listen, look and announce your intentions.</p>
<p>Try <strong>Overfly + 45°</strong> and <strong>Direct midfield</strong>. Watch the altitude as you cross. The usual entry from the pattern side is a 45° join to downwind, level at pattern altitude abeam midfield. Yield to aircraft already established. <span class="src">AC 90-66C 11.2–11.3 and App A · AFH 8</span></p>`,
      viz: { type: "pattern", opts: { entries: true } },
      body2: `<p><strong>Overfly and return.</strong> In the AFH example, cross at least 500 ft above the pattern. Check for higher traffic such as turbine airplanes and use an appropriate altitude. Well clear of the pattern, about two miles out, scan and descend before returning to join on the 45°. Check terrain and airspace first.</p>
<p><strong>Direct midfield.</strong> This alternate entry crosses <em>at</em> pattern altitude and turns directly onto downwind. Avoid it in a busy pattern. Check for aircraft joining on the 45° as well as those on downwind. If the picture is unclear, stay clear and reorganize.</p>
<p><strong>Leaving?</strong> Continue straight out or, beyond the departure end and after reaching pattern altitude, turn 45° in the pattern direction when clear. <span class="src">AFH 8 · AC 90-66C 11.8 and App A</span></p>`,
      kdr: { k: "Standard and alternate entries; departure procedures.", d: "Arrive at pattern altitude and enter on the 45°.", r: "Straight-in and descending entries conflict with pattern traffic.", codes: ["PA.III.B.K2", "PA.III.B.R1"] } },
    { id: "dir", label: "Pattern direction · 14 CFR 91.126", title: "Traffic pattern direction",
      body: `<p>At a non-towered airport in Class G airspace, airplanes make all turns to the <strong>left</strong> unless the airport displays approved light signals or visual markings for right turns. <span class="src">14 CFR 91.126(b)</span> Where right traffic exists, you will see it on the [[segmented circle]] and in the Chart Supplement.</p>
<p>Land and take off on the runway most nearly aligned into the wind. If you use a secondary runway, stay out of the flow of traffic to the main one. <span class="src">AC 90-66C 11.5</span></p>
<p>Flip the traffic direction and keep the runway the same. Which way will the pilot be flying on downwind? This practice field lets you try both directions. Use the published pattern at a real airport.</p>`,
      viz: { type: "traffic-call" },
      kdr: { k: "Pattern direction rules and runway selection.", d: "Check the segmented circle and Chart Supplement before entering.", r: "Flying the wrong direction puts you head-on with pattern traffic.", codes: ["PA.III.B.K2"] } },
    { id: "tower", label: "Towered vs non-towered · AIM 4-1, 4-3", title: "Towered vs non-towered airports",
      first: { more: "When do I need radio contact?", text: `<strong>Check the chart and tower hours first.</strong> Tower open? Call the right controller early and get the required clearance. Tower closed? Verify the airspace and published traffic frequency for those hours. A quiet radio tells you little about who else is flying.` },
      body: `<p><strong>Is the tower open?</strong> Verify operating hours and current airspace. At a towered airport, get the appropriate clearance to taxi, cross or enter a runway, take off and land. Keep looking for traffic. <span class="src">14 CFR 91.129(i) · AIM 4-3-18</span></p>
<p>For a normal VFR arrival without special authorization, the chart and current airspace determine what you need before entry.</p>
<ul><li><strong>Class C or D.</strong> Establish two-way communication with the appropriate ATC facility before crossing the boundary. A call from you alone does not establish contact.</li>
<li><strong>Class B.</strong> Wait for an explicit clearance to enter the Class B.</li>
<li><strong>Operating tower in Class E or G.</strong> At or below 2,500 ft AGL, establish two-way contact with the tower before coming within 4 NM of the airport. <span class="src">14 CFR 91.126(d), 91.127(c), 91.129(c), 91.130(c), 91.131(a)</span></li></ul>
<p><strong>Without an operating tower</strong>, verify the published [[CTAF]]. Monitor and report inbound about 10 miles out, then report on downwind, base, final and when clear. Departing, listen from startup and announce before taxi and before entering the runway. [[UNICOM]] can provide information. Nobody there clears you to land. Use a parallel taxiway when available to avoid back-taxiing into landing traffic. <span class="src">AC 90-66C 10.4 · AIM 4-1-9</span></p>`,
      kdr: { k: "Differences between towered and non-towered operations.", d: "Make standard position reports on CTAF.", r: "Assuming a quiet frequency means an empty pattern.", codes: ["PA.III.B.K1", "PA.III.A.K2"] } },
    { id: "row", label: "Right-of-way · 14 CFR 91.113", title: "Right-of-way rules",
      body: `<p>Whether VFR or IFR, every pilot keeps watch to see and avoid other aircraft. When a rule gives another aircraft the right-of-way, you give way and do not pass over, under or ahead of it unless well clear. <span class="src">14 CFR 91.113(b)</span></p>`,
      viz: { type: "rightofway" },
      kdr: { k: "Right-of-way rules.", d: "Give way early and obviously, usually by turning right.", r: "Insisting on the right-of-way is never worth a collision.", codes: ["PA.III.B.K3"] } },
    { id: "see", label: "Collision avoidance · AIM 8-1", title: "Collision avoidance: scanning",
      body: `<p>You see two airplanes ahead. On a steady heading, compare each one with a fixed point on the windshield. Look for a change in size as well as movement across your view.</p>
<p><strong>Steady bearing, closing range.</strong> If traffic stays in the same spot and grows, you may be on a collision course. Take prompt action to avoid it. Don’t wait for the picture to develop as it does in the replay. Keep looking for other traffic, even if you have the right of way. <span class="src">AIM 8-1-8 · 14 CFR 91.113</span></p>
<p>Most midair collisions happen in good weather. Clear the area before a turn or maneuver. In a long climb, clear the blind spot behind the nose. When you turn base, check for traffic already on final, including straight-in arrivals.</p>
<p>Scan in short steps of <strong>10° or less</strong>. Pause for at least one second in each area. The center of your vision picks up fine detail you can miss during a fast sweep. Radio calls and traffic displays can help you look in the right place, but they won’t show everyone. <span class="src">AIM 8-1-6 · AC 90-48E</span></p>`,
      viz: { type: "bearing" },
      kdr: { k: "Scanning technique and high-hazard areas.", d: "Clear before every turn; scan in 10° sectors.", r: "Heads-down time in the pattern: tablets, checklists, radio tuning.", codes: ["PA.III.B.R1", "PA.III.B.R2"] } },
    { id: "scn", label: "Flight decisions", title: "Who moves next?",
      body: `<p>Look beyond the radio call. Where is the other traffic, and what space do you need to keep clear?</p>`,
      viz: { type: "scenario", opts: { set: "gl4" } },
      kdr: { k: "Airport operations decisions: traffic on final, taxi clearances and wake turbulence.", d: "Choose and explain the safe action at the hold line, on the taxiway and on final.", r: "Runway incursions, expectation bias and wake turbulence.", codes: ["PA.III.B.R1", "PA.IV.A.R7", "PA.II.D.R2", "PA.II.D.R4", "PA.III.B.R3"] } },
  ],
};
