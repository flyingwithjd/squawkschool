import {TrackedAircraft,point,takeoffTrack,NM} from "./frequency-motion.js?v=d20f1b508d";

const flyingIn=new Set(["arriving","downwind","base","final"]);
const airborne=p=>p && flyingIn.has(p.phase);
const inboundTime=p=>p.phase==="final"?p.remaining:p.phase==="base"?p.remaining+25:p.phase==="downwind"?p.remaining+46:Infinity;
const ready=p=>p && ["hold","ready"].includes(p.phase);

// The runway is a shared resource. Authorization, occupancy and a pilot's
// report of being clear are three *different* events. A radio call alone
// never removes traffic from the runway.
export function runwayBlock(w,plane,takeoff=false){
  const id=plane.id;
  const other=[...w.planes.values(),w.own].filter(p=>p!==plane);
  if(w.runway && w.runway!==id)return "occupied";
  if(w.slot && w.slot!==id)return "assigned";
  if(other.some(p=>p.phase==="climb" && p.age<5 || p.phase==="around" && p.age<12))return "departing";
  if(takeoff && other.some(p=>inboundTime(p)<(w.field.tower?42:35)))return "final";
  if(!takeoff && other.some(p=>p.phase==="final" && inboundTime(p)<inboundTime(plane)))return "final";
  return null;
}

// A new arrival takes 36 model seconds to reach midfield. Reserve the
// merge for a circuit already in progress. This is an exercise timing
// rule, not a spacing minimum to teach to a pilot.
function merging(a){
  switch(a.phase){
    case "entry":case "outside":case "arriving":case "crosswind":
    case "joiningDownwind":case "around":return true;
    case "downwind":return a.age<20;
    case "climb":return a.id==="own"?a.w.depart==="closed":a.closed;
    // Protect both sides of the decision at the end of the teardrop.
    // No one may appear on the 45 between the traffic check and entry.
    case "teardrop":case "approaching":
      return !!a.w.merge || a.remaining<(a.w.field.tower?33:14);
    case "final":return a.balk&&a.remaining<10;
  }
  return false;
}

export function leadTraffic(w){
  return [...w.planes.values()].filter(a=>a.phase==="base"||a.phase==="final")
    .sort((a,b)=>inboundTime(a)-inboundTime(b))[0];
}

