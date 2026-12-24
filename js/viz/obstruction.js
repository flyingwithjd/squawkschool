// AIM 2-2-3 and AC 70/7460-1N §11.4. Freeze each flash until the
// student asks for the next one. The sequence, not the timing, is the clue.
import { chips } from "./base.js?v=1b8537ec57";
import { h } from "../core/util.js?v=1b8537ec57";
import { weatherWindow, nightSky, sunshine } from "./weather-window.js?v=1b8537ec57";
import { ink, gold, bg, box, line, path, group, label, dot, many } from "./plot.js?v=1b8537ec57";
import { metal, edge, steel, shadow, ridges, pine, halo } from "./drafting.js?v=1b8537ec57";

const lamps=["Middle","Top","Lower"];
const beaconRed="#ff6557",white="#f9fcff";
function valley(day) {
  const sky=day ? box(0,0,360,220,"#315875")+sunshine(238,29) : nightSky(239,30);
  const water=day?"#28516e":"#112942";
  return sky+ridges(144,78)+
    box(0,140,360,64,water,"none",0)+
    many(56,i=>{
      const d=(i*13)%53, x=40+i*43%268;
      return line(x,140+d,x+2+d*.28,140+d,day?"#8cb4cd60":"#6b94be45",.75);
    })+
    path("M-1 93L30 99 71 120 123 130 152 142 117 143 97 145H0Z M361 94L321 99 292 119 223 132 208 136 185 141 285 148H361Z",edge,.85,"#132236")+
    many(35,i=>{
      const x=12+i*9.6,y=130+Math.cos(i*.41)*3;
      return i<7||i>29?"":box(x,y,6,140-y,"#132538","none",0)+
        (day?"":many(2,k=>dot(x+2+k*3,y+2.5+((i+k)%2)*3,.66,i%3?"#ffc77e":"#9dbee4")));
    })+
    path("M-2 116L39 129 72 143 112 150 127 160 107 163 143 175 104 180 73 182 123 194 152 197H-2Z M362 104L316 123 268 130 218 149 234 155 292 161 239 170 220 188 194 196H362Z",
      day?steel:edge,.95,day?"#203843":"#101b2b")+
    many(12,i=>{
      const x=i*7.6;
      return pine(x,144+x*.14,1.52-i*.057,day?steel:edge)+pine(360-x,143-i*.06,1.14-i*.046,day?steel:edge);
    })+
    path("M-1 172L57 170 87 177 69 183 105 191 73 195H-1Z M361 155L314 161 277 174 267 191 249 195H361Z",edge,.86,shadow)+
    many(13,i=>pine(358-(i*31)%81,179+(i*11)%22,.64+i%6*.2,edge))+
    many(6,i=>pine(i*6,170+(i*7)%22,1+i%3*.38,edge));
}

