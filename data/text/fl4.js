export default {
  sections: [
    { id: "dec", label: "The decision · AFH 9", title: "Deciding to go around",
      body: `<p>A go-around is a normal maneuver. Go around for an unstable approach, a hazard on the runway, traffic you’re overtaking, wind shear, wake turbulence or a tower instruction. <span class="src">AFH 9</span></p>
<p>Two habits delay the decision. <strong>Landing expectancy</strong> is the belief that the approach will work out: “I can fix this in the flare.” <strong>Pride</strong> treats a go-around as failure. Decide your limits before you turn final.</p>
<p>Use the <a href="/lesson/fl8/stab">stabilized approach</a> check: be stable by 500 ft above airport elevation in [[visual meteorological conditions|VMC (weather)]] (VMC) or 1,000 ft in [[instrument meteorological conditions|IMC]] (IMC). In a typical piston traffic pattern, losing stability below 300 ft AGL calls for an immediate go-around. Don’t wait for 300 ft if a safe landing is already in doubt. <span class="src">AFH 9</span></p>`,
      viz: [{ type: "worked", opts: { example: "fl4/dec" } }, {type:"bounce"}],
      body2: `<p><strong>Bounces.</strong> When the mains hit hard, the tail can keep moving down. That sudden increase in [[angle of attack|Angle of attack]] can add enough lift to put you back in the air.</p>
<p>After a <strong>very slight bounce</strong> with little change in pitch, a safe follow-up landing may still be possible. Use sufficient power to cushion the return, smoothly adjust to the proper touchdown attitude and keep correcting for the wind. If a safe landing is in doubt, go around.</p>
<p>After a <strong>severe bounce</strong>, go around immediately. Apply full power, maintain direction and lower a raised nose to a safe climb attitude. Another wheel contact as power takes effect doesn’t cancel that decision.</p>
<p>In the <strong>Porpoise</strong> example the pilot forces the nose down. The nosewheel hits first, the nose pitches back up and mistimed corrections make the next strike worse. That pitch cycle is <strong>porpoising</strong>. If the oscillations are severe or getting worse, go around immediately. <span class="src">AFH 9 · Figs. 9-35, 9-36</span></p>`,
      kdr: { k: "As soon as a safe landing is in doubt, it’s time to go around.", d: "You briefed 60–70 KIAS on final. Would you continue at 80 KIAS with the runway clear? At 65 KIAS with traffic entering the runway?", r: "Extra speed can keep you floating past your intended touchdown point and leave too little runway to stop.", codes: ["PA.IV.N.K1", "PA.IV.N.S3", "PA.IV.N.R1"] } },
    { id: "exec", label: "Execution · AFH 9, POH 4", title: "Flying the go-around",
      body: `<p><strong>Power, attitude, configuration.</strong> Apply takeoff power smoothly and promptly. With landing trim set, the nose tends to pitch up. Hold it down with forward pressure. If you’re very slow, resist pitching up until speed builds. In some circumstances, lowering the nose briefly helps.</p>
<p><strong>Watch the nose.</strong> The same <a href="/lesson/gl3/left">left-turning tendencies</a> you met earlier yaw the nose left, strongly at this low speed and high power. Hold direction with right rudder. Trim off the pressure once the attitude is under control. <span class="src">AFH 9 · PHAK 5</span></p>`,
      viz: [{type:"leftturn",opts:{goAround:true}},{type:"startflow",opts:{flow:"goaround"}}],
      body2: `<p><strong>Start from full flaps.</strong> The 172S handbook gives this sequence:</p>
<ol><li>Throttle full.</li><li>Flaps to 20° immediately.</li><li>Climb at 60 KIAS.</li><li>Flaps to 10° until obstacles are cleared, holding a safe airspeed.</li><li>Flaps up after reaching a safe altitude and 65 KIAS. <span class="src">172SPHAUS-04 p. 4-23</span></li></ol>
<p>The first reduction cuts drag. Raising all the flaps at once would cost too much lift close to the ground. Confirm a positive climb and retrim. <a href="/procedures/goaround">Compare the panel checklists →</a></p>
<p>Deep in a microburst, with airspeed falling close to the ground, the response changes: hold a climb attitude short of the stall warning and leave further flap changes until you’re clear (<a href="/lesson/wx3/shear">wind shear response</a>).</p>
<p>Induced drag returns as you climb out of <a href="/lesson/gl3/ge">ground effect</a>, so hold the published speed.</p>
<p><strong>At a high airport</strong>, above 3,000 ft pressure altitude, lean the mixture for maximum RPM. A full-rich mixture costs power in thin air. <span class="src">C172S POH 4</span></p>`,
      kdr: { k: "With landing trim in this 172S, go-around power can raise the nose before the airplane starts climbing.", d: "Select Landing trim and compare both views. How can forward pressure help the 172S climb safely?", r: "Retracting all the flaps at once can cost enough lift for the airplane to settle back onto the runway.", codes: ["PA.IV.N.S4", "PA.IV.N.S5", "PA.IV.N.R3", "PA.IV.N.R4"] } },
    { id: "after", label: "After the go-around · AFH 9", title: "Traffic and climb after a go-around",
      body: `<p><strong>A wheel touches again.</strong> Early in a very low go-around you can settle onto the runway even with power coming in. Keep the airplane straight and control pitch. Continue the go-around after a <a href="/lesson/fl4/dec/view/2">severe bounce</a>. Pulling hard to avoid another touch can cause a stall. Confirm a positive rate of climb. <span class="src">AFH 9</span></p>
<p>Watch for another airplane starting its takeoff roll, especially one the nose could hide. Keep it in sight and move to the side of the runway when necessary. Crab into any crosswind so you hold your chosen track. Fly first, then tell the tower or announce the go-around on the traffic frequency. <span class="src">ACS PA.IV.N</span></p>
<p>In land and hold short operations (LAHSO), a pilot agrees to land and stop before a specified point, such as an intersecting runway. Student pilots should decline these clearances. Even a qualified pilot who accepted the clearance may need to reject the landing. If so, stay clear of other traffic and advise air traffic control promptly. <span class="src">AIM 4-3-11</span></p>
<p>Climb at [[VX]] or [[VY]] as appropriate, then hold V<sub>Y</sub> to a safe maneuvering altitude. On the checkride the tolerance is +10/−5 kt. <span class="src">ACS PA.IV.N</span></p>`,
      viz: { type: "worked", opts: { example: "fl4/after" } },
      kdr: { k: "On a go-around, a departing airplane can disappear under your nose and climb into your path.", d: "Sketch your go-around path and the path of an airplane taking off ahead. Where could the rising nose hide it?", r: "An automatic move to one side can create a new conflict. Check traffic, obstacles and tower instructions.", codes: ["PA.IV.N.K2", "PA.IV.N.S6", "PA.IV.N.S7", "PA.IV.N.R5", "PA.IV.N.K3", "PA.IV.N.R6", "PA.IV.N.R7", "PA.IV.N.R8", "PA.IV.N.R9"] } },
    { id: "scn", label: "Flight decisions", title: "Go-around decisions",
      body: `<p>Decide when to give up the landing and how to keep control during the transition.</p>`,
      viz: { type: "scenario", opts: { set: "fl4" } },
      kdr: { k: "A severe bounce calls for an immediate go-around, even if the wheels touch again as power builds.", d: "You’re on short final. Talk through your decision if an airplane rolls onto the runway and starts accelerating.", r: "Waiting for a radio reply on short final can use up the room you need to avoid traffic.", codes: ["PA.IV.N.R1", "PA.IV.N.R4", "PA.IV.N.R2", "PA.IV.N.R3"] } },
  ],
  prep: {
    expect: ["Go-arounds at altitude first, then in the pattern from short final.", "Your instructor may call \"Go around\" at any point on final.", "Radio calls after each go-around at a non-towered field."],
    chairfly: ["Say \"Power, attitude, configuration\" and picture adding power while controlling pitch and direction.", "Rehearse the balked landing callouts for your airplane. In this 172S example, when do 60 KIAS and 20° of flaps apply?", "Where could you climb clear of departing traffic?"],
    mistakes: ["Raising the flaps all at once.", "Letting the nose rise too high with full power.", "Hesitating while trying to save a bad approach."],
    debrief: ["How fast did you decide when your instructor called the go-around?", "Did the nose rise and yaw? How much right rudder did you need?", "After the initial climb, how close did you come to your target VY?"],
  },
};

