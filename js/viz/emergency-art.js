// The panel is a crop of Flight Lab's Canvas texture. Off-panel items use
// small schematics, so no 3D context or network fetch is needed on a phone.
import { h, s } from "../core/util.js?v=89951ae3a1";
import { ACC } from "./base.js?v=89951ae3a1";
import { T, sidePlane, topPlane } from "./shapes.js?v=89951ae3a1";
import { paintPanel } from "./flightdeck.js?v=89951ae3a1";
import { finishPanel, panelTargets, panelState } from "./flow-panel.js?v=89951ae3a1";

const stateFor={
  idle:{throttle:0,opening:0},cut:{mixture:0},rich:{mixture:100},
  up:{flaps:0},keyOn:{ignition:"BOTH"},keyOff:{ignition:"OFF"},
  stby:{standbyOn:false},master:{master:false,alternator:false},
  pumpOn:{pump:true},pumpOff:{pump:false},avionics:{avionics:false,bus2:false},
  rest:{beacon:false,pitot:false,nav:false,landing:false,strobe:false,pump:false},
  speed:{ias:70},glide:{ias:68},fireSpeed:{ias:100}
};
const zones={
  idle:"thr",cut:"mix",rich:"mix",up:"flp",keyOff:"key",keyOn:"key",
  stby:"stby",master:"malt",pumpOn:"pump",pumpOff:"pump",speed:"asi",glide:"asi",fireSpeed:"asi"
};
function panel(glass,steps,n) {
  const key=steps[n].key;
  const id=key==="avionics"?(glass?"bus1":"avn"):zones[key];
  if(!id)return;
  const state=panelState("descent",glass,[]);
  for(const item of steps.slice(0,n+1))Object.assign(state,stateFor[item.key]);
  state.starting=["thr","key"].includes(id);
  state.showMixture=id==="mix";
  state.opening=0;
  const targets=panelTargets(glass);
  let [x,y,w,height]=targets[id];
  if(key==="master" || (glass&&key==="avionics"))w+=46;
  if(key==="fireSpeed"&&glass)[x,y,w,height]=[697,65,102,102];
  const pad=6, zoom=Math.min(172/(height+pad*2),328/(w+pad*2));
  const canvas=h("canvas",{width:840,height:440});
  const c=canvas.getContext("2d");
  c.scale(2*zoom,2*zoom);
  c.translate(210/zoom-x-w/2,110/zoom-y-height/2);
  c.save();
  paintPanel(c,state);
  finishPanel(c,state);
  c.restore();
  // Dim neighboring controls, retaining their landmarks and labels.
  c.beginPath();
  c.rect(-500,-500,2500,1700);
  c.roundRect(x-pad,y-pad,w+2*pad,height+2*pad,8);
  c.fillStyle="rgba(4,11,20,.49)";
  c.fill("evenodd");
  c.beginPath();
  c.roundRect(x-pad,y-pad,w+2*pad,height+2*pad,8);
  c.strokeStyle=ACC;c.lineWidth=2/zoom;c.stroke();
  return canvas;
}

