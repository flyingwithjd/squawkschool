// Lightweight line drawings. All motion follows input, with no render loop.
// Text equivalents of instrument readings and discrepancies are in the card.
import { yokeMark } from "./yoke.js?v=4b124b0b31";
import {water,iceEdge,surface,tail,tieDown,airplane,braking,taxiIn} from "./checklist-scenes.js?v=4b124b0b31";
import {standbySwitch,eltRemote,breakers,alerts,electrical,engineGauge,ammeter,airspeed,tachometer,calibration,
  barometer,flightDirector,display,radios} from "./checklist-panel.js?v=4b124b0b31";
import {pitot, fitting} from "./pressure-openings.js?v=4b124b0b31";
import {controlLock,fuelSelector,fuelShutoff,ventilation,windshield,restraints,seatBack,cabinAccess,extinguisher} from "./cockpit-details.js?v=4b124b0b31";
import { sampleCup as cup } from "./sample-cup.js?v=4b124b0b31";
import {alphaSign,holdLines,taxiTrainer} from "./runway-boundary.js?v=4b124b0b31";
import {mainWheel,noseWheel,rearTire} from "./wheel-detail.js?v=4b124b0b31";
import {tankCheck,fuelIndications} from "./fuel-check.js?v=4b124b0b31";
import { esc } from "../core/util.js?v=4b124b0b31";
const planePath=new URL("../../assets/skyhawk-plan.webp",import.meta.url).href;
const rampPath=new URL("../../assets/skyhawk-ramp.webp",import.meta.url).href;
const sidePath=new URL("../../assets/skyhawk-side.webp",import.meta.url).href;
const gold="#ffd066", metal="#b6cce6", faint="#6985a4", dim="#405971", dark="#0e1928", blue="#74bafa", warn="#ff966c", ok="#89d9be";
const path=(d,c=metal,w=1.5,fill="none",attr="")=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${fill}" ${attr}/>`;
const circle=(x,y,r,c=metal,fill=dark,w=1.5)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${c}" stroke-width="${w}" fill="${fill}"/>`;
const box=(x,y,w,h,c=metal,fill=dark,r=4,l=1.5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" stroke="${c}" fill="${fill}" rx="${r}" stroke-width="${l}"/>`;
const txt=(x,y,text,c=metal,size=12)=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" text-anchor="middle">${esc(text)}</text>`;
const group=(transform,children)=>`<g transform="${transform}">${children}</g>`;
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join("");
const poly=(d,c=gold)=>path(d,c,1.7,c+"20");
const dot=(x,y,c=gold)=>circle(x,y,2.5,c,c,1);
const dash=(d,c=faint)=>path(d,c,1.2,"none",'stroke-dasharray="4 5"');
const body=(x=24,y=42,w=232,h=78)=>`<image href="${sidePath}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const positions=[[134,139,179,115],[217,223,180,211],[285,137,283,100],[245,42,222,82],[180,14,180,44],[116,43,137,82],[48,43,82,74],[63,137,74,99]];
const hotspot=[
  "M166 70H194L192 116Q180 130 168 116Z",
  "M136 200L180 192 224 200V220L180 224 136 220Z",
  "M198 102H266L320 96V103L266 111H198Z",
  "M196 70L322 74V100L251 111H196Z",
  "M166 70V44Q166 22 180 22T194 44V70Z",
  "M164 70L38 74V100L109 111H164Z",
  "M164 70L38 74V79L164 76Z",
  "M162 102H94L40 96V103L94 111H162Z"
];
export function plan(groups,state){
  const line=state.item(), n=line.station, [x,y,px,py]=positions[n], [a,b]=line.at||[px,py];
  const route="M134 139Q112 151 119 175L125 219Q128 239 162 239L197 236Q235 232 239 193L240 165Q240 144 267 141L285 137Q341 132 341 97V76Q341 46 302 44L245 42Q217 41 208 24Q198 14 180 14Q159 14 149 27Q142 43 116 43H48Q19 43 19 72V106Q19 134 63 137";
  return `<div class="cl-plan" role="group" aria-label="Preflight route. Choose a station.">
    <svg viewBox="0 -15 360 276" class="cl-plan-svg" aria-hidden="true">
      <image href="${planePath}" width="360" height="252"/>
      ${dash(route,"#6081a0")}
      ${path("M115 165l3 7 4-8m213-75 6-7 6 7M89 38l-7 5 7 5",faint,2)}
      ${line.part==="survey" ? dash(route,gold) :
        (line.at?"":poly(hotspot[n])) + path(`M${x} ${y}L${a} ${b}`,gold,1.3) +
        circle(a,b,10,gold,"#ffbc4430")+dot(a,b)}
    </svg>
    ${positions.map(([x,y],i)=>{
      const {title,items}=groups[i];
      const done=items.every(l=>state.done.has(l.id)),held=items.some(l=>state.held.has(l.id));
      return `<button type="button" style="left:${x/3.6}%;top:${(y+15)/2.76}%" data-station="${i}" data-id="s${i+1}" aria-label="${i+1}. ${esc(title)}${held?", flagged":done?", checked":""}" aria-pressed="${i===n}" class="cl-stop${done?" is-done":held?" is-held":""}"><span>${i+1}</span></button>`;
    }).join("")}</div>`;
}

function survey(sampled,fault){
  const ramp=path("M11 112H269M30 122H239M59 138H202M43 109L18 146M199 109L232 146",dim,.7)+
    [[78,121],[91,110],[141,119]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="11" ry="2.4" fill="#070e16"/>`).join("");
  const checkWings=path("M10 31V21H56M224 21H270V31M10 103V132H26M254 132H270V103",gold,1.6);
  const wet=path("M47 122q8-3 15 0q21 2 6 6q-19 4-24 0q-5-4 3-6Z",warn,1.7,"#9e482d65")+
    path("M57 103q-6 10 0 10q6 0 0-10Z",warn,1.6,warn)+circle(57,116,23,warn,"none",1.4);
  return ramp+`<image href="${rampPath}" width="280" height="160"/>`+
    (fault?wet:!sampled?checkWings:path("M46 126H164",gold,1.8)+path("M46 122V130M164 122V130",gold,1.8));
}
// This is a row of sample cups. It deliberately makes no claim about the
// exact location or spacing of the drains on a particular airframe.
export function samples(line,fault,zoom){
  const belly=line.id==="drains", n=belly?3:5;
  const finding=belly?1:line.id==="rsump"?3:0;
  const hasIssue=i=>fault && i===finding;
  const describe=i=>hasIssue(i)?(belly?"dark particles":"a colorless layer below the fuel"):"one clear blue layer";
  if(zoom>=0 && zoom<n){
    return `<div class="cl-part cl-tray"><button type="button" data-cup="all" aria-label="Sample ${zoom+1}, ${describe(zoom)}. Show all samples">
      <svg aria-hidden="true" viewBox="0 0 280 160">${group("translate(-48 0)",cup(true,hasIssue(zoom),belly))}
      ${txt(211,71,"CUP "+(zoom+1),metal,13)}${txt(211,99,"‹ All "+n,gold,14)}</svg></button></div>`;
  }
  return `<div class="cl-part cl-tray" role="group" aria-label="Fuel samples. Choose a cup to enlarge.">
    ${repeat(n,i=>`<button type="button" data-cup="${i}" aria-label="Enlarge sample ${i+1}, ${describe(i)}">
      <svg viewBox="0 0 56 96" aria-hidden="true">
      ${path("M6 7L10 89Q28 94 46 89L50 7",metal,1.5,"#c2e6ff0d")}
      ${path("M8 33Q28 36 48 33L45 88Q28 92 11 88Z",blue,1,"#2c6da1")}
      ${hasIssue(i)?belly?repeat(11,k=>circle(14+19*k%28,86-(5*k)%13,1.65,"#111b27","#111b27")):
        path("M11 72Q28 75 45 72L45 88Q28 92 11 88Z","#deedfa",1.2,"#b8d2e0")+circle(33,67,2,"#deedfa","#b8d2e0"):""}
      ${box(4,4,48,5,metal,dark,1,1.4)}${path("M12 14L15 68",metal,1)}
      ${repeat(5,j=>path(`M${43-j*.6} ${24+j*10}h${j%2?3:5}`,metal,1))}
      </svg><span>${i+1}</span></button>`)}
    </div>`;
}
function dipstick(shown,bad){
  const y=bad?97:70;
  return box(40,34,105,90,dim,dark,15)+poly("M40 35L92 14 191 24 145 35Z",faint)+
    `<ellipse cx="91" cy="82" rx="32" ry="28" stroke="${metal}" fill="#080f19"/><ellipse cx="91" cy="82" rx="23" ry="20" stroke="${faint}"/>`+
    (!shown?box(65,71,52,22,gold,"#584327")+path("M75 73V90M90 73V90M105 73V90",gold)+path("M176 110V47l-6 8m6-8 6 8",gold,2):
      box(175,10,47,13,gold,dark,5)+box(192,23,13,114,metal,dark,4)+
      box(193,y,11,136-y,gold,"#c48739",3,0)+repeat(7,i=>path(`M${i%2?192:188} ${43+13.5*i}h17`,metal,1))+
      [8,6,4,2].map(n=>txt(220,47+13.5*(8-n),String(n),metal)).join("")+
      txt(169,88,"5",gold,12)+path("M178 83.5H191",gold)+
      path(`M144 ${y}h42l-5-4m5 4-5 4`,gold)+txt(115,149,"QUARTS",faint));
}
function dossier(show,bad,guide){
  if(guide)return box(44,21,202,126,faint)+box(39,14,202,126,metal,"#1e3650")+
    path("M58 15V139M66 42H234M66 106H234",faint)+
    txt(149,71,"G1000",gold,22)+txt(149,94,"Cockpit reference",metal,15)+txt(149,129,"CESSNA NAV III",metal,13);
  const doc=(x,y,heading,tail,color)=>box(x,y,139,84,color,dark)+txt(x+69,y+20,heading,color,11)+
    path(`M${x+14} ${y+30}h110m-110 26h110m-110 9h70m-70 9h82`,faint,1)+txt(x+69,y+48,tail,metal,14);
  return show?doc(13,13,"AIRFRAME","N172SQ",metal)+doc(127,63,"REGISTRATION",bad?"N127SQ":"N172SQ",gold):
    doc(22,8,"OPERATING LIMITS","172S",metal)+doc(111,65,"REGISTRATION","N172SQ",gold);
}
// Upper part of the normal-category envelope, Fig 6-8 in both books.
// Only the student's landing point changes. Keep the axes fixed so the
// small forward movement after a 120 lb burn remains in proportion.
function balance(read,bad){
  const x=inches=>76+(inches-37)*17, y=lb=>17+(2550-lb)*.27;
  const takeoff=x(44),landing=x(bad?47.8:43.8),top=y(2400),bottom=y(2280);
  const edge=`M${x(37.5)} ${y(2200)}L${x(41)} 17H${x(47.3)}V${y(2200)}`;
  return [2550,2400,2280].map(w=>txt(36,y(w)+5,w+" lb",metal,14)+
    path(`M76 ${y(w)}H272`,dim,1)).join("")+
    [37,41,44,47.3].map(n=>txt(x(n),129,n,metal,14)+path(`M${x(n)} 8V113`,dim,1)).join("")+
    path(edge,metal,2,"#b6cce61c")+txt(163,153,"Normal · CG (in)",metal,14)+
    (read?path(`M${takeoff} ${top}L${landing} ${bottom}`,gold,2.2)+
      circle(takeoff,top,4,gold,dark,2)+circle(landing,bottom,4,gold,gold)+
      txt(takeoff-30,top+5,"T/O",gold,14)+txt(landing-29,bottom+5,"LDG",gold,14):"");
}
function meter(title,reading,angle=0,c=gold){
  return circle(140,76,65,faint)+circle(140,76,60,metal)+
    repeat(27,i=>group(`rotate(${-130+i*10} 140 76)`,path(i%2?"M140 21v4":"M140 21v8",i%2?faint:metal)))+
    path("M99 42A53 53 0 0 1 183 45",ok,3)+
    group(`rotate(${angle} 140 76)`,path("M138 87L140 27 142 87Z",c,1.4,c))+circle(140,76,5,c)+
    txt(140,99,reading,c,13)+txt(140,120,title,metal,13);
}
function toggleView(name,on,master=false,bat=on){
  const rocker=(x,tag,c,on)=>txt(x+24,42,"ON",on?gold:metal,14)+box(x-1,49,50,61,metal,dark,4)+
    path(`M${x+4} ${on?55:65}h40v38h-40Z`,c,1.5,on?c+"39":"#1a2d40")+
    path(`M${x+4} ${on?93:65}v${on?12:-10}h40v${on?-12:10}`,faint,1,"#24364b")+
    path(`M${x+16} ${on?64:94}h16`,on?gold:metal,2.5)+txt(x+24,126,"OFF",on?metal:gold,14)+txt(x+24,147,tag,metal,14);
  return master?rocker(88,"ALT",warn,on)+rocker(144,"BAT",warn,bat):rocker(116,name.slice(0,22).toUpperCase(),gold,on);
}
function keySwitch(pos,compact=false,removed=false){
  const label=(x,y,s,c)=>txt(x,y,s,c,compact?20:14);
  const angle={Off:-95,Right:-45,Left:0,Both:45,Start:95}[pos]??-95;
  return circle(140,85,52,faint)+circle(140,85,42)+circle(140,85,34,faint)+
   label(52,98,"OFF",angle===-95?gold:metal)+label(90,43,"R",angle===-45?gold:metal)+
   label(140,20,"L",angle===0?gold:metal)+label(207,42,"BOTH",angle===45?gold:metal)+
   label(224,98,"START",angle===95?gold:metal)+
   (removed?path("M112 85H164",gold,4)+circle(204,126,10,gold)+circle(204,126,4,gold)+
     path("M214 123H247V131H241V128H236V131H229V128H214Z",gold,1.6,"#584327")+txt(224,153,"Removed",gold,13):
     group(`rotate(${angle} 140 85)`,box(130,55,20,61,gold,"#253347")+path("M140 60V44l-4 6m4-6 4 6",gold,2)));
}
function yoke(move){
  return group(`rotate(${move===true?12:(move||0)} 140 96)`,
    path("M116 92L76 85 64 73 71 23 47 17 36 83 55 104 115 119 140 132 165 119 225 104 244 83 233 17 209 23 216 73 204 85 164 92Z",metal,2,"#142439")+
    path("M51 23L43 83 59 97 117 112M229 23L237 83 221 97 163 112M43 83H36M237 83H244M55 104L59 97M225 104L221 97",faint)+
    path("M113 82H167L164 121 140 132 116 121Z",metal,1.8,dark)+yokeMark(140,104,41));
}
// Looking forward from the tail. On a reversed installation the wheel
// still turns the requested way. Only the actual surface motion changes.
function travel(moved,bad){
  const direction=moved?(bad?-1:1):0;
  const wing=(right)=>{
    const delta=(right?-1:1)*direction*11;
    return group(right?"translate(280 0) scale(-1 1)":"",
      path("M141 42L15 36Q7 37 9 44L141 50",metal,1.6,"#1c2b3e")+
      path("M63 39L130 77M70 38V46M69 46L120 49",faint,1.5)+
      poly(`M14 42L68 45V${49+delta}L14 ${46+delta}Z`)+
      path("M92 70H141L141 76L95 74Z",metal,1,dark)+
      (delta?path(`M41 43v${2*delta}m-5 ${-Math.sign(delta)*6}l5 ${Math.sign(delta)*6} 5 ${-Math.sign(delta)*6}`,gold,2.5):""));
  };
  return wing(false)+wing(true)+
    path("M124 50Q140 45 156 50L150 77Q140 84 130 77ZM136 73L137 21H143L144 73Z",metal,1.6,dark)+
    path("M133 76L119 82M147 76L161 82",metal)+
    group("translate(63 75) scale(.55)",yoke(moved?14:0))+
    txt(42,94,"LEFT",metal,13)+txt(238,94,"RIGHT",metal,13);
}
function pitchInput(pull,roll=0){
  const dy=pull?33:-33, y=pull?49:69;
  return group(roll?"translate(14 4) scale(.9)":`translate(0 ${pull?9:-9})`,yoke(roll))+
    path(`M140 ${y}v${dy}m-7 ${-Math.sign(dy)*8}l7 ${Math.sign(dy)*8} 7 ${-Math.sign(dy)*8}`,gold,3.5);
}
const soundWaves=path("M0 0q10 10 0 20m7-27q17 17 0 34m7-41q24 24 0 48",gold,2);
function disconnect(seen){
  return yoke(0)+circle(60,45,8,metal,"#ae3129")+circle(60,45,13,gold,"none")+
    (seen===1?group("translate(180 35)",soundWaves):"")+
    (seen<2?box(116,28,48,34,dim)+txt(140,51,"AP",seen?gold:ok,18):
      txt(140,50,"AP disengaged",gold,14));
}
function trim(id,seen,value){
  if(id==="adjust"&&seen===1)return yoke(0)+txt(140,50,"Hold attitude",gold,14);
  const offset=value==="Nose up"?50:value==="Nose down"?-50:value==="Takeoff"?0:seen?21:-30;
  return box(66,12,55,136,faint)+repeat(14,i=>path(`M71 ${18+9.5*i}h44`,metal,2))+
    path("M144 17V143M136 80H157M140 30H151M140 130H151",metal)+
    txt(206,35,"NOSE DN",metal,14)+txt(206,135,"NOSE UP",metal,14)+
    txt(206,85,"TAKEOFF",metal,14)+group(`translate(0 ${offset})`,poly("M125 80l12-6v12Z"));
}
function switchBank(labels,seen){
  return labels.map(([name,off],i)=>{
    const on=seen<off, y=17+i*26;
    return box(42,y,196,23,dim)+circle(59,y+11.5,4,on?gold:faint,on?gold:dark)+
      txt(132,y+16.5,name,metal,14)+txt(211,y+16.5,on?"ON":"OFF",on?gold:metal,14);
  }).join("");
}
function front(prop,bad,read){
  const closeup=circle(107,41,11,gold,"none",1.8)+path("M117 37L162 18H196",gold)+
    circle(222,49,41,metal,dark,1.8)+
    path("M204 17Q229 35 247 76L226 84Q202 59 190 32Z",metal,1.6,"#21364a")+
    path("M203 27Q219 46 234 76",faint)+
    (bad?path("M195 44L209 48 201 55",warn,2.6,dark):"");
  return path("M28 82Q40 44 91 36Q137 26 189 36Q240 44 252 82L224 120Q169 143 56 120Z",metal,1.8,"#142439")+
    path("M38 83Q70 65 133 75T242 83M72 126Q144 110 209 127",faint)+
    [0,1].map(i=>group(i?"translate(280 0) scale(-1 1)":"",path("M57 72Q52 54 97 51L115 71L88 84L63 82Z",prop?faint:gold,1.5,"#060d17"))).join("")+
    group("rotate(-24 140 86)",path("M133 80Q115 50 134 5L145 5L146 78ZM147 86Q166 116 148 163L137 163L134 86Z",prop?gold:metal,1.7,dark)+
      (bad&&prop?path("M128 28l7 5-8 3",warn,3):""))+circle(140,86,20,prop?gold:metal)+circle(140,86,12,faint)+
    (prop&&read?closeup:"")+
    (!prop&&read?path("M51 57V47H75M55 76V90H87M229 57V47H205M225 76V90H193",gold,2):"")+
    (bad&&!prop?path("M65 62Q81 51 87 61L96 57 104 74 92 75Q87 84 77 79L70 81Z",warn,1.5,"#833d28")+
      path("M69 65L83 75 89 69 98 69M77 61L85 66",warn,1.2):"");
}
function knobs(mix,position){
  const red="#f08071", color=mix?red:gold;
  const offset=({"Idle":45,"¼ in":35,"½ in":24,"Partial":20,"Cruise":16,"Full":0,"1,800":20,
    "Rich":0,"Cutoff":48,"Lean":24,"Increase":15,"Reduce":30})[position]??23;
  return path("M25 33H255M25 46H255",dim)+[false,true].map((m,i)=>{
    const x=i?200:80, active=m===mix, c=active?color:faint, y=active?offset:24;
    const knob=group(`translate(${x} 0)`,txt(0,20,m?"MIXTURE":"THROTTLE",active?metal:faint,12)+
      box(-25,27,50,20,c,dark,4)+box(-12,33,24,27+y,c,dark,1)+
      path(`M-6 34v${26+y}m12 0v-${26+y}`,faint)+
      group(`translate(0 ${59+y})`,box(-29,-9,58,26,c,m?"#682e30":"#172435",7)+
        circle(0,5,23,c,m?"#833735":"#091420",1.8)+
        (m?repeat(10,i=>group(`rotate(${36*i} 0 5)`,path("M0 -17V-12",red,2)))+circle(0,5,10,red,dark):
          circle(0,5,15,faint)+txt(0,10,"T",metal,14))));
    return active?knob:`<g opacity=".42">${knob}</g>`;
  }).join("")+(position?txt(mix?200:80,151,position.toUpperCase(),color,13):"");
}
function leaning(){
  return path("M31 16V120H256",faint)+
    path("M42 108C78 102 119 41 162 41S217 76 248 106",metal,2.5)+
    dash("M162 41H103V68")+dot(162,41,metal)+dot(103,68)+
    txt(162,25,"Peak EGT",metal,15)+txt(149,78,"50°F",gold,14)+
    txt(46,145,"Richer",gold,15)+txt(233,145,"Leaner",metal,15)+
    path("M103 73V117M162 141H103l8-4m-8 4 8 4",gold,1.8);
}
function flapLever(position){
  const vals=["Up","10°","20°","30°"], n=Math.max(0,vals.indexOf(position));
  const y=30+34*n;
  const a=n*10;
  return box(22,9,96,142,faint,dark,8)+
    path("M51 27V133M61 27V133M96 58h12M96 91h12",faint)+
    vals.map((v,i)=>txt(89,34+i*34,v.toUpperCase(),i===n?gold:metal,12)).join("")+
    box(33,y-4,30,8,gold,dark,2)+box(18,y-9,26,18,gold,"#705127",4)+
    path("M139 78Q123 52 159 51L206 55V75Z",metal,1.6,"#172a40")+
    path("M142 69L205 65M181 54V75M169 52V75",faint)+
    group(`rotate(${a} 206 65)`,poly("M208 56L266 63V66L208 74Z")+
      path("M227 60V70M238 62V68",gold,1))+circle(208,65,3,gold)+
    dash("M209 65L271 65")+txt(202,129,n?vals[n]:"UP",gold,16);
}
function mags(stage,bad){
  const r=bad?1660:1700,l=bad?1740:1680;
  const read=[1800,r,1800,l,1800][stage];
  const indicator=group("translate(-13 25) scale(.61)",keySwitch(["Both","Right","Both","Left","Both"][stage],true));
  const record=(y,label,number,active)=>box(150,y-17,109,26,active?gold:dim,dark)+
    txt(173,y,label,active?gold:metal,13)+txt(229,y,number??"—",number?metal:faint,16);
  return indicator+txt(73,131,"MAGNETOS",metal,14)+txt(205,22,"RPM",metal,14)+
    record(49,"BOTH",1800,stage%2===0)+record(81,"R",stage>=1?r:null,stage===1)+
    record(113,"L",stage>=3?l:null,stage===3)+txt(205,143,"NOW "+read,gold,15);
}
function taxiway(id,examined,bad,seen){
  if(id==="in")return taxiIn(seen);
  const exit=id==="clear", y=exit&&(!examined||bad)?79:119;
  return box(88,-2,104,164,"none","#162638",0)+
    path("M87 0V160M193 0V160",dim,1.5)+path("M140 0V51M140 83V160",gold,1.8)+
    holdLines(140,54,104,7)+alphaSign(42,65,exit)+
    repeat(5,i=>circle(85,12+i*33,1.6,blue,blue,.85)+circle(195,12+i*33,1.6,blue,blue,.85))+
    taxiTrainer(140,y,104,exit?180:0)+
    (exit?path("M226 91V136l-5-9m5 9 5-9",gold,2):"")+
    (exit&&examined?circle(140,y-27,14,gold,"none",2)+path(`M154 ${y-27}L211 31`,dark,4)+
      path(`M154 ${y-27}L211 31`,gold)+txt(231,35,"Tail",gold,14):
      id==="hold"&&examined?box(14,8,252,30,faint)+txt(140,28,bad?"…via Alpha [cuts out]":"…cross Runway 9 at Alpha",metal,15):"");
}
function runway(id,seen,checked,flatNose){
  const landed=checked||id==="nose"||flatNose&&seen>0, flat=id==="nose"&&checked;
  const pitch=flat?0:landed||seen?6:2;
  const y=landed?42:seen?29:15;
  return path("M0 123H280M0 154H280",faint)+dash("M0 144H280",metal)+
    group(`rotate(${pitch} 104 ${y+80})`,body(10,y,260,87)+circle(104,y+74,9,gold,"none",1.4)+
      (id==="nose"?circle(57,y+75,9,gold,"none",1.4):""))+
    (!landed?path("M49 28H17l7-4m-7 4 7 4",gold,1.8):
      flatNose&&checked?path("M57 101V74l-4 7m4-7 4 7",gold,2)+txt(73,29,"Nose clear",gold,15):"");
}

