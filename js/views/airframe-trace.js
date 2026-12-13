// Trace the actual edges of the frozen two-batch Skyhawk. Distances in the
// model are in feet, so the timing holds at any viewport size or azimuth.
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

export function airframeTrace(root){
  let line,skin;
  root.traverse(o=>{
    if(o.isLineSegments)line=o;
    if(o.isMesh)skin=o;
  });
  if(!line||!skin)return null;
  const {position,color}=line.geometry.attributes;
  const points=position.array.slice(),ink=color.array.slice();
  const times=new Float32Array(position.count);
  line.geometry.computeBoundingSphere();
  for(let i=0;i<position.count;i+=2){
    const a=i*3,b=a+3;
    let from=arrival(points[a],points[a+1],points[a+2]);
    let to=arrival(points[b],points[b+1],points[b+2]);
    // Preserve direction along a stroke, including short circular sections.
    if(Math.abs(to-from)<.018)to=from+.018;
    times[i]=Math.min(.91,from);
    times[i+1]=Math.min(.93,to);
  }
  // Render a depth-only airframe first, so back edges stay hidden. The
  // paint comes in after the lines. No extra objects or animation loop.
  skin.material.transparent=true;
  skin.material.forceSinglePass=true;
  skin.material.needsUpdate=true;
  skin.renderOrder=-1;
  return function draw(t){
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
    if(t>=1){
      position.array.set(points);color.array.set(ink);
      skin.renderOrder=0;
      skin.material.transparent=false;
      skin.material.forceSinglePass=false;
      skin.material.needsUpdate=true;
    }
    position.needsUpdate=color.needsUpdate=true;
  };
}
