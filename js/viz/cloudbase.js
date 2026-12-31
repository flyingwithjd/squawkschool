// PHAK 12, convective cloud bases. Stop both dry-parcel traces at saturation.
// The temperature axis widens for large spreads so the dew-point line stays on the page.
import { h } from "../core/util.js?v=352907c997";
import { slider, chips } from "./base.js?v=352907c997";
import { weatherWindow } from "./weather-window.js?v=352907c997";
import { gold, blue, green, dim, line, label, dot, many, num, grid, tick } from "./plot.js?v=352907c997";
import { badge, pine, hangar, edge } from "./drafting.js?v=352907c997";
import { cumulus } from "./weather-art.js?v=352907c997";

// Two independent exercises. The handbook shortcuts use rounded
// rates in their respective units. Preserve each observation on return.
const examples={
  f:{unit:"°F",air:5.4,dew:1,span:4.4,t:85,d:71,lo:30,hi:105,min:20,max:100},
  c:{unit:"°C",air:3,dew:.5,span:2.5,t:24,d:16,lo:0,hi:40,min:-10,max:40}
};
export function estimate(key,t,d){
  const {span,air,dew}=examples[key];
  const spread=t-d,k=spread/span,top=Math.min(k,12);
  return {spread,k,top,height:100*Math.round(10*k),endTemp:t-air*top,endDew:d-dew*top};
}
const feet=v=>num(v)+" ft";
const legend=line(16,17,40,17,gold,2.4)+label(48,22,"Air",gold,"start")+
  line(100,17,124,17,blue,2.4,"5 3")+label(131,22,"Dew point",blue,"start")+
  label(344,22,"Feet AGL",dim,"end",14);
const field=pine(59,216,.59)+pine(73,216,.37)+hangar(79,216,.52)+
  pine(335,216,.74)+pine(346,216,.47)+line(49,216,354,216,edge,1.4);

function plot(key,t,d,res,temp) {
  const {k,height,top,endTemp,endDew}=res;
  const base=key==="c"?5:10;
  const step=Math.max(base,5*Math.ceil((t-endDew+base*1.5)/20));
  // Keep the marks fixed through small temperature changes so the gold
  // dot moves on the chart. Leave room to the left for the falling dew point.
  const last=Math.ceil((t+2)/base)*base;
  const first=last-4*step;
  const x=f=>60+(f-first)*270/(4*step);
  const scale=grid(60,68,270,148,4,4)+many(5,i=>
    label(50,221-37*i,num(i*3000),dim,"end",13)+
    label(60+i*67.5,239,temp(first+i*step),dim,"middle",13));
  const y=216-top*148/12, meet=x(endDew);
  const trace=line(x(t),216,x(endTemp),y,gold,2.5)+line(x(d),216,meet,y,blue,2.5,"5 3")+
    dot(x(t),216,3,gold)+dot(x(d),216,3,blue);
  const over=k>12;
  const marker=over ? badge(199,50,"Above 12,000 ft",green,154) :
    line(60,y,330,y,green,1,"3 3")+
    (k ? cumulus(meet,y-2,.73) : "")+tick(meet,y,4,green)+
    badge(meet>195 ? 111 : 281,y-15,k ? "≈ "+feet(height) : "At surface",green,103);
  return legend+scale+field+trace+marker;
}
export function mount(host,opts={}) {
  const {F,draw}=weatherWindow(host,"cloud-base","Rising air",251);
  // The plot measures height from the field. Keep that scale fixed when
  // elevation changes and show the conversion directly beneath the traces.
  const agl=h("b"), fieldMSL=h("b"), baseMSL=h("b");
  const metric=(name,value)=>h("div",{},h("span",{},name),value);
  F.stage.after(h("div",{class:"viz-key axes-strip"},
    metric("Base AGL",agl),metric("+ Field MSL",fieldMSL),metric("= Base MSL",baseMSL)));
  const saved=opts.draft?.state || {};
  let active=saved.active??"f",fieldFt=saved.fieldFt??1300;
  const values=saved.values??{f:[opts.t??examples.f.t,Math.min(opts.t??examples.f.t,opts.d??examples.f.d)],c:[examples.c.t,examples.c.d]};
  const temp=n=>n+" "+examples[active].unit;
  const update=()=>{
    const [t,d]=values[active],res=estimate(active,t,d);
    const {spread,k,height}=res;
    agl.textContent=feet(height);
    fieldMSL.textContent=feet(fieldFt);
    baseMSL.textContent=feet(fieldFt+height);
    const point=k ? `About ${feet(height)} AGL` : "Saturated at the surface";
    const math=active==="c"?`${temp(spread)} spread × 400`:`${temp(spread)} spread ÷ 4.4 × 1,000`;
    draw(plot(active,t,d,res,temp),
      `Surface air ${temp(t)}, dew point ${temp(d)}. ${k ? "The two cool at different rates and meet at about "+feet(height)+" above the field." : "They already match."}`,
      point,
      k ? `${math} ≈ ${feet(height)}. ${fieldFt ? `Add the ${feet(fieldFt)} field elevation for about ${feet(fieldFt+height)} MSL.` : `At sea level that’s about ${feet(height)} MSL.`}` :
        `The spread is zero at the field (${feet(fieldFt)} MSL). Check the reported visibility and ceiling before assuming fog.`,
      !k ? "Dew point can’t rise above the air temperature here. Raise the temperature and watch how far the air has to rise to reach saturation." :
      active==="c" ? `Try a METAR group such as 24/16. The spread closes about 2.5 °C per 1,000 ft. Check the sky condition group for the actual ceiling.` :
        "This estimates where rising surface air could form cumulus. Check the METAR for an observed ceiling.");
  };
  function exercise(key){
    active=key;
    const {lo,hi,min,max}=examples[key];
    dew.input.min=min; dew.input.max=max;
    air.input.min=lo; air.input.max=hi;
    dew.set(values[key][1],false); air.set(values[key][0],false);
    update();
  }
  chips(F.ctrl,[["f","PHAK · °F"],["c","METAR · °C"]],active,exercise,{label:"Temperature example"});
  const dew=slider(F.ctrl,{label:"Dew point",min:20,max:100,value:71,fmt:temp,oninput:v=>{
    const pair=values[active];
    pair[1]=Math.min(v,pair[0]);
    if (v>pair[0]) dew.set(pair[0],false);
    update();
  }});
  const air=slider(F.ctrl,{label:"Temperature",min:30,max:105,value:85,fmt:temp,oninput:v=>{
    const pair=values[active];
    pair[0]=v;
    if (pair[1]>v) { pair[1]=v; dew.set(v,false); }
    update();
  }});
  slider(F.ctrl,{label:"Field elevation",min:0,max:10000,step:100,value:fieldFt,fmt:feet,oninput:v=>{fieldFt=v;update();}});
  if (opts.draft) F.on(()=>{opts.draft.state={active,values,fieldFt};});
  exercise(active);
  return F;
}
