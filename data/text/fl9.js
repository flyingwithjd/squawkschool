// FL9 lesson text · Steep turns. Sources: AFH FAA-H-8083-3C ch 10; PHAK FAA-H-8083-25C ch 5; ACS FAA-S-ACS-6C PA.V.A.
export default {
  sections: [
    { id: "forces", label: "Why it's harder · PHAK 5", title: "Why holding altitude in a turn raises stall speed",
      body: `<p>Picture a 2,000 lb airplane. Bank right without changing the amount of lift. The wing still makes 2,000 lb of lift, but some of it now pulls the airplane into the turn. The vertical part falls short. You start to sink.</p>
<p>To stay level at the same speed, raise the angle of attack enough to bring <strong>vertical lift back to 2,000 lb</strong>. At 45° of bank, that takes about 2,828 lb of total lift. Divide lift by weight to get <strong>load factor</strong>. Here it’s 2,828 ÷ 2,000, or about 1.41 g. For any coordinated level turn, the same calculation is 1 ÷ cos(bank angle). <span class="src">PHAK 5</span></p>`,
      viz: { type: "steepturn" },
      body2: `<p>Stall speed rises with the square root of load factor. Compare calibrated speeds at the same weight and configuration. Suppose the airplane stalls at 50 kt calibrated in wings-level flight. At 45° of bank in a level turn, multiply 50 by √1.41. That gives about 59 kt, a 19% increase. At 60° only half the lift acts upward, so holding altitude takes 2 g. Now 50 × √2 gives about 71 kt, a 41% increase. The wing can reach its critical angle of attack well above its usual 1 g stall speed. That’s an <strong>accelerated stall</strong>.</p>
<p>Speed up without changing bank. You’ll need more room to turn, even though the load factor stays the same. Stay at or below maneuvering speed (V<sub>A</sub>) for today’s weight. There, a single hard pull stalls the wing before it exceeds the design load limit. <strong>A lighter airplane has a lower V<sub>A</sub></strong> because it stalls at a lower speed. At a given speed the wing can make the same maximum lift at either weight, and that lift divided by less weight is a higher load factor. Slowing down brings the point where the wing stalls back in line with the load limit. In the 172S, V<sub>A</sub> drops from 105 KIAS at 2,550 lb to 90 KIAS at 1,900 lb. <span class="src">PHAK 5 · AFH 5 · C172S POH 2</span></p>`,
      kdr: { k: "In a coordinated level turn, more bank takes more lift to support the same weight.", d: "Compare coordinated level turns at 80 and 120 kt in a 45° bank. Which changes, turn radius or load factor?", r: "Pulling harder to hold altitude raises stall speed. The wings-level figure can mislead you.", codes: ["PA.V.A.K2d", "PA.V.A.K2c", "PA.V.A.K2e"] } },
    { id: "fly", label: "Flying it · AFH 10 · ACS PA.V.A", title: "Flying a steep turn",
      body: `<p>Choose a safe practice altitude with your instructor. Clear the area, choose a heading and pick a distant landmark on it. Use the manufacturer’s recommended entry speed. If none is published, choose a speed at or below V<sub>A</sub> for today’s weight. <span class="src">ACS PA.V.A · AFH 10</span></p>
<p>Roll smoothly into a coordinated <strong>45° bank</strong>. Start adding back pressure and power as bank builds, generally <strong>before 30°</strong>. Back pressure helps hold altitude. Power offsets the extra induced drag.</p>
<p>Compare <strong>both the nose and the wings</strong> to the horizon. Scan for traffic and glance inside to check altitude, bank, speed and coordination. From the left seat, notice how much of the cowling you see against the horizon in each direction. <span class="src">AFH 10</span></p>`,
      viz: { type: "worked", opts: { example: "fl9/fly" } },
      body2: `<p>Estimate the rollout lead at half the bank angle. At 45° of bank, that’s about 22° early. For a target of 090°, try starting near 068° in a right turn or 112° in a left turn. Adjust for your roll rate. Ease out the extra back pressure, power and any trim you added as the wings level. Otherwise you may climb. <span class="src">AFH 10</span></p>
<p>On the private pilot test, fly a coordinated 360° turn each way as directed. Aim for the entry altitude and airspeed, within ±100 ft and ±10 kt. Hold about 45° of bank within ±5° and finish within ±10° of your entry heading. <span class="src">FAA-S-ACS-6C PA.V.A</span></p>`,
      kdr: { k: "Heading keeps changing during rollout. Half the bank angle gives a first estimate of rollout lead.", d: "On a heading sketch, mark a 22° lead for a right turn to 180°. Check for 158°.", r: "A slower rollout needs more lead. Waiting until the nose reaches the landmark risks an overshoot.", codes: ["PA.V.A.S1", "PA.V.A.S2", "PA.V.A.S3", "PA.V.A.S4", "PA.V.A.S5", "PA.V.A.K1", "PA.V.A.K2a", "PA.V.A.R1"] } },
    { id: "risk", label: "Hazards · AFH 10", title: "Steep turn hazards",
      body: `<p>An airplane can keep rolling into the turn even after you center the ailerons. The outside wing travels farther each second and can make more lift. Check this <strong>overbanking tendency</strong> with a small amount of opposite aileron as needed. Keep the slip/skid ball centered with coordinated rudder. <span class="src">AFH 10 · PHAK 5</span></p>
<p>If the nose drops slightly and the bank creeps up at normal speed, reduce the bank to bring more lift upright. Correct pitch and power smoothly. Pulling hard while banked can tighten the turn and increase the load.</p>`,
      viz: { type: "worked", opts: { example: "fl9/risk" } },
      body2: `<p><strong>Buffet or a stall warning?</strong> Reduce angle of attack immediately. Control yaw and follow your airplane’s recovery procedure, even if the airspeed looks high.</p>
<p><strong>Speed rising rapidly in a steep, nose-low turn?</strong> A spiral dive can build a dangerous load. The FAA’s general sequence is to reduce power to idle, relieve the load toward 1 g, roll level with coordinated controls and then ease the nose up. Restore climb power as speed stabilizes for the climb. Use your airplane’s procedure and review the cues with your instructor. <span class="src">AFH 5 · Figs 5-10, 5-18</span></p>
<p>Avoid steep turns near the ground. Skidding a turn with rudder to catch a missed centerline can set up a spin. If traffic, a distraction or loss of orientation takes your attention away, discontinue the exercise. Recheck altitude and clear the area again before restarting.</p>`,
      kdr: { k: "Even at high airspeed, a stall warning calls for an immediate reduction in angle of attack.", d: "In a steep turn, what happens to the nose and airspeed as a spiral dive develops?", r: "Pulling hard in a steep spiral can tighten the turn and overload the airplane.", codes: ["PA.V.A.K2b", "PA.V.A.R3", "PA.V.A.R2", "PA.V.A.R5", "PA.V.A.R4"] } },
  ],
  prep: {
    expect: ["Clearing turns, then a steep turn in each direction.", "Compare the sight picture in each direction with your instructor.", "Practice holding altitude, bank and airspeed while scanning for traffic."],
    chairfly: ["Name a distant landmark. Plan the entry speed and clear the area.", "Roll toward 45°. When do back pressure and power start to come in?", "Call your rollout lead in each direction. As the wings level, what needs to come back out?"],
    mistakes: ["Losing altitude because back pressure came too late.", "Climbing on rollout because you kept pulling.", "Letting the bank creep past 50°."],
    debrief: ["Did you stay within ±100 ft?", "Where did you start the rollout?", "Which direction was harder, and why?"],
  },
};

