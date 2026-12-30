// The chart, hit targets and gestures all use CSS pixels. Aircraft positions
// stay in the runway frame as the camera moves over them.
import {north,taxiGrid as g} from "./fields.js?v=bd57d5d5b4";
import {clamp} from "./aerodrome.js?v=bd57d5d5b4";

export const aspect=.90;
export function toScreen(cam,W,H,{u,v}){
  return [W/2+(u-cam.u)*cam.k,H/2+(v-cam.v)*cam.k*aspect];
}
// Project the same field-centered distance used by the controller. With
// the slight vertical map compression the circular boundary is an ellipse.
export function airspaceRing(c,f,project,W,H,mini=false){
  if(!f.delta)return;
  const [x,y]=project({u:0,v:f.center});
  const d=f.delta.radius*f.nm;
  const [u,v]=project({u:d,v:f.center+d});
  const rx=u-x,ry=v-y;
  const near=Math.hypot((clamp(x,0,W)-x)/rx,(clamp(y,0,H)-y)/ry);
  const far=Math.hypot(Math.max(x,W-x)/rx,Math.max(y,H-y)/ry);
  if(rx<(mini?9:18)||near>1.01||far<.99)return;
  c.save();
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*Math.PI);
  c.setLineDash(mini?[3,2]:[7,5]);c.lineWidth=mini?1:1.5;
  c.strokeStyle=mini?"#68acff9e":"#68acffcc";c.stroke();
  c.restore();
  return {x,y,rx,ry,top:f.delta.top};
}
export function toWorld(cam,W,H,x,y){
  return {u:cam.u+(x-W/2)/cam.k,v:cam.v+(y-H/2)/(cam.k*aspect)};
}
export function limits(W,H,planes){
  // Include distant radar contacts and the airport, even on a narrow phone.
  let radius=1750;
  for(const a of planes)radius=Math.max(radius,Math.abs(a.p.u)+170,Math.abs(a.p.v)+170);
  return {min:Math.min(W,H/aspect)/(2.6*radius),max:16,radius};
}
export function transform(cam,W,H,from,to,factor,bounds){
  const {min,max,radius}=bounds;
  const pos=toWorld(cam,W,H,from.x,from.y);
  const k=clamp(cam.k*factor,min,max);
  const u=pos.u-(to.x-W/2)/k,v=pos.v-(to.y-H/2)/(k*aspect);
  return {u:clamp(u,-radius,radius),v:clamp(v,-radius,radius),k};
}
export function fitTraffic(frame,W,H,planes){
  // Fit the airport too, including the ramp. Leave space for the heading
  // controls and edge of the chart. Distant contacts can reframe the view.
  const {center,end,ramp}=frame;
  let left=-end-18,right=end+18,top=ramp.v-28,bottom=center+23;
  if(frame.secondary){left=north.u-36;right=frame.secondary.end+14;top=frame.secondary.top-16;bottom=frame.secondary.bottom+12;}
  for(const {p} of planes){
    left=Math.min(left,p.u);right=Math.max(right,p.u);
    top=Math.min(top,p.v);bottom=Math.max(bottom,p.v);
  }
  const compact=W<535||H<310;
  // Keep wing tips clear of both rows of controls. On the shortest charts
  // use the open lower right area below the heading controls.
  const tiny=H<186;
  const x1=tiny&&W<560?108:W<440?27:49;
  const x2=W-(tiny?W<560?18:111:W<440?27:49);
  const y1=Math.min(H*.46,compact?64:79);
  const y2=H-(tiny?18:y1);
  const k=Math.min(Math.max(54,x2-x1)/(right-left),Math.max(28,y2-y1)/(bottom-top)/aspect);
  return {u:(left+right)/2+(W-x1-x2)/(2*k),v:(top+bottom)/2+(H-y1-y2)/(2*k*aspect),k};
}
export function trackingZoom(a,W,H){
  const near=Math.min(W/136,H/(aspect*100));
  const far=Math.min(W/400,H/(aspect*278));
  const t=eased(a.p.ft/370);
  return 1/((1-t)/near+t/far);
}

