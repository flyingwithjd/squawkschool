// Passenger traffic shares the local runway, queue and simulated radio.
// A flight number stays with the aircraft across all three frequencies.
import {airlineLines,airlines} from "./airline-lines.js?v=3f6b64518b";
import {airlinePath} from "./airline-paths.js?v=3f6b64518b";
import {sharesRoad} from "./ground-routes.js?v=3f6b64518b";
import {draw} from "./random.js?v=3f6b64518b";
import {runwayBlock} from "../radio/js/frequency-traffic.js?v=3f6b64518b";
import {curve} from "../radio/js/frequency-motion.js?v=3f6b64518b";
import {along,dist} from "./taxi-map.js?v=3f6b64518b";

// These are windows on the accelerated exercise clock, never ATC minima.
const wakeWindow=75;
const onApproach=a=>["straightIn","base","final"].includes(a.phase);
const aTurn=a=>["climb","initialClimb","crosswind","around","low"].includes(a.phase);
const atThreshold=a=>["hold","ready","entering","lined","rolling"].includes(a.phase);
const people=w=>[w.own,...w.planes.values()];
const alive=t=>t.w.planes.get(t.a.id)===t.a;
const onGround=a=>a.p.ft<2&&a.phase!=="observer"&&a.phase!=="jetParked";
const active=t=>t.a.phase!=="jetParked"&&t.a.phase!=="jetAway";

export class PassengerTraffic{
  constructor(w){
    this.w=w;
    this.movements=new Map();
    this.trips=new Map();
    this.routes=[w.field.rw,w.field.parallel.rw].map(rw=>airlinePath(w,rw));
    this.available=airlines.filter(a=>w.field.metro||a.model==="regional")
      .map(a=>w.field.cast?{...a,voice:w.field.cast.jets[a.id]}:a);
    this.first=draw(w,"first-operator")<.55?0:1;
    this.served=0;this.serial=0;this.due=1+draw(w,"first-service")*7;
    this.nextCheck=0;
  }
  record(t,move){
    const {w}=this;
    this.movements.set(t.path.rw,{rw:t.path.rw,model:t.a.actor.model,call:t.a.actor.call,at:w.now,move});
  }
  recent(rw){
    const e=this.movements.get(rw);
    return e&&this.w.now>=e.at&&this.w.now-e.at<wakeWindow?e:null;
  }
  tick(){
    const w=this.w;
    if(w.now<this.nextCheck||w.incursion||w.done)return;
    this.nextCheck=w.now+.29;
    for(const [id,t] of this.trips){
      if(alive(t))t.tick();
      else this.trips.delete(id);
    }
    if(w.now>=this.due){
      this.due=w.now+6;
      this.schedule();
    }
  }
  schedule(){
    const w=this.w,index=this.serial,big=w.field.metro;
    const flying=[...this.trips.values()].filter(active);
    if(this.queued)return;
    if(flying.length>=(big?2:1))return;
    const types=big&&((index+this.first)%2)?["b738","regional"]:["regional","b738"];
    const actor=this.available.filter(a=>!w.planes.has(a.id)&&!w.traffic.offFrequency.has(a.id)&&
        (!w.traffic.visits.has(a.id)||w.traffic.visits.get(a.id).ready<=w.now))
      .sort((a,b)=>types.indexOf(a.model)-types.indexOf(b.model)||
        (w.traffic.visits.get(a.id)?.count||0)-(w.traffic.visits.get(b.id)?.count||0)||
        draw(w,a.id,index)-draw(w,b.id,index))[0];
    if(!actor)return;
    // A crew holding at the departure end need not block an arrival
    // vacating at the far end. An actual reservation still blocks it.
    const blocked=(rw,arrival)=>[...w.planes.values()].some(a=>a.gate?.rw===rw&&a.p.ft<250&&
      (!arrival||a.trip||!["atStrip","apron","toStrip"].includes(a.phase)));
    const order=draw(w,"airline-strip",index)<.65?[0,1]:[1,0];
    const preferArrival=draw(w,"arrival-service",index)<Math.max(.08,Math.min(.91,.5-.19*this.served));
    // Hold a planned inbound outside the scene for an opening instead
    // of replacing every arrival during the rush with a new departure.
    if(this.staging==null)this.staging=w.now;
    const grace=index===0?5:Math.min(90,23+14*Math.abs(this.served));
    const options=w.now-this.staging<grace?[preferArrival]:[preferArrival,!preferArrival];
    for(const arrival of options){
      for(const i of order){
        const path=this.routes[i];
        if(blocked(path.rw,arrival)||flying.some(t=>t.path===path))continue;
        const t=new Trip(this,actor,path,i===1);
        if(!t.fits(arrival))continue;
        t.start(arrival);
        this.trips.set(actor.id,t);
        this.served+=arrival?1:-1;
        this.serial++;this.staging=null;
        this.due=w.now+(big?(index?89:53):175)+draw(w,"airline-interval",index)*(big?38:78);
        return;
      }
    }
  }
  // A hold point is a single slot. A light aircraft starting on the
  // ramp can reach it before the jet finishes a delayed readback.
  departureAhead(rw=this.w.field.rw){
    return [...this.trips.values()].some(t=>t.path.rw===rw&&
      ["jetGate","jetTaxi","jetHold","jetTurn"].includes(t.a.phase));
  }
  roadBusy(){
    return this.departureAhead()||[...this.trips.values()].some(t=>!t.parallel&&
      ["jetApproach","jetRollout","jetExit","jetClear","jetIn"].includes(t.a.phase));
  }
  // Actual remaining tracks in the runway frame, including a release
  // that a crew has not yet finished reading back. Ground consults these
  // before releasing the student's next segment in the opposite direction.
  get roads(){
    const routes=[];
    for(const {a,path,journey} of this.trips.values()){
      if(a.phase==="jetGate")routes.push(path.taxiOut);
      else if(a.phase==="jetHold"||a.phase==="jetTurn")routes.push([a.p,path.line]);
      else if(journey){
        const d=a.track?.distance||0;
        routes.push([a.p,...journey.path.points.filter(q=>q.d>d)]);
      }else if(["jetApproach","jetExit","jetRollout","jetClear"].includes(a.phase))routes.push(path.taxiIn);
    }
    return routes;
  }
  // Make a departure gap between circuits. Never displace an aircraft
  // already turning base, a student pilot, or a protected crossing.
  get gapNeeded(){
    const w=this.w;
    if(w.incursion||w.surfaceRoute?.reserved||w.waiting||w.slot==="own"||w.runway==="own")return false;
    return [...this.trips.values()].some(t=>t.requested&&t.a.phase==="jetHold"&&
      t.a.age>(t.parallel?53:43)&&t.a.age<215);
  }
  get queued(){
    return [...this.trips.values()].some(t=>t.a.phase==="jetHold"&&t.a.age>38);
  }
}

