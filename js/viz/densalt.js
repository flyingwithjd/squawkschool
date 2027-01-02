// Density altitude from field elevation, altimeter setting and temperature using the standard atmosphere
// PHAK 4, 11. The first step uses the near-surface pressure altitude shortcut.
import { standardC, dryAir } from "./isa.js?v=026efb1c50";
import { frame, slider, chips } from "./base.js?v=026efb1c50";
import { h,s } from "../core/util.js?v=026efb1c50";
export function compute(elev,alt,tc){
  const pa=elev+(29.92-alt)*1000;
  return {pa,isa:standardC(pa),...dryAir(pa,tc)};
}
// Use the lesson's quick, whole-degree estimate for comparison only.
// Keep the curve, bars and pressure/temperature readouts on the ISA model.
function shortcut(parent, open) {
  const why=h("p"), math=h("p",{class:"da-math"}), compare=h("p");
  const panel=h("details",{class:"da-shortcut"},
    h("summary",{},"Try the 120 ft shortcut"),why,math,compare);
  panel.open=open;
  parent.prepend(panel);
  return (pa,t,da)=>{
    const p=Math.round(pa), target=Math.round(15-2*p/1000), diff=t-target;
    const temp=p?`Estimate standard temperature at 2 °C per thousand feet. 15 ${p<0?"+":"−"} 2 × ${Math.abs(p)/1000} ≈ ${target} °C.`:"Start at 15 °C for sea level.";
    why.textContent=temp+(diff?` Today it’s about ${Math.abs(diff)} °C ${diff>0?"warmer":"colder"}.`:" No correction for temperature in this estimate.");
    const rounded=Math.round((p+120*diff)/100)*100;
    const step=diff?`${p.toLocaleString("en-US")} ${diff<0?"−":"+"} ${Math.abs(diff)} × 120`:"Quick estimate";
    math.textContent=step+" ≈ "+feet(rounded || 0);
    compare.textContent=`The dry-air model gives ${feet(Math.round(da/10)*10)}. The shortcut rounds standard temperature and treats every degree as 120 ft.`;
  };
}
// One fixed scale covers the full slider envelope, including cold days
// when pressure altitude or density altitude can fall below sea level.
const feet = v => Math.round(v).toLocaleString("en-US") + " ft";
const scale = v => (v+6000)/240;
// Like Figure 8, the slanting family represents pressure altitudes. Use
// the shared atmosphere for both displays, including below sea level.
function densityPlot(parent) {
  const read=h("strong"), alt=h("strong");
  const group=h("div",{class:"da-plot"},h("div",{},h("span",{},"Pressure altitude",alt),h("span",{},"Density altitude",read)));
  parent.append(group);
  const g=s("svg",{viewBox:"0 0 360 236",role:"img"},group);
  const x=t=>66+(t+20)*4.2, y=a=>201-(a+6000)*.00775;
  const path=(d,stroke,w,dash="")=>s("path",{d,stroke,"stroke-width":w,"stroke-dasharray":dash,fill:"none"},g);
  const tag=(x,y,v,anchor="middle",fill="#afc3d9")=>{
    const t=s("text",{x,y,fill,"text-anchor":anchor,"font-size":15.5},g);
    t.textContent=v;
    return t;
  };
  const curve=pa=>Array.from({length:27},(_,j)=>{
    const t=j*2.5-20;
    return (j?"L":"M")+x(t)+" "+y(dryAir(pa,t).da).toFixed(2);
  }).join("");
  const xt=[],yt=[];
  for(let t=-20;t<=45;t+=5){
    path(`M${x(t)} 15V201`,t%20?"#243546":"#3b5062",.85);
    if(t%20===0)xt.push([x(t),tag(x(t),226,t+"°")]);
  }
  for(let a=-6000;a<=18000;a+=1000){
    path(`M66 ${y(a)}H339`,a%6000?"#243546":"#3b5062",.85);
    if(a%6000===0)yt.push([y(a),tag(59,y(a)+5,a?a/1000+"k":"0","end")]);
  }
  for(let a=0;a<=10000;a+=2000)path(curve(a),"#506e89",1.25);
  path(`M${x(standardC(-6000))} 201L66 ${y(35/(.0065*.3048))}`,"#f39a89",1.8,"5 4");
  const current=path("","#a3dbff",2.5), trace=path("","#ffbf45",2.3,"5 3");
  const halo=s("circle",{r:11,fill:"#ffbe452b"},g);
  const pin=s("circle",{r:5,fill:"#ffc360",stroke:"#111b29","stroke-width":2},g);
  const value=tag(58,0,"","end","#ffd271"), temp=tag(0,226,"","middle","#ffd271");
  let last;
  return (pa,t,da)=>{
    if(last!==pa){current.setAttribute("d",curve(pa));last=pa}
    const a=x(t),b=y(da), mark=Math.max(69,Math.min(333,a));
    alt.textContent=feet(pa);
    read.textContent=feet(da);
    g.setAttribute("aria-label",`Trace ${t} °C upward to the blue pressure altitude curve for ${feet(pa)}. Read ${feet(da)} to the left. The dashed coral line shows standard temperature.`);
    trace.setAttribute("d",`M${a} 201V${b}H66`);
    for(const p of [halo,pin]){p.setAttribute("cx",a);p.setAttribute("cy",b)}
    for(const [v,el] of xt)el.style.display=Math.abs(v-mark)<39?"none":"";
    for(const [v,el] of yt)el.style.display=Math.abs(v-b)<19?"none":"";
    value.setAttribute("y",b+5); value.textContent=Math.round(da/10)*10;
    temp.setAttribute("x",mark);temp.textContent=t+"°C";
  };
}
export function mount(host,opts={}) {
  const F = frame(host, { heading:true, cls:"capin density", corners:{tl:"Density altitude",tr:"PHAK 4, 11"} });
  const st = { elev:5000, alt:30.1, t:30, view:opts.chart?"chart":"bars", ...opts.start,...opts.draft?.state };
  const rows = ["Field elevation", "Pressure altitude", "Density altitude"].map(label=>{
    const number = h("b"), bar = h("i");
    F.stage.append(h("div",{class:label==="Density altitude"?"da-bar da-value":"da-bar"},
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
  let plot, note;
  if(opts.chart){
    const view=chips(F.stage,[["chart","Read chart"],["bars","Compare heights"]],st.view,v=>{st.view=v;upd()},{label:"Density altitude view"});
    F.stage.prepend(view.el);
    plot=densityPlot(F.stage);
    note=h("p",{class:"da-note"});
    F.stage.append(note);
  }
  F.root.querySelector(".caption").setAttribute("aria-live","polite");
  F.explain('We estimate pressure altitude using 1,000 ft per inch of pressure change. For takeoff distance, enter <strong>pressure altitude</strong> and <strong>temperature</strong> in the 172S chart. It already accounts for heat. <span class="src">PHAK 4, 11 · IFH 4</span>');
  const compare=shortcut(F.explainEl,!!opts.shortcut);
  function upd(){
    const {pa,da,isa:standard,sigma}=compute(st.elev,st.alt,st.t);
    compare(pa,st.t,da);
    if(plot){
      const show=st.view==="chart", diff=Math.round(pa-st.elev);
      F.stage.classList.toggle("reading-chart",show);
      note.textContent=show?"Follow the gold trace up to the blue curve, then left. The dashed line shows standard temperature.":
        `Pressure altitude ≈ ${feet(st.elev)} ${diff<0?"−":"+"} ${feet(Math.abs(diff))} = ${feet(pa)}. Now correct for temperature.`;
      if(show)plot(pa,st.t,Math.round(da/10)*10);
    }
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
