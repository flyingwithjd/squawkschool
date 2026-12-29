export default {
  sections: [
    { id: "num", label: "Runway numbers · AIM 4-3-6", title: "Runway numbers and headings",
      body: `<p><strong>A runway number</strong> usually tells you the direction you’ll travel on that runway. Picture Runway 27. Add a zero to get about 270° magnetic. On final, expect the runway to lead west. Your nose may point a little into the wind.</p>
<p>A compass points toward <strong>magnetic north</strong>. True north points toward the geographic North Pole. For a typical U.S. runway, start with the centerline’s magnetic direction on approach. Round it to the nearest 10° and drop the last zero. For example, 183° gives 18 and 087° gives 9. A northbound runway near 000° gets 36. Exactly halfway, such as 185°, either 18 or 19 is possible. Use the published number. <span class="src">AIM 4-3-6 · AIM 2-3-3</span></p>
<p><strong>Other end? Think 18.</strong> A half-turn is 180°, so the runway numbers usually differ by 18. For 1 through 18, add 18. For 19 through 36, subtract 18. Runway <strong>14</strong> becomes <strong>32</strong> because 14 + 18 = 32. Going back, 32 − 18 = 14.</p>
<p>For a mental shortcut, add 20 and subtract 2, or go back by subtracting 20 and adding 2. This works even when you need to borrow or carry a digit. <strong>10 + 20 − 2 = 28</strong> and <strong>28 − 20 + 2 = 10</strong>. Check the airport diagram for the actual pair.</p>
<p>U.S. tower winds use magnetic direction and speed in knots. “Wind two seven zero at eight” means wind <strong>from</strong> the west, a headwind on 27 and a tailwind on 9. <span class="src">AIM 4-3-6</span></p>`,
      viz: { type: "compass", opts: { hdg: 183 } },
      kdr: { k: "Add a zero for the approximate magnetic runway direction. A half turn usually changes the runway number by 18.", d: "Predict the other end of Runway 25. Set 250° on the compass to check your arithmetic.", r: "In a crosswind, your nose can point away from the centerline. Check both the runway direction and the painted number.", codes: ["PA.III.B.S1", "PA.III.B.S4", "PA.II.D.R2"] } },
    { id: "par", label: "Parallel runways · AIM 2-3-3", title: "Identifying parallel runways",
      body: `<p><strong>Parallel runways</strong> can have nearly identical headings. Facing north on final for 36L, you want the strip on your left. Follow the same strip from the north, facing south. It’s now on your right, marked 18R.</p>
<p>Read the letters left to right <strong>as seen on approach</strong>. Two parallel runways with the same number get L and R. With three, the middle runway gets C for center. It stays center from either direction. Some airports use different numbers for groups of parallel runways. Check the diagram and match the pavement, number and letter with your clearance. A heading check alone can miss a parallel runway mix-up. <span class="src">AIM 2-3-3, 4-3-6</span></p>
<p><strong>Where did the wind come from?</strong> Suppose you hear “wind two one zero at ten” from the tower or on the airport’s recorded information broadcast ([[ATIS]]). Both normally give magnetic directions. Compare 210° directly with the runway direction. If the runway points 220°, the wind is 10° to your left. Reading the coded airport weather observation ([[METAR]]) or forecast ([[TAF]]) instead? Those wind directions use true north. Allow for local magnetic variation, the angle between true and magnetic north. With 10° east variation, subtract 10° from a wind direction of 220° true to get 210° magnetic. <span class="src">AIM 4-3-6 · FAA Safety Briefing, Mar/Apr 2024</span></p>`,
      viz: { type: "compass", opts: { hdg: 360, map: "lr" } },
      kdr: { k: "Read left and right as you face the runway on approach. Reverse direction and the letters swap.", d: "Sketch two northbound strips and circle 36R. Turn the paper around and label that same strip.", r: "Both parallels can match your heading. Check the letter and the strip’s position against your clearance.", codes: ["PA.III.B.S4", "PA.II.D.R2"] } },
    { id: "prep", label: "Before you taxi · ACS PA.II.D", title: "Briefing the airport diagram before taxi",
      body: `<p><strong>Find your parking spot</strong> on the airport diagram. Trace the route to your assigned runway. Circle each runway you’ll meet along the way. With an operating tower, check that Ground has explicitly cleared you across each runway before you cross it. Match each [[hot spot|Hot spot]] number to its description in the [[Chart Supplement]].</p>
<p>A circle or ellipse marked HS shows where to take extra care on the ground. Read the note to find out why. For example, a taxiway might lead straight onto a runway. <span class="src">FAA Runway Safety · Airport Hot Spots</span></p>
<p>For the arrival, check Airport Remarks at your destination. If it lists an [[Arrival Alert Notice (AAN)|Arrival Alert Notice]], turn to Special Notices in the Chart Supplement. The picture shows the view on approach. Find the strip you want and the pavement you could mistake for it. <span class="src">FAA Arrival Alert Notices · FAA CS 23-09</span></p>
<p>Before releasing the brakes, say the first turn and where you must stop. For example, “Left on Bravo, hold short of Runway 9.” Set up your radios and charts now. If you need to look down later, first stop somewhere safe and clear of runways.</p>`,
      body2: `<p><strong>If visibility drops,</strong> slow down so you can stop within the distance you can see. Lost on a taxiway? Stop clear of runways, tell Ground what you can see and ask for progressive taxi instructions. The controller can talk you through the route one turn at a time. If you might be on a runway, alert ATC immediately. Avoid stopping on a runway. <span class="src">AIM 4-3-18, 4-3-19 · AC 91-73B</span></p>`,
      viz: { type: "worked", opts: { example: "ap1/prep" } },
      kdr: { k: "Before taxi, trace your route from parking and mark each runway crossing and hold point.", d: "On Bravo you approach two solid yellow lines, then two dashed lines. Ground says to hold short of Runway 9. Where must your nose stop?", r: "The airplane ahead may have a different clearance. If lost on a taxiway, stop clear of runways and request progressive taxi.", codes: ["PA.II.D.K1", "PA.II.D.K6a", "PA.II.D.S2", "PA.II.D.R4", "PA.II.D.K6e"] } },
  ],
};

