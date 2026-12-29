import {readTransition,processTransition,checkTransition} from "./transition.js?v=d20f1b508d";
import {readAdvisory,answerAdvisory} from "./advisory.js?v=d20f1b508d";
import {readTower,processTower,beforeTakeoff,rollClearance,turnAway,delayDepartureTurn,onSequence,towerMonitor,beforeExit} from "./tower.js?v=d20f1b508d";
import {LiveWorld} from "./world.js?v=d20f1b508d";
import {draw} from "./channel.js?v=d20f1b508d";
import {readSurface,processSurface,bravoOccupied,taxiOrder} from "./surface.js?v=d20f1b508d";
import {trackHeading,markRadarRequest,readRadar,onRadarTaxi,beforeDeparture,processRadar,startRadarClimb,radarMonitor} from "./radar.js?v=d20f1b508d";
import {radarName,radarFrequency} from "./radar-lines.js?v=d20f1b508d";
import {beginReturn,updateEntry,orbitOutside,handleEntry} from "./routes.js?v=d20f1b508d";

function interpret(w,c){
  const {words,unsafe,rolling,initial,verified,ground,tower,need,facility,deny}=c;
  if(w.pending)return deny("Let "+(ground?"Ground":w.station==="departure"?"Departure":"Tower")+" finish the reply to your airplane.");
  if(!unsafe&&!rolling){
    if(/\b(?:radio (?:check|test)|how (?:do|can) you (?:read|hear|copy)|(?:read|hear) (?:me|us)|comm? check|check (?:my |our )?(?:radio|transmitter))\b/.test(words))
      return verified(tower?initial:facility,{act:"radioCheck"});
    if(tower){
      if(/\b(?:altimeter|altimet[er]+ setting|pressure setting)\b/.test(words)&&!/\b(?:taxi|ready|inbound|with information)\b/.test(words))return verified(initial,{act:"service",line:"altimeter"});
      if(/\b(?:runway in use|active runway|which runway|what (?:is |s )?(?:the )?(?:active|runway)|landing (?:and|or) departing (?:which|what)|runway (?:are you|are we) using)\b/.test(words))
        return verified(initial,{act:"service",line:"active"});
      const greeting=words.match(/\bgood (morning|afternoon|evening)\b/);
      if(!words.replace(/\b(?:liberty|ground|tower|good (?:morning|afternoon|evening)|hello|hi|howdy|with a request|request|over)\b/g,"").trim()&&
          ["ramp","departure","inbound","report","clear"].includes(need)){
        return verified(initial,{act:"service",line:greeting?"hello"+["morning","afternoon","evening"].indexOf(greeting[1]):"goAhead"});
      }
    }
  }
  if(need==="outsideAck"){
    if(c.conflict||unsafe||!(/\b(?:remain(?:ing)?|stay(?:ing)?|hold(?:ing)?) (?:clear of|outside)\b/.test(words)))return deny("Confirm that you’ll stay outside the Delta until Tower calls back.");
    return {act:"outsideAck"};
  }
  const radar=readRadar(w,c)||readTransition(w,c);
  if(radar)return radar;
  const surface=readSurface(w,c);
  if(surface)return markRadarRequest(w,surface,words);
  return readAdvisory(w,c)||readTower(w,c);
}

