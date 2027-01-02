export default {
  sections: [
    { id: "what", label: "Slips · AFH 9", title: "How a slip differs from a crab",
      body: `<p>Start with the view from above. The dashed blue line shows your path over the ground. The arrow ahead of the propeller shows where the nose points. Now check the view from behind. Which wing is lower?</p>
<p>In an intentional <strong>slip</strong> you use opposite aileron and rudder inputs. Air meets the side of the fuselage, increasing drag.</p>
<p>A [[sideslip]] on landing lets you move through the air toward the low wing just enough to cancel drift. The nose stays aligned with the runway. In a <strong>forward slip</strong> you yaw the nose away from the ground track to steepen the descent. In a <strong>crab</strong> the nose also points away from the track, but the wings are level and the airplane flies coordinated. <span class="src">AFH 9</span></p>`,
      viz: { type: "slip", opts: { mode: "crab" } },
      body2: `<p><strong>Where do the wheels meet the ground?</strong> For the private pilot forward slip task, touch down on the specified point or up to 400 ft beyond it. Use the proper pitch attitude, over and aligned with the centerline or landing path, with no sideways drift. A landing 50 ft short still misses that window. Go around if the landing is unsafe. <span class="src">ACS PA.IV.M.S8</span></p>`,
      kdr: { k: "A crab angles the nose into the crosswind. A landing sideslip lines it up with the runway.", d: "In a landing sideslip with wind from the right, which main wheel touches first? What changes if the wind comes from the left?", r: "You can track the centerline in a crab and still touch down crooked, loading the landing gear sideways.", codes: ["PA.IV.M.K3", "PA.IV.M.K4", "PA.IV.M.S7", "PA.IV.M.R8"] } },
    { id: "fwd", label: "Forward slip · AFH 9", title: "Managing height in a forward slip",
      body: `<p>Your instructor has planned a high approach to a clear runway so you can practice losing height. Lowering the nose alone can build speed. In an approved <strong>forward slip</strong>, extra drag lets you descend more steeply at the same airspeed. Agree on where to recover and when to go around before you start.</p>
<p>In the FAA demonstration, reduce power to idle. In a crosswind, lower the upwind wing and use opposite rudder to point the nose away from the ground track. Keep tracking the centerline. Use pitch to manage speed and bank to adjust descent rate. If you run out of rudder, more bank starts a turn. <span class="src">AFH 9</span></p>`,
      body2: `<p><strong>In some airplanes</strong> the angled airflow changes pressures at the pitot tube and static ports. The indicated airspeed can be misleading in either direction. Cross-check the pitch picture, sound and feel you learned with your instructor.</p>
<p>Recover smoothly. Reduce bank and rudder together as you return to the normal glide attitude. With wind from the right, keep enough right bank to stop drift and enough left rudder to align the nose for touchdown. Recheck speed, alignment, drift and room to land. <span class="src">AFH 9</span></p>`,
      viz: { type: "slip", opts: { mode: "fwd" } },
      kdr: { k: "Extra drag in a forward slip lets the airplane descend more steeply without gaining airspeed.", d: "You’ve finished a forward slip and regained the normal glidepath. Name three things to check before continuing toward touchdown.", r: "Angled airflow can distort the airspeed reading. Chasing the needle alone can leave you too fast or too slow.", codes: ["PA.IV.M.K1", "PA.IV.M.S8", "PA.IV.M.R7"] } },
    { id: "risk", label: "Limits · POH 4", title: "Slip limits in the POH",
      body: `<p><strong>Check the exact airplane.</strong> The 172S NAV III handbook describes possible slight elevator oscillation in steep slips with more than 20° of flap. Airspeed, slip angle and loading matter. For strong crosswinds this handbook calls for the minimum flap setting needed for field length and favors the wing-low technique. <span class="src">C172S POH 4</span></p>
<p><strong>Why check the fuel?</strong> With a quarter tank or less, a prolonged slip can move fuel away from a tank outlet and interrupt flow to the engine. The Nav III 172S handbook sets these rules.</p>
<ul><li>Keep the fuel selector on BOTH for takeoff, climb, landing and any slip or skid longer than 30 seconds.</li>
<li>With one tank dry, limit any slip or skid to 30 seconds.</li>
<li>Use LEFT or RIGHT in level flight only. With a quarter tank or less on either one, prolonged uncoordinated flight is prohibited. The systems section puts that limit at 30 seconds too.</li></ul>
<p>Other airplanes have their own fuel and flap limits. Review those, along with tailplane stall risk and airspeed errors, with your instructor. <span class="src">172SIMAUS-03 §§2, 7 · AFH 9 · ACS PA.IV.M.R7</span></p>
<p><strong>Slip or skid?</strong> A planned slip can still stall. Trying to tighten an overshot turn with extra inside rudder is a skid. A stall with that yaw can lead to a spin. Keep turns coordinated and go around if the approach gets away from you. <span class="src">AFH 5, 9</span></p>`,
      body2: `<p><strong>Choose the runway first.</strong> Check wind, surface, distance, obstacles and the touchdown area against aircraft performance and your skills. For a forward slip with wind from the left, lower the left wing and use right rudder to hold the ground track. Reverse the controls for wind from the right. Extra power works against the descent by replacing some of the energy lost to drag. Go around for an unsafe runway, wake turbulence, wind shear or a rushed approach. Keep scanning for traffic. <span class="src">AFH 9</span></p>`,
      viz: { type: "worked", opts: { example: "fl5/risk" } },
      kdr: { k: "A prolonged slip can uncover a tank outlet and interrupt fuel flow even with fuel still aboard.", d: "In this Nav III 172S, why might flap setting matter to the elevator during a steep slip?", r: "Extra inside rudder to salvage an overshoot can cause a skid. A stall in that skid can lead to a spin.", codes: ["PA.IV.M.R7", "PA.IV.M.R9", "PA.IV.M.R1", "PA.IV.M.R2", "PA.IV.M.R3", "PA.IV.M.R4", "PA.IV.M.R6"] } },
  ],
  prep: {
    expect: ["Forward slips at altitude, then on final from a high approach.", "Sideslips down the runway centerline at low altitude.", "Recovery to a normal landing attitude before touchdown."],
    chairfly: ["Describe the power, attitude and cross-control inputs you briefed with your instructor.", "Rehearse a smooth recovery in calm air, then one that retains the crosswind correction.", "Picture how the runway should look when aligned and free of drift."],
    mistakes: ["Letting the nose drop and speed build.", "Slipping the wrong way for the crosswind.", "Recovering late and touching down sideways."],
    debrief: ["What told you there was room to increase the slip or time to recover?", "Did airspeed read strangely in the slip?", "Where did you touch down relative to your point?"],
  },
};