export const reasoning = {
  "num": {
    initial: {heading:3},
    question: "Why would an airport use 36 for a runway that points almost exactly north?",
    why: "North can be written as 360°. Runway numbers use 1 through 36, so 360° becomes Runway 36. The southbound end is half a turn away, Runway 18.",
    change: "The airport diagram shows 18/36. You are flying north toward the airport from the south. Which marking will you reach first on a straight-in approach?",
    answer: "36. The number describes the direction of travel. Arriving from the south, you face north.",
    find: "runway number, reciprocal runway, reciprocal heading, runway designation, 360 degrees, opposite end, northern runway, +2 / −2, plus two minus two, plus 2 minus 2, runway math, mental math shortcut",
    source: "AIM 2-3-3, 4-3-6",
  },
  "par": {
    question: "You’re cleared to land on Runway 36L. The compass reads 360° and you’re lined up with a runway. How could you still have the wrong one?",
    why: "Two parallel runways can have the same magnetic direction. The letter identifies which strip you’re lined up with. Check the pavement marking and its location on the diagram against the assignment.",
    change: "Two parallel runways point east and west. You land on 9R. What would that same strip be called on an approach from the east?",
    answer: "27L. Facing east, the southern strip is on your right. Facing west, that same strip is on your left.",
    find: "parallel runways,left right center,wrong runway,9R,27L,wrong surface,opposite end,reciprocal runway,runway number reversal,parallel runway letters",
    source: "AIM 2-3-3, 4-3-6",
  },
  "prep": {
    question: "You’re taxiing on Bravo. Ground has told you to hold short of Runway 9. Which line on the pavement marks the end of your clearance?",
    why: "On Bravo, stop before the two solid yellow lines of the runway holding position marking. Trace the whole route before moving. If you only look for the departure runway, you can miss a crossing along the way.",
    change: "You’re stopped clear on a taxiway. Mist hides the next sign. The aircraft ahead took the turn you expected. Follow?",
    answer: "Stay stopped. Tell Ground what you can identify and ask for progressive taxi instructions. The other airplane may have a different clearance.",
    find: "airport diagram, taxi clearance, progressive taxi, low visibility, hot spot, wrong surface, arrival alert notice, AAN",
    source: "AIM 4-3-18, 4-3-19 · FAA Runway Safety",
  },
};
