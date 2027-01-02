export default {
  sections: [
    { id: "hold", label: "Holding positions · AIM 2-3-5", title: "Runway holding position markings",
      body: `<p><strong>Taxiing out.</strong> [[Runway holding position markings]] are four yellow lines across your path. Approaching the runway from a taxiway, you reach two solid lines first, then two dashed lines. Hold short with the whole airplane behind them. With the tower operating, you need an explicit clearance from air traffic control (ATC) to enter or cross, even if your taxi route continues on the other side. Without a tower, look along the runway and both approaches and make sure you’re clear of aircraft, vehicles and people, even if the radio is quiet.</p>
<p><strong>Exiting.</strong> You reach the dashed lines first. Keep moving until the entire airplane is beyond all four lines, unless ATC directs otherwise. The tail can still be over the marking after the main wheels have crossed. With the tower operating, stop there and wait for further instructions. Never turn onto another runway without authorization.</p>
<p>The same lines can appear <em>on</em> a runway before an intersection. If you’re taxiing on that runway, hold there unless ATC has cleared you across. <span class="src">AIM 2-3-5 · AIM 4-3-21</span></p>
<p><strong>Holds away from the runway.</strong> A taxiway can pass under an approach path, where your tail could get in the way of a landing airplane. “Hold short of the Runway 15 approach area” means stop before the yellow marking beside the red <code>15-APCH</code> sign. That marking is either the older four-line pattern or the ladder pattern in the newer FAA design standard, so identify it by the sign.</p>
<p>The instrument landing system ([[ILS]]) sends radio signals that guide a pilot to the runway. To protect them, “hold short of the ILS critical area” stops you at a yellow ladder beside a red ILS sign: two solid lines joined by pairs of short bars. On the way out of either area, wait until every part of the airplane has passed the marking before reporting clear. <span class="src">AIM 2-3-5 · AIM 2-3-8 · PHAK Appendix C · AC 150/5340-1M</span></p>
<p>A single dashed yellow line across a taxiway marks where to hold for an intersecting taxiway when instructed. White roadway edges or a white zipper pattern on the apron warn you to look for vehicles. <span class="src">AIM 2-3-5 · AIM 2-3-6</span></p>`,
      viz: { type: "holdmarks" },
      kdr: { k: "On exit, the dashed lines come first. Normally, taxi the whole airplane past all four lines. At a towered field, hold there unless ATC directs you farther.", d: "Your main wheels have just crossed all four lines on a runway exit. Which part of the airplane could still be over the marking?", r: "The propeller can cross the line before the nosewheel reaches it. Leave room for the whole nose.", codes: ["PA.II.D.K3", "PA.II.D.S8", "PA.II.D.R4"] } },
    { id: "twy", label: "Taxiway lines · AIM 2-3-4", title: "Taxiway centerline and edge markings",
      body: `<p><strong>Follow the path.</strong> The normal taxiway centerline is one solid yellow line. Keep centered and check your wingtips. A parked airplane can reach into your path. Yellow dashes added on both sides of the centerline warn of a runway holding position up to 150 ft ahead.</p>
<p><strong>Read along the edge.</strong> Two continuous yellow lines separate you from pavement unsuitable for aircraft. A paved shoulder may look just as strong as the taxiway but can fail under a wheel. A pair of dashed lines along the edge borders pavement intended for aircraft, such as a run-up area. <span class="src">AIM 2-3-4</span></p>
<p><strong>Read across the taxiway.</strong> One dashed yellow line marks a taxiway intersection hold. When told to hold short of another taxiway, stop with the whole airplane behind the marking. If there’s no line, leave room for crossing traffic, wings included. <span class="src">AIM 2-3-5</span></p>
<p>At night, lights repeat these cues. Blue marks taxiway edges, green traces the centerline, and a clearance bar of three steady yellow lights in the pavement can mark a hold point. Flashing yellow [[runway guard lights]] highlight a runway hold position. <strong>Never cross an illuminated red stop bar.</strong> Stay put and resolve the conflict with ATC, even if you heard “cross.” <span class="src">AIM 2-1-10</span></p>`,
      viz: { type: "holdmarks", opts: { start: "edged" } },
      kdr: { k: "Yellow dashes beside the taxiway centerline warn of a runway hold ahead. Look for the four lines across your path.", d: "At the run-up area, why does Alpha have dashed lines on one edge and solid lines on the other?", r: "Even with the nosewheel centered, a wingtip can hit a parked airplane. Stop if you’re unsure of the gap.", codes: ["PA.II.D.K3", "PA.II.D.S7", "PA.II.D.R1"] } },
    { id: "hs", label: "Hot spots · FAA Runway Safety", title: "Airport hot spots",
      body: `<p><strong>Collision on the ground.</strong> A [[hot spot]] is a place on the airport with a history or risk of collisions or runway incursions. FAA airport diagrams mark each one with a circle or ellipse and an HS number. The matching description is in the airport diagrams section of the [[Chart Supplement]].</p>
<p>In the practice airport you’re taxiing west to Runway 36L. HS 1 is where you cross 36R, so hold short there unless Ground explicitly clears you across. At HS 2 your route meets southbound traffic. Look north for it before you enter the junction.</p>
<p><strong>On final.</strong> Some airports also publish an [[Arrival Alert Notice (AAN)|Arrival Alert Notice]], a picture of an approach where pilots have lined up with the wrong surface. Look for a mention in Airport Remarks, then find the graphic in the Chart Supplement’s Special Notices. Here both runways point 360°. For 36R, take the right-hand strip and confirm its painted marking. If you’re unsure, go around and tell Tower. <span class="src">FAA Arrival Alert Notices · FAA CS 23-09 · AFH 9</span></p>
<p><strong>Before you move.</strong> Write down the route and read back each hold-short instruction with the runway and your call sign. A solid yellow line beside a dashed one separates the ramp from the movement area, with the solid line on the ramp side. With the tower operating, get authorization before crossing it.</p>
<p>Painted signs back up the diagram. A yellow letter on black to your right names your taxiway, and white on red to your left warns of a runway hold ahead. If the signs stop matching your route, stop and ask for <a href="/lesson/ap1/prep">progressive taxi</a>. <span class="src">AIM 2-3-4 to 2-3-6 · AIM 4-3-18</span></p>`,
      viz: [{ type: "hot-spots" }, { type: "worked", opts: { example: "ap3/hs" } }],
      kdr: { k: "A circle or ellipse marks a ground hot spot. The matching HS note in the Chart Supplement explains the risk.", d: "At hot spot HS 2, a southbound taxiway meets your route west from the ramp. Which way would you look for that southbound traffic?", r: "Even if Ground assigns the far runway, you still need explicit clearance to cross the nearer one.", codes: ["PA.II.D.K6a", "PA.II.D.S1", "PA.II.D.R4"] } },
    { id: "lahso", label: "LAHSO · AIM 4-3-11", title: "Land and hold short",
      body: `<p>“Cleared to land Runway Three Six, hold short of Runway Niner.” If you accept, you’ll have to exit or stop before the hold line. Another aircraft may be using the intersection. <strong>Student pilots and pilots unfamiliar with land and hold short operations ([[LAHSO]]) should decline.</strong> Tell the controller promptly. Try “Unable land and hold short, request full length, Skyhawk Three Four Five.” Wait for a clearance you can fly.</p>
<p><strong>The stopping limit.</strong> The limit may be at another runway, a taxiway or a designated point along your runway. The [[Available Landing Distance]] ([[ALD]]) runs from the landing threshold to the hold-short point. In this example, only 2,800 ft of the 6,000 ft runway count. Look up the ALD and slope for that combination in the Chart Supplement. ATC can provide the ALD on request.</p>
<p>The pilot in command decides. Compare the distance to land and stop under today’s conditions with the ALD. Include the distance before the wheels touch down. Allow for wind, runway condition and touchdown variation. LAHSO calls for at least a 1,000 ft ceiling and 3 SM visibility, but even then glare can hide crossing traffic. Decline if unsure. <span class="src">AIM 4-3-11</span></p>`,
      viz: { type: "lahso" },
      body2: `<p><strong>After acceptance.</strong> Read back the full clearance including “hold short of” and the exact limit. Comply unless the clearance changes or an emergency intervenes. Identify the limit in advance. Yellow hold lines, red and white signs and in-pavement lights can help, but some may be missing. Unless directed otherwise, take the first convenient exit before the limit. If you can’t exit, stop short of the line and hold.</p>
<p><strong>Going around.</strong> Go around if you can’t land and stop safely. Stay clear of crossing traffic and notify ATC promptly. Plan that escape before final. <span class="src">AIM 4-3-11</span></p>`,
      kdr: { k: "Student pilots and pilots unfamiliar with land and hold short operations should decline and request another clearance.", d: "You plan to stop 2,200 ft from the threshold with a hold line at 2,800 ft. If you touch down 400 ft late and the ground roll stays the same, how much room is left?", r: "Counting only ground roll leaves out the distance from the threshold to touchdown. That can erase your stopping margin.", codes: ["PA.III.B.K1", "PA.III.B.S1", "PA.IV.D.R3", "PA.IV.F.R3", "PA.IV.M.R3", "PA.IV.N.R9"] } },
  ],
};

