// Fictional field. Keep the same three outlines in every view so the student
// can find the risk before using the HS description. Exaggerated strip widths.
import {frame,chips} from "./base.js?v=c7741bf882";
import {s} from "../core/util.js?v=c7741bf882";
import {box,label,line,group,path,many,grid,plane,arrow,dim,blue,ink,gold} from "./plot.js?v=c7741bf882";
import {shadow,steel,edge} from "./drafting.js?v=c7741bf882";
import {paintNumber} from "./number-paint.js?v=c7741bf882";

const spots=[
  ["circle","Circle","Runway crossing","The taxi route crosses 18L/36R before reaching the parallel runway. Trace the first set of hold lines. With a tower operating, stop there unless you have explicit clearance to cross."],
  ["ellipse","Ellipse","Merging traffic","Two taxi routes converge near the ramp. Trace both paths into the junction. Keep your eyes outside and leave room for the other airplane’s wings and tail. Stop if unsure."],
  ["cylinder","Cylinder","Wrong surface","You’re cleared to land on 36R. Both parallels agree with your heading. Identify the right-hand strip on approach and confirm the number and R. If you can’t confirm the runway, go around and clarify."],
];

function strip(x,left){
  const end=(y,angle,name)=>group(
    many(6,i=>box(i*3.7-10.8+(i>=3?1.1:0),-10,2,8,ink,"none",0))+
    paintNumber(name,0,-13,0,.174,ink),x,y,angle);
  return box(x-14,13,28,215,"#324457",steel,0)+
    line(x-12,14,x-12,227,ink)+line(x+12,14,x+12,227,ink)+
    line(x,58,x,181,ink,1.4,"8 6")+end(227,0,left?"36L":"36R")+end(14,180,left?"18R":"18L");
}
function diagram(selected){
  const taxi="M65 78H300V137H218L249 106 M249 78V137 M251 137H348";
  const limits=x=>group(many(4,i=>line(-3+i*2,-7,-3+i*2,7,gold,1.1,i<2?"2 2":"")),x,78,x<180?180:0);
  const route=selected===0?arrow(259,78,210,78,gold,2)+plane(259,78,270,.54,gold)+plane(178,124,0,.59,blue)
    :selected===1?arrow(249,106,249,128,blue,2)+plane(249,103,180,.54,blue)+
    arrow(306,137,268,137,gold,2)+plane(307,137,270,.55,gold)
    :plane(178,243,0,.65,gold)+line(178,231,178,218,gold,2,"3 3");
  const hazard=(i,x,y,shape)=>{
    const c=selected===i?gold:dim;
    return `<g stroke="${c}" stroke-width="${selected===i?2.7:1.4}" fill="none">${shape}</g>`+
      box(x-24,y-15,48,22,shadow,c,4)+label(x,y+1,"HS "+(i+1),c,"middle",14);
  };
  return grid(0,0,360,254,15,10)+
    box(290,45,70,120,"#20354a",edge,0)+
    many(4,i=>group(box(-14,-10,29,18,"#17283a",edge,1)+path("M-14 -1H15",edge),336,30+30*i))+
    path(taxi,edge,17)+path(taxi,"#223447",15)+path(taxi,"#c8ad60",1)+
    strip(65,true)+strip(178,false)+group(limits(208),-113,0)+limits(148)+limits(208)+
    path("M77 78H166M190 78H210","#d0bc7a",1)+
    arrow(19,55,19,31,dim,1.2,5)+label(19,23,"N",ink,"middle",14)+
    hazard(0,223,42,'<circle cx="178" cy="78" r="34"/>')+
    hazard(1,308,177,'<ellipse cx="251" cy="134" rx="49" ry="28"/>')+
    hazard(2,247,214,'<rect x="34" y="175" width="175" height="62" rx="31"/>')+
    label(274,23,"Ramp",dim,"middle",14)+route;
}
export function mount(host,opts={}){
  const F=frame(host,{heading:true,cls:"capin principle hot-spots",corners:{tl:"Hot spots",tr:"Practice diagram"}});
  const svg=s("svg",{viewBox:"0 0 360 254",class:"full",role:"img"},F.stage);
  const choice=chips(F.ctrl,spots.map(([id],i)=>[id,"HS "+(i+1)]),opts.draft?.state?.spot||"circle",draw,{label:"Read the hot spot note"});
  F.explainEl.setAttribute("aria-live","polite");
  function draw(){
    const i=spots.findIndex(([k])=>k===choice.value);
    const [,shape,risk,note]=spots[i];
    svg.innerHTML=diagram(i);
    svg.setAttribute("aria-label",`Two parallel runways with a circle across 36R, an ellipse at a taxi junction and a cylinder around the 36 thresholds. HS ${i+1}. ${risk}.`);
    F.caption("HS "+(i+1)+" · "+shape,risk);
    F.explain('<b>'+shape+' · '+risk+'</b><p>'+note+'</p>'+' <span class="src">FAA Runway Safety · Airport Hot Spots</span>');
  }
  draw();
  return {destroy(){if(opts.draft)opts.draft.state={spot:choice.value};F.destroy();}};
}