export const reasoning = {
  "what": {
    question: "The airplane is tracking the centerline, but its nose points off to one side. How would you tell a crab from a forward slip?",
    why: "Look at the wings and rudder. In a steady crab the wings are level and the nose points into the wind. In a forward slip one wing is low and you use opposite rudder. The air hits the side of the fuselage, so the extra drag lets you descend more steeply.",
    change: "You’re high on a practice approach in calm air. Which maneuver can still help you lose height, a crab or a forward slip?",
    answer: "A planned forward slip can still add drag. There is no longer any wind drift to cancel with a crab.",
    find: "crab, sideslip, forward slip, ground track, drag",
    source: "AFH 9",
  },
  "fwd": {
    question: "Why could chasing the airspeed needle in a slip make the approach worse?",
    why: "Crossflow can change pressure at the pitot tube and static ports. Reacting as if the whole indication were a speed change could put you too fast or too slow. Cross-check the attitude, sound and control feel learned with your instructor.",
    change: "You’re back on the glidepath with a crosswind from the left. Which correction will you keep for touchdown?",
    answer: "Recover smoothly and retain the needed wind correction. In the wing-low method, the left wing stays low with right rudder as needed for alignment. Reassess speed, drift and the landing plan.",
    find: "forward slip, pitot error, recovery, slip limit, neutral rudder",
    source: "AFH 9",
  },
  "risk": {
    question: "Why might a steep forward slip with full flaps work in one trainer and cause trouble in another?",
    why: "Fuel pickups, pressure ports and airflow around the tail can all differ. Check the specific handbook for flap guidance, fuel restrictions and slip limitations, then brief the maneuver and recovery with your instructor.",
    change: "Your airplane allows forward slips. On short final you’re high, fast and unsure whether the runway is clear. Would you slip to save the approach?",
    answer: "Approval describes aircraft capability. It can’t restore traffic awareness or create recovery room. Go around and keep clear of the other traffic.",
    find: "flap limits, tail stall, fuel flow, 172S elevator oscillation, unstable approach",
    source: "AFH 9 · C172S POH 4 · ACS PA.IV.M.R7",
  },
};
