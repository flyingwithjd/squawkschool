import {point,curve} from "../radio/js/frequency-motion.js?v=6800e5bb3c";
import {evaluateTransmission} from "../radio/js/evaluator.js?v=6800e5bb3c";
import {steer,canSteer,compassName,distanceNM,radial,orbitOutside} from "./routes.js?v=6800e5bb3c";
import {trackHeading,processRadar} from "./radar.js?v=6800e5bb3c";
import {dist} from "./taxi-map.js?v=6800e5bb3c";
const angle=(a,b)=>(a-b+540)%360-180;
const degrees=(a)=>((Math.round(a)%360)+360)%360;
const cruiseSpeed=3.2;
const legName={base:"Turn base",extend:"Extend downwind",upwind:"Extend upwind",crosswind:"Turn crosswind",
  home:"Return to field",follow:"Resume vector",course:"Fly heading",land:"Continue landing"};

// The controls issue tracks, not radio transmissions. The flight model
// follows a selected course at bounded turn and climb rates. A radio
// call can amend the clearance and supersede the selected track.
export class PilotSky{
  constructor(w){this.w=w;this.serial=0;}
  get phase(){return this.w.own.phase;}
  get active(){return !this.w.done&&!this.w.incursion&&this.w.own.p.ft>1&&this.phase!=="observer";}
  get directing(){const w=this.w;return this.active&&w.own.phase==="vectors"&&w.radar?.hasVector&&w.station==="departure"&&!w.radar.order&&
    (w.need==="listen"||w.need==="pilotTrack")&&!w.pending;}
  get open(){const w=this.w;return this.active&&(canSteer(w)||this.directing||this.phase==="inbound"&&w.need==="inbound"&&!w.pending);}
  get circuit(){return this.active&&this.phase==="downwind";}
  get climbing(){return this.active&&this.phase==="climb"&&this.w.depart==="closed"&&!this.w.upwind&&!this.w.changeTo&&!this.w.onGo;}
  get canBase(){const a=this.w.own,f=this.w.frame;return this.circuit&&a.p.u>=f.end-.06*f.nm&&a.remaining>.15;}
  get canCross(){
    const {own,frame}=this.w;
    return this.climbing&&own.p.ft>=700&&own.p.u<=-frame.end-.5*frame.nm;
  }
  // Use the ordinary climb to the pattern turn point. A pilot can
  // choose a crosswind once clear of the departure end, continue ahead
  // or let the planned turn happen. Preserve any radio amendment.
  crosswindWindow(){
    const w=this.w,a=w.own,f=w.frame;
    if(!this.climbing||!this.canCross)return false;
    a.move("climb",[point(a.p.u-.24*f.nm,f.center,1000)],9,()=>{
      if(w.changeTo||w.afterClimb||w.upwind||w.onGo)w.departureEnd(true);
      else w.crosswind(true);
    });
    return true;
  }
  get turnTime(){
    if(!this.canCross)return;
    const {own:a,frame:f}=this.w;
    return Math.ceil(a.remaining+(a.track?.path.points.at(-1).ft===f.climbOut.ft?9:0));
  }
  get upwindEnd(){
    const {own:a,frame:f}=this.w;
    return Math.min(f.climbOut.u,a.track?.path.points.at(-1)?.u??a.p.u)-.35*f.nm;
  }
  get downwindEnd(){
    const {own:a,frame:f}=this.w;
    return Math.max(a.p.u+.46*f.nm,(a.track?.path.points.at(-1)?.u??a.p.u)+.37*f.nm);
  }
  get available(){return this.open||this.circuit||this.climbing;}
  get assigned(){const w=this.w;return this.directing?{heading:w.radar.heading,altitude:w.radar.altitude}:null;}
  get altitude(){const w=this.w;return this.selected?.altitude||this.manual?.altitude||this.assigned?.altitude||w.navigation?.altitude||2500;}
  get heading(){return this.selected?.heading??this.manual?.heading??this.assigned?.heading??this.w.navigation?.heading??this.w.own.hdg;}
  change(){this.serial++;this.w.changed();}
  cancel(){this.selected=null;this.change();}
  feedback(text){return this.w.pilot.ground.feedback(text);}
  select(kind,extra={}){
    const w=this.w,a=w.own,f=w.frame;
    if(kind==="crosswind"&&!this.canCross)return this.feedback("Climb past the departure end to 700 ft or higher.");
    if(kind==="base"&&!this.canBase)return this.feedback("Continue downwind until abeam the numbers.");
    if(kind==="extend"&&(!this.circuit||a.p.u>f.end+2.5*f.nm))return this.feedback("Confirm your intentions on the radio.");
    if(kind==="upwind"&&!this.climbing||kind==="course"&&!this.open||kind==="home"&&!canSteer(w)||kind==="follow"&&!this.directing)return false;
    const label=kind==="course"?compassName(extra.heading)+"° · "+extra.altitude.toLocaleString("en-US")+" ft":legName[kind];
    this.selected={kind,phase:a.phase,label,...extra};
    w.pilot.ground.flash=null;
    this.change();return true;
  }
  tap(q){
    const w=this.w,f=w.frame,a=w.own;
    if(!this.available)return false;
    const p=f.fromChart(q);
    if(this.circuit){
      const near=(p.v-f.center)*f.side<.73*Math.abs(f.down-f.center);
      return this.select(near?"base":"extend");
    }
    if(this.climbing)return this.select((p.v-f.center)*f.side>.18*f.nm?"crosswind":"upwind");
    if(!this.open)return false;
    if(canSteer(w)&&f.range(p)<1.25)return this.select("home");
    if(dist(p,a.p)<f.nm*.045)return this.feedback("Tap farther from your airplane to set a heading.");
    const h=degrees(Math.atan2(p.u-a.p.u,a.p.v-p.v)*180/Math.PI+f.angle);
    return this.select("course",{heading:h,altitude:this.altitude,target:q});
  }
  adjust(field,delta){
    if(!this.open)return false;
    const altitude=Math.min(9500,Math.max(1500,Math.round(this.altitude/500)*500+(field==="altitude"?delta:0)));
    const heading=degrees(this.heading+(field==="heading"?delta:0));
    return this.select("course",{heading,altitude});
  }
  get preview(){
    const choice=this.selected,w=this.w,a=w.own,f=w.frame;
    if(!choice||choice.phase!==this.phase)return;
    const {kind,heading:h}=choice;
    const b=a.p;
    const map=path=>curve([b,...path].map(f.toChart));
    if(kind==="base")return map(f.baseFrom(b,w.short));
    if(kind==="extend")return map([point(this.downwindEnd,f.down,1000)]);
    if(kind==="crosswind")return map(f.crossFrom(b,true));
    if(kind==="upwind")return map([point(this.upwindEnd,f.center,1000)]);
    if(kind==="home")return map([f.deltaCenter]);
    if(kind==="course"||kind==="follow"){
      let p=b;
      const path=[],dh=angle(h??this.assigned?.heading??a.hdg,a.hdg);
      const len=choice.target?Math.min(15,dist(f.fromChart(choice.target),b)/f.nm):2.5;
      const speed=this.directing?4.2:cruiseSpeed;
      for(let i=1;i<=Math.max(4,Math.round(len*90/speed));i++){
        const x=(a.hdg+Math.sign(dh)*Math.min(Math.abs(dh),3.7*(i-.5))-f.angle)*Math.PI/180;
        p=point(p.u+f.nm*speed/90*Math.sin(x),p.v-f.nm*speed/90*Math.cos(x),b.ft);
        path.push(p);
      }
      return map(path);
    }
  }
  execute(kind=this.selected?.kind){
    const w=this.w,f=w.frame,a=w.own;
    const c=this.selected||{};
    if(c.phase&&c.phase!==a.phase){this.cancel();return false;}
    if(kind!==c.kind){
      if(!this.select(kind))return false;
      return this.execute();
    }
    this.cancel();
    if(kind==="home"){this.manual=null;return steer(w,"return");}
    if(kind==="course"){
      if(!this.open||!Number.isFinite(c.heading+c.altitude))return false;
      if(canSteer(w))w.navigation={mode:"manual",heading:c.heading,altitude:c.altitude};
      const speed=this.directing?4.2:cruiseSpeed;
      const assignment=this.assigned;
      trackHeading(w,a.phase,c.heading,c.altitude,{rate:20,speed});
      this.manual={phase:a.phase,track:a.track,heading:c.heading,altitude:c.altitude,assignment,started:w.now};
      if(assignment&&Math.abs(angle(c.heading,assignment.heading))<4&&Math.abs(c.altitude-assignment.altitude)<90)this.corrected();
    }else if(kind==="follow"&&this.directing){
      const {heading,altitude}=this.assigned;
      trackHeading(w,"vectors",heading,altitude);
      this.corrected();
    }else if(kind==="extend"&&this.circuit){
      if(w.callBase&&w.accepted||w._turnNow)return this.feedback("Tower called your base. Report unable if you can’t turn.");
      const end=this.downwindEnd;
      const seconds=Math.max(9,a.remaining+12);
      const fly=a.track.onArrival;
      a.move("downwind",[point(end,f.down,1000)],seconds,fly);
      w.note("Extended downwind","You added spacing on downwind. Monitor the sequence and turn base when appropriate.");
    }else if(kind==="base"&&this.canBase){
      const early=w.field.tower&&w.extending&&!w.accepted;
      const lead=w.ahead;
      const conflict=!!(w.downwindAhead||lead&&(lead.phase==="base"||lead.phase==="final"&&lead.remaining>20));
      this.baseDecision={early,conflict,lead:lead?.id};
      w.plan||="full";
      w.base();
      if(!w.field.tower&&conflict){
        w.traffic.hear("base");
        w.note("Traffic ahead","You turned base with traffic ahead. Keep it in sight and go around if necessary.");
      }
      if(early||conflict)w.note("Base turn","You turned toward the runway before the gap opened.");
    }else if(kind==="upwind"&&this.climbing){
      if(a.p.u<f.climbOut.u-1.6*f.nm)return this.feedback("Check the pattern and your departure intentions.");
      const end=this.upwindEnd;
      // Extending the path must not bypass a late Tower amendment.
      const continuation=a.track.onArrival;
      a.move("climb",[point(end,f.center,1000)],a.remaining+12,()=>w.changeTo||w.afterClimb||w.onGo||w.upwind?
        continuation?.():w.crosswind(true));
    }else if(kind==="crosswind"&&this.canCross){
      w.crosswind(true);
    }else return false;
    this.change();return true;
  }
  corrected(){
    const w=this.w;
    this.manual=null;this.warning=null;
    if(w.need==="pilotTrack")w.expect("listen");
    if(w.radar)w.radar.due=Math.max(w.radar.due||0,w.now+8);
    this.change();
  }
  previewCall(text,voice){
    const w=this.w,warn=this.warning;
    if(!warn||!["pilotTrack","listen"].includes(w.need)||w.pending||w.station!=="departure"||!w.com.onChannel)return;
    const grade=evaluateTransmission(text,{callsign:true,requestRepeat:true},{callsign:w.cs,airport:w.airport,weather:w.weather,
      voice,liveID:true,includeBody:true,abbrevAllowed:w.air.short});
    const words=(grade.spoken||"").replace(/aircraftid/g,"").trim();
    if(/repeat|say again/.test(words))return {act:"repeat"};
    if(!grade.passed)return {issue:true,hint:"Include your aircraft identification."};
    if(/\b(?:unable|cannot|can t|couldn t|negative|not able|request (?:to )?resume|request own)\b/.test(words))
      return {act:"pilotUnable",own:/\b(?:own nav(?:igation)?|on course|resume|cancel)\b/.test(words)};
    if(/\b(?:correct(?:ing)?|return(?:ing)?|resum(?:e|ing)|turn(?:ing)?|climb(?:ing)?|descend(?:ing)?|checking|verify|back to|maintain(?:ing)?|roger|wilco)\b/.test(words))
      return {act:"pilotCorrecting"};
    return {issue:true,hint:"Confirm what you are correcting and return to the assigned heading and altitude."};
  }
  handle(p){
    if(p.act==="pilotUnable"){
      this.corrected();
      processRadar(this.w,p.own?{act:"ownNav",manual:true}:{act:"declineVector"});
      return true;
    }
    if(p.act!=="pilotCorrecting")return false;
    if(this.warning){this.warning.ack=true;this.w.expect("listen");}
    this.change();return true;
  }
  headingWatch(){
    const w=this.w,a=w.own,m=this.manual,r=w.radar;
    if(!m?.assignment||!r||!this.directing||w.air.busy||!w.com?.onChannel)return;
    const h=Math.abs(angle(a.hdg,r.heading)),z=Math.abs(a.p.ft-r.altitude);
    const dh=Math.abs(angle(m.heading,r.heading)),dz=Math.abs(m.altitude-r.altitude);
    // Ignore turn and climb transients. A smaller deliberate error still
    // gets a check once the selected course has actually been reached.
    const wrongH=dh>=4&&h>=3.6&&Math.abs(angle(m.heading,a.hdg))<Math.max(.6,dh-.3);
    const wrongV=dz>=90&&z>=89&&Math.abs(m.altitude-a.p.ft)<dz+30;
    if(!wrongH&&!wrongV||w.now-m.started<6)return;
    const warn=this.warning;
    if(!warn){
      const key=wrongH?"pilotHeading":"pilotLevel";
      this.warning={key,at:w.now,ack:false};
      w.order(key,"pilotTrack",{priority:9,delay:0,end:()=>{if(this.warning)this.warning.first=w.now;}});
      w.note("Check the assignment","Departure noticed the track. Assigned "+compassName(r.heading)+"° at "+r.altitude.toLocaleString("en-US")+" ft.");
    }else if(warn.first!=null&&w.now-warn.first>14&&!warn.second){
      warn.second=w.now;
      w.order(warn.key,"pilotTrack",{priority:9,delay:.2,end:()=>{if(this.warning)this.warning.final=w.now;}});
    }else if(warn.final!=null&&w.now-warn.final>16&&w.quiet>4&&!w.done){
      w.finish("Vector not followed",true);
      w.done.deviation={station:"departure",reason:"You continued off your assignment after two checks from Departure.",
        advice:"A readback doesn’t fly the airplane. Check the assigned heading and altitude, then resume the vector or report unable."};
    }
  }
  enforceFinal(){
    const w=this.w,p=w.own;
    if(!w.field.tower||w.incursion||w.done||w.pending||w.need==="land"||w.station!=="tower"||p.phase!=="final"||w.air.keyed)return;
    const early=this.baseDecision?.early||this.baseDecision?.conflict;
    if(w.accepted&&w.slot==="own")return;
    const missed=w.straightFinal&&w.need==="oneFinal"&&w.frame.finalMiles(p.p)<.5;
    if(!missed&&p.remaining>(early?30:16)||p.remaining<8)return;
    const reason=early?"You turned base before Tower released you from the extension.":"You continued the approach without a landing clearance.";
    const traffic=w.runway&&w.runway!=="own";
    let order;
    w.order(traffic?"pilotGoTraffic":"pilotGo","go",{priority:10,delay:0,valid:()=>p.phase==="final"&&!w.accepted&&p.remaining>=8,
      begin:()=>{
        const q=order;
        w.incursion={kind:"landing",station:"tower",runway:w.field.rw,started:w.now,instruction:q?.serial,position:"Final",
          cue:"Tower instructed a go-around",title:"Landed after a go-around instruction",
          reason:reason+" Tower said to go around, but you continued to touchdown.",
          advice:"Go around when instructed. In the trainer, transmit “going around” to begin the climb."};
      },end:()=>{
        if(!w.incursion)return;
        const log=w.air.received.find(q=>q.serial===order?.serial);
        if(!log||log.cut||log.offset||!w.com.onChannel||p.remaining<5){
          w.incursion=null;w.goAround("conflict");return;
        }
        w.incursion.warning=w.now;
      }});
    order=w.pending;
  }
  tick(){
    const w=this.w,a=w.own;
    if(this.selected&&(this.phase!==this.selected.phase||!this.available))this.cancel();
    if(this.manual&&(this.manual.phase!==a.phase||this.manual.assignment&&(
        !w.radar||w.radar.order||w.radar.heading!==this.manual.assignment.heading||
        w.radar.altitude!==this.manual.assignment.altitude))){
      this.manual=null;this.warning=null;this.change();
    }
    if(this.manual&&w.navigation?.mode==="boundary"&&a.phase==="returning"){this.manual=null;this.change();}
    if(this.baseDecision&&a.phase!=="base"&&a.phase!=="final")this.baseDecision=null;
    if(!this.active)return;
    if(this.manual&&a.phase==="inbound"){
      const limit=(w.field.delta?.radius||2)+1.4;
      if(distanceNM(a)<limit&&Math.abs(angle(radial(w),a.hdg))>90){
        this.manual=null;
        orbitOutside(w);
        this.feedback("Circling outside · Make your inbound call.");
      }
    }
    this.headingWatch();
    this.enforceFinal();
  }
  help(){
    const w=this.w;
    if(w.need==="pilotTrack"){
      const vector=w.radar;
      return {title:"Return to the assignment",detail:"Departure assigned "+compassName(vector.heading)+"° and "+vector.altitude+" ft. Select Resume vector to return to the assigned flight path.",
        example:"Correcting now, "+(w.air.short?w.cs.abbrevSpoken:w.cs.fullSpoken)+".",
        alternative:(w.air.short?w.cs.abbrevSpoken:w.cs.fullSpoken)+", unable, request own navigation."};
    }
    if(canSteer(w))return {title:"Fly your own course",detail:"Tap the map for a heading and set your altitude. Select Return to fly back for an inbound call. You’ll keep flying the selected course until you change it."};
  }
}
