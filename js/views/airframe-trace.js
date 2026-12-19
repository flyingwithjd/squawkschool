// Start at the nose of each airframe, then sweep aft and out to the tips.
function fleetArrival(geometry){
  geometry.computeBoundingBox();
  const {min,max}=geometry.boundingBox;
  const length=max.x-min.x,halfSpan=max.z,height=max.y-min.y;
  return (x,y,z)=>{
    const aft=(max.x-x)/length,span=Math.abs(z)/halfSpan;
    return .012+.69*aft+.48*span+.084*Math.abs((y-min.y)/height-.5);
  };
}

export function traceTimes(geometry){
  const start=fleetArrival(geometry);
  const {position}=geometry.attributes, points=position.array;
  const times=new Float32Array(position.count);
  for(let i=0;i<position.count;i+=2){
    const a=i*3,b=a+3;
    let from=start(points[a],points[a+1],points[a+2]);
    let to=start(points[b],points[b+1],points[b+2]);
    // Preserve direction along a stroke, including short circular sections.
    if(Math.abs(to-from)<.018)to=from+.018;
    times[i]=Math.min(.91,from);
    times[i+1]=Math.min(.93,to);
  }
  return times;
}

export function airframeTrace(root){
  let line,skin;
  root.traverse(o=>{
    if(o.isLineSegments)line=o;
    if(o.isMesh)skin=o;
  });
  if(!line||!skin)return null;
  const times=traceTimes(line.geometry);
  const {position,color}=line.geometry.attributes;
  const points=position.array.slice(),ink=color.array.slice();
  line.geometry.computeBoundingSphere();
  // Keep the depth mask fixed throughout both passes. The same wires
  // retrace their own path in reverse with no material or sorting change.
  let previous;
  return function draw(t){
    if(t===previous)return;
    previous=t;
    position.needsUpdate=color.needsUpdate=true;
    if(t>=1){
      position.array.set(points);color.array.set(ink);
      return;
    }
    for(let i=0;i<times.length;i+=2){
      const a=times[i]<=times[i+1]?i:i+1,b=a===i?i+1:i;
      const k=Math.min(1,Math.max(0,(t-times[a])/(times[b]-times[a]||.001)));
      for(let n=0;n<3;n++){
        const start=a*3+n,end=b*3+n;
        position.array[end]=points[start]+(points[end]-points[start])*k;
      }
    }
    // A cool, pale leading edge settles back into the original wire.
    for(let i=0;i<times.length;i++){
      const light=Math.max(0,1-Math.abs(t-times[i])/.068);
      const j=i*3;
      color.array[j]=ink[j]+(1-ink[j])*light;
      color.array[j+1]=ink[j+1]+(1-ink[j+1])*light;
      color.array[j+2]=ink[j+2]+(1-ink[j+2])*light;
    }
  };
}
