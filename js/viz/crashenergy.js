// AFH 18, Fig. 18-2 uses a rounded 9.4 ft at 50 mph. Keep that reference
// throughout so the comparison uses the same rounding as the handbook.
import {slider} from "./base.js?v=c7741bf882";
import {weatherWindow} from "./weather-window.js?v=c7741bf882";
import {box,group,label,line,many,path,dim,ink,gold,blue,bg} from "./plot.js?v=c7741bf882";
import {aircraft,edge,steel,ridges,pine} from "./drafting.js?v=c7741bf882";

export function stopExample(v){
  const energy=(v/50)**2;
  return {energy,feet:9.4*energy};
}
function track(y,v,c){
  const {feet}=stopExample(v);
  const start=68, x=start+5.9*feet;
  return group(
    box(0,0,360,98,bg,"none",0)+ridges(70,19)+
    many(11,i=>pine(6+i*34,71,.43+i%4*.085))+
    line(0,71,360,71,steel)+
    path(`M${start} 71H${x}V96H${start}Z`,"none",0,c+"1b")+
    many(21,i=>line(start+i*11.8,72,start+i*11.8,i%5?76:81,edge))+
    aircraft(x,52,118)+
    line(start,28,start,96,dim,1.35,"3 4")+
    path(`M${start} 82v10M${start} 87H${x}M${x} 71V93`,c,2)+
    label(12,22,v+" mph",c,"start",17)+label(344,22,feet.toFixed(1)+" ft",ink,"end",17),
    0,y);
}
export function mount(host,{draft={}}={}){
  const {F,draw}=weatherWindow(host,"impact-energy","Same mass · Same 9 g","237","AFH 18");
  function render(v){
    draft.impact=v;
    const {energy,feet}=stopExample(v);
    const k=Number(energy.toFixed(2))+"×";
    draw(track(0,50,blue)+line(0,99,360,99,edge)+track(100,v,gold)+
      box(0,199,360,38,"#142537","none",0)+label(12,224,"Energy vs 50 mph",dim,"start")+
      label(344,225,k,gold,"end",21),
      `From the same starting line, 50 mph takes about 9.4 ft to stop. ${v} mph takes ${feet.toFixed(1)} ft with ${k} the starting energy.`,
      v===50?"Now double the speed":v===100?"Twice as fast, four times as far":"Follow the gold line",
      v===50?"Both airplanes stop after 9.4 ft. If the second one hits at 100 mph, will twice the distance be enough?":
      `Speed enters the energy equation twice. (${v} ÷ 50) squared gives ${k} the energy. With the same deceleration you need ${k} the stopping distance.`,
      "Assume a constant 9 g forward deceleration. The marks measure impact travel, not normal braking. Real loads vary. The numbers cannot predict survival.");
  }
  slider(F.ctrl,{label:"Groundspeed at impact",min:30,max:100,step:5,value:draft.impact??50,fmt:v=>v+" mph",oninput:render});
  render(draft.impact??50);
  return F;
}
