// Airport lighting (AIM 2-1 and PHAK 14). Positions and lamp sizes in the
// approach sketches are illustrative. The colors are the teaching signal.
import { chips, slider } from "./base.js?v=9f2f476199";
import { pxScene } from "./kit.js?v=9f2f476199";
import { h,s } from "../core/util.js?v=9f2f476199";
import {beamSection,placeEye,papiColors} from "./light-beams.js?v=9f2f476199";
import { lightReading } from "./light-reading.js?v=9f2f476199";
import { responsive } from "./phone.js?v=9f2f476199";
import { approach, beacon, beacons, colors, pilotControlled, runwayLights, taxiLights } from "./airport-lights.js?v=9f2f476199";

const NAMES = {
  papi:"PAPI", vasi:"VASI", runway:"Runway", taxi:"Taxiway", beacon:"Beacon", pcl:"Pilot-controlled"
};
const positions = {
  below:["red","red","Below glidepath","Both bars are red."],
  on:["red","white","On glidepath","Red over white. The far bar is red and the near bar is white."],
  above:["white","white","Above glidepath","Both bars are white."]
};
const levels = { 7:[1,"High"], 5:[.58,"Medium"], 3:[.27,"Low"] };

const countWhite=pattern=>pattern.filter(c=>c==="white").length;
const papiSignal=pattern=>countWhite(pattern)+" white · "+(pattern.length-countWhite(pattern))+" red";
const vasiSignal=([far,near])=>"Far "+far+" · Near "+near;
function papiState(pattern){
  const deviation=countWhite(pattern)-pattern.length/2;
  if(deviation===0)return "On glidepath";
  const side=deviation>0?"High":"Low";
  return pattern.length===4&&Math.abs(deviation)===1?"Slightly "+side.toLowerCase():side;
}

