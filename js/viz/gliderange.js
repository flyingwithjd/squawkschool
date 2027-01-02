// Constant sink, horizontal airspeed and wind over flat ground. The still-air
// reach follows the 172S maximum glide chart (POH Fig 3-1): about 1.5 NM per
// 1,000 ft. At 70 kt that works out to roughly 780 ft/min.
import { h, s } from "../core/util.js?v=c2f8d58401";
import { frame, chips, slider } from "./base.js?v=c2f8d58401";

import {ridges,hangar,pine} from "./drafting.js?v=c2f8d58401";
const plane=new URL("../../assets/skyhawk-small.webp",import.meta.url).href;
const horizontal=70, perThousand=1.5, field=4.5, breeze=14, reach=8;
const sink=horizontal*1000/(60*perThousand);
export function footprint(height,wind) {
  const still=height*perThousand/1000, minutes=still*60/horizontal;
  const speed=horizontal+wind;
  const nm=still*speed/horizontal, gap=nm-field;
  return {minutes,speed,nm,still,delta:Math.abs(gap)<1e-9?0:gap};
}
const decimal=n=>Number(n.toFixed(1)).toString();
const ft=n=>n.toLocaleString("en-US")+" ft";

export function mount(host) {
  const F=frame(host,{cls:"glide-range route-lesson",heading:true,
    corners:{tl:"Glide range", tr:"Groundspeed"}});
  const chart=s("svg",{class:"full",role:"img"},F.stage);
  const height=slider(F.ctrl,{label:"Height",min:1000,max:4000,step:1000,value:3000,fmt:ft,oninput:update});
  const wind=chips(F.ctrl,[[String(-breeze),"Headwind"],["0","Calm"],[String(breeze),"Tailwind"]],String(-breeze),update,{label:"Wind along the path"});
  const title=h("h3"), explanation=h("p"), compare=h("p",{class:"assumptions"});
  F.explainEl.append(h("div",{"aria-live":"polite","aria-atomic":"true"},title,explanation),compare);
  F.explainEl.style.display="block";

  const gold="#ffc260",ice="#b6d1ee",chalk="#eff4fd";
  const line=(d,stroke,width=1,dash="")=>s("path",{d,fill:"none",stroke,"stroke-width":width,"stroke-dasharray":dash},chart);
  const label=(x,y,text,fill=ice,size=13,anchor="middle")=>{
    s("text",{x,y,fill,"font-family":"var(--mono)","font-size":size,"text-anchor":anchor},chart).textContent=text;
  };
  function draw(){
    const W=F.stage.clientWidth,H=F.stage.clientHeight;
    if(!W||!H)return;
    const ftAbove=height.value,w=+wind.value;
    const {nm,still,delta}=footprint(ftAbove,w);
    const right=W-16, origin=Math.min(95,Math.max(47,W*.13)), base=H-51;
    const x=n=>origin+(right-origin)*n/reach;
    const y=a=>base-(base-52)*a/4000;
    chart.replaceChildren();
    chart.setAttribute("viewBox",`0 0 ${W} ${H}`);
    s("rect",{width:W,height:base,fill:"#102033"},chart);
    // Distant landmarks sit behind the plotted height scale. The glide
    // calculation still assumes a flat, obstacle-free corridor to the field.
    s("g",{transform:`translate(0 ${base}) scale(${W/360} 1)`,opacity:.62},chart).innerHTML=ridges(0,35);
    s("g",{opacity:.8},chart).innerHTML=hangar(x(field)+3,base-1,.75)+
      Array.from({length:13},(_,i)=>pine(x(.5+i*.18),base,.3+.2*Math.sin(3*i+1))).join("");
    s("rect",{y:base,width:W,height:H-base,fill:"#111e26"},chart);
    for(let tick=0;tick<=reach;tick++){
      line(`M${x(tick)} 0V${base}`,"#82b5dc1c");
      if(tick%2===0||W>540) {
        line(`M${x(tick)} ${base}v7`,ice);
        if(Math.abs(x(tick)-x(field))>(W<470?34:30))label(x(tick),base+24,String(tick));
      }
    }
    for(let a=1000;a<=4000;a+=1000)line(`M0 ${y(a)}H${W}`,"#82b5dc1c",1,"4 4");
    line(`M0 ${base}H${W}`,"#779898");
    // Keep a fixed, recognizable destination. Mark the distance between the
    // end of the glide and the field separately from the flight path.
    line(`M${x(field)} ${base-33}V${base+7}`,chalk,1.5,"4 3");
    line(`M${x(field)} ${base}h${(right-origin)/12}`,chalk,5);
    label(x(field),base+24,W<470?"Field":String(field),chalk);
    label(x(field),base+42,W<470?field+" NM":"Field · "+field+" NM",ice,12);
    if(W>=470)label(14,base+24,"NM",ice,13,"start");
    const sy=y(ftAbove);
    if(w!==0){
      line(`M${origin} ${sy}L${x(still)} ${base}`,ice,1.5,"5 5");
      s("circle",{cx:x(still),cy:base,r:3,fill:ice},chart);
    }
    line(`M${origin} ${base}V${sy}`,ice,1.1,"3 4");
    line(`M${origin} ${sy}L${x(nm)} ${base}`,gold,2.4);
    for(let minute=1;minute<ftAbove/sink;minute++){
      s("circle",{cx:x((horizontal+w)*minute/60),cy:y(ftAbove-minute*sink),r:3.6,
        fill:"#122234",stroke:gold,"stroke-width":1.55},chart);
    }
    s("circle",{cx:x(nm),cy:base,r:5,fill:gold,stroke:"#41372a","stroke-width":1.5},chart);
    if(delta) {
      line(`M${x(nm)} ${base+6}v4H${x(field)}v-4`,gold,1.8);
    }
    const gap=delta===0?"No margin":decimal(Math.abs(delta))+" NM "+(delta<0?"short":"past");
    const calloutX=Math.min(W-62,x(field));
    const aboveLine=(base-sy)*(1-(calloutX-56-origin)/(x(nm)-origin));
    const calloutY=base-Math.max(49,Math.ceil(aboveLine)+18);
    line(`M${x(field)} ${calloutY+8}V${base-30}`,chalk,1.1,"4 3");
    s("rect",{x:calloutX-56,y:calloutY-16,width:112,height:23,rx:5,fill:"#091524",stroke:"#725e3f"},chart);
    label(calloutX,calloutY,gap,gold,13);
    const span=Math.min(origin*1.64,113);
    s("image",{x:-span/2,y:-span*.166,width:span,height:span*.332,
      href:plane,transform:`translate(${origin} ${sy}) rotate(4) scale(-1,1)`},chart);
    label(origin,sy-span*.17-7,ft(ftAbove),gold,W<400?12:14);
    if(w){
      line(`M${W-118} 19h24`,gold,2.3);
      label(W-12,23,w>0?breeze+" kt →":"← "+breeze+" kt",gold,14,"end");
      line(`M${W-118} 41h24`,ice,1.5,"5 4");
      label(W-12,45,"Calm",ice,14,"end");
    }else label(W-12,23,"Calm",gold,14,"end");
  }
  function update(){
    const w=+wind.value, h=height.value;
    const {minutes,speed,nm,delta,still}=footprint(h,w);
    const duration=decimal(minutes)+" min",distance=decimal(nm)+" NM";
    const difference=decimal(Math.abs(delta));
    F.corner("tr",speed+" kt over ground");
    chart.setAttribute("aria-label",`Gliding from ${ft(h)} above the field, ${speed} kt over the ground, ${duration} aloft, ${distance} traveled. The field is ${field} NM away.`);
    height.input.setAttribute("aria-valuetext",ft(h)+" above the field");
    title.textContent=distance+" · "+duration+" aloft";
    explanation.textContent=(w?`With a ${Math.abs(w)} kt ${w<0?"headwind":"tailwind"}, you travel ${decimal(Math.abs(nm-still))} NM ${w<0?"less":"farther"} than in calm air. `:"Try a headwind. Does the time aloft change? ")+
      (delta===0?"You reach the field with no height to spare.":delta<0?`You fall ${difference} NM short of the field.`:`You could glide ${difference} NM past the field in a straight line.`);
    compare.textContent="Each ring marks one minute. The model matches the 172S glide chart, about 1.5 NM per 1,000 ft in still air: 70 kt through the air and about 780 ft/min down over flat ground. Height is exaggerated. Leave room for turns and the approach.";
    draw();
  }
  const observer=new ResizeObserver(draw);
  observer.observe(F.stage);
  F.on(()=>observer.disconnect());
  update();
  return F;
}
