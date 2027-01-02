// FL9 lesson text · Steep turns. Sources: AFH FAA-H-8083-3C ch 10; PHAK FAA-H-8083-25C ch 5; ACS FAA-S-ACS-6C PA.V.A.
export default {
  sections: [
    { id: "forces", label: "Steep turn forces · PHAK 5", title: "Load factor and stall margin in steep turns",
      body: `<p>A steep turn puts <a href="/lesson/gl3/load">load factor</a> to work. Roll into a bank without pulling and the vertical part of lift drops below weight, so you sink. Holding altitude at 45° takes 1.41 g, about 2,830 lb of lift in a 2,000 lb airplane. At 60° it takes 2 g. <span class="src">PHAK 5</span></p>
<p><strong>What you feel in the cockpit:</strong> firm back pressure to make that extra lift, and extra power to overcome the induced drag that comes with it. <span class="src">AFH 10</span></p>`,
      viz: { type: "steepturn" },
      body2: `<p><strong>Your stall margin shrinks.</strong> Stall speed rises about 19% at 45° and 41% at 60°. In a 2,550 lb 172S with flaps up, the chart goes from 53 knots calibrated (KCAS) wings level to 63 KCAS at 45° and 75 KCAS at 60°. Pull harder than the bank requires and you can reach an <strong>accelerated stall</strong> even sooner. <span class="src">172SIM Fig 5-3 · AFH 10</span></p>
<p><strong>Speed changes the circle, not the load.</strong> At 45°, going from 80 to 120 kt true airspeed more than doubles the radius, from about 570 ft to 1,270 ft, and slows the rate of turn. Load factor stays 1.41 g. <span class="src">PHAK 5</span></p>
<p><strong>Choose the entry speed.</strong> The 172S handbook recommends entering steep turns at 95 KIAS, and the test standard uses that speed. The FAA’s general advice is to stay at or below maneuvering speed (V<sub>A</sub>), where one hard pull stalls the wing before overloading it. A lighter airplane stalls slower, so its V<sub>A</sub> is lower too (<a href="/lesson/vs1/va">why</a>). In a lightly loaded 172S, V<sub>A</sub> can be as low as 90 KIAS, so agree on the entry speed with your instructor. <span class="src">AFH 5, 10 · C172S POH 2 · ACS PA.V.A.S2</span></p>`,
      kdr: { k: "In a coordinated level turn, more bank takes more lift to support the same weight.", d: "Compare coordinated level turns at 80 and 120 kt in a 45° bank. Which changes, turn radius or load factor?", r: "Pulling harder to hold altitude raises stall speed. The wings-level figure can mislead you.", codes: ["PA.V.A.K2d", "PA.V.A.K2c", "PA.V.A.K2e"] } },
    { id: "fly", label: "Steep turn technique · AFH 10 · ACS PA.V.A", title: "Flying a steep turn",
      body: `<ol>
<li>Clear the area at a safe altitude and pick a distant landmark on your entry heading.</li>
<li>Set the manufacturer’s entry speed, 95 KIAS in the 172S. If none is published, use V<sub>A</sub> or less. In a lightly loaded 172S, V<sub>A</sub> can be below 95 KIAS, so agree on the entry speed with your instructor.</li>
<li>Roll smoothly into a coordinated <strong>45° bank</strong>. Before passing 30°, start adding back pressure and power.</li>
<li>Hold the picture using <strong>both the nose and the wings</strong> against the horizon. Watching only the nose makes altitude hard to hold. Glance inside for altitude, bank, airspeed and the ball.</li>
<li>Fix small altitude errors with elevator while holding the bank with aileron.</li>
</ol>
<p>Trim is optional. If you use it, take it out on the rollout. <span class="src">AFH 10 · ACS PA.V.A · C172S POH 2</span></p>`,
      viz: { type: "worked", opts: { example: "fl9/fly" } },
      body2: `<p><strong>Lead the rollout</strong> by half the bank angle, about 22° at 45°. To finish on 090°, start near 068° turning right or 112° turning left. Release back pressure and power as the wings level, or you’ll climb. <span class="src">AFH 10</span></p>
<p>On the test, fly a 360° turn in each direction as directed, within ±100 ft, ±10 kt, ±5° of bank and ±10° of heading. <span class="src">FAA-S-ACS-6C PA.V.A</span></p>`,
      kdr: { k: "Heading keeps changing during rollout. Half the bank angle gives a first estimate of rollout lead.", d: "On a heading sketch, mark a 22° lead for a right turn to 180°. Check for 158°.", r: "A slower rollout needs more lead. Waiting until the nose reaches the landmark risks an overshoot.", codes: ["PA.V.A.S1", "PA.V.A.S2", "PA.V.A.S3", "PA.V.A.S4", "PA.V.A.S5", "PA.V.A.K1", "PA.V.A.K2a", "PA.V.A.R1"] } },
    { id: "risk", label: "Steep turn hazards · AFH 10", title: "Steep turn hazards",
      body: `<p><strong>Overbanking.</strong> In a steep bank the outside wing moves faster and makes more lift, so the airplane keeps rolling in. Hold a little opposite aileron and keep the ball centered with rudder. <span class="src">AFH 10 · PHAK 5</span></p>
<p><strong>Losing altitude.</strong> If the nose gets well low, first reduce the bank with coordinated aileron and rudder, then raise the nose. Pulling alone steepens the bank and loads the airplane. <span class="src">AFH 10</span></p>`,
      viz: { type: "worked", opts: { example: "fl9/risk" } },
      body2: `<p><strong>Buffet or stall horn.</strong> Ease the pull to reduce angle of attack, roll level with coordinated controls and add power as needed, whatever the airspeed reads. <span class="src">AFH 5 · Fig 5-10</span></p>
<p><strong>Speed rising rapidly</strong> with the nose low and the bank steepening is a spiral dive. Recover in this order: <span class="src">AFH 5 · Fig 5-18</span></p>
<ol>
<li>Throttle to idle.</li>
<li>Ease forward to unload toward 1 g.</li>
<li>Roll wings level with coordinated aileron and rudder.</li>
<li>Gently raise the nose to level.</li>
<li>Add climb power once speed is back in a safe range.</li>
</ol>
<p>Keep steep turns well above the ground. If traffic or disorientation interrupts, roll out, clear the area and start again.</p>`,
      kdr: { k: "Even at high airspeed, a stall warning calls for an immediate reduction in angle of attack.", d: "In a steep turn, what happens to the nose and airspeed as a spiral dive develops?", r: "Pulling hard in a steep spiral can tighten the turn and overload the airplane.", codes: ["PA.V.A.K2b", "PA.V.A.R3", "PA.V.A.R2", "PA.V.A.R5", "PA.V.A.R4"] } },
  ],
  prep: { expect: ["Clearing turns, then a steep turn in each direction.", "Compare the sight picture in each direction with your instructor.", "Practice holding altitude, bank and airspeed while scanning for traffic."], chairfly: ["Name a distant landmark. Plan the entry speed and clear the area.", "Roll toward 45°. When do back pressure and power start to come in?", "Call your rollout lead in each direction. As the wings level, what needs to come back out?"], mistakes: ["Losing altitude because back pressure came too late.", "Climbing on rollout because you kept pulling.", "Letting the bank creep past 50°."], debrief: ["Did you stay within ±100 ft?", "Where did you start the rollout?", "Which direction was harder, and why?"] },
};

