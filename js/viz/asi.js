// C172S airspeed indicator: tap an arc or line to read its meaning (values from POH Sec 2; unmarked speeds from Sec 4).
import { frame, chips, row, svg, slider, ACC, FAINT, FAINT2 } from "./base.js?v=b94f0f3eeb";
import { h, s } from "../core/util.js?v=b94f0f3eeb";
const MIN = 30, MAX = 180, A0 = -150, A1 = 150; // dial range (illustrative layout)
const ang = (v) => A0 + ((v - MIN) / (MAX - MIN)) * (A1 - A0);
const COLOR = { white:"#f2f1ec", green:"#57d398", yellow:"#ffda63", red:"#ff6f64" };
const MARKS = {
  white: { r: 300, from: 40, to: 85, name: "White arc · 40–85 KIAS", big: "Flap range", t: "Full-flap operating range. The lower end marks VS0, stall speed in landing configuration at max weight. The top marks VFE with flaps beyond 10°. This model also permits up to 10° at 110 KIAS or below." },
  green: { r: 330, from: 48, to: 129, name: "Green arc · 48–129 KIAS", big: "Normal range", t: "Normal operating range. The lower end marks VS1, stall speed flaps up at max weight and most forward CG. The upper end marks VNO, maximum structural cruising speed." },
  yellow: { r: 330, from: 129, to: 163, name: "Yellow arc · 129–163 KIAS", big: "Caution range", t: "Smooth air only, and then with caution. Turbulence here can overstress the airframe." },
  red: { r: 330, from: 163, to: 163, name: "Red line · 163 KIAS", big: "VNE", t: "VNE is the never-exceed speed. The line is a limit, never a target." },
};
const UNMARKED = [["62", "VX", "Best angle of climb at sea level, flaps up at 2,550 lb"], ["74", "VY", "Best rate of climb at sea level, flaps up at 2,550 lb"], ["68", "Best glide", "Maximum glide at 2,550 lb, flaps up with the propeller windmilling"], ["105", "VA", "Maneuvering speed at 2,550 lb (98 at 2,200 lb, 90 at 1,900 lb)"]];
export function mount(host, { draft = {} } = {}) {
  const F = frame(host, { heading:true, cls: "square capin speed-lab", corners: { tl: "Airspeed indicator · C172S", tr: "POH Sec 2" } });
  const el = svg(F.stage, "-450 -450 900 900"); const g = s("g", {}, el);
  const pt = (v, r) => { const a = (ang(v) * Math.PI) / 180; return [Math.sin(a) * r, -Math.cos(a) * r]; };
  s("circle", { r: 400, fill: "none", stroke: FAINT, "stroke-width": 2 }, g);
  for (let v = 40; v <= 180; v += 10) { const [x1, y1] = pt(v, 360), [x2, y2] = pt(v, v % 20 === 0 ? 384 : 374); s("line", { x1, y1, x2, y2, stroke: FAINT2, "stroke-width": 2 }, g);
    if (v % 20 === 0) { const [tx, ty] = pt(v, 250); const t = s("text", { x: tx, y: ty + 10, "text-anchor": "middle", fill: "rgba(242,241,236,.87)", "font-size": 36, "font-family": "Inter", "font-weight": 600 }, g); t.textContent = v; } }
  const arc = (from, to, r) => { const [x1, y1] = pt(from, r), [x2, y2] = pt(to, r); const large = ang(to) - ang(from) > 180 ? 1 : 0; return `M${x1},${y1} A${r},${r} 0 ${large} 1 ${x2},${y2}`; };
  const els = {}, hits = {};
  for (const [k, m] of Object.entries(MARKS)) { const d = k === "red" ? (() => { const [x1, y1] = pt(163, 300), [x2, y2] = pt(163, 390); return `M${x1},${y1} L${x2},${y2}`; })() : arc(m.from, m.to, m.r);
    const vis = s("path", { d, fill: "none", stroke: COLOR[k], "stroke-width": k === "red" ? 10 : 19, "stroke-linecap": "butt" }, g);
    const hit = s("path", { d, fill: "none", stroke: "transparent", "stroke-width": k === "red" ? 40 : 29, class: "tap", role: "button", tabindex: 0, "aria-label": m.name }, g);
    hit.addEventListener("click", () => pick(k));
    hit.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(k); }
    });
    hits[k] = hit;
    els[k] = vis;
  }
  el.setAttribute("role", "group");
  el.setAttribute("aria-label", "Cessna 172S airspeed markings");
  g.classList.add("dial-arcs");
  const lab = s("text", { x: 0, y: 120, "text-anchor": "middle", fill: "rgba(242,241,236,.5)", "font-size": 29, "font-family": "IBM Plex Mono", "letter-spacing": 4 }, g); lab.textContent = "KNOTS";
  const needle = s("line", { x1: 0, y1: 0, x2: 0, y2: -330, stroke: "#F2F1EC", "stroke-width": 5, "stroke-linecap": "round", opacity: 0.8 }, g); s("circle", { r: 14, fill: "#F2F1EC", opacity: 0.8 }, g);
  const tick = s("line", { stroke: ACC, "stroke-width": 6, "stroke-linecap": "round", filter: "url(#gw)", opacity: 0 }, g);
  needle.setAttribute("pointer-events","none");
  tick.setAttribute("pointer-events","none");
  const guide = h("details", { class:"speed-guide" }, h("summary", {}, "Explore markings and other speeds"));
  const choices = h("div", { class:"ctrl" });
  guide.append(choices);
  F.ctrl.after(guide);
  const band = chips(row(choices, "Markings"), Object.keys(MARKS).map(k => [k,MARKS[k].name.split(" · ")[0]]), null, pick, {label:"Airspeed markings"});
  const chipU = chips(row(choices, "Other speeds"), UNMARKED.map(u=>[u[0],u[1]]), null, unmarked, {label:"Unmarked speeds"});
  let flaps = 0;
  const speed = slider(row(F.ctrl, ""), { label:"Airspeed", min:MIN, max:MAX, value:90, fmt:v=>v+" KIAS", oninput:compare });
  const flapChips = chips(row(F.ctrl, "Flaps"), [["0","Up"],["10","10°"],["30","30°"]], "0", v=>{ flaps=+v; compare(speed.value); }, {label:"Compare flap settings"});

  function setNeedle(v, mark=null) {
    speed.set(v,false);
    speed.input.setAttribute("aria-valuetext", v+" knots indicated");
    needle.setAttribute("transform", `rotate(${ang(v)})`);
    for (const [k, path] of Object.entries(els)) {
      path.setAttribute("opacity", !mark || k===mark ? "1" : ".57");
      hits[k].setAttribute("aria-pressed",String(mark===k));
    }
    band.set(mark);
    chipU.set(null);
    tick.setAttribute("opacity",0);
  }
  function reference() {
    // A reference tick is independent of the previous flap comparison.
    flaps = 0;
    flapChips.set(null);
  }
  function pick(k) {
    reference();
    const m = MARKS[k];
    setNeedle(k==="red" ? 163 : Math.round((m.from+m.to)/2), k);
    F.caption(m.name,m.big);
    F.explain(m.t);
  }
  function unmarked(v) {
    reference();
    const u = UNMARKED.find(x=>x[0]===v);
    setNeedle(+v);
    chipU.set(v);
    const [x1,y1] = pt(+v,290), [x2,y2] = pt(+v,400);
    for (const [k,n] of Object.entries({x1,x2,y1,y2,opacity:1})) tick.setAttribute(k,n);
    F.caption(`${u[1]} · unmarked speed`, `${v} KIAS`);
    F.explain(u[2]+".");
  }
  function compare(v) {
    flapChips.set(String(flaps));
    setNeedle(v);
    const cap = flaps===10 ? 110 : flaps===30 ? 85 : null;
    const excess = cap && v>cap;
    const bands = Object.entries(MARKS).filter(([,m])=>v>=m.from && v<=m.to).map(([key])=>key);
    const status = v>=163 ? (v===163 ? "At the red line" : "Beyond the red line")
      : excess ? "Above the flap limit" : cap===v ? "At the flap limit" : v>129 ? "Use caution"
      : v<48 ? "Check the stall margin" : cap ? "Below the flap limit" : "Compare flap limits";
    const limit = cap ? `With ${flaps}° of flaps the limit is ${cap} KIAS. ${excess ? "The needle is "+(v-cap)+" knots above it." : cap===v ? "There is no speed margin." : "That leaves "+(cap-v)+" knots to the flap speed limit."}`
      : v===90 ? "Compare 10° and 30° of flaps at 90 KIAS. The needle stays in the green arc. Does the flap limit change?"
      : v>110 ? "Even the first 10° of flaps would exceed the 110 KIAS limit." : v>85 ? "Within the limit for 10° of flaps. Would 30° have the same limit?" : "Within the white arc. Compare the maximum speeds for 10° and 30° of flaps.";
    const extra = v>=163 ? "Never exceed 163 KIAS. " : v>129 ? "Use the yellow arc only in smooth air and with caution. " : v<48 ? "The bottom of an arc is a reference for a specific configuration. A stall depends on angle of attack. " : "";
    const detail = cap ? limit : extra ? "Flaps are up." : limit;
    F.caption(v+" KIAS · "+(bands.length ? bands.join(" + ") : "outside the arcs"), status);
    F.explain(extra+detail+' <span class="src">C172S POH 2 · PHAK 8</span>');
  }
  guide.open = !!draft.guide;
  if (Object.hasOwn(MARKS, draft.mark)) pick(draft.mark);
  else if (UNMARKED.some(([key]) => key === draft.speedKey)) unmarked(draft.speedKey);
  else {
    if (["0","10","30"].includes(draft.flaps)) flaps = +draft.flaps;
    if (Number.isFinite(draft.speed)) speed.set(draft.speed, false);
    compare(speed.value);
  }
  F.on(() => Object.assign(draft, {
    guide:guide.open, mark:band.value, speedKey:chipU.value, speed:speed.value, flaps:flapChips.value
  }));
  return { destroy() { F.destroy(); } };
}
