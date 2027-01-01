// The flight has to qualify before the dollar amount means anything.
// Compute in cents and round the pilot's share upward, even for thirds.
import { slider, chips } from "./base.js?v=026efb1c50";
import { weatherWindow } from "./weather-window.js?v=026efb1c50";
import { path,box,group,dot,grid,label,line,many,dim,ink,gold,blue,red } from "./plot.js?v=026efb1c50";
import { shadow,edge,metal,steel } from "./drafting.js?v=026efb1c50";

const dollars=cents=>"$"+(cents/100).toFixed(cents%100?2:0);
const reasons=[
  ["trip","Our trip",n=>n===2?"You were already flying to the race. You privately invited a friend who’s going too.":"You were already flying to the race. Your friends are going too. You invited them privately."],
  ["ride","Their trip",n=>n===2?"A friend asks for a ride to a meeting. You have no reason of your own to go there.":"Your friends ask for a ride to a meeting. You have no reason of your own to go there."],
  ["ad","Public ad",()=>"You post a price per seat online and offer to fly anyone who replies."]
];

export function splitTrip(n,rental,kind){
  const total=rental+30; // Wet rental plus a landing fee. Insurance is separate.
  const minimum=kind==="trip"?Math.ceil(total*100/n):null;
  const combined=minimum===null?null:total*100-minimum;
  const title=kind==="ride"?"No common purpose":kind==="ad"?"You offered transport to the public":
    "Your share is at least "+dollars(minimum);
  const explanation=kind==="ride"?"Being friends and splitting the cost don’t give you a common purpose.":
    kind==="ad"?"That’s holding out. Even an exact split can’t make that an ordinary private expense-sharing flight.":
    `Divide $${total} by ${n} people, including you. ${n===2?"Your passenger":"Your passengers together"} may contribute up to ${dollars(combined)}. If you also buy insurance separately, leave it out of the split.`;
  return {minimum,combined,total,title,explanation};
}

// Overhead cabin cutaway. Empty seats retain their belts but never
// enter the denominator. The gold headset marks the pilot.
function seat(x,y,used,pilot){
  const c=pilot?gold:blue;
  return group(
    box(-21,-19,42,43,"#102034",edge,7)+box(-17,-17,34,30,"#1b2b3e",edge,5)+
    many(4,j=>line(-13,-11+5*j,13,-11+5*j,edge,.7))+
    box(-21,14,42,10,"#1c3349",steel,5)+box(-11,19,22,6,"#263c51",steel,3)+
    (!used?path("M-18 11L0 -4 18 12",steel,2)+box(-4,-7,8,6,shadow,steel,1):
      path("M-19 10Q-21 -7 -11 -7H11Q21 -7 19 10Q0 17 -19 10Z",c,1.25,pilot?"#584127":"#224562")+
      line(-16,9,8,-5,metal,1.3)+dot(0,-3,10,shadow,c,1.2)+
      path("M-12 -2C-12 -18 12 -18 12 -2",c,2.2)+
      box(-14,-5,5,10,c,c,2)+box(9,-5,5,10,c,c,2)+path("M11 -1Q11 -12 4 -12",c,1.1)+dot(3,-12,1.6,c)),x,y);
}
function cabin(n){
  return group(
    path("M-84 -20H79V36H-84",edge,1,"#102238")+
    many(3,j=>line(-83,-14+19*j,79,-14+19*j,edge,.7))+
    path("M-40 111L-56 36V-43Q-56 -80 -30 -102H30Q56 -80 56 -43V36L40 111",steel,1.3,"#17283d")+
    path("M-36 100L-50 36V-44Q-49 -58 0 -58T50 -44V36L36 100",edge,1,shadow)+
    path("M-46 -59L-33 -80Q0 -89 33 -80L46 -59Q0 -73 -46 -59Z",blue,1,"#23435e")+
    line(0,-85,0,-64,metal,2)+
    many(2,j=>group(line(-22,-50,22,-50,edge)+many(4,m=>dot(-16+11*m,-50,3.2,shadow,steel,.8))+
      path("M-12 -43V-37L0 -33 12 -37V-43M0 -35V-48",metal,1.5),j?24:-24,0))+
    many(4,i=>seat(i%2?24:-24,i>1?47:-7,i<n,!i))+
    many(2,j=>line(j?52:-52,-28,j?52:-52,15,metal,1.2))+
    line(-34,85,34,85,edge)+line(-22,91,22,91,edge),78,97,0,.9);
}
function ticket(n,rental,{total,minimum},why){
  const color=minimum===null?red:gold;
  const row=(y,left,right,c=ink)=>label(168,y,left,dim,"start",14.5)+label(342,y,right,c,"end",15);
  return grid(0,0,360,230,12,8)+cabin(n)+
    label(78,215,n+" aboard",gold,"middle",16)+
    box(156,12,196,208,shadow,edge,9)+label(168,36,"FLIGHT COSTS",blue,"start",14)+
    row(63,"Wet rental","$"+rental)+row(85,"Landing fee","$30")+
    line(168,96,341,96,edge,1.3)+row(116,"Total","$"+total)+
    line(168,127,341,127,steel,1,"3 4")+
    (minimum===null?
      label(168,153,"Split unavailable",color,"start",14.5)+
      label(168,179,why==="ad"?"Public offer":"Ride only",color,"start",17.5)+
      line(169,201,339,201,edge,1.2,"4 6"):
      label(168,149,"$"+total+" ÷ "+n+" aboard",ink,"start",16)+
      many(n,i=>box(168+i*174/n,161,174/n-4,13,i===0?gold:blue,"none",2))+
      label(168,202,"Pilot min.",gold,"start",15)+label(342,202,dollars(minimum),gold,"end",18));
}
export function mount(host,{initial}={}){
  const {F,draw}=weatherWindow(host,"costshare","Who pays what?",230,"§61.113(c)");
  let n=3,rental=240,why=reasons.some(([key])=>key===initial?.kind)?initial.kind:"trip";
  chips(F.ctrl,reasons.map(([v,t])=>[v,t]),why,v=>{why=v;render();},{label:"How this flight came about"});
  slider(F.ctrl,{label:"People aboard",min:2,max:4,value:n,oninput:v=>{n=v;render();}});
  slider(F.ctrl,{label:"Wet rental",min:100,max:600,step:10,value:rental,fmt:v=>"$"+v,oninput:v=>{rental=v;render();}});
  function render(){
    const result=splitTrip(n,rental,why);
    const setup=reasons.find(([key])=>key===why)[2](n);
    draw(ticket(n,rental,result,why),`${n} aboard including you. Rental with fuel $${rental}, landing fee $30. Total $${result.total}.`,
      result.title,setup+" "+result.explanation,(why==="trip"?"Wet rental includes fuel. Round up to the next cent if needed. ":"Keep the costs and change the purpose. ")+"§61.113(c) and AC 61-142.");
  }
  render();
  return F;
}
