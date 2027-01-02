export default {
  sections: [
    { id: "num", label: "Runway numbers · AIM 4-3-6", title: "Runway numbers and headings",
      body: `<p><strong>A runway number</strong> usually tells you the direction you’ll travel on that runway. Picture Runway 27. Add a zero to get about 270° magnetic. On final, expect the runway to lead west. Your nose may point a little into the wind.</p>
<p>A compass points toward <strong>magnetic north</strong>. True north points toward the geographic North Pole. For a typical U.S. runway, start with the centerline’s magnetic direction on approach. Round it to the nearest 10° and drop the last zero. For example, 183° gives 18 and 087° gives 9. A northbound runway near 000° gets 36. Exactly halfway, such as 185°, either 18 or 19 is possible. Use the published number. <span class="src">AIM 4-3-6 · AIM 2-3-3</span></p>
<p><strong>The other end differs by 18.</strong> A half-turn is 180°, so the runway numbers usually differ by 18. For 1 through 18, add 18. For 19 through 36, subtract 18. Runway <strong>12</strong> becomes <strong>30</strong> because 12 + 18 = 30. Going back, 30 − 18 = 12.</p>
<p>For a mental shortcut, add 20 and subtract 2, or go back by subtracting 20 and adding 2. This works even when you need to borrow or carry a digit. <strong>10 + 20 − 2 = 28</strong> and <strong>28 − 20 + 2 = 10</strong>.</p>
<p>U.S. tower winds use magnetic direction and speed in knots. “Wind two seven zero at eight” means wind <strong>from</strong> the west, a headwind on 27 and a tailwind on 9. <span class="src">AIM 4-3-6</span></p>`,
      viz: { type: "compass", opts: { hdg: 183 } },
      kdr: { k: "Add a zero for the approximate magnetic runway direction. A half turn usually changes the runway number by 18.", d: "Predict the other end of Runway 25. Set 250° on the compass to check your arithmetic.", r: "In a crosswind, your nose can point away from the centerline. Check both the runway direction and the painted number.", codes: ["PA.III.B.S1", "PA.III.B.S4", "PA.II.D.R2"] } },
    { id: "par", label: "Parallel runways · AIM 2-3-3", title: "Identifying parallel runways",
      body: `<p><strong>Parallel runways</strong> share a heading, so a letter tells them apart. Facing north on final for 36L, you want the strip on your left. Follow the same strip from the north, facing south. It’s now on your right, marked 18R.</p>
<p>Read the letters left to right <strong>as seen on approach</strong>. Two parallel runways get L and R. With three, the middle runway gets C for center, and it stays C from either direction. <span class="src">AIM 2-3-3, 4-3-6</span></p>
<p>With four or more parallel runways, one group takes the next number over. An airport can have 36L and 36R beside 35L and 35R even though all four point the same way. Widely separated parallels may also get different numbers. <span class="src">AC 150/5340-1M · AIM 4-3-6</span></p>
<p>A heading check can’t catch a mix-up between parallels. Before you descend or take off, match the painted number and letter and the strip’s position on the airport diagram with the runway you were assigned.</p>`,
      viz: { type: "compass", opts: { hdg: 360, map: "lr" } },
      kdr: { k: "Read left and right as you face the runway on approach. Reverse direction and the letters swap.", d: "Sketch two northbound strips and circle 36R. Turn the paper around and label that same strip.", r: "Both parallels can match your heading. Check the letter and the strip’s position against your clearance.", codes: ["PA.III.B.S4", "PA.II.D.R2"] } },
    { id: "prep", label: "Before you taxi · ACS PA.II.D", title: "Briefing the airport diagram before taxi",
      body: `<p><strong>Find your parking spot</strong> on the airport diagram and trace the route to your assigned runway. Circle each runway you’ll meet along the way. With an operating tower, you need an explicit clearance from Ground, the controller who directs taxiing traffic, before you cross each one.</p>
<p>Mark any circle or ellipse labeled HS on your route. These <a href="/lesson/ap3/hs">hot spots</a> are places where pilots have gotten confused or come close to a collision. Their descriptions are in the airport diagrams section of the [[Chart Supplement]], the FAA’s airport directory. <span class="src">FAA Runway Safety · Airport Hot Spots</span></p>
<p>Before releasing the brakes, say the first turn and where you must stop: “Left on Bravo, hold short of Runway 9.” Stop before the two solid yellow lines that cross the taxiway. Set up your radios and charts now. If you need to look down later, first stop somewhere safe and clear of runways.</p>`,
      body2: `<p><strong>If visibility drops,</strong> slow down so you can stop within the distance you can see. If you’re lost on a taxiway, stop clear of runways, tell Ground what you can see and ask for <strong>progressive taxi</strong>. The controller talks you through the route one turn at a time. If you’re lost on a runway, don’t stop there. Alert air traffic control (ATC) immediately and exit as soon as possible. <span class="src">AIM 4-3-18, 4-3-19 · AC 91-73B</span></p>`,
      viz: { type: "worked", opts: { example: "ap1/prep" } },
      kdr: { k: "Before taxi, trace your route from parking and mark each runway crossing and hold point.", d: "On Bravo you approach two solid yellow lines, then two dashed lines. Ground says to hold short of Runway 9. Where must your nose stop?", r: "The airplane ahead may have a different clearance. If lost on a taxiway, stop clear of runways and request progressive taxi.", codes: ["PA.II.D.K1", "PA.II.D.K6a", "PA.II.D.S2", "PA.II.D.R4", "PA.II.D.K6e"] } },
  ],
};

