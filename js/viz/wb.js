import { frame, slider, chips } from "./base.js?v=9342e66129";
import { s, h } from "../core/util.js?v=9342e66129";

import { loadSketch } from "./cabin-load.js?v=9342e66129";
import { loads, loading, limits, fwd, digits, maxBurn, ARM, TAXI } from "./weight.js?v=9342e66129";

const amber="#ffb445", sky="#9ad8ff", pale="#bed1e6", warn="#ff9d83";
function chart(stage) {
  const svg=s("svg",{class:"full",role:"img"},stage);
  const grid=s("g",{},svg), points=s("g",{},svg);
  let last;
  function plot(d) {
    const width=Math.max(240,stage.clientWidth),height=Math.max(192,stage.clientHeight);
    const narrow=width<396, fs=narrow?11:13, x0=narrow?47:58, x1=width-20, y0=height-29, y1=25;
    const phases=d.error?[]:[d.takeoff,d.landing];
    // Expand the axes for unusual loads. Never park a data point on an
    // envelope edge just because the actual value is outside the plot.
    const lo=Math.min(33,...phases.map(p=>Math.floor(p.cg)-1)),
      hi=Math.max(49,...phases.map(p=>Math.ceil(p.cg)+1)),
      top=Math.max(2700,...phases.map(p=>Math.ceil((p.w+40)/200)*200));
    const X=c=>x0+(c-lo)/(hi-lo)*(x1-x0);
    const Y=w=>y0-(w-1500)/(top-1500)*(y0-y1);
    const stamp=[width,height,lo,hi,top].join("-");
    if (last!==stamp) {
      last=stamp;
      svg.setAttribute("viewBox",`0 0 ${width} ${height}`);
      grid.replaceChildren();
      const text=(x,y,value,anchor="middle",fill=pale)=>{
        s("text",{x,y,fill,"font-family":"var(--mono)","font-size":fs,"text-anchor":anchor},grid).textContent=value;
      };
      const line=(xA,yA,xB,yB)=>s("path",{d:`M${xA},${yA}L${xB},${yB}`,stroke:"#324455","stroke-width":.85},grid);
      text(13,fs+3,"LB","start"); text(x1,fs+3,"CG · INCHES AFT OF DATUM","end");
      const dx=(hi-lo)*27/(x1-x0);
      const tick=[2,3,4,5,10,15,20].find(k=>k>=dx)||25;
      for(let x=Math.ceil(lo/tick)*tick;x<=hi;x+=tick){
        line(X(x),y0,X(x),y1);
        text(X(x),y0+18,x);
      }
      for(let w=1600;w<=top;w+=((top-1500)*22/(y0-y1)>200?400:200)){
        line(x0,Y(w),x1,Y(w));
        // Keep a regular grid, but give the exact category limits priority
        // on the scale. A nearby 2,600 label can look like the weight limit.
        if(Object.values(limits).every(rule=>Math.abs(Y(rule.weight)-Y(w))>fs+3))
          text(x0-7,Y(w)+4,digits(w),"end");
      }
      line(x0,y1,x0,y0);line(x0,y0,x1,y0);
      for(const [key,rule] of Object.entries(limits)){
        const normal=key==="normal",w=rule.weight,color=normal?amber:sky;
        text(x0-7,Y(w)+4,digits(w),"end",color);
        s("path",{d:`M${x0-4} ${Y(w)}H${X(fwd(w))}`,stroke:color,
          "stroke-dasharray":"3 4",opacity:.56},grid);
        const pts=[[35,1500],[35,1950],[fwd(w),w],[rule.aft,w],[rule.aft,1500]];
        s("path",{d:"M"+pts.map(([c,w])=>`${X(c)},${Y(w)}`).join("L"),
          stroke:color,fill:color,"fill-opacity":normal ? .07 : .09,
          "stroke-width":normal?1.9:1.6,"stroke-dasharray":normal?"none":"5 4","stroke-linejoin":"round"},grid);
      }
    }
    points.replaceChildren();
    if (d.error) {svg.setAttribute("aria-label","Center of gravity envelopes. "+d.error);return;}
    const [a,b]=phases;
    svg.setAttribute("aria-label",phases.map(p=>`${p.name} at ${digits(p.w)} pounds, CG ${p.cg.toFixed(2)} inches.`).join(" ")+
      ` Weight limits in pounds. Normal ${digits(limits.normal.weight)}, utility ${digits(limits.utility.weight)}.`);
    const x=X(a.cg),y=Y(a.w),u=X(b.cg),v=Y(b.w);
    const color=a.normal?warn:amber;
    s("path",{d:`M${x0} ${y}H${x}V${y0}`,stroke:color,fill:"none","stroke-dasharray":"2 4",opacity:.78},points);
    if (a.w!==b.w){
      const track=[];
      for(let i=0;i<=16;i++){
        const w=a.w+(b.w-a.w)*i/16, m=a.m+(b.m-a.m)*i/16;
        track.push(`${X(m/w)} ${Y(w)}`);
      }
      s("path",{d:"M"+track.join("L"),stroke:sky,"stroke-width":2.4,fill:"none"},points);
    }
    s("circle",{cx:x,cy:y,r:11,fill:color,opacity:.17},points);
    s("circle",{cx:x,cy:y,r:5,fill:color,stroke:"#0d1723","stroke-width":1.4},points);
    // The diamond surrounds the takeoff marker if there was no burn.
    s("path",{d:`M${u} ${v-8}l8 8 -8 8 -8 -8Z`,stroke:b.normal?warn:sky,
      fill:Math.hypot(x-u,y-v)<12?"none":"#0b1725","stroke-width":1.9},points);
  }
  return plot;
}


