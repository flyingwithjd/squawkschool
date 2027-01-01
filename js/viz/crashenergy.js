// AFH 18, Fig. 18-2 uses a rounded 9.4 ft at 50 mph. Keep that reference
// throughout so the comparison uses the same rounding as the handbook.
import {slider} from "./base.js?v=9342e66129";
import {weatherWindow} from "./weather-window.js?v=9342e66129";
import {box,dot,group,label,line,many,path,dim,ink,gold,blue,bg} from "./plot.js?v=9342e66129";
import {aircraft,edge,steel,ridges,pine,hangar,shadow} from "./drafting.js?v=9342e66129";

export function stopExample(v){
  const energy=(v/50)**2;
  return {energy,feet:9.4*energy};
}
// Measure the same point on the airplane from impact to rest. The Skyhawk
// side drawing faces right here. Its main axle is 13.9% ahead of center and
// the tread ends 15% of a drawing width below the center.
export function travel(v){
  const scale=5.2, start=100, ground=76, width=146;
  const stop=start+scale*stopExample(v).feet;
  return {scale,start,stop,ground,width,x:stop-.139*width,y:ground-.15*width};
}
function track(y,v,c){
  const {feet}=stopExample(v);
  const {scale,start,stop,ground,width,x,y:mid}=travel(v);
  return group(
    box(0,0,360,105,bg,"none",0)+ridges(73,22)+
    many(17,i=>pine(4+i*22,74,.3+((i*5)%13)/25))+
    hangar(14,75,.68)+hangar(36,75,.52)+
    line(0,ground,360,ground,steel)+
    box(start,ground,stop-start,25,c+"20","none",0)+
    many(5,i=>line(start+i*scale*stopExample(50).feet,77,start+i*scale*stopExample(50).feet,85,i===1?blue:edge,1.5))+
    `<ellipse cx="${stop+12}" cy="76" rx="43" ry="1.5" fill="${shadow}"/>`+
    line(start,31,start,99,dim,1.2,"3 4")+
    aircraft(x,mid,width)+
    dot(stop,ground-4,3.1,shadow,c,1.8)+
    path(`M${start} 88v10M${start} 93H${stop}M${stop} 77V98`,c,2)+
    path(`M${stop-7} 89l6 4-6 4Z`,c,1,c)+
    label(12,21,v+" mph",c,"start",17)+label(344,21,feet.toFixed(1)+" ft",ink,"end",17)+
    label(start-9,98,"Impact",dim,"end",14),
    0,y);
}
export function mount(host,{draft={},initial}={}){
  const {F,draw}=weatherWindow(host,"impact-energy","Same mass · Same 9 g","249","AFH 18");
  function render(v){
    draft.impact=v;
    const {energy,feet}=stopExample(v);
    const k=Number(energy.toFixed(2))+"×";
    const pct=Math.round(100*Math.abs(energy-1)),direction=v<50?"less":"more";
    const change=Math.abs(v-50)+" mph "+(v<50?"slower":"faster");
    const headline=v===50?"Now double the speed":v===100?"Twice as fast, four times as far":
      change+" · "+pct+"% "+direction+" energy";
    const detail=v===50?"Both airplanes stop after 9.4 ft. At 100 mph, would twice the distance be enough?":
      "Square the speed ratio. ("+v+" ÷ 50)² = "+Number(energy.toFixed(2))+". "+
      "At the same deceleration, the airplane needs "+k+" the distance to stop.";
    draw(track(0,50,blue)+line(0,105,360,105,edge)+track(106,v,gold)+
      box(0,211,360,38,"#142537","none",0)+label(12,236,"Energy vs 50 mph",dim,"start")+
      many(4,i=>box(166+i*27,224,23,13,bg,edge,2)+
        box(166+i*27,224,23*Math.min(1,Math.max(energy-i,0)),13,gold,"none",2))+
      box(164,222,27,17,"none",blue,2)+
      label(344,237,k,gold,"end",21),
      `From the same starting line, 50 mph takes about 9.4 ft to stop. ${v} mph takes ${feet.toFixed(1)} ft with ${k} the starting energy.`,
      headline,detail,
      "Follow the main wheel from impact to rest. The example assumes a constant 9 g deceleration. Normal braking is far gentler. Actual impact loads vary and these distances cannot predict survival.");
  }
  const speed=slider(F.ctrl,{label:"Groundspeed at impact",min:30,max:100,step:5,value:draft.impact??initial?.impact??60,fmt:v=>v+" mph",oninput:render});
  render(speed.value);
  return F;
}