export const mount = responsive(build);
function build(host, opts, _phone, saved) {
  const values = {papi:opts.initial?.papi??3,units:"4",vasi:"on",runway:"1",taxi:"stop",beacon:"land",...saved.values};
  // On the night arrival another pilot activated the lamps. A late
  // arrival can see their intensity but has no countdown in the cockpit.
  const inUse=opts.initial?.inUse??opts.inUse;
  const pcl = saved.pcl ?? { start:0, count:0, level:inUse?5:0,
    until:inUse?performance.now()+64000:0, inherited:!!inUse };
  let mode = saved.mode ?? opts.mode ?? "papi";
  let lights, timer, count, jump, clock, white, guide;
  const scene = pxScene(host, { cls:"airport-lighting", corners:{tl:"Airport lighting",tr:"AIM 2-1"} }, paint);
  const {F} = scene;
  const control = h("div",{class:"lt-ctrl"});
  const key = h("div",{class:"lt-key viz-key"},h("span",{}),h("b",{}));
  // Keep the mode switch in place while the angle diagram and controls change.
  const profile=s("svg",{viewBox:"0 0 360 133",class:"lt-section","aria-hidden":"true"});
  const read=lightReading("Show path",()=>{
    if(mode==="vasi")return {cases:Object.keys(positions),current:values.vasi};
    // One view for each possible pattern on the selected installation.
    const cases=values.units==="4"?[2.35,2.8,3,3.25,3.65]:[2.35,3,3.65];
    const n=countWhite(papiColors(values.units,values.papi));
    return {cases,current:cases[n]};
  },()=>choose(mode),saved.round);
  key.firstChild.after(read.el);
  F.stage.after(key);
  const tabs=chips(F.ctrl,Object.entries(NAMES),mode,choose,{label:"Lighting"});
  F.root.querySelector(".caption").setAttribute("role","status");
  F.ctrl.append(profile,control);
  F.on(()=>clearTimeout(timer));

  function status(left,right) {
    key.firstChild.textContent=left;
    key.lastChild.textContent=right;
    scene.el.setAttribute("aria-label",NAMES[mode]+". "+left+". "+right);
  }
  function paint(g,W,H){
    switch(mode) {
      case "papi":
      case "vasi": {
        const point=read.round?.value??values[mode];
        const papi=mode==="papi";
        const angle=papi?point:{below:2.3,on:3,above:3.7}[point];
        guide=approach(g,W,H,mode,angle,papi?papiColors(values.units,point):positions[point]);
        break;
      }
      case "runway":
        runwayLights(g,W,H,values.runway); break;
      case "taxi":
        taxiLights(g,W,H,values.taxi==="stop"); break;
      case "beacon":
        beacon(g,W,H,values.beacon); break;
      case "pcl":
        lights=pilotControlled(g,W,H);
        lights.setAttribute("opacity",levels[pcl.level]?.[0]??.03);
        break;
    }
  }
  function setAngle(a){
    const moved=values.papi!==a;
    values.papi=a;
    const pattern=papiColors(values.units,a);
    if(moved)guide?.aim(a);
    placeEye(profile,true,a,pattern);
    const n=countWhite(pattern);
    if(white===n)return;
    white=n;
    guide?.lamps.forEach((unit,i)=>{
      unit.dataset.color=pattern[i];
      unit.setAttribute("fill",colors[pattern[i]]);
    });
    status("Pilot view",papiSignal(pattern));
    F.caption("PAPI",papiState(pattern));
  }

  function readPath({value,shown}){
    const papi=mode==="papi";
    const pattern=papi?papiColors(values.units,value):positions[value].slice(0,2);
    // Make the colors available to screen readers before revealing their meaning.
    status("Pilot view",papi?papiSignal(pattern):vasiSignal(pattern));
    if(!shown){
      F.caption(NAMES[mode],"Low, on path or high?");
      F.explain(papi?"How would the lights change as you descend below this path?":"Which bar changes color as you drop below the glidepath?");
      return;
    }
    placeEye(profile,papi,value,pattern);
    if(papi){
      F.caption("PAPI · "+value.toFixed(2)+"°",papiState(pattern));
      const n=countWhite(pattern),red=pattern.length-n;
      const detail=n===0?"All the lights are red. You’re low, but the lights can’t tell you how far below the path you are.":
        n===pattern.length?"All the lights are white. As you get lower, one turns red when your eye crosses the top line in the side view.":
        n+" white and "+red+" red. Follow your eye down in the side view. Each time it crosses a line, another light turns red.";
      F.explain(detail+' <span class="src">AIM 2-1-2</span>');
    }else{
      F.caption("Two-bar VASI",positions[value][2]);
      F.explain(positions[value][3]+' The near bar changes from white to red as you drop below the glidepath. The far bar is already red by then. <span class="src">AIM 2-1-2</span>');
    }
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
    const angled=mode==="papi"||mode==="vasi",round=read.round;
    read.el.hidden=!angled;
    key.firstChild.hidden=angled;
    key.lastChild.hidden=!!round;
    tabs.el.hidden=!!round;
    F.ctrl.hidden=!!round&&!round.shown;
    profile.style.display=angled?"block":"none";
    profile.innerHTML=angled?beamSection(mode==="papi",values.units):"";
    if(round){
      readPath(round);
    }else if(mode==="papi"){
      slider(control,{label:"Viewing angle",min:2,max:4.2,step:.05,value:values.papi,fmt:a=>a.toFixed(2)+"°",oninput:setAngle});
      const configure=u=>{
        values.units=u;
        white=null;
        guide=null;
        profile.innerHTML=beamSection(true,u);
        setAngle(values.papi);
        F.explain((u==="2"?"One white and one red":"Two whites and two reds")+
          ' bracket this 3° path. Each line marks a different lamp’s color change. Above it you see white, below it red. Confirm alignment with the runway before descending. <span class="src">AIM 2-1-2</span>');
      };
      chips(control,[["4","Four lights"],["2","Two lights"]],values.units,u=>{configure(u);scene.redraw();},{label:"PAPI installation"});
      configure(values.units);
    }else if(mode==="vasi"){
      picks([["below","Low"],["on","On"],["above","High"]],"Position",id=>{
        const [far,near,name,text]=positions[id];
        placeEye(profile,false,id,[far,near]);
        status("Pilot view",vasiSignal([far,near]));
        F.caption("Two-bar VASI",name);
        F.explain(text+' The eye sees white above each transition line and red below it. Find the eye relative to the near and far beams. Check published restrictions. <span class="src">AIM 2-1-2</span>');
      });
    }else if(mode==="runway"){
      picks([["1","6,000 ft"],["short","3,000 ft"],["0","Visual"]],"Instrument runway length or visual runway",id=>{
        const instrument=id!=="0";
        status("Plan view","Landing direction →");
        F.caption("Runway lights",instrument?"Instrument runway":"Visual runway");
        F.explain((instrument?
          "The yellow edges cover the last 2,000 ft or half the runway, whichever is less.":"The runway edge lights are white.")+
          (id==="1"?" Here the centerline changes from white to alternating red and white with 3,000 ft left, then all red for the final 1,000 ft.":"")+
          ' Green faces arrivals. Red marks the far end. The white REIL pair flashes together. Spacing simplified. <span class="src">AIM 2-1-3 to 2-1-5</span>');
      });
    }else if(mode==="taxi"){
      picks([["stop","Stop bar on"],["lead","Stop bar off"]],"Controlled stop bar",id=>{
        const hold=id==="stop";
        status("Taxi direction ↑",hold?"Hold short":"Check clearance");
        F.caption("Taxiway lights",hold?"Red stop bar":"Lead-on lights");
        F.explain((hold?
          'Flashing yellow guard lights draw attention to the hold line. <b>Never cross a lit red stop bar</b>, even with a clearance. Stop and tell ATC about the conflict.':
          'The red bar is off. Alternating <b>green and yellow</b> lights trace the turn onto the runway. You still need explicit ATC clearance to enter or cross. Confirm the runway and check for traffic.')+
          ' <span class="src">AIM 2-1-5 · AIM 2-1-10</span>');
      });
    }else if(mode==="beacon"){
      picks([["land","Land"],["water","Water"],["heli","Heliport"],["mil","Military"]],"Beacon type",id=>{
        status("Flashes per minute",id==="heli"?"30–45":"24–30");
        F.caption(beacons[id][0],beacons[id][1]);
      });
      F.explain('A military beacon flashes white twice between green flashes. In Class B, C, D or E surface areas, a daytime beacon can suggest visibility below 3 miles or a ceiling below 1,000 ft. Check the actual weather. <span class="src">AIM 2-1-9</span>');
    }else{
      const mic=h("button",{class:"chip mic on",type:"button"},"Key the mic");
      count=h("span",{class:"lt-count",role:"status"});
      jump=h("button",{class:"chip lt-jump",type:"button"},"Jump 5 min");
      // Pilots cannot see the airport's timer. Show elapsed practice time
      // only after the learner has actually activated this installation.
      clock=h("span",{class:"lt-clock",role:"timer","aria-label":"Practice time remaining"});
      control.append(mic,jump,h("div",{class:"lt-timing"},count,clock));
      jump.onclick=()=>{
        if(pcl.count||!pcl.level)return;
        pcl.until-=5*60000;
        update(performance.now());
      };
      mic.onclick=()=>{
        const now=performance.now();
        if(pcl.count&&now>=pcl.start+5000)update(now);
        if(!pcl.count)pcl.start=now;
        pcl.count++;
        update(now);
      };
      update(performance.now());
      F.explain('Key the mic seven times in five seconds for high. Then try five for medium or three for low. Each activation restarts 15 minutes. You can time your own clicks, but you can’t see the airport’s clock. Check the Chart Supplement for local settings. <span class="src">AIM 2-1-8</span>');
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
        pcl.inherited=false;
        pcl.until=(n===7?now:pcl.start+5000)+15*60000;
        pcl.result=n+" clicks received";
      }else pcl.result=n+(n===1?" click":" clicks")+". Try 7, 5 or 3.";
    }
    if(pcl.level && now>=pcl.until){
      pcl.level=0; pcl.until=0; pcl.inherited=false; pcl.result="Lights timed out";
    }
    lights?.setAttribute("opacity",levels[pcl.level]?.[0]??.03);
    status("Pilot view",pcl.level?levels[pcl.level][1]+" intensity":"Lights off");
    F.caption("Pilot-controlled lighting",pcl.inherited?"Already on":pcl.level?levels[pcl.level][1]+" intensity":"Start with 7 clicks");
    count.textContent=pcl.count?
      pcl.count+(pcl.count===1?" click":" clicks")+" · "+Math.ceil((pcl.start+5000-now)/1000)+" s left":
      pcl.result||(pcl.inherited?"Time left unknown":"5 seconds per set");
    jump.disabled=!!pcl.count||!pcl.level;
    clock.hidden=!!pcl.count||!pcl.level||pcl.inherited;
    if(clock.hidden)clock.textContent="";
    if(pcl.count){
      const next=1000-((now-pcl.start)%1000);
      timer=setTimeout(()=>update(performance.now()),Math.max(8,next));
    }else if(pcl.inherited)timer=setTimeout(()=>update(performance.now()),pcl.until-now);
    else if(pcl.level)tick();
  }
  function tick(){
    const now=performance.now(),ms=pcl.until-now;
    if(ms<=0){update(now);return;}
    const left=Math.ceil(ms/1000);
    clock.textContent=Math.floor(left/60)+":"+String(left%60).padStart(2,"0")+" left";
    // Avoid recalculating or announcing the entire illustration every second.
    timer=setTimeout(tick,Math.max(10,ms-(left-1)*1000));
  }
  choose(mode);
  return { snapshot:()=>({mode,values,pcl,round:read.round}), destroy:()=>F.destroy() };
}
