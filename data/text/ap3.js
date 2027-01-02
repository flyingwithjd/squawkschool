export default {
  sections: [
    { id: "hold", label: "Holding positions · AIM 2-3-5", title: "Runway holding position markings",
      body: `<p><strong>Taxiing out.</strong> [[Runway holding position markings]] are four yellow lines across your path. Approaching the runway from a taxiway, you reach two solid lines first, then two dashed lines. Hold short with the whole airplane behind them. With the tower operating, you need explicit clearance to enter or cross the runway, even if your assigned taxi route continues on the other side. Without a tower, check both approaches and the runway for aircraft, vehicles and people. Ensure adequate separation even if the radio is quiet.</p>
<p><strong>Exiting.</strong> You reach the dashed lines first. Unless ATC directs otherwise, keep moving until the entire airplane is beyond all four lines. The tail can still be over the marking after the main wheels have crossed. With the tower operating, hold there unless ATC has given you further instructions. Never turn onto another runway without authorization.</p>
<p>You might also see these lines <em>on</em> a runway before an intersection. If you’re taxiing on one runway, hold there unless ATC has cleared you across the next one. <span class="src">AIM 2-3-5 · AIM 4-3-21</span></p>
<p><strong>What if there’s no runway ahead?</strong> A taxiway can cross an approach path. If Ground says “hold short of the Runway 15 approach area,” find the red <code>15-APCH</code> sign and stop before the yellow holding position marking beside it. That marking comes in two patterns. The older one is the same four lines used at a runway, two solid and two dashed. The newer FAA design standard uses a yellow ladder. Either way, the red sign identifies the hold, and your tail past the marking could get in the way of a landing airplane. If Ground says to hold short of the [[ILS]] critical area, look for a yellow ladder beside a red ILS sign. The instrument landing system (ILS) sends radio signals that guide a pilot toward the runway. Taxiing too close can interfere with that guidance. On the way out, wait until the tail and every other part of the airplane have passed the marking before reporting clear. <span class="src">AIM 2-3-5 · AIM 2-3-8 · PHAK Appendix C · AC 150/5340-1M</span></p>
<p>A single dashed yellow line across a taxiway marks where to hold for an intersecting taxiway when instructed. If there’s no line, leave room for crossing traffic, including wingtips. White roadway edges or a white zipper pattern on the apron warn you to look for vehicles. <span class="src">AIM 2-3-5 · AIM 2-3-6</span></p>`,
      viz: { type: "holdmarks" },
      kdr: { k: "On exit, the dashed lines come first. Normally, taxi the whole airplane past all four lines. At a towered field, hold there unless ATC directs you farther.", d: "Your main wheels have just crossed all four lines on a runway exit. Which part of the airplane could still be over the marking?", r: "The propeller can cross the line before the nosewheel reaches it. Leave room for the whole nose.", codes: ["PA.II.D.K3", "PA.II.D.S8", "PA.II.D.R4"] } },
    { id: "twy", label: "Taxiway lines · AIM 2-3-4", title: "Taxiway centerline and edge markings",
      body: `<p><strong>Follow the path.</strong> The normal taxiway centerline is one solid yellow line. Keep centered and check your wingtips. A parked airplane can reach into your path. Yellow dashes added on both sides of the centerline warn of a runway holding position up to 150 ft ahead.</p>
<p><strong>Read along the edge.</strong> Two continuous yellow lines separate you from pavement unsuitable for aircraft. A paved shoulder may look just as strong as the taxiway but can fail under a wheel. A pair of dashed lines along the edge borders pavement intended for aircraft, such as a run-up area. Check your assigned route before turning. <span class="src">AIM 2-3-4</span></p>
<p><strong>Read across the taxiway.</strong> One dashed yellow line marks a taxiway intersection hold. When told to hold short of another taxiway, stop with the whole airplane behind the marking. If there’s no line, leave room for crossing traffic, wings included. For an ILS critical area hold, look for two solid yellow lines joined by pairs of short bars, like rungs on a ladder. <span class="src">AIM 2-3-5</span></p>
<p>At night, blue lights mark taxiway edges and green lights can trace the centerline. Three steady inset yellow lights can form a clearance bar. Flashing yellow [[runway guard lights]] highlight a runway hold position. <strong>Never cross an illuminated red stop bar.</strong> Stay put and resolve the conflict with ATC, even if you heard “cross.” <span class="src">AIM 2-1-10</span></p>`,
      viz: { type: "holdmarks", opts: { start: "edged" } },
      kdr: { k: "Yellow dashes beside the taxiway centerline warn of a runway hold ahead. Look for the four lines across your path.", d: "At the run-up area, why does Alpha have dashed lines on one edge and solid lines on the other?", r: "Even with the nosewheel centered, a wingtip can hit a parked airplane. Stop if you’re unsure of the gap.", codes: ["PA.II.D.K3", "PA.II.D.S7", "PA.II.D.R1"] } },
    { id: "hs", label: "Hot spots · FAA Runway Safety", title: "Airport hot spots",
      body: `<p><strong>Collision on the ground.</strong> A circle or ellipse on an FAA airport diagram marks a surface [[hot spot]]. Match the HS number to the description in the [[Chart Supplement]]. In the practice airport, HS 1 marks a crossing. You’re taxiing west to Runway 36L and must cross 36R first. Hold short of 36R unless Ground explicitly clears you to cross. At HS 2, a taxiway from the ramp meets a southbound taxi route. Check the junction for other traffic before you enter.</p>
<p><strong>On final.</strong> You’re approaching two parallel runways from the south. Both point north at 360°. Which is 36R? Look for the right-hand runway as you approach, then confirm the number and letter. If you’re unsure, go around and tell Tower. <span class="src">AFH 9</span></p>
<p>Some airports have a separate [[Arrival Alert Notice (AAN)|Arrival Alert Notice]] that shows what pilots have mistaken for the landing surface. Check Airport Remarks, then find the graphic in the Chart Supplement’s Special Notices. Try the example here and pick out 36R before you look at the markings. <span class="src">FAA Arrival Alert Notices · FAA CS 23-09</span></p>
<p><strong>Before you move.</strong> Write down the route. Read back each hold-short instruction with the identifier and your call sign. Here, a solid yellow line beside a dashed one separates the ramp from the movement area. The solid line faces the ramp. With the tower operating, get authorization before crossing into the movement area.</p>
<p>Cross-check the signs as you go. A painted yellow letter on black to your right identifies your taxiway. White on red to your left can identify a runway hold ahead. Save heads-down work for a safe stop clear of runways. Lost on a taxiway? Stop clear of runways and ask ATC for help. If you might be on a runway, alert ATC immediately. <span class="src">AIM 2-3-4 to 2-3-6 · AIM 4-3-18</span></p>`,
      viz: [{ type: "hot-spots" }, { type: "worked", opts: { example: "ap3/hs" } }],
      kdr: { k: "A circle or ellipse marks a ground hot spot. The matching HS note in the Chart Supplement explains the risk.", d: "At hot spot HS 2, a southbound taxiway meets your route west from the ramp. Which way would you look for that southbound traffic?", r: "Even if Ground assigns the far runway, you still need explicit clearance to cross the nearer one.", codes: ["PA.II.D.K6a", "PA.II.D.S1", "PA.II.D.R4"] } },
    { id: "lahso", label: "LAHSO · AIM 4-3-11", title: "Land and hold short",
      body: `<p>“Cleared to land Runway Three Six, hold short of Runway Niner.” If you accept, you’ll have to exit or stop before the hold line. Another aircraft may be using the intersection. <strong>Student pilots and pilots unfamiliar with [[LAHSO]] should decline.</strong> Tell the controller promptly. Try “Unable land and hold short, request full length, Skyhawk Three Four Five.” Wait for a clearance you can fly.</p>
<p><strong>Where does the distance end?</strong> For land and hold short operations, the limit may be at another runway, a taxiway or a designated point along your runway. The [[Available Landing Distance]] ([[ALD]]) runs from the landing threshold to the hold-short point. In this example, only 2,800 ft of the 6,000 ft runway count. Look up the ALD and slope for that combination in the Chart Supplement. ATC can provide the ALD on request.</p>
<p>The pilot in command decides. Compare the distance to land and stop under today’s conditions with the ALD. Include the distance before the wheels touch down. Allow for wind, runway condition and touchdown variation. LAHSO calls for at least a 1,000 ft ceiling and 3 SM visibility, but even then glare can hide crossing traffic. Decline if unsure. <span class="src">AIM 4-3-11</span></p>`,
      viz: { type: "lahso" },
      body2: `<p><strong>After acceptance.</strong> Read back the full clearance including “hold short of” and the exact limit. Comply unless the clearance changes or an emergency intervenes. Identify the limit in advance. Yellow hold lines, red and white signs and in-pavement lights can help, but some may be missing. Unless directed otherwise, take the first convenient exit before the limit. If you can’t exit, stop short of the line and hold.</p>
<p><strong>What if you’ll touch down too far along?</strong> Go around if you can’t land and stop safely. Stay clear of crossing traffic and notify ATC promptly. Plan that escape before final. <span class="src">AIM 4-3-11</span></p>`,
      kdr: { k: "Student pilots and pilots unfamiliar with land and hold short operations should decline and request another clearance.", d: "You plan to stop 2,200 ft from the threshold with a hold line at 2,800 ft. If you touch down 400 ft late and the ground roll stays the same, how much room is left?", r: "Counting only ground roll leaves out the distance from the threshold to touchdown. That can erase your stopping margin.", codes: ["PA.III.B.K1", "PA.III.B.S1", "PA.IV.D.R3", "PA.IV.F.R3", "PA.IV.M.R3", "PA.IV.N.R9"] } },
  ],
};

