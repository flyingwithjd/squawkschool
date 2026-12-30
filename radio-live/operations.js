import {shortAnswer} from "./replies.js?v=312a9326a0";
import {explicitlyNeedsTime,processDepartureQueue,readDepartureQueue,startDelay} from "./departure-queue.js?v=312a9326a0";
import {readExitCrossing,processExitCrossing,keepExitTower} from "./exit-crossing.js?v=312a9326a0";
import {readMetro,groundRoute,processRoute,monitorTaxi} from "./metro.js?v=312a9326a0";
import {readTransition,processTransition,checkTransition} from "./transition.js?v=312a9326a0";
import {readAdvisory,answerAdvisory} from "./advisory.js?v=312a9326a0";
import {readTower,processTower,beforeTakeoff,rollClearance,turnAway,delayDepartureTurn,onSequence,towerMonitor,beforeExit} from "./tower.js?v=312a9326a0";
import {beforeExitTurn} from "../radio/js/frequency-traffic.js?v=312a9326a0";
import {LiveWorld} from "./world.js?v=312a9326a0";
import {draw} from "./channel.js?v=312a9326a0";
import {wantsProgressive} from "./taxi-readback.js?v=312a9326a0";
import {readSurface,processSurface,bravoOccupied,taxiOrder,localTaxi} from "./surface.js?v=312a9326a0";
import {trackHeading,markRadarRequest,readRadar,onRadarTaxi,beforeDeparture,processRadar,startRadarClimb,radarMonitor} from "./radar.js?v=312a9326a0";
import {radarName,radarFrequency} from "./radar-lines.js?v=312a9326a0";
import {beginReturn,updateEntry,orbitOutside,handleEntry} from "./routes.js?v=312a9326a0";

// These describe the reception of an instruction. “Unable to copy” must
// never decline an assigned vector, and “the crossing” isn't a readback.
// Match the whole request so that extra numbers or movements still fail.
const missed=/\b(?:unable (?:to )?copy|can(?:not| t) (?:copy|hear)|(?:did|could)(?:n t|nt| not) (?:copy|hear|catch|get)|(?:negative|no) copy|missed(?= (?:that|it|the|your|crossing|hold short)\b))\b/;
const subject=/^(?:(?:the|that|your) )?(?:last )?(?:(?:taxi |crossing |hold short )?(?:instructions?|clearance)|crossing|hold(?: short| point)?|(?:taxi )?route|call|transmission|heading|altitude|vector|that|it)$/;
const slower=/\b(?:(?:(?:speak|talk|(?:say|read|give) (?:that|it|the route|the (?:taxi )?instructions)(?: back| again)?) )?(?:a (?:little|bit) )?(?:slower|(?:more )?slowly)|slow (?:it |that |things )?down(?: a (?:little|bit))?)\b/;
const pause=/\b(?:(?:(?:give (?:me|us)|need) (?:a |another |one )?|(?:just )?(?:a |one ))(?:moment|second|minutes?)|(?:need |request )?(?:a little )?more time)(?: to (?:copy(?: that)?|write(?: (?:that|it) down)?))?\b|\b(?:let (?:me|us) write (?:that|it) down|still copying)\b/;

