// Track all aircraft in the field's runway frame, including during radio
// calls. Convert to the course's world coordinates only at the display edge.
// Time and distances here are compressed for a *radio* exercise. None of
// these constants is an operational spacing or flight planning rule.
const rad=Math.PI/180;
const bearing=(p,q)=>Math.atan2(q.u-p.u,p.v-q.v)/rad;
const diff=(a,b)=>(b-a+540)%360-180;
const mix=(a,b,p)=>a+(b-a)*p;
export const point=(u,v,ft=0)=>({u,v,ft});
const lerp=(a,b,p)=>point(mix(a.u,b.u,p),mix(a.v,b.v,p),mix(a.ft,b.ft,p));
const distance=(a,b)=>Math.hypot(a.u-b.u,a.v-b.v,(a.ft-b.ft)/22);

export const NM=90;
export function flightFrame(field,airport){
  const angle=airport.rotDeg, cos=Math.cos(angle*rad),sin=Math.sin(angle*rad);
  const local=(x,z,ft)=>point(x*cos+z*sin,-x*sin+z*cos,ft);
  const node=id=>{
    const p=airport.nodes[id];
    return {...local(p.x,p.z,p.altFt),hdg:p.hdg};
  };
  const T=!!field.tower,side=field.side==="right"?-1:1;
  const hold=node(T?"hs_28r":"hs_30"),exit=node(T?"clear_f":"clear_mid");
  const line=node(T?"rwy_28r_lu":"rwy_30_lu");
  const ramp=node("ramp"),turn=node(T?"twy_b_w":"twy_a_w");
  const center=line.v,lane=turn.v,down=node(T?"dw_mid":"dw_30").v;
  const end=T?250:210,corner=end+105,touch=T?145:135;
  const baseUp=-end-100;
  const world=p=>({x:cos*p.u-sin*p.v,y:p.ft/22,z:p.u*sin+p.v*cos});
  // The legacy pavement coordinate origin is offset from RWY 32. Use
  // runway midfield as the reference for every airport-relative report.
  const fromField=(x,z,ft)=>{
    const p=local(x,z,ft);
    return point(p.u,p.v+center,ft);
  };
  const relative=p=>world({...p,v:p.v-center});
  const range=p=>Math.hypot(p.u,p.v-center)/NM;
  const outside=p=>!field.delta||range(p)>field.delta.radius||p.ft>field.delta.top;
  // Both the taxi path and the painted bay use these tangents. The
  // aircraft stops straight at the top, pointing toward the exit.
  const bay=node("runup"),reach=Math.min(26,hold.u-bay.u-13);
  const bayPath=Array.from({length:49},(_,i)=>{
    const t=(i-24)/24;
    const ease=.5+.5*Math.cos(Math.max(0,Math.abs(t)-.15)*Math.PI/.85);
    return point(bay.u+t*reach,lane+(bay.v-lane)*ease);
  });
  return {angle,cos,sin,local,node,world,fromField,relative,range,outside,delta:field.delta,side,hold,exit,ramp,turn,line,center,lane,down,end,touch,corner,baseUp,bayPath,
    hdg:Number(field.rw)*10,rampOut:[turn,point(exit.u-14,lane)],
    toHold:[point(hold.u,lane),hold],toExit:[point(exit.u,center),exit],
    toPark:[point(exit.u,lane),turn,ramp],
    // Start the turn while still on the previous leg, then roll out on
    // the new heading. Following traffic can be given a *different* base.
    baseFrom(p,short=false){
      const u=Math.max(short?end+66:corner,p.u+56);
      return [point(u,down,short?850:915),point(u,center+side*56,short?550:620)];
    },
    finalFrom(p){return [point(p.u,center,490),point(end+30,center,185),point(touch,center)];},
    climb:[point(-45,center),point(-end-40,center,725)],
    cross:[point(baseUp,center,835),point(baseUp,down-side*61,975)],
    join:[point(baseUp,down,1000),point(-45,down,1000)],
    flyOut(name){
      const dir={north:0,northeast:45,east:90,southeast:135,south:180,southwest:225,west:270,northwest:315}[name]??Number(field.rw)*10;
      const delta=diff(Number(field.rw)*10,dir);
      const start=point(-end-120,center,940),path=[start];
      // A reciprocal departure needs room to turn without cutting back
      // through the surface area. A right turn from upwind goes toward
      // decreasing v in the runway frame.
      if(Math.abs(delta)>95){
        const offset=field.delta?(field.delta.radius+.65)*NM:230;
        path.push(point(start.u-120,center-Math.sign(delta)*offset,1420));
      }
      // Project the outbound leg from its actual turn point in compass
      // coordinates. World z increases southward. The towered leg ends
      // clear of the Delta, well before the next cross-country segment.
      const turn=path.at(-1),length=field.delta?3*NM:800;
      const leg=local(length*Math.sin(dir*rad),-length*Math.cos(dir*rad),2500);
      path.push(point(turn.u+leg.u,turn.v+leg.v,leg.ft));
      return path;
    }
  };
}

// A takeoff clearance can arrive on the taxiway or while already lined
// up. Only a taxiway start needs the centerline turn. The takeoff roll
// is a separate straight track in both cases, for our plane and traffic.
export function takeoffTrack(plane,climb){
  const f=plane.w.frame;
  const run=()=>{
    plane.hdg=f.hdg;
    plane.move("rolling",[point(-45,f.center)],14,climb,"accelerate");
  };
  if(plane.phase==="lined"){run();return;}
  plane.move("entering",[point(f.hold.u,f.center),f.line],7,run,"align");
}