export const reasoning = {
  "hold": {
    initial: {exit:"mains"},
    question: "Why is “nosewheel past the stripes” a poor test for reporting clear?",
    why: "The holding position protects the space an arriving or departing airplane may need. When your nose reaches the far side, the rest of your airplane may still be in that space.",
    change: "Your main wheels have crossed, but the tail is over the last stripe. Report clear?",
    answer: "No. On a normal exit, keep moving until every part is past the marking. With the tower operating, hold there unless ATC has given you further instructions.",
    find: "runway incursion, exit, report clear, dashed side, tail, hold short",
    source: "AIM 2-3-5 · AIM 4-3-21",
  },
  "twy": {
    question: "One dashed yellow line crosses a taxiway. Two dashed yellow lines run along its edge. How do their meanings differ?",
    why: "Count the lines and look at their direction. One across your path marks a taxiway hold. A dashed pair alongside the taxiway borders pavement intended for aircraft.",
    change: "Now there’s a solid line down the middle with dashes on both sides. What’s close?",
    answer: "A runway holding position. Slow down and find the four transverse lines. The extra dashes warn of the hold up to 150 ft ahead.",
    find: "taxiway markings, shoulder, enhanced centerline, dashed edge, intersecting taxiways",
    source: "AIM 2-3-4 · AIM 2-3-5",
  },
  "hs": {
    question: "You’ve been assigned Runway 36L. Heading north checks out for both runways on this diagram. What could help you pick the right runway before you line up on final?",
    why: "Parallel runways share a direction. An Arrival Alert Notice can help you spot a misleading strip of pavement before you fly. Confirm the runway number, letter and position on approach.",
    change: "You expected 36R but see a clear 36L ahead. Can you land there under the 36R clearance?",
    answer: "No. Go around if alignment is wrong or uncertain, advise ATC and confirm your assignment. Heading alone cannot distinguish left and right.",
    find: "hot spot symbols, parallel runways, wrong surface, HS, runway confusion, AAN, arrival alert notice, runway misalignment",
    source: "FAA Arrival Alert Notices · AFH 9",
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
    question: "Tower asks a pilot to land on Runway 36 and hold short of the crossing runway. Why can’t the pilot count all 6,000 ft when planning the stop?",
    why: "A hold-short limit reserves the intersection for another operation. Distance beyond the limit cannot count toward your stopping plan.",
    change: "Tower offers a land-and-hold-short clearance with 2,800 ft available. You expect to need 2,500 ft from threshold to stop. As a student pilot, what do you say?",
    answer: "“Unable land and hold short, request full length,” with your call sign. Students should decline even with 300 ft to spare. Touching down 400 ft farther along with the same ground roll would take you 100 ft past the limit. Wait for a new clearance.",
    find: "LAHSO,available landing distance,land and hold short,touchdown,student pilot,runway incursion,decline lahso,refuse clearance",
    source: "AIM 4-3-11",
  },
};