function interpret(w,c){
  const {words,unsafe,rolling,initial,verified,ground,tower,need,facility,deny}=c;
  if(w.pending)return deny("Let "+(ground?"Ground":w.station==="departure"?"Departure":"Tower")+" finish the reply to your airplane.");
  if(ground&&w.northRamp&&(need==="taxiRead"||w.surfaceRoute?.moving)&&wantsProgressive(words)){
    // Keep the hold, crossing, and route checks. A request to hear
    // shorter instructions can never be a clearance to move.
    if(c.repeatCall&&w.surfaceRoute.issued?.wait)return c.repeatCall;
    return readMetro(w,c);
  }
  if(c.repeatCall)return c.repeatCall;
  // The pilot may already be lined up. A clearance plus a request
  // for time is never permission to move, on either side of the hold.
  if(w.station==="tower"&&["lined","hold"].includes(c.phase)&&(unsafe||rolling)&&
      (c.more||explicitlyNeedsTime(words,c.digits)))
    return deny("You said you need more time. Tell Tower separately and wait for fresh instructions.");
  if(tower&&w.air.lastOwn?.station===w.station){
    // The identity parser retains aircraft types after “that” for
    // traffic reports. Only remove the type next to the pilot's own ID.
    const body=c.digits.endsWith("that "+w.cs.typeLower+" aircraftid")?words.slice(0,-w.cs.typeLower.length):words;
    const request=body.replace(/\b(?:please|uh|um|ah)\b/g," ").replace(/ +/g," ").trim()
      .replace(/^(?:(?:liberty|summit(?: metro)?|squawk) )?(ground|tower|departure) /,(name,station)=>station===w.station?"":name)
      .replace(/^(?:(?:could|can|would) you|i(?: m| am)?|we(?: re| are)?) /,"");
    const failed=request.match(missed),speed=request.match(slower);
    if(failed||speed){
      const part=failed&&request.slice(failed[0].length).trim();
      if(speed?.[0]===request)return {act:"repeat",slow:true};
      if(failed?.index===0&&(!part||subject.test(part)))return {act:"repeat",slow:false};
      return deny("Ask for the instruction again separately from a readback.");
    }
    const waiting=request.match(pause);
    if(waiting?.[0]===request){
      if(w.station==="tower"&&["takeoff","lineup","hold"].includes(need))return {act:"more"};
      c={...c,copyPause:true};
    }else if((waiting||/\b(?:stand ?by|hold on|not ready)\b/.test(request))&&
        (unsafe||rolling||/\b(?:cross(?:ing)?|taxi via|heading|climb|descend|maintain|(?:don t|not|no|never) (?:need|give|stand ?by))\b/.test(words)||
          (need==="vector"||need==="taxiRead")&&/\d{2,}/.test(c.digits))){
      return deny("Ask for more time separately from a readback.");
    }
  }
  if(!unsafe&&!rolling){
    if(/\b(?:radio (?:check|test)|how (?:do|can) you (?:read|hear|copy)|(?:read|hear) (?:me|us)|comm? check|check (?:my |our )?(?:radio|transmitter))\b/.test(words))
      return verified(tower?initial:facility,{act:"radioCheck"});
    if(tower){
      if(/\b(?:altimeter|altimet[er]+ setting|pressure setting)\b/.test(words)&&!/\b(?:taxi|ready|inbound|with information)\b/.test(words))return verified(initial,{act:"service",line:"altimeter"});
      if(/\b(?:runway in use|active runway|which runway|what (?:is |s )?(?:the )?(?:active|runway)|landing (?:and|or) departing (?:which|what)|runway (?:are you|are we) using)\b/.test(words))
        return verified(initial,{act:"service",line:"active"});
      const greeting=words.match(/\b(?:good )?(morning|afternoon|evening)\b/);
      if(!words.replace(/\b(?:liberty|summit(?: metro)?|ground|tower|(?:good )?(?:morning|afternoon|evening)|hello|hi|howdy|with a request|request|over)\b/g,"").trim()&&
          ["ramp","departure","inbound","report","clear","exitReport","exitGround"].includes(need)){
        return verified(initial,{act:"service",line:greeting?"hello"+["morning","afternoon","evening"].indexOf(greeting[1]):"goAhead"});
      }
    }
  }
  if(need==="outsideAck"){
    if(c.conflict||unsafe||!(/\b(?:remain(?:ing)?|stay(?:ing)?|hold(?:ing)?) (?:clear of|outside)\b/.test(words)))return deny("Confirm that you’ll stay outside the Delta until Tower calls back.");
    return {act:"outsideAck"};
  }
  const departure=readDepartureQueue(w,c);
  if(departure)return departure;
  const radar=readExitCrossing(w,c)||readMetro(w,c)||readRadar(w,c)||readTransition(w,c);
  if(radar)return radar;
  const surface=readSurface(w,c);
  if(surface)return markRadarRequest(w,surface,words);
  return readAdvisory(w,c)||readTower(w,c);
}

