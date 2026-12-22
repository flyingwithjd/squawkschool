// Original practice decisions. No test score is required to continue.
export default {
  goals: [
    ["gl5/calc","Change the load","Compare Sample with Extra bag in the worksheet. Explain which limit you hit first. Try Fuel burn and compare takeoff with landing."],
    ["gl5/tochart","Check the trees","Use a takeoff chart to compare ground roll with distance over a 50 ft obstacle. Change the wind and explain when I’d pick a different runway."],
    ["gl5/shift","Move a bag","Predict how moving a bag forward will change the balance. Check my prediction with moments and explain why total weight stays the same."],
  ],
  sections: [
    { id: "what", label: "Stage 1 review · PHAK 10, 11", title: "There’s one more bag",
      body: `<p>You and your instructor have a flight planned. The load sheet shows 2,535 lb at takeoff, including your fuel. The airplane’s limit is 2,550 lb. Your instructor brings a 30 lb bag and asks what can come along.</p>`,
      viz: { type: "worked", opts: { example: "gl6/what" } },
      body2: `<p>Even if the bag fits within the weight limit, its position matters. Put it farther back and its longer arm shifts the center of gravity aft. Check the baggage area limits and the CG through landing. If you take fuel out, what happens to your reserve?</p><p><a href="#/lesson/gl5/calc">Check weight and balance →</a></p>`,
      kdr: {"k": "A change in load affects more than total weight.", "d": "Recalculate the weight, balance and runway margins.", "r": "Less fuel to carry more luggage can erase a reserve.", "codes": ["PA.I.F.K1", "PA.I.F.K2", "PA.I.F.R2"]} },
    { id: "how", label: "One change · PHAK 11", title: "What if the wind changes?",
      body: `<p>You split the bag and verify the new loading and balance. Your updated figures assume calm air. Now the wind shifts and gives you a tailwind. Will you still climb clear of the trees?</p>`,
      viz: { type: "worked", opts: { example: "gl6/how" } },
      body2: `<p>The sketch exaggerates the height. The horizontal distances are practice values. A short ground roll can leave too little room to climb. If the wind changes again while you taxi, stop somewhere safe and run the numbers before taking the runway.</p><p><a href="#/lesson/gl5/tochart">Read a takeoff chart →</a></p>`,
      kdr: {"k": "Wind affects takeoff distance and obstacle clearance.", "d": "Identify the distance that matters for the trees.", "r": "A short ground roll can still leave too little climb margin.", "codes": ["PA.I.F.K2", "PA.I.F.R3"]} },
  ],
};

export const reasoning = {
  "what": {
    initial: 2,
    question: "Why does moving a bag forward help with balance but leave an overweight airplane overweight?",
    why: "Moving the same bag reduces its arm and moment. The scale would still show exactly the same number of pounds.",
    change: "At 2,565 lb your instructor suggests taking out 2.5 gallons of avgas at 6 lb per gallon. Which check did that solve?",
    answer: "Only takeoff weight. The 15 lb reduction brings you to 2,550 lb. Rework fuel needs, reserves, CG, baggage limits, landing weight and performance before accepting that plan.",
    find: "takeoff weight,baggage limits,weight vs balance,fuel for baggage,excess baggage,overweight with baggage,too much baggage,over gross weight",
    source: "PHAK 10 · PHAK 11",
  },
  "how": {
    initial: 1,
    question: "How can you lift off with 740 ft of runway left and still be short of the trees?",
    why: "With the tailwind, you lift off at 1,260 ft and need 2,160 ft to reach tree height. The climb alone takes 900 ft along the runway. You only have 740 ft available.",
    change: "The windsock goes limp again. Is 200 ft of horizontal distance the same as 200 ft above the trees?",
    answer: "No. In the calm example the airplane reaches 50 ft with 200 ft of horizontal distance left. Check the actual conditions, climb performance, terrain and your margin before choosing a runway.",
    find: "trees at runway end,ground roll,obstacle clearance,takeoff margin,tailwind",
    source: "PHAK 11 · AFH 6",
  },
};
