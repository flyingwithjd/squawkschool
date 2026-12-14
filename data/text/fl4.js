export default {
  sections: [
    { id: "dec", label: "The decision · AFH 9", title: "Deciding to go around",
      body: `<p>Any approach can end in a go-around. The dangerous part is waiting. Two things delay the decision: <strong>landing expectancy</strong>, the belief that it will work out, and <strong>pride</strong>, the feeling that going around is a failure. <span class="src">AFH 9</span></p>
<p>In visual conditions the usual decision point is 500 ft above airport elevation. If you are still high and fast with full flaps there, go around. Go around whenever the landing becomes unsafe. In a typical piston trainer, an approach that becomes unstable below 300 ft AGL calls for an immediate go-around. Never wait for an altitude to make a decision you can make sooner. <span class="src">AFH 9</span></p>
<p>Anything that makes the landing unsafe is a reason too: an animal, vehicle or airplane on the runway, [[wind shear]], [[wake turbulence]], or an instruction from the tower. Go around right away; it only gets dangerous when it is delayed. <span class="src">AFH 9</span></p>`,
      viz: { type: "worked", opts: { example: "fl4/dec" } },
      kdr: { k: "Stabilized approach; reasons to go around.", d: "Make a timely decision.", r: "Delayed recognition; landing expectancy.", codes: ["PA.IV.N.K1", "PA.IV.N.S3", "PA.IV.N.R1"] } },
    { id: "exec", label: "Execution · AFH 9, POH 4", title: "Flying the go-around",
      body: `<p><strong>Power:</strong> full, smoothly, without hesitation. <strong>Attitude:</strong> the trim is set for a slow glide, so the nose will rise and yaw left. Hold forward pressure and right rudder, then rough-trim. <strong>Configuration:</strong> raise the flaps in steps. <span class="src">AFH 9</span></p>
<p>Watch the nose as you add power in the demonstration.</p>`,
      viz: { type: "leftturn" },
      body2: `<p><strong>Nav III 172S example, from full landing flaps.</strong> Apply full power smoothly, manage pitch and yaw, reduce flaps to 20° and establish the 60 KIAS climb specified for that configuration. Continue the published sequence to 10° until clear of obstacles. Retract the remaining flaps after reaching a safe altitude and 65 KIAS. Check the sequence and conditions for your aircraft.</p>
<p><strong>Brief a high airport.</strong> Thinner air means full rich can be too rich for best power. The amplified go-around procedure for this example (172SIMAUS-03) calls for leaning for maximum RPM above 3,000 ft pressure altitude. <span class="src">POH 4</span> <span class="dim">Confirm with your CFI and your aircraft's POH.</span></p>`,
      kdr: { k: "Power effects; flap retraction.", d: "Apply power and pitch for VX or VY +10/−5.", r: "Power application; configuring the airplane.", codes: ["PA.IV.N.S4", "PA.IV.N.S5", "PA.IV.N.R3", "PA.IV.N.R4"] } },
    { id: "after", label: "After the go-around · AFH 8", title: "Climb clear of traffic",
      body: `<p>During a go-around the priorities are <strong>airplane control, a safe climb path and separation</strong>. Avoid low, abrupt turns or pulling the nose up to clear an obstacle. In ground effect you may lift away before you have the speed for a sustained climb. <span class="src">AFH 9</span></p>
<p>Watch for another airplane or vehicle entering the runway. Move to the side if needed to see and avoid conflicting traffic. Correct for wind, follow safe tower instructions and speak up about any conflict. In the private pilot task, maintain V<sub>Y</sub> +10/−5 kt to a safe maneuvering altitude after the initial transition. <span class="src">ACS PA.IV.N</span></p>`,
      viz: { type: "worked", opts: { example: "fl4/after" } },
      kdr: { k: "Wind and density altitude on climb performance.", d: "Keep traffic in sight, avoid a conflict and maintain the climb.", r: "Collision hazards; low-altitude stall.", codes: ["PA.IV.N.K2", "PA.IV.N.S6", "PA.IV.N.S7", "PA.IV.N.R5", "PA.IV.N.K3", "PA.IV.N.R6", "PA.IV.N.R7", "PA.IV.N.R8", "PA.IV.N.R9"] } },
    { id: "scn", label: "Flight decisions", title: "When to go around",
      body: `<p>Decide when to give up the landing and how to keep control during the transition.</p>`,
      viz: { type: "scenario", opts: { set: "fl4" } },
      kdr: { k: "Go-around decisions: traffic on the runway and a bounced landing.", d: "Decide early, offset, and retract flaps in stages.", r: "Delayed go-arounds.", codes: ["PA.IV.N.R1", "PA.IV.N.R4", "PA.IV.N.R2", "PA.IV.N.R3"] } },
  ],
  prep: {
    expect: ["Go-arounds at altitude first, then in the pattern from short final.", "Your instructor may call \"Go around\" at any point on final.", "Radio calls after each go-around at a non-towered field."],
    chairfly: ["Say \"Power, attitude, configuration\" and move your hands: throttle, yoke, flap switch.", "Practice the balked landing callouts with 60 KIAS and flaps 20°.", "Picture moving to the side of the runway."],
    mistakes: ["Raising the flaps all at once.", "Letting the nose rise too high with full power.", "Hesitating while trying to save a bad approach."],
    debrief: ["How fast did you decide when your instructor called the go-around?", "Did the nose rise and yaw? How much right rudder did you need?", "Did you hold VY +10/−5?"],
  },
};
