// AFH 5, figs 5-16 through 5-18. Conceptual 3/4 view, elapsed time
// and size deliberately uncalibrated. No turn count is a cue to act.
import { frame,chips } from "./base.js?v=0307e35d86";
import { s } from "../core/util.js?v=0307e35d86";
import { path,line,many,label,box,dot,grid,ink,dim,gold,red } from "./plot.js?v=0307e35d86";
import { aircraft,steel,edge,bracket } from "./drafting.js?v=0307e35d86";

const states={
  entry:["Entry","Stall + yaw","Reaches stall","Slowing","Uneven lift and drag start a roll and yaw that feed each other. A skid on the turn to final is especially hazardous if you also pull back.",61,30,7,"M216 108Q272 115 338 142"],
  inc:["Incipient","Rotation builds","Stalled","Often falling","One wing is more deeply stalled. Rotation and descent are still changing. Some trainers may enter a spiral dive instead of settling into a developed spin.",112,69,-41,"M216 106Q270 144 338 144"],
  dev:["Developed","Steady rotation","Stalled","Low, steady","The descent and rotation have settled into a repeating pattern. The world may appear to rush around the airplane even with low indicated airspeed.",108,151,-53,"M216 144Q272 146 338 143"],
  rec:["Recovery","Rotation stops","Unstalls","Increasing","Use the airplane’s spin recovery procedure immediately. As rotation stops, take care with the pullout. A hard pull can overload the airplane or cause another stall.",142,222,-19,"M216 147Q264 148 338 100"],
  dive:["Spiral dive","Tight turn","Unstalled","Rising fast","A steep descending turn can accelerate rapidly. Pulling hard while banked tightens the turn and adds load. Follow the spiral dive recovery procedure for your airplane promptly.",109,161,-42,"M216 149Q271 138 338 93"]
};

// Three-quarter projection of a descending circle. Depth offsets both
// endpoints of each half-turn. One side crosses the next on the page.
function ribbon(x,y,w,h,depth,c){
  return many(2,i=>{
    const d=many(29,p=>{
      const t=.5*(i+p/28),a=2*Math.PI*t;
      const u=x-w*Math.sin(a),v=y+t*h+depth*.8*(1-Math.cos(a));
      return (p?"L":"M")+u.toFixed(1)+" "+v.toFixed(1);
    });
    return `<g opacity="${i?.54:1}">${path(d,c+"26",i?6:10)+path(d,c,i?1.5:2.6)}</g>`;
  });
}
function profile(id){
  const dive=id==="dive", [,,,,,x,y,pitch]=states[id];
  const c=phase=>phase===id?gold:steel;
  return box(0,0,195,254,"#0c1928","none",0)+
    many(6,i=>line(12,i*38+24,181,i*38+24,edge,.7,"2 5"))+
    (dive?
      path("M12 18Q89 24 94 36",red,2.6)+ribbon(94,36,77,92,33,red)+ribbon(94,128,65,86,34,red):
      line(92,26,92,220,steel,1,"4 5")+
      path("M8 40Q36 30 58 30T92 41",c("entry"),2.4)+
      ribbon(92,41,45,62,22,c("inc"))+
      ribbon(92,103,37,50,23,c("dev"))+
      ribbon(92,153,37,50,23,c("dev"))+
      path("M92 203Q125 234 181 229",c("rec"),2.6))+
    dot(x,y,28,"#0a1829da")+bracket(x-28,y-26,56,52,6,dive?red:gold)+aircraft(x,y,76,pitch);
}
export function mount(host,opts={}){
  const F=frame(host,{cls:"principle spin-path capin",heading:true,corners:{tl:"Spin or spiral?",tr:"AFH 5"}});
  const plot=s("svg",{viewBox:"0 0 360 254",class:"full",role:"img"},F.stage);
  const view=chips(F.ctrl,Object.entries(states).map(([k,v])=>[k,v[0]]),opts.draft?.state?.phase||"entry",draw,{label:"Spin phases and spiral comparison"});
  F.explainEl.setAttribute("aria-live","polite");
  function draw(){
    const id=view.value,[title,desc,wing,speed,note,,,,trend]=states[id],c=id==="dive"?red:gold;
    plot.innerHTML=profile(id)+line(195,0,195,254,edge)+
      label(278,28,title,c,"middle",16)+label(278,51,desc,ink,"middle",14)+
      label(278,78,"Indicated speed",dim,"middle",13)+
      grid(216,91,122,62,5,3)+path("M212 97L216 91L220 97M216 91V153H341L336 149M341 153L336 157",steel,1.2)+path(trend,c,2.6)+
      label(278,178,speed,c,"middle",15)+
      line(212,191,343,191,edge)+label(278,211,"Wing",dim,"middle",13)+label(278,235,wing,ink,"middle",15);
    plot.setAttribute("aria-label",`${title}. ${desc}. Wing condition — ${wing}. Typical indicated speed — ${speed}.${id==="dive"?"":" Highlighted part of spin path shown at left."}`);
    F.explain(`<b>${title}</b><p>${note}</p><p class="assumptions">Illustrative paths and trends. Act at the first sign of trouble. Never wait to see the next phase.</p>`);
  }
  draw();
  return {destroy(){if(opts.draft)opts.draft.state={phase:view.value};F.destroy();}};
}
