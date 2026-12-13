// Local wheel coordinates, positive Y up. Use the same grips and hub for
// the 3D extrusion, the flat fallback and the procedure's projected outline.
export const grips=[[0,10],[67,-5],[83,2],[85,38],[82,66],[91,76],[107,73],[111,27],[100,-20],[84,-34],[64,-35],[0,-16]];
export const hub=[[-35,18],[35,18],[30,-20],[0,-33],[-30,-20]];
export const columns=[418,1285],wheelY=423;
const side=[[35,18,43],[33,3,43],...grips.slice(1,-1),[30,-20,43]];
const edge=[...side,[0,-33,43],...side.slice().reverse().map(([x,y,z])=>[-x,y,z])];
// Allow for the bevel on the handle. Project through the same camera as
// the mesh, so pitch, bank and a changing zoom all keep the target attached.
export function wheelPath(project){
  return "M"+edge.map(([x,y,z=22])=>project(x*1.032,y*1.06,z).map(n=>n.toFixed(2)).join(",")).join("L")+"Z";
}
export function flatWheelPath(x,s){
  const a=s.roll*.011,co=Math.cos(a),si=Math.sin(a);
  return wheelPath((u,v)=>[x+co*u+si*v,wheelY+si*u-co*v]);
}
export function drawWheels(ctx,s,selected){
  for(const x of columns){
    const path=new Path2D(flatWheelPath(x,s));
    ctx.save();
    ctx.fillStyle="#111c2a";ctx.strokeStyle=selected?"#ffb64c":"#8093a8";ctx.lineWidth=selected?3:1.5;
    ctx.fill(path);ctx.stroke(path);
    ctx.translate(x,wheelY);ctx.rotate(s.roll*.011);
    ctx.strokeStyle="#ffb64c";ctx.beginPath();ctx.moveTo(-17,0);ctx.lineTo(17,0);ctx.moveTo(0,0);ctx.lineTo(0,11);ctx.stroke();
    ctx.restore();
  }
}
