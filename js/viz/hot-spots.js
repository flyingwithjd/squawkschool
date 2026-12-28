// Fictional field. Only surface hot spots belong on the airport diagram.
// The Arrival Alert Notice is a separate approach picture (FAA CS 23-09).
import {frame,chips} from "./base.js?v=ca0d48736e";
import {s} from "../core/util.js?v=ca0d48736e";
import {box,label,line,group,path,poly,many,grid,arrow,dot,dim,blue,ink,gold,red} from "./plot.js?v=ca0d48736e";
import {taxiTrainer} from "./runway-boundary.js?v=ca0d48736e";
import {shadow,steel,edge,ridges,hangar,controlTower,pine} from "./drafting.js?v=ca0d48736e";
import {paintNumber} from "./number-paint.js?v=ca0d48736e";
import {runwayView} from "./runway-view.js?v=ca0d48736e";

const spots=[
  ["circle","Circle","Runway crossing","The taxi route crosses 18L/36R before reaching the parallel runway. Trace the first set of hold lines. With a tower operating, stop there unless you have explicit clearance to cross."],
  ["ellipse","Ellipse","Merging traffic","Two taxi routes converge near the ramp. Trace both paths into the junction. Keep your eyes outside and leave room for the other airplane’s wings and tail. Stop if unsure."],
];