// A quadratic fillet keeps a single turn tangent to both taxiways or legs.
// The arclength table also provides a continuous heading for the 3-D view.
function curve(points){
  const list=[{...points[0],d:0}];
  function add(p){
    const last=list.at(-1),d=distance(last,p);
    if(d>.015)list.push({...p,d:last.d+d});
  }
  for(let i=1;i<points.length-1;i++){
    const a=points[i-1],b=points[i],c=points[i+1],ab=distance(a,b),bc=distance(b,c);
    const air=b.ft>30;
    const radius=Math.min(ab*(i===1?.88:.49),bc*(i===points.length-2?.89:.49),air?62:10.25);
    if(radius<.5 || Math.abs(diff(bearing(a,b),bearing(b,c)))<4){add(b);continue;}
    const from=lerp(b,a,radius/ab),to=lerp(b,c,radius/bc);
    add(from);
    // Circular fillets on the ground avoid the sudden yaw at the apex
    // of an ordinary quadratic. The rational weight preserves tangency.
    const weight=air?1:Math.cos(diff(bearing(a,b),bearing(b,c))*rad*.5);
    for(let j=1;j<=32;j++){
      const t=j/32, a0=(1-t)**2,a1=2*(1-t)*t*weight,a2=t*t;
      const blend=k=>(a0*from[k]+a1*b[k]+a2*to[k])/(a0+a1+a2);
      add(point(blend("u"),blend("v"),blend("ft")));
    }
  }
  add(points.at(-1));
  const length=list.at(-1).d;
  function at(d){
    if(d<=0)return list[0];
    if(d>=length)return list.at(-1);
    let i=0,k=list.length-1;
    while(k-i>1){const j=(k+i)>>1;if(list[j].d<=d)i=j;else k=j;}
    return lerp(list[i],list[k],(d-list[i].d)/(list[k].d-list[i].d));
  }
  return {length,at};
}

export class TrackedAircraft{
  constructor(w,actor,p,phase) {
    this.w=w;
    this.id=actor?.id||"own";
    this.actor=actor;
    this.p=p;
    this.hdg=p.hdg??w.frame.hdg;
    this.bank=this.pitch=0;
    this.since=w.now;
    this.phase=phase;
    this.until=Infinity;
    this.trail=[];
  }
  get age(){return this.w.now-this.since;}
  get remaining(){return Math.max(0,this.until-this.w.now);}
  get pose(){
    const ground=this.p.ft<1;
    return {...this.w.frame.world(this.p),hdg:this.hdg,ground,onGround:ground,moving:!!this.track,
      bank:this.bank,pitch:this.pitch,altFt:this.p.ft};
  }
  place(phase){
    this.phase=phase;
    this.since=this.w.now;
    this.until=Infinity;
    this.track=null;
    this.bank=this.pitch=0;
    this.w.changed();
  }
  move(phase,route,seconds,onArrival,pace="even"){
    // The next instruction may arrive halfway through a turn. Begin
    // the new route along the actual heading, even for a go-around.
    const pos=this.p;
    const inFlight=pos.ft>10&&this.trail.length;
    if(inFlight&&route.length){
      const old=this.hdg-this.w.frame.angle;
      const turn=Math.abs(diff(old,bearing(pos,route[0])));
      const handle=Math.min(88,distance(pos,route[0])*.36);
      if(turn>4&&turn<137&&handle>2){
        const lead=point(pos.u+handle*Math.sin(old*rad),pos.v-handle*Math.cos(old*rad),pos.ft);
        route=[lead,...route];
      }
    }
    const bank=this.bank,pitch=this.pitch;
    this.place(phase);
    if(inFlight){this.bank=bank;this.pitch=pitch;}
    const path=curve([pos,...route]);
    this.until=this.w.now+Math.max(.1,seconds);
    this.track={path,onArrival,pace,seconds};
    this.update(0);
    return this;
  }
  update(dt){
    if(!this.track)return;
    const {path,seconds,onArrival,pace}=this.track;
    // Avoid one duplicate endpoint frame when 60 Hz steps sum to 13.999999…
    const t=this.age+1e-7>=seconds?1:this.age/seconds;
    const fraction=pace==="accelerate"?t*t:pace==="align"?t*t*(3-2*t):
      pace==="roll"?t*(.35+.65*t):pace==="brake"?t*(1.64-.64*t):t;
    const d=fraction*path.length;
    const p=path.at(d),air=p.ft>1;
    const step=air?4:.68;
    const prev=path.at(d-step),next=path.at(d+step);
    const hdg=(bearing(prev,next)+this.w.frame.angle+360)%360;
    const slope=(next.ft-prev.ft)/22/Math.max(distance(prev,next),.03);
    const turn=diff(bearing(path.at(d-12),p),bearing(p,path.at(d+12)));
    const smooth=(a,b)=>mix(a,b,1-Math.exp(-dt*3));
    this.bank=smooth(this.bank,air&&d>2&&d<path.length-2?Math.max(-24,Math.min(24,turn)):0);
    this.pitch=smooth(this.pitch,air?Math.max(-4,Math.min(8,36*slope)):0);
    this.hdg=dt&&air?((this.hdg+diff(this.hdg,hdg)*Math.min(1,dt*3)+360)%360):hdg;
    this.p=p;
    if(!this.trail.length||distance(this.trail.at(-1),p)>(air?8:4)){
      this.trail.push(p);if(this.trail.length>21)this.trail.shift();
    }
    if(t<1)return;
    this.track=null;
    this.until=Infinity;
    onArrival?.(this);
  }
}