export const reasoning = {
  "num": {
    question: "This runway points 183° magnetic. What number is painted on it, and what number is on the other end?",
    why: "18 on this end and 36 on the other. Round 183° to 180° and drop the zero. A half turn adds 180°, giving 360°, so the other end is 36. Runways near north use 36 because the numbers run from 1 through 36.",
    change: "The airport diagram shows 18/36. You are flying north toward the airport from the south. Which marking will you reach first on a straight-in approach?",
    answer: "36. The number describes the direction of travel. Arriving from the south, you face north.",
    find: "runway number, reciprocal runway, reciprocal heading, runway designation, 360 degrees, opposite end, northern runway, +2 / −2, plus two minus two, plus 2 minus 2, runway math, mental math shortcut",
    source: "AIM 2-3-3, 4-3-6",
  },
  "par": {
    question: "You’re cleared to land on Runway 36L. The compass reads 360° and you’re lined up with a runway. How could you still have the wrong one?",
    why: "You could be lined up with 36R. Parallel runways share the same magnetic direction, so only the letter and the strip’s position tell them apart. Match the painted marking and its place on the diagram with your assignment.",
    change: "Two parallel runways point east and west. You land on 9R. What would that same strip be called on an approach from the east?",
    answer: "27L. Facing east, the southern strip is on your right. Facing west, that same strip is on your left.",
    find: "parallel runways,left right center,wrong runway,9R,27L,wrong surface,opposite end,reciprocal runway,runway number reversal,parallel runway letters",
    source: "AIM 2-3-3, 4-3-6",
  },
  "prep": {
    question: "You’re taxiing on Bravo. Ground has told you to hold short of Runway 9. Which line on the pavement marks the end of your clearance?",
    why: "The two solid yellow lines. They mark the near edge of the runway holding position marking, and your whole airplane stays behind them. Tracing the route before you move keeps a crossing like this from surprising you.",
    change: "You’re stopped clear on a taxiway. Mist hides the next sign, and the aircraft ahead takes the turn you expected. What do you do?",
    answer: "Stay stopped. Tell Ground what you can identify and ask for progressive taxi instructions. The other airplane may have a different clearance.",
    find: "airport diagram, taxi clearance, progressive taxi, low visibility, lost while taxiing, taxi briefing",
    source: "AIM 4-3-18, 4-3-19 · FAA Runway Safety",
  },
};
