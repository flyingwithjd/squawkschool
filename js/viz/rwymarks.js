// Runway markings by runway type (AIM 2-3-3, TBL 2-3-1; AC 150/5340-1M). Pick a runway type, then tap a marking.
// Plan view, approach from the left. Lengths along the runway are roughly to scale; width is exaggerated for legibility.
import { frame, chips, row, svg, isolate, ACC, FAINT, FAINT2, INK } from "./base.js?v=c4c21baf9d";
import { s } from "../core/util.js?v=c4c21baf9d";
import { T } from "./shapes.js?v=c4c21baf9d";
const K = 0.36, X0 = 360, CY = 360, HW = 120; // px per ft, threshold x, centerline y, half-width px
const fx = (ft) => X0 + ft * K;
const W = "#e2ebf5", Y = "#f2cf60";
const INFO = {
  desig: ["Designation", "Magnetic heading ÷ 10", "The whole number nearest one-tenth of the magnetic azimuth, read from the approach direction. L, C, R tell parallels apart. White, like every runway marking. <span class=\"src\">AIM 2-3-3</span>"],
  center: ["Centerline", "Line up on it", "Uniformly spaced stripes and gaps that identify the center of the runway and give alignment guidance for takeoff and landing. <span class=\"src\">AIM 2-3-3</span>"],
  thresh: ["Threshold", "Start of landing distance", "In the width-coded layout, count the stripes on both sides together. Eight stripes can also be a fixed pattern, so use the published width when planning. <span class=\"src\">AIM 2-3-3, TBL 2-3-2</span>"],
  aim: ["Aiming point", "About 1,000 ft in", "Two broad white stripes, one each side of the centerline, approximately 1,000 feet from the landing threshold: a visual aiming point. On a visual runway, required only on runways 4,000 ft or longer used by jets. <span class=\"src\">AIM 2-3-3, TBL 2-3-1</span>"],
  tdz: ["Touchdown zone", "Coded in 500-ft steps", "Groups of one, two and three bars in pairs about the centerline, coded to give distance in 500-foot increments. Precision instrument runways only. <span class=\"src\">AIM 2-3-3; AC 150/5340-1M 2.7</span>"],
  side: ["Side stripes", "The runway edge", "Continuous white stripes on each side delineate the edges and contrast the runway with the shoulders. Precision instrument runways. <span class=\"src\">AIM 2-3-3</span>"],
  disp: ["Displaced threshold", "Not for landing, this direction", "A threshold placed somewhere other than the start of the runway. The area behind it (white arrows on the centerline) is usable for takeoff in either direction and for landing rollout from the opposite direction. It is not for touching down from this direction. <span class=\"src\">AIM 2-3-3</span>"],
  bar: ["Threshold bar", "Landing starts here", "A 10-ft-wide white bar across the runway at a displaced threshold, preceded by white arrowheads. Plan your touchdown beyond it. <span class=\"src\">AIM 2-3-3</span>"],
  demarc: ["Demarcation bar", "Yellow: not runway", "A 3-ft yellow bar separating a runway with a displaced threshold from a blast pad, stopway or taxiway that precedes it. Yellow because it is not on the runway. <span class=\"src\">AIM 2-3-3</span>"],
  chev: ["Chevrons", "Unusable pavement", "Yellow chevrons mark pavement aligned with the runway that is unusable for landing, takeoff and taxiing, such as a blast pad or stopway. <span class=\"src\">AIM 2-3-3</span>"],
};
// The same eight stripes can mean two different things (AIM 2-3-3).
const layouts = [["4", "60 ft"], ["6", "75 ft"], ["8", "100 ft"], ["12", "150 ft"], ["16", "200 ft"], ["fixed", "Check chart"]];
const ORDER = ["desig", "center", "thresh", "aim", "tdz", "side", "disp", "bar", "demarc", "chev"];
const HAS = { visual: ["desig", "center"], nonprec: ["desig", "center", "thresh", "aim"], prec: ["desig", "center", "thresh", "aim", "tdz", "side"], disp: ["chev", "demarc", "disp", "bar", "desig", "center", "thresh", "aim"] };
import { responsive } from "./phone.js?v=c4c21baf9d";
import { zoomer } from "./zoom.js?v=c4c21baf9d";
export const mount = responsive(build);
function build(host, opts, PH, saved) {
  const F = frame(host, { cls: PH ? "rwy-plan zb capin" : "rwy-plan", corners: { tl: PH ? "Runway markings" : "Runway markings · plan view", tr: PH ? "AIM 2-3-3" : "AIM 2-3-3 · AC 150/5340-1M" } });
  const el = svg(F.stage, "0 0 1600 900"); const root = s("g", {}, el);
  const Z = PH ? zoomer(el, "0 0 1600 900", { onchange: (z) => { el.classList.toggle("mark-zoom", z); back.classList.toggle("show", z); } }) : null; let back = null;
  if (PH) { back = document.createElement("button"); back.type = "button"; back.className = "zoom-back"; back.textContent = "Full view"; back.setAttribute("aria-label", "Zoom out to the full view"); back.addEventListener("click", () => { Z.reset(); elChips.set(null); sel = null; isolate(groups, null); intro(); }); F.stage.append(back); }
  let type = saved.type ?? opts.type ?? "prec", sel = null, groups = {}, elChips;
  const pattern = row(F.ctrl, "Threshold stripes");
  const count = document.createElement("select");
  count.setAttribute("aria-label", "Threshold stripes");
  for (const [id] of layouts) count.add(new Option(id === "fixed" ? "8 · Fixed pattern" : id + " · Width coded", id));
  count.value = saved.count ?? "12";
  pattern.append(count);
  count.addEventListener("change", () => {
    if (sel !== "thresh") return;
    stripes(groups.thresh);
    isolate(groups, sel, { draw: false });
    describe();
  });
  // Preserve the scale of the drawing and the focus position while comparing.
  function stripes(group) {
    group.replaceChildren();
    const n = count.value === "fixed" ? 4 : Number(count.value) / 2;
    const step = (HW - 20) / n, width = step * .56;
    for (const dir of [-1, 1]) for (let i=0; i<n; i++) {
      rect(group, fx(20), CY + dir * (14 + width / 2 + i * step) - width / 2, 150 * K, width);
    }
  }
  const rect = (g, x, y, w, hh, fill = W) => s("rect", { x, y, width: w, height: hh, fill, stroke: fill === "none" ? INK : "none", "data-ink": "none", "data-fillink": fill, "stroke-width": 1 }, g);
  function build() {
    root.innerHTML = ""; groups = {}; const has = HAS[type], D = type === "disp" ? 420 : 0; // displaced: threshold moved D ft
    const start = type === "disp" ? fx(-D) : X0;
    const key = s("g", { class: "plan-key", "pointer-events": "none" }, root);
    s("rect", { x: start, y: CY - HW, width: 1590 - start, height: HW * 2, fill: "#344459", stroke: FAINT2, "stroke-width": 2 }, root);
    T(key, 48, 168, "Approach →", { size: PH ? 49 : 25, op: .95 });
    T(key, 1552, 168, "Runway continues →", { size: PH ? 43 : 23, anchor: "end", op: .8 });
    const G = (k) => (groups[k] = s("g", { class: "tap", role: "button", tabindex: 0, "aria-label": INFO[k][0] }, root));
    const thrX = X0; // landing threshold x (displaced or not, landing starts at X0)
    if (has.includes("chev")) { const g = G("chev"); s("rect", { x: 10, y: CY - HW, width: start - 10, height: HW * 2, fill: "#223143", stroke: FAINT, "stroke-width": 1.5 }, g);
      for (let i = 0; i < 3; i++) { const x = start - 182 + i * 60; s("path", { d: `M${x},${CY - HW + 10} L${x + 50},${CY} L${x},${CY + HW - 10}`, fill: "none", stroke: Y, "stroke-width": 9, "data-ink": Y }, g); }
      T(key, 36, CY + HW + 76, "Blast pad", { size: PH ? 46 : 24, op: .95, fill: Y }); }
    if (has.includes("demarc")) { const g = G("demarc"); s("line", { x1: start, y1: CY - HW, x2: start, y2: CY + HW, stroke: Y, "stroke-width": 6, "data-ink": Y }, g); }
    if (has.includes("disp")) { const g = G("disp");
      for (let x = start + 30; x < thrX - 110; x += 90) s("path", { d: `M${x},${CY} L${x + 60},${CY} M${x + 44},${CY - 12} L${x + 60},${CY} L${x + 44},${CY + 12}`, fill: "none", stroke: W, "stroke-width": 5, "data-ink": W }, g);
      for (const dy of [-70, 0, 70]) s("path", { d: `M${thrX - 50},${CY + dy - 16} L${thrX - 22},${CY + dy} L${thrX - 50},${CY + dy + 16}`, fill: "none", stroke: W, "stroke-width": 5, "data-ink": W }, g);
      s("rect", { x: start + 4, y: CY - HW + 4, width: thrX - start - 8, height: HW * 2 - 8, fill: "transparent", stroke: "none" }, g); }
    if (has.includes("bar")) { const g = G("bar"); rect(g, thrX - 6, CY - HW, 7, HW * 2); }
    if (has.includes("thresh")) stripes(G("thresh"));
    if (has.includes("desig")) { const g = G("desig"); const x = has.includes("thresh") ? fx(258) : fx(100); const t = T(g, x, CY + 26, "9", { anchor: "middle", size: 76, op: 1, sans: true, weight: 800, upper: false }); t.setAttribute("transform", `rotate(90 ${x} ${CY})`); t.dataset.ink = "none"; t.dataset.fillink = W; t.setAttribute("fill", W);
      s("rect", { x: x - 50, y: CY - 40, width: 100, height: 80, fill: "transparent" }, g); }
    if (has.includes("center")) { const g = G("center"); const x1 = (has.includes("thresh") ? fx(360) : fx(215)); for (let x = x1; x < 1590; x += 200 * K) s("line", { x1: x, y1: CY, x2: Math.min(1590, x + 120 * K), y2: CY, stroke: W, "stroke-width": 5, "data-ink": W }, g);
      s("rect", { x: x1, y: CY - 14, width: 1590 - x1, height: 28, fill: "transparent" }, g); }
    if (has.includes("aim")) { const g = G("aim"); for (const sg of [-1, 1]) rect(g, fx(1020), CY + sg * 52 - (sg < 0 ? 26 : 0), 150 * K, 26); }
    if (has.includes("tdz")) { const g = G("tdz"); const grp = [[500, 3], [1500, 3], [2000, 2], [2500, 2], [3000, 1]];
      for (const [ft, n] of grp) for (const sg of [-1, 1]) for (let i = 0; i < n; i++) rect(g, fx(ft), CY + sg * (34 + i * 16) - (sg < 0 ? 9 : 0), 75 * K, 9);
      const font = { size: PH ? 47 : 24, op: .9, sans: true };
      T(key, 48, 573, "Distance (ft)", font);
      for (const ft of [500, 1000, 1500, 2000, 2500, 3000]) {
        const x = fx(ft);
        s("line", { x1: x, x2: x, y1: 492, y2: 518, stroke: FAINT2, "stroke-width": 3 }, key);
        T(key, x, 573, ft.toLocaleString("en-US"), { ...font, anchor: "middle" });
      }
    }
    if (has.includes("side")) { const g = G("side"); for (const sg of [-1, 1]) rect(g, X0, CY + sg * (HW - 6) - 3, 1590 - X0, 6); }
    for (const [k, g] of Object.entries(groups)) {
      g.addEventListener("click", () => pick(k));
      g.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(k); }
      });
    }
    elChips.set(null);
    for (const b of elChips.el.querySelectorAll("button")) b.hidden = !has.includes(b.dataset.v);
    sel = null; isolate(groups, null); if (PH) Z.reset();
    intro();
  }
  function intro() {
    pattern.hidden = true;
    const has = HAS[type];
    const names = { visual: "Visual runway", nonprec: "Nonprecision instrument", prec: "Precision instrument", disp: "Displaced threshold" };
    F.caption(names[type], PH ? "Tap a marking to zoom in" : "Select a marking");
    F.explain(type === "disp" ? "A displaced threshold with a blast pad in front of it. Tap each marking to see what you may and may not do on it. <span class=\"src\">AIM 2-3-3</span>" : `This example shows the ${new Intl.ListFormat("en-US").format(has.map((k) => INFO[k][0].toLowerCase()))}. Runway markings are white. Taxiway, holding and blast pad markings are yellow. <span class="src">AIM 2-3-2, TBL 2-3-1</span>`);
  }
  function zoomTo(k) { const bb = groups[k].getBBox(); let cx = bb.x + bb.width / 2, w = Math.max(420, bb.width * 1.25, bb.height * 1.25 * 16 / 9); if (bb.width > 700) { cx = bb.x + 380; w = 760; } Z.to([cx, bb.y + bb.height / 2, w]); }
  function pick(k) {
    sel = k === sel ? null : k;
    if (PH) sel ? zoomTo(sel) : Z.reset();
    elChips.set(sel);
    isolate(groups, sel);
    if (sel) describe();
    else intro();
  }
  function describe() {
    pattern.hidden = sel !== "thresh";
    if (sel === "thresh") {
      const [id, meaning] = layouts.find(([n]) => n === count.value);
      F.caption("Threshold · start of landing distance", id === "fixed" ? "8 stripes · width unknown" : `${id} stripes · ${meaning}`);
    } else F.caption(INFO[sel][0], INFO[sel][1]);
    F.explain(INFO[sel][2]);
  }
  chips(row(F.ctrl, "Runway"), [["visual", "Visual"], ["nonprec", "Nonprecision"], ["prec", "Precision"], ["disp", "Displaced threshold"]], type, (v) => { type = v; build(); }, { label: "Runway type" });
  elChips = chips(row(F.ctrl, "Markings"), ORDER.map((k) => [k, INFO[k][0]]), null, (k) => pick(k), { label: "Markings", toggle: true });
  build();
  if (saved.sel && groups[saved.sel]) pick(saved.sel);
  return { snapshot: () => ({ type, sel, count: count.value }), destroy: () => F.destroy() };
}
