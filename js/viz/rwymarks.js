// Runway markings by runway type (AIM 2-3-3, TBL 2-3-1; AC 150/5340-1M). Pick a runway type, then tap a marking.
// Plan view, approach from the left. Lengths along the runway are roughly to scale; width is exaggerated for legibility.
import { frame, chips, row, svg, ACC, FAINT, FAINT2, INK } from "./base.js?v=0df2eb1fd4";
import { s } from "../core/util.js?v=0df2eb1fd4";
import { T } from "./shapes.js?v=0df2eb1fd4";
import { overhead } from "./drafting.js?v=0df2eb1fd4";
import { paintNumber } from "./number-paint.js?v=0df2eb1fd4";
import { runwayPlan } from "../../radio/js/runway-markings.js?v=0df2eb1fd4";
// One end of a long runway, with room for all five pairs (AC Figure A-1).
const {touchdown}=runwayPlan({approach:"precision",footWidth:150,footLength:9000});
const K = 0.36, X0 = 360, CY = 360, HW = 120; // px per ft, threshold x, centerline y, half-width px
const fx = (ft) => X0 + ft * K;
const W = "#e2ebf5", Y = "#f2cf60";
const INFO = {
  desig: ["Designation", "Magnetic heading ÷ 10", "The whole number nearest one-tenth of the magnetic azimuth, read from the approach direction. L, C, R tell parallels apart. Runway numbers and letters are white. <span class=\"src\">AIM 2-3-3</span>"],
  center: ["Centerline", "Line up on it", "Uniformly spaced stripes and gaps that identify the center of the runway and give alignment guidance for takeoff and landing. <span class=\"src\">AIM 2-3-3</span>"],
  thresh: ["Threshold", "Start of landing distance", "In the width-coded layout, count the stripes on both sides together. Eight stripes can also be a fixed pattern, so use the published width when planning. <span class=\"src\">AIM 2-3-3, TBL 2-3-2</span>"],
  aim: ["Aiming point", "About 1,000 ft in", "Two broad white stripes, one each side of the centerline, approximately 1,000 feet from the landing threshold. They provide a visual aiming point. The AIM also shows these blocks on visual runways 4,000 ft or longer used by jets. <span class=\"src\">AIM 2-3-3, TBL 2-3-1</span>"],
  tdz: ["Touchdown zone", "Coded in 500-ft steps", "Count each side separately. In this example you pass a group of three, the aiming point, then two, two, one and one at roughly 500-ft intervals. Shorter runways can have fewer groups. <span class=\"src\">AIM 2-3-3 · AC 150/5340-1M 2.7</span>"],
  side: ["Side stripes", "The runway edge", "Continuous white stripes on each side delineate the edges and contrast the runway with the shoulders. Precision instrument runways. <span class=\"src\">AIM 2-3-3</span>"],
  disp: ["Displaced threshold", "Touch down beyond the bar", "A threshold placed somewhere other than the start of the runway. The area behind it (white arrows on the centerline) is usable for takeoff in either direction and for landing rollout from the opposite direction. It is not for touching down from this direction. <span class=\"src\">AIM 2-3-3</span>"],
  bar: ["Threshold bar", "Landing starts here", "A 10-ft-wide white bar across the runway at a displaced threshold, preceded by white arrowheads. Plan your touchdown beyond it. <span class=\"src\">AIM 2-3-3</span>"],
  demarc: ["Demarcation bar", "Yellow boundary", "A 3-ft yellow bar separating a runway with a displaced threshold from a blast pad, stopway or taxiway that precedes it. Yellow because it is not on the runway. <span class=\"src\">AIM 2-3-3</span>"],
  chev: ["Chevrons", "Unusable pavement", "Yellow chevrons mark pavement aligned with the runway that is unusable for landing, takeoff and taxiing, such as a blast pad or stopway. <span class=\"src\">AIM 2-3-3</span>"],
};
// The same eight stripes can mean two different things (AIM 2-3-3).
const layouts = [["4",60],["6",75],["8",100],["12",150],["16",200],["fixed",null]];
const ORDER = ["desig", "center", "thresh", "aim", "tdz", "side", "disp", "bar", "demarc", "chev"];
const HAS = { visual: ["desig", "center"], nonprec: ["desig", "center", "thresh", "aim"], prec: ["desig", "center", "thresh", "aim", "tdz", "side"], disp: ["chev", "demarc", "disp", "bar", "desig", "center", "thresh", "aim"] };
import { responsive } from "./phone.js?v=0df2eb1fd4";
import { zoomer } from "./zoom.js?v=0df2eb1fd4";
export const mount = responsive(build);
function build(host, opts, PH, saved) {
  const F = frame(host, { cls: "rwy-plan capin", heading: true, corners: { tl: "Runway markings", tr: "AIM 2-3-3" } });
  const box = "0 90 1600 540";
  const el = svg(F.stage, box), root = s("g", {}, el);
  el.setAttribute("role", "group");
  el.setAttribute("aria-label", "Approach from the left. Select a marking on runway 9 or use the matching buttons below.");
  const back = document.createElement("button");
  back.type = "button";
  back.textContent = "Full view";
  back.className = "plan-reset";
  back.hidden = true;
  back.addEventListener("click", () => {
    const trigger = elChips.el.querySelector('[aria-pressed="true"]');
    pick(null);
    trigger?.focus({preventScroll:true});
  });
  F.root.querySelector(".viz-heading").append(back);
  const Z = zoomer(el, box, { dur: 330, onchange: zoom => {
    el.classList.toggle("mark-zoom", zoom);
    back.hidden = !zoom;
  } });
  let pavement, measure;
  let type = saved.type ?? opts.type ?? "prec", sel = null, groups = {}, elChips;
  const pattern = row(F.ctrl, "Threshold stripes");
  const count = document.createElement("select");
  count.setAttribute("aria-label", "Threshold stripes");
  for (const [id] of layouts) count.add(new Option(id === "fixed" ? "8 · Fixed pattern" : id + " · Width coded", id));
  count.value = saved.count ?? opts.initial?.count ?? "12";
  pattern.append(count);
  count.addEventListener("change", () => {
    if (sel !== "thresh") return;
    compareWidth(true);
    highlight(sel);
    describe();
  });
  // Compare the five widths from one fixed viewpoint. The distance
  // scale belongs to the 150 ft example, restored on leaving this view.
  function compareWidth(active) {
    measure.replaceChildren();
    const feet=active?layouts.find(([id])=>id===count.value)[1]:150;
    const scale=(feet??150)/150;
    pavement.setAttribute("transform",`translate(0 ${CY}) scale(1 ${scale}) translate(0 -${CY})`);
    if(groups.thresh)stripes(groups.thresh,active?count.value:"12");
    if(!active)return;
    const h=HW*scale;
    const lines=`M276 ${CY-h}H352M276 ${CY+h}H352M296 ${CY-h}v${h*2}`;
    s("path",{d:lines,stroke:"#08121b","stroke-width":10,fill:"none"},measure);
    s("path",{d:lines,stroke:ACC,"stroke-width":4,fill:"none"},measure);
    s("rect",{x:40,y:CY-40,width:220,height:80,rx:10,fill:"#091423",stroke:ACC,"stroke-width":3},measure);
    T(measure,150,CY+15,feet?feet+" ft":"? ft",{size:48,anchor:"middle",op:1,weight:600,sans:true,fill:ACC});
  }
  function stripes(group,id="12") {
    group.replaceChildren();
    const n = id === "fixed" ? 4 : Number(id) / 2;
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
    pavement=s("g",{class:"paint-pavement"},root);
    s("rect", { x: start, y: CY - HW, width: 1590 - start, height: HW * 2, fill: "#344459", stroke: FAINT2, "stroke-width": 2 }, pavement);
    measure=s("g",{class:"paint-measure","pointer-events":"none"},root);
    // Keep the trainer, pavement and station marks in a single coordinate
    // system. No bitmap background or animation loop.
    if (type !== "disp") {
      const guide = s("g", { "pointer-events": "none" }, key);
      s("path", {d:"M22 360H61 M235 360H319m-20 -14 20 14 -20 14",stroke:ACC,fill:"none","stroke-width":PH?7:4,"stroke-dasharray":"30 8"}, guide);
      guide.insertAdjacentHTML("beforeend",overhead(145,360,224,90).repeat(3));
    }
    T(key, 42, 183, "Approach →", { size: PH ? 50 : 25, op: .95, fill:ACC });
    T(key, 1552, 183, PH?"Runway 9":"Runway 9 continues →", { size: PH ? 50 : 23, anchor: "end", op: .8 });
    const G = (k) => (groups[k] = s("g", { class: "tap", role: "button", tabindex: 0, "aria-label": INFO[k][0] }, pavement));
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
    if (has.includes("desig")) {
      const g=G("desig"),x=has.includes("thresh")?fx(180):fx(32);
      g.innerHTML=paintNumber(9,x,CY,90,.88,W);
      s("rect",{x:x-3,y:CY-40,width:62,height:80,fill:"transparent"},g);
    }
    if (has.includes("center")) { const g = G("center"); const x1 = (has.includes("thresh") ? fx(360) : fx(215)); for (let x = x1; x < 1590; x += 200 * K) s("line", { x1: x, y1: CY, x2: Math.min(1590, x + 120 * K), y2: CY, stroke: W, "stroke-width": 5, "data-ink": W }, g);
      s("rect", { x: x1, y: CY - 14, width: 1590 - x1, height: 28, fill: "transparent" }, g); }
    if (has.includes("aim")) { const g = G("aim"); for (const sg of [-1, 1]) rect(g, fx(1020), CY + sg * 52 - (sg < 0 ? 26 : 0), 150 * K, 26); }
    if (has.includes("tdz")) { const g = G("tdz");
      for (const [ft, n] of touchdown) for (const sg of [-1, 1]) for (let i = 0; i < n; i++) rect(g, fx(ft), CY + sg * (34 + i * 16) - (sg < 0 ? 9 : 0), 75 * K, 9);
      const font = { size: PH ? 49 : 24, op: .9, sans: true };
      T(key, 42, 573, PH ? "Feet" : "Distance from threshold (ft)", font);
      for (const ft of [500, 1000, 1500, 2000, 2500, 3000]) {
        const x = fx(ft);
        s("line", { x1: x, x2: x, y1: 492, y2: 518, stroke: FAINT2, "stroke-width": 3 }, key);
        if (!PH || ft % 1000 === 0) T(key, x, 573, ft.toLocaleString("en-US"), { ...font, anchor: "middle" });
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
    sel = null; highlight(null); Z.reset();
    intro();
  }
  function intro() {
    pattern.hidden = true;
    const names = { visual: "Visual runway", nonprec: "Nonprecision instrument", prec: "Precision instrument", disp: "Displaced threshold" };
    F.caption(names[type], PH ? "Tap a marking to magnify it" : "Select a runway marking");
    const clue = {
      visual: "This example shows the two basic markings. Switch to Nonprecision to see what changes near the start of the runway.",
      nonprec: "Look for the threshold stripes near the runway number and the two broad aiming point stripes farther along.",
      prec: "Follow the groups of bars on either side of the centerline. Each tick on the scale represents another 500 ft.",
      disp: "Start at the yellow chevrons and move right. Which marking tells you where landing distance begins?"
    };
    F.explain(clue[type]+' <span class="src">AIM 2-3-3</span>');
  }
  function zoomTo(k) {
    const bb = groups[k].getBBox();
    // Show enough of the neighboring runway to orient a close-up.
    const width = Math.max(665, Math.min(925, bb.width*1.35), bb.height*1600/540*1.18);
    Z.to([bb.x+Math.min(bb.width/2,width*.39), CY, width]);
  }
  // Yellow vs white is part of the question. Preserve the paint color
  // even while a student is comparing neighboring marks.
  function highlight(active){
    for(const [id,g] of Object.entries(groups)){
      g.style.opacity=active&&active!==id?".37":"1";
      g.setAttribute("aria-pressed",String(active===id));
      g.querySelector(".paint-box")?.remove();
      if(active===id){
        const {x,y,width,height}=g.getBBox();
        const p=id==="bar"||id==="demarc"?10:6;
        s("path",{class:"paint-box",d:`M${x-p} ${y-p}h${width+2*p}v${height+2*p}h${-width-2*p}Z`,
          "stroke-linejoin":"round",stroke:ACC,"stroke-width":PH?4:2,fill:"none","pointer-events":"none"},g);
      }
    }
  }
  function pick(k) {
    sel = k === sel ? null : k;
    compareWidth(sel==="thresh");
    if(sel==="thresh") Z.to([540,CY,1080]);
    else if(PH&&sel) zoomTo(sel);
    else if(Z.zoomed) Z.reset();
    elChips.set(sel);
    highlight(sel);
    if (sel) describe();
    else intro();
  }
  function describe() {
    pattern.hidden = sel !== "thresh";
    if (sel === "thresh") {
      const [id, meaning] = layouts.find(([n]) => n === count.value);
      F.caption("Threshold · start of landing distance", id === "fixed" ? "8 stripes · width unknown" : `${id} stripes · ${meaning} ft`);
    } else F.caption(INFO[sel][0], INFO[sel][1]);
    F.explain(sel==="thresh"&&count.value==="fixed"?
      'Count four stripes per side. On a fixed pattern, eight stripes can appear on a wider runway too. Compare it with <b>8 · Width coded</b>, then confirm the width in the airport data. <span class="src">AIM 2-3-3</span>':INFO[sel][2]);
  }
  const types = row(F.ctrl);
  types.classList.add("plan-types");
  F.stage.before(types);
  chips(types, [["visual", "Visual"], ["nonprec", "Nonprecision"], ["prec", "Precision"], ["disp", "Displaced threshold"]], type, (v) => { type = v; build(); opts.onConfig?.(v); }, { label: "Runway type" });
  elChips = chips(row(F.ctrl, "Markings"), ORDER.map((k) => [k, INFO[k][0]]), null, (k) => pick(k), { label: "Markings", toggle: true });
  // Appearance of the threshold comparison must never move a trigger.
  F.ctrl.append(pattern);
  F.ctrl.after(F.root.querySelector(".caption"));
  build();
  const mark=saved.sel===undefined?opts.initial?.mark:saved.sel;
  if(mark && groups[mark]) pick(mark);
  return { snapshot: () => ({ type, sel, count: count.value }), destroy: () => F.destroy() };
}
