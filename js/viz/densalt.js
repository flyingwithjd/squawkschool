// Density altitude from field elevation, altimeter setting and temperature using the standard atmosphere
// PHAK 4, 11. The first step uses the near-surface pressure altitude shortcut.
import { standardC, dryAir } from "./isa.js?v=c7741bf882";
import { frame, slider } from "./base.js?v=c7741bf882";
import { h } from "../core/util.js?v=c7741bf882";
export function compute(elev,alt,tc){
  const pa=elev+(29.92-alt)*1000;
  return {pa,isa:standardC(pa),...dryAir(pa,tc)};
}
// One fixed scale covers the full slider envelope, including cold days
// when pressure altitude or density altitude can fall below sea level.
const feet = v => Math.round(v).toLocaleString("en-US") + " ft";
const scale = v => (v+6000)/240;
export function mount(host,opts={}) {
  const F = frame(host, { heading:true, cls:"capin density", corners:{tl:"Density altitude",tr:"PHAK 4, 11"} });
  const st = { elev:5000, alt:30.1, t:30, ...opts.draft?.state };
  const rows = ["Field elevation", "Pressure altitude", "Density altitude"].map(label=>{
    const number = h("b"), bar = h("i");
    F.stage.append(h("div",{class:"da-bar"},
      h("span",{},label),number,h("div",{class:"da-track","aria-hidden":"true"},bar)));
    return value=>{
      number.textContent = feet(value);
      bar.style.left = Math.min(25,scale(value))+"%";
      bar.style.width = Math.abs(scale(value)-25)+"%";
    };
  });
  const isa=h("b"), ratio=h("b");
  F.stage.append(
    h("div",{class:"da-scale","aria-hidden":"true"},["−6k","0","6k","12k","18k ft"].map(n=>h("span",{},n))),
    h("div",{class:"da-stats"},h("div",{},"Standard temp",isa),h("div",{},"Density vs. sea level",ratio))
  );
  F.root.querySelector(".caption").setAttribute("aria-live","polite");
  F.explain('This estimate assumes dry air and the 1,000 ft per inch pressure shortcut. Higher density altitude means thinner air. Expect a longer takeoff roll and a slower climb. For the 172S takeoff chart, use <strong>pressure altitude</strong> and <strong>temperature</strong>. The chart already accounts for temperature. <span class="src">PHAK 4, 11</span>');
  function upd(){
    const {pa,da,isa:standard,sigma}=compute(st.elev,st.alt,st.t);
    rows[0](st.elev); rows[1](pa); rows[2](Math.round(da/10)*10);
    isa.textContent=standard.toFixed(1)+" °C";
    ratio.textContent=Math.round(sigma*100)+"%";
    const delta=st.t-standard, shift=Math.round((da-pa)/10)*10;
    F.caption(Math.abs(delta)<.05?"Standard temperature":Math.abs(delta).toFixed(1)+" °C "+(delta>0?"warmer":"colder")+" than standard",
      shift?feet(Math.abs(shift))+(shift>0?" above":" below")+" pressure altitude":"Density and pressure altitude match");
  }
  slider(F.ctrl, { label: "Field elevation", min: 0, max: 9000, step: 50, value: st.elev, fmt: (v) => `${v.toLocaleString()} ft`, oninput: (v) => { st.elev = v; upd(); } });
  slider(F.ctrl, { label: "Altimeter setting", min: 28.8, max: 31, step: 0.01, value: st.alt, fmt: (v) => `${v.toFixed(2)} inHg`, oninput: (v) => { st.alt = v; upd(); } });
  slider(F.ctrl, { label: "Temperature", min: -20, max: 45, step: 1, value: st.t, fmt: (v) => `${v} °C`, oninput: (v) => { st.t = v; upd(); } });
  upd();
  // Layout now follows the container without rebuilding the chart. Save the
  // three inputs explicitly when the lesson is left for a tool or a drill.
  return { destroy() {
    if (opts.draft) opts.draft.state = { ...st };
    F.destroy();
  } };
}
