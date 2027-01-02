// The panel is a crop of Flight Lab's Canvas texture. Other steps use
// the same aircraft and cabin details as the interactive checklist.
import {h,s} from "../core/util.js?v=c2f8d58401";
import {ACC} from "./base.js?v=c2f8d58401";
import {path,box,line,dot,label,group,many,ink,dim,gold,bg,arrow} from "./plot.js?v=c2f8d58401";
import {aircraft,overhead,tailView,hangar,pine,ridges,shadow,metal,edge,steel} from "./drafting.js?v=c2f8d58401";
import {fuelSelector,fuelShutoff,ventilation,restraints,seatBack,toeBrakes,cabinAccess,extinguisher} from "./cockpit-details.js?v=c2f8d58401";
import {fields} from "./flight-window.js?v=c2f8d58401";
import {paintPanel} from "./flightdeck.js?v=c2f8d58401";
import {finishPanel,panelTargets,panelState} from "./flow-panel.js?v=c2f8d58401";

const stateFor={
  idle:{throttle:0,opening:0},cut:{mixture:0},rich:{mixture:100},
  up:{flaps:0},keyOn:{ignition:"BOTH"},keyOff:{ignition:"OFF"},
  stby:{standbyOn:false},master:{master:false,alternator:false},
  pumpOn:{pump:true},pumpOff:{pump:false},avionics:{avionics:false,bus2:false},
  rest:{beacon:false,taxi:false,pitot:false,nav:false,landing:false,strobe:false,pump:false},
  speed:{ias:70},glide:{ias:68},fireSpeed:{ias:100}
};
const zones={
  idle:"thr",cut:"mix",rich:"mix",up:"flp",keyOff:"key",keyOn:"key",
  stby:"stby",master:"malt",rest:"pump",pumpOn:"pump",pumpOff:"pump",speed:"asi",glide:"asi",fireSpeed:"asi"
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
  if(key==="rest")return otherSwitches(state,targets);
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

function otherSwitches(state,targets) {
  const canvas=h("canvas",{width:840,height:440}),c=canvas.getContext("2d");
  c.scale(2,2);
  // Two cutouts from the actual switch shelf make the exception explicit.
  const crop=(x,y,w,height,a,b,z,cue)=>{
    c.save();
    c.beginPath();c.roundRect(a,b,w*z,height*z,7);c.clip();
    c.translate(a,b);c.scale(z,z);c.translate(-x,-y);
    paintPanel(c,state);finishPanel(c,state);
    c.restore();
    c.beginPath();c.roundRect(a,b,w*z,height*z,7);
    c.lineWidth=1.5;c.strokeStyle=cue;c.stroke();
  };
  const [x]=targets.pump;
  crop(x-2,434,targets.pitot[0]-x+48,101,32,6,1.1,gold);
  crop(30,439,121,110,31,124,.82,steel);
  c.fillStyle=ink;c.font="500 18px IBM Plex Mono, monospace";
  c.fillText("Leave ignition",157,160);
  c.fillStyle=dim;c.fillText("at BOTH",157,187);
  return canvas;
}

function flapLocation() {
  // Select the two inboard trailing edges. No fixed detent is implied.
  const flap=path("M70 66H109V74L70 73Z",gold,1.35,"#815b26");
  return overhead(210,110,331)+
    group(flap+`<g transform="translate(240 0) scale(-1 1)">${flap}</g>`,44.5,-5.85,0,331/240)+
    path("M157 96L137 143H63M263 96L283 143H357",gold,1.6)+
    dot(157,92,3,gold)+dot(263,92,3,gold)+
    label(101,166,"Flaps",gold,"middle",19)+label(319,166,"Flaps",gold,"middle",19);
}
function touchdown() {
  // The side view faces left. Positive SVG rotation raises the nose.
  // Keep the bottom of the main tire exactly on the ground line.
  const scale=373/1260,r=5*Math.PI/180;
  const mx=210+scale*(-175*Math.cos(r)-190*Math.sin(r));
  const cy=169-scale*(-175*Math.sin(r)+190*Math.cos(r));
  return '<g opacity=".65">'+group(ridges(107,31)+box(0,107,360,91,"#172d35","none",0)+
    many(24,j=>pine(7+j*15,111+(j%3)*3,.38+j%6*.09,"#294456","#112638"))+
    hangar(263,132,1.12)+hangar(296,132,.94),0,0,0,420/360)+"</g>"+
    path("M0 169H420V220H0Z",edge,1.2,shade)+
    many(11,j=>line(j*37,170,j*49-70,220,edge,.75))+
    path(`M${mx-35} 172q35 -6 67 0q-34 7 -67 0`,shadow,1,shadow)+
    aircraft(210,cy,373,-5,false)+
    path(`M${mx-9} 159a9.5 9.5 0 0 0 19 0`,gold,1.5)+line(mx-15,169,mx+15,169,gold,3)+
    line(mx+3,174,185,196,gold,1.6)+label(193,202,"Mains first",gold,"start",18);
}

const shade="#172537";
function fieldAhead(forced) {
  const y=forced?60:64;
  const x=forced?222:180;
  return group(ridges(y+3,25)+fields(x,y)+
    path(`M${x-30} ${y+30}h-6v7m72 0v-7h-6M${x-70} ${y+78}v7h11m118 0h11v-7`,gold,1.9)+
    (forced?arrow(141,86,185,109,gold,2.3,8):arrow(180,100,180,142,gold,2.1,7))+
    tailView(forced?120:180,forced?49:56,forced?10:0,forced?.66:.89)+
    box(75,156,210,26,bg,edge,5)+
    label(180,174,forced?"No restart":"Straight ahead",ink,"middle",16),0,0,0,420/360);
}
function schematic(key,glass,engineFire) {
  switch(key){
    case "fuelOn":case "fuelOff":return fuelShutoff(key==="fuelOff");
    case "selector":return fuelSelector();
    case "door":return cabinAccess("open");
    case "belt":return restraints(true);
    case "upright":return seatBack(true);
    case "brake":return toeBrakes(true);
    case "flaps":return flapLocation();
    case "ext":return extinguisher();
    case "touch":return touchdown();
    case "ahead":case "forced":return fieldAhead(key==="forced");
    case "heat":return ventilation(glass?null:"except",false,false);
    case "vent":return ventilation(engineFire?"needed":true);
    case "open":return ventilation(glass?null:true,true,true);
    case "close":return ventilation(false,glass?null:false,false);
    default:throw new Error("Unknown emergency illustration "+key);
  }
}

export function illustration(glass,steps,n) {
  const {key,title,action}=steps[n];
  let scene=panel(glass,steps,n);
  if(!scene){
    scene=s("svg",{viewBox:"0 0 420 220","aria-hidden":"true","font-family":"var(--mono,monospace)"});
    scene.innerHTML=schematic(key,glass,steps.some(step=>step.key==="fireSpeed"));
  }
  return h("div",{class:"cf-art",role:"img","aria-label":title+". "+action},scene);
}

// Nav III, 172SPHBUS-04 §§3 and 7. Show which paths the switches
// disconnect, without assuming a source is working or measuring voltage.
export function powerPaths(steps,n){
  const key=steps[n].key;
  if(key!=="master"&&key!=="stby")return null;
  const off=id=>steps.slice(0,n+1).some(step=>step.key===id);
  const title="The essential bus has two possible feeds. "+
    (off("stby")?"Standby battery switched off. ":"Standby battery can still supply it. ")+
    (off("master")?"Master switched off.":"Main supply still selected.");
  const svg=s("svg",{viewBox:"0 0 336 84",role:"img","aria-label":title});
  svg.style.cssText="display:block;width:100%;max-width:400px;margin:10px auto 0";
  const branch=(id,name,y)=>{
    const open=off(id), color=id===key?gold:dim;
    return label(3,y+5,name,color,"start",16)+
      label(159,y+5,open?"OFF":"",color,"end",16)+
      line(166,y,178,y,dim,1.6)+line(178,y,202,open?y-13:y,color,2.5)+
      line(202,y,226,y,dim,1.6)+dot(178,y,3,bg,color,1.6)+dot(202,y,3,bg,color,1.6);
  };
  svg.innerHTML=branch("stby","STBY BATT",23)+branch("master","MASTER",62)+
    box(226,10,108,64,bg,steel,6)+label(280,36,"Essential",ink)+label(280,59,"bus",ink);
  return svg;
}
