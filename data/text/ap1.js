export default {
  sections: [
    { id: "num", label: "Runway numbers · AIM 4-3-6", title: "Runway numbers and headings",
      body: `<p><strong>A runway number</strong> usually tells you the direction you’ll travel on that runway. Picture Runway 27. Add a zero to get about 270° magnetic. On final, expect the runway to lead west. Your nose may point a little into the wind.</p>
<p>Start with the centerline’s <strong>magnetic</strong> direction on approach. Round it to the nearest 10° and drop the last zero. For example, 183° gives 18 and 087° gives 9. A northbound runway near 000° gets 36. Exactly halfway, such as 185°, either 18 or 19 is possible. Use the published number. <span class="src">AIM 4-3-6 · AIM 2-3-3</span></p>
<p><strong>Looking the other way?</strong> A half-turn is 180°, so add 18 to a number from 1 through 18. Subtract 18 from a number above 18. Predict the result before choosing <em>Other end</em>.</p>
<p>U.S. tower winds use magnetic direction and speed in knots. “Wind two seven zero at eight” means wind <strong>from</strong> the west, a headwind on 27 and a tailwind on 9. <span class="src">AIM 4-3-6</span></p>`,
      viz: { type: "compass", opts: { hdg: 183 } },
      kdr: { k: "Runway designators and how they relate to magnetic headings.", d: "Picture the runway, the wind and the pattern from the number alone.", r: "Lining up on the wrong runway.", codes: ["PA.III.B.S1", "PA.III.B.S4", "PA.II.D.R2"] } },
    { id: "par", label: "Parallel runways · AIM 2-3-3", title: "Identifying parallel runways",
      body: `<p><strong>Parallel runways</strong> can have nearly identical headings. Facing north on final for 36L, you want the strip on your left. Follow the same strip from the north, facing south. It’s now on your right, marked 18R.</p>
<p>Read the letters left to right <strong>as seen on approach</strong>. For two runways with the same number, use L and R. For three, use L, C and R. Center stays center. Widely separated parallels may use different numbers. Check the diagram and match the pavement, number and letter with your clearance. A heading check alone can miss a parallel runway mix-up. <span class="src">AIM 2-3-3, 4-3-6</span></p>
<p><strong>Where did the wind come from?</strong> Tower and voice ATIS winds use magnetic directions, so compare “wind two one zero at ten” directly with Runway 22. That’s about 10° off the nose. Wind groups in a [[METAR]] or [[TAF]] use true north. Account for local variation when comparing them with magnetic headings. <span class="src">AIM 4-3-6 · FAA Safety Briefing, Mar/Apr 2024</span></p>`,
      viz: { type: "compass", opts: { hdg: 360, map: "lr" } },
      kdr: { k: "Runway designators; wind references.", d: "Match the runway number, letter, heading and layout to your clearance.", r: "Wrong-runway takeoffs at multi-runway airports.", codes: ["PA.III.B.S4", "PA.II.D.R2"] } },
    { id: "prep", label: "Before you taxi · ACS PA.II.D", title: "Briefing the airport diagram before taxi",
      body: `<p><strong>Trace the taxi route</strong> from your parking spot to the assigned runway. Find each runway crossing and mark the limit of your clearance. Match each [[hot spot|Hot spot]] number to its description in the [[Chart Supplement]].</p>
<p>A circle or ellipse flags a surface risk such as a confusing intersection. An elongated outline with round ends, called a cylinder, flags a wrong-surface landing risk. When briefing an arrival, compare the runway with the similar pavement beside it. <span class="src">FAA Runway Safety · Hot Spot Standardized Symbology</span></p>
<p>Before releasing the brakes, trace the clearance with a finger. Say the next turn and where you must stop. Set radios and charts now. If you need to look down later, first stop somewhere safe and clear of runways.</p>`,
      body2: `<p><strong>If visibility drops,</strong> slow down enough to stop within what you can see. If you lose your place on a taxiway, stop clear of the runway, tell ground where you think you are and ask for help. If you might be on a runway, alert ATC immediately. Avoid stopping on a runway. Ask for progressive taxi instructions whenever the route is unclear. <span class="src">AIM 4-3-18 · AC 91-73B</span></p>`,
      viz: { type: "worked", opts: { example: "ap1/prep" } },
      kdr: { k: "Airport diagrams, hot spots and the Chart Supplement.", d: "Use an airport diagram and plan the taxi route.", r: "Incursions; distraction while taxiing.", codes: ["PA.II.D.K1", "PA.II.D.K6a", "PA.II.D.S2", "PA.II.D.R4", "PA.II.D.K6e"] } },
  ],
};

export const reasoning = {
  "num": {
    initial: {heading:3},
    question: "Why would an airport use 36 for a runway that points almost exactly north?",
    why: "North can be written as 360°. Runway numbers use 1 through 36, so 360° becomes Runway 36. The southbound end is half a turn away, Runway 18.",
    change: "The airport diagram shows 18/36. You are flying north toward the airport from the south. Which marking will you reach first on a straight-in approach?",
    answer: "36. The number describes the direction of travel. Arriving from the south, you face north.",
    find: "runway number, reciprocal heading, runway designation, 360 degrees, opposite end, northern runway",
    source: "AIM 2-3-3, 4-3-6",
  },
  "par": {
    question: "Why can your heading check look perfect on the wrong runway?",
    why: "Two parallel runways can have the same magnetic direction. The letter identifies which strip you’re lined up with. Check the pavement marking and its location on the diagram against the assignment.",
    change: "You arrive from the west for 9R. Which runway is that strip from the east?",
    answer: "27L. Facing east, the southern strip is on your right. Facing west, that same strip is on your left.",
    find: "parallel runways,left right center,wrong runway,9R,27L,wrong surface,opposite end,reciprocal runway,runway number reversal,parallel runway letters",
    source: "AIM 2-3-3, 4-3-6",
  },
  "prep": {
    question: "Why mark every runway crossing before starting to taxi?",
    why: "If you expect only the departure runway, it’s easy to keep following the yellow line across an earlier runway. Mark each clearance limit and say the next stop before moving.",
    change: "You’re stopped clear on a taxiway. Mist hides the next sign. The aircraft ahead took the turn you expected. Follow?",
    answer: "Keep your own position verified. Tell Ground what you can identify and ask for progressive taxi before moving. The other airplane may have a different clearance.",
    find: "airport diagram, taxi clearance, progressive taxi, low visibility, hot spot, wrong surface",
    source: "AIM 4-3-18, 4-3-19 · FAA Runway Safety",
  },
};
