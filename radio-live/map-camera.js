// The chart, hit targets and gestures all use CSS pixels. Aircraft positions
// stay in the runway frame as the camera moves over them.
import {libertyMid,north} from "./fields.js?v=3f6b64518b";
import {clamp} from "./aerodrome.js?v=3f6b64518b";

export const aspect=.90;
export function toScreen(cam,W,H,{u,v}){
  return [W/2+(u-cam.u)*cam.k,H/2+(v-cam.v)*cam.k*aspect];
}
// Project the same field-centered distance used by the controller. With
// the slight vertical map compression the circular boundary is an ellipse.
export function airspaceRing(c,f,project,W,H,mini=false){
  if(!f.delta)return;
  const origin=f.deltaCenter||{u:0,v:f.center};
  const [x,y]=project(origin);
  const d=f.delta.radius*f.nm;
  const [u,v]=project({u:origin.u+d,v:origin.v+d});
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
const mapped=(frame,a)=>frame?.mapPoint?frame.mapPoint(a.p):a.p;
export function limits(W,H,planes,frame){
  // Include distant radar contacts and the airport, even on a narrow phone.
  let radius=1750;
  for(const a of planes){
    // Use the same fixed chart as pan, contact selection and Fit. A
    // crossing runway offsets and rotates even very distant traffic.
    const p=mapped(frame,a);
    radius=Math.max(radius,Math.abs(p.u)+170,Math.abs(p.v)+170);
  }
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
  if(frame.liberty){top=frame.liberty[1].center-18;bottom=frame.liberty[0].center+18;left=-280;right=280;}
  if(frame.secondary){left=north.u-36;right=frame.secondary.end+14;top=frame.secondary.top-16;bottom=frame.secondary.bottom+12;}
  for(const plane of planes){
    const p=mapped(frame,plane);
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
// Only the followed aircraft gets this correction. Leave an uninterrupted
// view of the airframe even on a short phone with the toolbar on one side
// and zoom buttons on the other. Fade the margin outside a control's edge
// so a downwind leg never snaps as it passes underneath a corner.
export function keepInView(cam,W,H,point,controls,pad){
  const [x,y]=toScreen(cam,W,H,point);
  const px=clamp(x,pad,W-pad);
  let top=0,bottom=H;
  for(const b of controls){
    const distance=Math.max(b.x-px,px-b.x-b.w);
    if(distance>=pad+26)continue;
    const strength=1-eased((distance-pad)/26);
    if(b.y+b.h/2<H/2)top=Math.max(top,(b.y+b.h)*strength);
    else bottom=Math.min(bottom,H-(H-b.y)*strength);
  }
  const margin=Math.min(pad,(bottom-top)/2);
  const py=clamp(y,top+margin,bottom-margin);
  if(x===px&&y===py)return cam;
  return {u:cam.u+(x-px)/cam.k,v:cam.v+(y-py)/(cam.k*aspect),k:cam.k};
}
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
  // A taxi crossing or a landing may be hundreds of metres from the
  // departure hold. Keep Follow on the airplane through the stop.
  if(view==="follow"&&a.phase==="incursion"&&w.incursion?.kind!=="entry"){
    const p=f.toChart?f.toChart(a.p):a.p;
    const near={u:p.u,v:p.v,k:Math.min(width/179,height/(sy*142))};
    if(w.incursion?.kind==="landing"&&a.age<1.6)
      return transition(camera(flight,"pattern",width,height),near,width,height,a.age/1.6);
    return near;
  }
  // In manual Free Flight the aircraft can travel beyond the local
  // chart. Keep it centered in Follow and leave Pattern for the overview.
  if(view==="follow"&&a.phase==="returning"&&w.navigation&&
      (["manual","boundary"].includes(w.navigation.mode)||f.range(a.p)>11)){
    const p=f.toChart?f.toChart(a.p):a.p;
    return {u:p.u,v:p.v,k:Math.min((width-54)/7.4,(height-36)/(7*sy))/f.nm};
  }
  const field={u:0,v:f.center-45,k:Math.min(width/(2*f.end+80),height/260)};
  const shallow=height<194&&width>=270;
  if(shallow&&!f.secondary){
    // A short chart has controls above and below its left threshold.
    // Leave space beside it for the runway end and direction tag.
    field.k=Math.min(field.k,(width-100)/(2*f.end+28));
  }
  if(f.secondary){
    // The north stand is close to the upper-left controls on a phone.
    // Reserve a physical area, including space for the wings and halo.
    // Fit the 23R/23L tag between the taller touch toolbar and an
    // aircraft waiting at Zulu, even on the narrowest chart.
    const top=shallow?31:height<310?79:84;
    const bottom=shallow?32:30;
    const {top:start,bottom:end}=f.secondary;
    field.k=Math.min((width-(shallow?204:42))/824,(height-top-bottom)/((end-start)*sy));
    // In landscape, put the north end beside the controls instead
    // of shrinking four runways into a sliver between them.
    const shift=shallow?Math.max(0,154+(Math.abs(north.u)-78)*field.k-width/2):0;
    field.u=-78-shift/field.k;field.v=(start+end)/2+(bottom-top)/(2*field.k*sy);
  }
  if(f.liberty){
    // Reserve room above and below both thresholds for the direction
    // labels, controls and the traffic count on short touch screens.
    const span=f.liberty[0].center-f.liberty[1].center+24;
    const wide=shallow&&width>=540;
    const top=wide?20:shallow?63:61.5,bottom=wide?20:shallow?24:61.5;
    // A compact portrait chart has zoom controls at lower left.
    // Put the thresholds to their right and below the Airport button.
    const left=wide?198:shallow?140:53,right=wide?144:shallow?54:53;
    field.k=Math.min(Math.max(60,width-left-right)/528,Math.max(35,height-top-bottom)/(span*sy));
    field.u=-Math.max(0,left+264*field.k-width/2)/field.k;
    field.v=libertyMid+(bottom-top)/(2*field.k*sy);
  }
  if(f.liberty||w.field.metro||w.field.baseRw&&w.field.rw!==w.field.baseRw){
    if(view==="field")return field;
    return fixedChartCamera(flight,view,width,height,field);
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
  if(["hold","incursion","entering","lined"].includes(a.phase))return short;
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
  if(a.phase==="rollout"){
    const wide=overview(),t=eased((f.touch-u+f.center-v)/(f.touch-f.exit.u+32));
    return {...between(wide,exit,t),k:1/((1-t)/wide.k+t/exit.k)};
  }
  return overview();
}

// Fit a vertical, horizontal or reciprocal pattern without rotating the
// world underneath the student. Manual pan, zoom, tracking and the inset
// all remain in this same map frame during a station change or taxi-back.
function fixedChartCamera(flight,view,W,H,field){
  const w=flight.world,a=w.own,f=w.frame,chart=w.chartFrame;
  const p=f.toChart(a.p);
  const extent=w.patternExtent;
  const u=extent.map(q=>q.u),v=extent.map(q=>q.v);
  let left=Math.min(...u)-66,right=Math.max(...u)+66;
  let top=Math.min(...v)-60,bottom=Math.max(...v)+60;
  if(w.field.metro){
    left=Math.min(left,-495);right=Math.max(right,346);
    top=Math.min(top,-533);bottom=Math.max(bottom,154);
  }else if(f.liberty){
    top=Math.min(top,f.liberty[1].center-38);bottom=Math.max(bottom,f.liberty[0].center+38);
  }else top=Math.min(top,chart.ramp.v-54);
  if(!flight.monitoring){
    left=Math.min(left,p.u-48);right=Math.max(right,p.u+48);
    top=Math.min(top,p.v-60);bottom=Math.max(bottom,p.v+60);
  }
  const cap=H<285?38:48;
  const zoom=Math.min((W-38)/(right-left),(H-2*cap)/aspect/(bottom-top));
  const overview={u:(left+right)/2,v:(top+bottom)/2,k:Math.max(.018,zoom)};
  if(view==="pattern"||flight.monitoring)return overview;
  if(w.station==="departure"&&!["inbound","returning"].includes(a.phase)){
    return {u:p.u,v:p.v,k:Math.min((W-54)/7.4,(H-36)/(7*aspect))/f.nm};
  }
  const hold=f.toChart(f.hold),line=f.toChart(f.line),exit=f.toChart(f.exit);
  const short={u:(hold.u+line.u)/2,v:(hold.v+line.v)/2,k:Math.min(W/137,H/(aspect*110))};
  // The next departure can be lined up just above the student. On
  // short phones keep both aircraft beside the map toolbar.
  if(f.liberty&&H<194){
    const halfTurn=Math.abs(hold.u-line.u)/2;
    short.u-=Math.max(0,172+halfTurn*short.k-W/2)/short.k;
  }
  if(["hold","incursion","entering","lined"].includes(a.phase))return short;
  const near={u:p.u,v:p.v,k:Math.min(W/179,H/(aspect*142))};
  if(a.phase==="rolling"&&a.track?.pace==="accelerate"){
    const t=clamp((f.line.u-a.p.u)/(f.line.u+45),0,1);
    return {...between(short,overview,t),k:1/((1-t)/short.k+t/overview.k)};
  }
  if(a.phase==="rollout"){
    const t=eased((f.touch-a.p.u+Math.abs(f.center-a.p.v))/(f.touch-f.exit.u+34));
    const focus={...near,u:exit.u*.4+p.u*.6,v:exit.v*.4+p.v*.6};
    return {...between(overview,focus,t),k:1/((1-t)/overview.k+t/focus.k)};
  }
  if(a.phase==="ramp"||a.phase==="parked"&&(w.field.metro||f.liberty)){
    const direction=f.liberty?Math.sign(f.toChart(f.turn).v-p.v):1;
    // While waiting for Ground, keep the north stand, Alpha and its
    // first turn in view. A clearance or distant contact must not
    // change the camera. The Airport preset still fits every runway.
    if(w.northRamp)return {u:p.u+(W<535?14:29),v:p.v+22,k:Math.min(W/190,H/(aspect*128))};
    return {u:p.u,v:p.v+20*direction,k:Math.min(W/237,H/(aspect*171))};
  }
  if(onPavement.has(a.phase)||a.phase==="junction"||a.phase==="parked"){
    // Keep the next sign in front of the airplane. Don't pan toward a
    // turn the pilot hasn't acknowledged yet.
    if(a.track){
      const {path,distance}=a.track;
      const lead=f.toChart(path.at(Math.min(path.length,distance+25)));
      near.u+=(lead.u-p.u)*.62;near.v+=(lead.v-p.v)*.62;
    }
    return near;
  }
  return overview;
}
