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
  return {angle,cos,sin,local,node,world,side,hold,exit,ramp,turn,line,center,lane,down,end,touch,corner,baseUp,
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
      const delta=diff(Number(field.rw)*10,dir),sign=Math.sign(delta);
      const start=-end-120;
      // Fly clear of the departure end before turning on course.
      return [point(start,center,940),...(Math.abs(delta)>95?[point(start-120,center+sign*230,1420)]:[]),
        point(start-800*Math.cos(delta*rad),center+sign*(Math.abs(delta)>95?230:0)+800*Math.sin(delta*rad),2500)];
    }
  };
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
    const radius=Math.min(ab*.87,bc*.47,b.ft>30?53:8);
    if(radius<.5 || Math.abs(diff(bearing(a,b),bearing(b,c)))<4){add(b);continue;}
    const from=lerp(b,a,radius/ab),to=lerp(b,c,radius/bc);
    add(from);
    for(let j=1;j<=20;j++){
      const t=j/20;
      add(lerp(lerp(from,b,t),lerp(b,to,t),t));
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
    this.place(phase);
    const path=curve([this.p,...route]);
    this.until=this.w.now+Math.max(.1,seconds);
    this.track={path,onArrival,pace,seconds};
    this.update(0);
    return this;
  }
  update(dt){
    if(!this.track)return;
    const {path,seconds,onArrival,pace}=this.track;
    const t=Math.min(this.age/seconds,1);
    const fraction=pace==="roll"?t*(.35+.65*t):pace==="brake"?t*(1.64-.64*t):t;
    const d=fraction*path.length;
    const p=path.at(d),air=p.ft>1;
    const step=air?5:1.2;
    const prev=path.at(d-step),next=path.at(d+step);
    const hdg=(bearing(prev,next)+this.w.frame.angle+360)%360;
    const slope=(next.ft-prev.ft)/22/Math.max(distance(prev,next),.03);
    const turn=diff(bearing(path.at(d-12),p),bearing(p,path.at(d+12)));
    const smooth=(a,b)=>mix(a,b,Math.min(1,dt*2));
    this.bank=smooth(this.bank,air&&d>2&&d<path.length-2?Math.max(-24,Math.min(24,turn)):0);
    this.pitch=smooth(this.pitch,air?Math.max(-4,Math.min(8,36*slope)):0);
    this.hdg=dt?((this.hdg+diff(this.hdg,hdg)*Math.min(1,dt*(air?3:5))+360)%360):hdg;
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
