const mix=(a,b,t)=>a+(b-a)*t;

// Interpolate a table at a station without overshoot at changes in taper.
export function section(rows,x,smooth=false){
  let i=0;
  while(i<rows.length-2&&rows[i+1][0]<x)i++;
  const a=rows[i],b=rows[i+1],dx=b[0]-a[0],t=Math.max(0,Math.min(1,(x-a[0])/dx));
  if(!smooth)return a.map((v,k)=>mix(v,b[k],t));
  const slope=(j,k)=>(rows[j+1][k]-rows[j][k])/(rows[j+1][0]-rows[j][0]);
  function tangent(j,k){
    if(!j)return slope(0,k);
    if(j===rows.length-1)return slope(j-1,k);
    const l=slope(j-1,k),r=slope(j,k);
    return l*r<=0?0:2*l*r/(l+r);
  }
  return a.map((v,k)=>mix(v,b[k],t*t*(3-2*t))+dx*t*(1-t)*mix(tangent(i,k),-tangent(i+1,k),t));
}

// Half-width at an elevation, using the very same superellipse as the
// cross-section of the depth mesh. n=2 describes a circular/elliptic frame.
export function sectionWidth(y,halfWidth,low,high,n){
  const h=Math.abs((2*y-low-high)/(high-low));
  return halfWidth*Math.max(0,1-h**n)**(1/n);
}

// Cubic paths in the coordinates of a particular airframe. Project every
// sample onto the hull, not just the control points, so a curved screen
// stays flush as it rounds the shoulders. A pair alone is a straight run.
export function cabinCurve(project, path, steps=7) {
  let [x,y]=path[0];
  const points=[project(x,y)];
  for(let i=1;i<path.length;i++){
    const seg=path[i],a=seg.at(-2),b=seg.at(-1);
    for(let j=1;j<=steps;j++){
      const v=j/steps,u=1-v;
      points.push(seg.length===2 ? project(u*x+v*a,u*y+v*b) : project(
        u*u*u*x+3*u*v*(u*seg[0]+v*seg[2])+v*v*v*a,
        u*u*u*y+3*u*v*(u*seg[1]+v*seg[3])+v*v*v*b
      ));
    }
    x=a;y=b;
  }
  return points;
}
