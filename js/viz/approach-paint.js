import {designator,runwayPaint,runwayPlan} from "../../radio/js/runway-markings.js?v=9607af86fd";

// Fictional nonprecision runways. Both ends of the same strip are
// projected from feet, including the reciprocal numbers. AIM 2-1, 2-3.
export const end=5000;
export function approachPaint(width,length=end,firstEnd=9){
  const rwy={footWidth:width,footLength:length,approach:"nonprecision",ends:[firstEnd,firstEnd>18?firstEnd-18:firstEnd+18]};
  const profile=runwayPlan(rwy);
  const marks=[...runwayPaint(rwy,profile,{length,crossings:[]})];
  const numbers=rwy.ends.flatMap((dir,side)=>designator(dir).shapes.map(glyph=>
    glyph.map(contour=>{
      const pts=[];
      for(let i=0;i<contour.length;i+=2){
        const x=contour[i],z=contour[i+1]+profile.designationStart;
        pts.push(side?[-x,length-z]:[x,z]);
      }
      return pts;
    })));
  return {marks,numbers};
}
