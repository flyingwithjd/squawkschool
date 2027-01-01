import {TrackedAircraft,point,takeoffTrack,downwindInterval} from "./frequency-motion.js?v=9c1dee524a";

const flyingIn=new Set(["arriving","downwind","base","final"]);
const airborne=p=>p && flyingIn.has(p.phase);
// TrackedAircraft clears the finished track just before it calls land().
// At touchdown this aircraft has zero seconds to go, even with a
// second airplane still on final behind it.
const inboundTime=p=>p.phase==="final"?(p.remaining===Infinity?0:p.remaining):
  p.phase==="base"?p.remaining+25:p.phase==="downwind"?p.remaining+46:Infinity;
const ready=p=>p && ["hold","ready"].includes(p.phase);
const assignedExit=(f,a)=>a.golf?f.golf:f.exit;
export const beforeExitTurn=(f,a)=>a.phase==="rollout"&&a.p.u>assignedExit(f,a).u+15&&Math.abs(a.p.v-f.center)<1;
export function turningOff(f,a){
  if(a.phase!=="rollout")return false;
  const turn=assignedExit(f,a).u;
  // A long rollout to a distant high-speed exit can leave the aircraft
  // hundreds of feet short of the turn at the same fraction of the roll.
  return a.p.u<turn+Math.min(.1*f.nm,.21*(f.touch-turn));
}
export const finalMiles=(f,a)=>f.finalMiles(a.p);
// Use the same simulated short-final area for calls and runway conflicts.
export const onShortFinal=(f,a)=>a.phase==="final"&&finalMiles(f,a)<=.64;
export const approachTraffic=(w,other)=>[w.own,...w.planes.values()].filter(a=>a!==other&&(
  airborne(a)||a.phase==="straightIn"||a.phase==="joiningDownwind"||a.phase==="entry"));
// A plane beyond the holding marking has vacated the runway but can
// still block that exit. At Summit, use Golf when Foxtrot is occupied.
const useGolf=(w,a)=>!!w.frame.golf&&a!==w.own&&w.own.phase==="clear";
export function exitInUse(w,plane,forLanding=false){
  const {exit}=w.frame;
  return [w.own,...w.planes.values()].some(b=>{
    if(b===plane||b===w.own&&useGolf(w,plane))return false;
    // Even the shortest full-stop rollout takes 16 seconds. A pilot
    // taxiing to parking, reading back Ground's parking clearance or
    // about to move on CTAF will be clear before we get there. Don't
    // make that assumption about a student or an unissued clearance.
    if(forLanding&&(b.phase==="parking"&&b.track||
       b.phase==="clear"&&b!==w.own&&(b.taxiBy<=w.now+9||b.readback?.controller==="park")))return false;
    return b.phase==="clear"||["parking","taxi"].includes(b.phase)&&
      Math.abs(b.p.u-exit.u)<13&&Math.abs(b.p.v-exit.v)<17;
  });
}

// The runway is a shared resource. Authorization, occupancy and a pilot's
// report of being clear are three *different* events. A radio call alone
// never removes traffic from the runway.
export function runwayBlock(w,plane,takeoff=false){
  const id=plane.id;
  if(w.incursion&&w.runway!==id)return "occupied";
  const other=[...w.planes.values(),w.own].filter(p=>p!==plane);
  // At Summit a right turn off 32L can cross the parallel departure
  // path. Let the 32R jet start its roll before releasing the next 32L
  // departure. Its clearance is reserved through the readback.
  // Liberty also protects the first climb against a conflicting
  // turnout, until its controller releases the parallel reservation.
  if(takeoff&&w.stripTraffic?.gate.parallel&&
    (w.stripTraffic.gate.liberty||w.stripTraffic.gate.airline&&w.stripTraffic.phase!=="jetApproach"||["atStrip","ontoStrip","onStrip"].includes(w.stripTraffic.phase)))return "departing";
  if(w.runway && w.runway!==id)return "occupied";
  if(w.slot && w.slot!==id)return "assigned";
  if(other.some(p=>p.phase==="climb" && p.age<5 || p.phase==="around" && (takeoff||p.age<12)))return "departing";
  if(takeoff && other.some(p=>inboundTime(p)<(w.field.tower?42:35)))return "final";
  const full=plane===w.own?w.finishPlan==="full":!plane.touch;
  // A visitor who is already off the runway can call Ground while the
  // next airplane flies base. Keep the last part of final and touchdown
  // protected if the exit still hasn't opened. A student may elect to
  // stay at the exit indefinitely, so don't predict their taxi time.
  if(!takeoff&&full&&exitInUse(w,plane,true)&&(
    w.own.phase==="clear"||plane.phase==="final"&&(!plane.track||plane.remaining<18)))return "exit";
  if(!takeoff && other.some(p=>p.phase==="final" && inboundTime(p)<inboundTime(plane)))return "final";
  return null;
}

