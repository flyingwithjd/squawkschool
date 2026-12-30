// Force a long extension behind a slow arrival. Tower can make room
// with one 360 outside the pattern. The turn requires a clearance and
// a pilot readback. It confers no authorization to turn base or land.
import assert from "node:assert/strict";
import {Flight} from "../radio-live/flight.js";
import {ends} from "../radio-live/runways.js";
import {recordedSeconds} from "./radio-live-duration.mjs";
import {point} from "../radio/js/frequency-motion.js";

let turns=0,frames=0;
for(const field of ["KSQX","KSQM"]){
  for(const ops of ends[field])for(const rate of [.8,1.1]){
    // The simulator uses the same wind for both parallels.
    const flight=[7,0].map(seed=>new Flight({field,mission:"departure",wind:ops.heading,seed},true))
      .find(flight=>flight.world.field.rw===ops.rw);
    assert.ok(flight,ops.rw);
    const w=flight.world,{air,frame:f,traffic:t}=w;
    air.queue=[];w.planes.clear();w.slot=w.runway=null;
    w.own.place("observer");
    const a=t.spawn(w.fleet[0],point(f.deltaCenter.u+2.68*f.nm,f.down,1000),"downwind");
    a.extend=true;
    a.arrivalOrder=0;
    a.radio={station:"tower",called:true,established:true,short:true};
    let back=0;
    const close=t.spawn(w.fleet[1],point(a.p.u-.64*f.nm,f.down,1000),"downwind");
    assert.equal(t.spaceDownwind(a,()=>back++),false);
    w.planes.delete(close.id);
    assert.ok(t.spaceDownwind(a,()=>back++));
    const heard=[];
    let turnAt,previous;
    for(;w.now<130&&!back;){
      w.now+=.1;
      a.update(.1);
      air.sweep();
      if(air.active&&air.remaining(air.active)<=0)air.finish(air.active.serial);
      const q=air.take();
      if(q){
        assert.equal(a.phase,"downwind");
        assert.ok(q.shortID);
        assert.match(q.text,f.side===1?/right three sixty/i:/left three sixty/i);
        q.seconds=recordedSeconds(w,q,rate);
        heard.push(q.key);
      }
      if(a.phase==="orbit"){
        if(!turnAt)turnAt=a.track.path.at(0);
        assert.equal(heard.length,2);
        assert.ok(!air.active);
        assert.ok((a.p.v-f.down)*f.side>=-.01,"Turned into the pattern");
        if(previous)assert.ok(Math.hypot(a.p.u-previous.u,a.p.v-previous.v)<.01*f.nm);
        previous=a.p;frames++;
      }
      assert.equal(a.p.ft,1000);
      assert.ok(!f.outside(a.p));
      assert.ok(!a.authorized&&w.slot===null);
    }
    assert.deepEqual(heard,[a.id+".fromTower.spaceLeft",a.id+".toTower.spaceLeft"]);
    assert.equal(back,1);
    assert.equal(a.phase,"downwind");
    assert.ok(Math.hypot(a.p.u-turnAt.u,a.p.v-turnAt.v)<.1);
    assert.equal(a.arrivalOrder,0);
    turns++;
  }
}
console.log({turns,frames});
// A following visitor may receive its Tower clearance while the
// student is still approaching the entry. A third aircraft can force
// a longer turn between that clearance and the actual 45.
import {startApproach} from "../radio/js/frequency-arrivals.js";
import {processTower} from "../radio-live/tower.js";
let merges=0,extensions=0,rejoins=0,departures=0;
for(const field of ["KSQM","KSQX"])for(const ops of ends[field]){
  const fresh=()=>{
    const {world:w}=[7,0].map(seed=>new Flight({field,mission:"arrival",wind:ops.heading,seed}))
      .find(f=>f.world.field.rw===ops.rw);
    w.planes.clear();w.air.queue=[];w.timers=[];
    w.slot=w.runway=null;
    return w;
  };
  {
    const w=fresh(),{frame:f,own,traffic}=w;
    w.entry={straight:false,overhead:false};
    own.p=point(0,f.center+f.side*10*f.nm,2500);
    own.hdg=(f.hdg+f.side*90+360)%360;
    startApproach(w);
    let visitor,first,interval=Infinity,behind;
    traffic.exchange=(_a,_s,_p,_c,_r,opts)=>opts.end();
    for(let i=0;i<1500;i++){
      w.now=i/10;
      own.update(.1);visitor?.update(.1);first?.update(.1);
      if(i===440){
        assert.equal(own.phase,"approaching");
        visitor=traffic.inboundCall(w.fleet[1]);
        assert.equal(visitor.followsEntry,w.entry);
        first=traffic.spawn(w.fleet[2],point(-1.62*f.nm,f.down,1000),"joiningDownwind");
        first.move("joiningDownwind",[point(-45,f.down,1000)],42,()=>w.planes.delete(first.id));
      }
      if(own.phase==="entry"&&visitor){
        assert.equal(visitor.phase,"arriving");
        const d=Math.hypot(own.p.u-visitor.p.u,own.p.v-visitor.p.v)/f.nm;
        interval=Math.min(interval,d);
      }
      if(own.phase==="downwind"){
        behind=visitor.remaining;
        break;
      }
    }
    assert.ok(first&&!w.planes.has(first.id));
    assert.ok(interval>.35&&interval<Infinity,[field,ops.rw,"entry",interval].join(" "));
    assert.ok(behind>23,[field,ops.rw,"interval",behind].join(" "));
    merges++;
  }
  // Summit 14L, free flight 681. A southbound departure crossed a
  // student joining from an extended upwind. Exercise both turn sides
  // and a straight-out overtake independently of the recording lengths.
  for(const direction of ["north","south","straight"]){
    const w=fresh(),{frame:f,own,traffic}=w;
    const leftTurn=((direction==="north"?0:180)-f.hdg+540)%360<180;
    const throughPattern=direction!=="straight"&&leftTurn===(f.side===1);
    own.place("climb");own.p={...f.climbOut};own.hdg=f.hdg;
    w.upwind=true;w.depart="closed";
    w.departureEnd(true);
    const next=traffic.spawn(w.fleet[1],{...f.hold},"hold");
    Object.assign(next,{direction,nextCheck:0,first:true,closed:false});
    const request=direction==="straight"?13:49;
    let issued,clearance,minimum=Infinity;
    traffic.exchange=(_a,_s,_p,order,_r,opts)=>{
      assert.equal(order,"takeoff");
      issued=w.now;clearance=opts;
    };
    for(let i=1;i<=1200;i++){
      w.now=i/4;
      own.update(.25);next.update(.25);
      if(w.now===83)w.crosswind();
      if(w.now>=request&&next.phase==="hold")traffic.departure(next);
      if(w.now===issued+22){
        assert.ok(clearance.valid());
        clearance.begin();clearance.end();
      }
      if(next.phase==="leaving")break;
      if(Math.abs(own.p.ft-next.p.ft)<300)
        minimum=Math.min(minimum,Math.hypot(own.p.u-next.p.u,own.p.v-next.p.v)/f.nm);
    }
    assert.equal(next.phase,"leaving");
    if(throughPattern)assert.ok(issued>104); // After crosswind
    else assert.equal(issued,direction==="straight"?83:request);
    assert.ok(minimum>.35&&minimum<Infinity,[field,ops.rw,direction,minimum].join(" "));
    departures++;
  }
  // A go-around can rejoin just before the student finishes a 360.
  // Keep the student first on downwind, including during a delayed
  // landing readback. The following pilot must not cut inside on base.
  for(const [delay,early] of [[12,1.5],[70,1.5],[70,64]]){
    const w=fresh(),{frame:f,own,traffic}=w;
    const at=u=>point(u,f.down,1000);
    const fromClimb=early===64;
    own.place("downwind");
    own.p=at((fromClimb?.26:.98)*f.nm);
    own.hdg=(f.hdg+180)%360;
    w.downAt=0;w.now=44;
    processTower(w,{act:"orbitRead"});
    assert.equal(own.phase,"orbit");
    const rejoin=own.until;
    w.now=rejoin-early;
    own.update(0);
    const visitor=traffic.spawn(w.fleet[0],fromClimb?f.climbOut:at(-45),fromClimb?"around":"joiningDownwind");
    visitor.hdg=fromClimb?f.hdg:own.hdg;
    const orders=[];
    traffic.exchange=(_a,_s,_p,order,_r,opts)=>{
      orders.push(order);
      opts.end?.();
    };
    if(fromClimb)traffic.pattern(visitor);
    else traffic.downwind(visitor);
    let minimum=Infinity;
    for(let i=1;i<1800&&own.phase!=="base";i++){
      w.now=rejoin-early+i/10;
      if(w.now>=rejoin+delay){w.slot="own";w.accepted=true;}
      own.update(.1);visitor.update(.1);
      minimum=Math.min(minimum,Math.hypot(own.p.u-visitor.p.u,own.p.v-visitor.p.v)/f.nm);
      if(visitor.phase==="downwind"&&own.phase==="downwind")assert.ok(w.downAt<visitor.arrivalOrder);
      assert.ok(visitor.remaining<180);
      assert.ok(["crosswind","joiningDownwind","downwind"].includes(visitor.phase),field+" "+ops.rw+" "+delay);
    }
    assert.equal(own.phase,"base");
    assert.equal(visitor.phase,"downwind");
    assert.deepEqual(orders,["extend"]);
    assert.ok(minimum>.35&&minimum<1.4,[field,ops.rw,"rejoin",delay,minimum].join(" "));
    rejoins++;
  }
  // Cover both the student and a simulated pilot waiting on a long
  // extended downwind. Neither should run down the airplane ahead.
  for(const studentLeads of [true,false]){
    const w=fresh(),{frame:f,own,traffic}=w;
    const at=u=>point(u,f.down,1000);
    const other=traffic.spawn(w.fleet[2],at(0),"downwind");
    const [lead,behind]=studentLeads?[own,other]:[other,own];
    lead.p=at(.51*f.nm);
    behind.p=at(0);
    lead.hdg=behind.hdg=(f.hdg+180)%360;
    const extend=()=>lead.move("downwind",[at(lead.p.u+106)],22,extend);
    const follow=()=>behind.move("downwind",[at(behind.p.u+55)],10,follow);
    lead.move("downwind",[at(f.turnAt)],44,extend);
    behind.move("downwind",[at(f.turnAt+60)],63,follow);
    for(let i=1;i<=1460;i++){
      w.now=i/10;
      lead.update(.1);behind.update(.1);
      const d=(lead.p.u-behind.p.u)/f.nm;
      assert.ok(d>.35&&d<1.7,[field,ops.rw,"extension",w.now,d].join(" "));
    }
    extensions++;
  }
}
console.log({merges,extensions,rejoins,departures});

// Don't open a gap to the next 45 during the ground portion of a
// touch-and-go. Only the unannounced arrival should wait.
for(const field of ["KSQA","KSQT"])for(const ops of ends[field]){
  const {world:w}=new Flight({field,mission:"free",wind:ops.heading,seed:57},true);
  const {frame:f,traffic}=w;
  w.planes.clear();w.air.queue=[];w.timers=[];traffic.visits.clear();
  w.own.place("observer");w.runway=w.slot=null;
  const pilot=traffic.spawn(w.fleet[0],point(-90,f.center,0),"final");
  pilot.touch=true;pilot.circuits=1;
  traffic.land(pilot);
  assert.equal(pilot.phase,"rolling");
  const next=w.fleet[1];
  traffic.arrive(next);
  assert.ok(!w.planes.has(next.id));
  assert.ok(!w.air.queue.some(q=>q.who===next));
  assert.equal(w.runway,pilot.id);
  assert.ok(w.timers.length>0);
  // Once clear of the merge, the same caller can join as usual.
  pilot.place("base");
  w.runway=w.slot=null;
  traffic.arrive(next);
  assert.equal(w.planes.get(next.id)?.phase,"arriving");
}
