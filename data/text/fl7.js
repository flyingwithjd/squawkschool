export default {
  goals: [
    ["fl6/rect","Spot drift","Choose two landmarks on a rectangular course with my instructor. Call out the first change in spacing and check whether my correction holds the line."],
    ["fl4/dec","Turn onto final","Have my instructor change the wind on a pattern sketch. Pick an earlier turn cue and agree on the sign that would make me go around."],
    ["gl2/ignition","Check the run-up","Use our handbook and sample tachometer readings to check both magneto drops and the split. Explain what would stop the departure."],
    ["fl4/exec","Fly the go-around","Chair-fly a go-around with my instructor. Point out what the nose will do as I add power, then name the speed and flap checks for our airplane."],
  ],
  sections: [
    { id: "what", label: "Flight review · AFH 2 · PHAK 2", title: "Your next flight with an instructor",
      body: `<p>Choose a maneuver you’d like to try again with your instructor. Describe what you noticed. For example, “I kept the nose parallel to the road, but the gap between us and the road kept growing.”</p>`,
      viz: { type: "worked", opts: { example: "fl7/what" } },
      body2: `<p>Brief the task, who will fly and where it’s safe to practice. Agree on a cue you can call out. On the next pass, compare your spacing at two landmarks. Does your wind correction hold the line? <a href="/lesson/fl6/rect">Review the rectangular course →</a></p>`,
      kdr: { k: "Compare your distance from the road at two landmarks to check your wind correction.", d: "Draw a track parallel to the road with wind from the left. Where should the nose point?", r: "A steady heading can hide sideways drift. Tell your instructor how the gap changed.", codes: ["PA.II.A.K3", "PA.VII.A.K1"] } },
    { id: "talk", label: "Before the flight · AFH 9", title: "Choose one thing to improve",
      body: `<p>You usually roll out on final over the extended centerline. Today, with a tailwind on base, you started your turn at the usual spot but flew past the centerline. What could have warned you before you started the turn?</p>`,
      viz: { type: "worked", opts: { example: "fl7/talk" } },
      body2: `<p>Try briefing the next circuit aloud. “On downwind I’ll check our spacing. If we have a tailwind on base, I’ll watch how fast we’re closing on the centerline and plan an earlier turn. If I can’t turn normally and stay stable, I’ll go around.” Ask your instructor to show you the sight picture. <a href="/lesson/fl4/dec">Revisit the go-around decision →</a></p>`,
      kdr: { k: "A tailwind on base shortens the time you have before reaching the extended centerline.", d: "Sketch the turn to final in calm air. Where would it start with a tailwind on base?", r: "Too much inside rudder can cause a skid. A stall in that skid can lead to a spin.", codes: ["PA.IV.N.R1"] } },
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
    question: "You’re trying to fly parallel to a tree line. The heading hasn’t changed, but the trees are getting farther from your wingtip. What would you tell your instructor is happening?",
    why: "Your nose can stay parallel to the tree line as the wind moves the whole airplane sideways. Watch the spacing change against a second landmark. A heading into the wind can keep the track parallel.",
    change: "You crab into a crosswind to stay parallel to a road, then turn onto a leg with a direct tailwind. Should you keep the same crab?",
    answer: "Check where the wind is coming from on the new leg. A direct tailwind calls for no crab, but higher groundspeed changes when you’ll reach the next turn.",
    find: "rectangular course,wind correction,drift,planning a practice flight",
    source: "AFH 7",
  },
  "talk": {
    initial: 1,
    question: "With a tailwind on base, what could warn you that you’re about to overshoot final?",
    why: "A tailwind on base increases groundspeed. Watch how quickly you’re approaching the extended centerline. Discuss turn timing before you reach it.",
    change: "You’re about to overshoot final and a normal turn won’t keep you on a stable approach. Should you add inside rudder to hurry the nose around?",
    answer: "A skid with a high angle of attack is a dangerous combination near the ground. Go around if you can’t make a normal, stable approach. Revisit turn timing with your instructor.",
    find: "rushed turn,overshoot,base to final,skidding turn,flight debrief",
    source: "AFH 5, 9",
  },
};
