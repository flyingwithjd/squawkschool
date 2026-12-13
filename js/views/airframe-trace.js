// Trace the actual edges of a two-batch exterior. The Skyhawk has a
// hand-timed sequence, the other airframes use their own proportions.
function arrival(x,y,z){
  const span=Math.abs(z);
  if(x>7.25)return .035+.13*Math.hypot(y-4.12,z)/3.2; // spinner out to the tips
  const hull=.55*(7.5-x)/27+.035*(7-y);
  if(x < -13)return .48+(-13-x)*.027+.034*span+.018*Math.abs(y-5);
  if(y<3.1&&x>-5)return .38+.08*(3.1-y)+.022*span; // gear
  // Wing spars run outboard first. Each rib follows from its leading edge.
  const wing=.15+.028*span+.025*(3-x);
  return y>5.7&&span>1.7?wing:Math.max(.01,hull+.02*span);
}

function fleetArrival(geometry){
  geometry.computeBoundingBox();
  const {min,max}=geometry.boundingBox;
  const length=max.x-min.x,halfSpan=max.z,height=max.y-min.y;
  return (x,y,z)=>{
    const aft=(max.x-x)/length,span=Math.abs(z)/halfSpan;
    return .012+.69*aft+.48*span+.084*Math.abs((y-min.y)/height-.5);
  };
}

export function airframeTrace(root,skyhawk=true){
  let line,skin;
  root.traverse(o=>{
    if(o.isLineSegments)line=o;
    if(o.isMesh)skin=o;
  });
  if(!line||!skin)return null;
  const start=skyhawk?arrival:fleetArrival(line.geometry);
  const {position,color}=line.geometry.attributes;
  const points=position.array.slice(),ink=color.array.slice();
  const times=new Float32Array(position.count);
  line.geometry.computeBoundingSphere();
  for(let i=0;i<position.count;i+=2){
    const a=i*3,b=a+3;
    let from=start(points[a],points[a+1],points[a+2]);
    let to=start(points[b],points[b+1],points[b+2]);
    // Preserve direction along a stroke, including short circular sections.
    if(Math.abs(to-from)<.018)to=from+.018;
    times[i]=Math.min(.91,from);
    times[i+1]=Math.min(.93,to);
  }
  // Render a depth-only airframe first, so back edges stay hidden. The
  // paint comes in after the lines. No extra objects or animation loop.
  let previous;
  return function draw(t){
    if(t===previous)return;
    previous=t;
    // Restore depth-first rendering on the way back out, too.
    const tracing=t<1;
    if(skin.material.transparent!==tracing){
      skin.material.transparent=skin.material.forceSinglePass=tracing;
      skin.material.needsUpdate=true;
      skin.renderOrder=tracing?-1:0;
    }
    position.needsUpdate=color.needsUpdate=true;
    if(!tracing){
      position.array.set(points);color.array.set(ink);
      skin.material.opacity=1;
      return;
    }
    const fade=Math.min(1,Math.max(0,(t-.66)/.34));
    skin.material.opacity=fade*fade*(3-2*fade);
    for(let i=0;i<times.length;i+=2){
      const a=times[i]<=times[i+1]?i:i+1,b=a===i?i+1:i;
      const k=Math.min(1,Math.max(0,(t-times[a])/(times[b]-times[a]||.001)));
      for(let n=0;n<3;n++){
        const start=a*3+n,end=b*3+n;
        position.array[end]=points[start]+(points[end]-points[start])*k;
      }
    }
    // An amber highlight travels with each stroke and cools to its original ink.
    for(let i=0;i<times.length;i++){
      const light=Math.max(0,1-Math.abs(t-times[i])/.068);
      const j=i*3;
      color.array[j]=ink[j]+(1-ink[j])*light;
      color.array[j+1]=ink[j+1]+(.57-ink[j+1])*light;
      color.array[j+2]=ink[j+2]+(.13-ink[j+2])*light;
    }
  };
}
