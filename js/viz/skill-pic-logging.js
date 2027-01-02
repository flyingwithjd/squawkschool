// Logging PIC (§61.51) versus acting as PIC (§61.31).
import {choice,trial,label,box,line,dot,path,group,ink,dim,muted,fine,gold,blue,green,red,bg} from "./plot.js?v=026efb1c50";

const planes=[
  {name:"Trainer",hp:180,gear:false,prop:false,tail:false,twin:false},
  {name:"Complex",hp:200,gear:true,prop:true,tail:false,twin:false},
  {name:"Fast fixed",hp:230,gear:false,prop:true,tail:false,twin:false},
  {name:"Tailwheel",hp:150,gear:false,prop:false,tail:true,twin:false},
];
const twin={name:"Twin",hp:180,gear:true,prop:true,tail:false,twin:true};
const needs=p=>[...(p.gear&&p.prop?["Complex"]:[]),...(p.hp>200?["High perf."]:[]),...(p.tail?["Tailwheel"]:[])];

function craft(p,x,y){
  const tilt=p.tail?-9:0;
  let body=path("M-70 -6L-78 -34 -66 -34 -48 -10 10 -12 18 -24 44 -24 58 -12 74 -9Q82 -2 74 5L40 10 -10 8 -66 0Z",blue,1.6,"#1d3045")+
    path("M22 -21H40L50 -12H20Z",blue,1,"#33506e")+path("M0 -26H56",blue,3)+path("M-80 -4H-56",blue,2.5);
  if(!p.twin&&p.prop)body+=path("M82 -20V14",gold,4)+path("M76 -4L86 -1 76 3Z",gold,1,gold);
  else if(!p.twin)body+=path("M81 -16V12",dim,2);
  if(p.twin)body+=box(14,-6,34,12,"#33506e",blue,5)+path("M51 -16V16",gold,3);
  let gear;
  if(p.tail)gear=path("M30 9L34 22",dim,2.5)+dot(34,24,6,bg,ink,2)+path("M-62 1L-66 9",dim,2)+dot(-66,11,3.5,bg,gold,2);
  else if(p.gear)gear=path("M0 9L-4 20M58 8L60 20",gold,2.5)+dot(-4,22,6,bg,gold,2)+dot(60,22,5,bg,gold,2)+path("M-14 24Q-24 22 -24 12M-28 16L-24 11 -20 16",gold,1.5);
  else gear=path("M0 9L-6 20M58 8L60 20",dim,2.5)+dot(-6,22,6,bg,ink,2)+dot(60,22,5,bg,ink,2);
  return (p.tail?line(x-80,y+21,x+80,y+21,muted):line(x-80,y+27,x+80,y+27,muted))+group(body+gear,x,y,tilt,.95);
}
const seat=(x,y,who,flying,c)=>box(x-62,y,124,62,flying?"#1b3046":"#111b28",flying?c:fine,8)+
  dot(x,y+16,8,flying?c:muted)+path(`M${x-14} ${y+38}Q${x} ${y+20} ${x+14} ${y+38}`,flying?c:muted,3)+
  label(x,y+55,who,flying?ink:dim,"middle",13);

const who=[["Student","Instructor"],["Private","Instructor"],["Private","Friend"],["Private",null]];
const specs=p=>`${p.hp} hp · ${p.gear?"retractable":p.tail?"tailwheel":"fixed gear"} · ${p.prop?"const. speed":"fixed pitch"}`;

function verdict(w,p,fly){
  const req=needs(p),need=req.length?req.map(r=>r==="High perf."?"high-performance":r.toLowerCase()).join(" and "):"";
  if(w===3){
    if(req.length)return {you:"—",other:"—",act:"Nobody",bad:true,title:"You can’t make this flight alone",
      why:`Acting as pilot in command here takes a ${need} endorsement. Without one, and with no qualified pilot aboard, the flight can’t legally happen.`};
    return {you:"PIC + solo",other:"—",act:"You",title:"Log PIC and solo time",why:"You are rated for the airplane and its sole occupant, so the time is both pilot in command and solo."};
  }
  if(w===0)return fly?{you:"Dual",other:"PIC",act:"Instructor",title:"Log dual received only",why:"A student pilot may log pilot in command time only as the sole occupant on an endorsed solo. With an instructor aboard, it is training received."}
    :{you:"Dual",other:"PIC",act:"Instructor",title:"Log dual received",why:"The lesson is still training received while the instructor demonstrates. Students log no pilot in command time with anyone else aboard."};
  if(w===1)return fly?{you:"PIC + dual",other:"PIC",act:"Instructor",title:"Both of you log PIC",why:`You log pilot in command time as sole manipulator in an airplane you’re rated for. The instructor logs it for giving instruction.${req.length?` You don’t need the ${need} endorsement to log it.`:""}`}
    :{you:"Dual",other:"PIC",act:"Instructor",title:"Log dual received only",why:"While the instructor handles the controls you aren’t the sole manipulator, so that portion is training received only."};
  return fly?{you:"PIC",other:"Nothing",act:"Friend",title:"You log PIC, your friend acts as PIC",why:`You may log the time you alone fly an airplane you’re rated for.${req.length?` Lacking the ${need} endorsement only bars you from acting as pilot in command.`:""} Your friend can’t log it, because this flight requires just one pilot.`}
    :{you:"Nothing",other:"PIC",act:"Friend",title:"Only your friend logs this time",why:"On an ordinary flight requiring one pilot, only the rated pilot handling the controls logs pilot in command time."};
}

