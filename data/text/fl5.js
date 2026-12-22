export default {
  sections: [
    { id: "what", label: "Slips · AFH 9", title: "What a slip is",
      body: `<p>Look down the fuselage, then follow the path over the ground. In an intentional <strong>slip</strong> you use opposite aileron and rudder inputs. Air strikes the airplane at an angle. The fuselage presents more area to the airflow, which increases drag.</p>
<p>A [[sideslip]] on landing lets you move through the air toward the low wing just enough to cancel drift. The nose stays aligned with the runway. In a <strong>forward slip</strong> you yaw the nose away from the ground track to steepen the descent. In a <strong>crab</strong> the nose also points away from the track, but the wings are level and the airplane flies coordinated. <span class="src">AFH 9</span></p>`,
      viz: { type: "slip", opts: { mode: "crab" } },
      body2: `<p><strong>Where do the wheels meet the ground?</strong> For the private pilot forward slip task, touch down on the specified point or up to 400 ft beyond it. Use the proper pitch attitude, over and aligned with the centerline or landing path, with no sideways drift. A landing 50 ft short still misses that window. Go around if the landing is unsafe. <span class="src">ACS PA.IV.M.S8</span></p>`,
      kdr: { k: "When and why to slip; wind correction.", d: "Correlate crosswind with slip direction.", r: "Touchdown with the axis misaligned.", codes: ["PA.IV.M.K3", "PA.IV.M.K4", "PA.IV.M.S7", "PA.IV.M.R8"] } },
    { id: "fwd", label: "Forward slip · AFH 9", title: "Managing height in a forward slip",
      body: `<p>You have a clear runway and more height than the planned glide path needs. Simply lowering the nose trades that height for speed. An approved <strong>forward slip</strong> lets drag absorb more of the energy. Plan the recovery with your instructor before you start.</p>
<p>For a demonstration to lose height, power is normally reduced to idle. Lower the upwind wing and use opposite rudder to yaw the nose while keeping the ground track. Use pitch to manage speed. If you run out of rudder, more bank starts a turn. Full rudder is a boundary, never a target. <span class="src">AFH 9</span></p>`,
      body2: `<p><strong>In some airplanes</strong> the angled airflow changes pressures at the pitot tube and static ports. The indicated airspeed can be misleading in either direction. Cross-check the pitch picture, sound and feel you learned with your instructor.</p>
<p>Recover smoothly. Reduce bank and rudder together while restoring the normal glide attitude. In a crosswind, keep the correction you need for a landing sideslip. Recheck speed, alignment, drift and room to land. <span class="src">AFH 9</span></p>`,
      viz: { type: "slip", opts: { mode: "fwd" } },
      kdr: { k: "Energy management in a slip.", d: "Touch down on the point or up to 400 ft beyond, aligned and without drift.", r: "Fuel flowage, tail stalls with flaps, airspeed control.", codes: ["PA.IV.M.K1", "PA.IV.M.S8", "PA.IV.M.R7"] } },
    { id: "risk", label: "Limits · POH 4", title: "Slip limits in the POH",
      body: `<p><strong>Check the exact airplane.</strong> The 172S NAV III handbook describes possible slight elevator oscillation in steep slips with more than 20° of flap. Airspeed, slip angle and loading matter. For strong crosswinds this handbook calls for the minimum flap setting needed for field length and favors the wing-low technique. <span class="src">C172S POH 4</span></p>
<p>In some airplanes a prolonged slip can interrupt fuel flow. Check quantity and time restrictions, flap guidance, possible tailplane stall risk and airspeed errors before you plan a slip. Don’t assume the 172S example applies to a different aircraft. <span class="src">AFH 9 · ACS PA.IV.M.R7</span></p>
<p><strong>Slip or skid?</strong> A planned slip can still stall. Trying to tighten an overshot turn with extra inside rudder is a skid. A stall with that yaw can lead to a spin. Keep turns coordinated and go around if the approach gets away from you. <span class="src">AFH 5, 9</span></p>`,
      body2: `<p><strong>Choose the runway first.</strong> Check wind, surface, distance, obstacles and the touchdown area against aircraft performance and your skills. A forward slip can increase descent without a large gain in speed. It won’t fix an unsafe runway, wake, wind shear or a rushed approach. Maintain the traffic scan and go around early if you can’t return to a controlled landing. <span class="src">AFH 9</span></p>`,
      viz: { type: "worked", opts: { example: "fl5/risk" } },
      kdr: { k: "POH limitations for slips.", d: "Follow aircraft-specific guidance.", r: "Unstable approach.", codes: ["PA.IV.M.R7", "PA.IV.M.R9", "PA.IV.M.R1", "PA.IV.M.R2", "PA.IV.M.R3", "PA.IV.M.R4", "PA.IV.M.R6"] } },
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
    question: "Why can a crab and a forward slip look alike on the map?",
    why: "Both can show the nose off the ground track. In the crab you fly coordinated into the wind. In the forward slip the lowered wing and opposite rudder put the fuselage at an angle to the airflow and add drag.",
    change: "The wind becomes calm. Which maneuver can still help lose height?",
    answer: "A planned forward slip can still add drag. There is no longer any wind drift to cancel with a crab.",
    find: "crab, sideslip, forward slip, ground track, drag",
    source: "AFH 9",
  },
  "fwd": {
    question: "Why could chasing the airspeed needle in a slip make the approach worse?",
    why: "Crossflow can change pressure at the pitot tube and static ports. Reacting as if the whole indication were a speed change could put you too fast or too slow. Cross-check the attitude, sound and control feel learned with your instructor.",
    change: "The glide path is right again but there is a crosswind from the left. Should you automatically neutralize everything?",
    answer: "Recover smoothly and retain the needed wind correction. In the wing-low method, the left wing stays low with right rudder as needed for alignment. Reassess speed, drift and the landing plan.",
    find: "forward slip, pitot error, recovery, slip limit, neutral rudder",
    source: "AFH 9",
  },
  "risk": {
    question: "Why might the same slip work in one trainer and cause trouble in another?",
    why: "Fuel pickups, pressure ports and airflow around the tail can all differ. Check the specific handbook for flap guidance, fuel restrictions and slip limitations, then brief the maneuver and recovery with your instructor.",
    change: "Your aircraft allows the maneuver but you’re high, fast and uncertain whether the runway is clear. What changed?",
    answer: "Approval describes aircraft capability. It can’t restore traffic awareness or create recovery room. Go around and keep clear of the other traffic.",
    find: "flap limits, tail stall, fuel flow, 172S elevator oscillation, unstable approach",
    source: "AFH 9 · C172S POH 4 · ACS PA.IV.M.R7",
  },
};
