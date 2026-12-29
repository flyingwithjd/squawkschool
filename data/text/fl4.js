export default {
  sections: [
    { id: "dec", label: "The decision · AFH 9", title: "Deciding to go around",
      body: `<p>You’re fast and high. You know the runway well. You tell yourself, “I can fix this in the flare.” That’s <strong>landing expectancy</strong>. Pride can turn the decision into a test of whether you can pull it off. Decide what a safe approach looks like <em>before</em> you turn final.</p>
<p><strong>Check the trend.</strong> Are speed, descent, alignment and configuration within the limits you briefed? Is the touchdown point still within reach with normal corrections? In [[visual meteorological conditions|VMC (weather)]] (VMC), 500 ft above airport elevation is the usual stabilization check. In [[instrument meteorological conditions|IMC]] (IMC) the usual point is 1,000 ft above airport elevation. Use the applicable procedure and your instructor’s criteria. <span class="src">AFH 9</span></p>
<p>Anything that makes a safe landing doubtful can end the approach. Go around promptly for an unstable approach, a runway conflict or a tower instruction. In a typical piston traffic pattern, a loss of stability below 300 ft AGL calls for an immediate go-around. Never wait for 300 ft if a safe landing is already in doubt. <span class="src">AFH 9</span></p>`,
      viz: [{ type: "worked", opts: { example: "fl4/dec" } }, {type:"bounce"}],
      body2: `<p><strong>What if the airplane bounces?</strong> When the mains hit hard, the tail can keep moving down. That sudden increase in [[angle of attack|Angle of attack]] can add enough lift to put you back in the air. How much the airplane pitches up and how much speed it still has both matter.</p>
<p>After a <strong>very slight bounce</strong> with little change in pitch, a safe follow-up landing may still be possible. Use sufficient power to cushion the return, smoothly adjust to the proper touchdown attitude and keep correcting for the wind. If a safe landing is in doubt, go around.</p>
<p><strong>Severe bounce?</strong> Go around immediately. Apply full power, maintain direction and lower a raised nose to a safe climb attitude. Follow the airplane’s procedure. Another wheel contact as power takes effect doesn’t cancel that decision.</p>
<p>In the <strong>Porpoise</strong> example the pilot forces the nose down. The nosewheel hits first, the nose pitches back up and mistimed corrections make the next strike worse. That pitch cycle is <strong>porpoising</strong>. If the oscillations are severe or getting worse, go around immediately. <span class="src">AFH 9 · Figs. 9-35, 9-36</span></p>`,
      kdr: { k: "As soon as a safe landing is in doubt, it’s time to go around.", d: "You briefed 60–70 KIAS on final. Would you continue at 80 KIAS with the runway clear? At 65 KIAS with traffic entering the runway?", r: "Extra speed can keep you floating past your intended touchdown point and leave too little runway to stop.", codes: ["PA.IV.N.K1", "PA.IV.N.S3", "PA.IV.N.R1"] } },
    { id: "exec", label: "Execution · AFH 9, POH 4", title: "Flying the go-around",
      body: `<p><strong>Power, attitude, configuration.</strong> Apply takeoff power smoothly and promptly. Manage pitch and direction as power increases. With landing trim in this 172 the nose tends to pitch up, and propeller effects tend to yaw it left. Use forward pressure as needed to check the pitch-up and right rudder to keep straight. If you’re very slow, you may need to lower the nose briefly to gain speed.</p>
<p><strong>Watch the nose.</strong> Choose <strong>Landing trim</strong>. Compare the natural pitch change with the pilot holding the climb attitude. Then choose <strong>Slipstream</strong> to see a second effect from above. Follow the airflow to the left side of the tail. It pushes the tail to the right, so the nose swings left. With the airplane slow and power high, be ready for a bigger correction. Trim to relieve pressure once the attitude is under control. <span class="src">AFH 9 · PHAK 5</span></p>`,
      viz: [{type:"leftturn",opts:{goAround:true}},{type:"startflow",opts:{flow:"goaround"}}],
      body2: `<p><strong>Start from full flaps.</strong> In this Nav III 172S example (172SIMAUS-03), reduce to 20° immediately after applying full power and establish a 60 KIAS climb. Reducing flap cuts drag. Raising all the flaps at once can cost lift close to the ground.</p>
<p>For obstacle clearance, use 10° and maintain safe airspeed until clear. Wait for both a safe altitude and 65 KIAS before raising the last 10°. Cross-check the climb and retrim. Follow the checklist and amplified procedure in the handbook for the airplane you fly. <a href="/procedures/goaround">Compare the panel checklists →</a></p>
<p><strong>Will it keep climbing?</strong> Close to the runway, ground effect reduces induced drag. As the airplane climbs away, that drag increases. Protect the published airspeed so the airplane can keep climbing. <span class="src">AFH 9</span></p>
<p><strong>At a high airport</strong>, thinner air means full rich can be too rich for best power. Above 3,000 ft pressure altitude the amplified go-around procedure for this example calls for leaning for maximum RPM. Brief the actual setting with your instructor. <span class="src">C172S POH 4</span></p>`,
      kdr: { k: "With landing trim in this 172S, go-around power can raise the nose before the airplane starts climbing.", d: "Select Landing trim and compare both views. How can forward pressure help the 172S climb safely?", r: "Retracting all the flaps at once can cost enough lift for the airplane to settle back onto the runway.", codes: ["PA.IV.N.S4", "PA.IV.N.S5", "PA.IV.N.R3", "PA.IV.N.R4"] } },
    { id: "after", label: "After the go-around · AFH 9", title: "Climb clear of traffic",
      body: `<p><strong>A wheel touches again.</strong> Early in a very low go-around you can settle onto the runway even with power coming in. Keep the airplane straight and control pitch. Continue the go-around after a <a href="/lesson/fl4/dec/view/2">severe bounce</a>. Pulling hard to avoid another touch can cause a stall. Check airspeed and confirm the airplane is climbing. <span class="src">AFH 9</span></p>
<p>Watch for another airplane starting its takeoff roll, especially one the nose could hide. Keep it in sight, correct for wind and move to the side when necessary to keep clear. Account for other traffic and obstacles before changing path. Tell the tower or make the appropriate traffic call as workload permits. Report a conflict promptly. <span class="src">ACS PA.IV.N</span></p>
<p>In land and hold short operations (LAHSO), a pilot agrees to land and stop before a specified point, such as an intersecting runway. Student pilots should decline these clearances. Even a qualified pilot who accepted the clearance may need to reject the landing. If so, stay clear of other traffic, follow any applicable go-around instructions and advise ATC promptly. <span class="src">AIM 4-3-11</span></p>
<p>Follow the published initial climb and configuration. The private pilot task calls for transitioning to the appropriate climb attitude for [[VX]] or [[VY]], then maintaining V<sub>Y</sub> to a safe maneuvering altitude. The +10/−5 kt checkride tolerance leaves the published target unchanged. <span class="src">ACS PA.IV.N</span></p>`,
      viz: { type: "worked", opts: { example: "fl4/after" } },
      kdr: { k: "On a go-around, a departing airplane can disappear under your nose and climb into your path.", d: "Sketch your go-around path and the path of an airplane taking off ahead. Where could the rising nose hide it?", r: "An automatic move to one side can create a new conflict. Check traffic, obstacles and tower instructions.", codes: ["PA.IV.N.K2", "PA.IV.N.S6", "PA.IV.N.S7", "PA.IV.N.R5", "PA.IV.N.K3", "PA.IV.N.R6", "PA.IV.N.R7", "PA.IV.N.R8", "PA.IV.N.R9"] } },
    { id: "scn", label: "Flight decisions", title: "When to go around",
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
    why: "A high approach can put the touchdown farther down the runway. Extra speed can lengthen the float. Go around at the agreed limit while you still have room to fly a normal climb.",
    change: "You’re stable at the visual check. At 200 ft AGL a gust pushes you far outside your limits. Does the earlier check still count?",
    answer: "Reassess now. Start the go-around immediately. The earlier check only described the approach at that moment.",
    find: "unstable approach,landing expectancy,visual gate,500 feet,stabilized approach,300 feet",
    source: "AFH 9",
  },
  "dec/2": {
    question: "The airplane bounces. Why can pushing the nose down make the next impact worse?",
    why: "The wing can still make plenty of lift. Forcing the nose down can put the nosewheel on first. The nose pitches up again, and a late correction can amplify the next swing. In the porpoise view, the blue line shows nosewheel height. It reaches the runway before the gold line for the main wheels.",
    change: "You start a go-around immediately after a severe bounce. The mains touch again as power comes in. Has the plan changed?",
    answer: "Continue the go-around. Keep directional control and a safe climb attitude, protect airspeed and follow the aircraft procedure. Pulling hard to avoid a second contact risks a stall.",
    find: "bounced landing, severe bounce, bounce recovery, second bounce, bounced twice, why does an airplane bounce, porpoise, porpoising, nosewheel first, rejected landing after touchdown, bounce go around",
    source: "AFH 9",
  },
  "exec": {
    initial: {mode:"trim"},
    question: "The airplane is trimmed to descend for landing. You’ve decided to go around. As you add power, why might you need to push forward even though you want to climb?",
    why: "The airplane was trimmed for a slow descent. Power can lift the nose so rapidly that the angle of attack gets too high. Controlling that rise lets the airplane gain or keep the speed for climb.",
    change: "In a 172 go-around, you’ve stopped the nose from pitching up, but it starts to swing left. Would more forward pressure solve that?",
    answer: "Use the right rudder needed to control yaw. Set pitch for the climb and relieve control pressure with trim when the attitude is established.",
    find: "go-around pitch up,trim stall,power yaw,slipstream,right rudder,first step in a go-around",
    source: "AFH 5, 9 · PHAK 5",
  },
  "exec/2": {
    question: "During a go-around from full flaps, why does a 172S keep some flap out as it accelerates?",
    why: "You need to reduce drag without losing too much lift at once. The intermediate settings help keep the airplane flying while it gains speed.",
    change: "The Nav III 172S go-around checklist calls for a safe altitude and 65 KIAS before flaps up. You’re at a safe altitude, clear of obstacles, with 10° of flap and 60 KIAS. Ready for flaps up?",
    answer: "Keep the last 10° for now. Control pitch and allow speed to build. This handbook calls for a safe altitude and 65 KIAS before the final retraction.",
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