function scene(w,p,fly,reveal=true){
  const v=verdict(w,p,fly),[a,b]=who[w],req=needs(p);
  let s=craft(p,100,58)+label(348,34,p.twin?"Twin":p.name,gold,"end",15)+
    label(348,56,p.hp+" hp"+(p.twin?" each":""),ink,"end",13)+
    label(348,76,p.gear?"Retractable":p.tail?"Tailwheel":"Fixed gear",dim,"end",13)+
    label(348,96,p.prop?"Const. speed":"Fixed pitch",dim,"end",13);
  s+=line(12,110,348,110,fine);
  s+=seat(90,122,"You: "+a,fly,gold)+(b?seat(270,122,b,!fly,blue):label(270,158,"Empty seat",dim,"middle",13));
  s+=label(fly?90:270,202,"On controls",fly?gold:blue,"middle",13);
  if(reveal){
    const tone=t=>t==="Nothing"||t==="—"?dim:green;
    s+=label(90,226,v.bad?"Not allowed":v.you,v.bad?red:tone(v.you),"middle",14)+(b?label(270,226,v.other,tone(v.other),"middle",14):"");
    s+=label(180,252,req.length?"Needs: "+req.join(", "):"No endorsement needed",dim,"middle",13);
  }
  return s;
}
const big={name:"Fast single",hp:300,gear:true,prop:true,tail:false,twin:false};
const cases=[
  ()=>trial(scene(1,big,true,false),"A 300 hp single with retractable gear, flaps and constant-speed propeller.","Which endorsements does a pilot need to act as pilot in command of this landplane?",
    "Complex and high-performance","It has retractable gear, flaps and a controllable-pitch propeller, and more than 200 hp.",
    ["High-performance only","Retractable gear, flaps and a controllable-pitch propeller also make it complex."],
    ["Complex only","An engine of more than 200 hp also makes it high-performance."]),
  ()=>trial(scene(2,twin,true,false),"A private pilot rated single-engine land flies a twin while a friend acts as pilot in command.","You hold only a single-engine land rating and fly part of this trip in a friend’s twin. What may you log?",
    "No pilot in command time","Sole-manipulator logging requires the category and class rating for that aircraft.",
    ["PIC for the time you flew","That works only in an aircraft for which you hold the rating."],
    ["PIC for the whole flight","You aren’t rated for multiengine airplanes, so none of it qualifies."]),
  ()=>trial(scene(0,planes[0],true,false),"A student pilot flies a trainer with an instructor aboard.","A student flies the entire lesson while the instructor only watches. What does the student log?",
    "Training received","A student logs pilot in command or solo time only when alone in the aircraft.",
    ["PIC as sole manipulator","The sole-manipulator rule starts with sport, recreational and private pilots."],
    ["Solo, since the instructor didn’t help","Solo means being the sole occupant."]),
  ()=>trial(scene(1,planes[1],true,false),"A private pilot without a complex endorsement flies during a lesson in a complex single.","During complex training, a private pilot without the endorsement does all the flying. May that pilot log PIC?",
    "Yes, as sole manipulator","Logging PIC needs the category and class rating. The endorsement is for acting as PIC.",
    ["No, not until endorsed","The endorsement governs acting as PIC, which is separate from logging it."],
    ["Only half the time","The rule doesn’t split time. Both the pilot and the instructor may log all of it."]),
  ()=>trial(scene(3,{name:"Cruiser",hp:200,gear:false,prop:true,tail:false},true,false),"A 200 hp fixed-gear nosewheel single with a constant-speed propeller.","Which endorsement is needed to act as pilot in command of this airplane?",
    "None of the three","Exactly 200 hp isn’t more than 200, and fixed gear means it isn’t complex.",
    ["High-performance","High-performance starts above 200 horsepower."],
    ["Complex","A complex landplane also needs retractable landing gear."]),
];

export default {
  name:"Who logs PIC time?",height:264,
  source:"14 CFR 61.51, 61.31 · Example airplanes, all with flaps. You hold no endorsements; the other pilot is qualified.",
  controls:[choice("w","Who is flying",["Student+CFI","Pvt+CFI","Pvt+friend","Pvt alone"],1),
    choice("p","Airplane",planes.map(p=>p.name),1),
    {...choice("c","On the controls",["You","Other pilot"]),hide:v=>v.w===3}],
  scene({w,p,c}){
    const P=planes[p],fly=w===3||c===0,v=verdict(w,P,fly);
    return {art:scene(w,P,fly),title:v.title,why:v.why,
      desc:`${who[w][0]} pilot${who[w][1]?" with "+who[w][1].toLowerCase():" alone"} in an airplane with ${specs(P)}. ${fly?"You are":"The other pilot is"} on the controls. You log: ${v.you}. Acting pilot in command: ${v.act}.`};
  },
  check:n=>cases[n%cases.length](),
};
