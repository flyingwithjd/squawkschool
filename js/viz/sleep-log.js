// Fictitious sleep diary. Bar length represents time asleep, never
// a clearance to fly. The last two cases both show eight hours in bed.
import {chips} from "./base.js?v=9342e66129";
import {weatherWindow} from "./weather-window.js?v=9342e66129";
import {box,dot,line,label,many,gold,blue,ink,dim} from "./plot.js?v=9342e66129";
import {edge,shadow} from "./drafting.js?v=9342e66129";

const full=[[2,10]],late=[[5,10]];
const logs={
  long:["Long day",[full,full,full,late],"Heavy eyelids at the run-up","One short night","After a demanding Thursday, you got only five hours of sleep. Short-term fatigue can dull judgment and slow reactions.",
    "Stay on the ground, get adequate rest and reassess before rescheduling."],
  short:["Sleep debt",[late,[[4,10]],late,[[2,4],[5,7],[8,10]]],"Repeating checklist items","It can build across days","You’ve spent eight hours in bed on Thursday night but slept only six, in pieces. Short nights left little time to recover. Today you’re losing your place in familiar tasks.",
    "Postpone the flight. Remove schedule pressure and make time for restorative sleep."],
  tired:["Still tired",[full,full,full,full],"Exhausted despite the rest","Time in bed can’t clear you to fly","Your diary shows eight hours each night, yet you’re still exhausted. Long-lasting fatigue may have a medical cause. Don’t assume another cup of coffee fixes it.",
    "Stay grounded while impaired. Get a medical evaluation when rest doesn’t resolve the problem."],
};
const x=h=>58+h*19;
const duration=rest=>rest.reduce((total,[a,b])=>total+b-a,0);
function chart(k){
  const [,nights,symptom]=logs[k];
  const head=label(13,21,"Sleep diary",ink,"start",16)+dot(216,16,7,blue)+dot(219,14,6,"#101924")+
    label(231,21,"Time asleep",dim,"start",14);
  return head+label(331,49,"Total",blue,"middle",14)+
    many(7,i=>label(x(i*2),49,["20","22","00","02","04","06","08"][i],dim,"middle",14)+
    line(x(i*2),55,x(i*2),163,edge,.95))+
    nights.map((rest,i)=>{
      const y=64+29*i;
      return label(12,y+6,["Mon","Tue","Wed","Thu"][i],ink,"start",15)+
        line(x(0),y,x(12),y,edge,1)+label(331,y+6,duration(rest)+" h",i===3?gold:ink,"middle",16)+
        rest.map(([a,b])=>box(x(a),y-8,x(b)-x(a),16,"#325a7c",blue,3)+
          many(Math.floor(b-a)-1,j=>line(x(a+j+1),y+4,x(a+j+1),y+8,blue,1))).join("");
    }).join("")+
    box(0,176,360,54,shadow,edge,0)+label(180,196,"Friday preflight",dim,"middle",14)+label(180,218,symptom,gold,"middle",16);
}
export function mount(host,{initial={}}={}){
  const {F,draw}=weatherWindow(host,"sleep-log","Before the flight",230,"AIM 8-1-1");
  const week=chips(F.ctrl,Object.entries(logs).map(([key,[name]])=>[key,name]),initial.week??"long",render,{label:"Example week"});
  function render(){
    const k=week.value,[,nights,symptom,title,why,action]=logs[k];
    const totals=nights.map(duration).join(", ");
    draw(chart(k),"Hours asleep Monday through Thursday — "+totals+". Friday preflight. "+symptom+". "+why,title,why,action);
  }
  render();
  return F;
}
