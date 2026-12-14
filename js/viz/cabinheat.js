// Cabin heat · 172S Nav III §3, 7 and FAA PHAK 7, 17
import { ALARM, cleanCabin, airControls, airStep, coNote } from "./cabin-co.js?v=125d15fa20";
import { pxScene, T, L, P, C, R, INK, GRAY, DIM, ACC } from "./kit.js?v=125d15fa20";
import { anim, COL } from "./dial.js?v=125d15fa20";
export function mount(host) {
  const cabin=cleanCabin();
  const S = pxScene(host, { cls: "tall cabinheat", corners: { tl: "Cabin heat", tr: "POH 3, 7" } }, draw);
  const tell=airControls(S.F,cabin,upd);
  const A = anim(S.F, dt=>{
    const changing=airStep(cabin,dt);
    S.redraw();
    return changing;
  });
  function upd() { S.redraw(); A.kick(); }
  function draw(g, W, H, top) {
    const {heat,crack,air}=cabin;
    const ppm=Math.round(cabin.ppm);
    const wide = W >= 600, x0 = wide ? 30 : 12, w = W - 2 * x0, y = top + (wide ? 70 : 50), bh = wide ? 56 : 48, gap = w / 4;
    const box = (i, a, b, on, col) => { const x = x0 + i * gap + 4, bw = gap - (wide ? 30 : 14); R(g, x, y, bw, bh, { rx: 6, stroke: on ? col : DIM, sw: 1.5, fill: "#141416" }); T(g, x + bw / 2, y + bh / 2 - 2, a, { size: 11, anchor: "middle", fill: on ? INK : GRAY }); if (b) T(g, x + bw / 2, y + bh / 2 + 13, b, { size: 11, anchor: "middle", fill: GRAY }); return x + bw; };
    const hot = COL.yellow, bad = crack && heat;
    const e0 = box(0, "OUTSIDE", "AIR", true, ACC), e1 = box(1, "MUFFLER", "SHROUD", heat, bad ? COL.red : hot), e2 = box(2, wide ? "CABIN HEAT" : "HEAT", heat ? "OPEN" : "SHUT", heat, bad ? COL.red : hot), e3 = box(3, "CABIN", "", true, ACC);
    [[e0, 1, heat], [e1, 2, heat], [e2, 3, heat]].forEach(([xa, i, on]) => L(g, xa + 2, y + bh / 2, x0 + i * gap + 2, y + bh / 2, { stroke: on ? (bad && i > 1 ? COL.red : i > 1 ? hot : ACC) : DIM, w: on ? 3 : 1.2, arrow: on }));
    // exhaust pipe through the shroud, with an optional crack
    const mx = x0 + gap + 4, mw = gap - (wide ? 30 : 14); L(g, mx + 6, y + bh + 14, mx + mw - 6, y + bh + 14, { stroke: GRAY, w: 6 }); T(g, mx + mw / 2, y + bh + 36, "exhaust", { size: 11, anchor: "middle", fill: GRAY });
    if (crack) { P(g, `M${mx + mw / 2 - 6},${y + bh + 10} l4,4 l-3,3 l5,4`, { stroke: COL.red, w: 2 }); }
    if (bad) { for (let i = 0; i < 2; i++) { const x = x0 + (i + 2) * gap - 13; C(g, x, y + bh / 2 - 12, 3, { fill: COL.red }); C(g, x - 7, y + bh / 2 - 18, 2.5, { fill: COL.red }); } for (let i = 0; i < 3; i++) C(g, x0 + 3 * gap + 18 + i * 10, y + bh - 10 - (i % 2) * 5, 2.5, { fill: COL.red }); }
    // fresh air and defrost
    const cx = x0 + 3 * gap + 4, cw = gap - (wide ? 30 : 14);
    L(g, cx + cw / 2, y - 36, cx + cw / 2, y - 4, { stroke: air ? ACC : DIM, w: air ? 3 : 1.2, arrow: air }); T(g, wide ? cx + cw / 2 : cx + cw, y - 42, air ? "fresh air" : "cabin air closed", { size: 11, anchor: wide ? "middle" : "end", fill: air ? ACC : GRAY });
    L(g, cx + cw / 2, y + bh + 4, cx + cw / 2, y + bh + 30, { stroke: heat ? hot : DIM, w: heat ? 2 : 1, arrow: heat }); T(g, cx + cw / 2, y + bh + 44, "defroster", { size: 11, anchor: "middle", fill: GRAY });
    // CO detector
    const dy = y + bh + 74, alarm = ppm >= ALARM, dw = Math.min(w, 300);
    R(g, x0, dy, dw, 60, { rx: 8, fill: "#0A0A0B", stroke: alarm ? COL.red : GRAY, sw: 1.4 });
    T(g, x0 + 12, dy + 20, "CO DETECTOR", { size: 11, fill: GRAY }); T(g, x0 + 12, dy + 46, `${Math.round(ppm)} ppm`, { size: 18, weight: 700, fill: alarm ? COL.red : INK, mono: false });
    if (alarm) T(g, x0 + dw - 12, dy + 46, "CO LVL HIGH", { size: 12, weight: 700, anchor: "end", fill: COL.red });
    T(g, x0 + dw + 14, dy + 46, wide ? `alarm at ${ALARM} ppm` : "", { size: 11, fill: GRAY });
    tell();
  }
  S.F.explain(`<details><summary>About this detector</summary><p>${coNote} <span class="src">172SPHBUS-04 § 3, 7 · PHAK 7, 17</span></p></details>`);
  upd();
  return { destroy: () => { A.stop(); S.F.destroy(); } };
}