// A single stable line between chart and sliders keeps the outcome in
// view on a phone. Full reasons and limits follow the controls.
function plotNote(id,d) {
  if(d.error) return "Check the inputs";
  if(d.firstIssue) return d.firstIssue;
  if(d.remaining===0) return "No usable fuel remains";
  if(id==="utility") return d.utility ? "Within utility loading limits" : "Normal category only";
  const shift=d.takeoff.cg-d.landing.cg;
  if(shift>0) return `CG moves ${shift<.005?"under 0.01":shift.toFixed(2)} in forward`;
  const margin=limits.normal.weight-d.takeoff.w;
  return margin ? `Takeoff · ${digits(margin)} lb below limit` : "At the takeoff weight limit";
}

function notes(id,v,d) {
  if (d.error) return ["Check the inputs",d.error];
  if (d.issues.length) return ["Outside normal limits",d.issues.join(" ")];
  if(d.remaining===0)return ["No usable fuel remains","The weight fits. The fuel plan fails. Allow enough fuel for the flight and the required reserve."];
  if (id==="utility")
    return d.utility ? ["Fits the utility loading limits","Check all the POH conditions before planning a utility maneuver. The example has no rear occupants or baggage."] :
      ["Normal only",d.utilIssue];
  if(v.taxiLb!==TAXI||v.frontArm!==ARM.front)
    return ["Check the takeoff point",
      `${digits(d.ramp.w)} lb at the ramp less ${v.taxiLb} lb leaves ${digits(d.takeoff.w)} lb, ${d.takeoff.w===2550?"right at the limit":digits(2550-d.takeoff.w)+" lb below the limit"}. ${v.frontArm===ARM.front?"The taxi allowance only counts if that fuel is used.":"The seat position changes moment without changing weight."}`];
  if (id==="heavy")
    return ["Back inside the limits",v.fuel<loads.sample.fuel ?
      "You reduced fuel. Check trip needs and reserves separately. Try solving it again with all 35 gallons." :
      "Recheck each limit after changing the load. The bags also have a combined limit of 120 lb."];
  if (v.burn||id==="trip") {
    return v.burn ? ["The CG moves forward",
      `Fuel sits aft of this CG. After taxi and ${v.burn} gal in flight, ${d.remaining.toFixed(1)} gal of usable fuel remain. Check reserves separately.`] :
      ["The points coincide","Increase in-flight burn to trace the landing point."];
  }
  return [d.utility?"Fits the utility limits":"Within normal limits",
    d.ramp.w===2558?"You’re at the ramp and takeoff limits. Select Extra bag to see what changes.":
    `Ramp weight is ${digits(d.ramp.w)} lb. Subtract 8 lb for start, taxi and runup. Change Fuel burned to compare takeoff and landing.`];
}

