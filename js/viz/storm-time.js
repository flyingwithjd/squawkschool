// U.S. Convective SIGMET, December 2026 format (NWS SCN 26-85).
// One briefing, three direct-route ETAs. Only reading the second bulletin
// changes the advisory area. No storm position is derived from the ETA.
import {frame, row, chips} from "./base.js?v=4b124b0b31";
import {h, s} from "../core/util.js?v=4b124b0b31";
import {box, dot, group, label, line, path, many, digits, dim, gold, ink, red} from "./plot.js?v=4b124b0b31";
import {shadow, edge, steel, bracket} from "./drafting.js?v=4b124b0b31";
import {hills, river, road, lake, town, runwayIcon, compassNorth} from "./map-ink.js?v=4b124b0b31";

const first=13*60+55, next=first+60, end=next+60;
const times=[next-10,next,next+5];
const zulu=m=>digits(Math.floor(m/60))+digits(m%60)+"Z";
const plans=[["direct","Direct"],["detour","Detour"],["delay","Delay"]];
const ready=plan=>plan==="detour"||plan==="delay";

// The marker always represents the original river crossing. A detour
// would require a new nav log, and a delay leaves takeoff time open.
export function timing(eta, updated){
  const issue=updated?next:first;
  const gap=eta-next;
  return {issue:zulu(issue),until:zulu(issue+60),eta:zulu(eta),gap,
    relation:gap===0?"At 1455Z":Math.abs(gap)+" min "+(gap<0?"before":"after")+" 1455Z"};
}

const ground=box(0,0,360,190,"#112531","none",0)+
  hills(54,-10,.88,24,"#374e51")+hills(314,200,.9,18,"#364f52")+
  hills(9,197,.76,43,"#3b5150")+
  road("M-2 117L46 132 82 123 126 144 181 147 198 131 265 137 302 109 363 79")+
  road("M32 -2L66 52 60 93 46 132 83 154 100 193",1)+
  road("M293 -4L280 34 299 60 302 109 289 151 312 191",1)+
  town(54,129,.49,-17)+town(301,86,.58,-6)+town(280,34,.36,8)+
  river("M144 -4Q149 19 180 27T204 47C211 67 166 60 181 86Q190 100 180 110T179 130Q150 151 169 193",4)+
  river("M180 110Q154 132 131 111T81 103T37 60L-5 47",1.6)+
  lake(180,26,.88,8)+compassNorth(22,21,1.15);

function storms(updated){
  // A schematic advisory polygon, with lightning as the hazard symbol.
  // The outline encloses an area of concern, not individual radar returns.
  const area=updated?"M106 142L124 74 191 51 232 80 258 143 209 177 151 174Z"
                    :"M120 141L141 78 199 67 234 111 221 158 173 172Z";
  const bolt=(x,y,k)=>group(path("M1 -12L-8 2H-2L-5 12L8 -3H2L7 -12Z",red,1,"#ffaf86"),x,y,0,k);
  return path(area,red,1.8,"#99445159")+
    bolt(161,90,.83)+bolt(207,132,.95)+bolt(166,147,.78)+
    (updated?bolt(207,79,.84)+bolt(131,125,.76):"")+
    path(updated?"M248 151L267 168H276":"M222 151L267 168H276",red,1.4)+
    tag(313,173,74,"Storms",red);
}
const tag=(x,y,w,name,c=ink)=>box(x-w/2,y-16,w,23,shadow)+label(x,y+1,name,c,"middle",16);

function map(plan,updated){
  const around=plan==="detour",hold=plan==="delay",direct=plan==="direct";
  const track=direct?red:around||hold?dim:gold;
  const via="M32 110L91 26H269L328 110";
  return ground+storms(updated)+
    line(32,110,328,110,shadow,5)+line(32,110,328,110,track,2.5,"7 5")+
    (around?path(via,shadow,5)+path(via,gold,2.6)+dot(91,26,4,shadow,gold,2)+dot(269,26,4,shadow,gold,2):"")+
    tag(129,48,52,"Lake",around?gold:ink)+
    path("M173 117L115 167H89",shadow,4)+path("M173 117L115 167H89",gold,1.4)+
    tag(60,171,57,"River",gold)+
    dot(180,110,9,shadow,track,2)+
    (direct?path("M176 106L184 114M176 114L184 106",red,2.5):dot(180,110,3,gold))+
    runwayIcon(32,110,55,hold?gold:ink,11)+runwayIcon(328,110,28,ink,11)+
    tag(33,144,57,"Home",hold?gold:ink)+tag(327,144,55,"Pine")+
    (hold?bracket(16,94,32,32,6,gold)+tag(35,81,60,"Delay",gold):"");
}

