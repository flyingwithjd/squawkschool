// A fixed-speed comparison, never a distance-to-land prediction.
// Use pressure altitude for station pressure. Vapor pressure and the
// virtual-temperature correction follow NWS El Paso weather calculators
// https://www.weather.gov/epz/wxcalc_densityaltitude
import {dryAir,relativePressure} from "./isa.js?v=c2f8d58401";
import {frame,loop,slider,svg} from "./base.js?v=c2f8d58401";
import {h,s} from "../core/util.js?v=c2f8d58401";
import {river,road} from "./map-ink.js?v=c2f8d58401";
import {overhead} from "./drafting.js?v=c2f8d58401";
import {box,dim,gold,blue,line,label,many,path,dot,group,ink} from "./plot.js?v=c2f8d58401";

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
// The same ground and distance marks in both rows. The bright rule
// marks the center of the enlarged airplane, independent of its nose.
function strip(){
  const orchard=(a,b,n)=>many(n,i=>dot(a+(i%4)*6,b+Math.floor(i/4)*6,2,"#25423e","#436157",.5));
  const barn=(x,y,r)=>group(box(-7,-3,15,8,"#0b1420","none",0)+
    box(-8,-5,14,8,"#704541","#b4806c",.7)+box(-7,-4,12,3,"#ab705a","none",0)+
    line(-8,-1,6,-1,"#cda586",.85)+dot(11,-1,3,"#384859","#74838c",.9),x,y,r);
  return box(0,-26,360,52,"#162c31","none",0)+
    path("M0 -26H101L104 11L51 14L0 3Z M136 -26H171L166 -1L147 14L134 14Z M200 9L264 3V26H200Z M298 -26H360V-7L298 -1Z","none",0,"#383931")+
    path("M0 3L51 14L91 14V26H0Z M197 -26H231L230 5L195 8Z M303 -3L360 -9V26H308Z","none",0,"#1c3937")+
    many(8,i=>line(1+i*5,-25,-4+i*5,3+i,"#5f5541",.72)+line(137,-24+i*4,168,-24+i*4,"#5b513d",.7)+
      line(207+i*7,9-i*.69,208+i*7,25,"#59533f",.75)+line(305+i*7,-24,306+i*7,-4-i*.7,"#5e523d",.75))+
    orchard(110,-21,16)+orchard(202,-20,12)+orchard(310,3,12)+
    river("M181 -27C177 -14 167 -12 178 -4S196 5 184 16Q176 20 178 27",8)+
    path("M184 -26C181 -11 164 -12 181 -4 M190 8Q191 13 184 17","#6796c3",1.25)+
    road("M0 3L51 14L135 10L195 9L263 3L360 -7",1.9)+
    road("M93 27L92 12L89 -27M282 27L277 -27",1.15)+
    path("M176 7H200M176 12H200","#a2a999",1.2)+line(176,9.5,200,9.5,"#677279",3.2)+
    barn(71,-15,1)+barn(289,13,-8)+
    line(0,-26,360,-26,"#394953",.8)+line(0,26,360,26,"#394953",.8);
}
export function mount(host,{draft={}}={}){
  const st=draft.distance??={pa:5000,t:30,rh:0,sec:0};
  const F=frame(host,{cls:"air-mile",heading:true,corners:{tl:"Both at 65 KIAS",tr:"No wind"}});
  const art=svg(F.stage,"0 0 360 228");
  art.setAttribute("role","img");
  F.stage.style.aspectRatio="360/228";
  const state=s("g",{},art);
  const fields=`<svg x="0" y="-26" width="360" height="52" viewBox="0 -26 360 52" overflow="hidden">${strip()}</svg>`;
  state.innerHTML=group(fields,0,59)+group(fields,0,176)+
    many(4,i=>line(x(500*i),33,x(500*i),85,"#71869b99",1,"3 4")+line(x(500*i),150,x(500*i),203,"#71869b99",1,"3 4")+
      box(x(500*i)-27,92,54,22,"#0c1623")+
      label(x(500*i),108,i===3?"1500 ft":String(i*500),dim,"middle",i===3?13:15));
  // The lower strip includes the moving sea-level reference. Connect
  // center marks, so students can compare even overlapping silhouettes.
  const baseline=s("path",{stroke:blue,"stroke-width":1.6,"stroke-dasharray":"4 3"},art);
  const gap=s("path",{class:"mile-gap",stroke:gold,"stroke-width":2,fill:"none"},art);
  const tracks=[0,1].map(i=>{
    const row=s("g",{transform:`translate(0 ${i?176:59})`},art);
    const c=i?gold:blue;
    const left=s("text",{x:12,y:-36,fill:c,"font-size":15},row);
    left.textContent=i?"Your air":"Sea level · ISA";
    const right=s("text",{x:348,y:-36,fill:ink,"font-size":15,"text-anchor":"end"},row);
    const trail=s("path",{stroke:c,"stroke-width":2.3,"stroke-dasharray":"6 4",opacity:.89},row);
    const plane=s("g",{class:"mile-plane"},row);
    plane.innerHTML=box(-21,-21,42,42,"#07101d80","none",14)+overhead(0,0,58,90);
    const ref=s("path",{d:"M0 -26v11M0 26v-11",stroke:c,"stroke-width":2.2},row);
    return (tas,elapsed,readout)=>{
      const d=tas*ftPerSec*elapsed;
      const measured=tas*ftPerSec*st.sec;
      if(readout)right.textContent=`${tas.toFixed(1)} KTAS · ${feet(measured)}`;
      trail.setAttribute("d",`M${x(0)} 0H${x(d)}`);
      plane.setAttribute("transform",`translate(${x(d)} 0)`);
      ref.setAttribute("transform",`translate(${x(d)} 0)`);
      return measured;
    };
  });
  const result=h("strong",{class:"distance-compare viz-key","aria-live":"polite"});
  F.stage.after(result);
  let playing=false,elapsed=0;
  const play=h("button",{type:"button",class:"chip fly-both"});
  F.ctrl.append(play);
  const input=(key,label,min,max,step,fmt)=>slider(F.ctrl,{label,min,max,step,fmt,value:st[key],oninput:v=>{
    st[key]=v;
    if(playing)pause(st.sec);
    else draw();
  }});
  const time=input("sec","Time",0,10,.1,v=>v.toFixed(1)+" s");
  time.el.querySelector("output").setAttribute("aria-live","off");
  input("pa","Pressure altitude",0,9000,250,feet);
  input("t","Temperature",0,40,1,v=>v+" °C");
  input("rh","Relative humidity",0,100,5,v=>v+"%");
  const desc=h("p"),summary=h("div",{class:"density-shift"});
  F.explainEl.style.display="";
  F.explainEl.append(summary,desc,h("p",{class:"assumptions"},"Level flight in still air. True airspeed equals groundspeed. Both airplanes are enlarged. Instrument, position and compressibility errors are ignored."));
  const motion=loop(F,(_,dt)=>{
    elapsed=Math.min(10,elapsed+dt/1000);
    if(elapsed===10){pause();return false;}
    const sec=Math.floor(elapsed*10)/10;
    const readout=sec!==st.sec;
    if(readout){st.sec=sec;time.set(sec,false);}
    position(elapsed,readout);
  },{always:true});
  motion.stop();
  // Tab changes keep the illustration mounted. Preserve the student's
  // position, but make resuming a deliberate action on the return trip.
  const pane=host.closest(".lesson-pane");
  if(pane){
    const container=pane.parentElement;
    const onSwitch=()=>{if(playing&&pane.hidden)pause();};
    container.addEventListener("lesson-pane",onSwitch);
    F.on(()=>container.removeEventListener("lesson-pane",onSwitch));
  }
  function pause(sec=Math.round(elapsed*10)/10){
    motion.stop();
    playing=false;
    st.sec=sec;
    time.set(sec,false);
    result.setAttribute("aria-live","polite");
    draw();
  }
  play.addEventListener("click",()=>{
    if(playing){pause();return;}
    if(st.sec===10)st.sec=0;
    elapsed=st.sec;
    playing=true;
    play.classList.add("flying");
    play.textContent="Pause";
    art.setAttribute("aria-label","Comparing distance in still air at 65 KIAS. Pause to read both distances.");
    result.setAttribute("aria-live","off");
    time.set(st.sec,false);
    position(elapsed,true);
    motion.start();
  });
  let air;
  function position(elapsed,readout){
    const {sec}=st;
    const {tas}=air;
    const standard=tracks[0](speed,elapsed,readout);
    const actual=tracks[1](tas,elapsed,readout);
    const a=x(speed*ftPerSec*elapsed), b=x(tas*ftPerSec*elapsed);
    baseline.setAttribute("d",Math.abs(a-b)<1?"":`M${a} 150V212`);
    gap.setAttribute("d",Math.abs(a-b)<1?"":`M${a} 211V221M${a} 216H${b}M${b} 202V221`);
    if(!readout)return;
    const diff=Math.round(actual-standard);
    result.textContent=diff?feet(Math.abs(diff))+(diff>0?" farther":" less")+" in "+sec+" s":sec?"Same distance to the nearest foot":"Both start here";
    if(!playing)art.setAttribute("aria-label",`No wind. Both at 65 KIAS. Standard sea level, ${feet(standard)} in ${sec} seconds. Your air, ${tas.toFixed(1)} knots true and ${feet(actual)}. ${result.textContent}.`);
  }
  function draw(){
    const {pa,t,rh,sec}=st;
    air=compareAir(pa,t,rh);
    const {da,sigma,humidityRise}=air;
    play.classList.remove("flying");
    play.textContent=sec>0&&sec<10?"Resume":"Fly 10 s";
    position(sec,true);
    summary.textContent=`Density altitude ≈ ${feet(da)}`;
    desc.textContent=`Air density is ${(sigma*100).toFixed(1)}% of standard sea level. ${rh?"Water vapor raises this density altitude about "+feet(10*Math.round(humidityRise/10))+" above the dry-air estimate.":"Raise the humidity to see how water vapor changes the result."} Distances round independently.`;
  }
  draw();
  return F;
}
