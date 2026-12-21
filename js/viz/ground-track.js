// Ideal ground paths at constant true airspeed, in feet east and south.
// No roll dynamics. Evaluate the tangent analytically even between samples.
import {windTriangle,circle} from "./wind-math.js?v=c7741bf882";
const R=1300,A=1600,B=500,KT=6076.11549/3600,G=32.174,TAS=90;
const quarter=Math.PI*R/2;
const total=4*(A+B+quarter);
const rect=[
  [2*A,-A,B+R,90], [quarter,A,B,90,-1],
  [2*B,A+R,B,0], [quarter,A,-B,0,-1],
  [2*A,A,-B-R,270], [quarter,-A,-B,270,-1],
  [2*B,-A-R,-B,180], [quarter,-A,B,180,-1]
];
function circlePart(x,y,deg,dir){
  const a=deg*Math.PI/180;
  return {x:x-dir*R*Math.cos(a),y:y-dir*R*Math.sin(a),track:circle(deg),turn:dir};
}

export function groundPath(mode,u){
  if(mode==="point")return circlePart(0,0,90-u*360,-1);
  if(mode==="s"){
    const first=u<.5;
    const p=first?circlePart(0,-R,90+360*u,1):circlePart(0,R,270-360*(u-.5),-1);
    if(u===0||u===.5||u===1)p.turn=0;
    return p;
  }
  let d=total*u;
  for(const [length,x,y,track,turn] of rect){
    if(d<=length+1e-7){
      if(turn)return circlePart(x,y,track-d/R*180/Math.PI,turn);
      const a=track*Math.PI/180;
      return {x:x+d*Math.sin(a),y:y-d*Math.cos(a),track,turn:0};
    }
    d-=length;
  }
  throw new RangeError("Ground track position");
}
const length=mode=>mode==="rect"?total:4*quarter;
export function groundSample(mode,u,from,kt){
  const p=groundPath(mode,u);
  const {gs,heading,correction,along,head}=windTriangle(p.track,from,kt,TAS);
  // With a steady wind the turn acceleration is perpendicular to the
  // heading. Only cos(crab) of it acts normal to the ground path.
  const bank=p.turn*Math.atan((gs*KT)**2/(G*R)*(TAS/along))*180/Math.PI;
  return {...p,gs,heading,correction,bank,head};
}
export function advance(mode,u,from,kt,seconds){
  const delta=q=>groundSample(mode,q,from,kt).gs*KT*seconds/length(mode);
  const bound=n=>mode==="s"?Math.min(1,n):n%1;
  return bound(u+delta(bound(u+delta(u)*.5)));
}
// Snap the button to useful comparison points. Always stop at road crossings.
export function stepPosition(mode,u){
  if(mode==="rect"){
    let s=0;
    for(const [len,,,,turn] of rect){
      for(const t of turn?[.08,.5,.92]:[.5]){
        const v=(s+t*len)/total;
        if(v>u+.0001)return v;
      }
      s+=len;
    }
    return A/total;
  }
  const n=(Math.floor(u*16+.0001)+1)/16;
  return n>1?0:n;
}
