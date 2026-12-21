// A fixed-speed comparison, never a distance-to-land prediction.
// Use pressure altitude for station pressure. Vapor pressure and the
// virtual-temperature correction follow NWS El Paso weather calculators
// https://www.weather.gov/epz/wxcalc_densityaltitude
import {dryAir,relativePressure} from "./isa.js?v=c7741bf882";
import {frame,slider,svg} from "./base.js?v=c7741bf882";
import {h,s} from "../core/util.js?v=c7741bf882";
import {overhead,halo,steel} from "./drafting.js?v=c7741bf882";
import {box,dim,gold,blue,line,label,many,group,ink} from "./plot.js?v=c7741bf882";

const speed=65;
const ftPerSec=1852/.3048/3600;
const feet=n=>Math.round(n).toLocaleString("en-US")+" ft";
export function compareAir(pa,c,rh){
  const e=rh/100*6.11*10**(7.5*c/(237.3+c));
  const p=1013.25*relativePressure(pa);
  const virtual=(273.15+c)/(1-.378*e/p);
  const {da,sigma}=dryAir(pa,virtual-273.15);
  const tas=speed/Math.sqrt(sigma);
  return {da,sigma,tas,humidityRise:da-dryAir(pa,c).da};
}

const x=ft=>30+ft*.2;
function strip(c){
  return box(0,-26,360,52,"#121f31","none",0)+
    many(10,i=>line(10+37*i,-25,5+37*i,25,"#1a2d43",.86))+
    box(0,-15,360,30,"#1b3048","none",0)+
    many(2,j=>line(0,j?14:-14,360,j?14:-14,steel,.83)+
      many(13,i=>halo(2+i*30,j?17:-17,3,"#e9e3cf")))+
    many(14,i=>line(7+i*26,0,19+i*26,0,"#899fb7",1.5))+
    many(5,i=>line(18+i*2.7,-12,18+i*2.7,-3,c,1.2)+line(18+i*2.7,3,18+i*2.7,12,c,1.2));
}
export function mount(host,{draft={}}={}){
  const st=draft.distance??={pa:5000,t:30,rh:0,sec:10};
  const F=frame(host,{cls:"air-mile",heading:true,corners:{tl:"Both at 65 KIAS",tr:"No wind"}});
  const art=svg(F.stage,"0 0 360 228");
  art.setAttribute("role","img");
  F.stage.style.aspectRatio="360/228";
  const state=s("g",{},art);
  state.innerHTML=group(strip(blue),0,59)+group(strip(gold),0,176)+
    many(4,i=>line(x(500*i),33,x(500*i),85,"#71869b99",1,"3 4")+line(x(500*i),150,x(500*i),203,"#71869b99",1,"3 4")+
      box(x(500*i)-27,92,54,22,"#0c1623")+
      label(x(500*i),108,String(i*500),dim))+
    label(180,222,"DISTANCE  ·  FT",dim,"middle",13);
  const tracks=[0,1].map(i=>{
    const row=s("g",{transform:`translate(0 ${i?176:59})`},art);
    const c=i?gold:blue;
    const left=s("g",{},row),right=s("g",{},row);
    const trail=s("rect",{x:x(0),y:-3,height:6,rx:3,fill:c,opacity:.51},row);
    const plane=s("g",{class:"mile-plane"},row);
    plane.innerHTML=box(-23,-21,46,42,"#07101dc4","none",16)+overhead(0,0,61,90);
    const ref=s("line",{y1:-26,y2:26,stroke:c,"stroke-width":1.25},row);
    return (title,tas,sec)=>{
      const d=tas*ftPerSec*sec;
      left.innerHTML=label(12,-36,title,c,"start",15);
      right.innerHTML=label(348,-36,`${tas.toFixed(1)} kt  ·  ${feet(d)}`,ink,"end",15);
      trail.setAttribute("width",x(d)-x(0));
      plane.setAttribute("transform",`translate(${x(d)} 0)`);
      ref.setAttribute("x1",x(d));
      ref.setAttribute("x2",x(d));
      return d;
    };
  });
  const result=h("strong",{class:"distance-compare viz-key","aria-live":"polite"});
  F.stage.after(result);
  const input=(key,label,min,max,step,fmt)=>{
    slider(F.ctrl,{label,min,max,step,fmt,value:st[key],oninput:v=>{st[key]=v;draw();}});
  };
  input("sec","Time",0,10,.5,v=>v.toFixed(1)+" s");
  input("pa","Pressure altitude",0,9000,250,feet);
  input("t","Temperature",0,40,1,v=>v+" °C");
  input("rh","Relative humidity",0,100,5,v=>v+"%");
  const desc=h("p"),summary=h("div",{class:"density-shift"});
  F.explainEl.style.display="";
  F.explainEl.append(summary,desc,h("p",{class:"assumptions"},"Steady level flight. True speed equals groundspeed here. Assume no instrument, position or compressibility error. Airplanes enlarged. Practice only."));
  function draw(){
    const {pa,t,rh,sec}=st;
    const {da,sigma,tas,humidityRise}=compareAir(pa,t,rh);
    const standard=tracks[0]("Sea level · ISA",speed,sec);
    const actual=tracks[1]("Your air",tas,sec);
    const diff=Math.round(actual-standard);
    result.textContent=diff?feet(Math.abs(diff))+(diff>0?" farther":" less")+" in "+sec+" s":sec?"Same distance to the nearest foot":"Both start here";
    summary.textContent=`Density altitude ≈ ${feet(da)}`;
    desc.textContent=`Air density is ${(sigma*100).toFixed(1)}% of standard sea level. ${rh?"Water vapor raises this density altitude about "+feet(10*Math.round(humidityRise/10))+" above the dry-air estimate.":"Raise the humidity to see how water vapor changes the result."}${sec?" Distances round independently.":""}`;
    art.setAttribute("aria-label",`No wind. Both at 65 KIAS. Standard sea level, ${feet(standard)} in ${sec} seconds. Your air, ${tas.toFixed(1)} knots true and ${feet(actual)}. ${result.textContent}.`);
  }
  draw();
  return F;
}
