export default {
  sections: [
    { id: "hold", label: "Holding positions · AIM 2-3-5", title: "Runway holding position markings",
      body: `<p><strong>Taxiing out.</strong> [[Runway holding position markings]] put four yellow lines across your path. Two solid lines face you. Stop before them with the entire airplane behind the marking. With a tower operating you need explicit clearance to enter or cross. A taxi route to another runway isn’t a crossing clearance. Without a tower, check both approaches and the runway for aircraft, vehicles and people. Ensure adequate separation even if the radio is quiet.</p>
<p><strong>Exiting.</strong> You meet the dashed pair first. Continue across until the last part of the airplane has cleared the marking. Follow ATC instructions and stay clear of other runways. A similar marking on a runway can protect a second runway. When taxiing on the first, hold there unless cleared across the second. <span class="src">AIM 2-3-5 · AIM 4-3-21</span></p>
<p><strong>What if there’s no pavement ahead?</strong> Your tail could project into an approach path. If told to hold short of the approach area identify the red sign, such as <code>15-APCH</code>, and stop before its marking. A different limit protects the [[ILS]] signal. Hold short of the critical area at the yellow ladder when instructed. <span class="src">AIM 2-3-5 · AIM 2-3-8</span></p>
<p>A single dashed yellow line across a taxiway marks where to hold for an intersecting taxiway when instructed. White roadway edges or a white zipper pattern on the apron warn you to look for vehicles. <span class="src">AIM 2-3-5 · AIM 2-3-6</span></p>`,
      viz: { type: "holdmarks" },
      kdr: { k: "Holding position markings; towered vs nontowered crossing.", d: "Hold short correctly; exit and clear the runway.", r: "Runway incursions.", codes: ["PA.II.D.K3", "PA.II.D.S8", "PA.II.D.R4"] } },
    { id: "twy", label: "Taxiway lines · AIM 2-3-4", title: "Taxiway centerline and edge markings",
      body: `<p><strong>Follow the path.</strong> The normal taxiway centerline is one solid yellow line. Keep centered and check your wingtips. A parked airplane can reach into your path. Yellow dashes added on both sides of the centerline warn of a runway holding position up to 150 ft ahead.</p>
<p><strong>Read along the edge.</strong> Two continuous yellow lines separate you from pavement unsuitable for aircraft. A paved shoulder may look just as strong as the taxiway but can fail under a wheel. A pair of dashed edge lines borders adjoining pavement intended for aircraft, such as a run-up area. Check your assigned route before turning. <span class="src">AIM 2-3-4</span></p>
<p><strong>Read across the taxiway.</strong> One dashed yellow line marks a taxiway intersection hold. When told to hold short of another taxiway, stop with the whole airplane behind the marking. If there’s no line, leave room for crossing traffic, wings included. A yellow ladder marks an ILS critical area hold. <span class="src">AIM 2-3-5</span></p>
<p>At night, blue lights mark taxiway edges and green lights can trace the centerline. Three steady inset yellow lights can form a clearance bar. Flashing yellow [[runway guard lights]] highlight a runway hold position. <strong>Never cross an illuminated red stop bar.</strong> Stay put and resolve the conflict with ATC, even if you heard “cross.” <span class="src">AIM 2-1-10</span></p>`,
      viz: { type: "holdmarks", opts: { start: "edged" } },
      kdr: { k: "Taxiway markings and their meaning.", d: "Taxi on the centerline with wingtip clearance.", r: "Collision with obstacles or other aircraft.", codes: ["PA.II.D.K3", "PA.II.D.S7", "PA.II.D.R1"] } },
    { id: "hs", label: "Hot spots · FAA Runway Safety", title: "Airport hot spots",
      body: `<p><strong>Collision on the ground.</strong> A circle or ellipse on an FAA airport diagram marks a surface [[hot spot]]. Match the HS number to the description in the [[Chart Supplement]]. It may warn of a runway crossing or a confusing junction. Trace who could arrive there at the same time as you.</p>
<p><strong>Landing on the wrong surface.</strong> A cylinder looks like a long rectangle with rounded ends. Brief which runway you expect, which nearby surface could fool you and how to tell them apart. Two parallel strips can give you the same heading. <span class="src">FAA Runway Safety · Airport Hot Spots</span></p>
<p><strong>Before you move.</strong> Write down the route. Read back each hold-short instruction with the identifier and your call sign. At a nonmovement boundary, one solid yellow line faces the ramp and the dashed line faces the movement area. With the tower operating, obtain authorization before taxiing into the movement area.</p>
<p>Cross-check the signs as you go. A painted yellow letter on black to your right identifies your taxiway. White on red to your left can identify a runway hold ahead. Save heads-down work for a safe stop clear of runways. If you lose your place, stop, tell ATC and ask for help. <span class="src">AIM 2-3-4 to 2-3-6 · AIM 4-3-18</span></p>`,
      viz: [{ type: "hot-spots" }, { type: "worked", opts: { example: "ap3/hs" } }],
      kdr: { k: "Hot spots; procedures to prevent incursions.", d: "Brief, read back and comply with taxi instructions.", r: "Distraction; incomplete readbacks.", codes: ["PA.II.D.K6a", "PA.II.D.S1", "PA.II.D.R4"] } },
    { id: "lahso", label: "LAHSO · AIM 4-3-11", title: "Land and hold short",
      body: `<p>“Cleared to land Runway 36, hold short of Runway 9.” Another aircraft may use the intersection. <strong>Student pilots and pilots unfamiliar with [[LAHSO]] should decline.</strong> Tell the controller promptly. Try “Unable land and hold short, request full length, Skyhawk Three Four Five.” Wait for a clearance you can fly.</p>
<p><strong>Where does the distance end?</strong> Land and hold short operations limit the landing to a point before another runway, a taxiway or another designated point. The [[Available Landing Distance]] ([[ALD]]) runs from the threshold to that point. Look up the ALD and slope for that combination in the Chart Supplement. ATC can provide the ALD on request.</p>
<p>The pilot in command decides. Compare the distance to land and stop under today’s conditions with the ALD. Include the distance before the wheels touch down. Allow for wind, runway condition and touchdown variation. LAHSO calls for at least a 1,000 ft ceiling and 3 SM visibility, but even then glare can hide crossing traffic. Decline if unsure. <span class="src">AIM 4-3-11</span></p>`,
      viz: { type: "lahso" },
      body2: `<p><strong>After acceptance.</strong> Read back the full clearance including “hold short of” and the exact limit. Comply unless the clearance changes or an emergency intervenes. Look for yellow hold lines, red and white signs and, where installed, in-pavement lights. Unless directed otherwise, take the first convenient exit before the limit or stop and hold there.</p>
<p><strong>Still airborne and it won’t work?</strong> You can reject the landing. Keep clear of aircraft and vehicles and notify ATC promptly. Brief a go-around before final, including when planning a slip or a short- or soft-field landing. <span class="src">AIM 4-3-11</span></p>`,
      kdr: { k: "Land and hold short operations.", d: "Know your landing distance and decline LAHSO when it doesn't fit, or when you're a student.", r: "Accepting a clearance you can't fly.", codes: ["PA.III.B.K1", "PA.III.B.S1", "PA.IV.D.R3", "PA.IV.F.R3", "PA.IV.M.R3", "PA.IV.N.R9"] } },
  ],
};

