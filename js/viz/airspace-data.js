// Training airports at sea level. Each cross section runs from the airport
// outward. [inner radius NM, outer radius NM, floor ft MSL, top ft MSL].
// E denotes a surface area and the adjacent lowered Class E floor. These
// have no lid of their own (top is null). Class E continues around and
// above them up to, but not including, the base of Class A. AIM 3-2-6.
export const eBase=1200, aBase=18000;
export const layers={
  B:[[0,10,0,10000],[10,20,3000,10000],[20,30,6000,10000]],
  C:[[0,5,0,4000],[5,10,1200,4000]],
  D:[[0,4,0,2500]],
  E:[[0,4,0,null],[4,7,700,null]]
};

// The horizontal boundary belongs to the inner section. Include the top
// and floor in the illustrated B/C/D areas. No coincident airspace tops.
export function sample(area,nm,ft){
  const section=layers[area].find(([,outer])=>nm<=outer);
  const eFloor=area==="E"&&section?section[2]:eBase;
  const segment=area!=="E"&&section;
  const inClass=!!segment&&ft>=segment[2]&&ft<=segment[3];
  const current=inClass?area:ft>=eFloor?"E":"G";
  // Look for the first change of class ahead at the same altitude.
  let next=null;
  for(const [,outer,floor,top] of layers[area].slice().reverse()){
    if(outer>=nm||ft<floor||top!==null&&ft>top||current===area)continue;
    next={nm:nm-outer,at:outer};
    break;
  }
  const floor=segment?segment[2]:eFloor;
  const top=segment?segment[3]:null;
  return {current,eFloor,section,floor,top,next};
}
