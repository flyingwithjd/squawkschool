// Original practice decisions. No test score is required to continue.
export default {
  goals: [
    ["gl5/wbgraph","Change the load","Plot our load before and after adding a bag. Check the baggage limit and show where the takeoff and landing points fall on the envelope."],
    ["gl5/tochart","Check the trees","Use a takeoff chart to compare ground roll with distance over a 50 ft obstacle. Change the wind and explain when I’d pick a different runway."],
    ["gl5/shift","Move a bag","Predict how moving a bag forward will change the balance. Check my prediction with moments and explain why total weight stays the same."],
  ],
  sections: [
    { id: "what", label: "Stage 1 review · PHAK 10, 11", title: "There’s one more bag",
      body: `<p>A friend arrives with a 30 lb bag. The day has warmed up since you checked performance. Start with the load sheet and decide how much of the bag could come along.</p>`,
      viz: { type: "worked", opts: { example: "gl6/what" } },
      body2: `<p>Even if the bag fits, what will the higher temperature do to your runway margin? <a href="#/lesson/gl5/wbgraph">Check weight and balance →</a></p>`,
      kdr: {"k": "A change in load affects more than total weight.", "d": "Recalculate the weight, balance and runway margins.", "r": "Less fuel to carry more luggage can erase a reserve.", "codes": ["PA.I.F.K1", "PA.I.F.K2", "PA.I.F.R2"]} },
    { id: "how", label: "One change · PHAK 11", title: "What if the wind changes?",
      body: `<p>Now the wind shifts. The runway is long enough to lift off, but there are trees at the end. Compare the two distances on the sketch before deciding.</p>`,
      viz: { type: "worked", opts: { example: "gl6/how" } },
      body2: `<p>These invented distances are for practice. Use the actual handbook, technique and conditions when planning a flight. <a href="#/lesson/gl5/tochart">Read a takeoff chart →</a></p>`,
      kdr: {"k": "Wind affects takeoff distance and obstacle clearance.", "d": "Identify the distance that matters for the trees.", "r": "A short ground roll can still leave too little climb margin.", "codes": ["PA.I.F.K2", "PA.I.F.R3"]} },
  ],
};
