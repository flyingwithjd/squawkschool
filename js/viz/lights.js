// Airport lighting (AIM 2-1 and PHAK 14). Positions and lamp sizes in the
// approach sketches are illustrative. The colors are the teaching signal.
import { chips, slider } from "./base.js?v=b94f0f3eeb";
import { pxScene } from "./kit.js?v=b94f0f3eeb";
import { h } from "../core/util.js?v=b94f0f3eeb";
import { responsive } from "./phone.js?v=b94f0f3eeb";
import { approach, beacon, beacons, colors, pilotControlled, runwayLights, taxiLights } from "./airport-lights.js?v=b94f0f3eeb";

const NAMES = {
  papi:"PAPI", vasi:"VASI", runway:"Runway", taxi:"Taxiway", beacon:"Beacon", pcl:"Pilot-controlled"
};
const positions = {
  below:["red","red","Below glidepath","Both bars are red."],
  on:["red","white","On glidepath","Red over white. The far bar is red and the near bar is white."],
  above:["white","white","Above glidepath","Both bars are white."]
};
const levels = { 7:[1,"High"], 5:[.58,"Medium"], 3:[.27,"Low"] };

export const mount = responsive(build);
function build(host, opts, _phone, saved) {
  const values = {papi:3,vasi:"on",runway:"1",beacon:"land",...saved.values};
  const pcl = saved.pcl ?? { start:0, count:0, level:0, until:0 };
  let mode = saved.mode ?? opts.mode ?? "papi";
  let lights, timer, count, white, guide;
  const scene = pxScene(host, { cls:"airport-lighting", corners:{tl:"Airport lighting",tr:"AIM 2-1"} }, paint);
  const {F} = scene;
  const control = h("div",{class:"lt-ctrl"});
  const key = h("div",{class:"lt-key viz-key"},h("span",{}),h("b",{}));
  F.stage.after(key);
  chips(F.ctrl,Object.entries(NAMES),mode,choose,{label:"Lighting"});
  F.ctrl.append(control);
  F.on(()=>clearTimeout(timer));

  function status(left,right) {
    key.firstChild.textContent=left;
    key.lastChild.textContent=right;
    scene.el.setAttribute("aria-label",NAMES[mode]+". "+left+". "+right);
  }
  function paint(g,W,H){
    switch(mode) {
      case "papi":
        guide=g;
        approach(g,W,H,mode,3,[0,1,2,3].map(i=>i<white?"white":"red"));
        setAngle(values.papi);
        break;
      case "vasi":
        approach(g,W,H,mode,3,positions[values.vasi]); break;
      case "runway":
        runwayLights(g,W,H,values.runway==="1"); break;
      case "taxi":
        taxiLights(g,W,H); break;
      case "beacon":
        beacon(g,W,H,values.beacon); break;
      case "pcl":
        lights=pilotControlled(g,W,H);
        lights.setAttribute("opacity",levels[pcl.level]?.[0]??.03);
        break;
    }
  }
  // Outside to inside for a four-unit PAPI on the left. Change the existing
  // lamps and sight line while dragging, without reconstructing the runway.
  function setAngle(a) {
    values.papi=a;
    const n=[2.5,2+50/60,3+10/60,3.5].filter(v=>a>v).length;
    if(guide){
      const scale=1+(a-3)*.105;
      guide.setAttribute("transform",`translate(0 ${(1-scale)*(scene.H-19)}) scale(1 ${scale})`);
      if(n!==white) guide.querySelectorAll(".lt-guide").forEach((unit,i)=>{
        const color=i<n?"white":"red";
        unit.dataset.color=color;
        unit.setAttribute("fill",colors[color]);
      });
    }
    if(white===n)return;
    white=n;
    status("Pilot view",n+" white · "+(4-n)+" red");
    F.caption("PAPI",["Low","Slightly low","On glidepath","Slightly high","High"][n]);
  }

  function choose(next) {
    clearTimeout(timer);
    guide=null; lights=null; white=null;
    mode=next;
    control.replaceChildren();
    F.root.dataset.lighting=mode;
    const picks=(options,label,change)=>{
      chips(control,options,values[mode],v=>{values[mode]=v;change(v);scene.redraw()}, {label});
      change(values[mode]);
    };
    if(mode==="papi"){
      slider(control,{label:"Your glidepath",min:2,max:4.2,step:.05,value:values.papi,fmt:a=>a.toFixed(2)+"°",oninput:setAngle});
      setAngle(values.papi);
      F.explain('Two white and two red mark this example 3° path. More white means high. More red means low. Align with the runway before descending. Check the published angle and restrictions. <span class="src">AIM 2-1-2</span>');
    }else if(mode==="vasi"){
      picks([["below","Low"],["on","On"],["above","High"]],"Position",id=>{
        const [far,near,name,text]=positions[id];
        status("Pilot view","Far "+far+" · Near "+near);
        F.caption("Two-bar VASI",name);
        F.explain(text+' This example uses a 3° path. Check the published angle and restrictions. <span class="src">AIM 2-1-2</span>');
      });
    }else if(mode==="runway"){
      picks([["1","Instrument"],["0","Visual"]],"Runway",id=>{
        const instrument=id==="1";
        status("Plan view","Landing direction →");
        F.caption("Runway lights",instrument?"Instrument runway":"Visual runway");
        F.explain((instrument?
          "White edge lights turn yellow over the last 2,000 ft or half the runway, whichever is less.":"The runway edge lights are white.")+
          ' The threshold shows green to arrivals. The far end shows red. The two flashing white lights identify the threshold (REIL). <span class="src">AIM 2-1-3, 2-1-4</span>');
      });
    }else if(mode==="taxi"){
      status("Plan view","Taxi direction ↑");
      F.caption("Taxiway lights","Blue edges, green center");
      F.explain('Yellow guard lights flash at the holding position. <b>Never cross a lit red stop bar</b>, even with a clearance. <span class="src">AIM 2-1-10</span>');
    }else if(mode==="beacon"){
      picks([["land","Land"],["water","Water"],["heli","Heliport"],["mil","Military"]],"Beacon type",id=>{
        status("Flashes per minute",id==="heli"?"30–45":"24–30");
        F.caption(beacons[id][0],beacons[id][1]);
      });
      F.explain('A military beacon flashes white twice between green flashes. In Class B, C, D or E surface areas, a daytime beacon can suggest visibility below 3 miles or a ceiling below 1,000 ft. Check the actual weather. <span class="src">AIM 2-1-9</span>');
    }else{
      const mic=h("button",{class:"chip mic on",type:"button"},"Key the mic");
      count=h("span",{class:"lt-count",role:"status"});
      control.append(mic,count);
      mic.onclick=()=>{
        const now=performance.now();
        if(pcl.count&&now>=pcl.start+5000)update(now);
        if(!pcl.count)pcl.start=now;
        pcl.count++;
        update(now);
      };
      update(performance.now());
      F.explain('Key the mic seven times in five seconds for high. For medium or low, try five or three clicks, then wait. Each activation in this example restarts a 15-minute timer. Check the Chart Supplement for local settings and frequency. <span class="src">AIM 2-1-8</span>');
    }
    scene.redraw();
  }
  // Three and five presses are also prefixes of seven. Don't switch the
  // intensity early. Rotate, open another mode, or leave and resume a set.
  function update(now) {
    clearTimeout(timer);
    if(pcl.count && (pcl.count===7 || now>=pcl.start+5000)){
      const n=pcl.count;
      pcl.count=0;
      if(levels[n]){
        pcl.level=n;
        pcl.until=(n===7?now:pcl.start+5000)+15*60000;
        pcl.result=n+" clicks received";
      }else pcl.result=n+(n===1?" click":" clicks")+". Try 7, 5 or 3.";
    }
    if(pcl.until && now>=pcl.until){
      pcl.level=0; pcl.until=0; pcl.result="Lights timed out";
    }
    lights?.setAttribute("opacity",levels[pcl.level]?.[0]??.03);
    status("Pilot view",pcl.level?levels[pcl.level][1]+" intensity":"Lights off");
    F.caption("Pilot-controlled lighting",pcl.level?levels[pcl.level][1]+" intensity":"Start with 7 clicks");
    count.textContent=pcl.count?
      pcl.count+(pcl.count===1?" click":" clicks")+" · "+Math.ceil((pcl.start+5000-now)/1000)+" s left":
      pcl.result||"5 seconds per set";
    if(pcl.count){
      const next=1000-((now-pcl.start)%1000);
      timer=setTimeout(()=>update(performance.now()),Math.max(8,next));
    }else if(pcl.level)timer=setTimeout(()=>update(performance.now()),pcl.until-now);
  }
  choose(mode);
  return { snapshot:()=>({mode,values,pcl}), destroy:()=>F.destroy() };
}
