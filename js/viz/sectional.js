// Inspect one symbol at either printed scale. Keep the selection and zoom
// around it. The ground layer doubles, printed airport symbols stay legible.
import {frame,chips} from "./base.js?v=1b8537ec57";
import {h,s} from "../core/util.js?v=1b8537ec57";
import {box,dot,label,line,path,group,many,gold,ink,dim} from "./plot.js?v=1b8537ec57";
import {shadow} from "./drafting.js?v=1b8537ec57";
import {FIELDS} from "./chart-key.js?v=1b8537ec57";
import {land,POS,BLUE,MAG,airport,waypoint,obstruction,station,delta,vignette,mef,selected,strokeLabel,CLSD_R,VIG_R} from "./nav-map.js?v=1b8537ec57";

export const features={
  twr:["Towered airport","Read the two stars",FIELDS.twr,
    "The star over the blue airport marks a beacon. The star after 119.2 means the tower is part-time. The circled C marks the frequency to use as CTAF when the tower is closed.",
    "1,043 ft MSL · edge lights sunset to sunrise · about 5,500 ft · UNICOM 122.95. Check hours and current notices."],
  cedar:["Nontowered airport","Find the traffic frequency",FIELDS.cedar,
    "Magenta identifies an airport without a control tower. The circled C beside 122.8 identifies the CTAF. The four ticks on the symbol indicate fuel. Verify grade, hours and availability.",
    "1,240 ft MSL · edge lights sunset to sunrise · about 3,200 ft. Verify which runway and how much of it is lighted."],
  soft:["Soft-surface airport","Check the missing runway lines",FIELDS.soft,
    "Hilltop has an open symbol and a charted 2,200 ft runway. Our example has a grass strip, no runway edge lighting and no fuel ticks.",
    "A plain landmark circle can also represent a short paved runway. Confirm surface and condition with the Chart Supplement and current reports."],
  clsd:["Class D airspace","Look inside the dashed box",["Class D","30"],
    "Dashed blue marks the boundary. A boxed 30 without a minus sign means the surface through 3,000 ft MSL, including the top, when Class D is active.",
    "Check hours and part-time changes. Establish two-way ATC communication before entry. If told to remain outside, stay outside."],
  vig:["Class E floor","Read the faded side",["Class E","700 ft AGL"],
    "On the faded side of this magenta band Class E begins at 700 ft above the surface. The sharp side is outside that area.",
    "Look for other airspace boundaries and check the legend. Compare the height above terrain with your altitude MSL."],
  obs:["Obstacle","Compare altitude with the top",["Tower","1549 (512)"],
    "The top is 1,549 ft MSL. The number in parentheses says the tower rises 512 ft above its base, putting the ground there at about 1,037 ft MSL.",
    "The low symbol is for obstacles under 1,000 ft AGL. Look for taller symbols nearby. Guy wires are especially hard to see."],
  tall:["Tall obstruction","Use both heights",["Lighted tower","2049 (1105)"],
    "This taller shape marks at least 1,000 ft AGL. The top is 2,049 ft MSL. The structure rises 1,105 ft above the ground. The rays indicate high-intensity lighting.",
    "The lights can be intermittent or out of service. Check current notices and allow generous clearance from the structure and its wires."],
  mef:["Maximum elevation figure","Read the whole quadrant",["Maximum elevation","2⁵"],
    "The large 2 and small 5 give 2,500 ft MSL. In this quadrant the high point is 2,140 ft. Add 100 ft of possible vertical error and 200 ft for uncharted obstacles. Round 2,440 ft upward.",
    "That’s the terrain example. A high structure can set the figure differently. Check each quadrant your route touches and plan your own clearance."],
  vor:["VORTAC","Find magnetic north",["Stone VORTAC","112.4 STN"],
    "The blue compass rose is centered on the station. The north arrow on this example is tilted 6° east of true north. A radial is a magnetic course outward from the station.",
    "Use the published station orientation. It can differ from today’s local variation. Check the identification and current status."],
  wpt:["VFR waypoint","Check the lake as well as the GPS",["VFR waypoint","VPLKE"],
    "The four-point symbol marks a stand-alone VFR waypoint. The five-letter identifier starts with VP. Compare the shoreline, terrain and other checkpoints with what you see.",
    "Use the identifier for navigation. Stand-alone VFR waypoints aren’t intended as spoken position reports."],
  iso:["Isogonic line","Convert true to magnetic",["Variation","6° E"],
    "All points on this dashed magenta line share the same magnetic variation. Here magnetic north lies 6° east of true north. A true heading of 090° becomes 084° magnetic.",
    "Read the value near your route. In the opposite direction, from magnetic back to true here, add 6°."]
};
const zKey=k=>({twr:28,vor:34,mef:21,tall:22}[k]||19);
const focus=k=>k==="clsd"?"twr":k==="vig"?"cedar":k;
export function chartView(key,tac){
  const z=tac?2:1,[x,y]=POS[focus(key||'twr')];
  const left=tac?Math.min(50,Math.max(0,x-25)):0,top=tac?Math.min(40,Math.max(0,y-20)):0;
  const at=(x,y)=>[(x-left)*z*3.6,(y-top)*z*3.6];
  return {at,z};
}
export function chart(key,tac,{training=false,track=""}={}){
  const {at,z}=chartView(key,tac);
  const [dx,dy]=at(0,0),rD=CLSD_R*z*3.6,rE=VIG_R*z*3.6;
  const show=(k,r=18)=>{
    const [a,b]=at(...POS[k]);return a>=r&&a<=360-r&&b>=r&&b<=288-r;
  };
  const center=k=>at(...POS[k]);
  const wrap=(k,art)=>group(art,...center(k));
  const pins=[],targets=[];
  const pin=(k,x,y,symbol,r=zKey(k))=>{
    if(x<r*.7||x>360-r*.7||y<r*.72||y>288-r*.72)return;
    const selectedPin=k===key?selected(x,y,r):"";
    pins.push(group(symbol,x,y)+selectedPin);
    targets.push({k,x,y});
  };
  const name=(x,y,t,c,size=14,anchor="middle")=>strokeLabel(x,y,t,c,size,anchor);
  const labels=[];
  function annotate(x,y,t,c,size=14,anchor="middle"){
    const w=t.length*size*.66;
    const a=anchor==="start"?x:x-w/2;
    if(a>1&&a+w<359&&y>size&&y<284)labels.push(name(x,y,t,c,size,anchor));
  }
  for(const [k,c,r] of [["clsd","twr",rD],["vig","cedar",rE]]){
    const [x,y]=center(c);
    const cy=y+(c==="twr"?-r-12:r);
    if(c==="twr"&&!show(c,rD+24))continue;
    if(cy>14&&cy<274&&x>19&&x<341)pin(k,x,cy,"",c==="twr"?19:16);
  }
  for(const [k,t] of [["soft","HILLTOP"],["twr","X21"],["cedar","X34"]]){
    if(!show(k))continue;
    const [x,y]=center(k);
    pin(k,x,y,airport(k,tac?1.15:1),k==="twr"?23:19);
    annotate(x,y+(k==="twr"?rD+19:k==="cedar"?rE+17:32),t,k==="twr"?BLUE:MAG,13);
  }
  if(show("wpt",19)){
    const [x,y]=center("wpt");pin("wpt",x,y,waypoint());
    annotate(x>290?x-43:x+44,y+5,"VPLKE",ink,14);
  }
  if(show("vor",tac?53:37)){
    const [x,y]=center("vor"),r=tac?46:30;
    pin("vor",x,y,station(r),r+4);
    annotate(x,y+r+17,"STN",BLUE);
  }
  for(const [k,t,b] of [["obs","1549","(512)"],["tall","2049","(1105)"]]){
    if(!show(k,20))continue;
    const [x,y]=center(k);
    pin(k,x,y,obstruction(k==="tall"));
    if(x<285){
      annotate(x+19,y-7,t,BLUE,14,"start");
      annotate(x+19,y+12,b,BLUE,13,"start");
    }else{
      annotate(x-41,y-7,t,BLUE,14);
      annotate(x-41,y+12,b,BLUE,13);
    }
  }
  if(show("mef",21))pin("mef",...center("mef"),mef(2,5));
  if(show("iso",16)){
    const [x,y]=center("iso");
    pin("iso",x+4,y,name(0,5,"6°E",MAG,14),18);
  }
  // More labels, checkpoints, and two additional fields for the diversion
  // exercise. Use the very same landmarks, chart scale, and variation.
  if(training){
    const [w,h]=center("rst");
    const rect=box(w-32.4,h-28.8,64.8,57.6,"#15395b77",BLUE,0);
    const teeth=many(9,i=>{
      const x=w-31+i*7,y=h-27+6.1*i;
      return line(x,h-28.8,x+3,h-23,BLUE,.9)+line(x,h+28.8,x+3,h+23,BLUE,.9)+
        line(w-32.4,y,w-27,y+3,BLUE,.9)+line(w+32.4,y,w+27,y+3,BLUE,.9);
    });
    pin("rst",w,h,group(rect+teeth,-w,-h)+name(0,5,"R-4401",BLUE,13),25);
    for(const [k,t] of [["pine","X52"],["pvt","Pvt"]]){
      const [x,y]=center(k);
      pin(k,x,y,airport(k));
      annotate(x,k==="pine"?y+31:y-17,t,MAG,13);
    }
    // The additional MEFs can be picked, with their own figures.
    for(const [k,x,y,a,b] of [["mefNE",247,21,2,2],["mefSW",110,259,1,7],["mefSE",336,173,1,8]])pin(k,x,y,mef(a,b),16);
    for(const [x,y,t] of [[28,274,"1320"],[232,277,"1480"]]){
      pins.push(dot(x,y,2,ink));annotate(x+7,y+4,t,dim,13,"start");
    }
  }
  const [sx,sy]=at(24,24);
  if(sx>4&&sx<300&&sy>22&&sy<270){
    pins.push(dot(sx,sy,2,ink));annotate(sx+7,sy+4,"2140",dim,13,"start");
  }
  const [a,b]=center("twr"),[x,y]=center("cedar");
  const overlays=wrap("cedar",vignette(rE))+
     (show("twr",rD+24)?wrap("twr",delta(rD)):`<circle cx="${a}" cy="${b}" r="${rD}" fill="none" stroke="${BLUE}" stroke-width="1.65" stroke-dasharray="8 5"/>`);
  const strip=box(0,288,360,37,shadow,"none",0)+line(0,288,360,288,edgeColor)+
    line(13,306,13+z*72,306,ink,1.8)+many(3,i=>line(13+z*36*i,301,13+z*36*i,311,ink,1.7))+
    label(24+z*72,311,"10 NM",ink,"start",14)+label(344,311,tac?"1:250,000":"1:500,000",dim,"end",15);
  return {image:`<svg width="360" height="288" overflow="hidden">${group(land(tac),dx,dy,0,z)+overlays+track+pins.join("")+labels.join("")}</svg>`+
    strip,targets,rings:[["clsd",a,b,rD],["vig",x,y,rE]]};
}
const edgeColor="#42566a";
export function mount(host,{draft={},initial}={}){
  let key=draft.key??"twr",tac=draft.tac??initial?.tac??false;
  const F=frame(host,{cls:"wx-view sectional capin",heading:true,corners:{tl:"Practice chart",tr:"Fictional"}});
  F.stage.style.aspectRatio="360 / 325";
  const svg=s("svg",{class:"full",viewBox:"0 0 360 325",role:"group"},F.stage);
  chips(F.ctrl,[["sec","Sectional 1:500,000"],["tac","Terminal area 1:250,000"]],tac?"tac":"sec",v=>{tac=v==="tac";render();},{label:"Chart scale"});
  const select=h("select",{"aria-label":"Inspect chart feature"},Object.entries(features).map(([k,[name]])=>h("option",{value:k},name)));
  const prev=h("button",{class:"chip",type:"button","aria-label":"Previous feature"},"←");
  const next=h("button",{class:"chip",type:"button","aria-label":"Next feature"},"→");
  F.ctrl.append(h("div",{class:"map-feature"},prev,select,next));
  const data=h("div",{class:"nav-detail"});
  F.ctrl.append(data);
  F.root.querySelector(".caption").setAttribute("role","status");
  function pick(k){key=k;render();}
  function advance(n){
    const keys=Object.keys(features);
    pick(keys[(keys.indexOf(key)+n+keys.length)%keys.length]);
  }
  prev.onclick=()=>advance(-1);
  next.onclick=()=>advance(1);
  select.onchange=()=>pick(select.value);
  function render(){
    Object.assign(draft,{key,tac});
    select.value=key;
    const {image,targets,rings}=chart(key,tac);
    svg.setAttribute("aria-label",`Fictional ${tac?"terminal area chart at 1:250,000":"sectional at 1:500,000"}. Pick a feature to inspect.`);
    svg.innerHTML=image;
    const touch=s("svg",{width:360,height:288,overflow:"hidden"},svg);
    for(const [k,x,y,r] of rings){
      const ring=s("circle",{cx:x,cy:y,r,fill:"none",stroke:"transparent","stroke-width":16,"pointer-events":"stroke",cursor:"pointer"},touch);
      ring.onclick=()=>pick(k);
    }
    for(const {k,x,y} of targets){
      const target=s("circle",{cx:x,cy:y,r:k==="clsd"?17:21,fill:"transparent",role:"button","aria-label":features[k][0],
        "aria-pressed":String(key===k),tabindex:"0",cursor:"pointer","data-point":k},touch);
      target.onclick=()=>pick(k);
      target.onkeydown=e=>{
        if(!["Enter"," "].includes(e.key))return;
        e.preventDefault();pick(k);svg.querySelector('[data-point="'+k+'"]')?.focus({preventScroll:true});
      };
    }
    const [name,title,block,explain,tip]=features[key];
    data.className="nav-detail "+(key==="twr"||key==="vor"||key==="clsd"||key==="mef"||key==="obs"||key==="tall"?"blue":key==="wpt"?"neutral":"");
    data.replaceChildren(...block.map((t,i)=>h(i?"span":"strong",{},t)));
    F.caption(name,title);
    F.explain(`<p>${explain}</p><p class="assumptions">${tip}</p>`);
  }
  render();
  return F;
}