// Two equal hours on one fixed axis. A single five-minute tick separates
// the 1500Z marker and the shared boundary between the bulletins.
function clock({eta,until,gap},updated){
  const start=30,mid=180,finish=330,x=mid+gap*2.5;
  const strip=(left,active)=>box(left,240,150,10,active?"#9c564b":edge,active?red:steel,1);
  return box(0,190,360,100,shadow,"none",0)+line(0,190,360,190,edge)+
    label(180,212,"SIGMET  ·  VALID UNTIL "+until,red,"middle",17)+
    strip(start,!updated)+(updated?strip(mid,true):line(mid,245,finish,245,steel,1.6,"3 5"))+
    many(updated?25:13,i=>{
      const a=start+12.5*i;
      return line(a,i%12?241:236,a,253,i%12?shadow:ink,i%12?1:1.7);
    })+
    label(start,233,zulu(first),updated?dim:ink,"middle",16)+label(mid,233,zulu(next),ink,"middle",16)+
    (updated?label(finish,233,zulu(end),ink,"middle",16):"")+
    line(x,238,x,260,shadow,4.5)+line(x,238,x,260,gold,2.5)+
    group(path("M0 0L-6 7H6Z",gold,1,gold),x,254)+
    label(x,281,"Direct ETA "+eta,gold,"middle",17);
}

function feedback({gap},plan,updated){
  if(updated)return ["Storms still threaten the crossing",plan==="delay"
    ?"The new bulletin covers the river until 1555Z. Storms can outlast that bulletin too. Check the whole route again before setting a new departure time."
    :"The new bulletin covers the river until 1555Z and reaches closer to the lake. Recheck the detour. Delay or land early if you can’t stay well clear."];
  if(plan==="direct")return ["Reconsider the direct route",gap>0
    ?"At 120 kt, you’d be just 10 NM from the river at 1455Z. Give each storm at least 20 NM. Choose a wide detour or delay now."
    :"Storms threaten the crossing. The next routine bulletin comes too late to help you steer clear. Plan a wide detour or delay now."];
  if(plan==="detour")return ["Check the route via the lake",
    "This sketch gives no distances. Allow at least 20 NM from each storm, plus room for growth and movement. Check weather, terrain and fuel along the detour."];
  if(plan==="delay")return ["Stay on the ground",
    "You have time for a fresh briefing. What would you need to see along the whole route before leaving?"];
  if(gap<0)return ["Inside the forecast period",
    "The outline marks the 1355Z advisory area. The next routine bulletin is due ten minutes after your crossing. Try moving the crossing to 1500Z."];
  if(!gap)return ["At the forecast cutoff",
    "The next routine bulletin is due just as you reach the river. What if storms still block the crossing?"];
  return ["Past the first bulletin",
    "The next routine bulletin is due only five minutes before your crossing. At 120 kt groundspeed you’d be just 10 NM from the river by then."];
}

export function mount(host,{draft={}}={}){
  const f=frame(host,{cls:"wx-view storm-time capin",heading:true,corners:{tl:"U.S. practice map",tr:"1355Z bulletin"}});
  f.stage.style.aspectRatio="360 / 290";
  const chart=s("svg",{role:"img",class:"full",viewBox:"0 0 360 290"},f.stage);
  let eta=times.includes(draft.eta)?draft.eta:times[0];
  let plan=plans.some(([v])=>v===draft.plan)?draft.plan:null;
  let updated=ready(plan)&&draft.updated===true;
  const crossing=chips(row(f.ctrl,"Direct crossing ETA"),times.map(t=>[t,zulu(t)]),eta,v=>{
    if(eta===v)return;
    eta=v;
    plan=null;
    choice.set(null);
    draw();
  },{label:"Direct crossing ETA"});
  const choice=chips(row(f.ctrl,"Plan before takeoff"),plans,plan,v=>{
    if(plan===v)return;
    plan=v;
    draw();
  },{label:"Plan before takeoff"});
  const check=h("button",{type:"button",class:"btn",onclick:()=>{
    updated=!updated;
    draw();
  }});
  f.ctrl.append(check);
  f.explainEl.setAttribute("aria-live","polite");
  f.explainEl.setAttribute("aria-atomic","true");
  function draw(){
    Object.assign(draft,{eta,plan,updated});
    const t=timing(eta,updated),[title,why]=feedback(t,plan,updated);
    f.corner("tr",t.issue+" bulletin");
    crossing.enable(updated?[eta]:times);
    choice.enable(updated?[plan]:plans.map(([v])=>v));
    check.disabled=!ready(plan);
    check.textContent=updated?"Back to 1355Z":"Check 1455Z bulletin";
    chart.innerHTML='<g class="storm-map">'+map(plan,updated)+"</g>"+clock(t,updated);
    const route=plan==="detour"?"A proposed detour runs north via the lake.":plan==="delay"?"You’ve delayed at home.":"";
    chart.setAttribute("aria-label","Practice U.S. Convective SIGMET issued "+t.issue+", valid until "+t.until+
      ". The storm area "+(updated?"still covers the river and extends closer to the lake.":"covers the river on the direct route from home to Pine.")+
      " Direct crossing ETA "+t.eta+". "+t.relation+". "+route);
    f.caption("Direct ETA · "+t.relation,title);
    f.explain("<p>"+why+"</p>");
  }
  draw();
  return f;
}