export const reasoning = {
  "hold": {
    initial: { exit: "mains" },
    lessonStart: true,
    question: "Why is “nosewheel past the stripes” a poor test for reporting clear?",
    why: "Because most of the airplane is behind the nosewheel. The tail can still hang inside the space that arriving and departing airplanes need. You’re clear only when every part has passed the marking.",
    change: "Approaching the same marking from the taxiway side, why stop with the nosewheel well back from the solid lines?",
    answer: "The propeller and nose reach ahead of the nosewheel. Leaving room keeps every part of the airplane out of the protected area.",
    find: "runway incursion, exit, report clear, dashed side, tail, hold short",
    source: "AIM 2-3-5 · AIM 4-3-21",
  },
  "twy": {
    question: "One dashed yellow line crosses a taxiway. Two dashed yellow lines run along its edge. How do their meanings differ?",
    why: "The single line across your path is a place to hold for crossing traffic. The dashed pair along the edge borders pavement you may use, such as a run-up area.",
    change: "Now there’s a solid line down the middle with dashes on both sides. What’s close?",
    answer: "A runway holding position. Slow down and find the four transverse lines. The extra dashes warn of the hold up to 150 ft ahead.",
    find: "taxiway markings, shoulder, enhanced centerline, dashed edge, intersecting taxiways",
    source: "AIM 2-3-4 · AIM 2-3-5",
  },
  "hs": {
    question: "You’re taxiing west from the ramp to Runway 36L. What hazard does HS 1 mark, and what do you need before you continue through it?",
    why: "HS 1 marks the crossing of Runway 36R. You need an explicit clearance from Ground to cross it. Being assigned the far runway doesn’t let you cross the near one.",
    change: "You expected 36R but see a clear 36L ahead. Can you land there under the 36R clearance?",
    answer: "No. Go around if alignment is wrong or uncertain, advise ATC and confirm your assignment. Heading alone cannot distinguish left and right.",
    find: "hot spot symbols, parallel runways, wrong surface, HS, runway confusion, AAN, arrival alert notice, runway misalignment, HS 1, runway crossing hot spot",
    source: "FAA Runway Safety · Airport Hot Spots · AIM 4-3-18",
  },
  "hs/2": {
    question: "Why study a hot spot description if you have the airport diagram?",
    why: "The note tells you what goes wrong there. The outline only shows where. Knowing that pilots mistake a turn for a crossing lets you plan a specific check.",
    change: "You’re watching the runway sign and see another airplane converging from the right. Does the HS mark give you priority?",
    answer: "No. Scan the junction, allow space and stop if there’s doubt. Check the taxi instructions and ask ATC as needed.",
    find: "taxi route, Chart Supplement, intersection, merging traffic, runway incursion",
    source: "FAA Runway Safety · Airport Hot Spots · AIM 4-3-18",
  },
  "lahso": {
    question: "Tower asks a pilot to land on Runway 36 and hold short of the crossing runway. Why can’t the pilot count all 6,000 ft when planning the stop?",
    why: "Only the 2,800 ft from the threshold to the hold-short point counts. The pavement beyond that point is reserved for traffic using the crossing runway.",
    change: "Tower offers a land-and-hold-short clearance with 2,800 ft available. You expect to need 2,500 ft from threshold to stop. As a student pilot, what do you say?",
    answer: "“Unable land and hold short, request full length,” with your call sign. Students should decline even with 300 ft to spare. Touching down 400 ft farther along with the same ground roll would take you 100 ft past the limit. Wait for a new clearance.",
    find: "LAHSO,available landing distance,land and hold short,touchdown,student pilot,runway incursion,decline lahso,refuse clearance",
    source: "AIM 4-3-11",
  },
};
