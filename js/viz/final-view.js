// A level, pinhole view of a 3° straight path. Distances are feet from
// the landing threshold. Use the radio trainer's full-size runway paint.
// Aim point motion is a change in perspective, never a screen translation.
import {frame,slider,chips} from "./base.js?v=c7741bf882";
import {s} from "../core/util.js?v=c7741bf882";
import {designator,runwayPaint,runwayPlan} from "../../radio/js/runway-markings.js?v=c7741bf882";
import {box,line,path,poly,label,rad,many,dot,ink,dim,gold,blue} from "./plot.js?v=c7741bf882";
import {ridges,hangar,edge,steel,shadow} from "./drafting.js?v=c7741bf882";
const rwy={footWidth:150,footLength:9000,approach:"precision",ends:[9,27]};
const marks=runwayPlan(rwy),paint=[...runwayPaint(rwy,marks,{length:9000,crossings:[]})];
const A=1095,dist=990,horizon=40,glide=Math.tan(rad(3)),fixed=horizon+dist*glide;
const paths={
  near:[520,"The blocks rise","The projected path meets the ground before the painted blocks. The blocks move toward the horizon as you close."],
  aim:[A,"The blocks stay level","The projected path meets the middle of the aiming markings. They spread apart as you get closer, but their height in this view stays fixed."],
  far:[1800,"The blocks sink","The projected path meets the ground beyond the aiming markings. The blocks move down toward the nose as you close."],
};
export function sightLine(feet,target){
  const height=(target+feet)*glide;
  const project=(x,z,above=0)=>[180+x*dist/(feet+z),horizon+(height-above)*dist/(feet+z)];
  return {project,blocks:project(0,A)[1],height};
}
const runwayNumber=designator(9).shapes[0];
function landscape(project){
  const trace=points=>poly(points.map(([x,z])=>project(x,z)));
  const plot=(x,z,w,d,color)=>path(trace([[x-w/2,z],[x+w/2,z],[x+w/2,z+d],[x-w/2,z+d]])+"Z","none",0,color);
  const digit=runwayNumber.map(contour=>{
    const points=[];
    for(let i=0;i<contour.length;i+=2)points.push([contour[i],contour[i+1]+marks.designationStart]);
    return trace(points)+"Z";
  }).join("");
  const buildings=many(5,i=>{
    const z=4700-i*600;
    const [x,y]=project(-423,z);
    return hangar(x,y,2.9*dist/(z+1150));
  });
  return box(0,0,360,44,"#0e1b2a")+ridges(horizon,17)+
    box(0,horizon,360,218,"#142a30","none",0)+
    many(12,i=>path(trace([[-780,60+i*i*61],[780,60+i*i*61]]),"#1e383e",1))+
    many(11,i=>path(trace([[(i-5)*90,-480],[(i-5)*90,8000]]),"#203942",.8))+
    plot(-390,1500,260,3500,"#192736")+buildings+
    plot(285,0,60,9000,"#24354a")+path(trace([[285,0],[285,9000]]),"#baa16c",.9)+
    [0,1950,4100,7500].map(z=>plot(180,z,210,60,"#24354a")+path(trace([[75,z+30],[285,z+30]]),"#baa16c",.85)).join("")+
    plot(0,0,marks.width+30,marks.length,"#1a2b3b")+
    plot(0,0,marks.width,marks.length,"#324358")+
    many(16,i=>path(trace([[-73,i*260],[73,i*260]]),"#2c3c4f",.7))+
    paint.map(p=>plot(...p,ink)).join("")+
    `<path d="${digit}" fill-rule="evenodd" fill="${ink}"/>`+
    many(2,i=>many(19,j=>{
      const [x,y]=project(i?79:-79,200*j);
      return dot(x,y,Math.max(.55,(y-horizon)/110),j?"#b6c2cd":"#93efc6");
    }));
}
export function mount(host,opts={}){
  const F=frame(host,{cls:"capin principle final-view",heading:true,corners:{tl:"Short final",tr:"AFH 9"}});
  const svg=s("svg",{class:"full",viewBox:"0 0 360 254",role:"img"},F.stage);
  const draft=opts.draft?.state||{};
  const mode=chips(F.ctrl,[["near","Before"],["aim","At blocks"],["far","Beyond"]],draft.mode||"aim",draw,{label:"Where the straight path meets the runway"});
  const move=slider(F.ctrl,{label:"Move closer",min:0,max:1150,step:25,value:draft.move??725,fmt:v=>(1800-v).toLocaleString("en-US")+" ft out",oninput:draw});
  F.explainEl.setAttribute("aria-live","polite");
  let current;
  function draw(){
    const [target,title,why]=paths[mode.value],feet=1800-move.value;
    const {project,blocks}=sightLine(feet,target);
    const x=project(68,A)[0];
    svg.innerHTML=landscape(project)+
      line(0,fixed,360,fixed,gold,1,"4 4")+dot(180,fixed,5,"none",gold,1.6)+
      line(180,fixed-8,180,fixed+8,gold,1.2)+
      line(x+5,blocks,310,blocks,blue,1.9)+dot(x+5,blocks,2.7,blue)+
      box(264,blocks-11,89,22,shadow,edge,4)+label(308,blocks+5,"Blocks",blue,"middle",14)+
      box(7,fixed-11,86,22,shadow,edge,4)+label(50,fixed+5,"Path",gold,"middle",14)+
      label(179,19,"Runway 9",ink,"middle",14)+
      box(0,235,360,19,shadow,"none",0)+line(0,235,360,235,steel)+label(180,250,"Fixed view  ·  3° descent",dim,"middle",13);
    svg.setAttribute("aria-label",`${feet} feet before the threshold. ${title}. The aiming markings are ${Math.abs(blocks-fixed)<.1?"level with":blocks<fixed?"above":"below"} the fixed path cue.`);
    if(current!==mode.value){
      current=mode.value;
      F.explain(`<b>${title}</b><p>${why} The roundout normally carries you beyond the point you aim at.</p><p class="assumptions">Level runway and fixed viewing angle. The gold line is a teaching cue. In flight, keep scanning and check the approach as a whole.</p>`);
    }
  }
  draw();
  return {destroy(){if(opts.draft)opts.draft.state={mode:mode.value,move:move.value};F.destroy();}};
}
