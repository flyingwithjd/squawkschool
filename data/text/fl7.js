export default {
  goals: [
    ["fl6/rect","Spot drift","Choose two landmarks on a rectangular course with my instructor. Call out the first change in spacing and check whether my correction holds the line."],
    ["fl4/dec","Turn onto final","Have my instructor change the wind on a pattern sketch. Pick an earlier turn cue and agree on the sign that would make me go around."],
    ["gl2/ignition","Check the run-up","Use our handbook and sample tachometer readings to check both magneto drops and the split. Explain what would stop the departure."],
    ["fl4/exec","Fly the go-around","Chair-fly a go-around with my instructor. Point out what the nose will do as I add power, then name the speed and flap checks for our airplane."],
  ],
  sections: [
    { id: "what", label: "Flight review · AFH 2 · PHAK 2", title: "Your next flight with an instructor",
      body: `<p>Choose a maneuver you’d like to try again with your instructor. Start with one specific observation. Here’s an example from a rectangular course.</p>`,
      viz: { type: "worked", opts: { example: "fl7/what" } },
      body2: `<p>Brief the task, responsibilities and safe practice area with your instructor. Agree on the first cue to watch and how you’ll know you’re improving. <a href="#/lesson/fl6/rect">Review the rectangular course →</a></p>`,
      kdr: { k: "Each FL1–FL6 maneuver: purpose, procedure, errors.", d: "Fly them safely with your instructor's standards.", r: "Rushing the preflight to fit in one more maneuver.", codes: ["PA.II.A.K3", "PA.VII.A.K1"] } },
    { id: "talk", label: "Before the flight · AFH 9", title: "Choose one thing to improve",
      body: `<p>On the last trip around the pattern, you felt rushed turning final. Compare the paths from above. When could you first have spotted the difference?</p>`,
      viz: { type: "worked", opts: { example: "fl7/talk" } },
      body2: `<p>Ask your instructor to demonstrate comfortable spacing and discuss when to go around. <a href="#/lesson/fl4/dec">Revisit the go-around decision →</a></p>`,
      kdr: { k: "An early cue that the approach needs attention.", d: "Compare two approaches with your instructor.", r: "Trying to salvage a rushed landing.", codes: ["PA.IV.N.R1"] } },
  ],
  prep: {
    expect: ["Compare the view outside with your plan.", "Agree with your instructor on who is flying and which task to revisit."],
    chairfly: ["Picture the first cue that would make you pause or change the plan.", "Review the matching checklist with your instructor."],
    mistakes: ["Rushing the preflight.", "Continuing an approach after the agreed limits have been exceeded."],
    debrief: ["Which cue did you notice first?", "What would you like to see again?"],
  },
};

export const reasoning = {
  "what": {
    initial: 1,
    question: "How could a steady heading hide a mistake on a rectangular course?",
    why: "Your nose can stay parallel to the road as the wind moves the whole airplane sideways. Watch the spacing change against a second landmark. A heading into the wind can keep the track parallel.",
    change: "You hold the spacing on the first leg, then turn onto a leg with a direct tailwind. Keep the same crab?",
    answer: "Recheck wind relative to the new leg. A direct tailwind calls for no crab, but higher groundspeed changes when you’ll reach the next turn.",
    find: "rectangular course,wind correction,drift,planning a practice flight",
    source: "AFH 7",
  },
  "talk": {
    initial: 1,
    question: "Which cue could have warned you before the overshoot?",
    why: "A tailwind on base increases groundspeed. Watch how quickly the extended centerline closes. Discuss turn timing before you reach it.",
    change: "You notice the problem late. Should you add inside rudder to hurry the nose around?",
    answer: "A skid with a high angle of attack is a dangerous combination near the ground. Go around if you can’t make a normal, stable approach. Revisit turn timing with your instructor.",
    find: "rushed turn,overshoot,base to final,skidding turn,flight debrief",
    source: "AFH 5, 9",
  },
};
