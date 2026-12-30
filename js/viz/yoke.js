// Draw the same symbol as the masthead, including when the device is offline.
export function yokeMark(x,y,width) {
  const height=width*34/98;
  return `<use href="#squawk" x="${x-width/2}" y="${y-height/2}" width="${width}" height="${height}" stroke="none" pointer-events="none" aria-hidden="true"/>`;
}

// Canvas and WebGL need an image with explicit pixel dimensions. Keep it
// self-contained so a dropped request cannot leave both wheels blank.
export function cockpitMarkURL() {
  const symbol=document.getElementById("squawk");
  if(!symbol)return new URL("../../assets/brand/squawk-mark.svg?v=352907c997",import.meta.url).href;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="294" height="102" viewBox="${symbol.getAttribute("viewBox")}">${symbol.innerHTML}</svg>`;
  return "data:image/svg+xml,"+encodeURIComponent(svg);
}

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
export function drawWheels(ctx,s,wire,logo){
  for(const x of columns){
    const path=new Path2D(flatWheelPath(x,s));
    ctx.save();
    ctx.fillStyle="#111c2a";ctx.strokeStyle=wire||"#8093a8";ctx.lineWidth=wire?3:1.5;
    ctx.fill(path);ctx.stroke(path);
    ctx.translate(x,wheelY);ctx.rotate(s.roll*.011);
    ctx.stroke(new Path2D("M-35-18H35L30 20 0 33-30 20Z"));
    if(logo.naturalWidth)ctx.drawImage(logo,-25,-5,50,50*34/98);
    ctx.restore();
  }
}
