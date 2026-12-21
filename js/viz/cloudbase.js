// PHAK 12, convective cloud bases. Stop both dry-parcel traces at saturation.
// The temperature axis widens for large spreads so the dew-point line stays on the page.
import { slider } from "./base.js?v=c7741bf882";
import { weatherWindow } from "./weather-window.js?v=c7741bf882";
import { gold, blue, green, dim, line, label, dot, many, num, grid, tick } from "./plot.js?v=c7741bf882";
import { badge, pine, hangar, edge } from "./drafting.js?v=c7741bf882";
import { cumulus } from "./weather-art.js?v=c7741bf882";

const temp=v=>v+" °F";
const feet=v=>num(v)+" ft";
const legend=line(16,17,40,17,gold,2.4)+label(48,22,"Air",gold,"start")+
  line(100,17,124,17,blue,2.4,"5 3")+label(131,22,"Dew point",blue,"start")+
  label(344,22,"Feet AGL",dim,"end",14);
const field=pine(59,216,.59)+pine(73,216,.37)+hangar(79,216,.52)+
  pine(335,216,.74)+pine(346,216,.47)+line(49,216,354,216,edge,1.4);

function plot(t,d,k,height) {
  const step=Math.max(10,5*Math.ceil((t-d+Math.min(k,12)+15)/20));
  const first=t-4*step+5;
  const x=f=>60+(f-first)*270/(4*step);
  const scale=grid(60,68,270,148,4,4)+many(5,i=>
    label(50,221-37*i,num(i*3000),dim,"end",13)+
    label(60+i*67.5,239,temp(first+i*step),dim,"middle",13));
  const top=Math.min(k,12), y=216-top*148/12, meet=x(d-top);
  const trace=line(x(t),216,x(t-5.4*top),y,gold,2.5)+line(x(d),216,meet,y,blue,2.5,"5 3")+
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
  const saved=opts.draft?.state || {};
  let t=saved.t ?? opts.t ?? 85, d=Math.min(t,saved.d ?? opts.d ?? 71), fieldFt=saved.fieldFt ?? 1300;
  function update() {
    const spread=t-d, k=spread/4.4, height=100*Math.round(10*k);
    const point=k ? `About ${feet(height)} AGL` : "Saturated at the surface";
    draw(plot(t,d,k,height),
      `Surface air ${temp(t)}, dew point ${temp(d)}. ${k ? "The two cool at different rates and meet at about "+feet(height)+" above the field." : "They already match."}`,
      point,
      k ? `${temp(spread)} spread ÷ 4.4 × 1,000 ≈ ${feet(height)}. ${fieldFt ? `Add the ${feet(fieldFt)} field elevation for about ${feet(fieldFt+height)} MSL.` : `At sea level that’s about ${feet(height)} MSL.`}` :
        `The spread is zero at the field (${feet(fieldFt)} MSL). Check the reported visibility and ceiling before assuming fog.`,
      k ? "This estimates where rising surface air could form cumulus. Check the METAR for an observed ceiling." :
        "Try raising the temperature. Watch how much farther the air has to rise to reach saturation.");
  }
  const dew=slider(F.ctrl,{label:"Dew point",min:20,max:100,value:d,fmt:temp,oninput:v=>{
    d=Math.min(v,t);
    if (v>t) dew.set(t,false);
    update();
  }});
  slider(F.ctrl,{label:"Temperature",min:30,max:105,value:t,fmt:temp,oninput:v=>{
    t=v;
    if (d>t) { d=t; dew.set(t,false); }
    update();
  }});
  slider(F.ctrl,{label:"Field elevation",min:0,max:10000,step:100,value:fieldFt,fmt:feet,oninput:v=>{fieldFt=v;update();}});
  if (opts.draft) F.on(()=>{opts.draft.state={t,d,fieldFt};});
  update();
  return F;
}
