// Wind around a high and a low, Northern Hemisphere, top view (PHAK 12). Aloft, Coriolis balances the pressure force and
// the wind blows along the isobars: clockwise around a high, counterclockwise around a low. Near the surface, friction slows
// it, so it crosses the isobars: spiraling out of the high and into the low. Continuous animation, on screen only, 30 fps cap.
import { chips, row, sceneClock } from "./base.js?v=b94f0f3eeb";
import { pxScene, T, C, P, GRAY, r1 } from "./kit.js?v=b94f0f3eeb";
import { selectedInk as GOLD } from "./wire-palette.js?v=b94f0f3eeb";

export function mount(host) {
  let mode = "sfc";
  const S = pxScene(host, { cls: "circ", heading: true, corners: { tl: "N. Hemisphere · top view", tr: "PHAK 12" } }, draw);
  const clock = sceneClock(S.F);
  chips(row(S.F.ctrl), [["aloft", "Aloft: above friction"], ["sfc", "Near the surface"]], mode, (v) => { mode = v || mode; S.redraw(); }, { label: "Level" });

  function draw(g, W, H, top) {
    const ph = W < 520, cy = (top + H) / 2 - 7, R = Math.min(W * 0.213, (H - top) / 2 - 30);
    const sfc = mode === "sfc", marks = [];
    for (const dir of [1, -1]) {
      const high = dir === 1, cx = W * (high ? 0.26 : 0.74);
      const label = { size: ph ? 11 : 13, anchor: "middle", mono: false };
      T(g, cx, cy - R - 9, high ? "High pressure" : "Low pressure", { ...label, fill: GRAY });
      T(g, cx, cy + (ph ? 6 : 9), high ? "H" : "L", { ...label, size: ph ? 18 : 26, weight: 700 });
      T(g, cx, cy + R + 20, high ? (sfc ? "Clockwise, out" : "Clockwise") : (sfc ? "Counterclockwise, in" : "Counterclockwise"), label);

      // Follow the same paths in reverse at a low. The tangent includes the
      // change of radius at the surface, so arrows actually cross the rings.
      const rings = [0.4, 0.68, 0.96];
      for (const r of rings) C(g, cx, cy, R * r, { stroke: GRAY, sw: 1, op: sfc ? 0.4 : 0.72, dash: sfc ? "3 4" : null });
      for (let lane = 0; lane < (sfc ? 4 : 3); lane++) {
        const angle = lane * Math.PI / 2, sweep = sfc ? 2 : 2 * Math.PI;
        const point = (u) => {
          const r = sfc ? 0.31 + 0.69 * u : rings[lane], a = angle + sweep * u;
          const bearing = a + Math.atan2(r * sweep, sfc ? 0.69 : 0) + (high ? 0 : Math.PI);
          return [r1(cx + Math.cos(a) * R * r), r1(cy + Math.sin(a) * R * r), r1(bearing * 180 / Math.PI)];
        };
        if (sfc) {
          const path = Array.from({ length: 29 }, (_, k) => point(k / 28).slice(0, 2).join(","));
          P(g, "M" + path.join(" L"), { stroke: GOLD, w: 1.2, op: 0.58 });
        }
        const n = sfc ? 2 : 3 + lane;
        for (let k = 0; k < n; k++) {
          const mark = P(g, ph ? "M-4 -3 L0 0 L-4 3" : "M-6 -5 L0 0 L-6 5", { stroke: GOLD, w: ph ? 2 : 2.5 });
          marks.push((t) => {
            const phase = (k + 0.5) / n + dir * t * (sfc ? 0.26 : 0.08);
            const [x, y, rot] = point(phase - Math.floor(phase));
            mark.setAttribute("transform", `translate(${x} ${y}) rotate(${rot})`);
          });
        }
      }
    }
    clock.update = (t) => { for (const move of marks) move(t); };
    clock.update(clock.seconds);
    S.F.caption(sfc ? "Friction slows the wind near the ground" : "Above the friction layer", sfc ? "Wind crosses the isobars toward the low" : "Wind blows along the isobars");
    S.F.explain(`Air is pushed from high pressure toward low, and the Earth's rotation (the Coriolis force) deflects it to the right in the Northern Hemisphere. ${sfc ? "Within about 2,000 ft of the ground, friction slows the wind, Coriolis weakens, and the wind angles across the isobars: out of the high and into the low. Converging air in a low rises, which is why lows bring clouds and weather; air sinking out of a high brings fair skies." : "Above about 2,000 ft the two forces balance and the wind flows parallel to the isobars, clockwise around a high and counterclockwise around a low. Closer isobars mean stronger wind."} <span class="src">PHAK 12</span>`);
  }
  return { destroy() { S.F.destroy(); } };
}
