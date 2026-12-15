// Stability (PHAK 12): give a parcel of air a push up to 3,000 ft, then let go. It cools at its adiabatic rate (3 °C per
// 1,000 ft dry, about 1.5 °C saturated); the air around it cools at the environmental lapse rate you set. Warmer than its
// surroundings, it keeps rising (unstable); colder, it sinks back (stable). Continuous loop, on screen only, 30 fps cap.
import { slider, chips, row, sceneClock } from "./base.js?v=47afdaca80";
import { pxScene, T, L, C, INK, GRAY, r1 } from "./kit.js?v=47afdaca80";
import { selectedInk as GOLD } from "./wire-palette.js?v=47afdaca80";
import { reduced } from "../core/util.js?v=47afdaca80";

const T0 = 20, HMAX = 10000, HPUSH = 3000, CYC = 7;
export function mount(host) {
  let env = 3.5, sat = false;
  const S = pxScene(host, { cls: "parcel", heading: true, corners: { tl: "Lift a parcel of air", tr: "PHAK 12" } }, draw);
  const clock = sceneClock(S.F);
  function reset() {
    clock.seconds = 0;
    S.redraw();
  }
  chips(row(S.F.ctrl), [["dry", "Dry parcel · 3 °C"], ["sat", "Saturated · ~1.5 °C"]], "dry", (v) => { sat = v === "sat"; reset(); }, { label: "Parcel" });
  slider(row(S.F.ctrl), { label: "Air cools", min: -1, max: 4, step: 0.5, value: env, fmt: (x) => `${x} °C/1k ft`, oninput: (x) => { env = x; reset(); } });

  function draw(g, W, H, top) {
    const ph = W < 520, gp = sat ? 1.5 : 3, d = env - gp;
    const st = d > 0.01 ? "unstable" : d < -0.01 ? "stable" : "neutral";
    const x0 = ph ? 48 : 72, x1 = W - (ph ? 19 : 30), y0 = H - 54, y1 = top + 36;
    const X = (temp) => x0 + (temp + 20) / 52 * (x1 - x0), Y = (h) => y0 - (h / HMAX) * (y0 - y1);
    const te = (h) => T0 - env * h / 1000, tp = (h) => T0 - gp * h / 1000;
    const air = { stroke: INK, w: 1.8 }, parcel = { stroke: GOLD, w: 1.8, dash: "5 4" };
    const label = { size: ph ? 11 : 12, fill: GRAY, mono: false };
    // Keep text clear of the plot, including at the highest and lowest lapse rates.
    L(g, x0, top + 6, x0 + 24, top + 6, air);
    T(g, x0 + 30, top + 10, ph ? "Air" : "Surrounding air", { ...label, fill: INK });
    L(g, x1 - 70, top + 6, x1 - 46, top + 6, parcel);
    T(g, x1, top + 10, "Parcel", { ...label, anchor: "end", fill: GOLD });
    for (let hh = 0; hh <= HMAX; hh += 2000) {
      T(g, x0 - 8, Y(hh) + 4, (ph && hh ? hh / 1000 + "k" : hh.toLocaleString()) + " ft", { ...label, anchor: "end" });
      L(g, x0, Y(hh), x1, Y(hh), { stroke: GRAY, w: 1, op: hh ? 0.22 : 0.5 });
    }
    for (const tt of [-20, -10, 0, 10, 20, 30]) {
      T(g, X(tt), y0 + 18, tt + " °C", { ...label, anchor: "middle" });
    }
    L(g, X(te(0)), y0, X(te(HMAX)), y1, air);
    L(g, X(tp(0)), y0, X(tp(HMAX)), y1, parcel);
    const link = L(g, 0, 0, 0, 0, { stroke: GRAY, w: 1.2, dash: "2 3" });
    const ambient = C(g, 0, 0, 3.5, { fill: INK });
    const marker = C(g, 0, 0, ph ? 7 : 9, { fill: "rgba(255,207,88,.25)", stroke: GOLD, sw: 2 });
    const phase = T(g, 14, H - 12, "Lifting", { ...label, fill: INK }).firstChild;
    const reading = T(g, W - 14, H - 12, "Same temperature", { ...label, anchor: "end", weight: 600, fill: GOLD }).firstChild;
    const free = (f) => st === "unstable" ? HPUSH + (HMAX - HPUSH) * Math.min(1, f * f * (0.6 + d * 0.6)) :
      st === "stable" ? HPUSH * Math.pow(1 - Math.min(1, f * (0.8 - d * 0.25)), 2) : HPUSH;

    // Push for two seconds, release for four, then hold for one. A static
    // figure shows the result after release, rather than both markers at zero.
    clock.update = (t) => {
      const tc = t % CYC;
      const h = tc < 2 ? HPUSH * (tc / 2) ** 2 * (3 - tc) : free(Math.min(1, (tc - 2) / 4));
      const x = r1(X(tp(h))), y = r1(Y(h)), a = r1(X(te(h))), delta = tp(h) - te(h);
      link.setAttribute("x1", a);
      link.setAttribute("x2", x);
      link.setAttribute("transform", `translate(0 ${y})`);
      ambient.setAttribute("transform", `translate(${a} ${y})`);
      marker.setAttribute("transform", `translate(${x} ${y})`);
      const state = tc < 2 ? "Lifting" : "After release";
      const diff = Math.abs(delta) < 0.05 ? "Same temperature" : `${Math.abs(delta).toFixed(1)} °C ${delta > 0 ? "warmer" : "colder"}`;
      if (phase.data !== state) phase.data = state;
      if (reading.data !== diff) reading.data = diff;
    };
    clock.update(reduced() ? 3.6 : clock.seconds);
    const big = st === "unstable" ? "Unstable: it keeps rising" : st === "stable" ? "Stable: it sinks back" : "Neutral: it stays put";
    S.F.caption(`Air ${env < 0 ? "warms " + -env : "cools " + env} °C/1,000 ft · parcel ${gp} °C`, big);
    S.F.explain(`A rising parcel expands and cools: 3 °C per 1,000 ft while dry, more slowly (1.1–2.8 °C) once saturated, because condensing water releases heat. If the air around it cools faster than the parcel, the parcel stays warmer and lighter and keeps rising: <strong>unstable</strong>, with cumulus, showers and bumps. If the air cools more slowly, or warms with height (an <strong>inversion</strong>), the parcel ends up colder and sinks back: <strong>stable</strong>, with stratus, haze and smooth air. <span class="src">PHAK 12</span>`);
  }
  return { destroy() { S.F.destroy(); } };
}
