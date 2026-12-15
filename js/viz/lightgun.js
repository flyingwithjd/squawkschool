// ATC light gun signals (AIM 4-3-13; 14 CFR 91.125). Pick where you are, tap a signal, read its meaning.
import { frame, chips, svg, loop, FAINT, FAINT2, INK } from "./base.js?v=47afdaca80";
import { s, reduced } from "../core/util.js?v=47afdaca80";
import { T, sidePlane } from "./shapes.js?v=47afdaca80";
const COL = { g: "#39D98A", r: "#FF4D4D", w: "#FFF7E0" };
const SIG = {
  sg: ["Steady green", ["g"], "steady", "Cleared for takeoff", "Cleared to land"],
  fg: ["Flashing green", ["g"], "flash", "Cleared to taxi", "Return for landing (to be followed by steady green at the proper time)"],
  sr: ["Steady red", ["r"], "steady", "Stop", "Give way to other aircraft and continue circling"],
  fr: ["Flashing red", ["r"], "flash", "Taxi clear of the runway in use", "Airport unsafe, do not land"],
  fw: ["Flashing white", ["w"], "flash", "Return to starting point on airport", "Not applicable"],
  rg: ["Alternating red and green", ["r", "g"], "alt", "Exercise extreme caution", "Exercise extreme caution"],
};
import { responsive, vb } from "./phone.js?v=47afdaca80";
export const mount = responsive(build);
function build(host, opts, P, saved) {
  const F = frame(host, { cls: P ? "capin" : "", corners: { tl: "Light gun signals", tr: "AIM 4-3-13" } });
  const el = svg(F.stage, vb(F, P, [0, 0, 1600, 900], [250, 72, 1150, 830])), fs = P ? 38 : 14; const g = s("g", {}, el);
  // The tower and pavement stay still. Aircraft position and beam angle
  // change together, with the signal retaining its instructional color.
  const wire=(d,fill="none",stroke="#89a2bd",w=3)=>s("path",{d,fill,stroke,"stroke-width":w,"stroke-linejoin":"round"},g);
  wire("M265 760 H1390 M280 798 H1080 M300 810 H1060","none","#465c76");
  wire("M1182 760 L1207 388 H1313 L1338 760Z","#182839");
  wire("M1224 760 L1238 388 M1296 760 L1282 388 M1199 510 H1321 M1189 655 H1331","none","#49647e");
  wire("M1172 356 H1348 L1312 405 H1208Z M1160 266 H1360 L1346 285 H1174Z","#30455b");
  wire("M1159 285 H1361 L1336 357 H1184Z","#0a1522");
  wire("M1216 285 L1226 357 M1260 285 V357 M1304 285 L1294 357 M1150 363 H1370 M1252 266 V190 M1290 266 V228 M1234 215 H1270");
  T(g,1260,826,"tower",{anchor:"middle",size:P?36:21,op:.85});
  const beam=s("path",{fill:COL.g,opacity:.08},g);
  const plane=sidePlane(g,{stroke:INK,w:7});
  const you=T(g,535,0,"",{anchor:"middle",size:P?36:21,op:.9});
  const lamp = s("circle", { cx: 1190, cy: 320, r: 26, fill: COL.g }, g), halo = s("circle", { cx: 1190, cy: 320, r: 80, fill: COL.g, opacity: 0.2, filter: "url(#gw2)" }, g);
  let where = saved.where ?? opts.where ?? "ground", k = saved.k ?? "sg";
  const paint = (c, o) => { [lamp, halo, beam].forEach((e) => e.setAttribute("fill", COL[c])); lamp.setAttribute("opacity", o); halo.setAttribute("opacity", 0.25 * o); beam.setAttribute("opacity", 0.1 * o); };
  const run = loop(F, (now) => { const [, cols, kind] = SIG[k]; if (kind === "steady") paint(cols[0], 1); else if (kind === "flash") paint(cols[0], Math.floor(now / 450) % 2 ? 1 : 0.05); else paint(cols[Math.floor(now / 700) % 2], 1); });
  function show() { const [name, cols, , gnd, air] = SIG[k]; if (reduced()) paint(cols[0], 1); const m = where === "ground" ? gnd : air;
    const taxi=where==="ground", y=taxi?693:340;
    plane.setAttribute("transform",`translate(535 ${y}) scale(-.7 .7)`);
    beam.setAttribute("d",`M1190 320 L495 ${y-144} L495 ${y+62} Z`);
    you.setAttribute("y",taxi?540:500);
    you.textContent=taxi?"YOU · TAXIING":"YOU · IN THE PATTERN";
    F.caption(name + (where === "ground" ? " · on the ground" : " · in flight"), m);
    F.explain(`In daylight, acknowledge tower transmissions or light signals by moving the ailerons or rudder; at night, blink the landing or navigation lights. A light signal can only approve or disapprove what you seem to be about to do. If the radio fails after leaving the parking area, watch the tower for light signals and keep monitoring the tower frequency. <span class="src">AIM 4-3-13</span>`); }
  chips(F.ctrl, [["ground", "On the ground"], ["air", "In flight"]], where, (v) => { where = v; show(); }, { label: "Where you are" });
  chips(F.ctrl, Object.entries(SIG).map(([id, v]) => [id, v[0]]), k, (v) => { k = v; show(); }, { label: "Signal" });
  show(); run.start();
  return { snapshot: () => ({ where, k }), destroy: () => F.destroy() };
}