const detailArt=art=>group("translate(0 6.667) scale(.666667)",art);
function door(id,seen){
  if(!seen)return detailArt(cabinAccess(id,!["bag","doors","open"].includes(id)));
  const side=id==="doors", far=side&&seen===2;
  const door=detailArt(cabinAccess(id,true,false));
  const label=side?(far?"Right door":"Left door"):id==="bag"?
    (seen===1?"Locked":"Latch checked"):(seen===1?"Cabin exits":"Unlatched");
  return (far?group("translate(280 0) scale(-1 1)",door):door)+txt(140,141,label,gold,15);
}
function cabinAir(id,seen,glass,response,count) {
  if(id==="defrost")return windshield(seen);
  if(id==="ventilate")return ventilation(seen>=2,seen>=3,seen>=3);
  if(id==="air")return ventilation(!seen);
  if(id==="vents"){
    if(response==="Open as needed")return ventilation("needed");
    return glass?ventilation(!seen):ventilation(!seen,seen<2,seen<2);
  }
  const on=response==="On";
  // A single action for both controls or one step per knob.
  return ventilation(glass?null:"except",on?seen>0:!seen,on?seen>=count:seen<count);
}
function detail(line,view){
  const {id,part,task}=line,{seen=0,checked,sampled,answer,panel,flow,variant}=view;
  const fault=(sampled||seen>0||part==="gauges")&&view.fault;
  const glass=panel==="g";
  const value=answer || (checked?task?.target:null);
  const on=value ? value==="On" : task?.kind==="set" ? task.target==="Off" :
    id==="off" ? !seen : line.response==="On" ? checked :
    line.response==="Off" ? !checked : seen>0 && !checked;
  switch(part){
    case "air":{
      const art=cabinAir(id,seen,glass,line.response,task?.actions?.length||1);
      return detailArt(art)+(id==="ventilate"&&seen===1?circle(59,76,36,gold,"none",2):"");
    }
    case "static":return box(65,21,150,115,faint)+txt(140,41,"ALT STATIC AIR",metal)+
      circle(140,80,27,faint)+circle(value==="On"?124:140,80,20,gold,"#273447")+
      txt(140,123,value==="On"?"PULLED · ON":"PUSHED · OFF",gold,12);
    case "water":return water(id,value,seen);
    case "alt":return toggleView("ALT",!value,true,value!=="Both off");
    case "survey":return survey(sampled,fault);
    case "plane":return airplane(id,flow);
    case "seat":
      if(id==="brief")return checked?airplane("final"):detailArt(restraints(seen>0));
      return detailArt(id==="upright"||seen===1?seatBack(true):restraints(checked));
    case "breakers":return breakers(id,glass,sampled,fault);
    case "oil": case "meter":return engineGauge(id,glass,sampled,fault);
    case "power":return glass?electrical(id,sampled||id==="electric",fault):ammeter(id,sampled);
    case "radio":return radios(id,flow,seen);
    case "mag":return mags(seen,fault);
    case "throttle":{
      if(id==="friction")return knobs(false,null)+box(51,24,58,26,gold,"none",5,2)+
        path("M50 38L19 55V121L42 137",gold)+txt(87,146,"Friction lock",gold,14);
      if(id==="idle"&&flow==="runup")return knobs(false,seen===1?"Idle":seen?"Increase":null);
      const start=id==="throttle"||id==="max"&&flow!=="climb"?"Idle":
        flow==="efroll"||flow==="climb"?"Full":id==="open"?"¼ in":id==="power"?"Cruise":null;
      return knobs(false,value||start);
    }
    case "mixture":{
      if(value)return knobs(true,value);
      if(id==="prime")return knobs(true,seen===1?"Rich":"Cutoff");
      if(id==="shutdown"||id==="cut"&&checked)return knobs(true,"Cutoff")+txt(81,149,"Engine stopped",gold,13);
      if(id==="cut")return knobs(true,seen?"Cutoff":"Rich");
      if(id==="skip"||id==="rich")return knobs(true,"Cutoff");
      if(id==="mix"&&flow==="efrestart")return knobs(true,null);
      if(id==="lean")return seen===1?leaning():knobs(true,checked?"Rich of peak":"Rich");
      if(flow==="descent")return knobs(true,null);
      return knobs(true,id==="mixture"?"Lean":"Rich");
    }
    case "speed":return airspeed(glass,value,!!task);
    case "rpm":{
      const change=flow==="lowvolts"&&!glass;
      const start=change?(seen?"1,000":"600"):flow==="lowvolts"?"600":
        flow==="startfire"||id==="rpm"?"1,000":id==="power"?"2,500":"1,800";
      return tachometer(glass,value||start,change?!!seen:null);
    }
    case "flaplever":{
      const stop=id==="first"?"30°":id==="second"||id==="full"&&glass?"20°":
        id==="configuration"&&variant==="extended"?"10°":
        id==="up"?(flow==="ice"?"Up":flow==="efroll"?"10°":"30°"):
        id==="retract"?(checked?"Up":"10°"):id==="flaps"&&task?.kind==="do"?["Up","10°","20°","30°"][seen]:"Up";
      const gate=flow==="takeoff"?"≥ 60 KIAS":flow==="goaround"?
        (seen===1?"Safe height":"≥ 65 KIAS"):(seen===1?"Clear":glass?"> 60 KIAS":"≥ 60 KIAS");
      return flapLever(value||stop)+(id==="retract"&&seen&&!checked?txt(202,30,gate,metal,14):"");
    }
    case "altimeter":return id==="calibration"?calibration(glass):barometer(glass,value,id==="backup");
    case "taxi":return taxiway(id,sampled,fault,seen);
    case "landing":return runway(id,seen,checked,flow==="flatnose");
    case "pitot":
      if(id==="heat"&&seen!==2)return toggleView("Pitot heat",seen===1);
      return pitot(id==="pitot"&&!sampled,fault,id==="heat");
    case "papers":return dossier(sampled,fault,id==="guide");
    case "balance":return balance(sampled,fault);
    case "selector":return detailArt(fuelSelector(value||"Both"));
    case "master":
      if(flow==="walk"&&seen===1&&!checked)return airplane("final");
      return toggleView("Master",on,true,(id==="on"&&glass&&!value)||on);
    case "switch":{
      if(id==="lights"&&["lowvolts","highcharge"].includes(flow))
        return switchBank([["BEACON",1],["LANDING",2],["TAXI",2],["NAV",3],["STROBE",3]],seen);
      if(id==="front"||id==="rear"||id==="radiofan"){
        const name=id==="front"?"Avionics bus 1":id==="rear"?"Avionics bus 2":"Avionics master";
        return toggleView(name,on)+(seen===2?group("translate(203 63)",soundWaves):"");
      }
      if(id==="off"&&checked)return toggleView("Electric fuel pump",false)+txt(140,19,"Watch fuel flow",gold,14);
      if(id==="switches")return group("translate(0 4)",switchBank([["LIGHTS",0],["PITOT HEAT",0],["FUEL PUMP",0]],0))+
        txt(140,132,glass?"Leave magnetos as set":"Leave ignition as set",gold,15);
      if(id==="loads"&&flow==="precaution")return group("translate(0 28)",switchBank([["AVIONICS",1],["OTHER LOADS",2]],seen));
      if(id==="nav"&&flow==="start")return toggleView("Position lights",value?on:true);
      if(id==="beacon"&&flow==="start")return group("translate(-54 0)",toggleView("Beacon",on))+
        group("translate(54 0)",toggleView("NAV",on));
      if(id==="source")return box(63,25,154,109,faint)+txt(140,48,"CDI SOURCE",metal)+
        box(81,62,118,48,gold)+txt(140,92,"NAV / GPS",gold,16);
      if((id==="av"||id==="avoff")&&panel==="g"||["light","lights","buses"].includes(id)){
        const labels=id==="light"||id==="lights"?["LAND","TAXI"]:["BUS 1","BUS 2"];
        const goal=line.response==="On"||id==="buses";
        return labels.map((tag,i)=>group(`translate(${i?43:-43} 0)`,toggleView(tag,seen>i||checked?goal:!goal))).join("");
      }
      if(id==="elt")return eltRemote(glass,checked);
      if(id==="arm"||id==="standby")return standbySwitch(id,seen,checked,value,flow==="start");
      if(id==="engage"||id==="fd"||glass&&id==="ap")return flightDirector(id,on);
      return toggleView(line.name,on);
    }
    case "key":{
      if(id==="crank")return keySwitch(checked?"Both":"Off")+
        (seen?txt(140,154,checked?"START → BOTH":"Prop clear",gold,14):"");
      if(checked&&(flow==="walk"||flow==="secure"))return keySwitch("Off",false,true);
      const cranking=flow==="startfire"&&id!=="secure";
      return keySwitch(value||(cranking?"Start":id==="secure"||flow==="walk"?"Off":"Both"))+
        (id==="continue"&&seen?txt(140,154,"Cranking",gold,14):"");
    }
    case "brake":return flow==="shortto"?braking(id,!checked,false,seen):box(58,58,164,38,metal)+box(66,63,48,28,faint)+txt(172,82,"PARK BRAKE",metal)+
      group(`translate(${(value==="Set"||id==="release"&&!checked)?-12:21} 0)`,poly("M29 72H99V83H29Z")+box(20,47,18,61,gold,dark))+
      txt(140,134,value||(id==="release"&&!checked?(seen?"SET · PATH CLEAR":"SET"):"RELEASED"),gold,14);
    case "pedals":return braking(id,sampled,fault,seen);
    case "lock":return id==="gust"?
      path("M45 135L110 19L165 15L178 126Z",metal,1.8,"#192638")+
      path("M145 21L151 129M88 62L168 58M68 97L173 94",faint)+
      (!checked?box(116,66,71,14,gold,"#523e27")+path("M154 80V106L226 99V79Z",gold,1.6,dark)+txt(187,96,"LOCK",gold,11):""):
      detailArt(controlLock(line.response==="Install"?checked:!checked));
    case "yoke":
      if(id==="controls")return travel(sampled,fault);
      if(id==="disconnect")return disconnect(seen);
      if(id==="wind"&&seen>1)return pitchInput(false,-12);
      if((id==="rotate"||id==="elevator"||id==="override")&&seen===1)return pitchInput(true);
      return yoke(id==="wind"?(value==="Left"||seen||checked?-12:value==="Right"?12:0):sampled);
    case "trim":return trim(id,seen,value);
    case "gauges":return fuelIndications(id,panel,sampled,fault);
    case "alerts":return alerts(id,glass,seen,sampled,fault);
    case "display":return id==="bus"?electrical(id,sampled,fault):display(id,flow);
    case "shutoff":return detailArt(fuelShutoff(value==="Out · off"));
    case "bottle":
      if(id==="bottle"&&sampled)return meter("CHARGE","PSI",fault?-99:4);
      if(id==="extinguisher"&&checked)return detailArt(extinguisher(false))+
        txt(221,88,"Practice",gold,15)+txt(221,111,"only",gold,15);
      return detailArt(extinguisher(id!=="extinguisher"||seen>0));
    case "lights":return path("M19 53Q86 28 247 54L265 102 50 124Q20 125 19 53Z",metal)+
      path("M37 55Q133 45 255 81M37 83Q130 72 263 89",faint)+box(74,48,126,67,metal,dark,16)+
      circle(110,81,26,gold)+circle(164,81,26,gold)+repeat(5,i=>path(`M${96+i*7} 62v37m54-37v37`,faint));
    case "tie":return tieDown(flow==="secure",seen,checked);
    case "tail":return tail(sampled,fault);
    case "aileron": case "flap": case "tab":
      return id==="margin"?iceEdge():surface(part,seen,sampled,fault,id==="flaps",!glass);
    case "tire": case "strut":
      if(id==="good")return ["Left","Right"].map((s,i)=>rearTire(i===1,value===s)+
        txt(i?210:70,140,s.toUpperCase(),value===s?gold:metal,14)).join("")+
        path("M95 -2L101 18Q107 42 138 33L163 25Q181 20 181 -2",metal,1.5,"#182c41")+
        path("M102 15Q141 25 179 0M133 1L137 19M153 15L157 25",faint,1);
      if(part==="strut")return noseWheel(fault)+(sampled?
        path("M77 39H111M111 36V42",gold)+txt(49,44,"Strut",metal,15):"");
      return group("translate(-9 19) scale(1.15)",mainWheel(fault?"wear":"clear"))+(sampled?
        path("M69 91L56 112H42M196 80L219 46H235",gold)+
        txt(44,131,"Brake",metal,15)+txt(233,37,"Tread",metal,15):"");
    case "sample":return cup(sampled,fault,id==="drains");
    case "dipstick":return dipstick(sampled,fault);
    case "nose": case "prop":return flow==="start"&&sampled?airplane("final"):front(part==="prop",fault,flow==="walk"&&sampled);
    case "filter":return box(55,29,170,103,metal,dark,14)+box(65,39,150,83,gold,dark,9)+
      repeat(15,i=>path(`M${77+i*9} 46v68`,faint,2))+path("M65 80H215",metal);
    case "port":return fitting(part,fault,checked)+(sampled?circle(140,80,25,gold,"none",2):"");
    case "cap":return fitting(part,fault,checked)+(seen===1?
      circle(140,80,37,gold,"none",2)+path("M177 80L210 61",gold)+box(201,28,65,59,faint)+
        txt(233,49,"Seal",gold,14)+txt(233,75,"& vent",gold,14):"");
    case "vent":return path("M18 39H263M25 31H247M207 40L109 145H92L186 40Z",faint)+
      poly("M99 40V85L78 95V109L111 94V40Z")+path("M78 95L83 96V108",metal);
    case "stall":return path("M22 55Q53 24 259 42V107Q55 121 22 94Z",metal,1.7,dark)+path("M22 64H260M22 87H260M81 36V110M212 40V108",faint)+
      box(120,59,54,33,metal,dark)+box(126,65,42,20,gold,"#060c15",2)+
      (sampled?path("M111 50Q145 43 181 53L185 96 170 126 127 121 111 129 108 90Z",metal,1.6,"#92b1d172")+
        path("M117 59Q128 98 128 117M175 72L167 120M122 107L154 116",metal,1.2)+
        (fault?"":group("translate(204 64)",soundWaves)):"");
    case "door":return door(id,seen);
    case "antenna":return path("M22 124Q150 74 258 123M22 135Q150 87 258 134",metal)+
      poly("M123 99L152 29 162 28 155 98Z")+box(110,97,60,11,metal)+circle(116,102,2,faint)+circle(162,102,2,faint);
    case "tank":return tankCheck(sampled,fault,view.lowLeft);
    default:return body();
  }
}
export function illustration(line,view){
  return `<svg class="cl-part" aria-hidden="true" viewBox="0 0 280 160"><g stroke-linejoin="round" stroke-linecap="round">${detail(line,view)}</g></svg>`;
}