function strip(x,left){
  const end=(y,angle,name)=>group(
    many(12,i=>box(i*1.8-11+(i>=6?1.2:0),-10,1,8,ink,"none",0))+
    paintNumber(name,0,-13,0,.174,ink),x,y,angle);
  return box(x-14,13,28,202,"#324457",steel,0)+
    line(x-12,14,x-12,214,ink)+line(x+12,14,x+12,214,ink)+
    line(x,58,x,168,ink,1.4,"8 6")+end(214,0,left?"36L":"36R")+end(14,180,left?"18R":"18L");
}
const paths=[
  "A westbound airplane approaches the 36R hold line. Traffic on the runway is moving north.",
  "An airplane from the ramp and a southbound airplane are both heading for the same junction.",
];
function diagram(selected){
  const taxi="M65 78H282Q300 78 300 96V137H212L249 100 M249 78V137 M251 137H348";
  const limits=(x,fromLeft=false)=>group(many(4,i=>line(-3+i*2,-7,-3+i*2,7,gold,1.1,i<2?"2 2":"")),x,78,fromLeft?180:0);
  // Orient the solid pair toward the airplane approaching each runway.
  const hold=limits(95)+limits(148,true)+limits(208);
  const route=selected===0
    ? taxiTrainer(256,78,34,270)+arrow(241,78,220,78,gold,2,5)+
      taxiTrainer(178,128,32)+arrow(178,115,178,93,blue,2,5)
    : taxiTrainer(249,93,33,180)+arrow(249,107,249,128,blue,2,5)+
      taxiTrainer(306,137,34,270)+arrow(291,137,267,137,gold,2,5);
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
    label(65,236,"36L",ink,"middle",16)+label(178,236,"36R",ink,"middle",16)+
    line(195,44,201,38,selected===0?gold:dim,1.3)+
    line(281,156,292,168,selected===1?gold:dim,1.3)+
    hazard(0,223,42,'<circle cx="178" cy="78" r="38"/>')+
    hazard(1,311,182,'<ellipse cx="251" cy="134" rx="49" ry="28"/>')+
    label(276,23,"Ramp",dim,"middle",14)+`<g pointer-events="none">${route}</g>`;
}
// Oblique view looking north. Both strips share one projection and the
// radio trainer's runway paint. This diagram illustrates alignment only.
const strips=[["left",-350,"36L","18R"],["right",350,"36R","18L"]];
const length=4600,horizon=56,scale=z=>780/(780+z);
const project=(x,z)=>[180+.285*x*scale(z),horizon+133*scale(z)];
const trace=points=>poly(points.map(([x,z])=>project(x,z)));
const approachNotes={
  both:["Which strip is 36R?","Both strips point north, so it’s easy to line up with 36L by mistake. Pick a runway to check the marking."],
  left:["36L · Wrong runway","The heading fits, but the letter is L. If you’re lined up with the wrong runway, go around and tell Tower."],
  right:["36R · Assigned runway","Approaching from the south, 36R is on your right. Check the R and confirm that the other strip is on your left."]
};
function arrivalView(){
  const lot=(x,z,w,d,fill)=>path(trace([[x,z],[x+w,z],[x+w,z+d],[x,z+d]])+"Z","none",0,fill);
  const taxis=[[[350,2970],[1130,2970],[1130,1670],[540,1670],[760,2460]],[[760,2970],[760,1670]],[[760,1670],[1510,1670]],[[-350,2970],[350,2970]]];
  const taxi=(pts,c,w)=>path(trace(pts),c,w);
  const buildings=many(5,i=>{
    const z=3180-i*350;
    return hangar(...project(1290,z),scale(z)*2.1);
  });
  return box(0,0,360,60,"#102135","none",0)+ridges(horizon,28)+
    box(0,horizon,360,254-horizon,"#162f34","none",0)+
    many(14,i=>line(...project(-2600,-230+42*i*i),...project(2600,-230+42*i*i),"#224044",.75))+
    many(19,i=>line(...project(130*(i-9),-270),...project(130*(i-9),7600),"#224044",.75))+
    lot(1000,1120,800,2280,"#22364b")+taxis.map(t=>taxi(t,edge,6)+taxi(t,"#233449",5)).join("")+
    taxis.map(t=>taxi(t,"#bd9d55",.9)).join("")+buildings+controlTower(...project(1110,1220),.29)+
    many(31,i=>pine(...project(-760-i%4*52,200+i*69),.36+.22*Math.sin(i*5),"#41645e","#122831"))+
    strips.map(([,x,num,end])=>{
      const paint=runwayView({footLength:length,footWidth:150,approach:"precision",ends:[num,end]});
      const runway=(offset,z)=>project(x+offset,z);
      return paint(runway,true)+[-1,1].map(dir=>
        many(length/200-1,i=>{
          const z=(i+1)*200;
          return dot(...runway(81*dir,z),Math.max(.46,1.5*scale(z)),z>=length-2000?"#ffdb73":ink);
        })+
        many(6,i=>dot(...runway(dir*(7+13*i),0),1.15,"#88e8bb"))).join("");
    }).join("")+
    label(12,21,"Cleared for 36R",gold,"start",15)+label(348,21,"From the south",ink,"end",15);
}
function identify(selected){
  return strips.map(([id,x,num])=>{
    const right=id==="right",active=id===selected,seen=selected!=="both";
    const [cx]=project(x,0),c=active?(right?gold:red):dim;
    const [ax,ay]=project(x-Math.sign(x)*75,280);
    const zoom=active?
      line(ax,ay,180,ay,c,1.6)+dot(ax,ay,2.7,c)+
      box(154,108,52,87,"#2c3e54",c,4)+paintNumber(num,180,188,0,.52,ink):"";
    const title=seen?num+" · 360°":"360°";
    // Keep the tap area on the pavement and the tag below it. Blank
    // terrain between the parallels must not select a runway.
    const hit=trace([[x-130,-50],[x+130,-50],[x+130,length],[x-130,length]])+"Z";
    return `<g data-strip="${id}" style="cursor:pointer">`+
      path(hit,"none",0,"transparent")+box(cx-63,198,126,55,"transparent","none",0)+
      zoom+line(cx,192,cx,213,c,1.5)+dot(cx,194,2.7,c)+
      box(cx-60,212,120,32,shadow,c,5)+label(cx,233,title,active?c:ink,"middle",seen?16:18)+"</g>";
  }).join("");
}
const views=[["circle","HS 1"],["ellipse","HS 2"],["arrival","Arrival alert"]];
const details=[["left","Left strip"],["both","Overview"],["right","Right strip"]];
export function mount(host,opts={}){
  const F=frame(host,{heading:true,cls:"capin principle hot-spots",corners:{tl:"Hot spots",tr:"Practice diagram"}});
  const svg=s("svg",{viewBox:"0 0 360 254",class:"full",role:"img"},F.stage);
  const saved=opts.draft?.state||opts.initial||{};
  const choice=chips(F.ctrl,views,views.some(([k])=>k===saved.spot)?saved.spot:"circle",draw,{label:"Compare the taxi diagram and arrival alert"});
  const detail=chips(F.ctrl,details,details.some(([k])=>k===saved.strip)?saved.strip:"both",draw,{label:"Inspect a runway on approach"});
  let landscape,overlay;
  F.explainEl.setAttribute("aria-live","polite");
  // Tapping a chart symbol or runway mirrors the labeled keyboard buttons.
  svg.addEventListener("click",event=>{
    const hit=event.target.closest("[data-spot],[data-strip]");
    if(!hit)return;
    if(hit.dataset.spot)choice.set(hit.dataset.spot);
    else detail.set(hit.dataset.strip);
    draw();
  });
  function draw(){
    const arrival=choice.value==="arrival";
    F.corner("tl",arrival?"Arrival Alert Notice":"Hot spots");
    F.corner("tr",arrival?"Practice":"Practice diagram");
    detail.el.hidden=!arrival;
    if(arrival){
      const [title,note]=approachNotes[detail.value];
      if(!overlay){
        landscape??=arrivalView();
        svg.innerHTML=landscape;
        overlay=s("g",{},svg);
      }
      overlay.innerHTML=identify(detail.value);
      svg.setAttribute("aria-label",`Practice Arrival Alert Notice. Approaching from the south. Cleared for 36R. Both parallel runways point 360°. ${title}`);
      F.caption("Arrival Alert Notice",title);
      F.explain(`<b>${title}</b><p>${note}</p><span class="src">FAA · Arrival Alert Notices</span>`);
      return;
    }
    const i=spots.findIndex(([k])=>k===choice.value);
    const [,shape,risk,note]=spots[i];
    overlay=null;
    svg.innerHTML=diagram(i);
    svg.setAttribute("aria-label",`Two parallel runways. HS 1 is a circle across 36R. HS 2 is an ellipse at a taxi junction. HS ${i+1}. ${risk}. ${paths[i]}`);
    F.caption("HS "+(i+1)+" · "+shape,risk);
    F.explain('<b>'+shape+' · '+risk+'</b><p>'+note+'</p>'+' <span class="src">FAA Runway Safety · Airport Hot Spots</span>');
  }
  draw();
  return {destroy(){if(opts.draft)opts.draft.state={spot:choice.value,strip:detail.value};F.destroy();}};
}
