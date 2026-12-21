export default {
  sections: [
    { id: "da", label: "Density altitude · PHAK 4", title: "Density altitude",
      body: `<p>[[Density altitude]] is [[pressure altitude]] corrected for nonstandard temperature. High elevation, low pressure, high temperature and high humidity all raise it. Standard is 15 °C at sea level, decreasing about 2 °C per 1,000 ft. Water vapor is lighter than dry air, so humid air is a little less dense. <span class="src">PHAK Ch 4</span></p>`,
      viz: { type: "densalt" },
      kdr: { k: "Atmospheric conditions and performance.", d: "Compute density altitude.", r: "Hot, high and heavy.", codes: ["PA.I.F.K2a", "PA.IV.A.K1"] } },
    { id: "eff", label: "Performance · PHAK 11; POH 5", title: "Density altitude and performance",
      body: `<p>At high density altitude this normally aspirated engine makes less power and the propeller less thrust, and the wing needs more true airspeed for the same indicated airspeed. You rotate at the same indicated speed but at a higher groundspeed, so the takeoff roll is longer and the climb is weaker. <span class="src">PHAK Ch 11</span></p>
<p>Check the POH Section 5 charts for the actual pressure altitude and temperature, then apply the wind and surface notes. Lean as the POH directs for high elevations.</p>
<p><strong>Will you outclimb the ridge?</strong> A steady 500 ft/min climb at 60 kt groundspeed gains 500 ft per nautical mile. With a tailwind giving 75 kt over the ground you cover 1.25 NM per minute and gain only 400 ft per mile. That’s your [[climb gradient]]. Check terrain along your route and leave room for downdrafts and a turn away. <span class="src">PHAK 11</span></p>
<p><strong>Climb rate answers a clock question.</strong> At 480 feet per minute you gain 480 feet in a minute. At a groundspeed of 90 knots, that minute covers 1.5 nautical miles, so you gain 320 feet per mile. At 120 knots over the ground you gain only 240 feet per mile. A tailwind can erase terrain clearance without changing what the vertical speed indicator shows.</p><p>For a real obstacle include distance used to lift off, acceleration, turns, downdrafts and margin. Confirm the actual climb. A constant-rate drawing is an estimate. <span class="src">PHAK 11</span></p>`,
      viz: [{ type: "perf" }, { type: "experiment", opts: { id: "gradient" } }],
      kdr: { k: "Takeoff and landing performance.", d: "Use the POH charts.", r: "Calculated vs actual performance.", codes: ["PA.I.F.K1", "PA.I.F.R3"] } },
  ],
};