export class FlyingWorld extends LiveWorld{
  constructor(config){
    super(config);
    this.free=config.mission==="free";
    this.legs=0;
    this.parkings=0;
    if(this.field.tower)this.airport={...this.airport,freqs:{...this.airport.freqs,departure:{freq:radarFrequency,label:radarName,short:"DEP"}}};
  }
  get freq(){return this.com?.active.freq??super.freq;}
  get label(){return this.station==="departure"?"Departure":super.label;}
  get handoff(){
    if(this.station==="tower"&&this.radar?.set&&this.own.phase==="initialClimb")return "departure";
    return this.station==="tower"?"ground":"tower";
  }
  get nextChannel(){
    const label=this.handoff;
    return label[0].toUpperCase()+label.slice(1)+" "+this.airport.freqs[label].freq;
  }
  tune(){
    if(this.need!=="tune"||!this.field.tower)return false;
    if(this.handoff==="departure"){
      if(!this.air.tune("departure"))return false;
      this.contact=false;
      this.expect("radarContact");
      return true;
    }
    if(this.station==="departure"){
      if(!this.air.tune("tower"))return false;
      this.contact=false;
      this.radar=this.radarClearance=null;
      this.expect("inbound");
      return true;
    }
    return super.tune();
  }
  interpret(w,c){return interpret(w,c);}
  snapshot(){
    const snap=super.snapshot();
    snap.air.lastOwn=this.air.lastOwn;
    snap.own.hdg=this.own.hdg;
    snap.own.remaining=this.own.remaining;
    if(this.radar)snap.radar={...this.radar};
    return snap;
  }
  handleCall(p){
    if(p.act==="radioCheck"){
      if(this.field.tower)this.aside("radio");
      else{
        const actor=[...this.planes.values()].find(a=>!["parking","request","entering","rolling","rollout","final"].includes(a.phase));
        if(actor)this.traffic.offer(actor,"",draw(this,"radio",this.calls)<.5?"radio":"radioAlt",{priority:5,delay:.78,life:8});
        else this.note("Radio check","Nobody answered. A quiet frequency can’t confirm your transmitter or a clear runway.");
      }
      return true;
    }
    if(p.act==="service"){this.aside(p.line);return true;}
    if(processTransition(this,p)||answerAdvisory(this,p)||processRadar(this,p)||processSurface(this,p)||processTower(this,p)||handleEntry(this,p))return true;
    if(p.act==="report"&&p.plan==="tng"&&p.after){
      if(this.field.tower)this.newAfter=p.after;
      else this.afterTouch=p.after;
    }
    if(p.act==="plan"&&p.plan!=="tng"){
      this.afterTouch=this.newAfter=null;
      this.awaitReport=false;this.reportPoint=null;
    }
    if(p.act==="depart"&&!p.depart&&this.radar?.set){
      this.order("askLocal","direction");return true;
    }
    return false;
  }
  questionFrom(a,phase,kind){
    super.questionFrom(a,phase);
    if(this.question?.actor===a)this.question.kind=kind||(a.wantsPlan?"intent":"position");
  }
  taxiClearance(){
    if(!onRadarTaxi(this)&&!taxiOrder(this))super.taxiClearance();
  }
  taxiToHold(){
    if(this.own.phase==="runup")processSurface(this,{act:"leaveBay"});
    else super.taxiToHold();
  }
  departureInstruction(){
    if(!beforeDeparture(this)&&!beforeTakeoff(this))super.departureInstruction();
  }
  expect(name){
    super.expect(name==="tune"&&this.stayWithTower?"listen":name);
  }
  order(key,need,options){
    if(need==="released"){
      const a=this.own;
      if(this.done||a.phase!=="outbound"||this.need==="released"||this.pending?.instruction==="tower.released")return;
      // A route timer can expire with a position report still due, or
      // after a course change that kept the flight inside Liberty's Delta.
      // Keep flying while the student finishes the exchange.
      if(this.leavingAsked||this.need==="outboundRead"||this.pending?.instruction==="tower.outboundCheck"){
        if(!a.track)trackHeading(this,"outbound",a.hdg,2500,{speed:10});
        return;
      }
      if(!this.frame.outside(a.p)||this.need==="vfr"||this.pending?.instruction==="tower.squawkVFR"){
        trackHeading(this,"outbound",a.hdg,2500,{speed:10,seconds:4,end:()=>this.order(key,need,options)});
        return;
      }
      if(!a.track)trackHeading(this,"outbound",a.hdg,2500,{speed:10});
    }
    if(need==="takeoff"){
      key=rollClearance(this,key);
      this.radarClearance=null;
      if(this.radar?.set&&!this.askDeparture){
        this.radarClearance=this.depart==="closed"?"pattern":"heading";
        key=this.depart==="closed"?"patternInstead":"radarClimb";
      }
    }
    if(key==="direction"&&draw(this,"direction",this.legs)<.37)key="askLocal";
    if(key==="exit"&&this.stayWithTower){
      key=this.reportClear?"readyExit":"exitOnly";
      need="exitOnly";
    }
    if(key==="handoff"&&this.stayWithTower){this.exitTurn=true;return;}
    if(key==="downwindPlan"&&draw(this,"intent",this.laps)<.44)key="sayApproach";
    super.order(key,need,options);
  }
  launch(){
    if(this.radarClearance==="pattern"){
      this.code="1200";this.radar=this.radarClearance=null;
    }
    super.launch();
  }
  climb(){
    if(this.radarClearance==="heading")startRadarClimb(this);
    else{
      super.climb();
      // Give the pilot time to acknowledge a reporting instruction
      // before even a straight-out departure reaches the boundary.
      if(this.free&&this.field.tower&&this.depart!=="closed"&&!this.delayTurn&&this.code==="1200"&&draw(this,"delta-call",this.legs)<.5)
        this.order("outboundCheck","outboundRead",{delay:2.4});
    }
  }
  departureEnd(closed){
    // An earlier plan to turn crosswind must not replace a pending
    // amended clearance. Continue upwind through the readback.
    if(this.changeTo){
      trackHeading(this,"climb",this.frame.hdg,1000,{rate:26,speed:7});
      return;
    }
    if(this.afterClimb){
      const d=this.afterClimb;
      this.afterClimb=null;
      this.turnAway(d);return;
    }
    super.departureEnd(closed);
  }
  leavePattern(){
    if(!delayDepartureTurn(this))super.leavePattern();
  }
  turnAway(direction){turnAway(this,direction);}
  beginDownwind(arriving){
    this.lapQuestion=this.awaitReport=false;
    this.reportPoint=this.afterTouch=this.newAfter=null;
    super.beginDownwind(arriving);
  }
  sequence(sight){
    if(!onSequence(this,sight))super.sequence(sight);
  }
  touchdown(){
    beforeExit(this);
    super.touchdown();
    if(this.own.phase==="rolling"&&this.afterTouch)this.depart=this.afterTouch;
    if(this.own.phase!=="rollout")this.stayWithTower=false;
  }
  goAround(reason){
    this.awaitReport=this.stayWithTower=false;
    this.reportPoint=this.afterTouch=this.newAfter=null;
    this.depart="closed";
    super.goAround(reason);
  }
  resetLeg(){
    this.legs++;
    this.release();
    Object.assign(this,{plan:null,depart:null,optionPlan:"full",reported:false,
      question:null,entry:null,merge:null,lead:null,taxiPlan:null,afterTouch:null,
      exitAck:false,exitTurn:false,taxiWait:false,taxiQueue:false,progressive:false,
      verifyBay:false,waitOnBravo:false,goReported:false,sequenced:false,accepted:false,
      waiting:false,standby:false,askDeparture:false,upwind:false,leftCall:false,outbound:false,
      following:false,continuing:false,extending:false,callBase:false,straightFinal:false,
      takingOff:false,patternAck:false,departureUntil:0,departingLead:null,short:false,
      requestedBack:false,delayTurn:false,immediateAsked:false,newAfter:null,leavingAsked:false,changeTo:null,changeSide:null,afterClimb:null,stayWithTower:false,
      returnHandoff:false,returning:false,outsideUntil:null,identUntil:0,awaitReport:false,reportPoint:null,
      radar:null,radarClearance:null,radarOffered:false,code:"1200",squawkAssigned:this.field.tower&&draw(this,"code",this.legs)<.42});
  }
  beginReturn(handedOff=false){beginReturn(this,handedOff);}
  finish(title,incomplete=false){
    if(this.transition&&title==="Outside the pattern"){
      this.transition=null;
      this.leavingAsked=false;
    }
    if(this.free&&!incomplete&&["Radar departure complete","Outside the pattern","Clear of the pattern"].includes(title)){
      this.beginReturn();return;
    }
    if(this.free&&incomplete&&this.own.phase==="inbound"){
      orbitOutside(this);
      return;
    }
    if(!incomplete&&this.free&&this.own.phase==="parked"){
      this.parkings++;
      this.resetLeg();
      this.own.place("ramp");
      this.contact=this.air.short=false;
      this.note("Parked at the FBO","Keep listening, call for another flight or end the flight for a recap.");
      this.expect("ramp");return;
    }
    super.finish(title,incomplete);
  }
  monitor(){
    super.monitor();
    if(this.done||this.own.phase==="observer")return;
    if(!checkTransition(this))updateEntry(this);
    if(this.pending)return;
    radarMonitor(this);
    towerMonitor(this);
    if(this.waitOnBravo&&!bravoOccupied(this))this.taxiClearance();
    if(this.need==="runupReady"&&this.field.tower&&!this.air.busy&&this.own.age>45&&!this.verifyBay){
      this.verifyBay=true;
      this.order("verifyReady","runupReady");
    }
  }
}
