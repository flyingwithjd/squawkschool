// The same FAA letter and digit contours as the radio trainer. In that
// coordinate system +Y points up the runway. SVG grows downward.
import {designator} from "../../radio/js/runway-markings.js?v=0307e35d86";
export function paintNumber(name,x,y,angle,scale,color){
  const {shapes}=designator(name);
  const ink=shapes.map(glyph=>glyph.map(ring=>{
    let d="";
    for(let i=0;i<ring.length;i+=2)d+=(i?"L":"M")+ring[i]+" "+ring[i+1];
    return d+"Z";
  }).join("")).join("");
  return `<path d="${ink}" transform="translate(${x} ${y}) rotate(${angle}) scale(${scale} -${scale})" fill="${color}" fill-rule="evenodd"/>`;
}
