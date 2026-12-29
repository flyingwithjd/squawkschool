// Visitors use the same runway and traffic clock as the student. Their
// first call, readback and flight path refer to the same intent.
import {LocalTraffic,runwayBlock} from "../radio/js/frequency-traffic.js?v=d20f1b508d";
import {point,NM} from "../radio/js/frequency-motion.js?v=d20f1b508d";
import {askForSpace} from "./advisory.js?v=d20f1b508d";
import {draw} from "./channel.js?v=d20f1b508d";

export class Visitors extends LocalTraffic{
  constructor(w){
    super(w);
    this.nextRadar=0;
    this.offFrequency=new Map();
    this.rampLife=48;
    this.visits=new Map();
  }
  spawn(actor,p,phase){
    this.offFrequency.delete(actor.id);
    const a=super.spawn(actor,p,phase);
    a.appeared=this.w.now;
    a.visit=(this.visits.get(a.id)||0)+1;
    a.circuits=0;
    if(!this.w.field.tower&&phase==="arriving"&&this.choice(a,"inboundTouch")<.29)a.touch=true;
    this.visits.set(a.id,a.visit);
    return a;
  }
  leave(a,nextVisit=true){
    const w=this.w;
    if(w.planes.get(a.id)!==a)return;
    // Retire the radio actor on schedule. An airplane changing frequency
    // is still visible on its last course. This extra leg has no runway,
    // sequencing or radio privileges and never depends on the camera.
    const airborne=a.p.ft>5;
    super.leave(a,nextVisit);
    if(!airborne)return;
    const theta=(a.hdg-w.frame.angle)*Math.PI/180;
    const duration=55;
    const distance=duration*(a.phase==="outbound"?12:a.phase==="radarTransit"?8.4:11);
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
    if(!plane&&actor&&w.planes.has(actor.id))return;
    if(!plane&&actor&&w.field.tower&&w.start==="ramp"&&w.now<15&&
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
    if(w.transition||w.own.phase==="transition"){
      w.after(32,()=>this.crossField(actor));
      return;
    }
    super.crossField(actor);
  }
  arrive(actor){
    const w=this.w;
    if(!actor||w.planes.has(actor.id))return;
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
    if(!actor||w.planes.has(actor.id))return;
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
  exchange(a,station,pilot,controller,response,options={}){
    if(station==="Ground"&&pilot==="taxi"&&this.choice(a,"ask")<.46){
      return super.exchange(a,station,"location","askRunup","needRunup",{...options,
        end:()=>super.exchange(a,station,null,controller,response,options)});
    }
    if(station==="Tower"){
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
    if(!w.field.tower){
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
      const nm=(a.p.u-w.frame.end)/90;
      if(nm>1.75&&nm<2.15&&a.age>7&&this.choice(a,"long")<.46){
        a.distanceReport=true;
        this.offer(a,"","longFinal",{valid:()=>a.phase==="final"&&a.p.u>w.frame.end+140,life:4});
      }
    }
    super.approach(a);
  }
  position(a){
    if(!a)return false;
    if(a.phase==="arriving"){
      this.offer(a,"","inbound",{priority:5,life:7,valid:()=>a.phase==="arriving"});
      return true;
    }
    if(a.phase==="runup"||a.phase==="hold"){
      this.offer(a,"",a.phase==="hold"?"holding":"runup",{priority:5,life:7,valid:()=>["runup","hold"].includes(a.phase)});
      return true;
    }
    if(a.phase==="final"&&!a.touch){
      const miles=(a.p.u-this.w.frame.end)/90;
      const key=miles<.65?"short":miles<1.48?"mile":miles<2.5?"longFinal":"final";
      this.offer(a,"",key,{priority:5,life:6,valid:()=>a.phase==="final"});
      return true;
    }
    return super.position(a);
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
      a.move("climb",[point(-f.end-40,f.center,725)],12,()=>this.pattern(a));
      if(!w.field.tower)this.offer(a,"","rollingAfter",{life:8,valid:()=>a.phase==="climb"});
    });
  }
  departure(a){
    const w=this.w;
    if(askForSpace(w,a))return;
    if(w.field.tower&&!a.windChecked&&this.choice(a,"wind")<.36&&a.nextCheck<=w.now&&
      (a.asked||w.own.phase==="observer")&&runwayBlock(w,a,true)){
      a.windChecked=true;
      this.exchange(a,"Tower","windCheck","wind"+w.info,"trafficThanks",{valid:()=>a.phase==="hold",life:9});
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
    const idle=w.fleet.filter((p,i)=>!w.planes.has(p.id)&&!this.offFrequency.has(p.id)&&
      (this.visits.has(p.id)||w.now>schedules[i]||schedules[i]>w.now+84));
    if(!idle.length)return;
    const actor=idle[Math.floor(draw(w,"radarVisitor",Math.round(this.nextRadar))*idle.length)];
    this.nextRadar=w.now+83;
    // A higher flight checks in and later terminates its advisories. It
    // travels west to east, independent of the pilot's assigned heading.
    const {x,z}=w.frame.relative(own.p);
    const line=(z<0?-1:1)*Math.max(Math.abs(z)+350,(w.field.delta.radius+.5)*NM);
    const a=this.spawn(actor,w.frame.fromField(x-330,line,5500),"radarTransit");
    const valid=()=>a.phase==="radarTransit"&&w.planes.get(a.id)===a;
    const leave=()=>{
      if(!valid())return;
      const inProgress=q=>q?.who?.id===a.id||q?.target===a.id;
      if(a.readback||inProgress(w.air.active)||w.air.queue.some(inProgress)){
        const p=w.frame.world(a.p);
        a.move("radarTransit",[w.frame.local(p.x+50,p.z,5500)],6,leave);
      }else this.leave(a,false);
    };
    a.move("radarTransit",[w.frame.fromField(x+360,line,5500)],82,leave);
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
