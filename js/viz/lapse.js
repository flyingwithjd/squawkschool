// Compare equal 1,000 ft layers in the lower standard atmosphere (PHAK 4).
import { s } from "../core/util.js?v=ca0d48736e";
import { frame,slider,chips } from "./base.js?v=ca0d48736e";
import { standardC,pressure,relativePressure } from "./isa.js?v=ca0d48736e";
import { path,poly,label,tick,line,many,blue,gold,dim,ink,fine } from "./plot.js?v=ca0d48736e";
import { aircraft,steel } from "./drafting.js?v=ca0d48736e";

const feet=n=>n.toLocaleString("en-US")+" ft";
const y=h=>217-h*.0078;
const xp=p=>66+6.5*(p-10), xt=t=>222+2.75*(t+25);
const trace=f=>poly(Array.from({length:41},(_,i)=>[f(i*500),y(i*500)]));
const pressurePath=trace(h=>xp(pressure(h)));
const temperaturePath=trace(h=>xt(standardC(h)));
const axes=(points,f)=>points.map(v=>line(f(v),61,f(v),217,fine,.95,"3 4")+
  label(f(v),239,v,dim,"middle",13)).join("");
const grid=label(18,24,"FT",dim,"start",13)+
  label(131,22,"Pressure",blue,"middle",15)+label(277,22,"Temp",gold,"middle",15)+
  path(pressurePath+"H66V61Z","none",0,"#6cadff18")+
  path(temperaturePath+"H222V61Z","none",0,"#f3ba5315")+
  many(5,i=>line(51,y(i*5000),346,y(i*5000),steel,.76))+
  many(21,i=>line(47,y(i*1000),52,y(i*1000),dim,1))+
  axes([10,15,20,25,30],xp)+axes([-25,-10,0,15],xt)+
  path(pressurePath,blue,2.6)+path(temperaturePath,gold,2.6)+
  line(204,56,204,244,fine,1.4);

export function mount(host,opts={}){
  const F=frame(host,{cls:"principle standard-air capin",heading:true,corners:{tl:"Standard atmosphere",tr:"PHAK 4"}});
  const plot=s("svg",{viewBox:"0 0 360 254",class:"full",role:"img"},F.stage);
  plot.innerHTML=grid;
  const overlay=s("g",{},plot);
  const preset=chips(F.ctrl,[[0,"Sea level"],[6000,"6,000 ft"],[18000,"18,000 ft"]],null,
    h=>alt.set(h),{label:"Compare altitudes"});
  const alt=slider(F.ctrl,{label:"Altitude",min:0,max:20000,step:500,value:opts.draft?.state?.alt??0,fmt:feet,oninput:draw});
  F.explainEl.setAttribute("aria-live","polite");
  function draw(h){
    const v=y(h), p=pressure(h), t=standardC(h);
    const above=(p-pressure(h+1000)).toFixed(2);
    const ratio=Math.round(relativePressure(h)*100);
    const press=p.toFixed(2)+" inHg", temp=t.toFixed(1)+" °C";
    preset.set(h);
    alt.input.setAttribute("aria-valuetext",feet(h));
    overlay.innerHTML=label(131,44,press,ink,"middle",17)+label(277,44,temp,ink,"middle",17)+
      line(49,v,346,v,ink,1.2,"4 4")+tick(xp(p),v,6,blue)+tick(xt(t),v,6,gold)+
      many(5,i=>Math.abs(v-y(i*5000))>15?label(41,y(i*5000)+5,i?i*5+"k":"0",dim,"end",14):"")+
      aircraft(25,v,40);
    plot.setAttribute("aria-label",`${feet(h)}. Standard temperature ${temp}. Pressure ${press}, ${ratio}% of sea level. The blue pressure curve bends as the gold temperature line stays straight.`);
    const explain=h===0?"Compare the next 1,000 ft here with the same climb starting at 18,000 ft. Which layer of air weighs more?":
      h>=17500?"Up here pressure is close to half its sea-level value. Each 1,000 ft layer weighs less than one near sea level, so subtracting an inch every time takes too much off.":
      "Compare with the 1.07 inHg drop in the first 1,000 ft. The air above you gets thinner. Each layer weighs less, so the pressure change gets smaller.";
    F.explain(`<b>${ratio}% of sea-level pressure</b><p>Climb another 1,000 ft and temperature drops about 2 °C. Pressure drops <strong>${above} inHg</strong>.</p><p>${explain}</p>`);
  }
  draw(alt.value);
  return {destroy(){
    if(opts.draft)opts.draft.state={alt:alt.value};
    F.destroy();
  }};
}
