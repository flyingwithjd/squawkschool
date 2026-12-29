// A single pressure altitude, three columns from 172SPHAUS Fig 5-8.
// The last column is a calculation, never an extra published setting.
import { h } from "../core/util.js?v=dacae2cad9";
import { frame, chips, slider } from "./base.js?v=dacae2cad9";
const source=[
  [2650, [83,122,11.1],[77,122,10.4],[72,121,9.8]],
  [2600, [78,120,10.6],[73,119,9.9],[68,118,9.4]],
  [2500, [70,115,9.6], [65,114,9.0],[60,112,8.5]],
  [2400, [62,109,8.6], [57,108,8.2],[54,106,7.7]],
  [2300, [54,103,7.8], [51,101,7.4],[48,99,7.0]],
  [2200, [48,96,7.1],  [45,94,6.7], [43,92,6.4]],
];
export function cruiseRows(delta,wind){
  return source.map(([rpm,...sets])=>{
    const [power,speed,gph]=sets[1+delta/20], ground=speed-wind;
    // The expanded procedures describe normal cruise from 45% to 75%.
    const usable=power<=75&&power>=45;
    const time=usable?10/gph:null;
    return {rpm,power,speed,gph,ground,time,range:usable?time*ground:null};
  });
}
export function mount(host,{initial={}}={}){
  const F=frame(host,{heading:true,cls:"cruise-table",corners:{tl:"6,000 ft · 172S",tr:"Fig 5-8"}});
  const columns=["RPM","% MCP","KTAS","GPH","NM/gal"];
  F.stage.append(h("div",{class:"ct-head","aria-hidden":"true"},columns.map(t=>h("span",{},t))));
  const rpm=chips(F.stage,source.map(([r])=>[String(r),r]),initial.rpm??"2400",show,{label:"Engine speed and fuel flow at 6,000 feet pressure altitude"});
  rpm.el.classList.add("ct-rows");
  const lines=[...rpm.el.querySelectorAll("button")].map(el=>{
    const spans=columns.map(()=>h("span"));
    el.replaceChildren(...spans);
    return {el,spans};
  });
  const hint=h("p",{class:"ct-hint"});
  F.stage.append(hint);
  F.ctrl.append(h("span",{class:"label"},"Temperature vs standard"));
  const temp=chips(F.ctrl,[["-20","−20 °C"],["0","Standard"],["20","+20 °C"]],initial.temp??"0",show,{label:"Temperature above or below standard"});
  const wind=slider(F.ctrl,{label:"Wind along route",min:-10,max:45,step:1,value:initial.wind??0,
    fmt:v=>!v?"Calm":Math.abs(v)+(v>0?" kt head":" kt tail"),oninput:show});
  const total=h("h3"),math=h("p"),why=h("p");
  F.explainEl.style.display="block";
  F.explainEl.append(h("div",{"aria-live":"polite","aria-atomic":"true"},total,math,why),
    h("p",{class:"assumptions"},"Only 10 US gal are allocated to this cruise segment. Allow for other phases, reserves and a margin separately. This 2,550 lb example assumes speed fairings and the handbook mixture. Check the handbook for your airplane."));
  function show(){
    const rows=cruiseRows(+temp.value,wind.value), selected=rows.find(v=>v.rpm===+rpm.value);
    let best=null, longest=null;
    rows.forEach(({rpm:r,power,speed,gph,time,range},i)=>{
      const {el,spans}=lines[i], ratio=range===null?"—":(range/10).toFixed(2);
      const entries=[r.toLocaleString("en-US"),power,speed,gph.toFixed(1),ratio];
      spans.forEach((e,j)=>e.textContent=entries[j]);
      el.style.setProperty("--economy",((range||0)/1.6)+"%");
      el.setAttribute("aria-label",`${r} RPM, ${power} percent power, ${speed} knots true, ${gph} gallons per hour. `+
        (range===null?"Outside the example’s normal cruise comparison.":ratio+" nautical miles per gallon over the ground."));
      if(time!==null){
        if(!best||range>best.range)best=rows[i];
        if(!longest||time>longest.time)longest=rows[i];
      }
    });
    hint.textContent="Use groundspeed for NM/gal. A dash marks a row outside the 45–75% normal cruise range in this example.";
    const {ground,speed,rpm:r,power,gph,range,time}=selected;
    const n=v=>v.toLocaleString("en-US");
    if(time===null){
      total.textContent=power+"% power at "+n(r)+" RPM";
      math.textContent=power>75?"This value is here for interpolation. The recommended lean mixture ends at 75% power. Above that, the handbook calls for full rich. You can’t plan on this lean fuel flow.":"The table includes this entry, but the normal cruise example in Section 4 starts at 45% power. Choose a row in that range to compare.";
    }else{
      total.textContent=`10 gal · ${Math.round(time*60)} min · ${Math.round(range)} NM`;
      const windText=wind.value?speed+(wind.value>0?" − ":" + ")+Math.abs(wind.value)+" = ":"";
      math.textContent=`At ${n(r)} RPM, ${windText}${ground} kt over the ground. Divide by ${gph.toFixed(1)} gal/hr for ${(range/10).toFixed(2)} NM/gal. For time, 10 gal ÷ ${gph.toFixed(1)} gal/hr ≈ ${time.toFixed(2)} hr.`;
    }
    why.textContent=best.rpm===longest.rpm?
      `Of these settings, ${n(best.rpm)} RPM gives both the most minutes and the most miles. Change the wind and compare again.`:
      `Here ${n(longest.rpm)} RPM lasts longest. At ${n(best.rpm)} RPM you burn fuel faster, but you lose less time to the headwind on each mile and get farther.`;
  }
  show();
  return F;
}
