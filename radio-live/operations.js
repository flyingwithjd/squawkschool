import {missedCall,groundHelp,partSlower,checkHelp} from "./reception.js?v=ab3aa35168";
import {monitorDeparture,departureReply,handleDepartureReply} from "./departure-watch.js?v=ab3aa35168";
import {readbackTurn,rememberReadback} from "./readback-turn.js?v=ab3aa35168";
import {canAskForTaxiDetails,explainIdentity} from "./identity.js?v=ab3aa35168";
import {readPilot} from "../radio/js/frequency-pilot.js?v=ab3aa35168";
import {restoreNegatives} from "../radio/js/radio-lexicon.js?v=ab3aa35168";
import {clarifyPart,repeatPart} from "./restate.js?v=ab3aa35168";
import {readReturn,handleReturn} from "./return-taxi.js?v=ab3aa35168";
import {groundStop,handleGroundStop} from "./ground-safety.js?v=ab3aa35168";
import {understand} from "./conversation.js?v=ab3aa35168";
import {pilotCorrection} from "./pilot-correction.js?v=ab3aa35168";
import {reportWording} from "./report-wording.js?v=ab3aa35168";
import {focusRequest} from "./request-parts.js?v=ab3aa35168";
import {landingRequest} from "./landing-request.js?v=ab3aa35168";
import {parkingRequest} from "./parking-request.js?v=ab3aa35168";
import {departureRequest} from "./departure-request.js?v=ab3aa35168";
import {reviewAction} from "./transmission-context.js?v=ab3aa35168";
import {shortAnswer,taxiAssistance,spokenRegistration,repeatedIdentifier} from "./replies.js?v=ab3aa35168";
import {explicitlyNeedsTime,processDepartureQueue,readDepartureQueue,startDelay} from "./departure-queue.js?v=ab3aa35168";
import {readExitCrossing,processExitCrossing,keepExitTower} from "./exit-crossing.js?v=ab3aa35168";
import {readMetro,groundRoute,processRoute,monitorTaxi} from "./metro.js?v=ab3aa35168";
import {readTransition,processTransition,checkTransition} from "./transition.js?v=ab3aa35168";
import {climbReportWindow,onGoWindow} from "./ctaf.js?v=ab3aa35168";
import {readAdvisory,answerAdvisory,askMissingPlan} from "./advisory.js?v=ab3aa35168";
import {readTower,processTower,beforeTakeoff,rollClearance,turnAway,delayDepartureTurn,onSequence,towerMonitor,beforeExit} from "./tower.js?v=ab3aa35168";
import {beforeExitTurn} from "../radio/js/frequency-traffic.js?v=ab3aa35168";
import {LiveWorld} from "./world.js?v=ab3aa35168";
import {draw} from "./channel.js?v=ab3aa35168";
import {wantsProgressive,declinesProgressive,runwayMovement,recordTaxiCorrection} from "./taxi-readback.js?v=ab3aa35168";
import {readSurface,processSurface,bravoOccupied,taxiOrder,localTaxi} from "./surface.js?v=ab3aa35168";
import {trackHeading,markRadarRequest,readRadar,onRadarTaxi,beforeDeparture,processRadar,startRadarClimb,radarMonitor} from "./radar.js?v=ab3aa35168";
import {radarName,radarFrequency} from "./radar-lines.js?v=ab3aa35168";
import {beginReturn,updateEntry,orbitOutside,handleEntry} from "./routes.js?v=ab3aa35168";
import {cancelBeforeEntry,cancellationReadback,waitAfterCancellation,watchExit} from "./traffic-delays.js?v=ab3aa35168";
import {landingReport} from "./unauthorized-landing.js?v=ab3aa35168";
import {checkTowerGo,ignoredTowerGo} from "./tower-go.js?v=ab3aa35168";
import {occupiedFinal,occupiedTouchdown,avoidDeparture} from "./ctaf-final.js?v=ab3aa35168";
import {PilotSurface} from "./pilot-surface.js?v=ab3aa35168";
import {PilotSky} from "./pilot-sky.js?v=ab3aa35168";
import {installPilotLines} from "./pilot-lines.js?v=ab3aa35168";
import {watchInstruction,watchReport,checkResponse,possibleDeviation,runwayViolation,startIncursion,finishIncursion} from "./deviation.js?v=ab3aa35168";