const ink="#d0e1ee", dim="#6a859e", dark="#122234";
function schematic(key) {
  const el=s("svg",{viewBox:"0 0 420 220","aria-hidden":"true"});
  function path(d,color=ink,w=2,fill="none",attrs={}) {
    return s("path",{d,fill,stroke:color,"stroke-width":w,"stroke-linecap":"round","stroke-linejoin":"round",...attrs},el);
  }
  const label=(x,y,t,color=ink)=>T(el,x,y,t,{anchor:"middle",size:16,fill:color,op:1,weight:500}).setAttribute("letter-spacing",".45");
  const circle=(cx,cy,r,stroke=dim,fill=dark)=>s("circle",{cx,cy,r,stroke,fill,"stroke-width":2},el);
  const arrow=(x,y,angle=0)=>path("M0 -24 V20 M-7 12 L0 20 L7 12",ACC,3,"none",{transform:`translate(${x} ${y}) rotate(${angle})`});
  const plane=(x,y,a)=>sidePlane(s("g",{transform:`translate(${x} ${y}) rotate(${a}) scale(.477)`},el),{stroke:ink,w:3.4,prop:false});
  if(key==="fuelOn"||key==="fuelOff") {
    const off=key==="fuelOff", x=off?236:147;
    path("M95 29 H120 V182 H95 Z M120 64 H138 V143 H120",dim,2,dark);
    path(`M137 96H${x}V114H137Z`,ink,2,dark);
    path(`M${x} 70h41l10 10v51l-10 10h-41Z`,ACC,2,"#672f2c");
    path(`M${x+36} 71v69`,ACC,1.5);
    arrow(off?328:247,105,off?-90:90);
    label(221,191,off?"Pull out · off":"Push in · on",ACC);
  } else if(key==="selector") {
    circle(210,118,81);circle(210,118,55);
    for(const a of [-90,0,90])path("M210 50V61",ink,2,"none",{transform:`rotate(${a} 210 118)`});
    label(210,28,"Both",ACC);label(92,124,"Left");label(335,124,"Right");
    path("M210 65 L228 118 L220 164 H200 L192 118Z",ACC,2.4,"#49361e");
    circle(210,118,9,ACC);
  } else if(key==="door") {
    plane(210,116,0);
    path("M172 91H200L197 131H173Z M191 108H201",ACC,2);
    path("M200 108L260 46H348",ACC,1.6);
    circle(200,108,3,ACC,ACC);label(311,37,"Latch",ACC);
  } else if(key==="belt"||key==="upright") {
    path("M120 35Q129 18 150 26L162 117H284Q304 119 300 140L294 154H144Z",ink,2,dark);
    path("M149 155L168 184M255 155L234 184M122 186H292 M128 194H286",dim,3);
    if(key==="belt"){
      path("M146 40L214 134L283 106M152 112L214 134",ACC,7);
      path("M196 118L229 122L226 148L192 144Z",ink,2,dark);
      path("M202 127L222 130L221 138L201 136Z",ACC,1,ACC);
    }else{
      path("M77 48L145 147",dim,2,"none",{"stroke-dasharray":"5 8"});
      path("M78 38Q93 21 117 22L108 16 M117 22L108 30 M122 31L145 144",ACC,3);
    }
  } else if(key==="brake"){
    for(const x of [145,275]) {
      const move={transform:`translate(${x} 92)`};
      path("M-33 -33H33L41 -17L35 80H-35L-41 -17Z M-30 79L-21 101 M30 79L21 101",ink,2,dark,move);
      path("M-38 -31H38V0H-38Z M-27 -24V-7M-15 -24V-7M-3 -24V-7M9 -24V-7M21 -24V-7",ACC,2,"#4e381f",move);
      path("M-23 17H23 M-24 30H24 M-25 43H25 M-26 56H26",dim,2,"none",move);arrow(x,30);
    }
  } else if(key==="flaps"){
    // Location cue only. Do not illustrate a fixed detent for “as required”.
    topPlane(s("g",{transform:"translate(210 116) scale(.376)"},el),{w:4,stroke:ink});
    for (const sign of [-1,1])path("M20 102H87V113H20Z",ACC,1.6,"#b57a30",{transform:`translate(210 0) scale(${sign} 1)`});
    label(303,155,"Flaps",ACC);path("M272 116L288 135",ACC);
  } else if(key==="ahead"||key==="touch"||key==="forced") {
    path("M0 144L67 114L98 127L173 111L253 144L344 125L420 151V220H0Z","#374e69",1.5,dark);
    path("M10 169H410M68 186H147M209 186H291M357 186H420",dim,2);
    if(key==="touch"){
      plane(219,122,6);
      path("M180 169H232",ACC,3);
    }else{
      plane(251,86,key==="forced"?6:2);
      path("M121 118L46 165M53 152L46 165L60 164",ACC,2.5);
    }
  } else if(key==="ext") {
    path("M171 177V94Q171 67 192 60V42H224V60Q246 67 246 94V177L238 190H180Z",ink,2,"#4c2628");
    path("M191 46L211 23L271 32L216 36L261 54L215 48M185 48H168Q125 48 129 101L127 159",ink,3);
    path("M118 87H137L137 161H118Z",dim,2,dark);
    circle(200,47,9,ACC);path("M172 96H245V151H172Z",ACC,2,dark);
    label(209,129,"Fire",ACC);
  } else if(key==="close"||key==="vent"||key==="heat"||key==="open") {
    const open=key==="vent"||key==="open";
    for(const x of [143,277]) {
      circle(x,104,52,ink);circle(x,104,43);
      for(let i=-2;i<=2;i++){
        const y=104+i*14,w=Math.sqrt(38*38-(14*i)**2);
        path(`M${x-w} ${y}H${x+w}`,dim,3);
      }
      if(open)arrow(x,102);
      else path(`M${x-30} 74l60 60`,ACC,4);
    }
    label(210,190,open?"Airflow":"Air closed",ACC);
  } else if(key==="rest") {
    for(let i=0;i<5;i++) {
      const x=96+i*57;
      path(`M${x-20} 51h40v80h-40Z`,ink,2,dark);
      path(`M${x-15} 98h30v28h-30Z`,ACC,2,"#624323");
    }
    label(210,171,"Except ignition",ACC);
  } else throw new Error("Unknown emergency illustration "+key);
  return el;
}

export function illustration(glass,steps,n) {
  const {key,title,action}=steps[n];
  const scene=panel(glass,steps,n)||schematic(key);
  return h("div",{class:"cf-art",role:"img","aria-label":title+". "+action},scene);
}
