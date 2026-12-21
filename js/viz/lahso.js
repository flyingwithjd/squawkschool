// AIM 4-3-11. Longitudinal distances to scale. The sight line marks the
// stopping limit of the airplane, not a wheel location or a clearance.
import {frame,chips,slider} from "./base.js?v=c7741bf882";
import {s} from "../core/util.js?v=c7741bf882";
import {box,label,line,group,path,many,grid,dim,red,ink,gold,num} from "./plot.js?v=c7741bf882";
import {shadow,steel,edge,overhead} from "./drafting.js?v=c7741bf882";
import {paintNumber} from "./number-paint.js?v=c7741bf882";
const ALD=2800,RWY=6000;
const y=ft=>241-ft*228/RWY;
const hy=y(ALD);
const road="#304557";
export function stopPlan(dist,long){
  const stop=dist+(long?400:0);
  return {stop,remaining:ALD-stop};
}
function end(number,x,yy,angle){
  return group(many(8,i=>box(-14.2+i*3.6+(i>=4?1:0),-10,2.4,8,ink,"none",0))+
    paintNumber(number,0,-12,0,.28,ink),x,yy,angle);
}
function airport(){
  const taxi="M94 199 Q94 181 116 181H141 Q148 181 148 190V259";
  return grid(0,0,360,254,15,10)+
    path(taxi,edge,14)+path(taxi,"#1c3045",12)+
    box(-1,56,321,37,road,steel,0)+line(0,75,269,75,ink,1.7,"10 7")+
    path("M0 58H320M0 91H320",ink,1)+end("27",319,75,-90)+
    box(75,13,38,228,road,steel,0)+path("M77 13V241M111 13V241",ink,1)+
    line(94,46,94,127,ink,1.7,"9 6")+line(94,144,94,209,ink,1.7,"9 6")+
    end("36",94,241,0)+end("18",94,13,180)+
    path(taxi,"#e0ba52",1.4)+
    many(4,i=>line(76,hy-4+i*2.6,112,hy-4+i*2.6,gold,1.4,i<2?"4 3":""))+
    box(20,hy-14,48,22,"#a32829",ink,1)+label(44,hy+2,"9–27",ink,"middle",14)+
    line(62,hy+8,62,241,gold,1.4)+line(55,hy+8,69,hy+8,gold,1.6)+line(55,241,69,241,gold,1.6)+
    label(52,185,"ALD",gold,"end",14)+label(52,203,"2,800",gold,"end",14)+
    label(6,34,"6,000 ft",dim,"start",13)+
    label(165,45,"Crossing runway",ink,"start",14)+overhead(226,74,53,90)+
    label(165,hy-2,"Hold short of 9",gold,"start",14)+line(118,hy,156,hy,gold,1.25);
}
export function mount(host,opts={}){
  const F=frame(host,{heading:true,cls:"capin principle lahso",corners:{tl:"LAHSO",tr:"Example · Runway 36"}});
  const svg=s("svg",{viewBox:"0 0 360 254",class:"full",role:"img"},F.stage);
  const panel=s("g",{},svg);
  panel.innerHTML=airport();
  const delta=s("g",{},svg);
  const draft=opts.draft?.state||{};
  const dist=slider(F.ctrl,{label:"Landing distance",min:1200,max:4000,step:100,value:draft.dist||1900,fmt:v=>num(v)+" ft",oninput:draw});
  const who=chips(F.ctrl,[["stu","Student"],["pvt","Private pilot"]],draft.who||"stu",draw,{label:"Pilot"});
  const delay=chips(F.ctrl,[["normal","On target"],["long","400 ft long"]],draft.td||"normal",draw,{label:"Touchdown, assuming equal ground roll"});
  F.explainEl.setAttribute("aria-live","polite");
  function draw(){
    const long=delay.value==="long",stu=who.value==="stu";
    const {stop,remaining}=stopPlan(dist.value,long);
    const sy=y(stop),c=remaining>0?ink:red;
    const result=remaining>0?num(remaining)+" ft left":remaining===0?"No margin":num(-remaining)+" ft over";
    const action=stu||remaining<=0?"Unable LAHSO":"Evaluate the margin";
    delta.innerHTML=box(116,sy,6,241-sy,c,"none",0)+
      (long?box(116,sy,6,y(dist.value)-sy,gold,"none",0):"")+
      path(`M110 ${sy}H137`,c,2.5)+
      box(162,151,187,92,shadow,edge,6)+
      label(175,173,"Planned stop",dim,"start",14)+label(175,198,num(stop)+" ft",ink,"start",21)+
      line(175,207,335,207,edge)+label(175,230,result,remaining>0?gold:red,"start",17);
    const reason=stu?"Student pilots should decline, even with ample distance. Tell ATC early and request the full length or another runway."
      :remaining<=0?"The planned stop reaches or passes the hold line. Request the full length or another runway."
      :"Check the wind, slope, surface and ability to stop safely before deciding. Decline if unsure.";
    svg.setAttribute("aria-label",`Runway 36 is 6,000 feet long. The hold line for 9 is at 2,800. Planned stop at ${stop} feet. ${result}. ${action}.`);
    F.caption("Hold limit · 2,800 ft",action);
    F.explain(`<b>${action}</b><p>${reason}</p><p>${long?"The gold segment adds 400 ft before touchdown, assuming the same ground roll.":"The bar measures from the threshold. The landing distance includes the airborne segment."} ${stu?"":"This pilot is familiar with LAHSO. "} <span class="src">AIM 4-3-11</span></p>`);
  }
  draw();
  return {destroy(){if(opts.draft)opts.draft.state={dist:dist.value,who:who.value,td:delay.value};F.destroy();}};
}