// These describe the reception of an instruction. “Unable to copy” must
// never decline an assigned vector, and “the crossing” isn't a readback.
// Match the whole request so that extra numbers or movements still fail.
const missed=/\b(?:unable (?:to )?copy|can(?:not| t) (?:copy|hear)|(?:did|could)(?:n t|nt| not) (?:copy|hear|catch|get)|(?:negative|no) copy|missed(?= (?:that|it|the|your|crossing|hold short)\b))\b/;
const subject=/^(?:(?:the|that|your) )?(?:last )?(?:(?:taxi |crossing |hold short )?(?:instructions?|clearance)|crossing|hold(?: short| point)?|(?:taxi )?route|call|transmission|heading|altitude|vector|that|it)$/;
// A complete, identified query about reception or addressee. No movement,
// number, or partial readback can be interpreted through this shortcut.
const lostPart=/^(?:only (?:got|copied|heard|caught) (?:the )?(?:start|beginning|end|first (?:part|half)|last (?:part|half|word)|tail end|runway|callsign|call sign)(?: of (?:it|that|your last))?|(?:your last|that|the last)(?: call| transmission)? (?:was |got |came through )?(?:broken|garbled|blocked|stepped on|cut off)|request (?:a )?(?:repeat of )?your last(?: call| transmission)?)$/;
const intendedForUs=/^(?:(?:please )?confirm (?:that )?|not sure (?:if |whether )?|don t know (?:if |whether )?)?(?:(?:that|this|your last|the last (?:call|transmission)) (?:was|is)|(?:was|is) (?:that|this|your last|the last (?:call|transmission))) (?:ours|mine|(?:meant |intended )?for (?:us|me))$/;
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
    if(need!=="listen"&&w.lastReply===w.air.lastOwn.key){
      // ASR omits apostrophes. Restrict "were" to these complete
      // reports, since "were we cleared" is a different question.
      const reception=request.replace(/^(?:im|were) /,"");
      if(lostPart.test(request)||intendedForUs.test(request)||missedCall(reception,ground))
        return {act:"repeat",slow:false};
      if(partSlower(reception))return {act:"repeat",slow:true};
      if(ground&&groundHelp(reception)){
        const route=w.surfaceRoute,order=route?.issued;
        if(need==="taxiRead"&&order&&!order.cross&&!order.wait&&!order.runwayChange&&
            !w.progressive&&!route.moving&&!route.holdDue&&!w.pilot?.ground?.motion&&order.route?.length>1)
          return {act:"taxiHelp"};
        return {act:"repeat",slow:true,tip:"Stay stopped if you’re unsure. Ask Ground for progressive taxi."};
      }
    }
    const failed=request.match(missed),speed=request.match(slower);
    if(failed||speed){
      // A pilot who missed the long clearance can ask for step-by-step
      // help in the same breath. This abandons the initial readback and
      // leaves the plane on the ramp. A crossing or hold stays mandatory.
      if(ground&&c.phase==="ramp"&&!w.field.metro&&["limit","taxiLimit","via","bay","first"].includes(need)&&
         wantsProgressive(words)&&!declinesProgressive(words)&&!runwayMovement(words)&&!unsafe&&!rolling&&
         !/\b(?:taxi(?:ing)? (?:via|on|onto)|via|hold(?:ing)?|runway|turn(?:ing)? (?:left|right))\b/.test(words)&&
         !/\d/.test(c.digits.replace(/\b1 (?:turn|step|taxiway|instruction) at a time\b/g,"")))
        return {act:"progressive"};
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
      // Standalone runway questions are handled before readbacks.
      // “Request taxi to the active runway” is a taxi request.
      const greeting=words.match(/\b(?:good )?(morning|afternoon|evening)\b/);
      if(!words.replace(/\b(?:liberty|summit(?: metro)?|ground|tower|(?:good )?(?:morning|afternoon|evening)|hello|hi|howdy|with a request|request|over)\b/g,"").trim()&&
          ["ramp","departure","inbound","report","clear","exitReport","exitGround"].includes(need)){
        return verified(initial,{act:"service",line:greeting?"hello"+["morning","afternoon","evening"].indexOf(greeting[1]):"goAhead"});
      }
    }
  }
  if(need==="outsideAck"){
    if(c.conflict||unsafe||!(/\b(?:remain(?:ing)?|stay(?:ing)?|hold(?:ing)?) (?:clear of|outside|out of (?:the |your )?(?:class )?delta)\b/.test(words)))return deny("Confirm that you’ll stay outside the Delta until Tower calls back.");
    return {act:"outsideAck"};
  }
  const parking=readReturn(w,c);
  if(parking)return parking;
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
    installPilotLines(this,this.free&&config.controls==="pilot");
    if(this.free&&config.controls==="pilot"){
      this.pilot={ground:new PilotSurface(this),sky:new PilotSky(this)};
    }
    this.delayExercise=config.mission==="delay"?"start":null;
    // Summit starts its copying exercises with captions off.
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
    if(switched&&this.station==="ground"&&this.returnTaxi)this.expect("parkRequest");
    else if(switched&&this.station==="ground"&&this.exitCrossing?.crossed)this.expect("exitGround");
    return switched;
  }
  get canRecoverLanding(){
    return this.incursion?.kind==="landing"&&this.own.phase==="final"&&!this.done;
  }
  get radioLocked(){
    return !!this.incursion&&(!this.canRecoverLanding||!!this.pending);
  }
  interpret(w,c){return interpret(w,c);}
  preview(text,voice=false,model){
    const counted=repeatedIdentifier(text);
    const p=this.parseTransmission(counted?.text??text,voice,model);
    // A close call on a repeated digit may belong to another pilot.
    // Request a fresh readback only where accepting it could advance a
    // routine exchange. Stops, go-arounds and violations keep priority.
    if(voice&&this.field.tower&&text&&this.air.atKey?.disputedID===text&&
       !p.issue&&!p.changed&&!p.incursion&&!this.incursion&&
       !canAskForTaxiDetails(this.air.atKey,text,p)&&
       ["groundStart","groundPlan","taxiCopy","metroTaxi","park","exitGround","toBay","leaveBay",
        "movementRead","movementResume","via","limit","second","last","cross","exitCross","backFirst","returnToHold",
        "depart","departureCheck","lineup","takeoff","inbound","entryInstruction","extend","follow",
        "land","vector","newHeight","setCode"].includes(p.act))
      return {issue:true,reply:"sayFull",hint:"The call sign was unclear in the audio. Repeat “"+this.cs.fullSpoken+"” with a little space between the digits."};
    if(counted&&p.act&&!p.tip&&!p.issue&&!p.incursion&&p.act!=="go")return {...p,tip:counted.tip};
    return p;
  }
  parseTransmission(text,voice,model){
    text=restoreNegatives(text);
    text=reportWording(this,focusRequest(text,this.cs));
    // A cancellation can become due while the pilot is asking for
    // confirmation. Both snapshots can say "listen" even though the
    // grant is gone. Never overwrite the queued safety instruction.
    if(this.pilot&&this.station==="tower"&&this.pending?.priority>=9&&
       ["hold","lined"].includes(this.own.phase)&&!this.incursion)
      return {act:"updated",changed:true};
    // Until touchdown the student can still act on a go-around.
    // Use the normal readback parser, but never grant a late clearance
    // or let an unrelated call turn into a different maneuver.
    if(this.canRecoverLanding){
      if(/^(?:(?:(?:we are|we're|i am|i'm) )?going[ -]around|go[ -]?around)(?: now)?[.!]?$/i.test(text.trim()))
        return {act:"go",tip:"Include your call sign when you report the go-around."};
      const action=this.rulePreview(text,voice);
      if(action.act==="go")return action;
      // A deliberate landing report on an occupied final belongs to the
      // existing instruction. Do not restart the event or end the flight
      // before touchdown. The pilot can still key up and go around.
      if(this.incursion.instruction&&this.incursion.warning!=null&&this.com.onChannel&&
         this.tuned==="tower"&&landingReport(this,text,voice,true))
        return {issue:true,declinesGo:true,hint:"Tower instructed a go-around. Transmit “going around” to start the climb."};
      return {issue:true,hint:"Go around. Report “going around” with your call sign."};
    }
    const violation=runwayViolation(this,text,voice);
    if(violation){
      if(!this.pilot||violation.incursion==="landing")return violation;
      return {act:"movementAlert",hint:violation.hint};
    }
    const departureResponse=departureReply(this,text,voice);
    if(departureResponse)return departureResponse;
    const movement=this.pilot?.ground.previewCall(text,voice)||this.pilot?.sky.previewCall(text,voice);
    if(movement)return movement;
    const stop=groundStop(this,text,voice);
    if(stop)return stop;
    const repair=pilotCorrection(this.air.atKey||this,text,voice);
    if(repair?.issue)return repair;
    if(repair?.text)text=repair.text;
    // A connector is recoverable inside a complete, phase-specific
    // phrase. Preserve "runway four", "Alpha Two", squawks and IDs.
    if(voice){
      const w=this.air.atKey||this;
      text=spokenRegistration(text,w.cs);
      if(w.station==="ground"){
        if(w.need==="ramp")text=text
          .replace(/\b(request(?:ing)? taxi) four(?= departure\b)/i,"$1 for")
          .replace(/\b(looking|asking|ready) four(?= (?:progressive )?taxi\b)/i,"$1 for");
        if(w.need==="runupReady")text=text.replace(/\bready two(?= taxi\b)/i,"ready to");
        if(w.need==="bay"&&w.field.id==="KSQM")
          text=text.replace(/\b(alpha|bravo) two(?= the run[ -]?up area\b)/i,"$1 to");
        if(["clear","taxiRead","exitGround","park"].includes(w.need))
          text=text.replace(/\btaxi(?:ing)? two(?= the (?:north |fbo )?(?:ramp|apron)\b)/i,part=>part.slice(0,-3)+"to");
      }
      // On the far side of the hold marking “clear at Echo” is a
      // location report. Keep every taxiway, runway and COM digit, and
      // never rewrite “cleared to”, “cleared for” or a clearance on final.
      if(w.station==="tower"&&w.own.phase==="clear"&&["exit","exitOnly","clearTower"].includes(w.need))
        text=text.replace(/\bcleared(?= (?:at |of (?:the )?runway ))/i,"clear");
      if(w.station==="tower"&&w.need==="immediate")text=text.replace(/\bready four(?= immediate departure\b)/i,"ready for");
    }
    const parse=t=>this.rulePreview(t,voice);
    const initial=explainIdentity(this,text,parse(text));
    const fallback=()=>understand(this,text,voice,initial,parse);
    const request=parkingRequest(this,text,initial,parse,model,fallback)||
      departureRequest(this,text,initial,parse,model,fallback)||
      landingRequest(this,text,initial,parse,model,fallback);
    if(request)return reviewAction(this,text,voice,request);
    const resolved=understand(this,text,voice,initial,parse,model);
    const decision=checkHelp(clarifyPart(this,text,voice,reviewAction(this,text,voice,resolved,model),model),text);
    return readbackTurn(this,text,voice,decision,(t,fix)=>{
      // A position belongs to the moment of the report. While Tower
      // asks for another item the plane can pass midfield or the next
      // mile mark. Grade only that first report at the original fix,
      // on the same leg. Tower still works with the live aircraft.
      const w=this.air.atKey||this;
      const sameLeg=w.need==="report"?w.own.phase==="downwind":["base","final","inbound"].includes(w.need)&&w.own.phase===w.need;
      if(fix&&sameLeg&&(w.need!=="inbound"||w.own.p.ft===fix.ft&&Math.hypot(fix.u-w.own.p.u,fix.v-w.own.p.v)<=w.frame.nm)){
        const original={...w,own:{...w.own,p:fix}};
        return reviewAction(this,t,voice,readPilot(original,t,voice,this.interpret));
      }
      return reviewAction(this,t,voice,understand(this,t,voice,parse(t),parse));
    });
  }
  rulePreview(text,voice=false){
    text=cancellationReadback(this,text);
    const reply=shortAnswer(this,text);
    if(!reply){
      const p=super.preview(text,voice);
      if(p.reply!=="sayFull")return p;
      const request=taxiAssistance(this,text);
      if(!request)return p;
      const help=super.preview(request,voice);
      // The bare tail can ask for help on an established channel. It can
      // never be credited for a clearance, hold, crossing or route.
      return help.act==="taxiHelp"?{...help,tip:"Use “"+this.cs.fullSpoken+"” until Ground shortens your call sign."}:p;
    }
    if(reply.issue||reply.act)return reply;
    // The complete registration was matched above. Interpret the answer
    // with the usual question-specific rules, including either/or checks.
    const decision=super.preview(reply.answer+", "+this.cs.fullSpoken,voice);
    if(decision.issue)return decision;
    if(reply.tip)decision.tip=reply.tip;
    if(voice&&reply.heard!==text)decision.heard=reply.heard;
    return decision;
  }
  // Keep the addressed turn distinct from the outstanding clearance.
  // Intervening traffic doesn't erase it. A cut call or retune does.
  get lastReply(){
    const q=this.air.received.findLast(q=>q.own);
    if(q&&q.visit===this.com.visit&&q.station===this.station&&!q.cut&&!q.offset&&
       q.serial!==this.air.active?.serial&&this.now-q.time<90)return q.key;
  }
  snapshot(){
    // A blocked mic or an empty recognition result may never reach send().
    // Even that key-up is evidence the pilot tried to respond.
    if(this.air.keyed)this.towerCheck=null;
    const snap=super.snapshot();
    snap.lastReply=this.lastReply;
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
    // A call started on the roll still describes this same climb.
    if(parsed.act==="onGo")return onGoWindow(start)&&onGoWindow(this)&&start.onGo===this.onGo;
    if(parsed.act==="climbReport")return climbReportWindow(start)&&climbReportWindow(this)&&start.touches===this.touches;
    // The turn onto the centerline can finish while the pilot is
    // transmitting. The same line-up restriction is still in force.
    if(parsed.incursion==="takeoff"&&start.own.phase==="entering"&&this.own.phase==="lined"&&
       start.need==="listen"&&this.need==="listen"&&start.runway==="own"&&this.runway==="own"&&!this.pending)return true;
    // The mic can be held across a stop. The next Ground order is
    // still unspoken. Only carry the request, never an old readback.
    if(parsed.act==="queue"&&start.delayExercise==="waiting"&&this.need==="sequenceQuery")return true;
    return parsed.act==="taxiHelp"&&start.station==="ground"&&this.station==="ground"&&
      start.surfaceRoute?.moving&&start.surfaceRoute.legs===this.surfaceRoute?.legs&&
      this.northRamp&&this.need==="listen"&&this.own.phase==="junction"&&!this.air.lastOwn;
  }
  onReadbackError(parsed){
    if(!parsed.retryDeparture)this.departureWatch=null;
    this.towerCheck=null;
    if(parsed.incursion){startIncursion(this,parsed);return;}
    if(parsed.declinesGo&&this.canRecoverLanding&&this.incursion.instruction)
      this.incursion.pilot=this.air.received.at(-1)?.serial;
    if(parsed.explainID)this.air.received.at(-1).explainID=true;
    if(parsed.downwindOnly)askMissingPlan(this);
    if(this.need==="departure"&&["position","wrongRunway","sayFull","negativeTakeoff","askRight"].includes(parsed.reply))
      this.departureCheck=null;
    // Store partial credit only on transmission. A preview, a low
    // confidence alternative or an old clearance cannot release a hold.
    recordTaxiCorrection(this,parsed);
    rememberReadback(this,parsed);
    const r=this.surfaceRoute;
    if(this.need==="taxiRead"&&r?.issued)
      r.holdDue=parsed.missingHold===r.issued.key?r.issued:null;
  }
  handleCall(p,entry){
    if(p.act==="updated"&&p.changed){entry.changed=true;return true;}
    if(handleDepartureReply(this,p))return true;
    // An actual answer, even a request to repeat, ends the silence.
    // A new check has to follow the controller's next response.
    this.departureWatch=null;
    // "Listen" at a runway end can mean either waiting for a slot or
    // holding a read-back authorization. Only the former is a hold.
    const ground=this.pilot?.ground;
    if((p.act==="confirmHold"||p.act==="checkDeparture")&&this.need==="listen"&&
        this.station==="tower"&&ground?.permission&&ground.entryAllowed()&&!ground.motion)
      return ground.handle({...p,act:"movementRepeat"});
    if(p.act==="checkDeparture"&&p.lineUpOnly&&this.need==="lineup"&&this.slot==="own"){
      this.resetResponseTime();
      this.aside("readLineupOnly");return true;
    }
    if(p.act==="repeat"&&p.part==="runway"&&this.air.lastOwn?.serial===p.orderSerial){
      this.resetResponseTime();
      this.aside("restateRunway"+p.rw);return true;
    }
    if(p.act!=="repeat"&&p.act!=="copyTime"&&p.act!=="copyLater")this.readbackTurn=null;
    if(this.pilot&&(this.pilot.ground.handle(p)||this.pilot.sky.handle(p)))return true;
    if(p.act==="go"&&this.canRecoverLanding)this.incursion=null;
    if(handleGroundStop(this,p)||repeatPart(this,p))return true;
    this.towerCheck=watchReport(this,p);
    if(p.act==="noLandingClearance")return true;
    if(p.act==="report"&&p.checkPlan&&this.station==="tower"){
      // Keep the verified position. Neither the previous plan nor a
      // hypothetical new one should trigger a landing instruction.
      this.reported=true;
      this.order("downwindPlan","intend");
      return true;
    }
    if(p.act==="identify"){this.repeat(false,true);return true;}
    if(p.tip)entry.tip=p.tip;
    if(p.heard){entry.original=entry.text;entry.text=p.heard;}
    if(p.studentPilot){
      this.air.studentPilot=true;
      this.note("Student pilot","You identified yourself to "+this.label+". In this exercise that controller will speak a little slower to you and leave more time to answer.");
    }
    if(p.act==="getWeather"){
      this.observation.received=false;
      this.observation.leftEarly=false;
    }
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
    if(handleReturn(this,p))return true;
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
  taxiConflict(){
    const a=this.blockedExit;
    if(a?.phase==="final"&&this.planes.get(a.id)===a)return a;
    return super.taxiConflict();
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
    this.groundStop=null;
    this.departureWatch=null;
    super.expect(name==="tune"&&this.stayWithTower?"listen":name);
    this.air.reserveReport();
  }
  stopDeparture(){
    const g=this.pilot?.ground;
    const lineOnly=this.own.phase==="hold"&&(this.need==="lineup"||g?.permission?.kind==="lineup");
    if(g){
      g.permission=null;
      g.paused=null;
      g.clearSelection();
    }
    if(!lineOnly)return super.stopDeparture();
    // The student was allowed to enter, never cleared to roll. Withdraw
    // entry with a runway hold and state the current traffic reason.
    this.release();
    this.waiting=false;
    this.order("short","hold",{priority:9,delay:.25});
    this.note("Hold short","Traffic closed the gap before you entered. Stay behind the line and read back the runway hold.");
  }
  order(key,need,options){
    // A delayed clearance or taxi timer cannot supersede a safety call.
    if(this.incursion&&options?.priority!==10)return;
    const ground=this.pilot?.ground;
    if(this.station==="tower"&&ground?.permission&&(need==="hold"||need==="inPosition")){
      ground.permission=null;
      if(need==="hold"&&this.own.phase==="hold")this.release();
    }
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
    this.towerCheck=watchInstruction(this,need);
  }
  launch(){
    if(cancelBeforeEntry(this))return;
    if(this.radarClearance==="pattern"){
      this.code="1200";this.radar=this.radarClearance=null;
    }
    if(this.pilot)return this.pilot.ground.arm("takeoff");
    super.launch();
  }
  rollAuthorized(){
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
    if(this.free&&!this.field.tower&&this.depart){
      // A CTAF report can change the plan after climb() took its snapshot.
      // Let the original roll and climb finish before choosing a route.
      closed=this.depart==="closed";
      this.onGo=null;
    }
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
    if(closed&&this.pilot?.sky.crosswindWindow())return;
    super.departureEnd(closed);
  }
  leavePattern(){
    if(delayDepartureTurn(this))return;
    super.leavePattern();
    // A pilot who just reported leaving on the go has already told
    // traffic the direction. Avoid requesting that same call twice.
    if(!this.field.tower&&this.leftCall&&this.need==="leaving"){
      this.expect("listen");
      this.traffic.hear("outbound");
    }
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
    if(ignoredTowerGo(this))return;
    if(occupiedFinal(this))return occupiedTouchdown(this);
    beforeExit(this);
    super.touchdown();
    this.onGo=this.free&&!this.field.tower&&this.own.phase==="rolling"&&this.finishPlan==="tng"?this.touches:null;
    if(this.onGo)this.leftCall=false;
    if(this.own.phase==="rolling"&&this.afterTouch)this.depart=this.afterTouch;
    if(this.own.phase!=="rollout")this.stayWithTower=false;
  }
  goAround(reason){
    this.onGo=null;
    this.awaitReport=this.stayWithTower=false;
    this.following=this.continuing=this.extending=false;
    this.reportPoint=this.afterTouch=this.newAfter=null;
    this.depart="closed";
    super.goAround(reason,occupiedFinal(this)?avoidDeparture(this):undefined);
  }
  resetLeg(){
    this.legs++;
    this.onGo=null;
    this.northRamp=false;this.surfaceRoute=null;
    this.release();
    Object.assign(this,{plan:null,depart:null,optionPlan:"full",reported:false,
      question:null,entry:null,merge:null,lead:null,taxiPlan:null,afterTouch:null,returnTaxi:null,
      exitAck:false,exitTurn:false,taxiWait:false,taxiQueue:false,progressive:false,
      exitCrossing:null,crossedAfterLanding:null,verifyBay:false,waitOnBravo:false,goReported:false,sequenced:false,accepted:false,
      waiting:false,standby:false,askDeparture:false,upwind:false,crossReadyAt:null,leftCall:false,outbound:false,
      following:false,continuing:false,extending:false,callBase:false,straightFinal:false,
      takingOff:false,patternAck:false,departureUntil:0,departingLead:null,short:false,
      requestedBack:false,delayTurn:false,immediateAsked:false,checkedReady:false,departureQuery:false,heldPlan:null,departureReplyAt:null,readyInquiry:null,departureCheck:null,newAfter:null,leavingAsked:false,changeTo:null,changeSide:null,afterClimb:null,stayWithTower:false,
      navigation:null,returnPlan:null,returnHandoff:false,returning:false,outsideUntil:null,identUntil:0,awaitReport:false,reportPoint:null,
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
    if(incomplete){
      const deviation=possibleDeviation(this);
      if(deviation)this.done.deviation=deviation;
    }
  }
  monitor(){
    this.passengers?.tick();
    if(this.pilot&&!this.incursion&&!this.done&&this.own.phase!=="observer"){
      this.pilot.ground.tick();
      this.pilot.sky.tick();
    }
    if(this.done)return;
    if(this.incursion){finishIncursion(this);return;}
    if(occupiedFinal(this))return;
    checkTowerGo(this);
    waitAfterCancellation(this);
    watchExit(this);
    // A status question can start just before the previous aircraft
    // lifts off. Wait for the microphone before scheduling a release.
    if(this.waiting&&this.own.phase==="hold"&&this.air.keyed&&this.tuned==="tower")
      this.waitUntil=Math.max(this.waitUntil||0,this.now+.25);
    if(this.free&&this.own.phase==="hold"&&this.need==="lineup"&&this.blocked){
      this.stopDeparture();return;
    }
    // A queued clearance that Tower hasn't spoken yet cannot authorize
    // the takeoff roll the pilot is announcing on a still-keyed mic.
    if(this.free&&this.own.phase==="lined"&&this.air.keyed&&this.tuned==="tower")
      this.readyAt=Math.max(this.readyAt||0,this.now+.25);
    super.monitor();
    if(this.done||this.own.phase==="observer")return;
    if(!checkTransition(this))updateEntry(this);
    if(this.pending)return;
    if(!this.pilot?.sky.manual?.assignment)radarMonitor(this);
    towerMonitor(this);
    checkResponse(this);
    monitorDeparture(this);
    if(this.northRamp)monitorTaxi(this);
    if(this.waitOnBravo&&!bravoOccupied(this))this.taxiClearance();
    if(this.need==="runupReady"&&this.field.tower&&!this.air.busy&&this.own.age>45&&!this.verifyBay){
      this.verifyBay=true;
      this.order("verifyReady","runupReady");
    }
  }
}
