// Quick inspections from search. Use the same geometry and wheel motion
// as the walkaround, without loading the checklist or 3D renderer.
import { h,s } from "../core/util.js?v=c2f8d58401";
import { chips,slider } from "./base.js?v=c2f8d58401";
import { bg,blue,gold,red,green,grid,path,dot,label,group,box } from "./plot.js?v=c2f8d58401";
import { mainWheel,tirePosition } from "./wheel-detail.js?v=c2f8d58401";

const x=u=>u*1.55-13,y=v=>v*1.55+1;
function pin(left,txt,c,u,v,base){
  const a=x(u),b=y(v),k=left?94:273,l=left?14:346;
  const d=`M${a} ${b} L${k} ${base+6} H${l}`;
  return path(d,bg,3.6)+path(d,c,1.25)+dot(a,b,3.3,c,bg,1.2)+label(l,base,txt,c,left?"start":"end",16);
}
const checks={
  tread:[
    "Would you accept this tire after one look?",
    ["The tire hides part of its tread against the pavement.",
     "The gold stripe marks the tire near the pavement. Turn the wheel to inspect the rubber underneath."],
    ["Worn rubber exposes fabric cords as the tire turns.",
     "Those threads are reinforcing cords. With cords showing, the tire is unairworthy. Stop and get maintenance help."]
  ],
  disc:[
    "How can a stationary caliper slow a spinning wheel?",
    ["A gold dot on the disc and a blue dot on the caliper.",
     "Move the slider. Follow the gold dot on the disc and the blue dot on the caliper."],
    ["The dot on the disc turns. The caliper stays in place.",
     "The disc turns with the wheel. The caliper stays with the leg. Press the toe brake and the pads squeeze the disc. Friction slows the wheel."]
  ],
  leak:[
    "Trace the hose to the fitting on the caliper.",
    ["The hose and its fitting look dry.",
     "The line looks dry. Keep checking the fitting, pads and disc for damage or wear."],
    ["A wet streak runs from the fitting to a drop on the pavement.",
     "Stop here. A hydraulic leak can leave one wheel with less braking force. Get it checked before taxi."]
  ]
};
export function mount(host,{id}){
  const wheel=h("div",{class:"wheel-probe","data-check":id});
  const pic=s("svg",{viewBox:"0 0 360 190",role:"img"});
  const controls=h("div");
  // Both explanations share a grid cell so the slider never slides out
  // from under a finger when the text changes in a centered dialog.
  const [question,...states]=checks[id];
  const notes=states.map(([,text])=>h("p",{},text));
  const report=h("div",{class:"wheel-finding",role:"status","aria-atomic":"true"},notes);
  const column=h("div",{class:"wheel-lesson"},h("strong",{},question),controls,report);
  wheel.append(pic,column);
  host.append(wheel);
  const scene=box(0,0,360,190,bg)+grid(0,0,360,190,15,8);
  let current;
  function describe(found){
    const index=Number(found);
    if(current===index) return;
    current=index;
    pic.setAttribute("aria-label",states[index][0]);
    notes.forEach((p,i)=>p.style.visibility=i===index?"visible":"hidden");
  }
  if(id==="leak"){
    function compare(state){
      const wet=state==="wet";
      pic.innerHTML=scene+group(mainWheel(wet?"leak":""),x(0),y(0),0,1.55)+
        pin(true,"Hose",blue,75.6,44,38)+
        pin(true,wet?"Wet":"Dry",wet?red:green,81,wet?70:63,wet?130:112);
      describe(wet);
    }
    chips(controls,[["dry","Dry fitting"],["wet","Leak"]],"wet",compare,{label:"Compare brake fittings"});
    compare("wet");
    return;
  }
  const disc=id==="disc";
  pic.innerHTML=scene+group(mainWheel(disc?"":"wear",true),x(0),y(0),0,1.55)+
    (disc?pin(true,"Caliper",blue,95,62,72):"");
  const note=s("g",{},pic),turn=tirePosition(pic);
  const angle=slider(controls,{label:"Turn wheel",min:0,max:90,value:0,fmt:v=>v+"°",oninput:draw});
  function draw(degrees){
    angle.input.setAttribute("aria-valuetext",degrees+" degrees");
    const patch=turn(degrees/90);
    if(disc){
      // Follow a spot on the annulus between the hub and the rim.
      const r=Math.PI/4-degrees*Math.PI/180;
      note.innerHTML=pin(false,"Disc",gold,117+14.1*Math.cos(r),60+16.5*Math.sin(r),68);
      describe(degrees>=5);
    }else{
      const visible=patch.visible===1;
      note.innerHTML=visible?pin(false,"Cords",gold,patch.x,patch.y,56):
        pin(false,patch.visible?"Look":"Hidden",blue,patch.x,patch.y,135);
      describe(visible);
    }
  }
  draw(0);
}