// A new arrival takes 36 model seconds to reach midfield. Reserve the
// merge for a circuit already in progress. This is an exercise timing
// rule, not a spacing minimum to teach to a pilot.
// Reserve the rejoin point for the entire spacing turn, starting when
// Tower offers it. A pilot on the 45 must not arrive there mid-turn.
const spacingTurn=a=>a.phase==="orbit"||a.id==="own"&&a.phase==="downwind"&&(
  ["orbitQuestion","orbitRead"].includes(a.w.need)||["tower.circleCheck","tower.leftOrbit"].includes(a.w.pending?.instruction));
function merging(a){
  if(spacingTurn(a))return true;
  switch(a.phase){
    case "entry":case "outside":case "arriving":case "crosswind":
    case "joiningDownwind":case "around":return true;
    case "downwind":return a.age<20;
    // A CTAF touch-and-go is already committed to the next circuit.
    // Reserve its return to downwind during the roll as well as the climb.
    case "rolling":return !a.w.field.tower&&a.closed&&a.circuits>0;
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
      const clear=()=>this.exchange(n,"Tower",null,"takeoff","takeoff",{priority:6,life:Infinity,valid:still,end:launch});
      if(this.lineWait)w.after(this.lineWait,clear);
      else clear();
    }else if(hasLead){
      const onRoll=w.mix==="rollout";
      // The first Tower call actually reports a one-mile final. CTAF
      // starts farther out with a general final call instead.
      const final=w.field.tower?point(f.end+f.nm,f.center,365):point(f.end+2.4*f.nm,f.center,805);
      const n=this.spawn(first,onRoll?point(f.touch-15,f.center):final,"final");
      n.slow=w.mix==="slow";
      n.balk=w.mix==="around";
      if(onRoll){
        w.runway=n.id;
        this.rollout(n);
      }else{
        n.authorized=!w.field.tower;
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
  available(actor){
    return !!actor&&!this.w.planes.has(actor.id)&&!this.offFrequency?.has(actor.id);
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
      if(this.available(a.actor))this.arrive(a.actor);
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
    const {valid,delay=.35,end,begin,requestBegin,priority=2,replyPriority=7,life=14}=opts;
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
      if(valid&&!valid()){opts.declined?.();return;}
      // A stale opening call may expire. Keep the reply ahead of routine
      // requests. Safety calls can still interrupt or supersede it.
      this.offer(a,"from"+station,controller,{priority:pilot?replyPriority:Math.max(4,priority),valid,
        delay:pilot?.27:.45,life:pilot?Infinity:life,begin:start,end:()=>{
          if(!response){if(!valid||valid())end?.();return;}
          if(a.readback!==turn)return;
          this.offer(a,"to"+station,response,{priority:8,delay:.22,valid:()=>a.readback===turn,life:Infinity,end:complete});
        }});
    };
    if(pilot)this.offer(a,"to"+station,pilot,{valid,delay,priority,begin:requestBegin,end:reply,life});
    else reply();
  }
  crossField(actor,southbound=false){
    const w=this.w,f=w.frame;
    // Both directions share the same midfield crossing at 2,500 ft.
    // Reserve the route until the previous airplane has left.
    if(!this.available(actor)||[...w.planes.values()].some(b=>["request","transit","overhead"].includes(b.phase)))return;
    const sign=southbound?-1:1;
    const at=z=>f.fromField(0,sign*z,2500);
    const a=this.spawn(actor,at((w.field.tower?6.38:6)*f.nm),"transit");
    a.southbound=southbound;
    const along=()=>sign*f.relative(a.p).z;
    const current=()=>w.planes.get(a.id)===a;
    const leave=()=>{
      if(!current())return;
      this.leave(a,false);
      w.after(170+w.random()*60,()=>this.crossField(actor));
    };
    const flight=()=>{
      const tower=w.field.tower;
      a.move("transit",[at(.22*f.nm)],31,()=>{
        if(!tower){
          // Keep moving through the reporting windows. On a congested
          // CTAF an optional report can lapse, never broadcast it a mile late.
          const across=()=>{
            const finish=()=>{
              const onward=()=>a.move("overhead",[at(along()-f.nm)],9,onward);
              onward();
              this.offer(a,"","out",{valid:()=>Math.abs(f.range(a.p)-5)<.45,life:6,end:leave});
              w.after(18,leave);
            };
            a.move("overhead",[at(-4.8*f.nm)],32,finish);
          };
          a.move("overhead",[at(-.44*f.nm)],11,across);
          this.offer(a,"","overhead",{valid:()=>a.phase==="overhead"&&f.range(a.p)<.46,life:10,priority:3});
          return;
        }
        // A midfield report closes the reporting request. The pilot stays
        // with Tower for the rest of the crossing (14 CFR 91.129(c)(1)).
        // Ease the exercise clock while the reporting frequency is busy.
        const reporting=()=>current()&&a.phase==="overhead";
        const drift=()=>a.move("overhead",[at(along()-f.nm)],39,drift);
        a.move("overhead",[at(-.4*f.nm)],36,drift);
        this.exchange(a,"Tower","overhead","roger",null,{
          valid:reporting,priority:7,life:Infinity,end:()=>{
            const edge=-(w.field.delta.radius+.1)*f.nm;
            const release=()=>{
              if(!current())return;
              // Continue through the sign-off and readback. A
              // delayed response never freezes or reverses the airplane.
              const extend=()=>a.move("overhead",[at(along()-4*f.nm)],36,extend);
              extend();
              this.exchange(a,"Tower",null,"out","out",{
                valid:()=>reporting()&&f.outside(a.p),priority:5,life:Infinity,end:leave
              });
            };
            const remaining=along()-edge;
            if(remaining<=0)release();
            else a.move("overhead",[at(edge)],remaining*8.2/f.nm,release);
          }
        });
      });
    };
    if(w.field.tower){
      // Approach at roughly 90 knots while the pilot calls Tower.
      // If the mic never opens, circle within the six-mile reporting
      // band. Once the call begins, allow another mile for the answer
      // and readback, still entirely outside the simulated Delta.
      let circling=false,approved=false;
      const wait=gate=>{
        circling=true;
        const path=[];
        for(let i=1;i<=64;i++){
          const t=i*Math.PI/32;
          path.push(f.fromField(.31*f.nm*(1-Math.cos(t)),sign*(gate-.31*f.nm*Math.sin(t)),2500));
        }
        a.move("request",path,84,()=>approved?flight():wait(gate));
      };
      const approach=miles=>{
        const gate=miles*f.nm;
        a.move("request",[at(gate)],(along()-gate)*40/f.nm,()=>wait(gate));
      };
      approach(5.92);
      this.exchange(a,"Tower","transit","enter","enter",{
        valid:()=>a.phase==="request",life:Infinity,
        requestBegin:()=>{if(!circling)approach(5.15);},
        end:()=>{
          // A clearance can arrive halfway around the orbit. Roll out
          // on the inbound course instead of reversing across the turn.
          approved=true;
          if(!circling)flight();
        }
      });
    }else{
      // Hold the approach speed down during the six-mile call. Start
      // the faster exercise clock only once that call has had a chance.
      a.move("transit",[at(5.65*f.nm)],10,flight);
      this.offer(a,"","transit",{life:9,valid:()=>a.phase==="transit"&&Math.abs(f.range(a.p)-6)<.45});
    }
  }
  arrive(actor){
    const w=this.w,f=w.frame;
    if(!this.available(actor))return;
    // Leave a gap for an aircraft that has already waited through an
    // arrival. Keep the aircraft in the pattern moving and meter only
    // new arrivals, well before they make their first radio call.
    const active=[...w.planes.values()];
    const inbound=active.filter(airborne);
    const queue=inbound.length>=2||inbound.length&&active.some(b=>b.phase==="hold"&&
      (b.age>35||inbound[0].touch));
    if(queue||merging(w.own)||active.some(merging)){
      w.after(14,()=>this.arrive(actor));return;
    }
    if(w.field.tower&&this.inboundCall)return this.inboundCall(actor);
    const p=point(-1.02*f.nm,f.down+f.side*f.nm,1000);
    const a=this.spawn(actor,p,"arriving");
    if(!w.field.tower)this.offer(a,"","inbound",{life:10});
    a.move("arriving",[point(-.12*f.nm,f.down,1000),point(-.06*f.nm,f.down,1000)],36,()=>this.downwind(a));
  }
  downwind(a){
    const w=this.w,f=w.frame;
    a.arrivalOrder=w.now;
    a.spacingDeparture=false;
    // A go-around may return to midfield while the lead is making a
    // 360. Tower still owes the trailing pilot an extension.
    const ownAhead=w.own.phase==="downwind"||w.own.phase==="orbit";
    const extended=ownAhead || [...w.planes.values()].some(b=>b!==a&&(
      b.phase==="orbit"||b.phase==="downwind"&&b.p.u>a.p.u));
    const valid=()=>a.phase==="downwind";
    a.reported=false;
    a.extend=extended;
    a.authorized=false;
    // An extended downwind is a coordinated instruction. A busy radio
    // can bury the pilot's opening call. Keep it while still on this leg
    // and wait for the pilot to copy “I’ll call your base” before turning.
    let extensionCopied=false;
    const extend=pilot=>this.exchange(a,"Tower",pilot,"extend","extend",{
      valid,life:Infinity,end:()=>{extensionCopied=true;}
    });
    if(w.field.tower){
      if(extended)extend("downwind");
      else this.exchange(a,"Tower","downwind","roger",null,{valid:()=>valid()&&!a.extend,life:Infinity});
    }else this.offer(a,"",extended?"extend":"downwind",{valid});
    const travel=()=>{
      const others=[...w.planes.values(),w.own].filter(b=>a!==b);
      // Tower can keep the following aircraft on downwind to make a
      // departure gap for a pilot who has already read back the hold.
      const departure=w.planes.get(w.slot);
      const departureGap=w.field.tower && (w.waiting && !w.standby && w.cancelledFor!==a ||
        w.passengers?.gapNeeded||
        departure&&departure!==a&&["ready","entering","rolling","jetHold","jetTurn","jetRoll"].includes(departure.phase)||
        w.slot==="own" && w.own.phase==="hold" ||
        ["rolling","braking","stopped"].includes(w.own.phase));
      if(departureGap)a.spacingDeparture=true;
      const tooClose=departureGap||others.some(b=>{
        // A 360 for spacing does not move the lead airplane to the
        // back of the line. Keep its turn to base ahead of ours.
        if(b.phase==="downwind"||b.phase==="orbit"){
          const before=b.id==="own"?w.downAt:b.arrivalOrder;
          return before<a.arrivalOrder;
        }
        // Don't turn base in front of a straight-in aircraft that
        // would catch up on final before the runway can be vacated.
        if(b.id==="own" && (w.straightFinal || b.phase==="straightIn"&&b.remaining<12))return true;
        // A visitor on a long straight-in will report a mile out.
        // Protect the base turn before that aircraft reaches final.
        if(b.id!=="own"&&b.phase==="straightIn"&&b.remaining<32)return true;
        if(b.phase==="final"){
          // A full stop may need the runway for the entire rollout.
          // A touch-and-go also requires room to climb clear before the
          // next complete clearance and readback can fit on short final.
          const operation=b===w.own?w.finishPlan:b.touch?"tng":"full";
          if(w.field.tower)return !(operation==="low"||operation==="tng"&&b.remaining<6);
          return b.remaining>17||operation==="stopgo";
        }
        return b.phase==="base";
      });
      if(tooClose){
        if(extensionCopied&&!others.some(b=>b.phase==="rolling")&&this.spaceDownwind?.(a,travel))return;
        if(!a.extend){
          a.extend=true;
          if(w.field.tower)extend(null);
          else this.offer(a,"","extend",{valid,life:7});
        }
        a.move("downwind",[point(a.p.u+55,f.down,1000)],10,travel);return;
      }
      if(a.extend && w.field.tower){
        const block=runwayBlock(w,a);
        const occupant=w.runway==="own"?w.own:w.planes.get(w.runway);
        const vacating=occupant?.phase==="rollout"||block==="departing"&&
          others.some(b=>b.phase==="climb"&&b.age<5);
        if(extensionCopied&&(block==="exit"||vacating)&&w.air.book.has(a.id+".fromTower.turnContinue")){
          // An airplane rolling out or just airborne can delay the
          // landing clearance without holding the base turn. “Continue”
          // still requires a separate clearance or a go-around.
          a.continued=true;
          const keepGoing=()=>a.move("downwind",[point(a.p.u+55,f.down,1000)],10,keepGoing);
          keepGoing();
          this.exchange(a,"Tower",null,"turnContinue","turnContinue",{
            valid,priority:7,life:Infinity,end:()=>this.base(a,true)
          });
          return;
        }
        if(!extensionCopied||block){
          if(extensionCopied&&this.spaceDownwind?.(a,travel))return;
          a.move("downwind",[point(a.p.u+72,f.down,1000)],11,travel);return;
        }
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
    const turnAt=f.turnAt+(extended?60:0);
    const length=extended?Math.max(48,(turnAt-a.p.u)/9.3):36;
    a.move("downwind",[point(turnAt,f.down,1000)],length,travel);
  }
  base(a,reported=false){
    const w=this.w,f=w.frame;
    a.reported=reported;
    const valid=()=>a.phase==="base";
    a.move("base",f.baseFrom(a.p),20,()=>this.final(a,25));
    if(!w.field.tower)this.offer(a,"",a.extend?"spacing":"base",{valid});
    else if(!a.authorized&&!reported)this.offer(a,"toTower","base",{valid,end:()=>{a.reported=true;}});
  }
  final(a,seconds,initial=false){
    const w=this.w,f=w.frame;
    a.mile=false;
    a.reported=!(initial&&w.field.tower);
    const path=f.finalFrom(a.p);
    a.move("final",path,seconds,()=>this.land(a));
    const valid=()=>a.phase==="final"&&a.remaining>6;
    if(!w.field.tower)this.offer(a,"","final",{valid,priority:3});
    else if(initial){
      // Tower already has this arrival in sight and in sequence. A
      // busy channel may prevent its optional one-mile call. In that
      // case Tower can still initiate a clearance, subject to the same
      // runway and time checks as any other final.
      let called=false;
      this.exchange(a,"Tower","mile","land","land",{
        valid:()=>a.phase==="final"&&a.remaining>13&&!runwayBlock(w,a),priority:3,
        life:14,requestBegin:()=>{called=true;},begin:()=>{w.slot=a.id;a.authorized=true;}
      });
      w.after(15,()=>{
        if(!called&&a.phase==="final"&&w.planes.get(a.id)===a)a.reported=true;
      });
    }
  }
  approach(a){
    const w=this.w;
    // Keep a complete clearance and readback ahead of the landing.
    // A slot in the sequence is never itself a landing clearance.
    const valid=()=>["base","final"].includes(a.phase)&&inboundTime(a)>15&&
      (a.phase!=="final"||finalMiles(w.frame,a)>.18);
    if(w.field.tower&&valid()&&!a.authorized&&!a.readback && a.reported && w.now>=(a.nextCheck||0)){
      const open=!runwayBlock(w,a);
      if(open){
        w.slot=a.id;
        a.nextCheck=w.now+14;
        // The previous pilot can still be at the only exit while an
        // instruction waits behind a readback. Don't clear an approach
        // that already needs to go around by the time Tower speaks.
        this.exchange(a,"Tower",null,"land","land",{
          valid:()=>valid()&&w.slot===a.id&&!runwayBlock(w,a),priority:7,begin:()=>{a.authorized=true;}
        });
      }else if(w.runway&&!a.continued){
        this.exchange(a,"Tower",null,"continue","continue",{valid:()=>valid()&&!!w.runway});
        a.continued=true;
      }
    }
    if(a.phase!=="final")return;
    if(!w.field.tower&&!a.mile&&a.age>12){
      const short=()=>onShortFinal(w.frame,a)&&finalMiles(w.frame,a)>.03&&a.remaining>5;
      if(short()){
        a.mile=true;
        this.offer(a,"","short",{valid:short,priority:3,life:6});
      }
    }
    if((a.remaining<7||finalMiles(w.frame,a)<=(a.balk?.035:.15))&&(a.balk||runwayBlock(w,a)||w.field.tower&&!a.authorized))this.around(a);
  }
  around(a){
    const w=this.w;
    this.release(a);
    // A go-around supersedes any outstanding approach clearance.
    a.readback=null;
    a.balk=a.authorized=a.continued=false;
    a.nextCheck=0;
    a.move("around",[w.frame.climbOut],32,()=>this.pattern(a));
    // Put the go-around ahead of fresh arrivals, preserving readbacks
    // already due. A pilot can finish copying the new circuit direction
    // on crosswind even if the report was late in the climb.
    if(w.field.tower)this.exchange(a,"Tower","around","right","right",{
      priority:7,replyPriority:8,life:30,valid:()=>a.phase==="around"||a.phase==="crosswind"
    });
    else this.offer(a,"","around",{priority:6,life:16,valid:()=>a.phase==="around"});
    w.reactToTraffic("around",a);
  }
  land(a){
    const w=this.w;
    if(runwayBlock(w,a)||w.field.tower&&!a.authorized){this.around(a);return;}
    w.runway=a.id;
    this.rollout(a);
  }
  rollout(a,delayedExit=false){
    const w=this.w,f=w.frame,time=delayedExit?54:a.slow?31:16;
    a.golf=useGolf(w,a);
    const path=a.golf?[point(f.golf.u,f.center),f.golf]:f.toExit;
    a.move("rollout",path,time,()=>this.clear(a),"brake");
    // Keep the delayed arrival with Tower. The existing clear() path
    // handles the frequency change once the aircraft is off the runway.
    if(delayedExit)return;
    if(w.field.tower)this.exchange(a,"Tower",null,"clear","clear",{
      priority:6,valid:()=>beforeExitTurn(f,a),begin:()=>{a.exitAssigned=true;}
    });
    else if(a.slow)w.after(time*.65,()=>this.offer(a,"","rolling",{valid:()=>turningOff(f,a),priority:4}));
  }
  clear(a){
    const w=this.w,f=w.frame;
    this.release(a);
    a.place("clear");
    w.reactToTraffic("clear",a);
    const valid=()=>a.phase==="clear";
    const taxi=()=>{
      if(!valid())return;
      const path=a.golf?f.earlyPark??[point(f.golf.u,f.lane),...f.visitorPark.slice(1)]:f.visitorPark;
      a.move("parking",path,a.golf?19:15,()=>this.leave(a));
    };
    const report=()=>{
      if(!valid()||w.planes.get(a.id)!==a)return;
      // Stay on Tower through the exit readback before calling Ground.
      if(a.readback){w.after(1,report);return;}
      if(w.field.tower){
        // A busy frequency can delay Tower beyond the first available
        // exit. Once clear, use a handoff without another turn instruction.
        if(!a.exitAssigned&&w.air.book.has(a.id+".fromTower.contact")){
          this.exchange(a,"Tower",null,"contact","clear",{valid,priority:5,life:Infinity,end:report,
            begin:()=>{a.exitAssigned=true;}});
          return;
        }
        if(this.waitToPark?.(a)){w.after(1,report);return;}
        this.exchange(a,"Ground","clear","park","park",{valid,delay:2,life:Infinity,end:taxi});
      }else{
        // No Ground clearance on CTAF. Don't keep the airplane parked
        // across the exit indefinitely waiting for a gap on the radio.
        a.taxiBy=w.now+9;
        this.offer(a,"","clear",{valid,priority:5,end:taxi});
        w.after(9,taxi);
      }
    };
    report();
  }
  fromRamp(actor){
    const w=this.w,f=w.frame;
    if(!this.available(actor))return;
    if((!w.separateApron&&["ramp","foxtrot","taxi","mike","clear","parking","junction"].includes(w.own.phase)) ||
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
    const request={valid,end:taxi,life:this.rampLife};
    if(w.field.tower)this.exchange(a,"Ground","taxi","runup","runup",request);
    else this.offer(a,"","taxi",request);
    if(this.rampLife!==Infinity)
      w.after(this.rampLife||22,()=>{if(valid()&&!a.readback)this.leave(a);});
  }
  bayExitOpen(){
    const w=this.w;
    // A pilot waiting at the final junction can already own the taxiway
    // in front of the bay between two progressive instructions.
    return w.northRamp?!w.surfaceRoute?.joining:
      w.separateApron||!["mike","taxi","entering"].includes(w.own.phase);
  }
  atRunup(a,duration=13){
    const w=this.w,f=w.frame;
    a.place("runup");
    const room=()=>!ready(w.own)&&this.bayExitOpen()&&
      ![...w.planes.values()].some(b=>b!==a&&["hold","joining","ready"].includes(b.phase));
    const valid=()=>a.phase==="runup"&&room();
    const enter=()=>{
      if(valid())a.move("joining",[...f.bayPath.slice(25),...f.toHold],9,()=>this.waitForDeparture(a.actor,a.closed,1,a));
    };
    const speaking=q=>q?.station==="ground"&&(q.who?.id===a.id||q.target===a.id);
    const proceed=()=>{
      if(a.phase!=="runup"||w.planes.get(a.id)!==a)return;
      if(!room()){w.after(9,proceed);return;}
      if(!w.field.tower){enter();return;}
      // A single complete exchange can last longer than the old
      // request timeout. Keep our place until the frequency opens,
      // including a pilot on Ground while the user listens to Tower.
      const air=w.air;
      if(a.readback||speaking(air.active)||speaking(air.inProgress?.get("ground"))||air.queue.some(speaking)){
        w.after(9,proceed);return;
      }
      this.exchange(a,"Ground","checked","mike","mike",{valid,end:enter,life:Infinity});
      w.after(47,proceed);
    };
    w.after(duration,proceed);
  }
  waitForDeparture(actor,closed,delay,plane){
    const w=this.w,f=w.frame;
    if(!plane&&!this.available(actor))return;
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
      spacingTurn(b)||b.phase==="climb"&&(b.closed||b===own&&w.depart==="closed")||
      b.phase==="around"||b.phase==="crosswind"||
      b===own && (["outside","entry"].includes(b.phase)||
        b.phase==="approaching"&&!w.entry.overhead||b.phase==="teardrop"&&b.remaining<94)));
    const waiting=(blocked||close||circuit||w.own.phase==="hold"||w.own.phase==="taxi"&&w.own.remaining<6);
    if(waiting){
      if(w.field.tower && !blocked && !close)return;
      if(w.field.tower&&!a.asked&&(blocked==="final"||w.slot&&!w.runway||close)){
        this.exchange(a,"Tower",a.closed?"readyClosed":"ready","hold","hold",{
          // The request can sit in the queue for most of its lifetime.
          // Start the wait on key-down, unlock only after the readback.
          valid,priority:2,requestBegin:()=>{a.first=false;a.nextCheck=Infinity;},
          end:()=>{a.nextCheck=w.now+2;}
        });
        a.asked=true;a.nextCheck=w.now+18;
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
    // Allow for the request, the clearance AND its readback. In a
    // busy circuit the first opening can vanish while a pilot speaks.
    // These buffers are for this compressed clock, not real-world minima.
    const room=seconds=>![...w.planes.values(),own].some(b=>b!==a&&(inboundTime(b)<seconds||
      spacingTurn(b)||b.phase==="downwind"&&b.extend&&w.now-b.arrivalOrder>92));
    const buffer=this.departureBuffer??(w.field.tower?58:48);
    if(!room(buffer+(w.field.tower&&a.first?8:0)))return;
    a.place("ready");
    w.slot=a.id;
    const reserved=a.since;
    let issued=false,requested=false;
    const still=()=>a.phase==="ready"&&a.since===reserved&&w.slot===a.id;
    const available=()=>still()&&(issued||!runwayBlock(w,a,true)&&room(buffer));
    const begin=()=>{issued=true;};
    const roll=()=>{
      if(!still())return;
      if(runwayBlock(w,a,true)){this.holdAgain(a,"cancel");return;}
      this.launch(a);
    };
    if(w.field.tower)this.exchange(a,"Tower",a.first?(a.closed?"readyClosed":"ready"):null,
      a.closed?"closed":"takeoff",a.closed?"closed":"takeoff",{
        valid:available,priority:4,requestBegin:()=>{requested=true;},begin,end:roll,
        declined:()=>{if(still())this.holdAgain(a,"hold");}
      });
    else this.offer(a,"",a.closed?"stay":"depart",{valid:available,priority:3,begin,end:roll});
    // Don't time out an active announcement or a clearance that has
    // already gone out. Close an unanswered request with a hold.
    w.after(24,()=>{
      if(still()&&!issued)this.holdAgain(a,requested?"hold":null);
    });
  }
  holdAgain(a,reason){
    const w=this.w;
    this.release(a);
    a.place("hold");
    // An unspoken departure slot expiring doesn't erase an earlier
    // hold readback. That pilot is still waiting for Tower to call.
    const acknowledged=w.field.tower&&a.first===false;
    a.first=!reason&&!acknowledged;
    a.asked=!a.first;
    a.nextCheck=w.now+8;
    if(!reason)return;
    const valid=()=>a.phase==="hold";
    a.nextCheck=Infinity;
    const end=()=>{a.nextCheck=w.now+3;};
    // If a new hazard interrupted a takeoff after the call, it needs
    // an audible cancellation. CTAF pilots announce their own decision.
    if(w.field.tower){
      const key=reason==="cancel"&&w.air.book.has(a.id+".fromTower.cancel")?"cancel":"hold";
      this.exchange(a,"Tower",null,key,"hold",{priority:reason==="cancel"?9:7,life:Infinity,valid,end});
    }else this.offer(a,"",w.air.book.has(a.id+".holding")?"holding":"wait",{priority:6,life:Infinity,valid,end});
  }
  launch(a){
    const w=this.w,f=w.frame;
    w.runway=a.id;
    takeoffTrack(a,()=>{
      this.release(a);
      if(a===w.departingLead)w.departureUntil=w.now+32;
      a.move("climb",[f.climbOut],11,()=>{
        if(a.closed){this.pattern(a);return;}
        const route=f.flyOut(a.direction||"straight");
        const seconds=f.outboundSeconds(a.p,route,37);
        a.move("outbound",route,this.spaceDeparture?.(a,route,seconds)??seconds,()=>this.leave(a));
        if(!w.field.tower)this.offer(a,"","away",{valid:()=>a.phase==="outbound"});
      });
    });
  }
  pattern(a){
    const w=this.w;
    // An airplane already turning from an extended upwind may take
    // longer to get to the shared downwind. Stay on the crosswind side
    // until it passes the point where the two tracks meet.
    const {baseUp,join}=w.frame;
    const first=[w.own,...w.planes.values()].filter(b=>b!==a&&(b.phase==="crosswind"||
      b.phase==="joiningDownwind"&&b.p.u<baseUp));
    const crossTime=Math.max(17,...first.map(b=>{
      const turning=b.phase==="crosswind";
      const wait=turning?b.remaining:0;
      const path=b.track?.path;
      const start=turning&&path?path.at(path.length):b.p;
      const extra=Math.max(0,baseUp-start.u);
      // A visitor on the 45 can lengthen the lead pilot's downwind.
      // Protect the near corner as well as the later midfield report.
      const seconds=turning?downwindInterval(w,b,b===w.own?29:27,wait):b.remaining;
      return wait+12+seconds*extra/(extra+join.at(-1).u-baseUp);
    }));
    a.move("crosswind",w.frame.crossFrom(a.p),crossTime,()=>{
      const interval=downwindInterval(w,a,27);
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
