export default {
  sections: [
    { id: "what", label: "Slips · AFH 9", title: "Slips compared with a crab",
      body: `<p>In an intentional <strong>slip</strong> you lower one wing with aileron and apply opposite rudder. The airplane moves partly sideways through the air, so air meets the side of the fuselage and drag rises sharply.</p>
<ul><li>A [[sideslip]] cancels crosswind drift. The nose stays aligned with the runway and the upwind main wheel touches first, as in <a href="/lesson/fl8/xwind">crosswind landings</a>.</li>
<li>A <strong>forward slip</strong> loses altitude. The nose yaws away from the ground track while the airplane keeps moving along it.</li>
<li>A <strong>crab</strong> also points the nose off the track, but the wings are level and flight is coordinated. <span class="src">AFH 9</span></li></ul>`,
      viz: { type: "slip", opts: { mode: "crab" } },
      body2: `<p><strong>When to use a forward slip:</strong> to lose excess altitude without gaining speed, especially in a forced landing, over obstacles into a confined area, or when flaps are inoperative or not installed. <span class="src">AFH 9</span></p>
<p>On the private pilot test, touch down on the specified point or within 400 ft beyond it, aligned with the centerline and with no sideways drift. Touching down short misses the standard. <span class="src">ACS PA.IV.M.S8</span></p>`,
      kdr: { k: "A crab angles the nose into the crosswind. A landing sideslip lines it up with the runway.", d: "In a landing sideslip with wind from the right, which main wheel touches first? What changes if the wind comes from the left?", r: "You can track the centerline in a crab and still touch down crooked, loading the landing gear sideways.", codes: ["PA.IV.M.K3", "PA.IV.M.K4", "PA.IV.M.S7", "PA.IV.M.R8"] } },
    { id: "fwd", label: "Forward slip · AFH 9", title: "Flying a forward slip",
      body: `<p>Lowering the nose alone builds speed. A <strong>forward slip</strong> adds drag, so you descend more steeply at the same airspeed.</p>
<ol><li>Reduce power to idle.</li>
<li>Lower one wing with aileron and apply opposite rudder together. In a crosswind, lower the upwind wing.</li>
<li>Keep the original ground track along the centerline.</li>
<li>Control airspeed with pitch and sink rate with bank. Steeper bank gives a steeper descent.</li></ol>
<p>Available rudder sets the limit. Once you hold full rudder, more bank starts a turn. <span class="src">AFH 9</span></p>`,
      body2: `<p><strong>In some airplanes</strong> the angled airflow disturbs the pitot tube and static ports, so indicated airspeed can read high or low. Judge speed by pitch attitude, airflow sound and control feel as well.</p>
<p><strong>Recover</strong> by leveling the wings and releasing rudder at the same time while returning to the normal glide attitude. Releasing rudder abruptly swings the nose around and builds excess speed. In a crosswind, transition straight into a sideslip: with wind from the right, keep the right wing low and hold left rudder. <span class="src">AFH 9</span></p>`,
      viz: { type: "slip", opts: { mode: "fwd" } },
      kdr: { k: "Extra drag in a forward slip lets the airplane descend more steeply without gaining airspeed.", d: "You’ve finished a forward slip and regained the normal glidepath. Name three things to check before continuing toward touchdown.", r: "Angled airflow can distort the airspeed reading. Chasing the needle alone can leave you too fast or too slow.", codes: ["PA.IV.M.K1", "PA.IV.M.S8", "PA.IV.M.R7"] } },
    { id: "risk", label: "Limits · POH 4", title: "Slip limitations and risks",
      body: `<p><strong>Flaps.</strong> The 172S NAV III handbook describes possible slight elevator oscillation in steep slips with more than 20° of flap. The older round-gauge handbook says to avoid such slips. For strong crosswinds this handbook calls for the minimum flap setting needed for field length and favors the wing-low technique. <span class="src">C172S POH 4</span></p>
<p><strong>Fuel.</strong> With a quarter tank or less, a prolonged slip can move fuel away from a tank outlet and interrupt flow to the engine. The Nav III 172S handbook sets these rules.</p>
<ul><li>Keep the fuel selector on BOTH for takeoff, climb, landing and any slip or skid longer than 30 seconds.</li>
<li>With one tank dry, limit any slip or skid to 30 seconds.</li>
<li>Use LEFT or RIGHT in level flight only. With a quarter tank or less on either one, prolonged uncoordinated flight is prohibited. The systems section puts that limit at 30 seconds too.</li></ul>
<p>The test standards name three slip risks: interrupted fuel flow, tail stalls with flaps extended, and airspeed control. Other airplanes have their own limits, listed in their handbooks. <span class="src">172SIMAUS-03 §§2, 7 · AFH 9 · ACS PA.IV.M.R7</span></p>
<p><strong>Slips and skids.</strong> A planned slip on final is controlled. Using extra inside rudder to tighten an overshot turn is a skid, the setup for the <a href="/lesson/fl3/spin">stall and spin</a> you studied earlier. <span class="src">AFH 5, 9</span></p>`,
      body2: `<p>Plan the slip before you need it, with a touchdown area that suits the wind, surface and obstacles. Carrying extra power replaces some of the energy lost to drag and flattens the descent. If the approach is rushed or unstable, go around. <span class="src">AFH 9</span></p>`,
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
    why: "The needle may be wrong. Crossflow disturbs the pitot tube and static ports, so reacting to the whole change could leave you too fast or too slow. Cross-check attitude, sound and control feel.",
    change: "You’re back on the glidepath with a crosswind from the left. Which correction will you keep for touchdown?",
    answer: "Keep the left wing low with right rudder to align the nose. That sideslip stops drift through touchdown.",
    find: "forward slip, pitot error, recovery, slip limit, neutral rudder",
    source: "AFH 9",
  },
  "risk": {
    question: "Why might a steep forward slip with full flaps work in one trainer and cause trouble in another?",
    why: "Designs differ in where fuel is picked up, where the pressure ports sit and how air flows around the tail. Each handbook lists its own flap guidance and fuel limits for slips.",
    change: "Your airplane allows forward slips. On short final you’re high, fast and unsure whether the runway is clear. Would you slip to save the approach?",
    answer: "Approval describes aircraft capability. It can’t restore traffic awareness or create recovery room. Go around and keep clear of the other traffic.",
    find: "flap limits, tail stall, fuel flow, 172S elevator oscillation, unstable approach",
    source: "AFH 9 · C172S POH 4 · ACS PA.IV.M.R7",
  },
};