export const reasoning = {
  "forces": {
    question: "At 45° in a level turn, why do you need both back pressure and power?",
    why: "Back pressure makes the extra lift and power pays for the extra drag. With the wing tilted 45°, holding altitude takes about 1.41 times the airplane’s weight in lift. The higher angle of attack that produces it also adds induced drag.",
    change: "Hold bank and altitude but fly faster. What happens to the circle?",
    answer: "It grows. The sideways force still supplies the same acceleration, but the airplane covers more distance and turns fewer degrees each second.",
    find: "lift components,induced drag,rate of turn,turn radius,turn speed,steep turn altitude loss,maintain altitude in a steep turn,vertical lift",
    source: "PHAK 5 · AFH 10",
  },
  "fly": {
    question: "You’re in a 45° right turn and want to finish on 090°. Where do you start rolling out?",
    why: "Near 068°, about 22° early. The airplane keeps turning for as long as it’s banked, so waiting for 090° would carry you past it. Half the bank angle is a good first estimate.",
    change: "You plan to finish a right turn on 090° with a slower rollout than usual. Should you start leveling the wings earlier or later?",
    answer: "Earlier. A slow rollout leaves more time in the bank. An estimate based on half the bank angle is a starting point.",
    find: "roll out,rollout lead,landmark,heading,opposite direction,steep turn rollout,roll out of a steep turn",
    source: "AFH 10 · ACS PA.V.A",
  },
  "risk": {
    question: "You’re 80 ft low in a steep turn, you pull harder, the speed decays and the stall horn sounds. What do you do first?",
    why: "Ease off the back pressure. The pull has raised the load and the angle of attack to the edge of a stall, even though the airspeed looks safe. Once the wing is unloaded, roll toward level and add power.",
    change: "In another steep turn the nose drops, the bank steepens and airspeed climbs quickly. What is happening, and what comes first?",
    answer: "A spiral dive is developing. Bring the throttle to idle, unload the wing, roll level and then gently raise the nose.",
    find: "spiral dive,buffet,stall warning,sudden altitude loss",
    source: "AFH 5, 10",
  },
};