// Each bay narrows toward the top. Use the same anchors for lattice,
// insulators, the wires and their high-contrast inspection overlay.
function lattice(x,foot,top,base,tip,bays,day) {
  const w=i=>base+(tip-base)*i/bays, y=i=>foot+(top-foot)*i/bays;
  const primary=day?metal:steel, secondary=day?"#7291a5":"#486484";
  return path(`M${x-base} ${foot}L${x-tip} ${top}H${x+tip}L${x+base} ${foot}Z`,primary,1.35,"#0b1628be")+
    many(bays,i=>line(x-w(i),y(i),x+w(i+1),y(i+1),primary,.86)+
      line(x+w(i),y(i),x-w(i+1),y(i+1),secondary,.9)+
      line(x-w(i),y(i),x+w(i),y(i),secondary,.84))+
    [-1,1].map(sign=>box(x+sign*base-3,foot-1,6,3,steel,shadow,.6)).join("");
}
const piers=[{x:58,foot:173,top:23,low:117},{x:287,foot:148,top:41,low:112}];
// A side view keeps separate conductors distinct as they sag.
const wires=[{depth:12,low:85},{depth:28,low:100},{depth:44,low:115}];
function pylon({x,foot,top},day) {
  const tint=day?metal:steel;
  return lattice(x,foot,top,16,2.5,9,day)+
    wires.map(({depth},i)=>{
      const y=top+depth,w=10+i*2;
      return group(path(`M${-w} -6L-3 -10H3L${w} -6ZM${-w} -6L-3 -2M3 -2L${w} -6`,tint,1.03)+
        line(5,-6,5,0,tint,1)+
        many(3,j=>line(3,-5+j*1.65,7,-5+j*1.65,tint,.87))+dot(5,0,1.5,metal),x,y);
    }).join("");
}
function light(x,y,bright,color=white,size=18) {
  return dot(x,y,3,"#071320",steel,.74)+(bright ?
    halo(x,y,size,color)+dot(x,y,2.6,color)+dot(x,y,1.28,ink) : "");
}
function crossing(day,n,trace) {
  const [a,b]=piers;
  const lines=wires.map(({depth,low})=>{
    const start=a.top+depth,end=b.top+depth;
    const curve=`M${a.x+5} ${start} Q${(a.x+b.x)/2+5} ${2*low-(start+end)/2} ${b.x+5} ${end}`;
    const runout=`M-3 ${start+27}Q34 ${start+28} ${a.x+5} ${start}M${b.x+5} ${end} Q325 ${end+24} 365 ${end+23}`;
    return path(runout,day?"#a4bed4ac":"#8eaec738",.76)+
      path(curve,trace?gold:day?"#b1c8d9ac":"#8eaec735",trace?1.66:.78);
  }).join("");
  return piers.map(p=>pylon(p,day)).join("")+
    `<g class="span-wires" data-traced="${trace}">${lines}</g>`+
    piers.map(({x,top,low})=>[(low+top)/2,top,low].map((y,i)=>
      `<g data-level="${lamps[i]}" data-lit="${i===n}">${light(x,y,i===n,white,day?25:19)}</g>`
    ).join("")).join("")+
    (trace?box(119,149,119,27,shadow,gold,6)+label(178,168,"Wire span",gold,"middle",17)+
      path("M174 149L174 115",gold,1.1)+dot(174,115,2.3,gold):"");
}
function tower(day,dual,on) {
  const red=dual&&!day, lamp=red?beaconRed:white;
  // The near ridge carries the mast and the four guy anchors. Leave
  // the valley and distant lights behind it as fixed reference points.
  return path("M-1 166L24 170 56 163 73 166 118 161 157 165 191 161 219 166 256 162 281 155 310 156 331 150 361 146V197H-1Z",edge,1,day?"#1e3748":"#112033")+
    many(27,i=>pine(6+i*14,169-i*.46,.4+(i*13)%8*.077,day?steel:edge))+
    path("M-1 185L42 174 68 176 107 170 143 172 211 170 280 162 319 165 361 160V198H-1Z",edge,.9,day?"#182e3a":shadow)+
    path("M26 196L80 188 143 188 195 183 207 186 180 189 103 192 93 196ZM270 187L300 178 347 173",edge,.74,"#1f3044")+
    path("M55 176L177 44 301 166 M121 172L177 100 246 178",day?steel:"#4d6580",.91)+
    [[55,176],[301,166],[121,172],[246,178]].map(([x,y])=>box(x-3,y,6,3,steel,shadow,1)).join("")+
    lattice(177,181,22,8,4,15,day)+
    many(3,i=>box(167,39+i*58,20,2,steel,edge,0))+
    many(4,i=>group(path("M-8 -9H-12V6H-8M9 -2H12V11H9",metal,1.15),177,50+i*32))+
    many(3,i=>light(177,22+i*57,on,lamp,day?27:18))+
    (red?many(2,i=>[-1,1].map(k=>light(177+k*6,51+i*57,true,lamp,7)).join("")):"");
}
export function mount(host,{draft={}}={}) {
  const {F,svg,draw}=weatherWindow(host,"obstruction","Obstruction lights",228,"AIM 2-2-3");
  svg.setAttribute("aria-live","polite");
  let {flash=0,trace=false}=draft;
  const scene=chips(F.ctrl,[["span","River"],["white","White only"],["dual","Dual"]],draft.scene||"span",()=>{
    flash=0; trace=false; render();
  },{label:"Lighting system"});
  const time=chips(F.ctrl,[["night","Night"],["day","Day"]],draft.time||"night",render,{label:"Time of day"});
  const next=h("button",{type:"button",class:"chip",onclick:()=>{
    flash=(flash+1)%(scene.value==="span"?3:2); render();
  }});
  const outline=h("button",{type:"button",class:"chip",onclick:()=>{trace=!trace;render();}});
  F.ctrl.append(next,outline);
  function render(){
    const span=scene.value==="span",dual=scene.value==="dual",day=time.value==="day",on=flash===0;
    Object.assign(draft,{scene:scene.value,time:time.value,trace,flash});
    next.textContent=span?"Next flash":on?"Between flashes":"Show flash";
    outline.hidden=!span;
    outline.textContent=trace?"Hide trace":"Trace wires";
    outline.setAttribute("aria-pressed",String(trace));
    outline.classList.toggle("on",trace);
    const left=span?"Flash "+(flash+1)+" of 3":dual?"Dual system":"High intensity";
    const right=span?lamps[flash]:dual&&!day?(on?"Red":"Steady red"):(on?"White":"Between flashes");
    const art=valley(day)+(span?crossing(day,flash,trace):tower(day,dual,on))+
      box(0,195,360,34,bg,"none",0)+line(0,195,360,195,edge,.9)+
      label(13,217,left,ink,"start",16)+label(347,217,right,gold,"end",16);
    const alt=(day?"Day. ":"Night. ")+(span?"Two towers flank a river. "+left+". White lights at the "+right.toLowerCase()+" level."+
      (trace?" Three wires sag between the towers, reaching about the level of the lower lights.":""):
      left+". "+(on?(dual&&!day?"Red":"White")+" beacons at three levels flash together. ":"Between the flashes. ")+
      (dual&&!day?"Smaller red lights stay on.":""));
    if(span)draw(art,alt,trace?"The hazard spans the river":"Watch the order of the flashes",
      trace?"The lowest light marks roughly the low point of the wires. Other wires pass above it. Never treat the lights as the limits of a clear opening.":
      "Step through the white flashes on the two supports. What could be between them, even if the river looks clear?",
      "This is one three-level installation, paused at each flash. Some crossings use other markings or have no lights.");
    else draw(art,alt,dual?"One tower, two colors":"The levels flash together",
      dual?"A dual system flashes white in daylight. At night it uses flashing and steady red lights. The tower and its guy wires are still there.":
        "These high-intensity white lights flash together. They dim for twilight and night. Compare that with the sequence on the river crossing.",
      "Check charted obstructions and light outages. Small wires and lower structures can be especially hard to spot.");
  }
  render();
  return F;
}
