// AIM 7-6-5 and 3-5-4. Looking out from one place in space. Switching
// the marks on never moves the pilot closer to the hazard.
import { h } from "../core/util.js?v=0307e35d86";
import { chips } from "./base.js?v=0307e35d86";
import { weatherWindow } from "./weather-window.js?v=0307e35d86";
import { box, dot, label, line, path, group, many, ink, gold, bg } from "./plot.js?v=0307e35d86";
import { ridges, edge, metal, steel, shadow, aircraft } from "./drafting.js?v=0307e35d86";
import { fields } from "./flight-window.js?v=0307e35d86";
import { cumulus } from "./weather-art.js?v=0307e35d86";

let uid=0;
const sky=id=>`<defs><linearGradient id="${id}" x2="0" y2="1">
    <stop stop-color="#112338"/><stop offset=".54" stop-color="#344e68"/><stop offset="1" stop-color="#59708a"/>
  </linearGradient></defs>`+box(0,0,360,152,`url(#${id})`,"none",0)+
  cumulus(52,88,.79)+cumulus(292,101,.64)+cumulus(325,99,.91)+
  ridges(145,46)+fields(185,142,true);

// The pairs of posts, cowl and sloping glareshield stay fixed across views.
function frame(){
  return path("M0 0H13L31 219H0Z M360 0H347L335 219H360Z",steel,1,"#0f1d2c")+
    path("M7 0L27 216M354 0L340 216",shadow,3)+
    many(3,i=>dot(8+6*i,20+71*i,1.7,edge,shadow)+dot(353-4.7*i,20+71*i,1.7,edge,shadow))+
    path("M70 209Q179 172 290 210Z",metal,1,"#304963")+
    path("M0 227V207Q71 195 171 197T360 205V227Z",steel,1.1,shadow)+
    path("M0 222Q132 200 360 216",edge,1.7)+
    many(6,i=>group(dot(38+56*i,246,32.5,shadow,edge,1.2)+dot(38+56*i,246,29,bg,steel,.8)+
      many(5,k=>group(line(0,-28,0,k===2?-22:-25,metal,1.1),38+56*i,246,(k-2)*14)),0,i===0||i===5?6:0));
}
function balloon(){
  const skin=path("M-3 20C-3 16 -16 6 -16 -4A16 16 0 1 1 16 -4C16 6 3 16 3 20Z",ink,1,"#b9d1e4")+
    path("M-3 19Q-16 2 -12 -8Q-9 -20 2 -20C-6 -12 -6 2 -3 19Z","none",0,"#f7fcff")+
    path("M1 19Q14 1 10 -10Q9 -16 7 -18C24 -7 10 8 1 19Z","none",0,"#7291ac")+
    path("M0 17Q-6 -6 2 -17M4 -17Q12 -3 1 17",steel,.7)+box(-3,20,6,3,shadow,metal,.55);
  return group(skin,150,40)+
    path("M150 63L154 90M154 90L151 95M154 90L158 95","#6887a1",.77)+
    box(151,95,7,7,"#40596f","#839bb1",.95)+line(152,97,155,97,metal,.8)+
    path("M155 102Q156 145 168 180","#688196",.7);
}
function jumper(x,y,z,turn){
  return group(path("M-22 0Q-20 -15 0 -14Q18 -14 22 -2L19 6Q5 0 -18 6Z",ink,1,"#ce784a")+
    many(7,i=>{
      const x=(i-3)*5.6,dy=.009*x*x;
      return path(`M${x-2.8} ${4+dy}Q${x} ${dy} ${x+2.8} ${4+dy}L${x+2} ${-12+3*dy}Q${x} ${-14+3*dy} ${x-2} ${-12+3*dy}Z`,ink,.6,i===0||i===6?"#d6e0e8":"#b8633a");
    })+
    [-17,-9,9,17].map(dx=>line(dx,6,Math.sign(dx)*2,28,metal,.75)).join("")+
    path("M-4 25l4 6 4 -6M0 30v5l-2 6M1 35l3 6",shadow,2.4)+
    box(-2,30,4,6,"#db783a",shadow,1)+dot(0,27,2.6,metal,shadow,.8),x,y,turn,z);
}
function jump(){
  return aircraft(217,27,56,-8).repeat(2)+jumper(103,104,.67,-8)+
    group(path("M-5 -2L-3 1H3L5 -2M0 0V3L-3 5M0 3L4 5",shadow,1.5)+dot(0,-1,1.6,metal,shadow,.7)+
      path("M-1 0L1 0V3H-1Z","#df9f68",.64,"#cf7c41"),165,68,-24,.93);
}
function tag(x,y,w,t,endX,endY) {
  const from=endX<x?x:x+w;
  const d=`M${from} ${y+12}L${(from*2+endX)/3} ${y+12}L${endX} ${endY}`;
  return path(d,shadow,3)+path(d,gold,1.2)+box(x,y,w,24,bg,edge,5)+label(x+w/2,y+17,t,ink,"middle",14);
}
function marks(free){
  if(free)return path("M150 63L154 90L151 95H158L154 90M155 102Q156 145 168 180",gold,1.65)+
    dot(154.5,98,7,"none",gold,1.3)+dot(168,180,2.7,gold,bg)+
    tag(32,29,82,"Envelope",134,37)+tag(194,70,79,"Payload",161,96)+tag(198,138,123,"Trailing wire",160,143);
  return tag(38,18,106,"Jump plane",187,27)+
    dot(165,68,11,"none",gold,1.45)+tag(196,50,87,"Freefall",176,67)+
    tag(46,157,76,"Canopy",96,111);
}
export function mount(host,{draft={}}={}) {
  const {F,svg,draw}=weatherWindow(host,"sky-scan","Look outside",226,"AIM");
  const view=chips(F.ctrl,[["balloon","Balloon"],["jump","Jump area"]],draft.view||"balloon",
    ()=>{marked=false;render();},{label:"Sight along the route"});
  let marked=!!draft.marked;
  const show=h("button",{type:"button",class:"chip",onclick:()=>{marked=!marked;render();}});
  F.ctrl.append(show);
  svg.setAttribute("aria-live","polite");
  const backdrop=sky("scan-sky-"+(++uid)),border=frame();
  function render(){
    const free=view.value==="balloon";
    Object.assign(draft,{view:view.value,marked});
    show.textContent=marked?"Hide marks":"Trace hazards";
    F.corner("tr",free?"AIM 7-6-5":"AIM 3-5-4");
    const alt=free?(marked?"Lines lead to a package below the balloon. A thin antenna stretches down past the horizon in front of the field.":
      "An unmanned balloon sits high in the windshield, just left of the distant runway. You can barely make out what hangs below it."):
      (marked?"A person in freefall is between the jump airplane above and the open canopy below.":"A jump airplane is high on the right. A parachute is open on the left and a small speck lies between them.");
    const art=backdrop+'<g data-traffic="">'+(free?balloon():jump())+"</g>"+border+(marked?marks(free):"");
    if(free)draw(art,alt,marked?"The wire extends below the payload":"The balloon is above your route",
      marked?"You might only spot the antenna at close range. Stay well clear of an unmanned free balloon and avoid passing underneath.":
        "Would you use the visible bottom of the balloon to plan your clearance? Look down toward the field before tracing the hazards.",
      "Report a sighting to the nearest FAA ground facility you’re talking to. The length shown is only an example.");
    else draw(art,alt,marked?"One canopy, two jumpers":"You hear “jumpers away”",
      marked?"The small figure is still in freefall. Canopies can drift and turn. The jump airplane may also be descending. Give the activity room.":
        "You can see an open canopy. Scan the space between it and the airplane. What else could cross your descent?",
      "Check the Chart Supplement and NOTAMs, listen on the appropriate frequency and choose a route clear of the activity.");
  }
  render();
  return F;
}