class Trip{
  constructor(schedule,actor,path,parallel){
    Object.assign(this,{schedule,w:schedule.w,actor,path,parallel});
  }
  fits(arrival){
    const {w,path,parallel}=this;
    if(sharesRoad(w,arrival?path.taxiIn:path.taxiOut))return false;
    if(arrival){
      // Start on a real, unobstructed final. Hold the slot through the
      // approach and rollout. A go-around never deposits a wake event.
      if(!this.open(true))return false;
      if(!parallel&&people(w).some(a=>a!==w.own&&["ramp","taxi","joining","runup","ready"].includes(a.phase)))return false;
      const exit=path.taxiIn[0];
      if(people(w).some(a=>onGround(a)&&dist(a.p,exit)<40))return false;
    }else{
      if(!parallel&&(atThreshold(w.own)||w.start==="hold"&&w.own.phase==="observer"))return false;
      if(people(w).some(a=>onGround(a)&&
        (dist(a.p,path.stand)<31||dist(a.p,path.taxiOut[3])<33)))return false;
      if(!parallel&&people(w).some(a=>a.phase==="taxi"||a.phase==="joining"||a.phase==="runup"||
          a!==w.own&&["ramp","hold","ready","entering"].includes(a.phase)))return false;
      if(!parallel&&w.own.phase==="ramp"&&w.pilot?.ground.permit)return false;
    }
    return true;
  }
  start(arrival){
    const {w,path,actor,parallel}=this;
    this.lines=airlineLines(w.field.id,path.rw,actor);
    for(const line of this.lines.values()){
      const station=w.air.book.get(line.station+".again");
      line.voice??=station.voice;
      line.speaker=line.who?actor.call:station.speaker;
      w.air.book.set(line.key,line);
    }
    const start=path.center(-path.strip-3.55*w.frame.nm,1170);
    const a=this.a=w.traffic.spawn(actor,arrival?{...start,hdg:path.hdg}:path.stand,arrival?"jetApproach":"jetGate");
    a.gate={rw:path.rw,line:path.line,parallel,liberty:parallel&&!w.field.metro,jet:true,airline:true};
    a.trip=this;
    if(arrival)this.approach();
    else this.depart();
  }
  open(arrival=false){
    const {w,path,parallel,a}=this;
    const others=people(w).filter(b=>b!==a);
    if(w.incursion||w.surfaceRoute?.reserved===path.rw||others.some(b=>b.fromMetro?.reserved===path.rw))return false;
    if(parallel){
      if(w.stripTraffic&&w.stripTraffic!==a)return false;
      if(!w.field.metro&&(w.runway||w.slot))return false;
      if(others.some(b=>aTurn(b)||["lined","entering","rolling","initialClimb"].includes(b.phase)))return false;
      if(!arrival&&others.some(onApproach))return false;
    }else{
      if((w.slot&&w.slot!==a?.id)||(w.runway&&w.runway!==a?.id))return false;
      if(w.stripTraffic?.gate.liberty||others.some(b=>aTurn(b)&&b.phase!=="crosswind"||onApproach(b)||
           b.phase==="downwind"&&b.remaining<(arrival?37:13)&&(arrival||!b.spacingDeparture||!b.extend)))return false;
      if(!arrival&&runwayBlock(w,a,true))return false;
      // Don't create a fresh arrival in front of a student who is
      // already waiting for a clearance following an earlier hold.
      if(arrival&&(w.waiting||w.own.phase==="lined"||w.pending?.instruction==="tower.lineUp"))return false;
    }
    return true;
  }
  reserve(){
    if(this.parallel)this.w.stripTraffic=this.a;
    else this.w.slot=this.a.id;
  }
  release(){
    const {w,a}=this;
    if(w.stripTraffic===a)w.stripTraffic=null;
    w.traffic.release(a);
  }
  reserved(){
    return this.parallel?this.w.stripTraffic===this.a:this.w.slot===this.a.id;
  }
  // The first call waits for a natural opening. The controller reply
  // and pilot readback keep the turn, even after the COM is retuned.
  send(part,end,priority=3,valid,begin){
    const q=this.lines.get(part);
    this.w.air.put(q.key,{life:Infinity,priority,delay:.33,
      valid:()=>alive(this)&&(!valid||valid()),
      begin,end:()=>{if(alive(this))end?.();}});
  }
  pair(call,read,end,valid,begin,priority=6){
    this.send(call,()=>this.send(read,end,7),priority,valid,begin);
  }
  arriveAtGate(){
    const {a,w,path}=this;
    this.send("inCall",()=>this.pair("park","parkRead",()=>{
      this.taxi(path.taxiIn.slice(1),"jetIn",()=>{
        a.place("jetParked");
        w.after(40+draw(w,a.id+"-turn")*60,()=>{if(alive(this))w.traffic.leave(a,false);});
      });
    }),4);
  }
  approach(){
    const {a,path,w}=this;
    const approach=()=>a.phase==="jetApproach";
    this.reserve();
    const here=()=>approach()&&this.reserved();
    this.send("inbound",()=>{
      if(here())this.pair("land","landRead",()=>{},here,()=>{this.cleared=true;},7);
    },4,here,()=>{this.checkedIn=true;});
    const touchdown=path.center(-path.strip+Math.round(path.strip*.31));
    a.move("jetApproach",[path.center(-path.strip,50),touchdown],52,()=>{
      if(!this.cleared||!this.reserved()){this.around();return;}
      if(!this.parallel)w.runway=a.id;
      this.schedule.record(this,"off");
      const turning=path.center(-path.end-20);
      a.move("jetRollout",[turning],13,()=>{
        a.move("jetExit",[path.exit,path.taxiIn[0]],7,()=>{
          this.release();
          a.place("jetClear");
          this.clear=true;
          if(this.handedOff)this.arriveAtGate();
        },"align");
      },"brake");
      this.pair("exit","exitRead",()=>{
        this.handedOff=true;
        if(this.clear)this.arriveAtGate();
      },null,null,7);
    });
  }
  around(){
    const {a,path,w}=this;
    this.flight("jetGo");
    if(this.checkedIn)this.pair("go","goRead",()=>{this.canTransfer=true;},null,null,9);
    else this.unheard=true;
    // Clear a protected crossing only when the climb is past it.
    if(!this.reserved()&&w.runway===a.id)w.runway=null;
  }
  depart(){
    const {path,a}=this;
    this.send("taxi",()=>this.pair("route","taxiRead",()=>{
      this.taxi(path.taxiOut.slice(1),"jetTaxi",()=>{
        a.place("jetHold");
        this.pair("tower","towerRead",()=>{
          this.send("ready",()=>this.request());
        });
      });
    }));
  }
  request(held=false){
    if(!alive(this))return;
    const {w,a}=this;
    this.requested=true;
    if(!this.open()){
      const retry=()=>w.after(1.7,()=>this.request(true));
      if(held)retry();
      else if(!this.parallel&&people(w).some(onApproach))this.pair("wait","waitRead",retry);
      else this.pair("hold","holdRead",retry);
      return;
    }
    this.reserve();
    // Re-evaluate if a turn to base happened while awaiting airtime.
    const valid=()=>{
      if(this.cleared)return true;
      if(this.stale)return false;
      if(this.reserved()&&this.open())return true;
      this.stale=true;
      this.release();
      w.after(1.6,()=>{this.stale=false;this.request(held);});
      return false;
    };
    this.pair("out","outRead",()=>{
      if(!this.parallel)w.runway=a.id;
      a.move("jetTurn",this.path.entry,6.5,()=>this.roll(),"align");
    },valid,()=>{this.cleared=true;},held?7:6);
  }
  roll(){
    const {path,w,a}=this;
    const big=a.actor.model==="b738";
    a.move("jetRoll",[path.center(path.strip*(big?.62:.45))],big?14:12,()=>{
      this.schedule.record(this,"roll");
      this.flight("jetAway");
      this.canTransfer=true;
    },"accelerate");
  }
  flight(phase){
    const {w,path,a}=this,nm=w.frame.nm;
    const speed=nm*.083;
    a.followSpeed=speed;
    const level=(d,h)=>path.center(path.strip+nm*d,h);
    a.move(phase,[level(1.6,1340),level(6,4430),level(14,10000)],174,()=>{
      // A backlog on the radar frequency must not freeze the icon.
      this.release();
      w.traffic.leave(a,false);
    });
  }
  transfer(){
    this.transferred=true;
    this.pair("handoff","handoffRead",()=>{
      this.send("dep",()=>this.pair("climb","climbRead"));
    });
  }
  taxi(route,phase,end){
    const {a}=this;
    const speed=4.55;
    const path=curve([a.p,...route]);
    this.journey={path,phase,end};
    a.move(phase,route,path.length/speed,()=>{this.journey=null;end();});
  }
  conflict(){
    const {a,w,journey:j}=this;
    const at=a.track?.distance||0;
    for(const b of people(w)){
      if(a===b||!onGround(b))continue;
      const q=along(j.path,b.p,at,at+35);
      if(q.s>at+.8&&q.gap<13&&q.s-at<=35)return b;
    }
  }
  tick(){
    const {a,w,path}=this;
    if(a.phase==="jetApproach"&&(!this.reserved()||!this.cleared&&a.remaining<9||
       a.remaining<16&&people(w).some(b=>b!==a&&onGround(b)&&dist(b.p,path.taxiIn[0])<30)))this.around();
    if(a.phase==="jetAway"||a.phase==="jetGo"){
      if(this.reserved()&&a.p.u<-path.strip-10&&a.p.ft>=350)this.release();
      if(this.canTransfer&&!this.transferred&&a.p.ft>=900)this.transfer();
    }
    if(this.journey){
      const j=this.journey;
      if(this.conflict()){
        if(a.track){
          const d=a.track.distance;
          j.route=j.path.points.filter(p=>p.d>d+.1);
          j.path=curve([a.p,...j.route]);
          a.place(j.phase);
        }
      }else if(j.route)this.taxi(j.route,j.phase,j.end);
    }
  }
}
export function tripPosition(a){
  const phase=a.phase,rw=a.gate.rw;
  const labels={jetGate:"At terminal",jetParked:"At terminal",jetIn:"Taxi to terminal",jetClear:"Clear of "+rw,
    jetTaxi:"Taxi to "+rw,jetHold:"Holding short • "+rw,jetTurn:"Entering • "+rw,jetRoll:"Takeoff • "+rw,
    jetAway:"Departing • "+rw,jetApproach:"Final • "+rw,jetRollout:"Landing • "+rw,
    jetExit:"Vacating • "+rw,jetGo:"Go-around • "+rw};
  return labels[phase];
}
