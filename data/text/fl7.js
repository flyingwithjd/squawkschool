export default {
  goals: [
    ["fl6/rect","Spot drift","Choose two landmarks on a rectangular course with my instructor. Call out the first change in spacing and check whether my correction holds the line."],
    ["fl4/dec","Turn onto final","Have my instructor change the wind on a pattern sketch. Pick an earlier turn cue and agree on the sign that would make me go around."],
    ["gl2/ignition","Check the run-up","Use our handbook and sample tachometer readings to check both magneto drops and the split. Explain what would stop the departure."],
    ["fl4/exec","Fly the go-around","Chair-fly a go-around with my instructor. Point out what the nose will do as I add power, then name the speed and flap checks for our airplane."],
  ],
  sections: [
    { id: "what", label: "Stage 1 debrief · AFH 2 · PHAK 2", title: "What to discuss with your instructor",
      body: `<p>Stage 1 covered preflight, basic maneuvers, stalls, the traffic pattern, takeoffs, landings and go-arounds. Before your next flight, choose one maneuver to revisit with your instructor and describe what you noticed. For example, “I kept the nose parallel to the road, but the gap between us and the road kept growing.”</p>`,
      viz: { type: "worked", opts: { example: "fl7/what" } },
      body2: `<p>Brief the task, who will fly and where it’s safe to practice. Agree on a cue you can call out. On the next pass, compare your spacing at two landmarks to see whether your wind correction holds the line. <a href="/lesson/fl6/rect">Review the rectangular course →</a></p>
<p>Use the same method on the rest of Stage 1. Name what you saw, then the cue you’ll watch for next time:</p>
<ul><li><a href="/lesson/fl1/pre">Preflight</a>: which item you skipped or rushed, and where the checklist catches it.</li>
<li><a href="/lesson/fl1/run">Run-up</a>: which magneto readings would stop the flight.</li>
<li><a href="/lesson/fl2/turn">Turns</a>: when altitude started to drift and what the horizon looked like.</li>
<li><a href="/lesson/fl3/slow">Slow flight</a> and <a href="/lesson/fl3/stall">stalls</a>: the first warning cue you noticed and the first input you made.</li>
<li><a href="/lesson/fl8/stab">Approaches</a>: where the approach stopped being stable.</li></ul>`,
      kdr: { k: "Compare your distance from the road at two landmarks to check your wind correction.", d: "Draw a track parallel to the road with wind from the left. Where should the nose point?", r: "A steady heading can hide sideways drift. Tell your instructor how the gap changed.", codes: ["PA.II.A.K3", "PA.VII.A.K1"] } },
    { id: "talk", label: "Before the flight · AFH 9", title: "Choosing one thing to improve",
      body: `<p>Pick one specific problem to work on next time. You usually roll out on final over the extended centerline. Today, with a tailwind on base, you started your turn at the usual spot but flew past the centerline.</p>`,
      viz: { type: "worked", opts: { example: "fl7/talk" } },
      body2: `<p>Try briefing the next circuit aloud. “On downwind I’ll check our spacing. If we have a tailwind on base, I’ll watch how fast we’re closing on the centerline and plan an earlier turn. If I can’t turn normally and stay stable, I’ll go around.” Ask your instructor to show you the sight picture, and rehearse the <a href="/lesson/fl4/exec">go-around steps</a> so the decision leads straight into action. <a href="/lesson/fl4/dec">Revisit the go-around decision →</a></p>
<p>A useful goal names the cue you’ll watch for and what you’ll do when you see it. After the flight, compare the result with that plan. Stage 2 builds on these skills with weather, airspace, regulations and emergencies.</p>`,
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
    initial: 1, lessonStart: true,
    question: "You’re trying to fly parallel to a tree line. The heading hasn’t changed, but the trees are getting farther from your wingtip. What would you tell your instructor is happening?",
    why: "A crosswind is drifting the airplane sideways. The nose can stay parallel to the tree line while the wind moves the whole airplane away from it. Confirm the change in spacing against a second landmark, then turn the nose into the wind to hold a parallel track.",
    change: "You crab into a crosswind to stay parallel to a road, then turn onto a leg with a direct tailwind. What happens to your crab and your turn timing?",
    answer: "Take the crab out, because a direct tailwind causes no sideways drift. The higher groundspeed brings the next turn sooner.",
    find: "rectangular course,wind correction,drift,planning a practice flight",
    source: "AFH 7",
  },
  "talk": {
    initial: 1, lessonStart: true,
    question: "With a tailwind on base, what could warn you that you’re about to overshoot final?",
    why: "Closing on the extended centerline faster than usual. A tailwind on base increases groundspeed, so the same turn point leaves too little time to complete the turn. Settle your turn timing before you get there.",
    change: "You’re about to overshoot final and a normal turn won’t keep you on a stable approach. What do you do, and why is extra inside rudder dangerous?",
    answer: "Go around. Extra inside rudder puts the airplane in a skid, and pulling back in that skid can cause a stall and spin close to the ground. Start the turn earlier on the next circuit.",
    find: "rushed turn,overshoot,base to final,skidding turn,flight debrief",
    source: "AFH 5, 9",
  },
};
