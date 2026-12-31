// Orthographic teaching model. Positions in feet relative to the cabin,
// attitudes in degrees. Each surface pivots about its own hinge.
const rad=Math.PI/180;
function transform({x=0,y=0,z=0,scale=1,yaw=0,pitch=0,bank=0}={}){
  const a=Math.cos(bank*rad),b=Math.sin(bank*rad),c=Math.cos(pitch*rad),d=Math.sin(pitch*rad),e=Math.cos(yaw*rad),f=Math.sin(yaw*rad);
  return (i,j,k=0)=>{
    const h=j*a-k*b,r=k*a+j*b, forward=i*c-h*d;
    return [x+scale*(forward*e-r*f),y+scale*(i*d+h*c),z+scale*(r*e+forward*f)];
  };
}
export const worldPoint=(pose,x,y,z)=>transform(pose)(x,y,z);
export function airframe(p,pose){
  const move=transform(pose);
  return (x,y,z)=>p(...move(x,y,z));
}
export function skyhawk(ctx,p,pose={}){
  const {prop=0,aileron=0,elevator=0,rudder=0,tailwheel=false,stalled,accent}=pose;
  const pt=airframe(p,pose);
  const ink="#d0e3f6", seam="#8daece", panel="#263e59ee",trim="#52779bdf", gold="#ffcf62",hot="#ff8279";
  const faces=[];
  const [u,v]=pt(0,0), [x,y]=pt(1,0), [a,b]=pt(0,1);
  const unit=Math.max(Math.hypot(x-u,y-v),Math.hypot(a-u,b-v));
  const width=Math.max(.58,Math.min(1.14,unit*.17));
  function draw(points,color=ink,fill=null,w=1,bias=0){
    const verts=points.map(q=>pt(...q));
    const d=verts.reduce((n,q)=>n+q[2],0)/verts.length+bias;
    faces.push({verts,color,fill,w,d});
  }
  const ring=(x,top,bot,z)=>[[x,top,z*.64],[x,top,-z*.64],[x,top-(top-bot)*.24,-z],[x,bot+(top-bot)*.22,-z],[x,bot,-z*.61],[x,bot,z*.61],[x,bot+(top-bot)*.22,z],[x,top-(top-bot)*.24,z]];
  const ribs=[[7.4,.72,-1.13,1.06],[6,.92,-1.28,1.44],[3.15,1,-1.53,1.75],[1.7,2.34,-1.6,1.9],[-2.9,2.3,-1.6,1.86],[-5.8,1.27,-1.35,1.29],[-15.7,.64,-.38,.51],[-18,.49,-.12,.17]].map(args=>ring(...args));
  ribs.forEach((rib,i)=>{
    if(i===0){draw(rib,ink,panel);return}
    const prev=ribs[i-1];
    rib.forEach((q,j)=>{
      const k=(j+1)%rib.length;
      const glass=(i===3&&[0,1,7].includes(j))||(i===4&&[1,7].includes(j));
      draw([q,rib[k],prev[k],prev[j]],glass?seam:"#7795b4a6",glass?"#112137":j===0?trim:panel,.68);
    });
  });
  for(const side of [-1,1]){
    const wing=stalled==="both"||stalled===(side<0?"left":"right");
    const color=wing?hot:accent==="wing"?gold:ink;
    const surface=wing?"#983e43ed":accent==="wing"?"#85592b":panel;
    const w=(x,y,z)=>[x,y,side*z];
    draw([w(1.63,1.93,1.75),w(-2.6,1.88,1.76),w(-2.63,.36,1.9),w(2.6,.35,1.82)],seam,"#122336",.8,.35);
    draw([w(.05,2,1.83),w(.06,.38,1.93)],seam,null,.8,.44);
    draw([w(6,-.43,1.46),w(1,-.67,1.95),w(-3,-.62,1.85),w(-15.6,.1,.53)],"#9dc4e8",null,.73,.36);
    draw([w(0,-1.45,1.68),w(.6,2.3,8.6)],ink,null,1.65);
    const lead=[w(2.12,2.38,0),w(2.12,2.42,8.7),w(1.58,2.69,17.57),w(1.16,2.62,18)];
    draw([...lead,w(-1.8,2.55,18),w(-2.17,2.56,17.4),w(-2.3,2.2,9),w(-3.24,2.15,9),w(-3.24,2.15,0)],color,surface);
    draw([w(2.12,2.15,0),w(2.12,2.18,8.7),w(1.5,2.4,17.63),...lead.slice(0,3).reverse()],color,trim,.8);
    draw([w(-2.1,2.23,1.74),w(-2.1,2.23,9),w(-3.24,2.15,9)],seam,null,.72,.24);
    const deflect=aileron*side*rad;
    draw([w(-2.3,2.2,9),w(-2.17,2.56,17.4),w(-2.17-.82*Math.cos(deflect),2.56+.82*Math.sin(deflect),17.3),w(-2.3-.93*Math.cos(deflect),2.2+.93*Math.sin(deflect),9)],
      aileron?gold:color,aileron?"#925c27":surface,aileron?1.45:1,.2);
    draw([w(-13.5,.32,0),w(-15.3,.32,5.42),w(-16.9,.3,5.54),w(-16.9,.29,0)],ink,panel);
    const h=-16.9-1.36*Math.cos(elevator*rad),l=.3+1.36*Math.sin(elevator*rad);
    draw([w(-16.9,.3,.48),w(-16.9,.3,5.54),w(h+.2,l,5.1),w(h,l,.54)],elevator?gold:ink,elevator?"#925c27":panel);
    const mx=tailwheel?1:-1;
    draw([w(mx+.2,-1.35,1.3),w(mx,-3.47,4)],ink,null,1.8);
    tire(mx,-3.43,4*side,.57);
  }
  draw([[-10.7,.77],[-13.69,1.4],[-16.37,4.67],[-17.64,4.7],[-16.94,.37]],accent==="fin"?gold:ink,accent==="fin"?"#925c27":panel);
  const r=rudder*rad;
  draw([[-16.94,.37],[-17.64,4.7],[-17.64-1.14*Math.cos(r),4.61,1.14*Math.sin(r)],[-16.94-2.05*Math.cos(r),.12,2.05*Math.sin(r)]],rudder?gold:ink,rudder?"#925c27":panel,rudder?1.5:1);
  function tire(cx,cy,cz,radius){
    const path=offset=>Array.from({length:12},(_,j)=>[cx+radius*Math.cos(j*Math.PI/6),cy+radius*Math.sin(j*Math.PI/6),cz+offset]);
    for(const offset of [-.17,.17])draw(path(offset),ink,"#101f32",.84);
    for(const s of [-1,1])draw([[cx,cy+radius*s,cz-.17],[cx,cy+radius*s,cz+.17]],ink,null,.9);
  }
  if(tailwheel){
    draw([[-16.5,-.15],[-17.3,-.88]],ink,null,1.36);
    tire(-17.3,-.88,0,.34);
  }else{
    draw([[5,-1.11],[5,-3.49]],ink,null,1.7);
    tire(5,-3.5,0,.5);
  }
  if(!pose.hideProp){
    for(const offset of [0,180]){
      const theta=(prop+offset)*rad;
      const blade=(j,k)=>[7.83,j*Math.cos(theta)-k*Math.sin(theta),j*Math.sin(theta)+k*Math.cos(theta)];
      draw([blade(.18,.16),blade(2.94,.12),blade(3.15,-.18),blade(.3,-.21)],accent==="prop"?gold:ink,accent==="prop"?"#af762e":trim);
    }
    draw([[7.35,.57],[8.32,.16],[8.32,-.22],[7.35,-.55]],ink,panel);
  }
  ctx.save();
  ctx.lineJoin="round";ctx.lineCap="round";
  for(const f of faces.sort((m,n)=>m.d-n.d)){
    ctx.beginPath();
    for(const [x,y] of f.verts)ctx.lineTo(x,y);
    if(f.fill){ctx.closePath();ctx.fillStyle=f.fill;ctx.fill()}
    ctx.lineWidth=f.w*width;
    ctx.strokeStyle=f.color;ctx.stroke();
  }
  ctx.restore();
}
