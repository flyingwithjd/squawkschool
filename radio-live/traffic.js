import {quietEntry} from "./quiet-entry.js?v=54a36a9c61";
import {slowExit} from "./tower-go.js?v=54a36a9c61";
import {offerLateDeparture,mayMisjudgeFinal} from "./ctaf-final.js?v=54a36a9c61";
import {leaveMetroStand} from "./visitor-ground.js?v=54a36a9c61";
// Visitors use the same runway and traffic clock as the student. Their
// first call, readback and flight path refer to the same intent.
import {LocalTraffic,runwayBlock} from "../radio/js/frequency-traffic.js?v=54a36a9c61";
import {turnSide} from "../radio/js/frequency-pilot.js?v=54a36a9c61";
import {curve,point} from "../radio/js/frequency-motion.js?v=54a36a9c61";
import {sharesRoad,parkingRoad} from "./ground-routes.js?v=54a36a9c61";
import {askForSpace,readPilotQuestion} from "./advisory.js?v=54a36a9c61";
import {closeSector} from "./ctaf-lines.js?v=54a36a9c61";
import {sector} from "./routes.js?v=54a36a9c61";
import {positionLine} from "./transmission.js?v=54a36a9c61";
import {vectorSpeed} from "./radar.js?v=54a36a9c61";
import {draw} from "./channel.js?v=54a36a9c61";

const visibleAfterExit=55,transitSpeed=11/90;

// A visitor calling from six miles can be circling while the tower
// finishes a long exchange. Don't place that airplane on top of a
// departure turning through the entry at the same altitude. This is
// a scheduling margin for the simulation, not an ATC separation rule.
function inboundBusy(w,entry){
  const {own,frame:f}=w;
  for(const a of [own,...w.planes.values(),...w.traffic.offFrequency.values()]){
    // During takeoff the next turn depends on a clearance and its
    // readback. If it will go through the entry side of the circuit,
    // wait for the actual outbound track before introducing the arrival.
    const going=["entering","rolling","climb"].includes(a.phase)||
      a.id===w.slot&&["hold","lined","ready"].includes(a.phase);
    if(going&&f.range(a.p)<7){
      const direction=a===own?w.depart:a.closed?null:a.direction;
      if(direction&&turnSide(w,direction)===w.field.side)return true;
    }
    if(!a.track||!["outbound","initialClimb","vectors","leaving"].includes(a.phase))continue;
    const {path,distance=0,seconds}=a.track;
    const last=Math.min(path.length,distance+70*path.length/seconds);
    for(let d=distance;d<=last;d+=.2*f.nm){
      const p=path.at(d);
      if(Math.abs(p.ft-entry.ft)<350&&Math.hypot(p.u-entry.u,p.v-entry.v)<1.25*f.nm)return true;
    }
  }
  return false;
}

