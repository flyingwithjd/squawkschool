// Project actual paint stations in feet, including both runway numbers.
// Every mark and edge light uses the same vanishing point. Fold subpixel
// strokes into one path to keep the small lesson diagrams inexpensive.
import {designator,runwayPaint,runwayPlan} from "../../radio/js/runway-markings.js?v=0307e35d86";
import {poly,path,dot,many,ink} from "./plot.js?v=0307e35d86";
import {halo} from "./drafting.js?v=0307e35d86";

export function runwayView(rwy){
  const plan=runwayPlan(rwy),{width,length,designationStart}=plan;
  const marks=[...runwayPaint(rwy,plan,{length,crossings:[]})];
  const ends=rwy.ends.map((num,end)=>designator(num).shapes.flat().map(contour=>{
    const points=[];
    for(let i=0;i<contour.length;i+=2){
      const x=contour[i],z=designationStart+contour[i+1];
      points.push(end?[-x,length-z]:[x,z]);
    }
    return points;
  }));
  return function draw(project,mini=false){
    const trace=points=>poly(points.map(([x,z])=>project(x,z)))+"Z";
    const rect=(x,z,w,d)=>trace([[x-w/2,z],[x+w/2,z],[x+w/2,z+d],[x-w/2,z+d]]);
    const paint=marks.map(p=>rect(...p)).join("");
    const glyphs=ends.flat().map(trace).join("");
    const pavement=rect(0,0,width,length);
    return path(rect(0,0,width+14,length),"none",0,"#1a2b3b")+
      path(pavement,mini?"#8ba1bb":"none",.75,"#324358")+
      path(many(Math.floor(length/260),i=>rect(0,i*260,width-4,7)),"none",0,"#2c3c4f")+
      path(paint,mini?"#d7e1ec":"none",.25,ink)+
      `<path d="${glyphs}" fill-rule="evenodd" fill="${ink}"/>`;
  };
}

// Small, fixed-distance approach scenes. Changing height changes the
// position of the threshold against the horizon, never its angular width.
export function shortFinal(cx,horizon,threshold,halfWidth,feet=900,number=36){
  const airport=runwayView({footWidth:100,footLength:4600,approach:"nonprecision",ends:[+number,(+number+17)%36+1]});
  const project=(x,z)=>{
    const scale=feet/(feet+z);
    return [cx+x*halfWidth/50*scale,horizon+(threshold-horizon)*scale];
  };
  const lights=[-1,1].map(side=>many(22,j=>{
    const z=200*(j+1);
    const [x,y]=project(54*side,z);
    const size=halfWidth*feet/(feet+z)*.139;
    return size>3?halo(x,y,size,ink):dot(x,y,Math.max(.36,size*.18),ink);
  })+many(5,j=>halo(...project(side*(6+j*11),0),Math.min(7,halfWidth*.12),"#86ebbb"))).join("");
  return {project,surface:airport(project,true)+lights};
}