const eased=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const between=(a,b,t)=>({u:a.u+(b.u-a.u)*t,v:a.v+(b.v-a.v)*t,k:a.k+(b.k-a.k)*t});
const onPavement=new Set(["taxi","junction","ramp","mike","foxtrot","parking","parked","clear","lined","entering","hold","ready","runup","joining","braking","stopped"]);
// Tween only button and selection changes. Shifting the field of view
// in world units avoids a violent sideways rush between far-apart planes.
export function transition(start,end,W,H,progress){
  const t=eased(progress);
  const distance=Math.hypot((start.u-end.u)/W,(start.v-end.v)*aspect/H);
  const bridge=Math.max(0,distance-.5/start.k-.5/end.k);
  return {u:start.u+(end.u-start.u)*t,v:start.v+(end.v-start.v)*t,
    k:1/((1-t)/start.k+t/end.k+4*t*(1-t)*bridge)};
}
export function camera(flight,view,width,height){
  const w=flight.world,f=w.frame,a=w.own;
  const sy=aspect;
  const field={u:0,v:f.center-45,k:Math.min(width/(2*f.end+80),height/260)};
  if(f.secondary){
    // The north stand is close to the upper-left controls on a phone.
    // Reserve a physical area, including space for the wings and halo.
    const top=Math.min(height*.42,height<310?67:80);
    const bottom=height<310?26:30;
    const {top:start,bottom:end}=f.secondary;
    field.k=Math.min((width-42)/824,(height-top-bottom)/((end-start)*sy));
    field.u=-78;field.v=(start+end)/2+(bottom-top)/(2*field.k*sy);
  }
  const overview=()=>{
    const d=f.down-f.center;
    let u1=f.baseUp-100,u2=f.corner+100,v1=Math.min(f.center,f.down,f.lane)-88,v2=Math.max(f.center,f.down)+89;
    if(f.secondary){v1=Math.min(v1,f.secondary.top-54);v2=Math.max(v2,f.secondary.bottom+35);}
    if(flight.monitoring){u1-=55;u2+=55;}
    else if(a.p.ft>1||!onPavement.has(a.phase)){
      u1=Math.min(u1,a.p.u-100);u2=Math.max(u2,a.p.u+100);
      v1=Math.min(v1,a.p.v-90);v2=Math.max(v2,a.p.v+90);
    }
    // Follow the leg actually flown. Fitting the whole planned
    // teardrop before crossing put midfield against the top bezel.
    let k=Math.min((width-28)/(u2-u1),(height-14)/(v2-v1)/sy);
    if(flight.monitoring)return {u:(u1+u2)/2,v:(v1+v2)/2+(d<0?0:3),k};
    // Leave space for the airplane, threshold and frequency controls
    // at the edge of a small screen, even five miles from the runway.
    const left=eased(-a.p.u*k/55),small=width<535||height<310;
    const nearTop=left*eased((f.center-a.p.v)*k/48);
    const nearBottom=width<560?left*eased((a.p.v-f.center)*k/48):0;
    const top=Math.min(height*.44,Math.min(39,height*.21)+nearTop*(small?25:35));
    const bottom=Math.min(height*.32,Math.min(33,height*.18)+nearBottom*26);
    const pad=Math.min(28,width*.09);
    const x1=Math.min(-f.end,a.p.u),x2=Math.max(f.end,a.p.u);
    const y1=Math.min(f.lane,a.p.v),y2=Math.max(f.center,a.p.v);
    k=Math.min(k,(width-2*pad)/(x2-x1),(height-top-bottom)/((y2-y1)*sy));
    const u=clamp((u1+u2)/2,x2-(width/2-pad)/k,x1+(width/2-pad)/k);
    const v=clamp((v1+v2)/2,y2-(height/2-bottom)/k/sy,y1+(height/2-top)/k/sy);
    return {u,v,k};
  };
  if(view==="pattern"||flight.monitoring&&view!=="field")return overview();
  if(view==="field")return field;
  if(w.station==="departure"&&a.phase!=="inbound"&&a.phase!=="returning"){
    // Keep a three-mile traffic call visible, even 20 NM from the airport.
    // The full airport and route stay available in the Pattern view.
    const k=Math.min((width-54)/7.4,(height-36)/(7*sy))/f.nm;
    return {u:a.p.u,v:a.p.v,k};
  }
  const detail=Math.min(width/125,height/(sy*89));
  const {u,v}=a.p;
  const short={u:f.hold.u-16,v:f.center-24,k:detail};
  if(["hold","entering","lined"].includes(a.phase))return short;
  if(w.northRamp){
    // Start with the entire airport visible. On contact, follow the north
    // apron and keep the next junction ahead of the airplane in view.
    if(a.phase==="ramp"&&!w.surfaceRoute)return field;
    const area={u:-336,v:-410,k:Math.min((width-14)/307,(height-16)/(sy*234))};
    area.v=Math.min(area.v,north.v+(height/2-Math.min(76,height*.48))/(sy*area.k));
    const moving={u:u+27,v:v+6,k:Math.min(width/176,height/(sy*137))};
    const smooth=between(area,moving,eased((v-north.v-9)/68+(u-g.A)/104));
    return between(smooth,short,eased((u-f.hold.u+74)/74)*eased((v-g.B+36)/36));
  }
  if(["ramp","parked"].includes(a.phase)){
    return {u:f.ramp.u+10,v:(f.ramp.v+f.lane)/2-6,k:Math.min(width/155,height/(sy*115))};
  }
  const pad={u:f.ramp.u+10,v:(f.ramp.v+f.lane)/2-6,k:Math.min(width/155,height/(sy*115))};
  const ground={u:u+13,v:clamp(v+9,f.ramp.v+13,f.center-20),k:Math.min(width/167,height/(sy*119))};
  if(["taxi","mike","foxtrot","runup"].includes(a.phase)){
    if(v<f.lane-3&&u<f.turn.u+10)return between(pad,ground,eased((v-f.ramp.v)/(f.lane-f.ramp.v)));
    return between(ground,short,eased((u-f.hold.u+72)/71));
  }
  const exit={...ground,u:f.exit.u-9,v:f.center-28};
  if(a.phase==="clear")return exit;
  if(a.phase==="parking")return between(exit,pad,eased(a.age/(a.age+a.remaining||1)));
  // Pull back in proportion to progress along the runway. A phase-based
  // camera jump can otherwise make a forward roll *look* like a reversal.
  if(a.phase==="rolling"&&a.track?.pace==="accelerate"){
    const t=clamp((f.line.u-u)/(f.line.u+45),0,1);
    const wider=overview();
    return {u:short.u*(1-t),v:short.v*(1-t)+wider.v*t,
      k:1/((1-t)/short.k+t/wider.k)};
  }
  if(a.phase==="rollout")return between(overview(),exit,eased((f.touch-u+f.center-v)/(f.touch-f.exit.u+32)));
  return overview();
}