export const reasoning = {
  "forces": {
    question: "At 45° in a level turn, why do you need both back pressure and power?",
    why: "You need more total lift because the wing is tilted. Back pressure raises angle of attack to make that lift. Induced drag rises too. Extra power helps keep the same speed.",
    change: "Hold bank and altitude but fly faster. What happens to the circle?",
    answer: "It grows. The sideways force still supplies the same acceleration, but the airplane covers more distance and turns fewer degrees each second.",
    find: "lift components,induced drag,rate of turn,turn radius,turn speed,steep turn altitude loss,maintain altitude in a steep turn,vertical lift",
    source: "PHAK 5 · AFH 10",
  },
  "fly": {
    question: "You’ve started rolling out of a steep turn, bringing the wings back to level. The heading keeps changing. Did you start the rollout too late?",
    why: "The turn continues as long as some of your lift is still pulling you sideways. Judge the rollout by where the nose stops when the wings are level. Use a distant landmark to see how much turn is left.",
    change: "You plan to finish a right turn on 090° with a slower rollout than usual. Should you start leveling the wings earlier or later?",
    answer: "Earlier. A slow rollout leaves more time in the bank. An estimate based on half the bank angle is a starting point.",
    find: "roll out,rollout lead,landmark,heading,opposite direction,steep turn rollout,roll out of a steep turn",
    source: "AFH 10 · ACS PA.V.A",
  },
  "risk": {
    question: "You’re 80 ft low in a steep turn. Before you pull harder, what can the nose position and the airspeed trend tell you?",
    why: "Airspeed falling toward a stall and airspeed building in a spiral call for different responses. A hard pull can stall a loaded wing. In a steepening dive it can tighten the turn and add a dangerous load. Cross-check bank, pitch, airspeed and stall cues before chasing altitude.",
    change: "You see a normal cruise speed but get a stall warning as you pull. Is there time to hold the altitude first?",
    answer: "No. Respond immediately to the warning by reducing angle of attack. Recover per the aircraft procedure. An airspeed value alone cannot rule out a stall.",
    find: "spiral dive,buffet,stall warning,sudden altitude loss",
    source: "AFH 5, 10",
  },
};