export const reasoning = {
  "hold": {
    initial: {exit:"mains"},
    question: "Why is “nosewheel past the stripes” a poor test for reporting clear?",
    why: "The holding position protects the space an arriving or departing airplane may need. When your nose reaches the far side, the rest of your airplane may still be in that space.",
    change: "Your main wheels have crossed, but the tail is over the last stripe. Report clear?",
    answer: "No. On a normal exit continue past the marking until every part is clear. Follow ATC instructions and keep clear of other runways.",
    find: "runway incursion, exit, report clear, dashed side, tail, hold short",
    source: "AIM 2-3-5 · AIM 4-3-21",
  },
  "twy": {
    question: "How can a dashed yellow line tell you both where to stop and where the pavement is usable?",
    why: "Count the lines and look at their direction. One across your path marks a taxiway hold. A dashed pair alongside the taxiway borders pavement intended for aircraft.",
    change: "Now there’s a solid line down the middle with dashes on both sides. What’s close?",
    answer: "A runway holding position. Slow down and find the four transverse lines. The extra dashes warn of the hold up to 150 ft ahead.",
    find: "taxiway markings, shoulder, enhanced centerline, dashed edge, intersecting taxiways",
    source: "AIM 2-3-4 · AIM 2-3-5",
  },
  "hs": {
    question: "Why can a perfectly aligned compass lead you to the wrong runway?",
    why: "Parallel runways share a direction. A wrong-surface hot spot alerts you to brief how the field looks from your approach, including nearby taxiways.",
    change: "You expected 36R but see a clear 36L ahead. Can you land there under the 36R clearance?",
    answer: "No. Go around if alignment is wrong or uncertain, advise ATC and confirm your assignment. Heading alone cannot distinguish left and right.",
    find: "hot spot symbols, cylinder, parallel runways, wrong surface, HS, runway confusion",
    source: "FAA Runway Safety · Airport Hot Spots",
  },
  "hs/2": {
    question: "Why study a hot spot description if you have the airport diagram?",
    why: "The outline identifies the place. The matching HS note tells you what has gone wrong there, such as a turn mistaken for a crossing. You can plan a specific check ahead of time.",
    change: "You’re watching the runway sign and see another airplane converging from the right. Does the HS mark give you priority?",
    answer: "No. Scan the junction, allow space and stop if there’s doubt. Check the taxi instructions and ask ATC as needed.",
    find: "taxi route, Chart Supplement, intersection, merging traffic, runway incursion",
    source: "FAA Runway Safety · Airport Hot Spots · AIM 4-3-18",
  },
  "lahso": {
    question: "How can a pilot stop well before the end and still violate a landing clearance?",
    why: "A hold-short limit reserves the intersection for another operation. Distance beyond the limit cannot count toward your stopping plan.",
    change: "ALD is 2,800 ft. The airplane will use 2,500 ft under today’s conditions. As a student pilot, what do you say?",
    answer: "“Unable land and hold short, request full length,” with your call sign. Students should decline even with distance left over. Wait for an amended clearance.",
    find: "LAHSO,available landing distance,land and hold short,touchdown,student pilot,runway incursion,decline lahso,refuse clearance",
    source: "AIM 4-3-11",
  },
};
