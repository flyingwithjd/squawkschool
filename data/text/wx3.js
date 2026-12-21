export default {
  sections: [
    { id: "shear", label: "Low-level wind shear · PHAK 12", title: "Low-level wind shear",
      body: `<p>You see airspeed climb on final without adding power. Then it falls. A sudden change in wind over a short distance can do both. This is <strong>wind shear</strong>. Low on approach or departure you have little height to recover.</p>
<p>Watch for fronts, convective activity and strong winds above a low-level temperature inversion. A <strong>microburst</strong> can send air down at 6,000 feet per minute. The column is usually less than a mile across aloft, but outflow near the ground can span about 2½ miles. <span class="src">PHAK Ch 12 · AIM 7-1-24</span></p>`,
      viz: { type: "worked", opts: { example: "wx3/shear" } },
      body2: `<p>Along one path through the outflow, a headwind gain can be followed by a downdraft and a rapid shift to tailwind. Watch for blowing dust or rain that evaporates before reaching the surface. A dry runway can still be in danger.</p>
<p>Stay away from suspected microbursts. An individual burst seldom lasts longer than 15 minutes after reaching the ground, but another can follow. Use current warnings, reports and observations. A timer cannot tell you when it’s safe. <span class="src">AIM 7-1-24</span></p>`,
      kdr: { k: "Windshear and microbursts.", d: "Recognize and avoid conditions for wind shear.", r: "Windshear on approach and departure.", codes: ["PA.I.C.K3b", "PA.I.C.K3h", "PA.III.B.R3"] } },
    { id: "mech", label: "Obstructions · PHAK 12 · AFH 9", title: "Mechanical turbulence from obstructions",
      body: `<p>Hangars, trees, bluffs and terrain break up the wind into gusts that change quickly in direction and speed, worst near the runway on landing. On the downwind side of a ridge the air follows the terrain down and becomes increasingly turbulent. <span class="src">PHAK Ch 12</span></p>
<p><strong>How big is the gust?</strong> The gust factor is the peak wind minus the steady wind. At 12 gusting 20 kt the difference is 8 kt. The half-gust technique would add 4 kt to a normal 65 KIAS approach for a target of 69 KIAS. <span class="src">AFH 9</span></p>
<p>Follow the airplane’s guidance. Check the crosswind too. Carrying extra speed can use up the runway, and a speed adjustment cannot make severe shear safe.</p>`,
      viz: { type: "worked", opts: { example: "wx3/mech" } },
      kdr: { k: "Turbulence; gusty wind technique.", d: "Adjust approach speed for gusts.", r: "Loss of control near the ground.", codes: ["PA.I.C.K3g", "PA.IV.B.S7"] } },
    { id: "wake", label: "Wake turbulence · AIM 7-4", title: "Wake turbulence",
      body: `<p>Every wing makes two counter-rotating vortices, from rotation to touchdown. They are strongest behind an airplane that is <strong>heavy, clean and slow</strong>, and they sink several hundred feet per minute. The usual hazard is a roll that can exceed your aileron authority. <span class="src">AIM 7-4-2 to 7-4-4</span></p>
<p>Pick a situation in the diagram. Notice where the vortices begin and end, then trace where the wind could carry them.</p>
<p><strong>Which vortex might stay on the runway?</strong> Seen from behind a landing aircraft, the left vortex tends to move left near the surface. A light wind from the left pushes it back toward the runway. The right vortex travels with the wind and may drift toward a parallel runway. If you cannot assure separation, ask for more space or wait. <span class="src">PHAK 14 · AIM 7-4</span></p>`,
      viz: { type: "wake", opts: { mode: "land" } },
      kdr: { k: "Wake turbulence avoidance.", d: "Plan a path that stays above a larger airplane's wake.", r: "Wake encounters close to the ground.", codes: ["PA.II.F.R3", "PA.III.B.R3"] } },
    { id: "scn", label: "Flight decisions", title: "Air you can’t see",
      body: `<p>Look for clues to wind shear and wake before committing to the runway.</p>`,
      viz: { type: "scenario", opts: { set: "wx3" } },
      kdr: { k: "Wind shear and wake decisions.", d: "Recognize a microburst and avoid wake.", r: "Low-altitude wind shear and wake encounters.", codes: ["PA.III.B.R3", "PA.VII.A.R4"] } },
  ],
};
