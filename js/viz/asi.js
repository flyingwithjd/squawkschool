// Interactive markings on the same round gauge used for failure drills.
import { frame, chips, row, slider, ACC } from "./base.js?v=d1044e3f4b";
import { h, s } from "../core/util.js?v=d1044e3f4b";
import { airspeedAngle as ang } from "./dial-scales.js?v=d1044e3f4b";
import { airspeedGauge, airspeedBands } from "./round-gauges.js?v=d1044e3f4b";
const MIN = 30, MAX = 180;
const MARKS = {
  white: { name: "White arc · 40–85 KIAS", big: "Flap range", t: "Full-flap operating range. The lower end marks VS0, stall speed in landing configuration at max weight. The top marks VFE with flaps beyond 10°. This model also permits up to 10° at 110 KIAS or below." },
  green: { name: "Green arc · 48–129 KIAS", big: "Normal range", t: "Normal operating range. The lower end marks VS1, stall speed flaps up at max weight and most forward CG. The upper end marks VNO, maximum structural cruising speed." },
  yellow: { name: "Yellow arc · 129–163 KIAS", big: "Caution range", t: "Smooth air only, and then with caution. Turbulence here can overstress the airframe." },
  red: { name: "Red line · 163 KIAS", big: "VNE", t: "VNE is the never-exceed speed. The line is a limit, never a target." },
};
const UNMARKED = [["62", "VX", "Best angle of climb at sea level, flaps up at 2,550 lb"], ["74", "VY", "Best rate of climb at sea level, flaps up at 2,550 lb"], ["68", "Best glide", "Maximum glide at 2,550 lb, flaps up with the propeller windmilling"], ["105", "VA", "Maneuvering speed at 2,550 lb (98 at 2,200 lb, 90 at 1,900 lb)"]];
export function mount(host, { draft = {} } = {}) {
  const F = frame(host, { heading:true, cls: "square capin speed-lab", corners: { tl: "Airspeed indicator · C172S", tr: "POH Sec 2" } });
  const {el,arm,arcs}=airspeedGauge(90);
  el.classList.add("full");
  el.setAttribute("viewBox","-104 -104 208 208");
  el.setAttribute("role","group");
  el.setAttribute("aria-label","Cessna 172S airspeed markings");
  F.stage.prepend(el);

  // Pick the colors directly, or use the corresponding large text buttons.
  const hits={};
  for(const [k,path] of Object.entries(arcs)) {
    const hit = s("path",{d:path.getAttribute("d"),fill:"none",stroke:"transparent",
      "stroke-width":k==="red"?12:k==="white"?8:10,class:"tap",role:"button",
      tabindex:0,"aria-label":MARKS[k].name},el);
    hit.addEventListener("click",()=>pick(k));
    hit.addEventListener("keydown",e=>{
      if(e.key==="Enter"||e.key===" "){e.preventDefault();pick(k);}
    });
    hits[k]=hit;
  }
  // Temporary teaching index sits on the rim, clear of the printed markings.
  const tick=s("path",{d:"M-4 -99H4L0 -91Z",fill:ACC,opacity:0,"pointer-events":"none",class:"speed-index"},el);
  const guide = h("details", { class:"speed-guide" }, h("summary", {}, "Explore markings and other speeds"));
  const choices = h("div", { class:"ctrl" });
  guide.append(choices);
  F.ctrl.after(guide);
  const band = chips(row(choices, "Markings"), Object.keys(MARKS).map(k => [k,MARKS[k].name.split(" · ")[0]]), null, pick, {label:"Airspeed markings"});
  const chipU = chips(row(choices, "Other speeds"), UNMARKED.map(u=>[u[0],u[1]]), null, unmarked, {label:"Unmarked speeds"});
  let flaps = 0;
  const speed = slider(row(F.ctrl, ""), { label:"Airspeed", min:MIN, max:MAX, value:90, fmt:v=>v+" KIAS", oninput:compare });
  const flapRow=row(F.ctrl,"Flaps");
  flapRow.classList.add("flap-load");
  const flapState=h("span",{class:"flap-state"});
  const wing=s("svg",{viewBox:"0 0 124 38","aria-hidden":"true"});
  s("path",{d:"M3 15Q3 9 17 6Q35 2 79 9L83 10L77 17Q5 23 3 15Z",fill:"#243c55",stroke:"#adc5dc","stroke-width":1.3},wing);
  s("path",{d:"M9 15Q36 10 77 13M33 5V19M62 7V18M76 10L73 17",stroke:"#7797b7",fill:"none"},wing);
  s("path",{d:"M77 13L117 16",stroke:"#829ab5","stroke-dasharray":"3 3"},wing);
  const blade=s("g",{},wing);
  s("path",{d:"M-1 2L4 -2Q21 -1 37 4L6 4Q0 4 -1 2Z",stroke:"currentColor",fill:"#463723","stroke-width":1.5},blade);
  s("circle",{cx:5,cy:1,r:1.2,fill:"currentColor"},blade);
  flapRow.firstChild.append(wing,flapState);
  const flapChips = chips(flapRow, [["0","Up"],["10","10°"],["30","30°"]], "0", v=>{ flaps=+v; compare(speed.value); }, {label:"Compare flap settings"});

  function setNeedle(v, mark=null) {
    speed.set(v,false);
    speed.input.setAttribute("aria-valuetext", v+" knots indicated");
    arm.setAttribute("transform",`rotate(${ang(v)})`);
    el.setAttribute("aria-label",`Cessna 172S airspeed markings. Needle at ${v} knots indicated.`);
    for(const [k,path] of Object.entries(arcs)){
      path.setAttribute("opacity", !mark || k===mark ? "1" : ".46");
      hits[k].setAttribute("aria-pressed",String(mark===k));
    }
    band.set(mark);
    chipU.set(null);
    tick.setAttribute("opacity",0);
  }
  function index(v,color=ACC){
    tick.setAttribute("transform",`rotate(${ang(v)})`);
    tick.setAttribute("fill",color);
    tick.setAttribute("opacity","1");
  }
  function reference() {
    flapRow.classList.remove("over-limit");
    wing.style.visibility="hidden";
    flapState.textContent="";
    // A reference tick is independent of the previous flap comparison.
    flaps = 0;
    flapChips.set(null);
  }
  function pick(k) {
    reference();
    const m = MARKS[k];
    const [lo,hi]=airspeedBands[k];
    setNeedle(Math.round((lo+hi)/2), k);
    F.caption(m.name,m.big);
    F.explain(m.t);
  }
  function unmarked(v) {
    reference();
    const u = UNMARKED.find(x=>x[0]===v);
    setNeedle(+v);
    chipU.set(v);
    index(+v);
    F.caption(`${u[1]} · unmarked speed`, `${v} KIAS`);
    F.explain(u[2]+". The pointer on the rim is a study aid.");
  }
  function compare(v) {
    flapChips.set(String(flaps));
    setNeedle(v);
    const cap = flaps===10 ? 110 : flaps===30 ? 85 : null;
    const excess = cap && v>cap;
    flapRow.classList.toggle("over-limit",!!excess);
    blade.setAttribute("transform",`translate(${79+flaps*.19} ${12+flaps*.085}) rotate(${flaps})`);
    wing.style.visibility="visible";
    flapState.textContent=cap?`Max ${cap} KIAS`:"";
    if(cap)index(cap,excess?"#ff8b78":ACC);
    const bands = Object.entries(airspeedBands).filter(([, [lo,hi]])=>v>=lo && v<=hi).map(([key])=>key);
    const status = v>=163 ? (v===163 ? "At the red line" : "Beyond the red line")
      : excess ? "Above the flap limit" : cap===v ? "At the flap limit" : v>129 ? "Use caution"
      : v<48 ? "Check the stall margin" : cap ? "Below the flap limit" : "Compare flap limits";
    const limit = cap ? `The rim pointer shows the ${flaps}° limit of ${cap} KIAS. ${excess ? "The needle is "+(v-cap)+" knots above it." : cap===v ? "There is no speed margin." : "That leaves "+(cap-v)+" knots to the flap speed limit."}`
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
