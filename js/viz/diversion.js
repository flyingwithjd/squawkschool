// Same starting position for each trial. Distances are schematic. All three
// times are expressed as minutes at the assumed constant rate of fuel use.
import {chips} from "./base.js?v=c7741bf882";
import {h} from "../core/util.js?v=c7741bf882";
import {weatherWindow} from "./weather-window.js?v=c7741bf882";
import {box,path,dot,plane,line,label,ink,dim,gold,red,blue,green} from "./plot.js?v=c7741bf882";
import {edge,metal,steel,shadow} from "./drafting.js?v=c7741bf882";
import {lake,river,hills,town,road,runwayIcon,compassNorth} from "./map-ink.js?v=c7741bf882";

const initial=75, target=45;
const fields=[
  {key:"alder",name:"Alder",x:64,y:69,angle:45,minutes:16,tx:9,ty:7},
  {key:"mill",name:"Mill",x:307,y:49,angle:110,minutes:26,tx:263,ty:72},
];
const base=box(0,0,360,164,"#122332","none",0)+
  hills(100,123,.7,-32)+hills(351,141,.82,14)+hills(242,8,.53,-8)+
  road("M-7 97L57 84 106 35 224 35 245 50 285 50 344 -4")+
  road("M112 161L115 119 146 98 223 97 264 60 364 44")+
  river("M62 -9Q107 14 94 43C89 70 107 97 156 87S219 76 229 108Q232 149 291 139T371 156",6)+
  lake(235,117,.7,40)+town(31,89,.47,-14)+town(286,33,.54,-41)+town(159,35,.48)+
  compassNorth(26,127,.9)+line(151,124,175,48,steel,1.35,"4 4")+
  runwayIcon(175,48,70,dim,11)+path("M165 38L185 58M185 38L165 58",red,3)+
  box(112,5,126,25,shadow,red)+label(175,22,"Home closed",red,"middle",15);

function map(selected,closed,delay){
  const course=selected?.key==="alder"&&closed?null:selected;
  return base+fields.map(f=>{
    const c=closed&&f.key==="alder"?red:course===f?gold:blue;
    const {x,y,tx,ty}=f;
    return (c===red?"":line(151,124,x,y,shadow,4)+line(151,124,x,y,c,course===f?2.6:1.75,course===f?"":"6 4"))+
      runwayIcon(x,y,f.angle,c,12)+(c===red?path(`M${x-10} ${y-10}l20 20m0 -20l-20 20`,c,3):"")+
      box(tx,ty,86,46,shadow,c,5)+label(tx+43,ty+17,f.name,ink,"middle",16)+
      label(tx+43,ty+38,c===red?"Closed":f.minutes+" min",c,"middle",15);
  }).join("")+
  dot(151,124,17,shadow,edge,1.2)+plane(151,124,course?Math.atan2(course.x-151,124-course.y)*180/Math.PI:18,.82,gold)+
  (delay?path("M152 105A19 19 0 1 1 132 124",gold,1.7)+path("M128 127L132 120 136 127Z",gold,1,gold):"")+
  box(104,144,94,19,shadow,edge,3)+label(151,158,delay?"+10 min":"Now",gold,"middle",14);
}

function fuel(available,leg,left){
  const x=m=>15+m*330/initial,start=x(initial-available),tick=x(initial-target),end=x(initial-available+leg);
  const color=left<target?red:green;
  return box(0,164,360,90,shadow,"none",0)+line(0,164,360,164,edge)+
    label(15,183,available+" min fuel",ink,"start",15)+label(345,183,"Goal 45 min left",dim,"end",15)+
    box(15,192,330,17,"#213348",edge,2)+
    (available!==initial?path(`M17 207L${start-2} 194M17 194L${start-2} 207`,steel,1.4):"")+
    (leg?box(start,192,end-start,17,"#33739a",blue,1)+box(end,192,345-end,17,left<target?"#793d38":"#24554f",color,1):
      box(start,192,345-start,17,"#354d68",steel,1))+
    line(tick,188,tick,215,ink,2)+path(`M${tick-4} 215h8l-4 -5Z`,ink,.9,ink)+
    (leg?label(15,236,leg+" min trip",blue,"start",15)+label(345,236,left+" min left",color,"end",16):
      label(180,236,"Choose an open airport",metal,"middle",15));
}

export function mount(host) {
  const {F,draw}=weatherWindow(host,"diversion","The runway closes",247,"PHAK 2");
  const route=chips(F.ctrl,fields.map(f=>[f.key,f.name]),null,render,{label:"Compare a diversion",toggle:true});
  const updates=h("div",{class:"updates"});
  F.ctrl.append(updates);
  const wait=chips(updates,[["wait","Wait 10 min"]],null,render,{label:"Try a delay",toggle:true});
  const closure=chips(updates,[["closed","Alder closes"]],null,render,{label:"New field report",toggle:true});

  function render(){
    const selected=fields.find(f=>f.key===route.value);
    const delay=!!wait.value, closed=!!closure.value;
    const invalid=closed&&selected?.key==="alder";
    const available=initial-(delay?10:0);
    const leg=invalid?0:selected?.minutes||0, left=available-leg;
    const title=invalid?"Alder is no longer an option":!leg?"Which airport still fits?":
      left<target?"Six minutes short of your goal":(left-target)+" min above your goal";
    const detail=invalid?"Its only runway has closed too. Discard the old arrival estimate. Recalculate for Mill with the fuel you have now.":
      !leg?"Home’s only runway is closed. Nobody can promise when it will reopen. You want 45 minutes of fuel at landing. Predict how much would be left at each open field.":
      "At "+selected.name+", "+available+" min − "+leg+" min leaves "+left+" min. "+
        (left<target?"The delay has spent the margin you had for Mill.":delay?"Waiting has cost ten minutes of options.":left===49?"Even a short wait can erase this margin.":"This is the shorter flight. Check the airport and route are still suitable.");
    const tip=left<target?(closed?
      "Don’t keep waiting. Seek the closest suitable option and ask ATC for help. If fuel requires priority, declare an emergency and give fuel remaining in minutes.":
      "Compare Alder before accepting this shortfall. Check the conditions and keep updating your fuel estimate."):
      !closed?"Try changing the delay and runway status. Would you make the same choice?":
      "Keep checking time, weather, fuel and the next safe place to land. The 45 minutes is your personal goal.";
    const summary="Home closed. Alder "+(closed?"closed":"16 min")+". Mill 26 min. "+available+" min fuel. Goal 45 min left. "+
      (leg?selected.name+" leaves "+left+" min. ":"")+title+(title.endsWith("?")?"":".");
    draw(map(selected,closed,delay)+fuel(available,leg,left),summary,title,detail,tip);
  }
  render();
  return F;
}