export class FlyingWorld extends LiveWorld{
  constructor(config){
    super(config);
    this.free=config.mission==="free";
    this.taxiOnly=config.mission==="taxi";
    this.delayExercise=config.mission==="delay"?"start":null;
    // Summit starts with the notepad open and captions off for copying.
    // Keep the student's normal caption preference at the simpler fields.
    this.taxiPractice=!!this.field.metro&&(this.taxiOnly||config.mission==="taxi-in");
    this.legs=0;
    this.parkings=0;
    if(this.field.tower)this.airport={...this.airport,freqs:{...this.airport.freqs,departure:{freq:radarFrequency,label:radarName,short:"DEP"}}};
  }
  get separateApron(){return this.northRamp&&this.field.rw==="32L"&&!this.surfaceRoute?.joining&&!this.surfaceRoute?.crossed.includes("32R");}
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
    const switched=super.tune();
    if(switched&&this.station==="ground"&&this.exitCrossing?.crossed)this.expect("exitGround");
    return switched;
  }
  interpret(w,c){return interpret(w,c);}
  preview(text,voice=false){
    const reply=shortAnswer(this,text);
    if(!reply)return super.preview(text,voice);
    if(reply.issue||reply.act)return reply;
    // The complete registration was matched above. Interpret the answer
    // with the usual question-specific rules, including either/or checks.
    const decision=super.preview(reply.answer+", "+this.cs.fullSpoken,voice);
    if(decision.issue)return decision;
    if(reply.tip)decision.tip=reply.tip;
    if(voice&&reply.heard!==text)decision.heard=reply.heard;
    return decision;
  }
  snapshot(){
    const snap=super.snapshot();
    if(snap.addressees)for(const [id,a] of snap.addressees)a.p={...this.planes.get(id).p};
    snap.own.hdg=this.own.hdg;
    snap.own.remaining=this.own.remaining;
    snap.air.missed=this.air.missed;
    if(this.exitCrossing)snap.exitCrossing={...this.exitCrossing};
    if(this.radar)snap.radar={...this.radar};
    if(this.northRamp&&this.surfaceRoute)snap.surfaceRoute={...this.surfaceRoute};
    return snap;
  }
  requestStillApplies(start,parsed){
    // The mic can be held across a stop. The next Ground order is
    // still unspoken. Only carry the request, never an old readback.
    if(parsed.act==="queue"&&start.delayExercise==="waiting"&&this.need==="sequenceQuery")return true;
    return parsed.act==="taxiHelp"&&start.station==="ground"&&this.station==="ground"&&
      start.surfaceRoute?.moving&&start.surfaceRoute.legs===this.surfaceRoute?.legs&&
      this.northRamp&&this.need==="listen"&&this.own.phase==="junction"&&!this.air.lastOwn;
  }
  onReadbackError(parsed){
    if(parsed.explainID)this.air.received.at(-1).explainID=true;
    if(this.need==="departure"&&["position","wrongRunway","sayFull","negativeTakeoff","askRight"].includes(parsed.reply))
      this.departureCheck=null;
    // Store partial credit only on transmission. A preview, a low
    // confidence alternative or an old clearance cannot release a hold.
    const r=this.surfaceRoute;
    if(this.need==="taxiRead"&&r?.issued)
      r.holdDue=parsed.missingHold===r.issued.key?r.issued:null;
  }
  handleCall(p,entry){
    if(p.act==="identify"){this.repeat(false,true);return true;}
    if(p.tip)entry.tip=p.tip;
    if(p.heard){entry.original=entry.text;entry.text=p.heard;}
    if(p.studentPilot){
      this.air.studentPilot=true;
      this.note("Student pilot","You identified yourself to "+this.label+". In this exercise that controller will speak a little slower to you and leave more time to answer.");
    }
    if(p.act==="getWeather")this.observation.received=false;
    if(p.act==="atis"&&p.progressive)this.progressive=true;
    if(p.act==="radioCheck"){
      if(this.field.tower)this.aside("radio");
      else{
        const canAnswer=a=>!["parking","request","entering","rolling","rollout","final"].includes(a.phase);
        const actor=[...this.planes.values()].find(canAnswer);
        if(actor)this.traffic.offer(actor,"",draw(this,"radio",this.calls)<.5?"radio":"radioAlt",{
          priority:5,delay:.78,life:8,valid:()=>canAnswer(actor)
        });
        else this.note("Radio check","Nobody answered. A quiet frequency can’t confirm your transmitter or a clear runway.");
      }
      return true;
    }
    if(p.act==="service"){this.aside(p.line);return true;}
    if(p.act==="confirmLimit"){
      const limit=this.surfaceRoute?.waiting;
      this.aside(limit&&this.air.book.has("ground.keep"+limit)?"keep"+limit:"standbyTaxi");
      return true;
    }
    // Needing more time gives up the slot. Keep the most recent
    // departure plan for Help only. A fresh call can still change it.
    if(p.act==="more"||p.act==="immediate"&&!p.can){
      if(this.depart)this.heldPlan=this.depart;
      if(this.delayExercise&&!this.departureQuery)this.delayExercise="start";
    }
    if(processDepartureQueue(this,p,entry?.text))return true;
    if(processExitCrossing(this,p)||processRoute(this,p)||processTransition(this,p)||answerAdvisory(this,p)||processRadar(this,p)||processSurface(this,p)||processTower(this,p)||handleEntry(this,p))return true;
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
  repeat(slow=false,automatic=false){
    const a=this.lead,last=this.air.lastOwn;
    const reply={repeat:true,slow};
    if(!this.pending&&automatic&&this.need==="sequenceReady"&&this.station==="tower"){
      this.aside("queueCheck",reply);return;
    }
    const hold=this.surfaceRoute?.issued;
    // Repeat the hold itself. By the time a busy channel opens for
    // this response the departing aircraft might already be airborne.
    if(!this.pending&&this.need==="taxiRead"&&hold?.wait){
      this.aside("keep"+hold.hold,reply);return;
    }
    if(!this.pending&&this.station==="tower"&&["crossReport","clearDelta"].includes(this.need)){
      this.aside("position",reply);return;
    }
    // The original aircraft, hazard or traffic description can expire
    // without cancelling the instruction the pilot still has to copy.
    if(!this.pending&&last?.valid&&!last.valid()){
      if(this.station==="ground"&&this.need==="yieldGround"){this.aside("hold",reply);return;}
      if(this.station==="departure"&&this.need==="radarTraffic"){this.aside("trafficQuery",reply);return;}
      if(this.station==="tower"){
        if(this.need==="immediate"){this.departureInstruction();return;}
        if(this.need==="hold"){this.aside("short",reply);return;}
        if(this.need==="land"){
          // A landing clearance can no longer be confirmed if the only
          // exit is still blocked on short final. Discontinue promptly.
          if(this.own.phase==="final")this.goAround("conflict");
          else{this.release();this.offerLanding(true);}
          return;
        }
        if(this.need==="continueOne"){
          // Already near the requested point. Give a current clearance
          // or a continuation instead of requesting a report in the past.
          this.reportOne=false;
          this.offerLanding(true);
          return;
        }
        if(this.need==="continue"){this.aside("continueIn",reply);return;}
        if(this.need==="lineup"){
          const hold=()=>{this.release();this.order("correctShort","hold",{priority:9});};
          const safe=()=>this.slot==="own"&&!this.blocked&&!this.arrivalSoon()&&!this.ahead;
          if(!safe()){hold();return;}
          this.order("lineup","lineup",{valid:safe,priority:7,expired:hold});
          this.pending.slow=slow;
          return;
        }
      }
    }
    if(!this.pending&&this.station==="tower"){
      // The approach can move from base to final between the traffic
      // call and a request to repeat it. Keep the same airplane.
      if(a&&["traffic","follow"].includes(this.need)&&["base","final"].includes(a.phase)){
        const key=this.need==="traffic"?(a.phase==="base"?"trafficBase-":"traffic-"):
          a.phase==="base"?"followingBase-":"follow-";
        this.aside(key+a.id,{repeat:true,slow});
        return;
      }
      if(this.exitTurn&&["exit","exitOnly"].includes(this.need)){
        // An exit that was ahead when Tower first spoke can already
        // be behind us when the student asks for a repeat.
        const afterTurn=()=>{
          this.exitTurn=false;
          if(this.stayWithTower){
            // Ask for the parking destination as soon as we're clear.
            this.reportClear=false;
            this.exitAck=true;
            this.expect("listen");
          }else this.order("handoff","exit");
        };
        if(!beforeExitTurn(this.frame,this.own))afterTurn();
        else{
          this.order("exit","exit",{priority:7,valid:()=>beforeExitTurn(this.frame,this.own),expired:afterTurn});
          this.pending.slow=slow;
        }
        return;
      }
    }
    super.repeat(slow,automatic);
  }
  taxiClearance(){
    if(!onRadarTaxi(this)&&!groundRoute(this)&&!taxiOrder(this))super.taxiClearance();
  }
  taxiToHold(){
    if(this.own.phase==="runup")processSurface(this,{act:"leaveBay"});
    else localTaxi(this,()=>super.taxiToHold());
  }
  park(){
    localTaxi(this,()=>super.park());
  }
  departureInstruction(){
    if(startDelay(this))return;
    if(!beforeDeparture(this)&&!beforeTakeoff(this))super.departureInstruction();
  }
  expect(name){
    super.expect(name==="tune"&&this.stayWithTower?"listen":name);
    this.air.reserveReport();
  }
  order(key,need,options){
    if(need==="outboundRead"){
      // A transmission ahead of us can last past the boundary. Once
      // outside, there is no future exit to ask the pilot to report.
      options={...options,valid:()=>!this.frame.outside(this.own.p),
        expired:()=>this.order("released","released")};
    }
    if(need==="released"){
      const a=this.own;
      if(this.done||a.phase!=="outbound"||this.need==="released"||this.pending?.instruction==="tower.released")return;
      // A route timer can expire with a position report still due, or
      // after a course change that kept the flight inside Liberty's Delta.
      // Keep flying while the student finishes the exchange.
      if(this.leavingAsked||this.need==="outboundRead"||this.pending?.instruction==="tower.outboundCheck"){
        if(!a.track)trackHeading(this,"outbound",a.hdg,this.frame.localDepartureFt,{speed:10});
        return;
      }
      if(!this.frame.outside(a.p)||this.need==="vfr"||this.pending?.instruction==="tower.squawkVFR"){
        trackHeading(this,"outbound",a.hdg,this.frame.localDepartureFt,{speed:10,seconds:4,end:()=>this.order(key,need,options)});
        return;
      }
      if(!a.track)trackHeading(this,"outbound",a.hdg,this.frame.localDepartureFt,{speed:10});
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
    if(key==="handoff"&&this.stayWithTower){
      // The exit instruction expired before Tower could speak. Once
      // clear at Bravo, ask where the pilot's going before deciding
      // between a parallel crossing and a Ground handoff for taxi back.
      if(keepExitTower(this)){key="parkQuery";need="parkWithTower";}
      this.stayWithTower=this.reportClear=this.exitTurn=false;
    }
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
        this.order("outboundCheck","outboundRead",{delay:5.6});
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
    this.following=this.continuing=this.extending=false;
    this.reportPoint=this.afterTouch=this.newAfter=null;
    this.depart="closed";
    super.goAround(reason);
  }
  resetLeg(){
    this.legs++;
    this.northRamp=false;this.surfaceRoute=null;
    this.release();
    Object.assign(this,{plan:null,depart:null,optionPlan:"full",reported:false,
      question:null,entry:null,merge:null,lead:null,taxiPlan:null,afterTouch:null,
      exitAck:false,exitTurn:false,taxiWait:false,taxiQueue:false,progressive:false,
      exitCrossing:null,crossedAfterLanding:null,verifyBay:false,waitOnBravo:false,goReported:false,sequenced:false,accepted:false,
      waiting:false,standby:false,askDeparture:false,upwind:false,crossReadyAt:null,leftCall:false,outbound:false,
      following:false,continuing:false,extending:false,callBase:false,straightFinal:false,
      takingOff:false,patternAck:false,departureUntil:0,departingLead:null,short:false,
      requestedBack:false,delayTurn:false,immediateAsked:false,checkedReady:false,departureQuery:false,heldPlan:null,departureReplyAt:null,readyInquiry:null,departureCheck:null,newAfter:null,leavingAsked:false,changeTo:null,changeSide:null,afterClimb:null,stayWithTower:false,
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
      const north=this.surfaceRoute?.kind==="home";
      if(this.surfaceRoute)(this.surfaceHistory??=[]).push(this.surfaceRoute);
      this.resetLeg();
      this.northRamp=north;
      this.own.place("ramp");
      this.contact=this.air.short=this.air.studentPilot=false;
      this.note(north?"Parked at the north ramp":"Parked at the FBO","Keep listening, call for another flight or end the flight for a recap.");
      this.expect("ramp");return;
    }
    super.finish(title,incomplete);
  }
  monitor(){
    // A status question can start just before the previous aircraft
    // lifts off. Wait for the microphone before scheduling a release.
    if(this.waiting&&this.own.phase==="hold"&&this.air.keyed&&this.tuned==="tower")
      this.waitUntil=Math.max(this.waitUntil||0,this.now+.25);
    super.monitor();
    if(this.done||this.own.phase==="observer")return;
    if(!checkTransition(this))updateEntry(this);
    if(this.pending)return;
    radarMonitor(this);
    towerMonitor(this);
    if(this.northRamp)monitorTaxi(this);
    if(this.waitOnBravo&&!bravoOccupied(this))this.taxiClearance();
    if(this.need==="runupReady"&&this.field.tower&&!this.air.busy&&this.own.age>45&&!this.verifyBay){
      this.verifyBay=true;
      this.order("verifyReady","runupReady");
    }
  }
}