export const reasoning = {
  "dec": {
    question: "You agreed to be on speed and on the right path by 500 ft above the airport. You’re high and 10 kt over the top of your range. Why climb away if the runway is clear?",
    why: "Because the approach is unstable, and a clear runway doesn’t fix that. Arriving high moves the touchdown down the runway, and extra speed lengthens the float. Going around at the agreed limit leaves room for a normal climb.",
    change: "You’re stable at the visual check. At 200 ft AGL a gust pushes you far outside your limits. Does the earlier check still count?",
    answer: "No. Go around immediately. The earlier check described the approach only at that moment.",
    find: "unstable approach,landing expectancy,visual gate,500 feet,stabilized approach,300 feet",
    source: "AFH 9",
  },
  "dec/2": {
    question: "The airplane bounces. Why can pushing the nose down make the next impact worse?",
    why: "Forcing the nose down puts the nosewheel on the runway first. The nose pitches back up, and a late correction amplifies the next swing. In the porpoise view, the blue nosewheel line reaches the runway before the gold main-wheel line.",
    change: "You start a go-around immediately after a severe bounce. The mains touch again as power comes in. Has the plan changed?",
    answer: "No. Continue the go-around. Hold direction and a safe climb attitude. Pulling hard to avoid a second contact risks a stall.",
    find: "bounced landing, severe bounce, bounce recovery, second bounce, bounced twice, why does an airplane bounce, porpoise, porpoising, nosewheel first, rejected landing after touchdown, bounce go around",
    source: "AFH 9",
  },
  "exec": {
    initial: {mode:"trim"},
    question: "The airplane is trimmed to descend for landing. You’ve decided to go around. As you add power, why might you need to push forward even though you want to climb?",
    why: "To keep the nose from pitching up too far. With slow-approach trim set, full power lifts the nose quickly and can drive angle of attack too high. Forward pressure holds the climb attitude so the airplane keeps its speed.",
    change: "In a 172 go-around, you’ve stopped the nose from pitching up, but it starts to swing left. Would more forward pressure solve that?",
    answer: "No. Use right rudder to stop the yaw. Hold the climb pitch and trim off the pressure once the attitude is established.",
    find: "go-around pitch up,trim stall,power yaw,slipstream,right rudder,first step in a go-around",
    source: "AFH 5, 9 · PHAK 5",
  },
  "exec/2": {
    question: "During a go-around from full flaps, why does a 172S keep some flap out as it accelerates?",
    why: "You need to reduce drag without losing too much lift at once. The intermediate settings help keep the airplane flying while it gains speed.",
    change: "The Nav III 172S go-around checklist calls for a safe altitude and 65 KIAS before flaps up. You’re at a safe altitude, clear of obstacles, with 10° of flap and 60 KIAS. Ready for flaps up?",
    answer: "No. Keep the last 10° and let speed build. The handbook calls for both a safe altitude and 65 KIAS before the final retraction.",
    find: "balked landing,172S flap sequence,20 degrees,60 KIAS,65 KIAS,go around",
    source: "C172S 172SIMAUS-03 §4",
  },
  "after": {
    question: "Why look for departing traffic again as the nose rises?",
    why: "An airplane that was visible in the flare can disappear below the nose. It may be accelerating into your climb path. Keep it in sight and offset if necessary to stay clear.",
    change: "On a go-around, you plan to move right to clear a departing airplane. A helicopter is climbing on your right. How do you choose a path?",
    answer: "Reassess both conflicts, terrain and any tower instructions. Choose a clear flight path, keep flying the airplane and tell ATC promptly about the conflict. No single side works for every go-around.",
    find: "go around offset,departing traffic,runway conflict,rejected landing,LAHSO",
    source: "ACS PA.IV.N · AFH 9 · AIM 4-3-11",
  },
};
