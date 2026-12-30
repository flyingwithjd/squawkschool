// Visitors use the same runway and traffic clock as the student. Their
// first call, readback and flight path refer to the same intent.
import {LocalTraffic,runwayBlock} from "../radio/js/frequency-traffic.js?v=bd57d5d5b4";
import {point} from "../radio/js/frequency-motion.js?v=bd57d5d5b4";
import {askForSpace} from "./advisory.js?v=bd57d5d5b4";
import {positionLine} from "./transmission.js?v=bd57d5d5b4";
import {draw} from "./channel.js?v=bd57d5d5b4";

export class Visitors extends LocalTraffic{
  constructor(w){
    super(w);
    this.nextRadar=0;
    this.offFrequency=new Map();
    this.rampLife=48;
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
    // is still visible on its last course. This extra leg has no runway,
    // sequencing or radio privileges and never depends on the camera.
    const airborne=a.p.ft>5;
    if(a.visit)this.visits.set(a.id,{
      count:a.visit,parked:!airborne,ready:w.now+(airborne?106:76),
      north:w.frame.relative(a.p).z<0
    });
    super.leave(a,nextVisit&&airborne);
    if(!airborne)return;
    const theta=(a.hdg-w.frame.angle)*Math.PI/180;
    const duration=55;
    const distance=duration*w.frame.nm/90*(a.phase==="outbound"?12:a.phase==="radarTransit"?8.4:11);
    const end=point(a.p.u+distance*Math.sin(theta),a.p.v-distance*Math.cos(theta),a.p.ft);
    this.offFrequency.set(a.id,a);
    a.move("leaving",[end],duration,()=>{
      this.offFrequency.delete(a.id);
      w.changed();
    });
  }
  choice(a,topic){
    return draw(this.w,a.id+"-"+topic,a.visit);
  }
  waitForDeparture(actor,closed,delay,plane){
    const w=this.w;
    if(!plane&&!this.canVisit(actor,true))return;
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
    super.crossField(actor,!!this.visits.get(actor.id)?.north);
  }
  arrive(actor){
    const w=this.w;
    if(!this.canVisit(actor))return;
    // Don't keep feeding new arrivals into a queue at Mike. Let
    // existing pattern traffic finish and leave the next departure a
    // gap. Only meter an aircraft that hasn't checked in or appeared.
    const queue=w.own.phase==="runup"||["B","M"].includes(w.surfaceRoute?.waiting);
    if(w.field.metro&&[...w.planes.values()].some(b=>b.phase==="ready"||
        b.phase==="hold"&&(b.age>30||queue)||queue&&(b.phase==="joining"||b.phase==="runup"))){
      w.after(12,()=>this.arrive(actor));
      return;
    }
    super.arrive(actor);
    const a=w.planes.get(actor.id);
    if(!a||w.field.tower||!w.free||a.touch||this.choice(a,"merge-check")>.62)return;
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
  fromRamp(actor){
    const w=this.w;
    if(!this.canVisit(actor,true))return;
    if(w.own.phase==="runup"||w.own.phase==="rollout"||w.own.phase==="final"&&w.own.remaining<27||
      [...w.planes.values()].some(p=>p.phase==="rollout"||p.phase==="final"&&p.remaining<18)){
      w.after(18,()=>this.fromRamp(actor));return;
    }
    super.fromRamp(actor);
  }
  atRunup(a){
    super.atRunup(a);
    if(!this.w.field.tower&&this.choice(a,"pad")<.57)
      this.offer(a,"","runup",{valid:()=>a.phase==="runup",life:8});
  }
  waitToPark(a){
    if(!a.golf)return false;
    // From Golf the visitor needs westbound Bravo. Keep them off
    // Bravo until an already issued eastbound taxi-back has passed.
    const w=this.w;
    if(w.own.phase==="clear"&&w.taxiPlan?.back||
        w.own.phase==="taxi"&&w.own.p.u<w.frame.golf.u+20)return true;
    a.golfToRamp=true;
    return false;
  }
  exchange(a,station,pilot,controller,response,options={}){
    // Let aircraft at runway exits get onto Bravo before
    // entertaining another fresh taxi request. A go-around supersedes
    // a landing readback and needs the same priority as that readback.
    if(this.w.field.metro){
      if(station==="Ground"&&pilot==="clear"){
        options={...options,priority:5};
        if(a.golf)pilot="clearGolf";
      }
      if(a.golf&&station==="Tower"&&controller==="clear")controller=response="golf";
      if(station==="Tower"&&pilot==="downwind")options={...options,priority:4};
      if(station==="Tower"&&controller==="extend"&&!pilot)options={...options,priority:5};
      if(station==="Tower"&&pilot==="around")options={...options,priority:8,delay:0};
    }
    if(station==="Ground"&&controller==="mike")controller=response="bayExit";
    if(station==="Ground"&&pilot==="taxi"&&this.choice(a,"ask")<.46){
      return super.exchange(a,station,"location","askRunup","needRunup",{...options,
        end:()=>super.exchange(a,station,null,controller,response,options)});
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
        if(["final","short","mile"].includes(key))key="touchFinal";
      }else if(key==="base"&&this.choice(a,"base")<.4)key="landingAgain";
      if(key==="ready"){
        const final=()=>w.own.phase==="final"||[...w.planes.values()].some(b=>b.phase==="final");
        if(final()){
          key="readyV";
          const current=options.valid;
          options={...options,valid:()=>final()&&(!current||current())};
        }
        else if(this.choice(a,"wait")<.6)key="holding";
      }
      if(key==="where"&&this.choice(a,"intent")<.62){
        key="patternCheck";a.wantsPlan=true;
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
    a.nextCheck=0;
    super.downwind(a);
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
          !/\.(?:inbound|inboundTouch|downwind|touchDownwind|touchIntent|touchOnBase|base|landingAgain|touchBase|final|touchFinal|short|longFinal|around|rolling|crosswind)$/.test(call.instruction));
        if(a.phase==="final"&&f.finalMiles(a.p)<.6)a.mile=true;
      }
    });
    q.positionReply=true;
    return true;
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
    for(const a of this.offFrequency.values())a.update(Math.max(0,this.w.now-(this.lastUpdate||0)));
    this.lastUpdate=this.w.now;
    this.radarVisit();
  }
}
