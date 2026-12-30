// Track all aircraft in the field's runway frame, including during radio
// calls. Convert to the course's world coordinates only at the display edge.
// The exercise clock is compressed. The chart, pilots and controller
// all measure distances against the modeled length of this runway.
const rad=Math.PI/180;
const bearing=(p,q)=>Math.atan2(q.u-p.u,p.v-q.v)/rad;
const diff=(a,b)=>(b-a+540)%360-180;
const mix=(a,b,p)=>a+(b-a)*p;
export const point=(u,v,ft=0)=>({u,v,ft});
const lerp=(a,b,p)=>point(mix(a.u,b.u,p),mix(a.v,b.v,p),mix(a.ft,b.ft,p));
const distance=(a,b)=>Math.hypot(a.u-b.u,a.v-b.v,(a.ft-b.ft)/22);

const feetPerNM=1852/.3048;
export function flightFrame(field,airport){
  const heading=parseInt(field.rw,10)*10;
  const angle=airport.rotDeg, cos=Math.cos(angle*rad),sin=Math.sin(angle*rad);
  const local=(x,z,ft)=>point(x*cos+z*sin,-x*sin+z*cos,ft);
  const node=id=>{
    const p=airport.nodes[id];
    return {...local(p.x,p.z,p.altFt),hdg:p.hdg};
  };
  const T=!!field.tower,side=field.side==="right"?-1:1;
  const hold=node(T?"hs_28r":"hs_30"),exit=node(T?"clear_f":"clear_mid");
  // A full-stop visitor can take the earlier exit while a student
  // occupies Foxtrot. Both exits lead to the same parallel taxiway.
  const golf=field.metro?point(node("rwy_28r_c").u,exit.v):null;
  const line=node(T?"rwy_28r_lu":"rwy_30_lu");
  const ramp=node("ramp"),turn=node(T?"twy_b_w":"twy_a_w");
  const center=line.v,lane=turn.v;
  const end=T?250:210,touch=T?145:135;
  const nm=2*end*feetPerNM/airport.runways[0].footLength;
  // Pattern tracks are based on the landing direction. Reserve the last
  // part of each leg for the turn onto the next one.
  // Local departures plan to level below the 2,500 ft crossing route.
  // This is a scenario altitude. Assigned radar vectors have their own.
  const localDepartureFt=2000;
  const down=center+side*.68*nm;
  const turnAt=end+.52*nm,corner=end+.7*nm;
  const climbOut=point(-end-.66*nm,center,725),baseUp=-end-.84*nm;
  // Quarter turns start at the reporting point. Using the inside of a
  // rectangular corner kept the nose on the previous leg for seconds.
  const quarter=fn=>Array.from({length:16},(_,i)=>{
    const t=(i+1)/16;
    return fn(Math.sin(t*Math.PI/2),1-Math.cos(t*Math.PI/2),t);
  });
  const glide=u=>Math.max(50,Math.min(1000,50+315*(u-end)/nm));
  const world=p=>({x:cos*p.u-sin*p.v,y:p.ft/22,z:p.u*sin+p.v*cos});
  // The legacy pavement coordinate origin is offset from RWY 32. Use
  // runway midfield as the reference for every airport-relative report.
  const fromField=(x,z,ft)=>{
    const p=local(x,z,ft);
    return point(p.u,p.v+center,ft);
  };
  const relative=p=>world({...p,v:p.v-center});
  const range=p=>Math.hypot(p.u,p.v-center)/nm;
  const outside=p=>!field.delta||range(p)>field.delta.radius||p.ft>field.delta.top;
  // Both the taxi path and the painted bay use these tangents. The
  // aircraft stops straight at the top, pointing toward the exit.
  const bay=node("runup"),reach=Math.min(26,hold.u-bay.u-13);
  const bayPath=Array.from({length:49},(_,i)=>{
    const t=(i-24)/24;
    const ease=.5+.5*Math.cos(Math.max(0,Math.abs(t)-.15)*Math.PI/.85);
    return point(bay.u+t*reach,lane+(bay.v-lane)*ease);
  });
  // An arrival turning back toward the departure driveway would meet
  // a pilot stopped on the parallel taxiway head-on. Visitors turn the
  // other way on Bravo / Alpha and use the second entrance to the apron.
  const gate=exit.u+24;
  const visitorPark=[point(exit.u,lane),point(gate,lane),point(gate,lane-14),point(ramp.u+18,ramp.v+6)];
  // The line on the pavement follows the same tangent as the taxi track.
  const access=curve([exit,...visitorPark]);
  const parkingPath=Array.from({length:91},(_,i)=>access.at(i*access.length/90));
  // The track curves back toward the ramp after Bravo / Alpha. Clip
  // only the first section shared with the runway exit.
  const rampIn=parkingPath.slice(parkingPath.findIndex(p=>p.u>exit.u+11));
  return {angle,cos,sin,local,node,world,fromField,relative,range,outside,localDepartureFt,delta:field.delta,side,hold,exit,golf,ramp,turn,line,center,lane,down,end,touch,corner,baseUp,bayPath,nm,climbOut,turnAt,visitorPark,rampIn,gate,
    // Use one reporting window for the map, examples and radio. "Abeam"
    // is relative to the approach numbers, distinct from midfield.
    midfield:p=>Math.abs(p.u)<=.43*end,
    abeam:p=>Math.abs(p.u-end)<=.25*end,
    finalMiles:p=>(p.u-end)/nm,
    hdg:heading,rampOut:[turn,point(exit.u-14,lane)],
    toHold:[point(hold.u,lane),hold],toExit:[point(exit.u,center),exit],
    toPark:[point(exit.u,lane),turn,ramp],
    turningOntoLeg:a=>Math.abs(diff(heading+(a.phase==="base"?180:0),a.hdg))<75,
    // Finish the turn and roll out on the extended runway centerline
    // before a pilot, the map or the Help sheet says "on final".
    baseFrom(p,short=false){
      const roll=.15*nm,arc=.122*nm;
      const u=Math.max(short?end+.33*nm+roll:corner+.07*nm,p.u+.18*nm);
      const r=Math.min(.36*nm,u-p.u);
      const startFt=short?735:840;
      const finalFt=glide(u-roll),baseFt=Math.min(startFt,finalFt+140);
      return [
        ...quarter((sin,bend,t)=>point(u-r+r*sin,down-side*r*bend,mix(p.ft,startFt,t))),
        point(u,center+side*arc,baseFt),
        ...quarter((sin,bend,t)=>point(u-arc*bend,center+side*arc*(1-sin),mix(baseFt,glide(u-arc),t))),
        point(u-roll,center,finalFt)
      ];
    },
    finalFrom(p,low=false){
      const height=low?90:0;
      const path=[point(p.u,center,Math.max(height,glide(p.u))),
        point(end,center,Math.max(height,50)),point(touch,center,height)];
      // A change of intentions on short final must never reverse the
      // airplane or command a climb back to a passed reporting point.
      return path.filter(q=>q.u<p.u||q.u===p.u&&Math.abs(p.v-center)>1);
    },
    climb:[point(-45,center),climbOut],
    crossFrom(p,wide=false){
      const r=wide?60:.18*nm;
      return [
        ...quarter((sin,bend,t)=>point(p.u-r*sin,center+side*r*bend,mix(p.ft,Math.max(p.ft,835),t))),
        point(p.u-r,down-side*(wide?60:.16*nm),Math.max(p.ft,975))
      ];
    },
    join:[point(baseUp,down,1000),point(-45,down,1000)],
    // A reciprocal departure swings well clear of the pattern. A longer
    // route takes longer to fly, at the same speed as the off-frequency leg.
    outboundSeconds(start,route,minimum){
      let length=0;
      for(const p of route){
        length+=Math.hypot(p.u-start.u,p.v-start.v);
        start=p;
      }
      return Math.max(minimum,length*7.5/nm);
    },
    flyOut(name){
      const dir={north:0,northeast:45,east:90,southeast:135,south:180,southwest:225,west:270,northwest:315}[name]??heading;
      const delta=diff(heading,dir);
      const start=point(-end-.97*nm,center,1000),path=[start];
      // Clear the pattern before turning back on a reciprocal course.
      // A full Delta radius of crosswind would send southbound traffic
      // several miles southwest before it ever turned south.
      if(Math.abs(delta)>95){
        const offset=1.6*nm;
        path.push(point(start.u-.42*nm,center-Math.sign(delta)*offset,1420));
      }
      // Project the outbound leg from its actual turn point in compass
      // coordinates. World z increases southward. The towered leg ends
      // clear of the Delta, well before the next cross-country segment.
      const turn=path.at(-1);
      const unit=local(Math.sin(dir*rad),-Math.cos(dir*rad),0);
      const along=turn.u*unit.u+(turn.v-center)*unit.v;
      const length=field.delta?(field.delta.radius+.85)*nm-Math.min(0,along):4*nm;
      path.push(point(turn.u+unit.u*length,turn.v+unit.v*length,localDepartureFt));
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
export function curve(points){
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
  return {length,at,points:list};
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
    // Do not project the last bit of bank back off a centerline that
    // the aircraft just intercepted. The final path is already tangent.
    const aligned=phase==="final"&&Math.abs(pos.v-this.w.frame.center)<.01;
    if(inFlight&&route.length&&!aligned){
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
    this.track.distance=d;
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
