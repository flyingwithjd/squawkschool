// Fictional field. Keep the same three outlines in every view so the student
// can find the risk before using the HS description. Exaggerated strip widths.
import {frame,chips} from "./base.js?v=0307e35d86";
import {s} from "../core/util.js?v=0307e35d86";
import {box,label,line,group,path,many,grid,arrow,dim,blue,ink,gold} from "./plot.js?v=0307e35d86";
import {taxiTrainer} from "./runway-boundary.js?v=0307e35d86";
import {shadow,steel,edge} from "./drafting.js?v=0307e35d86";
import {paintNumber} from "./number-paint.js?v=0307e35d86";

const spots=[
  ["circle","Circle","Runway crossing","The taxi route crosses 18L/36R before reaching the parallel runway. Trace the first set of hold lines. With a tower operating, stop there unless you have explicit clearance to cross."],
  ["ellipse","Ellipse","Merging traffic","Two taxi routes converge near the ramp. Trace both paths into the junction. Keep your eyes outside and leave room for the other airplane’s wings and tail. Stop if unsure."],
  ["cylinder","Cylinder","Wrong surface","You’re cleared to land on 36R. Both parallels agree with your heading. Identify the right-hand strip on approach and confirm the number and R. If you can’t confirm the runway, go around and clarify."],
];

function strip(x,left){
  const end=(y,angle,name)=>group(
    many(6,i=>box(i*3.7-10.8+(i>=3?1.1:0),-10,2,8,ink,"none",0))+
    paintNumber(name,0,-13,0,.174,ink),x,y,angle);
  return box(x-14,13,28,202,"#324457",steel,0)+
    line(x-12,14,x-12,214,ink)+line(x+12,14,x+12,214,ink)+
    line(x,58,x,168,ink,1.4,"8 6")+end(214,0,left?"36L":"36R")+end(14,180,left?"18R":"18L");
}
const paths=[
  "A westbound airplane approaches the 36R hold line. Traffic on the runway is moving north.",
  "An airplane from the ramp and a southbound airplane are both heading for the same junction.",
  "You are approaching from the south. 36L is on your left and 36R is on your right."
];
function diagram(selected){
  const taxi="M65 78H282Q300 78 300 96V137H212L249 100 M249 78V137 M251 137H348";
  const limits=(x,fromLeft=false)=>group(many(4,i=>line(-3+i*2,-7,-3+i*2,7,gold,1.1,i<2?"2 2":"")),x,78,fromLeft?180:0);
  // Orient the solid pair toward the airplane approaching each runway.
  const hold=limits(95)+limits(148,true)+limits(208);
  const route=selected===0?
      taxiTrainer(256,78,34,270)+arrow(241,78,220,78,gold,2,5)+
      taxiTrainer(178,128,32)+arrow(178,115,178,93,blue,2,5)
    :selected===1?
      taxiTrainer(249,93,33,180)+arrow(249,107,249,128,blue,2,5)+
      taxiTrainer(306,137,34,270)+arrow(291,137,267,137,gold,2,5)
    :taxiTrainer(178,239,36)+line(178,227,178,214,gold,1.7,"3 3")+
      box(85,181,37,24,shadow,steel,3)+label(103,198,"36L",ink,"middle",14)+
      box(122,181,37,24,shadow,gold,3)+label(141,198,"36R",gold,"middle",14);
  const hazard=(i,x,y,shape)=>{
    const c=selected===i?gold:dim;
    return `<g data-spot="${spots[i][0]}" style="cursor:pointer"><g stroke="${c}" stroke-width="${selected===i?2.7:1.4}" fill="transparent">${shape}</g>`+
      box(x-25,y-25,50,44,"transparent","none",0)+
      box(x-24,y-15,48,22,shadow,c,3)+label(x,y+1,"HS "+(i+1),c,"middle",14)+"</g>";
  };
  return grid(0,0,360,254,15,10)+
    box(290,45,70,120,"#20354a",edge,0)+
    many(4,i=>group(box(-14,-10,29,18,"#17283a",edge,1)+path("M-14 -1H15M-12 -8H13",edge)+
      path("M-14 -7V5",steel,1.8),336,30+30*i))+
    path(taxi,edge,17)+path(taxi,"#223447",15)+
    path("M249 96Q249 78 231 78M249 117Q249 137 269 137M300 121Q300 137 316 137","#c8ad60",1)+
    path(taxi,"#c8ad60",1)+strip(65,true)+strip(178,false)+hold+
    path("M77 78H166M190 78H205M65 62Q65 78 81 78Q65 78 65 94","#d0bc7a",1)+
    arrow(19,55,19,31,dim,1.2,5)+label(19,23,"N",ink,"middle",14)+
    hazard(0,223,42,'<circle cx="178" cy="78" r="38"/>')+
    hazard(1,311,182,'<ellipse cx="251" cy="134" rx="49" ry="28"/>')+
    hazard(2,247,211,'<rect x="34" y="163" width="175" height="62" rx="31"/>')+
    label(276,23,"Ramp",dim,"middle",14)+`<g pointer-events="none">${route}</g>`;
}
export function mount(host,opts={}){
  const F=frame(host,{heading:true,cls:"capin principle hot-spots",corners:{tl:"Hot spots",tr:"Practice diagram"}});
  const svg=s("svg",{viewBox:"0 0 360 254",class:"full",role:"img"},F.stage);
  const choice=chips(F.ctrl,spots.map(([id],i)=>[id,"HS "+(i+1)]),opts.draft?.state?.spot||opts.initial?.spot||"circle",draw,{label:"Read the hot spot note"});
  F.explainEl.setAttribute("aria-live","polite");
  // Direct taps on the chart mirror the labeled keyboard buttons.
  svg.addEventListener("click",event=>{
    const hit=event.target.closest("[data-spot]");
    if(hit){choice.set(hit.dataset.spot);draw();}
  });
  function draw(){
    const i=spots.findIndex(([k])=>k===choice.value);
    const [,shape,risk,note]=spots[i];
    svg.innerHTML=diagram(i);
    svg.setAttribute("aria-label",`Two parallel runways with a circle across 36R, an ellipse at a taxi junction and a cylinder around the 36 thresholds. HS ${i+1}. ${risk}. ${paths[i]}`);
    F.caption("HS "+(i+1)+" · "+shape,risk);
    F.explain('<b>'+shape+' · '+risk+'</b><p>'+note+'</p>'+' <span class="src">FAA Runway Safety · Airport Hot Spots</span>');
  }
  draw();
  return {destroy(){if(opts.draft)opts.draft.state={spot:choice.value};F.destroy();}};
}
