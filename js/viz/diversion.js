// Same starting position for each trial. Distances are schematic. All three
// times are expressed as minutes at the assumed constant rate of fuel use.
import {chips,slider} from "./base.js?v=9342e66129";
import {h} from "../core/util.js?v=9342e66129";
import {weatherWindow} from "./weather-window.js?v=9342e66129";
import {box,path,dot,plane,line,label,ink,gold,red,blue,green,dim,many} from "./plot.js?v=9342e66129";
import {edge,steel,shadow} from "./drafting.js?v=9342e66129";
import {lake,river,hills,town,road,runwayIcon,compassNorth} from "./map-ink.js?v=9342e66129";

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

// Give the learner a chance to predict first. After a choice, compare
// fuel on landing with a common zero and a fixed goal for both airports.
function fuel(available,selected,closed){
  const start=65, unit=2.9, tick=start+target*unit;
  const panel=box(0,164,360,100,shadow,"none",0)+line(0,164,360,164,edge)+
    label(10,184,available+" min fuel now",ink,"start",14);
  if(!selected)return panel+label(350,184,target+" min goal",ink,"end",14)+
    label(180,218,"Choose an open airport",blue,"middle",16)+
    label(180,248,"Fuel now − trip = fuel on landing",dim,"middle",15);
  return panel+label(tick,184,target+" min goal",ink,"middle",14)+fields.map((field,i)=>{
    const y=208+i*32,active=field===selected;
    const name=label(10,y+5,field.name,active?gold:ink,"start",15);
    if(closed&&field.key==="alder")return name+line(start,y,239,y,edge,1.2,"4 4")+
      label(350,y+5,"Closed",red,"end",15);
    const left=available-field.minutes, short=Math.max(0,target-left);
    const end=start+left*unit, color=short?red:green;
    const missing=short?box(end,y-9,short*unit,18,"#773d35",red,0)+
      many(short,i=>line(end+i*unit,y+8,end+(i+1)*unit,y-8,red,1.2)):"";
    return (active?box(4,y-14,352,28,"#28251f","#856c3f",4):"")+name+
      box(start,y-9,60*unit,18,"#172435",edge,2)+
      box(start,y-9,end-start,18,short?"#663732":"#235048",color,2)+missing+
      line(end,y-10,end,y+10,color,2.2)+
      label(350,y+5,left+" min left",color,"end",15);
  }).join("")+line(tick,190,tick,254,ink,1.6)+path(`M${tick-4} 189h8l-4 6Z`,ink,1,ink);
}

export function mount(host) {
  const {F,draw}=weatherWindow(host,"diversion","The runway closes",261,"PHAK 2");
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
        (margin<0?"The striped gap shows how far you’d fall short.":
         margin===0?"Another minute of delay would eat into your cushion.":
         "Each minute of delay uses one minute of that margin, assuming a steady burn.");
    const tip=margin<0?(otherFits?
      "Compare Alder. Check the runway and weather before you count on the shorter route.":
      "Neither route meets the goal now. Seek the nearest suitable option and ask ATC for help. If fuel requires priority, declare an emergency and give fuel remaining in minutes."):
      !closed?"Change the delay. At what point would losing Alder cost you your last option with 45 minutes left?":
      "Keep checking time, weather, fuel and the next safe place to land. The 45 minutes is your personal goal.";
    const options=leg?fields.filter(f=>!closed||f.key!=="alder").map(f=>f.name+" leaves "+(available-f.minutes)+" min. ").join(""):"";
    const summary="Home closed. Alder "+(closed?"closed":"16 min")+". Mill 26 min. "+available+" min fuel. Goal 45 min left. "+
      "Delay "+delay+" min. "+options+(leg?selected.name+" selected. ":"")+title+(title.endsWith("?")?"":".");
    draw(map(selected,closed,delay)+fuel(available,leg?selected:null,closed),summary,title,detail,tip);
  }
  render();
  return F;
}
