// One local evening in the lower 48. Deliberately keep sunset and the
// end of civil twilight apart, with a flight that ends between them.
import {chips} from "./base.js?v=026efb1c50";
import {weatherWindow} from "./weather-window.js?v=026efb1c50";
import {box,path,line,label,many,dot,grid,ink,gold,blue,green,red,dim} from "./plot.js?v=026efb1c50";
import {halo,overhead,shadow,edge} from "./drafting.js?v=026efb1c50";

import {fmt,sunset,dusk,ends,times} from "./position-light.js?v=026efb1c50";

export function lightCase(end){
  if(end>=dusk)return {
    title:"Both the equipment and use rules apply",
    detail:"At night the airplane must have approved position lights for VFR. This 172S list requires them too. The rule for using them already took effect at sunset."
  };
  if(end>=sunset)return {
    title:"Still twilight. Lights already required.",
    detail:"The sun has set. Section 91.209 already requires operating position lights. The day VFR zero in the equipment list can’t override the use rule."
  };
  return {
    title:"Keep checking before departure",
    detail:"This flight ends before sunset. The day VFR entry alone doesn’t require the lights. Address every other deferral step and leave room for delays."
  };
}

function clock(end){
  const x=t=>20+(t-1080)*320/150;
  return box(0,123,360,100,shadow)+
    label(12,146,"Lights on at",ink,"start",15)+
    label(x(sunset),146,"19:30 sunset",gold,"middle",15)+
    line(20,169,340,169,edge,14)+line(x(sunset),169,340,169,"#926137",14)+
    line(x(dusk),169,340,169,"#275781",14)+
    many(11,i=>line(x(1080+15*i),i%2?167:164,x(1080+15*i),174,dim,1))+
    path(`M${x(sunset)} 153v29M${x(dusk)} 157v31`,ink,1.5)+
    line(20,169,x(Math.min(end,sunset)),169,gold,3.5)+
    (end>sunset?line(x(sunset),169,x(end),169,red,4):"")+
    dot(x(end),169,6.5,end>=sunset?red:gold,shadow,2)+
    label(15,206,"Start 18:00",dim,"start",15)+label(x(dusk),206,"Night 20:00",blue,"middle",15);
}
function lighting(end){
  const after=end>=sunset;
  const sky=end>=dusk?"#0e192d":after?"#1d314b":"#2a4456";
  return box(0,0,360,123,sky,"none",0)+grid(0,0,360,122,10,4)+
    overhead(112,61,166)+
    halo(177,42,after?26:13,green)+halo(112,106,after?14:7,ink)+
    dot(47,42,11,shadow,red,1.5)+path("M43 38l8 8m-8 0 8-8",red,2)+
    path("M47 54V92H50",red,1.4)+label(54,98,"OUT",red,"start",15)+
    label(342,31,"Parked by",ink,"end",16)+label(342,61,fmt(end),after?red:gold,"end",24)+
    label(342,98,end>=dusk?"Night":after?"Twilight":"Daylight",ink,"end",15)+clock(end);
}

export function mount(host,{draft={},lightPlan}={}){
  const {F,draw}=weatherWindow(host,"sunset-light","Position light out",222,"Day VFR start");
  let end=lightPlan?.end??draft.end;
  if(!ends.includes(end))end=ends[1];
  if(lightPlan)lightPlan.end=end;
  const choices=chips(F.ctrl,times,end,v=>{
    end=v;
    lightPlan?.set(v);
    render();
  },{label:"End of operation, local time"});
  if(lightPlan){
    lightPlan.updateClock=()=>{
      if(lightPlan.end===end)return;
      end=lightPlan.end;
      choices.set(end);
      render();
    };
    F.on(()=>delete lightPlan.updateClock);
  }
  function render(){
    draft.end=end;
    const {title,detail}=lightCase(end);
    draw(lighting(end),"Left position light failed. Depart at 18:00, parked by "+fmt(end)+". Sunset 19:30, civil twilight ends at 20:00.",
      title,detail,"Example in the lower 48. Depart at 18:00 local. Look up sunset and twilight for the actual date and place. 14 CFR 1.1, 91.205, 91.209, 91.213.");
  }
  render();
  return F;
}
