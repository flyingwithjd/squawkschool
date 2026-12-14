// Taxiway and holding position markings (AIM 2-3-4, 2-3-5, 2-3-6; FAA hot spots). Plan view, schematic, not to scale.
// Tap a marking; switch between taxiing out and exiting the runway to see which side of the hold line you are on.
import { frame, chips, row, svg, isolate, tween, drawOn, ACC, FAINT, FAINT2, INK } from "./base.js?v=95fd0e4f1e";
import { s } from "../core/util.js?v=95fd0e4f1e";
import { T, topPlane } from "./shapes.js?v=95fd0e4f1e";
import { zoomer } from "./zoom.js?v=95fd0e4f1e";
const Y = "#f2cf60", TX = 800, TW = 46, RY = 170, RH = 80, HOLD = 330;
const INFO = {
  center: ["Taxiway centerline", "Keep the nosewheel on it", "A continuous yellow line. Keep the airplane centered over it. Being on the centerline does <b>not</b> guarantee wingtip clearance from other aircraft or objects. <span class=\"src\">AIM 2-3-4</span>"],
  enh: ["Enhanced centerline", "Runway ahead", "Yellow dashes on both sides of the centerline for up to 150 ft before a runway holding position marking. A warning that a hold line is coming. <span class=\"src\">AIM 2-3-4</span>"],
  hold: ["Runway holding position", "Hold on the solid side", "Four yellow lines, two solid and two dashed, across the taxiway. The solid lines are always on the side where you hold. At a towered airport, do not cross without an ATC clearance. At a nontowered airport, make sure you have adequate separation from other aircraft, vehicles and people before crossing. <span class=\"src\">AIM 2-3-5</span>"],
  ils: ["ILS critical area hold", "Hold here when told", "Two solid yellow lines joined by pairs of lines, like a ladder. When ATC says \"hold short of the ILS critical area,\" stop so no part of the airplane is beyond it. You are not clear of the critical area until every part of the airplane has crossed it. <span class=\"src\">AIM 2-3-5</span>"],
  twy: ["Taxiway/taxiway hold", "Hold when told", "A single dashed yellow line across the taxiway. Where ATC holds aircraft short of an intersecting taxiway. When told \"hold short of taxiway B,\" stop so no part of the airplane extends beyond it. <span class=\"src\">AIM 2-3-5</span>"],
  edge: ["Edge: continuous double", "Do not cross", "A continuous double yellow line marks a taxiway edge where the shoulder or adjoining pavement is not for aircraft. <span class=\"src\">AIM 2-3-4</span>"],
  edged: ["Edge: dashed double", "Adjoining pavement usable", "A dashed double yellow line marks a taxiway edge where the adjoining pavement, such as a run-up pad or apron, is intended for aircraft. <span class=\"src\">AIM 2-3-4</span>"],
  nmb: ["Nonmovement area boundary", "Ramp vs. movement area", "A solid yellow line on the nonmovement side and a dashed one on the movement side. At a towered airport, ATC controls you only on the movement side. <span class=\"src\">AIM 2-3-6</span>"],
  sps: ["Surface-painted signs", "Red: holding. Black: location", "A red sign with white numbers, left of the centerline, marks a holding position (here, runway 9-27). A black sign with a yellow letter, right of the centerline, tells you which taxiway you are on. <span class=\"src\">AIM 2-3-4</span>"],
  hs: ["Hot spot", "Heightened attention", "A location on an airport movement area with a history or potential risk of collision or runway incursion, where pilots and drivers need extra attention. Hot spots are shown on the airport diagram as circles or ellipses labeled HS 1, HS 2 and so on, and described in the Chart Supplement. This airport is fictional. <span class=\"src\">FAA Runway Safety: Hot Spots; Chart Supplement</span>"],
};
// Zoom boxes [centerX, centerY, width] (16:9): each fills the picture with that marking and its nearby labels.
const BOX = { center: [650, 700, 700], enh: [TX, HOLD + 60, 380], hold: [TX, HOLD - 15, 420], ils: [TX, 607, 380], twy: [620, 700, 420], edge: [TX - 20, 450, 700], edged: [TX - TW - 60, 495, 420], nmb: [TX + TW + 150, 730, 600], sps: [TX, HOLD + 153, 300], hs: [700, 700, 500] };
const WALK = { out: [TX, HOLD - 5, 480], exit: [TX, HOLD - 5, 480] };
export function mount(host) {
  const F = frame(host, { heading:true, cls: "capin hm", corners: { tl: "Taxiway markings", tr: "AIM 2-3-4 to 2-3-6" } });
  const el = svg(F.stage, "0 0 1600 900"); const g = s("g", {}, el), G = {}, mk = (k) => (G[k] = s("g", { class: "tap", role: "button", tabindex: 0, "aria-label": INFO[k][0] }, g));
  const L = (p, x1, y1, x2, y2, dash, w = 4) => s("line", { x1, y1, x2, y2, stroke: Y, "stroke-width": w, "data-ink": Y, ...(dash ? { "stroke-dasharray": dash } : {}) }, p);
  const hit = (p, x, y, w, h) => s("rect", { x, y, width: w, height: h, fill: "transparent" }, p);
  const key = s("g", { class: "plan-key", "pointer-events": "none" }, g);
  const label = (x, y, text, anchor = "start") => T(key, x, y, text, { sans: true, op: .95, weight: 500, anchor }).setAttribute("class", "plan-label");
  // runway
  s("rect", { x: 20, y: RY - RH, width: 1560, height: RH * 2, fill: "#344459", stroke: FAINT2, "stroke-width": 2 }, g);
  for (let x = 60; x < 1560; x += 110) s("line", { x1: x, y1: RY, x2: x + 60, y2: RY, stroke: "#e2ebf5", "stroke-width": 4 }, g);
  // Keep the overview labels independent of the zoomable markings.
  const pavement = { fill: "#26394c", stroke: FAINT, "stroke-width": 1.5 };
  s("rect", { x: TX - TW, y: RY + RH, width: TW * 2, height: 900 - RY - RH, ...pavement }, g);
  s("rect", { x: 560, y: 440, width: TX - TW - 560, height: 110, ...pavement }, g);
  s("rect", { x: 100, y: 660, width: TX - TW - 100, height: 80, ...pavement }, g);
  s("rect", { x: TX + TW, y: 560, width: 700, height: 340, ...pavement }, g);
  g.append(key);
  label(44, 64, "Runway 9–27");
  label(712, 336, "Hold short", "end");
  label(712, 510, "Run-up", "end");
  label(114, 622, "Taxiway B");
  label(929, 475, "Taxiway A");
  s("line", { x1: 853, x2: 912, y1: 460, y2: 460, stroke: FAINT2, "stroke-width": 3 }, key);
  label(1200, 725, "Ramp", "middle");
  label(1200, 784, "Nonmovement", "middle");
  label(562, 612, "HS 1");
  // markings
  let p = mk("center"); L(p, TX, RY + RH, TX, 900, null, 4); L(p, TX - TW, 700, 100, 700, null, 4); hit(p, TX - 14, HOLD + 110, 28, 520);
  p = mk("enh"); for (const dx of [-12, 12]) L(p, TX + dx, HOLD + 12, TX + dx, HOLD + 110, "14 10", 3); hit(p, TX - 24, HOLD + 10, 48, 100);
  p = mk("hold"); [HOLD - 30, HOLD - 20].forEach((y) => L(p, TX - TW, y, TX + TW, y, "10 8", 4)); [HOLD - 8, HOLD + 2].forEach((y) => L(p, TX - TW, y, TX + TW, y, null, 4)); hit(p, TX - TW, HOLD - 40, TW * 2, 50);
  p = mk("ils"); [600, 614].forEach((y) => L(p, TX - TW, y, TX + TW, y, null, 3)); for (let x = TX - TW + 8; x < TX + TW; x += 22) { L(p, x, 600, x, 614, null, 3); L(p, x + 5, 600, x + 5, 614, null, 3); } hit(p, TX - TW, 590, TW * 2, 34);
  p = mk("twy"); L(p, 620, 660, 620, 740, "10 8", 4); hit(p, 604, 660, 32, 80);
  p = mk("edge"); for (const dx of [0, 7]) { L(p, TX + TW - dx, RY + RH, TX + TW - dx, 560, null, 2.5); L(p, TX - TW + dx, RY + RH, TX - TW + dx, 440, null, 2.5); L(p, TX - TW + dx, 550, TX - TW + dx, 660, null, 2.5); } hit(p, TX + TW - 16, 300, 26, 250);
  p = mk("edged"); for (const dx of [0, 7]) L(p, TX - TW + dx, 440, TX - TW + dx, 550, "10 8", 2.5); hit(p, TX - TW - 12, 440, 26, 110);
  p = mk("nmb"); L(p, TX + TW + 12, 560, TX + TW + 12, 900, null, 3); L(p, TX + TW + 4, 560, TX + TW + 4, 900, "10 8", 3); hit(p, TX + TW - 4, 600, 30, 300);
  p = mk("sps"); s("rect", { x: TX - 40, y: HOLD + 130, width: 34, height: 46, fill: "rgba(190,40,40,.55)", stroke: "none", "data-ink": "none", "data-fillink": "rgba(190,40,40,.55)" }, p); s("rect", { x: TX + 6, y: HOLD + 130, width: 34, height: 46, fill: "rgba(20,20,20,1)", stroke: Y, "stroke-width": 2, "data-ink": Y }, p);
  T(p, TX - 23, HOLD + 159, "9-27", { anchor: "middle", size: 9, op: 0.95, sans: true, weight: 700 }); T(p, TX + 23, HOLD + 162, "A", { anchor: "middle", size: 20, op: 0.9, fill: "#e8c547", sans: true, weight: 700 });
  p = mk("hs"); s("ellipse", { cx: TX - 70, cy: 700, rx: 150, ry: 80, fill: "none", stroke: FAINT2, "stroke-width": 2.5, "stroke-dasharray": "3 9", "data-ink": FAINT2 }, p);
  // airplane
  const plane = topPlane(g, { stroke: INK, w: 22 }); plane.setAttribute("opacity", 0.8);
  let where = "out", focus = null, stopPlane = null; const Z = zoomer(el, "0 0 1600 900", { onchange: (z) => { el.classList.toggle("mark-zoom", z); back.classList.toggle("show", z); } });
  const planeAt = (y, rot) => plane.setAttribute("transform", `translate(${TX} ${y}) ${rot ? "rotate(180) " : ""}scale(.075)`);
  const restY = () => (where === "out" ? HOLD + 52 : HOLD - 66);
  for (const [k, gg] of Object.entries(G)) { gg.addEventListener("click", () => pick(k)); gg.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && pick(k)); }
  // controls: markings (tap to zoom), then a separate "walk through it" pair. One focus at a time.
  const C = chips(row(F.ctrl, "Markings · tap to zoom in"), Object.keys(INFO).map((k) => [k, INFO[k][0]]), null, (k) => pick(k), { toggle: true, label: "Markings" });
  const wr = row(F.ctrl, "Walk through it"); const wrap = document.createElement("div"); wrap.className = "walk-row"; wrap.setAttribute("role", "group"); wrap.setAttribute("aria-label", "Walk through it"); wr.append(wrap);
  const W = {}; for (const [v, t] of [["out", "Taxi to the runway"], ["exit", "Exit the runway"]]) { const b = document.createElement("button"); b.type = "button"; b.className = "walk"; b.setAttribute("aria-pressed", "false"); b.dataset.v = v;
    b.innerHTML = `<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2 1 L11 6 L2 11 Z" fill="currentColor"/></svg><span>${t}</span>`; b.addEventListener("click", () => walk(v)); wrap.append(b); W[v] = b; }
  const back = document.createElement("button"); back.type = "button"; back.className = "zoom-back"; back.textContent = "Full view"; back.setAttribute("aria-label", "Zoom out to the full view"); back.addEventListener("click", () => full()); F.stage.append(back);
  function mark(k) { focus = k; C.set(INFO[k] ? k : null); for (const [v, b] of Object.entries(W)) { const on = v === k; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); } }
  function full() { stopPlane && stopPlane(); mark(null); isolate(G, null, { draw: false }); where = "out"; planeAt(restY()); plane.setAttribute("opacity", 0.8); Z.reset(); intro(); }
  function intro() { F.caption("Hold markings", "Tap a marking to zoom in"); F.explain("Pick a marking below and the picture zooms to it, so you can read it. Or walk through taxiing out to the runway, or leaving it. Tap the same marking again, or Full view, to zoom out."); }
  function text(k) { let x = INFO[k][2]; return x; }
  function pick(k) { if (k == null || k === focus) return full(); stopPlane && stopPlane(); mark(k); isolate(G, k); Z.to(BOX[k]); F.caption(INFO[k][0], INFO[k][1]); F.explain(text(k)); }
  function walk(v) { if (v === focus) return full(); stopPlane && stopPlane(); where = v; mark(v); isolate(G, "hold"); Z.to(WALK[v]); const y1 = restY(), y0 = v === "out" ? y1 + 110 : y1 - 110, rot = v === "exit";
    planeAt(y0, rot); stopPlane = tween({ y: y0 }, { y: y1 }, 1400, (o) => planeAt(o.y, rot), () => { stopPlane = null; });
    F.caption(v === "out" ? "Taxiing to the runway" : "Exiting the runway", v === "out" ? "Solid lines on your side: stop" : "Dashed lines on your side: you are clear");
    F.explain(INFO.hold[2] + (v === "out" ? " <b>You are on the solid side: stop before the lines</b> unless cleared (towered) or the way is clear (nontowered)." : " <b>You are on the dashed side, leaving the runway:</b> you are not clear of the runway until every part of the airplane has crossed the holding position marking. Do not stop on the lines. <span class=\"src\">AIM 2-3-5</span>")); }
  planeAt(restY()); intro();
  return { destroy: () => { stopPlane && stopPlane(); F.destroy(); } };
}