export class Visitors extends LocalTraffic{
  constructor(w){
    super(w);
    this.nextRadar=0;
    this.offFrequency=new Map();
    // A delayed request is still valid while the pilot is parked. A
    // busy channel must never make a waiting airplane disappear.
    this.rampLife=Infinity;
    // Allow for a full registration, parallel runway and direction in
    // both halves of the exchange at the slowest normal voice speed.
    this.departureBuffer=w.field.tower?65:52;
    this.visits=new Map();
  }
  // A tail that went to parking must taxi out before it can call
  // inbound again. A flight that left the area must fly back and land
  // before it can call from the ramp. This also applies off frequency.
  canVisit(actor,fromRamp=false){
    if(!this.available(actor))return false;
    const last=this.visits.get(actor.id);
    return !last||last.parked===fromRamp&&last.ready<=this.w.now;
  }
  spawn(actor,p,phase){
    this.offFrequency.delete(actor.id);
    const a=super.spawn(actor,p,phase);
    a.appeared=this.w.now;
    a.visit=(this.visits.get(a.id)?.count||0)+1;
    a.circuits=0;
    if(!this.w.field.tower&&phase==="arriving"&&this.choice(a,"inboundTouch")<.29)a.touch=true;
    this.visits.set(a.id,{count:a.visit});
    return a;
  }
  leave(a,nextVisit=true){
    const w=this.w;
    if(w.planes.get(a.id)!==a)return;
    // Retire the radio actor on schedule. An airplane changing frequency
    // stays visible and can still avoid approaching traffic. This leg has no runway,
    // sequencing or radio privileges and never depends on the camera.
    const airborne=a.p.ft>5;
    if(a.visit)this.visits.set(a.id,{
      count:a.visit,parked:!airborne,ready:w.now+(airborne?106:76),
      stand:w.field.tower&&a.phase==="parking"?{...a.p,hdg:(a.hdg+180)%360}:null,
      north:w.frame.relative(a.p).z<0
    });
    super.leave(a,nextVisit&&airborne);
    if(!airborne)return;
    const theta=(a.hdg-w.frame.angle)*Math.PI/180;
    const duration=visibleAfterExit;
    const speed=a.phase==="outbound"||a.phase==="departStrip"?a.followSpeed??w.frame.outboundSpeed:
      w.frame.nm*(a.phase==="radarTransit"?8.4/90:transitSpeed);
    const distance=duration*speed;
    const end=point(a.p.u+distance*Math.sin(theta),a.p.v-distance*Math.cos(theta),a.p.ft);
    this.offFrequency.set(a.id,a);
    a.exitSpeed=speed;
    a.lastCourse=w.own.track;
    const offset=this.exitOffset(a,duration);
    if(offset)a.turnUntil=w.now+6;
    a.move("leaving",offset??[end],duration,()=>{
      this.offFrequency.delete(a.id);
      w.changed();
    });
  }
  choice(a,topic){
    return draw(this.w,a.id+"-"+topic,a.visit);
  }
  // An arrival on an extended final can already be talking to Approach
  // as we enter the pattern. Bring it in from outside the airport,
  // then use the regular one-mile report, slot and landing checks.
  straightArrival(){
    const w=this.w,f=w.frame,p=w.own;
    const climbing=p.phase==="climb";
    if(w.goReported||w.transition||w.upwind||(climbing?w.depart!=="closed":w.entry?.straight))return;
    // A quiet airport often has the entire final clear. In a busy
    // circuit, more candidates are ruled out by the traffic ahead.
    const gap=climbing ? (w.field.metro ? .26 : w.start==="hold" ? .66 : .45) : .4;
    if(draw(w,"arrival-stream",w.laps)<gap)return;
    if([...w.planes.values()].some(a=>["straightIn","around","crosswind","joiningDownwind"].includes(a.phase)||
       a.phase==="downwind"&&(a.extend||a.remaining>19)||
       ["base","final"].includes(a.phase)&&(a.balk||a.touch)))return;
    const actor=w.fleet.find(b=>this.canVisit(b)&&!this.holdForTransit(b));
    if(!actor)return;
    const outer=point(f.end+5.5*f.nm,f.center,1800);
    if(inboundBusy(w,outer))return;
    const a=this.spawn(actor,outer,"straightIn");
    // Vary the spacing before the visitor checks in. No adjustments
    // once airborne, even when the student takes longer to arrive.
    const seconds=(climbing?63:103)-this.choice(a,"spacing")*5;
    const mile=point(f.end+f.nm,f.center,365);
    const last=55+this.choice(a,"mile-final")*6;
    a.longArrival=true;
    a.move("straightIn",[mile],seconds,()=>{
      // Reserve only an available runway. If another aircraft is
      // using it, approach() waits for that aircraft to vacate.
      if(!runwayBlock(w,a))w.slot=a.id;
      this.final(a,last,true);
    });
  }
  // A pilot beginning a taxi now may reach the hold point after
  // our base call. Existing traffic and actual radio timing decide.
  patternDeparture(){
    const w=this.w;
    if(w.lastGoAround===(w.finalCount||0)||w.density==="quiet"&&w.planes.size>=2||
       draw(w,"departure-on-final",w.finalCount||0)>.4)return;
    if([...w.planes.values()].some(a=>["ramp","taxi","runup","joining","hold","ready","parking","clear"].includes(a.phase)))return;
    const actor=w.fleet.find(b=>this.canVisit(b,true));
    if(actor)this.fromRamp(actor,true);
  }
  waitForDeparture(actor,closed,delay,plane){
    const w=this.w;
    if(!plane&&(!this.canVisit(actor,true)||w.passengers?.departureAhead()))return;
    // A pilot already holding will hear the student's base report and
    // yield. Sometimes the departure is still at the ramp when we join
    // downwind. Let the regular taxi, run-up and spacing checks play out.
    if(!plane&&this.freeArrival&&w.now===0&&draw(w,"departure-on-final",0)<.3){
      // Listen mode places the observer after the traffic is initialized.
      w.after(0,()=>{
        if(w.own.phase==="observer")super.waitForDeparture(actor,closed,delay-w.now);
        else this.fromRamp(actor);
      });
      return;
    }
    // A spoken clearance can reserve the last leg well before the
    // student's airplane reaches it. Don't preload a second aircraft
    // there, even while the student is still copying on the ramp.
    if(!plane&&w.surfaceRoute?.joining&&w.northRamp)return;
    if(!plane&&actor&&w.field.tower&&w.start==="ramp"&&w.now<15&&
       ![...w.planes.values()].some(b=>["ramp","taxi","runup","joining"].includes(b.phase))&&
       draw(w,"early-visitor")<.64&&!w.planes.has(actor.id)&&w.own.phase!=="taxi"&&
       !["bay","via","taxiLimit","first","limit"].includes(w.need)&&!w.pending&&!w.taxiPlan){
      const a=this.spawn(actor,{...w.frame.bayPath[24],hdg:(w.frame.angle+90)%360},"runup");
      a.closed=closed;
      this.atRunup(a);
      return;
    }
    super.waitForDeparture(actor,closed,delay,plane);
    const a=w.planes.get(actor?.id);
    if(a&&w.field.tower&&!a.closed){
      const x=this.choice(a,"course");
      a.direction=x<.32?"north":x<.64?"south":"straight";
    }
  }
  crossField(actor){
    const w=this.w;
    if(!this.canVisit(actor))return;
    if(w.transition||w.own.phase==="transition"){
      w.after(32,()=>this.crossField(actor));
      return;
    }
    // Return from the side of the field where this pilot last left.
    // An airplane released by Tower can still be outbound through
    // the next pilot's six-mile reporting point at 2,500 ft.
    const north=!!this.visits.get(actor.id)?.north;
    if([...this.offFrequency.values()].some(a=>a.southbound===!north&&w.frame.range(a.p)<7.5)||
       this.transitBusy(north)){
      w.after(12,()=>this.crossField(actor));
      return;
    }
    super.crossField(actor,north);
  }
  // Follow the planned turn rather than extending the current heading.
  // On a long return the turn ends before the separate leg back to
  // the ten-mile check-in. Include that leg even before it starts.
  crossingTrack(t){
    const {own,frame:f}=this.w,track=own.track;
    if(!track)return own.p;
    const p=track.path.at((track.distance||0)+t*track.path.length/track.seconds);
    if(t<=own.remaining||own.phase!=="returning")return p;
    const d=f.range(p);
    if(d<=10.45)return p;
    const {x,z}=f.relative(p),ratio=Math.max(10,d-(t-own.remaining)/9)/d;
    return f.fromField(x*ratio,z*ratio,p.ft);
  }
  transitBusy(north){
    const {frame:f}=this.w;
    // Test the six-mile orbit and the corridor through midfield on the
    // accelerated exercise clock (roughly five seconds per mile). The
    // buffers here are for scheduling simulated traffic.
    for(let t=0;t<=90;t+=2){
      const p=this.crossingTrack(t);
      if(Math.abs(p.ft-2500)>300)continue;
      const {x,z}=f.relative(p),along=(north?-z:z)/f.nm;
      // The request may wait in an orbit east of the six-mile point.
      // Airplanes clear of the corridor by the earliest possible
      // midfield crossing shouldn't hold up another transit.
      if(along>7.2||along < -6.5)continue;
      if(along>4.4&&x>-.8*f.nm&&x<1.4*f.nm)return true;
      if(Math.abs(x)<.8*f.nm&&t>=(5-along)*5)return true;
    }
    return false;
  }
  // The return arc can cross a transit outside the Delta while the
  // pilot is still waiting for a frequency change. Keep both routes
  // intact. Allow a slower arc if it gives the transit room to pass.
  spaceTransit(a){
    const {frame:f,own}=this.w;
    if(a.phase!=="overhead"||!a.track||!own.track||a.lastCourse===own.track||!f.outside(a.p))return;
    const {path,seconds}=a.track;
    if(f.range(path.at(path.length))<f.delta.radius+1)return;
    const sign=a.southbound?1:-1,start=sign*f.relative(a.p).z;
    const before=path.length/seconds,after=f.nm*transitSpeed;
    let nearest=0,delay=1;
    for(const factor of [1,1.2,1.4,1.6,2,3,4]){
      let separation=Infinity;
      for(let t=.5;t<=Math.min(visibleAfterExit,own.remaining*factor);t+=.5){
        const {x,z}=f.relative(this.crossingTrack(t/factor));
        // Release can happen anywhere in this interval. Check both
        // exercise speeds and every possible handoff between them.
        const along=sign*z-start;
        const gap=Math.max(0,before*t-along,along-after*t);
        separation=Math.min(separation,Math.hypot(x,gap));
      }
      if(separation>nearest){nearest=separation;delay=factor;}
      if(nearest>=.85*f.nm)break;
    }
    if(delay>1){
      const {path,distance,onArrival}=own.track;
      own.move("reposition",path.points.filter(p=>p.d>distance),own.remaining*delay,onArrival);
    }
    a.lastCourse=own.track;
  }
  // A later return clearance can put the student head-on with an
  // aircraft already released by Tower. Leave the radio exchange and
  // midfield track intact. Only offset the visible leg if it converges.
  exitOffset(a,seconds){
    const {frame:f,own}=this.w,margin=.8*f.nm;
    const speed=a.exitSpeed,heading=(a.hdg-f.angle)*Math.PI/180;
    // The inbound leg after a slow reversal can be substantially faster
    // than the current turn. Check the whole projected path.
    if(!own.track||seconds<2)return;
    const course=side=>{
      let {u,v,ft}=a.p,nearest=Infinity;
      const route=[];
      for(let t=1;t<=Math.ceil(seconds);t++){
        // Roll out on the new course after six seconds at 3 degrees/s.
        const theta=heading+side*Math.min(t-1,6)*Math.PI/60;
        const distance=speed*Math.min(1,seconds-t+1);
        u+=distance*Math.sin(theta);v-=distance*Math.cos(theta);
        if(t<=6||t>=seconds)route.push(point(u,v,ft));
        const p=this.crossingTrack(Math.min(t,seconds));
        if(Math.abs(p.ft-ft)<=300)nearest=Math.min(nearest,Math.hypot(p.u-u,p.v-v));
      }
      return {route,nearest};
    };
    const straight=course(0);
    if(straight.nearest>=margin)return;
    const right=course(1);
    if(right.nearest>=margin)return right.route;
    // A crossing airplane may be on our right. Don't turn toward it.
    const left=course(-1);
    const safer=right.nearest>=left.nearest?right:left;
    if(safer.nearest>straight.nearest+.01*f.nm)return safer.route;
  }
  // An inbound visitor calls outside the Delta before it joins the
  // pattern. The 45 is relative to the active runway. Hold outside if
  // the channel is busy and finish a spacing turn before rolling in.
  inboundCall(actor){
    const w=this.w,f=w.frame,nm=f.nm,s=nm*Math.SQRT1_2;
    const at=(along,across=0,alt=2000)=>point(-.12*nm-(along+across)*s,f.down+f.side*(along-across)*s,alt);
    // The 45 joins the active *runway*, but six miles is measured
    // from the airport. Adjust for the offset between the two centers.
    const offset=6-f.range(at(6));
    if(inboundBusy(w,at(5.92+offset))){
      w.after(12,()=>this.arrive(actor));
      return;
    }
    const a=this.spawn(actor,at(6.32+offset),"arriving");
    a.joinedPattern=false;
    let cleared=false,turning=false;
    const proceed=()=>{
      a.joinedPattern=true;
      let seconds=43+f.range(a.p)*4;
      // After a long wait outside, the student may already be ahead
      // on the same entry. Follow that flight instead of catching it
      // before midfield. Tie the sequence to this particular arrival.
      const lead=w.own;
      if(lead.phase==="entry"||lead.phase==="approaching"&&f.range(lead.p)<6){
        a.followsEntry=w.entry;
        seconds=Math.max(seconds,lead.remaining+(w.entry?.toMidfield??0)+28);
      }
      a.move("arriving",[at(2.4,0,1200),at(1.5,0,1000),at(0,0,1000),point(-.06*nm,f.down,1000)],
        seconds,()=>this.downwind(a));
    };
    const circle=gate=>{
      turning=true;
      const loop=Array.from({length:64},(_,i)=>{
        const t=(i+1)*Math.PI/32;
        return at(gate-.24*Math.sin(t),.24*(1-Math.cos(t)));
      });
      a.move("arriving",loop,61,()=>cleared?proceed():circle(gate));
    };
    const drift=gate=>a.move("arriving",[at(gate)],Math.hypot(a.p.u-at(gate).u,a.p.v-at(gate).v)*42/nm,()=>circle(gate));
    drift(5.98+offset);
    this.exchange(a,"Tower","inbound"+w.weather.atisWord,"joinPattern","joinPattern",{
      valid:()=>a.phase==="arriving",priority:3,life:Infinity,
      requestBegin:()=>{if(!turning)drift(5.36+offset);},
      end:()=>{cleared=true;if(!turning)proceed();}
    });
    return a;
  }
  arrive(actor){
    const w=this.w;
    if(!this.canVisit(actor))return;
    // Leave a gap for a departure with a student queued behind it.
    // Check the actual parallel taxiway and entry for this runway,
    // including the last leg already cleared up to the hold point.
    // Only delay visitors that haven't appeared or checked in yet.
    const r=w.surfaceRoute,ops=w.field.ops;
    const queue=w.own.phase==="runup"||w.northRamp&&r&&r.kind!=="home"&&
      (w.taxiPlan?.needsBay||r.joining||r.crossed.length>0||
       r.legs.slice(r.at,r.at+3).some(l=>l.letter===ops.via||l.letter===ops.entry));
    if(w.passengers?.queued||w.field.metro&&[...w.planes.values()].some(b=>b.phase==="ready"||
        b.phase==="hold"&&(b.age>30||queue)||queue&&["ramp","taxi","joining","runup"].includes(b.phase))){
      w.after(12,()=>this.arrive(actor));
      return;
    }
    super.arrive(actor);
    const a=w.planes.get(actor.id);
    if(!a||w.field.tower||a.quietEntry)return;
    this.closerCall(a);
    if(!w.free||a.touch||this.choice(a,"merge-check")>.62)return;
    // A pilot approaching on the 45 can ask the aircraft already in
    // the pattern for a position. Don't issue a clearance on CTAF.
    const valid=()=>w.planes.get(a.id)===a&&a.phase==="arriving"&&a.remaining>9&&
      w.own.phase==="downwind"&&w.own.remaining>10&&w.reported&&w.need==="listen"&&!w.question;
    w.after(9,()=>{
      if(!valid())return;
      this.offer(a,"","spacingCheck",{priority:3,life:5,valid,end:()=>{
        if(valid())w.questionFrom(a,"downwind","merge");
      }});
    });
  }
  closerCall(a){
    const w=this.w,bearing=closeSector(w.field);
    if(!bearing||w.density!=="busy"||this.quietEntry||this.choice(a,"close-45")>.65)return;
    // One optional update on a long 45. Skip it if this pilot has
    // already coordinated spacing, the first call was missed, or a
    // student or aircraft on short final needs the frequency.
    const valid=()=>{
      if(w.planes.get(a.id)!==a||a.phase!=="arriving"||a.remaining<12||
        w.tuned!=="ctaf"||w.air.busy||w.quiet<2.5||w.need!=="listen"||w.pending||w.question||w.repair||
        w.own.phase!=="observer"&&(!w.own.track||w.own.remaining<16||["base","final","rollout"].includes(w.own.phase))||
        [...w.planes.values()].some(b=>b.phase==="final"&&b.remaining<14||b.phase==="rollout"&&b.remaining<8))return false;
      const last=w.air.received.findLast(q=>q.actor===a.id);
      return last&&!last.cut&&!last.offset&&last.time>=a.appeared&&last.time<=w.now-15&&
        /\.inbound(?:V|Touch)?$/.test(last.key)&&sector(w,a)===bearing&&Math.abs(w.frame.range(a.p)-1)<.3;
    };
    const check=()=>{
      if(valid())this.offer(a,"","close45",{priority:1,life:1,valid});
      else if(w.planes.get(a.id)===a&&a.phase==="arriving"&&a.remaining>12)w.after(1,check);
    };
    w.after(18,check);
  }
  // A student listening on the ramp leaves the visitor driveway free.
  // Start a real departure only while no clearance or request is pending.
  // Once the pilot calls, the normal Ground and runway queues apply even
  // if the student changes frequency or starts a flight mid-exchange.
  taxiWhileParked(planes){
    const w=this.w;
    if(!w.free||!w.field.tower||w.own.phase!=="ramp"||w.need!=="ramp"||w.own.age<300||
       w.pending||w.air.keyed||w.taxiPlan||w.surfaceRoute||w.runway||w.slot||w.stripTraffic)return false;
    if(w.field.metro&&!w.northRamp)return false;
    // At Summit a crew on the far-side apron is on a physically
    // separate taxiway. A parked jet there needn't block a visitor
    // leaving another apron, even during the opening rush.
    const independent=w.field.metro&&!["32L","32R"].includes(w.field.rw);
    if(planes.some(a=>a.p.ft<1&&(!independent||!a.gate)||["base","final"].includes(a.phase)))return false;
    const parked=w.fleet.filter(a=>this.visits.get(a.id)?.stand&&this.canVisit(a,true));
    const readyAt=a=>this.visits.get(a.id).ready;
    const actor=parked.sort((a,b)=>readyAt(a)-readyAt(b))[0];
    return actor?this.fromStand(actor):false;
  }
  fromStand(actor){
    const w=this.w,f=w.frame,stand=this.visits.get(actor.id).stand;
    if(w.passengers?.roadBusy())return false;
    if(w.field.metro&&!["32L","32R"].includes(w.field.rw))
      return leaveMetroStand(this,actor,stand);
    // Reverse the visitor driveway to the taxiway. At Summit's east
    // terminal the outbound lead runs through the apron to Tango.
    const driveway=w.field.metro&&w.field.rw==="32R"?
      [f.visitorPark.at(-2),f.ramp,f.turn]:f.visitorPark.slice(1,-1).reverse();
    const a=this.spawn(actor,stand,"ramp");
    a.fromStand=true;
    a.closed=this.choice(a,"pattern")<.38;
    this.exchange(a,"Ground","taxi","runup","runup",{
      valid:()=>a.phase==="ramp",life:Infinity,
      end:()=>a.move("taxi",[...driveway,...f.bayPath.slice(0,25)],38,()=>this.atRunup(a),"brake")
    });
    return true;
  }
  fromRamp(actor){
    const w=this.w;
    if(!this.canVisit(actor,true)||w.passengers?.roadBusy())return;
    // A departure from a stand shares the inbound driveway. Avoid
    // blocking the exit in a tight pair of full-stop landings.
    if(this.visits.get(actor.id)?.stand&&w.field.tower&&[...w.planes.values()].some(a=>
       a.longArrival&&(a.phase==="final"&&a.remaining<53||a.phase==="clear"))){
      w.after(18,()=>this.fromRamp(actor));return;
    }
    if(w.own.phase==="runup"||w.own.phase==="rollout"||w.own.phase==="final"&&w.own.remaining<27||
      [...w.planes.values()].some(p=>p.phase==="rollout"||p.phase==="final"&&p.remaining<18)){
      w.after(18,()=>this.fromRamp(actor));return;
    }
    if(this.visits.get(actor.id)?.stand){
      // Replenishment also runs after the student leaves the apron.
      // Never fall back to spawning a parked tail on another apron.
      if(["ramp","taxi","hold","ready","junction","clear","parking","joining","entering","lined"].includes(w.own.phase)||
          [...w.planes.values()].some(a=>!a.gate&&a.p.ft<1))return;
      this.fromStand(actor);
      return;
    }
    super.fromRamp(actor);
  }
  bayExitOpen(){
    const {w}=this,r=w.surfaceRoute;
    if(w.passengers?.departureAhead())return false;
    if(!w.northRamp||r?.kind!=="home")return super.bayExitOpen();
    // A pilot taxiing to parking may be several intersections away
    // from the run-up bay. Check the actual route, including upcoming
    // turns, so starting a taxi on Bravo during a Ground readback
    // cannot strand an aircraft already cleared out of a distant bay.
    const f=w.frame;
    return !sharesRoad(w,[...f.bayPath.slice(24),...f.toHold],r.legs.length);
  }
  atRunup(a){
    const w=this.w,p=w.own;
    // Cold engines and checklists vary. Set the run-up time once,
    // before the pilot leaves the bay or announces ready to depart.
    // Never delay a pilot at the hold line or undo an offer to wait.
    let duration=13;
    if(w.free&&!w.field.tower&&!w.hadRunwayConflict&&!a.closed&&
       draw(w,"departure-on-final",w.finalCount||0)<.24){
      const untilBase={downwind:0,entry:52,joiningDownwind:52,crosswind:81,climb:102}[p.phase];
      if(untilBase!=null)duration=Math.min(118,Math.max(13,p.remaining+untilBase+3+this.choice(a,"checks")*13));
    }
    super.atRunup(a,duration);
    if(!this.w.field.tower&&this.choice(a,"pad")<.57)
      this.offer(a,"","runup",{valid:()=>a.phase==="runup",life:8});
  }
  waitToPark(a){
    const w=this.w;
    // A delayed Ground exchange can still leave the departing visitor
    // in the shared driveway. Keep the arrival at its runway exit.
    if([...w.planes.values()].some(b=>b.fromStand&&["ramp","taxi"].includes(b.phase)))return true;
    if(!w.field.metro)return false;
    // A student waiting at the next runway can still be directly in
    // front of the driveway. Delay the call until the pavement is clear.
    if(w.northRamp&&sharesRoad(w,parkingRoad(w.frame,a)))return true;
    if(a.golf){
      if(!w.northRamp&&(w.own.phase==="clear"&&w.taxiPlan?.back||
          w.own.phase==="taxi"&&w.own.p.u<w.frame.golf.u+20))return true;
      a.golfToRamp=true;
    }
    a.parkingAssigned=true;
    return false;
  }
  exchange(a,station,pilot,controller,response,options={}){
    // Let aircraft at runway exits get onto Bravo before
    // entertaining another fresh taxi request. A go-around supersedes
    // a landing readback and needs the same priority as that readback.
    if(this.w.field.metro){
      if(station==="Ground"&&pilot==="clear"){
        options={...options,priority:5};
        if(a.golf){
          pilot="clearGolf";
          if(this.w.field.rw==="32R")controller=response="parkGolf";
        }
      }
      if(a.golf&&station==="Tower"&&controller==="clear")controller=response="golf";
      if(station==="Tower"&&pilot==="downwind")options={...options,priority:4};
      if(station==="Tower"&&controller==="extend"&&!pilot)options={...options,priority:5};
      if(station==="Tower"&&pilot==="around")options={...options,priority:8,delay:0};
    }
    if(station==="Ground"&&controller==="mike"){
      controller=response="bayExit";
      // Give a pilot who has completed the run-up the same place
      // in the queue as a departure requesting taxi from another ramp.
      if(this.w.field.metro)options={...options,priority:3};
    }
    if(station==="Ground"&&pilot==="taxi"&&this.choice(a,"ask")<.46){
      return super.exchange(a,station,"location","askRunup","needRunup",{...options,
        // “Affirmative, we need a run-up” is still part of the
        // original request. Ground owes that pilot a taxi instruction.
        end:()=>super.exchange(a,station,null,controller,response,{...options,priority:7,life:Infinity})});
    }
    if(station==="Tower"){
      if(a.southbound&&controller==="enter"){pilot="fromNorth";controller="enterSouth";}
      if(!a.closed&&["north","south"].includes(a.direction)){
        if(pilot==="ready")pilot=a.direction+"Ready";
        if(controller==="takeoff"){controller=a.direction;response=a.direction+"Read";}
      }
      if(a.touch){
        if(pilot==="downwind")pilot="touchDown";
        if(controller==="turn")controller=response="turnTouch";
        if(controller==="land")controller=response="touch";
      }
    }
    return super.exchange(a,station,pilot,controller,response,options);
  }
  offer(a,side,key,options={}){
    const w=this.w;
    if(!w.field.tower&&quietEntry(w,a,key,options))return;
    if(w.field.metro&&side==="toTower"&&key==="base")options={...options,priority:5};
    if(!w.field.tower){
      if(key==="transit")key=a.southbound?"fromNorth":"fromSouth";
      if(a.southbound){
        if(key==="overhead")key="midfieldSouth";
        if(key==="out")key="outSouth";
      }
      if(key==="depart"&&a.spacingUntil>w.now)key="thanks";
      if(key==="extend"&&a.extend&&!a.touch&&a.p.u<=0&&this.choice(a,"behind")<.45)key="followDownwind";
      if(a.touch){
        if(key==="inbound")key="inboundTouch";
        if(key==="downwind")key=this.choice(a,"wording")<.52?"touchDownwind":"touchIntent";
        if(["base","spacing"].includes(key))key="touchBase";
        if(key==="final")key="touchFinal";
        if(key==="short")key="shortTouch";
        if(key==="mile")key="mileTouch";
      }else if(key==="base"&&this.choice(a,"base")<.4)key="landingAgain";
      if(key==="short"||key==="shortTouch"){
        // A busy frequency can delay the first report to short final.
        // Do not transmit another call just a few seconds later.
        const current=options.valid;
        options={...options,valid:()=>w.now-(a.lastFinal??-Infinity)>10&&(!current||current())};
      }
      if(key==="ready"){
        const final=()=>w.own.phase==="final"||[...w.planes.values()].some(b=>b.phase==="final");
        if(final()){
          // A pilot who missed the aircraft on final shouldn't say
          // "traffic in sight" immediately before rolling onto the strip.
          if(mayMisjudgeFinal(w,a))return;
          key="readyV";
          const current=options.valid;
          options={...options,valid:()=>final()&&(!current||current())};
        }
        else if(this.choice(a,"wait")<.6)key="holding";
      }
      if(key==="where"||key==="howFar"){
        // A waiting pilot can ask for a position or plan, but leave
        // time to answer before the next turn. Don't ask for the
        // same information just broadcast on this leg.
        const current=options.valid;
        const reports=key==="where"?["report","answer","plan"]:["final","answer","plan"];
        const latest=()=>w.air.received.findLast(q=>q.key==="pilot"&&reports.includes(q.act));
        const last=latest(),delay=Math.max(options.delay??.2,(last?.time??-Infinity)+10-w.now);
        options={...options,delay,valid:()=>w.own.remaining>=20&&!w.question&&
          (!current||current())&&latest()===last};
        if(key==="where"){
          // A pilot who was already holding for the report usually
          // has the landing plan. A new arrival at the hold may not.
          const listening=last&&a.since<=last.time;
          if(listening&&this.choice(a,"check-position")>(w.density==="busy"?.55:.3))return;
          if(this.choice(a,"intent")<(listening?.18:.62)){
            key="patternCheck";a.wantsPlan=true;
          }
        }
      }
      if(["where","howFar","patternCheck","spacingCheck","extendReady"].includes(key)){
        // A question prompted by the student's flight is useful only
        // when both aircraft can finish the exchange on the same leg.
        // A cut-off or unmonitored call never creates a required reply.
        const {valid,end}=options,visit=w.com?.visit;
        const tuned=()=>w.tuned==="ctaf"&&w.com?.visit===visit;
        const q=super.offer(a,side,key,{...options,
          valid:()=>tuned()&&(!valid||valid())&&w.own.remaining>seconds+10&&
            (key!=="spacingCheck"||a.remaining>seconds+9),
          end:()=>{if(tuned())end?.();}
        });
        const seconds=w.air.duration(q);
        return q;
      }
      if(key==="behind"&&a.extend)key=this.choice(a,"follow")<.5?"second":"extended";
      if(key==="wait"&&["base","final"].includes(w.own.phase)&&w.plan==="full"&&this.choice(a,"wait")<.5)key="waitingFor";
    }
    return super.offer(a,side,key,options);
  }
  downwind(a){
    // An inbound pilot keeps the landing intention announced on the 45.
    a.touch=!!a.touch||!a.circuits&&(a.closed||this.w.field.tower)&&this.choice(a,"touch")<(a.closed?.72:.34);
    a.circuits++;
    a.continued=false;
    a.lastFinal=null;
    a.nextCheck=0;
    super.downwind(a);
  }
  // A Tower-directed 360 buys time outside the traffic pattern
  // when an extended downwind would carry a visitor beyond the Delta.
  // Preserve arrival order and the existing “I’ll call your base”.
  spaceDownwind(a,resume){
    const w=this.w,f=w.frame;
    if(!w.field.tower||f.range(a.p)<2.55||a.authorized||a.readback||
       !w.air.book.has(a.id+".fromTower.spaceLeft"))return false;
    // Reserve enough room behind the aircraft for the turn and rejoin.
    // Never circle into an aircraft already using this part of downwind.
    for(const b of [w.own,...w.planes.values()]){
      if(a===b||b.p.ft<700||b.p.ft>1300||(b.p.v-f.down)*f.side<-.25*f.nm)continue;
      const d=(b.p.u-a.p.u)/f.nm;
      if(d>-1.26&&d<.89)return false;
    }
    const valid=()=>a.phase==="downwind"&&!a.authorized;
    const drift=()=>a.move("downwind",[point(a.p.u+.14*f.nm,f.down,1000)],11,drift);
    drift();
    this.exchange(a,"Tower",null,"spaceLeft","spaceLeft",{valid,life:Infinity,priority:7,end:()=>{
      const radius=.34*f.nm,start=a.p;
      const track=Array.from({length:64},(_,i)=>{
        const angle=(i+1)*Math.PI/32;
        return point(start.u+radius*Math.sin(angle),start.v+f.side*radius*(1-Math.cos(angle)),1000);
      });
      a.move("orbit",track,53,()=>{
        a.place("downwind");
        resume();
      });
    }});
    return true;
  }
  approach(a){
    const w=this.w;
    if(!w.field.tower&&!a.touch&&!a.distanceReport&&a.phase==="final"){
      const nm=(a.p.u-w.frame.end)/w.frame.nm;
      if(nm>1.75&&nm<2.15&&a.age>7&&this.choice(a,"long")<.46){
        a.distanceReport=true;
        this.offer(a,"","longFinal",{valid:()=>a.phase==="final"&&a.p.u>w.frame.end+1.5*w.frame.nm,life:4});
      }
    }
    super.approach(a);
  }
  readQuestion(w,c){return readPilotQuestion(w,c);}
  position(a){
    const w=this.w,f=w.frame;
    if(!a||w.field.tower)return false;
    // Keep the mic free through the flare. A landing aircraft can
    // answer once rolling out, never with an old distance on final.
    if(a.phase==="final"&&!a.touch&&f.finalMiles(a.p)<.04){
      if(a.remaining>6)return false;
      w.after(a.remaining+.3,()=>{
        if(w.planes.get(a.id)===a&&a.phase==="rollout")this.position(a);
      });
      return true;
    }
    if(a.phase==="clear"){
      // Use the exit announcement that will start this pilot taxiing.
      // Two copies would sound like separate runway crossings.
      const exit=w.air.queue.find(q=>q.who===a.actor&&q.instruction===a.id+".clear");
      if(exit){exit.positionReply=true;return true;}
    }
    const key=positionLine(f,a);
    if(!key)return false;
    const q=this.offer(a,"",key,{tag:"position-"+a.id,priority:5,life:7,
      valid:()=>!!positionLine(f,a),
      begin:()=>{
        // The reply also serves as this leg's self-announcement. Keep
        // any queued transmission that drives an action, e.g. taxiing.
        w.air.queue=w.air.queue.filter(call=>call.who!==a.actor||call.end||call.begin||
          !/\.(?:inbound|inboundTouch|downwind|touchDownwind|touchIntent|touchOnBase|base|landingAgain|touchBase|final|touchFinal|short|shortTouch|mileTouch|mile|longFinal|around|rolling|crosswind)$/.test(call.instruction));
        if(a.phase==="final"&&f.finalMiles(a.p)<.6)a.mile=true;
      }
    });
    q.positionReply=true;
    return true;
  }
  rollout(a){
    super.rollout(a,slowExit(this.w,a));
  }
  land(a){
    if(!a.touch)return super.land(a);
    const w=this.w,f=w.frame;
    if(runwayBlock(w,a)||w.field.tower&&!a.authorized){this.around(a);return;}
    a.touch=false;
    a.closed=true;
    a.authorized=false;
    w.runway=w.slot=a.id;
    a.move("rolling",[point(-45,f.center)],11,()=>{
      this.release(a);
      a.move("climb",[f.climbOut],12,()=>this.pattern(a));
      if(!w.field.tower)this.offer(a,"","rollingAfter",{life:8,valid:()=>a.phase==="climb"});
    });
  }
  departure(a){
    const w=this.w;
    offerLateDeparture(w,a);
    // An extended upwind is still in use even with an empty runway.
    // A straight-out visitor can catch the student waiting for Tower.
    // A turn through the circuit can also cross the long return leg.
    if(w.upwind&&!a.closed){
      const side=turnSide(w,a.direction),{own,frame:f}=w;
      if(!side&&own.phase==="climb")return;
      if(side===w.field.side&&(own.phase==="climb"||own.phase==="crosswind"||
         own.phase==="joiningDownwind"&&own.p.u<f.baseUp))return;
    }
    if(askForSpace(w,a))return;
    if(w.field.tower&&!a.windChecked&&this.choice(a,"wind")<.36&&a.nextCheck<=w.now&&
      (a.asked||w.own.phase==="observer")&&runwayBlock(w,a,true)){
      a.windChecked=true;
      this.exchange(a,"Tower","windCheck","wind"+w.info,"trafficThanks",{
        valid:()=>a.phase==="hold",life:9,requestBegin:()=>{a.nextCheck=Infinity;},
        end:()=>{a.nextCheck=w.now+2;}
      });
      a.nextCheck=w.now+13;
      return;
    }
    super.departure(a);
  }
  // A radar departure can stay on its last heading for as long as the
  // student needs. Visitors normally use a faster exercise clock. If
  // that would run down a flight on the same course, match its pace
  // instead, including after the visitor leaves the frequency.
  spaceDeparture(a,route,seconds){
    const {frame:f,own,planes,radar}=this.w;
    const turn=route.at(-2),end=route.at(-1);
    const length=Math.hypot(end.u-turn.u,end.v-turn.v);
    const u=(end.u-turn.u)/length,v=(end.v-turn.v)/length;
    let pace=f.outboundSpeed;
    for(const b of [own,...planes.values(),...this.offFrequency.values()]){
      if(!b.track||!(b.followSpeed||b===own&&radar&&["initialClimb","vectors","outbound"].includes(b.phase)))continue;
      if(b===own&&Math.min(b.p.ft,radar.altitude)>f.localDepartureFt+500)continue;
      const theta=(b.hdg-f.angle)*Math.PI/180;
      const aligned=u*Math.sin(theta)-v*Math.cos(theta);
      const du=b.p.u-turn.u,dv=b.p.v-turn.v;
      const ahead=du*u+dv*v;
      if(aligned<.98||ahead<=0||Math.abs(du*v-dv*u)>f.nm)continue;
      // The student's clock slows at the first vector, even if the
      // amended instruction is to continue on the present heading.
      const speed=aligned*(b.followSpeed??Math.min(vectorSpeed*f.nm/90,b.track.path.length/b.track.seconds));
      const gap=ahead+speed*(seconds+visibleAfterExit)-length-pace*visibleAfterExit;
      if(gap<f.nm)pace=Math.min(pace,speed);
    }
    if(pace>=f.outboundSpeed)return seconds;
    a.followSpeed=pace;
    return Math.max(seconds,curve([a.p,...route]).length/pace);
  }
  radarVisit(){
    const w=this.w,own=w.own;
    if(!w.field.tower||this.nextRadar>w.now||w.radar?.resuming)return;
    if(w.tuned!=="departure"&&!(w.station==="departure"&&w.radar?.identified))return;
    // The initial visits are already scheduled. Prefer a pilot who is
    // free for the whole transit over preempting a local departure.
    const schedules=[28,18,4,w.mix==="departing"?98:54,79,w.entry?.overhead?150:132];
    const idle=w.fleet.filter((p,i)=>this.canVisit(p)&&
      (this.visits.has(p.id)||w.now>schedules[i]||schedules[i]>w.now+84));
    if(!idle.length)return;
    const actor=idle[Math.floor(draw(w,"radarVisitor",Math.round(this.nextRadar))*idle.length)];
    this.nextRadar=w.now+83;
    // A higher flight checks in and later terminates its advisories. It
    // travels west to east, independent of the pilot's assigned heading.
    const {x,z}=w.frame.relative(own.p);
    const mile=w.frame.nm;
    const line=(z<0?-1:1)*Math.max(Math.abs(z)+3.9*mile,(w.field.delta.radius+.5)*mile);
    const a=this.spawn(actor,w.frame.fromField(x-3.67*mile,line,5500),"radarTransit");
    const valid=()=>a.phase==="radarTransit"&&w.planes.get(a.id)===a;
    const leave=()=>{
      if(!valid())return;
      const inProgress=q=>q?.who?.id===a.id||q?.target===a.id;
      if(a.readback||inProgress(w.air.active)||w.air.queue.some(inProgress)){
        const p=w.frame.world(a.p);
        a.move("radarTransit",[w.frame.local(p.x+.56*mile,p.z,5500)],6,leave);
      }else this.leave(a,false);
    };
    a.move("radarTransit",[w.frame.fromField(x+4*mile,line,5500)],82,leave);
    this.exchange(a,"Departure","level","radar","copy",{valid,delay:3,life:24});
    w.after(52,()=>{
      if(valid())this.exchange(a,"Departure","off","release","out",{valid,life:18});
    });
  }
  update(){
    super.update();
    const w=this.w;
    if(w.field.tower&&w.own.phase==="reposition")
      for(const a of w.planes.values())this.spaceTransit(a);
    for(const a of this.offFrequency.values()){
      a.update(Math.max(0,w.now-(this.lastUpdate||0)));
      // A new vector or a return request can create a conflict after
      // release. Recheck only on a course change, never restart the
      // 55-second visibility clock or interrupt an avoidance turn.
      if(!a.track||a.lastCourse===w.own.track||w.now<a.turnUntil)continue;
      a.lastCourse=w.own.track;
      const offset=this.exitOffset(a,a.remaining);
      if(offset){
        a.turnUntil=w.now+6;
        a.move("leaving",offset,a.remaining,a.track.onArrival);
      }
    }
    this.lastUpdate=this.w.now;
    this.radarVisit();
  }
}