export class LocalTraffic{
  constructor(w){this.w=w;}
  // Scripts can choose a traffic mix, never a future outcome. The lead
  // can take an extra few seconds to exit, decline a landing, or be out of
  // the way entirely by the time the student checks in.
  start(){
    const w=this.w,f=w.frame,[first,waiting,transit,next,trainer,local]=w.fleet;
    const busy=w.density==="busy",hasLead=w.mix!=="open";
    // Start after the aircraft ahead has lined up. Once it departs
    // there is a short spacing window before the next departure. There
    // are no landing requests during this optional sequence.
    const preceding=w.mix==="departing"&&w.field.tower&&w.start==="hold";
    if(preceding){
      const n=this.spawn(first,{...f.line},"lined");
      w.runway=w.slot=n.id;
      w.departingLead=n;
      const still=()=>n.phase==="lined";
      const launch=()=>{if(still())this.launch(n);};
      this.exchange(n,"Tower",null,"takeoff","takeoff",{priority:6,life:45,valid:still,end:launch});
    }else if(hasLead){
      const onRoll=w.mix==="rollout";
      // The first Tower call actually reports a one-mile final. CTAF
      // starts farther out with a general final call instead.
      const final=w.field.tower?point(f.end+90,f.center,350):point(f.end+255,f.center,810);
      const n=this.spawn(first,onRoll?point(f.touch-15,f.center):final,"final");
      n.slow=w.mix==="slow";
      n.balk=w.mix==="around";
      if(onRoll){
        w.runway=n.id;
        this.rollout(n);
      }else{
        n.authorized=true;
        w.slot=n.id;
        this.final(n,48+w.random()*11,true);
      }
    }else if(busy)w.after(27,()=>this.arrive(first));
    if(w.start==="arrival"||w.start==="inbound"){
      this.waitForDeparture(waiting,false,hasLead?10:1);
    }else if(w.start==="ramp"){
      w.after(busy?9:26,()=>this.waitForDeparture(waiting,false,1));
    }else if(busy)w.after(18,()=>this.fromRamp(waiting));
    if(transit)w.after(busy?4:24,()=>this.crossField(transit));
    if(next)w.after(preceding?98:busy?44+w.random()*10:90,()=>this.arrive(next));
    if(trainer)w.after(busy?79:178,()=>this.fromRamp(trainer));
    if(local)w.after(busy?(w.entry?.overhead?150:132):236,()=>this.arrive(local));
  }
  spawn(actor,p,phase){
    const a=new TrackedAircraft(this.w,actor,p,phase);
    this.w.planes.set(a.id,a);
    this.w.changed();
    return a;
  }
  leave(a,nextVisit=true){
    const w=this.w;
    this.release(a);
    w.planes.delete(a.id);
    w.changed();
    // A visitor can return from the practice area, never from the far
    // end of the runway in the middle of the preceding exchange.
    if(nextVisit)w.after((w.density==="busy"?135:220)+w.random()*90,()=>{
      if(!w.planes.has(a.id))this.arrive(a.actor);
    });
  }
  release(a){
    if(this.w.runway===a.id)this.w.runway=null;
    if(this.w.slot===a.id)this.w.slot=null;
  }
  offer(a,side,key,opts={}){
    const w=this.w,when=opts.valid;
    const current=()=>w.planes.get(a.id)===a;
    const eligible=()=>current()&&(!when||when());
    return w.air.put(a.id+"."+(w.field.tower?side+".":"")+key,{
      ...opts,valid:eligible,end:opts.end?()=>{if(current())opts.end();}:undefined
    });
  }
  // An exchange uses one pilot voice for both request and readback.
  // There is no controller and no surrogate clearance on CTAF.
  exchange(a,station,pilot,controller,response,opts={}){
    const {valid,delay=.35,end,begin,requestBegin,priority=2,life=14}=opts;
    // Check the live traffic picture before transmitting. Once issued, an
    // instruction belongs to this encounter, even if the airplane finishes
    // the leg or the runway clears while the controller is still speaking.
    const turn={station,controller};
    const start=()=>{
      if(response)a.readback=turn;
      begin?.();
    };
    const complete=()=>{
      if(a.readback!==turn)return;
      a.readback=null;
      if(!valid||valid())end?.();
    };
    const reply=()=>{
      if(valid&&!valid())return;
      // A stale opening call may expire. Keep the reply ahead of routine
      // requests. Safety calls can still interrupt or supersede it.
      this.offer(a,"from"+station,controller,{priority:pilot?7:Math.max(4,priority),valid,
        delay:pilot?.27:.45,life:pilot?Infinity:life,begin:start,end:()=>{
          if(!response){if(!valid||valid())end?.();return;}
          if(a.readback!==turn)return;
          this.offer(a,"to"+station,response,{priority:8,delay:.22,valid:()=>a.readback===turn,life:Infinity,end:complete});
        }});
    };
    if(pilot)this.offer(a,"to"+station,pilot,{valid,delay,priority,begin:requestBegin,end:reply,life});
    else reply();
  }
  crossField(actor){
    const w=this.w,f=w.frame;
    if(w.planes.has(actor.id))return;
    const at=z=>f.fromField(0,z,2500);
    const a=this.spawn(actor,at(6*NM),"transit");
    const current=()=>w.planes.get(a.id)===a;
    const leave=()=>{
      if(!current())return;
      this.leave(a,false);
      w.after(170+w.random()*60,()=>this.crossField(actor));
    };
    const flight=()=>{
      const tower=w.field.tower;
      a.move("transit",[at(tower?18:0)],31,()=>{
        if(!tower){
          this.offer(a,"","overhead",{valid:()=>a.phase==="overhead",life:8});
          a.move("overhead",[at(-5*NM)],35,()=>{
            this.offer(a,"","out",{end:leave});
            w.after(18,leave);
          });
          return;
        }
        // A midfield report closes the reporting request. The pilot stays
        // with Tower for the rest of the crossing (14 CFR 91.129(c)(1)).
        // Ease the exercise clock while the reporting frequency is busy.
        const reporting=()=>current()&&a.phase==="overhead";
        const drift=()=>a.move("overhead",[at(f.relative(a.p).z-NM)],32,drift);
        a.move("overhead",[at(-54)],32,drift);
        this.exchange(a,"Tower","overhead","roger",null,{
          valid:reporting,priority:6,life:Infinity,end:()=>{
            const edge=-(w.field.delta.radius+.1)*NM;
            const release=()=>{
              if(!current())return;
              // Continue north through the sign-off and readback. A
              // delayed response never freezes or reverses the airplane.
              const extend=()=>a.move("overhead",[at(f.relative(a.p).z-4*NM)],36,extend);
              extend();
              this.exchange(a,"Tower",null,"out","out",{
                valid:()=>reporting()&&f.outside(a.p),priority:5,life:Infinity,end:leave
              });
            };
            const remaining=f.relative(a.p).z-edge;
            if(remaining<=0)release();
            else a.move("overhead",[at(edge)],remaining/11,release);
          }
        });
      });
    };
    if(w.field.tower){
      // Keep the airplane outside until the pilot finishes the readback.
      // With a long delay, keep circling south of the simulated boundary.
      const gate=5.5*NM;
      const wait=()=>{
        const path=[];
        for(let i=1;i<=64;i++){
          const t=i*Math.PI/32;
          path.push(f.fromField(38*(1-Math.cos(t)),gate-38*Math.sin(t),2500));
        }
        a.move("request",path,84,wait);
      };
      a.move("request",[at(gate)],44,wait);
      this.exchange(a,"Tower","transit","enter","enter",{
        valid:()=>a.phase==="request",end:flight,life:Infinity
      });
    }else{
      this.offer(a,"","transit",{life:9});flight();
    }
  }
  arrive(actor){
    const w=this.w,f=w.frame;
    if(!actor || w.planes.has(actor.id))return;
    if(merging(w.own)||[...w.planes.values()].some(merging)){
      w.after(14,()=>this.arrive(actor));return;
    }
    const p=point(-356,f.down+f.side*330,1000);
    const a=this.spawn(actor,p,"arriving");
    if(!w.field.tower)this.offer(a,"","inbound",{life:10});
    a.move("arriving",[point(-80,f.down,1000),point(-15,f.down,1000)],36,()=>this.downwind(a));
  }
  downwind(a){
    const w=this.w,f=w.frame;
    a.arrivalOrder=w.now;
    const ownAhead=w.own.phase==="downwind";
    const extended=ownAhead || [...w.planes.values()].some(b=>b!==a && b.phase==="downwind" && b.p.u>a.p.u);
    const valid=()=>a.phase==="downwind";
    a.reported=false;
    a.extend=extended;
    a.authorized=false;
    if(w.field.tower){
      if(extended)this.exchange(a,"Tower","downwind","extend","extend",{valid});
      else this.exchange(a,"Tower","downwind","roger",null,{valid});
    }else this.offer(a,"",extended?"extend":"downwind",{valid});
    const travel=()=>{
      const others=[...w.planes.values(),w.own].filter(b=>a!==b);
      // Tower can keep the following aircraft on downwind to make a
      // departure gap for a pilot who has already read back the hold.
      const departureGap=w.field.tower && (w.waiting && !w.standby || w.slot==="own" && w.own.phase==="hold" || w.own.phase==="rolling");
      if(departureGap)a.spacingDeparture=true;
      const tooClose=departureGap||others.some(b=>{
        if(b.phase==="downwind"){
          const before=b.id==="own"?w.downAt:b.arrivalOrder;
          return before<a.arrivalOrder;
        }
        // Don't turn base in front of a straight-in aircraft that
        // would catch up on final before the runway can be vacated.
        if(b.id==="own" && (w.straightFinal || b.phase==="straightIn"&&b.remaining<12))return true;
        if(b.phase==="final")return b.remaining>17;
        return b.phase==="base";
      });
      if(tooClose){
        if(!a.extend){
          a.extend=true;
          if(w.field.tower)this.exchange(a,"Tower",null,"extend","extend",{valid});
          else this.offer(a,"","extend",{valid,life:7});
        }
        a.move("downwind",[point(a.p.u+55,f.down,1000)],10,travel);return;
      }
      if(a.extend && w.field.tower){
        if(runwayBlock(w,a)){a.move("downwind",[point(a.p.u+72,f.down,1000)],11,travel);return;}
        w.slot=a.id;
        this.exchange(a,"Tower",null,"turn","turn",{valid,priority:5,begin:()=>{a.authorized=true;},end:()=>this.base(a)});
        a.move("downwind",[point(a.p.u+112,f.down,1000)],18,()=>{
          if(!a.authorized)this.release(a);
          if(a.authorized)this.base(a);else travel();
        });
      }else this.base(a);
    };
    // Keep a following aircraft from overtaking while the lead waits
    // for its base turn. The longer leg also takes longer to fly.
    const turnAt=f.end+(extended?98:36);
    const length=extended?Math.max(48,(turnAt-a.p.u)/5.3):36;
    a.move("downwind",[point(turnAt,f.down,1000)],length,travel);
  }
  base(a){
    const w=this.w,f=w.frame;
    const valid=()=>a.phase==="base";
    a.move("base",f.baseFrom(a.p),20,()=>this.final(a,25));
    if(!w.field.tower)this.offer(a,"",a.extend?"spacing":"base",{valid});
    else if(!a.authorized)this.offer(a,"toTower","base",{valid,end:()=>{a.reported=true;}});
  }
  final(a,seconds,initial=false){
    const w=this.w,f=w.frame;
    a.mile=false;
    a.reported=true;
    const path=initial?[point(f.end+100,f.center,470),point(f.end+32,f.center,160),point(f.touch,f.center)].filter(p=>p.u<a.p.u):f.finalFrom(a.p);
    a.move("final",path,seconds,()=>this.land(a));
    const valid=()=>a.phase==="final"&&a.remaining>6;
    if(!w.field.tower)this.offer(a,"","final",{valid,priority:3});
    else if(initial)this.exchange(a,"Tower","mile","land","land",{valid,priority:3});
  }
  approach(a){
    const w=this.w;
    const valid=()=>["base","final"].includes(a.phase)&&inboundTime(a)>4;
    if(w.field.tower&&!a.authorized&&!a.readback && a.reported && w.now>=(a.nextCheck||0)){
      const open=!runwayBlock(w,a);
      if(open){
        w.slot=a.id;
        a.nextCheck=w.now+14;
        this.exchange(a,"Tower",null,"land","land",{valid:()=>valid()&&w.slot===a.id,priority:5,begin:()=>{a.authorized=true;}});
      }else if(w.runway&&!a.continued){
        this.exchange(a,"Tower",null,"continue","continue",{valid:()=>valid()&&!!w.runway});
        a.continued=true;
      }
    }
    if(a.phase!=="final")return;
    if(!w.field.tower&&a.remaining<14&&!a.mile){
      a.mile=true;
      if(a.age>12)this.offer(a,"","short",{valid:()=>a.phase==="final"&&a.remaining>3,priority:3,life:6});
    }
    if(a.remaining<7&&(a.balk || w.runway || w.slot&&w.slot!==a.id || w.field.tower&&!a.authorized))this.around(a);
  }
  around(a){
    const w=this.w;
    this.release(a);
    // A go-around supersedes any outstanding approach clearance.
    a.readback=null;
    a.balk=a.authorized=a.continued=false;
    a.nextCheck=0;
    a.move("around",[point(w.frame.baseUp+63,w.frame.center,745)],32,()=>this.pattern(a));
    if(w.field.tower)this.exchange(a,"Tower","around","right","right",{priority:5,valid:()=>a.phase==="around"});
    else this.offer(a,"","around",{priority:5,life:10});
    w.reactToTraffic("around",a);
  }
  land(a){
    const w=this.w;
    if(w.runway || w.slot && w.slot!==a.id || w.field.tower&&!a.authorized){this.around(a);return;}
    w.runway=a.id;
    this.rollout(a);
  }
  rollout(a){
    const w=this.w,f=w.frame;
    const time=a.slow?31:16;
    a.move("rollout",f.toExit,time,()=>this.clear(a),"brake");
    if(w.field.tower)this.exchange(a,"Tower",null,"clear","clear",{priority:4,valid:()=>a.phase==="rollout"});
    else if(a.slow)w.after(9,()=>this.offer(a,"","rolling",{valid:()=>a.phase==="rollout",priority:4}));
  }
  clear(a){
    const w=this.w,f=w.frame;
    this.release(a);
    a.place("clear");
    w.reactToTraffic("clear",a);
    const valid=()=>a.phase==="clear";
    const taxi=()=>{
      if(!valid())return;
      a.move("parking",[...f.toPark.slice(0,-1),point(f.ramp.u,f.ramp.v+8),point(f.ramp.u+14,f.ramp.v+8)],15,()=>this.leave(a));
    };
    const report=()=>{
      if(!valid()||w.planes.get(a.id)!==a)return;
      // Stay on Tower through the exit readback before calling Ground.
      if(a.readback){w.after(1,report);return;}
      if(w.field.tower)this.exchange(a,"Ground","clear","park","park",{valid,delay:2,end:taxi});
      else this.offer(a,"","clear",{valid,priority:4,end:taxi});
      w.after(23,()=>{if(!a.readback)taxi();});
    };
    report();
  }
  fromRamp(actor){
    const w=this.w,f=w.frame;
    if(!actor || w.planes.has(actor.id))return;
    if(["ramp","foxtrot","taxi","mike","clear","parking"].includes(w.own.phase) ||
      [...w.planes.values()].some(p=>["ramp","taxi","ready","clear","parking","runup","joining"].includes(p.phase))){
      w.after(24,()=>this.fromRamp(actor));return;
    }
    const a=this.spawn(actor,{...f.ramp},"ramp");
    a.closed=w.random()>.6;
    const valid=()=>a.phase==="ramp";
    const taxi=()=>{
      if(!valid())return;
      a.move("taxi",[f.turn,...f.bayPath.slice(0,25)],38,()=>this.atRunup(a));
    };
    if(w.field.tower)this.exchange(a,"Ground","taxi","runup","runup",{valid,end:taxi});
    else this.offer(a,"","taxi",{valid,end:taxi});
    w.after(this.rampLife||22,()=>{if(valid()&&!a.readback)this.leave(a);});
  }
  atRunup(a){
    const w=this.w,f=w.frame;
    a.place("runup");
    const room=()=>!ready(w.own)&&!["mike","taxi","entering"].includes(w.own.phase)&&
      ![...w.planes.values()].some(b=>b!==a&&["hold","joining","ready"].includes(b.phase));
    const valid=()=>a.phase==="runup"&&room();
    const enter=()=>{
      if(valid())a.move("joining",[...f.bayPath.slice(25),...f.toHold],9,()=>this.waitForDeparture(a.actor,a.closed,1,a));
    };
    const proceed=()=>{
      if(a.phase!=="runup")return;
      if(!room()){w.after(9,proceed);return;}
      if(!w.field.tower){enter();return;}
      this.exchange(a,"Ground","checked","mike","mike",{valid,end:enter,life:15});
      w.after(47,proceed);
    };
    w.after(13,proceed);
  }
  waitForDeparture(actor,closed,delay,plane){
    const w=this.w,f=w.frame;
    if(!actor)return;
    // The threshold and run-up pad each have one space. Nobody is
    // spawned through the student's aircraft or teleported past it.
    if(!plane&&(ready(w.own)||w.own.phase==="taxi"&&w.own.remaining<15))return;
    const a=plane||this.spawn(actor,{...f.hold},"hold");
    a.place("hold");
    a.closed=closed;
    a.nextCheck=w.now+delay;
    a.first=true;
  }
  departure(a){
    const w=this.w,own=w.own;
    if(a.nextCheck>w.now)return;
    const blocked=runwayBlock(w,a,true);
    const valid=()=>a.phase==="hold";
    // A student established in the pattern has priority in this exercise.
    // A delayed report can leave a window for a departure before base.
    const close=airborne(own)&&!(own.phase==="downwind"&&a.spacingUntil>w.now)&&(own.phase!=="downwind"||own.p.u>75||w.reported&&!w.extending);
    // An aircraft staying in the circuit will reach downwind soon
    // after departure. A runway gap alone doesn't make that merge safe.
    const circuit=a.closed&&[own,...w.planes.values()].some(b=>b!==a&&(
      b.phase==="climb"&&(b.closed||b===own&&w.depart==="closed")||
      b.phase==="around"||b.phase==="crosswind"||
      b===own && (["outside","entry"].includes(b.phase)||
        b.phase==="approaching"&&!w.entry.overhead||b.phase==="teardrop"&&b.remaining<94)));
    const waiting=(blocked||close||circuit||w.own.phase==="hold"||w.own.phase==="taxi"&&w.own.remaining<6);
    if(waiting){
      if(w.field.tower && !blocked && !close)return;
      if(w.field.tower&&!a.asked&&(blocked==="final"||w.slot&&!w.runway||close)){
        this.exchange(a,"Tower",a.closed?"readyClosed":"ready","hold","hold",{valid,priority:2});
        a.first=false;a.asked=true;a.nextCheck=w.now+18;
      }else if(!w.field.tower){
        if(!a.asked){
          a.asked=true;
          this.offer(a,"","ready",{valid});
        }else if(!a.query && (own.phase==="final"&&own.remaining>14 || own.phase==="downwind"&&own.age>17&&w.reported)){
          a.query=true;
          const phase=own.phase;
          this.offer(a,"",phase==="final"?"howFar":"where",{priority:3,valid:()=>valid()&&own.phase===phase,life:7,
            end:()=>{if(valid()&&own.phase===phase)w.questionFrom(a,phase);}});
        }
        a.nextCheck=w.now+5;
      }
      return;
    }
    // Avoid issuing the takeoff call if a faster arrival can reach final
    // before both the clearance and its readback can fit on the channel.
    if([...w.planes.values()].some(b=>b!==a && inboundTime(b)<54))return;
    a.place("ready");
    w.slot=a.id;
    const still=()=>a.phase==="ready"&&w.slot===a.id;
    const roll=()=>{
      if(!still())return;
      if(runwayBlock(w,a,true)){this.holdAgain(a);return;}
      this.launch(a);
    };
    if(w.field.tower)this.exchange(a,"Tower",a.first?(a.closed?"readyClosed":"ready"):null,
      a.closed?"closed":"takeoff",a.closed?"closed":"takeoff",{valid:still,priority:4,end:roll});
    else this.offer(a,"",a.closed?"stay":"depart",{valid:still,priority:3,end:roll});
    w.after(24,()=>{if(still()&&!a.readback)this.holdAgain(a);});
  }
  holdAgain(a){
    this.release(a);
    a.place("hold");
    a.nextCheck=this.w.now+8;
    a.first=true;
    a.asked=false;
  }
  launch(a){
    const w=this.w,f=w.frame;
    w.runway=a.id;
    takeoffTrack(a,()=>{
      this.release(a);
      if(a===w.departingLead)w.departureUntil=w.now+32;
      a.move("climb",[point(-f.end-40,f.center,725)],11,()=>{
        if(a.closed){this.pattern(a);return;}
        a.move("outbound",f.flyOut(a.direction||"straight"),37,()=>this.leave(a));
        if(!w.field.tower)this.offer(a,"","away",{valid:()=>a.phase==="outbound"});
      });
    });
  }
  pattern(a){
    const w=this.w;
    a.move("crosswind",w.frame.cross,17,()=>{
      const before=[w.own,...w.planes.values()].filter(b=>b!==a&&b.phase==="joiningDownwind");
      const interval=Math.max(27,...before.map(b=>b.remaining+23));
      a.move("joiningDownwind",w.frame.join,interval,()=>this.downwind(a));
    });
    if(!w.field.tower)this.offer(a,"","crosswind",{valid:()=>a.phase==="crosswind"});
  }
  // A response on CTAF must describe the *responding aircraft*, never
  // grant permission. Choose both speaker and message from live geometry.
  position(a){
    if(!a)return false;
    const phase=a.phase;
    const key=phase==="final"?(a.remaining<13?"short":a.remaining<27?"mile":"final"):
      ({base:"base",rollout:"rolling",clear:"clear",downwind:"downwind",hold:"ready",around:"around",crosswind:"crosswind"})[phase];
    if(!key)return false;
    this.offer(a,"",key,{valid:()=>a.phase===phase,delay:1,priority:5,tag:"position-"+a.id,life:7});
    return true;
  }
  hear(phase){
    const w=this.w;
    if(w.field.tower)return;
    for(const a of w.planes.values()){
      if(a.phase==="hold" && ["downwind","base","final","around"].includes(phase)){
        if(w.question?.actor===a || !a.yielded && phase==="base"){
          a.yielded=true;
          a.nextCheck=Math.max(a.nextCheck,w.now+11);
          this.offer(a,"","wait",{valid:()=>a.phase==="hold",delay:.8,priority:5,life:7});
          w.note("Spacing",a.actor.call+" heard your position and will hold short.");
        }
      }
      if(a.phase==="downwind" && !a.behind && (phase==="base"||phase==="final"||phase==="downwind" && w.own.p.u>a.p.u+65)){
        a.behind=true;
        a.extend=true;
        this.offer(a,"","behind",{valid:()=>a.phase==="downwind",delay:1.2,priority:3,life:9});
        w.note("Spacing",a.actor.call+" is following your airplane.");
      }
    }
  }
  update(){
    const w=this.w;
    for(const a of [...w.planes.values()]){
      if(a.phase==="hold"&&!a.readback)this.departure(a);
      if(a.phase==="base"||a.phase==="final")this.approach(a);
    }
  }
}
