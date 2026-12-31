// V-speeds on the C172S airspeed indicator. Tap a speed (or the dial) and only that arc or line lights up;
// speeds that are not painted on the dial get an accent tick. Every number is from the C172S POH (NAV III, 172SPHBUS),
// which matches the 1998 C172S Information Manual. Arc colors are the real instrument colors, muted (the color is the message).
import { frame, ACC, svg, drawOn, tween, chips } from "./base.js?v=352907c997";
import {wingSection} from "./wing-section.js?v=352907c997";
import { s, h, esc } from "../core/util.js?v=352907c997";
const MIN = 30, MAX = 180, A0 = -150, A1 = 150;
const ang = (v) => A0 + ((Math.max(MIN, Math.min(MAX, v)) - MIN) / (MAX - MIN)) * (A1 - A0);
const COL = { white: "#F2F1EC", green: "#60d892", yellow: "#f2ce62", red: "#ff6259" };
const ARC = { white: { r: 300, from: 40, to: 85 }, green: { r: 332, from: 48, to: 129 }, yellow: { r: 332, from: 129, to: 163 } };
// Section 4. These happen to agree with normal-category VA for this
// specific airplane. Never derive a turbulence speed from the green arc.
const roughAir = [["2550","2,550 lb",105],["2200","2,200 lb",98],["1900","1,900 lb",90]];
const SRC2 = "C172S POH Fig 2-1, 2-2 · 14 CFR 1.2 · PHAK Ch 8";
export const VS = {
  vs0: { sub: "S0", name: "Stall speed, landing configuration", v: 40, arc: "white", where: "White arc · bottom end",
    means: "The white arc starts at the landing-configuration stall speed at maximum weight. In the wings-level, power-off example, 40 KIAS on the dial corresponds to 48 KCAS after calibration.",
    why: "Use the published approach speeds for the airplane. The white arc shows the flap operating range.",
    vary: "The marking stays fixed. Lower weight reduces stall speed. A higher load factor, as in a level turn, raises it.", src: "C172S POH Fig 2-2; Sec 5 Stall Speeds · 14 CFR 1.2 · AFH Ch 9" },
  vs1: { sub: "S1", name: "Stall speed, flaps up", v: 48, arc: "green", where: "Green arc · bottom end",
    means: "The 172S marks the flaps-up stall speed at the bottom of the green arc.",
    why: "A wing stalls at its critical angle of attack. Increasing the load factor can bring the wing to that angle at a higher speed.",
    vary: "Marked for maximum weight at the most forward CG. The POH stall chart gives about 48 KIAS (53 KCAS) wings level, flaps up.", src: "C172S POH Fig 2-2; Sec 5 Stall Speeds · 14 CFR 1.2 · PHAK Ch 8" },
  vfe: { sub: "FE", name: "Maximum flap extended speed", arc: "white", variants: { label: "Flaps", def: "full", opts: [["10", "10°", 110, "Not marked · above the white arc"], ["full", "Past 10° to full", 85, "White arc · top end"]] },
    means: "The highest permitted speed for the selected flap setting.",
    why: "Air loads above this limit can damage the flaps or their tracks.",
    vary: "The 172S limit is 110 KIAS at 10° and 85 KIAS beyond 10°. Only the 85 KIAS limit appears on the white arc.", src: SRC2 + ", 11" },
  vno: { sub: "NO", name: "Maximum structural cruising speed", v: 129, arc: "green", hi: "yellow", where: "Green arc top · yellow arc start",
    means: "The top of the normal operating range. Above it you are in the caution range.",
    why: "A gust could overload the airframe above this speed. Use the yellow arc only in smooth air and with caution.",
    vary: "The green arc ends at 129 KIAS at every weight. Change the weight and watch the blue marker move inside the green arc.", src: "C172S POH Fig 2-1, 2-2, Sec 4 · PHAK Ch 8" },
  yel: { label: "Yellow arc", name: "Caution range", v: [129, 163], arc: "yellow", where: "Yellow arc · 129 to 163",
    means: "Between V<sub>NO</sub> and V<sub>NE</sub>. Smooth air only, and then with caution.",
    why: "A gust can raise the load on a wing very quickly. At higher speeds there’s less margin before that load could damage the airplane.",
    vary: "Change weight. The blue marker shows the maximum recommended speed in turbulence for this 172S. The yellow arc stays put.", src: "C172S POH Fig 2-2, Sec 4 · PHAK Ch 8" },
  vne: { sub: "NE", name: "Never-exceed speed", v: 163, arc: "red", where: "Red line · 163",
    means: "The upper limit for every operation, including descents.",
    why: "Faster than V<sub>NE</sub>, structural damage or failure is possible. Allow room for speed to build during a descent.",
    vary: "One number: 163 KIAS (160 KCAS). The maximum window-open speed is also 163 KIAS.", src: SRC2 },
  vr: { sub: "R", name: "Rotation speed", v: 55, where: "Not on the dial",
    means: "The cue to start raising the nose during a normal takeoff.",
    why: "This is where you change pitch. Liftoff comes when the wing can support the weight. Use the normal takeoff checklist for the nosewheel cue.",
    vary: "The maximum-weight short-field chart uses 10° of flap and 56 KIAS at 50 ft. That’s an obstacle speed.", src: "C172S POH Sec 4 Normal Takeoff · 14 CFR 1.2 · AFH Ch 6" },
  vx: { sub: "X", name: "Best angle of climb", where: "Not on the dial", variants: { label: "Altitude", def: "sl", opts: [["sl", "Sea level", 62], ["10k", "10,000 ft", 67]] },
    means: "The speed that gives the most altitude in the shortest distance.",
    why: "Picture a fence ahead. In still air this speed gains the most height by the fence for this configuration. Check the actual obstacle procedure, especially with flaps down.",
    vary: "Flaps up. It rises with altitude: 62 KIAS at sea level, 67 KIAS at 10,000 ft.", src: "C172S POH Sec 4 Airspeeds for Normal Operation · PHAK Ch 8" },
  vy: { sub: "Y", name: "Best rate of climb", where: "Not on the dial", variants: { label: "Altitude", def: "sl", opts: [["sl", "Sea level", 74], ["10k", "10,000 ft", 72]] },
    means: "The speed that gives the most altitude in the least time.",
    why: "Use it to get away from the ground quickly once obstacles are clear. The expanded procedure describes 75–85 KIAS for a normal climb within the checklist’s 70–85 KIAS range.",
    vary: "Flaps up. It falls with altitude: 74 KIAS at sea level, 72 KIAS at 10,000 ft.", src: "C172S POH Sec 4 Airspeeds for Normal Operation · PHAK Ch 8" },
  vg: { label: "Best glide", sub: "G", name: "Best glide (maximum glide)", v: 68, where: "Not on the dial",
    means: "With the engine out, the speed that carries you the farthest for the altitude you have.",
    why: "For the same height, flying faster or slower reduces range in still air. Follow the emergency checklist for the phase of flight.",
    vary: "This example uses 2,550 lb. The chart specifies flaps up, a windmilling propeller and zero wind. Pilots often call best glide V<sub>G</sub>.", src: "C172S POH Sec 3, Fig 3-1 · AFH Ch 3" },
  va: { sub: "A", name: "Design maneuvering speed", where: "Not on the dial", variants: { label: "Weight", def: "2550", opts: [["2550", "2,550 lb", 105], ["2200", "2,200 lb", 98], ["1900", "1,900 lb", 90]] },
    means: "A design speed based on a single full control movement in one axis. Use smooth inputs at all speeds.",
    why: "In a single pull-up a lighter airplane reaches the same load factor with less lift. Its design maneuvering speed goes down.",
    vary: "105 KIAS at 2,550 lb, 98 at 2,200 lb, 90 at 1,900 lb. Below V<sub>A</sub> you are still not protected from full inputs in more than one axis, or repeated full inputs.", src: "C172S POH Fig 2-1 · 14 CFR 1.2 · PHAK Ch 5, 8" },
};
const ON = ["vs0", "vs1", "vfe", "vno", "yel", "vne"], OFF = ["vr", "vx", "vy", "vg", "va"];
const symHtml = (k) => (VS[k].label ? esc(VS[k].label) : `V<sub>${VS[k].sub}</sub>`);
export function mount(host, opts = {}) {
  const F = frame(host, { cls: "vspd", heading:true, corners: { tl: "Airspeed indicator · C172S", tr: "POH Sec 2" } });
  F.explain(""); F.ctrl.remove();
  const dial = h("div", { class: "vs-dial" }); const panel = h("div", { class: "vs-panel" }); F.stage.append(dial, panel);
  const el = svg(dial, "-450 -450 900 900", { cls: "vs-svg" }); el.setAttribute("aria-label", "Airspeed indicator, 30 to 180 knots, with the 172S markings");
  const g = s("g", {}, el); const pt = (v, r) => { const a = (ang(v) * Math.PI) / 180; return [Math.sin(a) * r, -Math.cos(a) * r]; };
  // Fixed bezel. Keep every arc visible while comparing a handbook target.
  for(const [r,fill,stroke,width] of [[445,"#111f2f","#344963",4],[431,"#182b40","#0a121e",8],[413,"#0a1421","#52708d",3]])
    s("circle",{r,fill,stroke,"stroke-width":width},g);
  for (let v = 30; v <= 180; v += 5) { const big = v % 20 === 0, mid = v % 10 === 0; const [x1, y1] = pt(v, 357), [x2, y2] = pt(v, big ? 400 : mid ? 390 : 380); s("line", { x1, y1, x2, y2, stroke: big ? "#eef4fa" : "#9eb2c7", "stroke-width": big ? 6 : mid ? 4 : 3 }, g);
    if (big) { const [tx, ty] = pt(v, 246); const t = s("text", { class: "vs-n", x: tx, y: ty + 11, "text-anchor": "middle", fill: "#deebf6", "font-size": 32, "font-family": "Inter", "font-weight": 600 }, g); t.textContent = v; } }
  const arcD = (from, to, r) => { const [x1, y1] = pt(from, r), [x2, y2] = pt(to, r); return `M${x1},${y1} A${r},${r} 0 ${ang(to) - ang(from) > 180 ? 1 : 0} 1 ${x2},${y2}`; };
  const marks = {};
  for (const [k, a] of Object.entries(ARC)) marks[k] = s("path", { d: arcD(a.from, a.to, a.r), fill: "none", stroke: COL[k], "stroke-width": 16, "stroke-linecap": "butt" }, g);
  { const [x1, y1] = pt(163, 290), [x2, y2] = pt(163, 400); marks.red = s("line", { x1, y1, x2, y2, stroke: COL.red, "stroke-width": 8 }, g); }
  const kn = s("text", { class: "vs-s", x: 0, y: -118, "text-anchor": "middle", fill: "#afc3d7", "font-size": 22, "font-family": "IBM Plex Mono", "letter-spacing": 4 }, g); kn.textContent = "KNOTS";
  const tick = s("line", { stroke: ACC, "stroke-width": 7, "stroke-linecap": "round", opacity: 0 }, g);
  const bug = s("path",{ d:"M-22 -410 H22 L0 -350Z", fill:"#7cdaff", stroke:"#081423", "stroke-width":6, visibility:"hidden" },g);
  const needle = s("g", {}, g);
  s("path",{d:"M-11 79L-9 -303L0 -347L9 -303L11 79Z",fill:"#f7f5ea",stroke:"#0a1521","stroke-width":3},needle);
  s("circle",{r:31,fill:"#24394e",stroke:"#ccdceb","stroke-width":4},g);
  s("circle",{r:13,fill:"#0a111a",stroke:"#56728b","stroke-width":4},g);
  const val = s("text", { x: 0, y: 149, "text-anchor": "middle", fill: "#F2F1EC", "font-size": 88, "font-family": "Inter", "font-weight": 800 }, g);
  const unit = s("text", { class: "vs-s", x: 0, y: 231, "text-anchor": "middle", fill: "#deebf6", "font-size": 22, "font-family": "IBM Plex Mono", "letter-spacing": 4 }, g);
  let cur = 30, stopTw = () => {};
  const setNeedle = (v) => {
    stopTw(); stopTw = tween({ v: cur }, { v }, 460, (o) => {
      cur=o.v; needle.setAttribute("transform",`rotate(${ang(cur)})`);
    });
  };
  needle.setAttribute("transform", `rotate(${ang(30)})`);
  // panel: chip groups, then the detail card
  const groups = h("div", { class: "vs-groups" }); panel.append(groups); const btn = {};
  const notes = h("div",{class:"vs-notes"}); F.stage.append(notes);
  const grp = (label, keys) => { const w = h("div", { class: "vs-grp" }); w.append(h("span", { class: "label" }, label)); const c = h("div", { class: "chips", role: "group", "aria-label": label }); keys.forEach((k) => { const b = h("button", { class: "chip vs-chip", type: "button", "aria-pressed": "false" }); b.innerHTML = symHtml(k);
    b.setAttribute("aria-label", (VS[k].label || "V "+VS[k].sub)+" · "+VS[k].name);
    b.onclick = () => pick(k === cur_k ? null : k); btn[k] = b; c.append(b); }); w.append(c); groups.append(w); };
  grp("On the dial", ON); grp("Not on the dial", OFF);
  const card = h("div", { class: "vs-card", "aria-live": "polite" }); panel.append(card);
  const draft = opts.draft || {};
  let cur_k = null;
  const varSel = draft.variants || (opts.initial?.flaps==="10" ? {vfe:"10"} : {});
  // Keep the pointer on the pilot's indicated speed when comparing two
  // flap settings or weights. Only the gold reference moves with the setting.
  const compare=h("div",{class:"vs-compare"});
  const margin=h("div",{class:"vs-margin",role:"status"});
  const speeds=chips(compare,[["0","Limit"],["95","95 kt"],["83","83 kt"]],
    String(draft.speed??opts.initial?.speed??0),()=>pick("vfe"),{label:"Airspeed to compare with the flap limit"});
  const maneuver=chips(compare,[["0","Show VA"],["100","Hold 100 kt"]],
    String(draft.compareVA??opts.initial?.compareVA??0),()=>pick("va"),{label:"Airspeed to compare with maneuvering speed"});
  compare.append(margin);
  panel.append(compare);
  function paint(focusArc, hiArc, any) { for (const [k, m] of Object.entries(marks)) { const on = k === focusArc || k === hiArc; m.style.opacity = !focusArc && !hiArc ? (any ? 0.75 : 1) : on ? 1 : 0.43; m.setAttribute("stroke-width", k === "red" ? (on ? 20 : 10) : on ? 24 : 16); } }
  function showTick(v) { if (v == null) { tick.setAttribute("opacity", 0); return; } const [x1, y1] = pt(v, 280), [x2, y2] = pt(v, 412); Object.entries({ x1, y1, x2, y2 }).forEach(([a, b]) => tick.setAttribute(a, b)); tick.setAttribute("opacity", 1); drawOn(tick, { dur: 600, light: false }); }
  function pick(k) {
    bug.setAttribute("visibility","hidden");
    compare.hidden=k!=="vfe"&&k!=="va";
    speeds.el.hidden=k!=="vfe";
    maneuver.el.hidden=k!=="va";
    cur_k = k; Object.entries(btn).forEach(([kk, b]) => { b.classList.toggle("on", kk === k); b.setAttribute("aria-pressed", kk === k); });
    notes.hidden = !k;
    if (!k) { el.setAttribute("aria-label","Airspeed indicator with the 172S markings"); paint(null); showTick(null); setNeedle(30); val.textContent = ""; unit.textContent = "";
      card.innerHTML = `<span class="label">Tap a speed</span><p class="vs-lead">Choose a speed to find it on the dial. The gold line is a teaching aid. Which speeds have a permanent marking?</p><p class="src">C172S POH Sec 2, Sec 4</p>`; return; }
    const d = VS[k]; let v = d.v, where = d.where, vh = "";
    if (d.variants) { const sel = varSel[k] || d.variants.def; const o = d.variants.opts.find((x) => x[0] === sel); v = o[2]; if (o[3]) where = o[3];
      vh = `<div class="vs-var"><span class="label">${esc(d.variants.label)}</span><div class="chips" role="group" aria-label="${esc(d.variants.label)}">${d.variants.opts.map((x) => `<button type="button" class="chip${x[0] === sel ? " on" : ""}" aria-pressed="${x[0] === sel}" data-var="${esc(x[0])}">${esc(x[1])}</button>`).join("")}</div></div>`; }
    const range = Array.isArray(v); const arcOn = d.arc && !(k === "vfe" && v === 110) ? d.arc : null;
    paint(arcOn, d.hi, true); showTick(range || k==="vne" ? null : v);
    const sample=k==="vfe"?Number(speeds.value):k==="va"?Number(maneuver.value):0;
    const indicate = sample || (range ? (v[0] + v[1]) / 2 : v);
    margin.hidden=!sample;
    if(sample) {
      margin.classList.toggle("over",sample>v);
      const delta=`${Math.abs(sample-v)} kt ${sample>v?"over":"below"}`;
      margin.textContent=k==="va"?delta+" VA at this weight":delta+" the "+v+" kt limit";
    }
    el.setAttribute("aria-label",`172S airspeed indicator, ${indicate} KIAS. ${sample?"Gold line at "+v+" KIAS.":d.name+"."}`);
    setNeedle(indicate); val.textContent = indicate; unit.textContent = "KIAS";
    if(k==="yel" || k==="vno"){
      const [weight,,limit]=roughAir.find(([w])=>w===varSel.va)||roughAir[0];
      bug.setAttribute("visibility","visible");
      bug.setAttribute("transform",`rotate(${ang(limit)})`);
      vh=`<div class="vs-var vs-turb"><div class="vs-rough"><span>Recommended max in turbulence</span>
            <strong>${limit} KIAS</strong></div>
          <div class="chips" role="group" aria-label="Airplane weight">${roughAir.map(([w,label])=>
          `<button type="button" class="chip" aria-pressed="${w===weight}" data-weight="${w}">${label}</button>`).join("")}</div></div>`;
    }
    if (arcOn && marks[arcOn].tagName === "path") drawOn(marks[arcOn], { dur: 800, light: false });
    // Beyond 10° shares one limit. Show full extension as one example.
    const angle=k==="vfe"?(v===110?10:30):k==="vs0"?30:k==="vs1"?0:null;
    const wing=angle===null?"":`<svg class="vs-wing" viewBox="0 0 130 43" role="img" aria-label="Example with ${angle}° of flap">${wingSection(angle)}</svg>`;
    card.innerHTML = `${range?"":`<span class="label">${esc(where)}</span>`}<div class="vs-head"><span class="vs-sym">${symHtml(k)}</span>${wing}<span class="vs-val">${range ? `${v[0]}–${v[1]}` : v}<small>KIAS</small></span></div><div class="vs-name">${esc(d.name)}</div>${vh}`;
    notes.innerHTML = `<dl class="vs-dl"><dt>Means</dt><dd>${d.means}</dd><dt>Why</dt><dd>${d.why}</dd>${d.vary ? `<dt>Varies</dt><dd>${d.vary}</dd>` : ""}</dl><p class="src">${esc(d.src)}</p>`;
    card.querySelectorAll("[data-weight]").forEach(b=>b.onclick=()=>{
      varSel.va=b.dataset.weight;
      pick(k);
      card.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
    });
    card.querySelectorAll("[data-var]").forEach((b) => (b.onclick = () => { varSel[k] = b.dataset.var; pick(k); card.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true}); }));
  }
  // tap the dial itself: the nearest marked speed in that band
  el.addEventListener("click", (e) => { const r = el.getBoundingClientRect(); const x = ((e.clientX - r.left) / r.width) * 900 - 450, y = ((e.clientY - r.top) / r.height) * 900 - 450; const rad = Math.hypot(x, y); if (rad < 270 || rad > 430) return;
    const a = (Math.atan2(x, -y) * 180) / Math.PI; if (a < A0 - 4 || a > A1 + 4) return; const v = MIN + ((a - A0) / (A1 - A0)) * (MAX - MIN);
    // A touch near a boundary means the boundary itself. Empty dial
    // beyond the red line is never a way to select the yellow arc.
    let k = null;
    if (Math.abs(v-163)<5) k="vne";
    else if (Math.abs(v-129)<3) k="vno";
    else if (v>129 && v<163) k="yel";
    else if (v>=36 && v<44) k="vs0";
    else if (rad<316 && v>=44 && v<=89) k=v<62?"vs0":"vfe";
    else if (v>=44 && v<=129) k=v<88?"vs1":"vno";
    if (k) { if (k === "vfe") varSel.vfe = "full"; pick(k); } });
  const focus=opts.initial?.focus??opts.focus;
  pick(draft.selected !== undefined ? draft.selected : Object.hasOwn(VS,focus) ? focus : null);
  F.on(()=>Object.assign(draft,{selected:cur_k,variants:varSel,speed:speeds.value,compareVA:maneuver.value}));
  return { destroy() { stopTw(); F.destroy(); } };
}
