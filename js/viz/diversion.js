// Same starting position for each trial. Distances are schematic. All three
// times are expressed as minutes at the assumed constant rate of fuel use.
import {chips,slider} from "./base.js?v=d1044e3f4b";
import {h} from "../core/util.js?v=d1044e3f4b";
import {weatherWindow} from "./weather-window.js?v=d1044e3f4b";
import {box,path,dot,plane,line,label,ink,gold,red,blue,green,dim,many} from "./plot.js?v=d1044e3f4b";
import {edge,metal,steel,shadow} from "./drafting.js?v=d1044e3f4b";
import {lake,river,hills,town,road,runwayIcon,compassNorth} from "./map-ink.js?v=d1044e3f4b";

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
  box(104,144,94,19,shadow,edge,3)+label(151,158,delay?"+"+delay+" min":"Now",gold,"middle",14);
}

function fuel(available,leg,left){
  const x=m=>15+m*330/initial,start=x(initial-available),tick=x(initial-target),end=x(initial-available+leg);
  const color=left<target?red:green;
  // The marker stays fixed. Waiting eats into the bar from the left.
  // Stripe only the part of the trip that uses the intended cushion.
  const over=Math.max(target-left,0), span=x(1)-x(0);
  return box(0,164,360,90,shadow,"none",0)+line(0,164,360,164,edge)+
    label(15,183,available+" min fuel",ink,"start",15)+label((tick+345)/2,183,"45 min goal",ink,"middle",15)+
    path(`M${tick} 191V180H190M302 180H345V191`,metal,1.1)+
    box(15,192,330,17,"#213348",edge,2)+
    (available!==initial?path(`M15 209L${start} 192M15 192L${start} 209`,steel,1.2):"")+
    (leg?box(start,192,end-start,17,"#33739a",blue,1)+box(end,192,345-end,17,left<target?"#593739":"#24554f",color,1):
      box(start,192,345-start,17,"#354d68",steel,1))+
    (over?box(tick,192,end-tick,17,"#993d30",red,0)+many(over,i=>line(tick+i*span,208,tick+(i+1)*span,193,red,1.45)):"")+
    line(tick,188,tick,215,ink,2)+path(`M${tick-4} 215h8l-4 -5Z`,ink,.9,ink)+
    (leg?label(15,236,leg+" min trip",blue,"start",15)+label(345,236,left+" min left",color,"end",16):
      label(180,236,"Choose an open airport",metal,"middle",15));
}

export function mount(host) {
  const {F,draw}=weatherWindow(host,"diversion","The runway closes",247,"PHAK 2");
  const route=chips(F.ctrl,fields.map(f=>[f.key,f.name]),null,render,{label:"Compare a diversion",toggle:true});
  const updates=h("div",{class:"updates"});
  F.ctrl.append(updates);
  const preset=h("button",{class:"chip",type:"button","data-v":"wait",onclick:()=>wait.set(wait.value?0:10)});
  updates.append(preset);
  const closure=chips(updates,[["closed","Alder closes"]],null,render,{label:"New field report",toggle:true});

  const wait=slider(F.ctrl,{label:"Delay",min:0,max:20,value:0,fmt:n=>n+" min",oninput:render});
  function render(){
    const selected=fields.find(f=>f.key===route.value);
    const delay=wait.value, closed=!!closure.value;
    preset.textContent=delay?"Remove delay":"Wait 10 min";
    const invalid=closed&&selected?.key==="alder";
    const available=initial-delay;
    const leg=invalid?0:selected?.minutes||0, left=available-leg, margin=left-target;
    const otherFits=!closed&&selected===fields[1]&&available-fields[0].minutes>=target;
    const title=invalid?"Alder is no longer an option":!leg?"Which airport still fits?":
      margin<0?-margin+" min short of your goal":margin===0?"Exactly 45 minutes left":margin+" min above your goal";
    const detail=invalid?"Its only runway has closed too. Discard the old arrival estimate. Recalculate for Mill with the fuel you have now.":
      !leg?"Home’s only runway is closed. Nobody can promise when it will reopen. You want 45 minutes of fuel at landing. Predict how much would be left at each open field.":
      "At "+selected.name+", "+available+" min − "+leg+" min leaves "+left+" min. "+
        (margin<0?"The striped part of the flight uses fuel you meant to keep.":
         margin===0?"Another minute of delay would eat into your cushion.":
         "Each minute of delay uses one minute of that margin, assuming a steady burn.");
    const tip=margin<0?(otherFits?
      "Compare Alder. Check the runway and weather before you count on the shorter route.":
      "Neither route meets the goal now. Seek the nearest suitable option and ask ATC for help. If fuel requires priority, declare an emergency and give fuel remaining in minutes."):
      !closed?"Change the delay. At what point would losing Alder cost you your last option with 45 minutes left?":
      "Keep checking time, weather, fuel and the next safe place to land. The 45 minutes is your personal goal.";
    const summary="Home closed. Alder "+(closed?"closed":"16 min")+". Mill 26 min. "+available+" min fuel. Goal 45 min left. "+
      "Delay "+delay+" min. "+(leg?selected.name+" leaves "+left+" min. ":"")+title+(title.endsWith("?")?"":".");
    draw(map(selected,closed,delay)+fuel(available,leg,left),summary,title,detail,tip);
  }
  render();
  return F;
}