export function mount(host,{draft={},initial}={}){
  const F=frame(host,{cls:"wb-lab"});
  const taxiCase=initial?.taxiLb!=null;
  const first=initial?.problem??"sample";
  const choices=h("div",{class:"wb-options"});
  F.root.prepend(choices);
  const select=chips(choices,[["sample","Sample"],["heavy","Extra bag"],["trip","Fuel burn"],["utility","Utility"]],
    "sample",reset,{label:"Try a loading problem. Select again to reset it."});
  const refresh=h("button",{class:"chip",type:"button",onclick:()=>reset(select.value)},"Reset");
  choices.append(refresh);
  const plot=chart(F.stage);
  const legend=h("div",{class:"wb-key"},h("span",{},"Normal"),h("span",{},"Utility"));
  const read=h("div",{class:"wb-points"});
  const fields=["Takeoff","Landing"].map((phase,i)=>{
    const number=h("b");
    read.append(h("div",{},h("span",{},h("i",{"aria-hidden":"true"},i?"◇":"●"),phase),number));
    return number;
  });
  const visual=h("div",{class:"wb-chart"});
  F.stage.before(visual);
  const cue=h("p",{class:"wb-cue"});
  visual.append(legend,F.stage,read,cue);
  const title=h("h3"),body=h("p");
  const feedback=h("div",{class:"wb-result",role:"status","aria-atomic":"true"},title,body);
  F.ctrl.after(feedback);

  const settings=h("div",{class:"numrow"});
  function input(label,min,max,step){
    const el=h("input",{type:"number",inputmode:"decimal",min,max,step,"aria-label":label});
    settings.append(h("label",{},h("span",{class:"label"},label),el));
    el.addEventListener("input",()=>update());
    return el;
  }
  const empty=input("Empty weight (lb)",1500,2200,1),index=input("Moment ÷ 1,000",45,110,.001);
  const table=h("div",{class:"wbtable"}),fix=h("p",{class:"wb-fix",role:"status"});
  const detail=h("div",{class:"wb-assumptions"});
  const sheet=h("details",{class:"wbsheet"},h("summary",{class:"label"},"Empty weight and worksheet"),
    settings,detail,fix,table,h("p",{},"Moment index = weight in pounds × arm in inches ÷ 1,000. The sample budgets 8 lb for start, taxi and runup. Check how much you actually used. Check trip fuel and reserves separately."));
  feedback.after(sheet);
  F.explain('Practice loading only. For a flight, use the airplane’s current records, actual arms and approved limits. <span class="src">C172S POH 2, 6</span>');

  const sketch=s("svg",{viewBox:"0 0 320 100",class:"wb-cabin",role:"img"},F.ctrl);
  let station;
  const controls={};
  for(const [key,label,max,unit="lb"] of [
    ["front","Front seats",440],["rear","Rear seats",400],["bagA","Bag A",120],["bagB","Bag B",50],
    ["fuel","Ramp fuel",53,"gal"],["burn","Fuel burned",51,"gal"]
  ]) controls[key]=slider(F.ctrl,{label,min:0,max,value:loads.sample[key],fmt:n=>n+" "+unit,oninput:()=>update(key)});
  controls.frontArm=slider(detail,{label:"Front arm",min:34,max:46,value:ARM.front,fmt:v=>v+" in",oninput:()=>update("front")});
  controls.taxiLb=slider(detail,{label:"Start + taxi",min:0,max:12,value:TAXI,fmt:v=>v+" lb",oninput:()=>update("taxiLb")});
  if(taxiCase)sketch.after(controls.taxiLb.el);
  for(const [key,c] of Object.entries(controls)){
    c.input.addEventListener("focus",()=>refreshStation(key==="frontArm"?"front":key));
  }
  const values=()=>Object.fromEntries(Object.entries(controls).map(([key,c])=>[key,c.value]));
  function refreshStation(key){
    station=key;
    const {art,alt}=loadSketch(values(),key);
    sketch.innerHTML=art;
    sketch.setAttribute("aria-label",alt);
    for(const [id,c] of Object.entries(controls))c.el.classList.toggle("active-load",id===key);
  }
  let current;
  function reset(id,state){
    const compare=taxiCase&&id==="sample";
    // Reset restores the offered problem, including the lesson's own
    // starting load. A returning reader's changes take precedence.
    const start=id===first?initial:null;
    const v={frontArm:ARM.front,taxiLb:compare?initial.taxiLb:TAXI,...loads[id],...start?.values,...state};
    empty.value=v.empty;index.value=v.index;
    controls.burn.input.max=maxBurn(v.fuel,v.taxiLb);
    for(const [key,control] of Object.entries(controls))control.set(v[key],false);
    update((state&&draft.station)||start?.station||({sample:compare?"taxiLb":"front",heavy:"bagA",utility:"bagA",trip:"burn"})[id]);
  }
  function update(key){
    const cap=maxBurn(controls.fuel.value,controls.taxiLb.value);
    if (+controls.burn.input.max!==cap){
      const burn=Math.min(cap,controls.burn.value);
      controls.burn.input.max=cap;
      controls.burn.set(burn,false);
    }
    // Restoring a preset can also re-enable a previously empty slider.
    controls.burn.input.disabled=cap===0;
    controls.burn.input.setAttribute("aria-valuetext",`${controls.burn.value} gallons in flight, up to ${cap} whole gallons after taxi`);
    const v={empty:empty.valueAsNumber,index:index.valueAsNumber,...values()};
    if(key)refreshStation(key);
    current=loading(v);
    plot(current);
    const {error,rows,takeoff,landing}=current;
    for (const [i,p] of [takeoff,landing].entries())
      fields[i].textContent=error?"—":`${digits(p.w)} lb · ${p.cg.toFixed(2)} in`;
    const [a,b]=notes(select.value,v,current);
    feedback.dataset.tone=error||!current.normal||!current.remaining?"warning":"normal";
    cue.textContent=plotNote(select.value,current);
    cue.dataset.tone=feedback.dataset.tone;
    title.textContent=a;body.textContent=b;
    fix.hidden=!error;fix.textContent=error||"";
    table.innerHTML=error?"":`<table aria-label="Loading calculation"><thead><tr><th scope="col">Load</th><th scope="col">lb</th><th scope="col">Arm (in)</th><th scope="col">Index</th></tr></thead><tbody>${rows.map(p=>
      `<tr class="${[current.ramp,takeoff,landing].includes(p)?"tot":""}"><td>${p.name}</td><td>${digits(p.w)}</td><td>${p.cg.toFixed(2)}</td><td>${(p.m/1000).toFixed(3)}</td></tr>`
    ).join("")}</tbody></table>`;
  }
  select.set(draft.problem??first);
  sheet.open=draft.sheet??initial?.sheet??false;
  reset(select.value,draft.values);
  F.on(()=>{
    draft.station=station;
    draft.values={empty:empty.value,index:index.value,...values()};
    draft.problem=select.value;
    draft.sheet=sheet.open;
  });
  const watch=new ResizeObserver(()=>plot(current));
  watch.observe(F.stage);
  F.on(()=>watch.disconnect());
  return F;
}
