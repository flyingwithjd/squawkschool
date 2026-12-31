// Short strokes in projected screen space. Geometry stays in model units.
export function stroke(ctx,pts,color,width=1,fill,dash=[]) {
  ctx.beginPath();
  for(const [x,y] of pts)ctx.lineTo(x,y);
  if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
  if(!width)return;
  ctx.setLineDash(dash);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  if(dash.length)ctx.setLineDash([]);
}
export function mark(ctx,[x,y],r,color) {
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
}
export function note(ctx,x,y,text,color,size=13,align="center"){
  ctx.font=`550 ${size}px system-ui, sans-serif`;
  ctx.textAlign=align;ctx.textBaseline="middle";
  ctx.strokeStyle="#0d1724";ctx.lineWidth=3;
  ctx.strokeText(text,x,y);
  ctx.fillStyle=color;ctx.fillText(text,x,y);
}
export function pointer(ctx,[x,y],[a,b],color,n=4){
  const angle=Math.atan2(b-y,a-x),u=n*Math.cos(angle),v=n*Math.sin(angle);
  stroke(ctx,[[a,b],[a-u-v*.52,b-v+u*.52],[a-u+v*.52,b-v-u*.52]],color,.7,color);
}
