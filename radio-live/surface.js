import {reserveExit} from "./traffic-delays.js?v=b64da88581";
import {originNorth,atNorth,wantsProgressive,declinesProgressive,checkTaxiReadback,remainingTaxiPart,clearAtExit,unassignedMove,runwayMovement} from "./taxi-readback.js?v=b64da88581";
import {point} from "../radio/js/frequency-motion.js?v=b64da88581";
import {reportsClear} from "../radio/js/frequency-position.js?v=b64da88581";
import {draw} from "./channel.js?v=b64da88581";

const route=taxiways=>({taxiways,taxiCritical:true});
const yes=/\b(?:affirm(?:ative)?|yes|yep|yeah|that s right|correct|you bet|sure|we do|i do)\b/;
const no=/\b(?:negative|no|nope|don t|do not|won t|without|skip|already done|not today)\b/;
const bay=/\b(?:run ?ups?|run ?up (?:area|pad)|run ?up bay|run it up|run our checks|engine checks?|warm ?up)\b/;
const finished=/\b(?:ready (?:to (?:go|taxi|roll)|for (?:departure|takeoff))|already (?:did|done|run ?up)|(?:got|have) (?:it|that) taken care of|all set|(?:checks?|run ?up) (?:is |s |are )?(?:all )?(?:completed?|done|finished|out of the way|behind (?:us|me)|taken care of)|(?:completed|did|finished(?: with)?|(?:ve |have |had )?done(?: with)?) (?:the |our |my )?(?:run ?up|engine checks?))\b/;
const parked=/\b(?:fbo|f b o|ramp|parking|park|tie ?downs?|apron|hangars?)\b/;
const again=/\b(?:taxi(?:ing)? back|back (?:out|to (?:the )?runway)|another (?:trip|lap|departure|circuit|takeoff|one)|for (?:takeoff|departure)|back for (?:closed|pattern)|do it again)\b/;
const departureEnd=/\b(?:back to (?:the )?runway|for (?:takeoff|departure))\b/;
const hold=/\bhold(?:ing)? (?:short|position)\b/;
const dangerous=/\b(?:cross(?:ing)?|through|past|beyond|enter(?:ing)? (?:the )?runway|line up|cleared)\b/;

// “Ready to taxi when able” asks Ground to respond at its convenience.
// Strip only terminal courtesies for the readiness test. Do not change
// the call being graded or turn “when we finish” into a completed check.
function readinessReport(words){
  const courtesy=/\b(?:(?:when|if|whenever) (?:able|possible)|(?:when|whenever|if) you (?:can|(?:are|re)(?: able| ready)?|(?:get|have) (?:a chance|a moment|time))|at your convenience)(?: (?:please|thanks|thank you|over|sir|ma am))*$/;
  return words.replace(courtesy,"").trim();
}
function pendingChecks(words){
  const unfinished=/\b(?:not|never|isn t|aren t|haven t|hasn t|hadn t|didn t|can t|cannot|unable to) (?:quite |yet |been |to |able to )?(?:do|done|finish(?:ed)?|complete[ds]?|all set|ready|taxi|continue|run ?up|say|have)\b/;
  const later=/\b(?:will|ll|should|going to) (?:be |have )?(?:ready|done|finish(?:ed)?|complete[ds]?|taxi|call|report|advise)\b/;
  const time=/\b(?:still|incomplete|another minutes?|more time|almost ready|nearly ready|(?:ready|done|complete|taxi) (?:soon|shortly|later)|in (?:about )?(?:\w+ ){0,3}(?:bit|moments?|minutes?|seconds?))\b/;
  return unfinished.test(words)||later.test(words)||time.test(words);
}

function bayChoice(words,answering=false){
  // When Ground offers the pad, a check that is still due answers the
  // question. Do not treat being unable to do it as a completed run-up.
  if(answering&&/^(?:(?:roger|affirmative|yes|yeah|yep|well|actually) )?(?:(?:i|we) )?(?:have not|haven t|didn t|did not) (?:already )?(?:do|done|finish|finished|complete|completed) (?:the |a |my |our )?(?:run ?up|engine checks?)(?: yet)?(?: thanks)?$/.test(words))return true;
  // Ready to leave parking doesn't answer whether a stop is needed.
  if(!answering)words=words.replace(/\bready to taxi\b/g," ");
  if(/\b(?:take|have|use|need|like|want) (?:a |the )?(?:quick |short )?(?:run ?up|run ?up area|pad|bay)\b/.test(words))
    words=words.replace(/ if you (?:don t|do not|wouldn t) mind(?: please)?$/,"");
  // "Ready to taxi" and "ready for departure" are different answers.
  // The first can include a stop for engine checks along the way.
  // "Unable to use that pad" is different from "unable to skip my
  // run-up". An inability to finish checks never means they're complete.
  if(/\b(?:unable to|can t|cannot|won t|can not) (?:use|take|make it to|go to|accept|fit in) (?:a |that |the |this )?(?:run ?up|bay|pad|area|spot)\b/.test(words))return false;
  if(/\b(?:unable to|can t|cannot|can not|couldn t|didn t|haven t|have not|hadn t) (?:do|complete|finish|done|completed|finished) (?:the |a |our |my )?(?:run ?up|engine checks?)\b/.test(words))return null;
  const request=words.replace(/\b(?:no (?:need for|request for)|(?:not|won t|don t) (?:going to )?(?:need|want|request(?:ing)?|like))\b/g," ");
  if(/\b(?:need|want|request(?:ing)?|would like) (?:to do |to |for )?(?:the |a |our |my )?(?:run ?up|engine checks?)\b/.test(request))return true;
  if(finished.test(words)&&!/\b(?:not|almost|when|after|if|once|nearly)\b/.test(readinessReport(words))&&!pendingChecks(words))return false;
  if(no.test(words)||/\b(?:not (?:going to )?(?:need|want|require)|run ?up (?:is )?not (?:needed|required))\b/.test(words))return false;
  if(bay.test(words)||yes.test(words))return true;
  return null;
}

// In a pre-taxi request "one turn at a time" is a quantity and "to
// pick up flight following" is a plan. The number tokenizer can hear
// them as runway 1 or 2. Only omit the optional runway check when there
// is no runway reference or other number left. Always grade the original
// transmission, including every runway side, on a clearance readback.
function rampRunway(c){
  const offered=c.need==="bayQuery"||c.need==="bayConfirm";
  const details=offered?c.digits.replace(/\ba (?:short|quick|brief) 1(?= (?:aircraftid|please|thanks|to check|for us)\b|$)/," "):c.digits;
  const words=details.replace(/\b1 (?:(?:taxi )?(?:step|instruction|turn|taxiway|leg) )?(?:at )?a time\b/g," ")
    // A plan for a few laps is not a request for Runway 4. Keep any
    // runway actually named, even when it precedes the same phrase.
    .replace(/\b(taxi(?: out)?|heading out|going out|with you|staying|requesting|ready) (?:for|4) (?=(?:some |a few |a couple (?:of )?)?(?:(?:left|right) )?(?:closed traffic|pattern work|laps|circuits|touch and go(?:es)?)\b)/g,"$1 ")
    .replace(/\bsome (?:left|right) closed traffic\b/g,"some closed traffic")
    .replace(/\b(?:like|want|need|plan|looking) 2 (?=(?:get|pick up|stay|remain|work|fly|do|talk|head|leave|depart)\b)/g," ")
    .replace(/\b(?:ask|asking|looking|waiting|ready|request|requesting) 4 (?=(?:progressive )?taxi\b)/g," ")
    .replace(/\b(?:going 2 need|good 2 go|ready 2 go)\b/g," ")
    .replace(/\b4 (?=us\b|me\b|now\b|today\b|this (?:trip|flight)\b)/g," ")
    .replace(/\bright (?:now|away|here)\b/g," ")
    .replace(/\b4 (?=(?:a |the )?(?:flight following|run ?up|traffic advisories)\b)/g," ");
  if(/\brunway\b|\d|\b(?:left|right|center)\b/.test(words))return c.optional;
  return {};
}
const delayTaxi=/\b(?:not (?:yet |quite )?(?:ready (?:for|to) )?(?:progressive )?taxi|(?:no|negative|unable|cannot|can t|cancel|hold off on) (?:for |to |the )?(?:progressive )?taxi|(?:not|don t|won t) (?:need|want|request(?:ing)?) (?:a |to )?taxi|ready (?:for|to) taxi (?:once|after|in a|in about|when we))\b/;
const deniesLocation=/\b(?:not|aren t|isn t|negative) (?:on |at |from |by )?(?:the )?(?:north )?(?:f ?b ?o|ramp|parking|apron|hangar|tie ?down)\b/;

// These are requests, instructions, readbacks and position reports. Only a
// matching readback (or a CTAF self-announcement) may start a taxi track.
export function readSurface(w,c){
  const {ground,traffic,phase,need,words,unsafe,conflict,rolling,ready,more,wrongSide,
    direction,depart,pattern,leaving,ask,grade,verified,deny,facility,initial,runway,optional}=c;
  if(!ground&&!traffic)return;
  const atRamp=!(ground&&deniesLocation.test(words))&&(w.northRamp?originNorth(w,words):parked.test(words));
  const taxi=/\b(?:taxi(?:ing)?|progressive|ready to roll)\b/.test(words);
  const progressive=wantsProgressive(words);
  // Summit's explicit crossings have already been checked by readMetro.
  // A taxi route or frequency readback here never grants runway access.
  const entering=ground?runwayMovement(words):dangerous.test(words);
  if(ground&&(entering||/\b(?:rolling|take ?off)\b/.test(words.replace(/\bfor (?:another )?take ?off\b/g," "))))
    return deny("Stay clear of the runway. Read back only the movement or frequency Ground assigned.");
  const short=/\bhold(?:ing)? short\b/.test(words);
  if(ground&&short&&["ramp","bayHold","surfaceHold"].includes(need))
    return deny("Stay where you are. Ground hasn’t issued a taxi route yet.");
  if(ground&&need==="switch"&&short&&!grade({holdShort:w.field.rw}).passed)
    return deny("You’re holding short of Runway "+w.field.rw+". Check the runway before switching to Tower.");
  const dangerousMove=unsafe||rolling||entering;
  const badRead=dangerousMove||conflict||ask;
  const hasBay=bay.test(words),back=again.test(words);
  if(ground&&phase==="ramp"&&["ramp","spot","atis","groundPlan","bayQuery","bayConfirm"].includes(need)){
    if(delayTaxi.test(words)||/\b(?:not|isn t|aren t) (?:looking|asking) for (?:progressive )?taxi\b/.test(words))
      return deny("Stay on the ramp. Tell Ground when you’re ready to taxi.");
    if(progressive&&declinesProgressive(words))
      return deny("If you want one turn at a time, ask Ground for progressive taxi.");
    if(need==="spot"||need==="atis"){
      if(dangerousMove||hold.test(words)||/\btaxi(?:ing)? via\b/.test(words))
        return deny("Stay on the ramp. Wait for Ground to issue taxi instructions.");
      if(need==="spot"&&!atRamp)return w.northRamp?
        deny("You’re on the north ramp by Alpha. The FBO is across the field.","northSpot"):
        deny("Give your current position on the FBO ramp.","saySpot");
      if(wrongSide||new Set(direction).size>1||pattern&&leaving)return deny("Give one departure plan.");
      // A supplemental request cannot bypass a missing ATIS confirmation.
      const details={act:need,progressive,advised:depart,wants:hasBay?bayChoice(words):null};
      if(need==="spot")return verified(rampRunway(c),{...details,atis:grade({atis:true}).passed});
      return verified({...rampRunway(c),atis:true,verifyAtis:!w.gettingWeather,
        answering:[w.field.short.toLowerCase()+" ground","ground"]},details,"code"+w.info);
    }
  }
  const returning=phase==="clear"&&!w.field.metro;
  const toBay=returning&&hasBay&&bayChoice(words)===true;
  const libertyFree=ground&&w.free&&w.field.id==="KSQM";
  if(libertyFree&&returning&&atRamp&&departureEnd.test(words))
    return deny("Give one destination, parking at the FBO or taxi back for departure.");
  if(libertyFree&&need==="last"&&(atRamp||hasBay))
    return deny("Read back the turn onto "+w.field.hold+" and hold short of Runway "+w.field.rw+".","repeatHold");
  // CTAF pilots need no taxi clearance. They can omit a taxiway, but
  // an announced route must still match the pavement they're about to use.
  if(traffic&&w.free&&taxi&&phase==="ramp"&&need==="ramp"){
    // Reporting base traffic and saying "we'll wait for you" is compatible
    // with taxiing up to the hold line. A negative or anticipated taxi is not.
    const negated=conflict||delayTaxi.test(words)||deniesLocation.test(words)||
      /\b(?:haven t|aren t|isn t|stopped|holding position|stand ?by|cancel|disregard|after|once|until|when|if|can (?:we|i)|could (?:we|i)|should (?:we|i)|request(?:ing)?|ready to taxi|waiting to taxi|they|he|she|another aircraft|traffic is taxiing|clear of|from (?:the )?(?:runway|taxiway|run ?up|exit))\b/.test(words);
    if(negated)return deny("Stay on the ramp. Announce your taxi when you start moving.");
  }
  if(traffic&&w.free&&need==="clear"&&phase==="clear"){
    // A position report can accompany somebody else's intentions. The
    // exit branches toward parking and the departure end here, so wait
    // at the exit if neither turn describes our own current plan.
    const other=/\b(?:they|he|she|said|says|heard|asked|told|someone|somebody|other (?:plane|pilot|aircraft)|(?:traffic|aircraft|plane|pilot|skyhawk|cessna|cherokee|piper|archer|bonanza|mooney) (?:is|s|will|wants?|has|plans?|going|taxiing))\b/;
    const deciding=/\b(?:maybe|may|might|possibly|perhaps|considering|thinking about|deciding|haven t decided|undecided|not sure|still thinking|whether|unless|if|waiting to|going to wait|stand ?by|holding (?:here|position)|should (?:we|i)|can (?:we|i)|could (?:we|i)|ready to taxi)\b/;
    const departurePlan=/\b(?:for (?:another |one more )?(?:take ?off|lap|departure|circuit)|back to (?:the )?runway)\b/;
    if(other.test(words)||deciding.test(words)||delayTaxi.test(words)||atRamp&&departurePlan.test(words))
      return deny("Stay clear of the runway. Tell traffic your own taxi plan when ready.");
    if((back||departurePlan.test(words))&&!atRamp&&!taxi&&!toBay)
      return deny("Announce that you’re taxiing back for departure, or say you’re going to parking.");
  }
  if(traffic&&taxi&&(need==="ramp"||need==="clear")){
    if(dangerousMove)return deny("Stay off the runway. Announce your taxi route on Alpha.");
    if(/\b(?:via|taxiway)\b/.test(words)||toBay&&/\b(?:on|onto)\b/.test(words)){
      const end=need==="ramp"?w.field.ops.entry:w.field.ops.off;
      const points=[...c.digits.matchAll(/\b(alpha|alfa|[a-z]) ?(\d+)\b/g)];
      const wrong=points.some(([,name,n])=>name[0].toUpperCase()+n!==end);
      // “Via Alpha, Alpha Four” adds the correct connector to the
      // parallel. Never let that connector mask a wrong taxiway.
      const matches=legs=>grade({...route(legs),announceTaxi:true}).passed;
      if(wrong||!matches(["A"])&&!(points.length&&matches(["A","A"]))){
        if(toBay)return deny("You exited at "+w.field.exit+". Taxi via Alpha to the run-up area.");
        return deny(need==="ramp"?"Taxi via Alpha to "+w.field.hold+".":"You exited at "+w.field.exit+". Taxi via Alpha to "+(back&&!atRamp?w.field.hold:"the ramp")+".");
      }
    }
  }
  // A correct list of taxiways can still include a wrong turn. From
  // the runway exit, parking and another departure use opposite turns.
  if(ground&&!w.field.metro&&["via","limit","proceed","bay","taxiLimit","bayExit","taxiBack","park"].includes(need)||traffic&&toBay){
    const f=w.field;
    for(const [,side,name] of words.matchAll(/\b(left|right)(?: turn)? (?:on(?:to)? |at |to )?(?:taxiway )?(\w+)\b/g)){
      const is=t=>name===t.toLowerCase()||name===t[0].toLowerCase();
      if(is(f.hold)&&side!==f.entryHand)return deny("Check the turn onto "+f.hold+".");
      const turn=need==="taxiBack"||toBay?f.entryHand:f.apronHand;
      if(is(f.taxiway)&&side!==turn&&(phase==="ramp"||phase==="clear"))
        return deny("Turn "+turn+" onto "+f.taxiway+".");
    }
  }
  if(need==="ramp"){
    if(dangerousMove||(!taxi&&!hasBay&&!(ground&&progressive)))return;
    if(wrongSide||new Set(direction).size>1||pattern&&leaving)return deny("Give one departure plan. Check the traffic pattern on the strip.");
    if(traffic){
      if(!hasBay||bayChoice(words)!==true){
        if(!w.free||atRamp||!taxi||phase!=="ramp")return;
        // At our two single-runway fields the route ends short of the
        // runway. A missing origin merits a tip, never runway authority.
        if(!/\btaxi(?:ing)? (?:to|via|for|on)\b/.test(words)||progressive||
            /\b(?:on (?:the )?runway|into position|back ?taxi|taxi(?:ing)? back|to (?:the )?(?:ramp|fbo|hangar)|runway (?:left|right)|hold(?:ing)? short|at the hold)\b/.test(words)||
            /\b(?:we(?: re| are)?|i(?: m| am)?) (?:on|turning) (?:the )?(?:left |right )?(?:base|final|downwind|crosswind)\b/.test(words))
          return deny("Report your taxi from the ramp to Runway "+w.field.rw+" via Alpha.");
        return verified({...facility,...runway,taxiways:["A"],announceTaxi:true,taxiCritical:true},
          {act:"via",tip:"Include “from the ramp” so traffic knows where to look."});
      }
      if(!taxi||!atRamp&&!w.free||/\b(?:clear of|from (?:the )?(?:runway|taxiway|run ?up|exit))\b/.test(words))
        return deny("You’re on the ramp. Announce taxi to the run-up area via Alpha.");
      return verified({...facility,...optional,...route(["A"])},{act:"toBay",tip:atRamp?"":"Include “from the ramp” so traffic knows where to look."});
    }
    const wants=hasBay||finished.test(words)?bayChoice(words):null;
    // “Request taxi to the active runway” leaves the assignment to
    // Ground. If the pilot names a number or side, still check it.
    const request=c.digits.replace(/\brunway in use\b/,"active runway")
      .replace(/\btaxi to the runway\b/,"taxi to the departure runway");
    const target=c.voice?request.replace(/\b((?:active|departure) runway) 4 (?=departure\b|takeoff\b)/,"$1 for"):request;
    const generic=/\btaxi(?: (?:to|for))? (?:the )?(?:active|departure) runway\b/.test(target)&&
      !/\d|\b(?:runway|left|right|center)\b/.test(target.replace(/\b(?:active|departure) runway\b/,""));
    return verified(generic?initial:{...initial,...rampRunway(c)},{act:"groundStart",progressive,wants,atRamp,
      tip:w.northRamp&&atRamp&&!atNorth(words)?"Use “north ramp” at Summit to distinguish it from the FBO.":"",
      advised:depart,atis:grade({atis:true}).passed});
  }
  if(ground&&["bayQuery","bayConfirm"].includes(need)){
    if(dangerousMove||hold.test(words))return deny("Stay on the ramp. Say if you need the run-up area.");
    const wants=bayChoice(words,true);
    if(progressive&&wants===null)return {act:"progressive"};
    if(wants===null)return deny("Tell Ground if you need the run-up area or you’re ready to go.");
    const ambiguous=need==="bayQuery"&&w.air.lastOwn?.key==="ground.needBay_2"&&!hasBay&&!finished.test(words);
    return verified(rampRunway(c),{act:"bayChoice",wants,ambiguous,progressive});
  }
  if(need==="groundPlan"){
    if(dangerousMove||!depart||conflict||wrongSide||pattern&&leaving||new Set(direction).size>1)
      return deny("Tell Ground your planned direction of departure, or say you’re staying in the pattern.");
    return verified(rampRunway(c),{act:"groundPlan",depart,progressive});
  }
  if(ground&&phase==="ramp"&&["via","limit","first","bay","taxiLimit"].includes(need)&&
    hasBay&&ask&&!dangerousMove&&!hold.test(words)){
    return verified(optional,{act:"bayChoice",wants:bayChoice(words),progressive});
  }
  // A request from an exit is distinct from a clearance to taxi
  // all the way to the departure runway. The bay is reached first.
  if(toBay&&["clear","parkingChoice","park","taxiBack","backFirst"].includes(need)){
    const f=w.frame;
    if(!f.bayPath?.[24]||f.exit.u>=f.bayPath[0].u||Math.abs(f.lane-f.bayPath[0].v)>.1)
      return deny("There’s no route to the run-up area from this exit. Choose parking or taxi back to the departure end.");
    if(atRamp||short||dangerousMove||conflict||/\b(?:from|leaving|past) (?:the )?run ?up\b/.test(words))
      return deny("Stay clear of the runway. Give one destination, the run-up area or parking.");
    if(traffic){
      if(!reportsClear(words)||!taxi||progressive||/\b(?:request(?:ing)?|(?:can|could) (?:we|i))\b/.test(words))
        return deny("Report clear of the runway and announce you’re taxiing to the run-up area via Alpha.");
      return verified({...facility,...runway},{act:"toBay"});
    }
    if(unassignedMove(c)||need!=="clear"&&need!=="parkingChoice"&&!ask)
      return deny("Request taxi to the run-up area and wait for Ground to issue a new route.");
    if(need==="clear"&&!clearAtExit(w,c.digits))
      return deny("Report clear of Runway "+w.field.rw+" at "+w.field.exit+" and ask for the run-up area.","position");
    return verified(need==="clear"?{...initial,...runway}:optional,
      {act:"taxiBack",needsBay:true,progressive:progressive||need==="backFirst"||!!w.taxiPlan?.progressivePark});
  }
  if(need==="bay"){
    if(returning){
      if(ask&&!unassignedMove(c)&&!hasBay&&(back||atRamp))
        return verified(optional,{act:atRamp?"parkRequest":"taxiBack",progressive:progressive||!!w.taxiPlan?.progressive});
      if(atRamp||/\b(?:from|leaving) (?:the )?run ?up\b/.test(words))
        return deny("You’re still at "+w.field.exit+". Read back the route to the run-up area.");
      if(progressive&&!unassignedMove(c))
        return verified(optional,{act:"taxiBack",needsBay:true,progressive:true});
    }else if(progressive&&!dangerousMove&&!declinesProgressive(words))return {act:"progressive"};
    if(!hasBay||badRead||hold.test(words))return deny("Read back "+w.field.taxiway+" and the run-up area. Stop there.");
    return verified({...route([w.field.ops.via]),...optional},{act:"toBay"});
  }
  if(need==="runupReady"){
    if(traffic){
      if(!taxi||dangerousMove||conflict||!hasBay)return deny("Announce your taxi from the run-up area via Alpha to the runway.");
      return verified({...facility,...runway,...route(["A"])},{act:"leaveBay"});
    }
    if(dangerousMove||hold.test(words))return deny("Remain in the run-up area until Ground gives you the rest of the route.");
    // A finished run-up can be followed by a reason to stay put. Distinguish
    // waiting on a passenger from waiting for Ground's taxi instructions.
    const delay=/\b(?:waiting (?:for|on) (?:a |an |the |our |my )?(?:passengers?|crew|instructor|mechanic|maintenance|fuel)|(?:problem|trouble|something wrong|something is wrong|issue) with (?:our |the |my )?(?:engine|brakes?|aircraft|airplane|run ?up)|(?:engine|brakes?|run ?up) (?:failure|failed|trouble|problem))\b/;
    if(more||c.copyPause||pendingChecks(words)||delay.test(words)||
        w.verifyBay&&/\b(?:negative|no|nope)\b/.test(words))return {act:"bayWait"};
    if(unassignedMove(c))return deny("Stay stopped. Report when the run-up is complete before taxiing.");
    if(/\b(?:i think|we think|not sure|unsure|probably|might be|may be|maybe)\b/.test(words))
      return verified(optional,{act:"bayVerify",progressive:false});
    // Asking for directions (even “ready to copy”) says nothing about
    // the engine checks. Confirm readiness before giving the next leg.
    const conditional=/\b(?:when|whenever|once|after|if|almost|nearly|until|before)\b/.test(readinessReport(words));
    const listening=/\bready (?:to (?:copy|get|receive|read back)|for (?:the )?(?:taxi )?(?:instructions|directions|progressive))\b/.test(words);
    // At the bay, a pilot can report being done there without saying
    // “ready” again. Do not infer readiness from reporting a location.
    const doneHere=/\b(?:done|finished|all set) (?:in|at) (?:the )?run ?up (?:area|bay|pad)\b/.test(words);
    const report=doneHere||finished.test(words)||ready&&!listening;
    const complete=!conditional&&(report||w.verifyBay&&yes.test(words));
    if(/\b(?:report|advise|call) (?:when )?ready\b/.test(words)||!complete&&
       (progressive||listening||/\btaxi to (?:the )?run ?up\b/.test(words)))
      return verified(optional,{act:"bayVerify",progressive});
    if(!complete&&(!taxi||conditional))
      return deny("Report run-up complete and ready to taxi when you’re ready.");
    return verified(optional,{act:"bayReady",progressive});
  }
  if(need==="bayHold"||need==="surfaceHold"){
    const readback=new RegExp("\\bhold(?:ing)? (?:our |my |in )?(?:position|here|(?:at|on) (?:the )?(?:(?:north|fbo) )?(?:ramp|"+w.field.exit+")|in the run ?up (?:area|bay|pad))\\b","i");
    if(unassignedMove(c)||!readback.test(words))
      return deny("Read back “hold position” and remain stopped.");
    return {act:"waitTaxi",progressive};
  }
  const directTaxi=ground&&!w.field.metro&&(need==="via"||need==="proceed");
  if(need==="bayExit"||need==="taxiLimit"||directTaxi){
    if(progressive&&!dangerousMove&&!declinesProgressive(words)&&!hold.test(words))return {act:"progressive"};
    if(directTaxi&&badRead)return deny("Confirm the assigned runway and taxi route, or request progressive taxi.","again");
    if(!directTaxi&&badRead)return deny("Read back "+w.field.taxiway+", "+w.field.hold+" and hold short of Runway "+w.field.rw+".");
    const act=need==="bayExit"?"leaveBay":"via";
    if(!w.field.metro){
      // The assigned and hold-short runway are the same at Liberty.
      // “Bravo, Mike, hold short 32L” supplies both, once. Check the
      // order, turns and every runway number before starting the taxi.
      const f=w.field;
      // The run-up lead-out curves back onto the parallel. The
      // clearance continues along it, with a turn only at the entry.
      const through=phase==="foxtrot"||phase==="runup";
      if(phase==="runup"&&new RegExp("\\bturn(?:ing)? (?:on(?:to)? |at |to )?(?:taxiway )?(?:"+f.taxiway+"|"+f.ops.via+")\\b","i").test(words))
        return deny("Continue on "+f.taxiway+". Turn "+f.entryHand+" onto "+f.hold+".");
      const due=remainingTaxiPart(w);
      // If the hold was already correct, allow just the route. Any
      // volunteered runway or hold must still agree with the clearance.
      const routeOnly=due==="route"&&!short;
      const parsed=checkTaxiReadback({key:need,local:true,split:!directTaxi,assign:true,rw:f.rw,
        hold:directTaxi&&!short?"":f.rw,priorHold:routeOnly,bay:false,
        route:f.ops.via+f.ops.entry,turns:[through?"":f.apronHand,f.entryHand]},
        {...c,words:(c.taxiWords||words).replace(/^liberty ground /,"")},due==="hold");
      return parsed.issue?parsed:{act};
    }
    return verified({...runway,...route([w.field.ops.via,w.field.ops.entry]),holdShort:w.field.rw},{act},"repeatHold");
  }
  if(need==="clear"||need==="parkingChoice"){
    if(ground?unassignedMove(c):dangerousMove||conflict)
      return deny("Report clear and where you want to taxi. Stay off the runway.","position");
    const parking=atRamp&&!departureEnd.test(words);
    const redepart=back&&!parking;
    if(need==="clear"){
      if(traffic){
        if(!reportsClear(words)||!redepart)return;
        if(!/\b(?:alpha|alfa|a)\b/.test(words))return deny("Include "+w.field.exit+" and tell traffic you’ll taxi back via Alpha.");
        return verified({...facility,...runway},{act:"returnToHold"});
      }
      if(!clearAtExit(w,c.digits))return deny("Report clear of Runway "+w.field.rw+" at "+w.field.exit+".","position");
      if(parking)return verified({...initial,...runway},{act:progressive?"progressive":"clear"});
      return verified({...initial,...runway},{act:redepart?"taxiBack":"parkingQuery",progressive});
    }
    if(!parking&&!redepart)return deny("Tell Ground if you want to park at the FBO or taxi back for departure.","backOrPark");
    const turns=progressive||w.taxiPlan?.progressivePark;
    return verified(optional,{act:parking?turns?"progressive":"parkRequest":"taxiBack",progressive:!!turns});
  }
  if(need==="park"){
    if(back&&!atRamp&&ask&&!unassignedMove(c))return verified(optional,{act:"taxiBack",progressive});
    // The ramp clearance contains no runway movement. A correct
    // taxiway cannot validate an extra crossing or runway entry.
    if(dangerousMove||hold.test(words)||/\b(?:runway|\d{1,2}[lrc]?)\b/.test(words))
      return deny("Read back only the assigned route to the ramp. Remain clear of the runway.");
  }
  if(need==="taxiBack"||need==="backFirst"){
    if(atRamp&&ask&&!unassignedMove(c))return verified(optional,{act:"parkRequest",progressive});
    if(libertyFree&&progressive){
      if(unassignedMove(c)||hold.test(words))return deny("Stay stopped. Ask for progressive taxi separately from a readback.");
      // “One turn at a time” is a request for help, not Runway 1.
      const named=/\brunway\b|\d/.test(c.digits.replace(/\b1 (?=(?:turn|step|instruction|taxiway|leg|taxi instruction|at|a)\b)/,""));
      return verified(named?optional:{},need==="backFirst"?{act:"repeat"}:{act:"taxiBack",progressive:true});
    }
    if(need==="backFirst"){
      // The first stop is a taxiway, not the runway. A readback of
      // the earlier full route cannot release this shorter clearance.
      const f=w.field;
      const parsed=checkTaxiReadback({kind:"back",local:true,hold:f.ops.entry,bay:false,
        route:f.ops.via,turns:[f.entryHand]}, {...c,words:(c.taxiWords||words).replace(/^liberty ground /,"")});
      if(parsed.issue)return parsed;
      if(badRead||!short)
        return deny("Read back the turn "+f.entryHand+" onto "+f.taxiway+" and hold short of "+f.hold+".");
      return {act:"backFirst"};
    }
    if(badRead||hold.test(words))return deny("Confirm the runway and the route via "+w.field.taxiway+" and "+w.field.hold+". Stay short of the runway.");
    return verified({...runway,...route([w.field.ops.via,w.field.ops.entry])},{act:"returnToHold"});
  }
}

const bayTraffic=a=>["ramp","taxi","runup","joining"].includes(a.phase);
// Joining a frequency does not reserve the shared ramp. Let the visitor
// already on the taxiway pass before leaving the exit, and yield to
// traffic using the only run-up bay or crossing our path to parking.
export function localTaxi(w,onward,bay=false){
  const f=w.frame,parking=w.own.phase==="clear";
  if(w.field.metro||!parking&&(w.field.tower||w.own.phase!=="ramp"))return onward();
  const busy=[...w.planes.values()].some(a=>{
    if(parking&&bay)return bayTraffic(a);
    if(parking)return a.phase==="ramp"||a.phase==="taxi"&&a.p.u<Math.max(f.turn.u,f.exit.u)+18;
    if(bay&&(a.phase==="taxi"||a.phase==="runup"))return true;
    return f.turn.u<f.exit.u&&(a.phase==="rollout"&&a.remaining<14||a.phase==="clear"||a.phase==="parking"&&a.age<8);
  });
  if(!busy){w.taxiQueue=false;return onward();}
  if(!w.taxiQueue)w.expect("listen");
  w.taxiQueue=true;
  w.after(1,()=>localTaxi(w,onward,bay));
}

// Use the same points for the aircraft and the paint. A run-up detour
// rejoins the parallel taxiway before the runway entrance.
function waitBehind(w,onward){
  const occupied=[...w.planes.values()].some(a=>["hold","ready","joining","entering"].includes(a.phase)||a.phase==="rolling"&&a.age<5);
  w.taxiQueue=occupied;
  if(occupied)w.after(1.5,()=>waitBehind(w,onward));
  else onward();
}
function taxiFrom(w,bay,progressive=false){
  const a=w.own,f=w.frame;
  w.expect("listen");
  const finish=()=>{
    a.place("hold");
    if(w.taxiOnly)w.finish("Taxi complete");
    else if(w.field.tower)w.order(w.squawkAssigned?"towerCode":"tower","switch");
    else w.expect("departure");
  };
  if(bay){
    waitBehind(w,()=>a.taxi("taxi",[...f.bayPath.slice(25),...f.toHold],10,finish,"brake"));
  }else{
    w.resetLeg();
    const path=[point(f.exit.u,f.lane),point(f.hold.u-(progressive?24:25),f.lane)];
    if(progressive){
      w.progressive=true;
      w.note("Progressive taxi back","Stop on "+w.field.taxiway+" before "+w.field.hold+". Ground will give you the next turn.");
      a.taxi("taxi",path,35,()=>{
        a.place("mike");
        waitBehind(w,()=>w.taxiClearance());
      },"brake");
    }else{
      w.note("Taxi back","You’re going back to the departure end. The local traffic and weather continue.");
      if(w.pilot){a.taxi("taxi",[path[0],...f.toHold],43,finish);return;}
      a.taxi("taxi",path,w.field.tower?35:23,()=>{
        waitBehind(w,()=>a.taxi("taxi",f.toHold,8,finish,"brake"));
      });
    }
  }
}
function taxiToBay(w){
  const a=w.own,f=w.frame;
  const returning=a.phase==="clear";
  if(returning){
    // Clear the landing leg only when the readback (or CTAF call) is
    // complete and the path is free. Keep this request for progressives.
    const progressive=w.taxiPlan?.progressive;
    w.resetLeg();
    w.progressive=!!progressive;
    w.taxiPlan={back:true,asked:true,needsBay:true};
  }
  const join=returning?[point(a.p.u,f.lane)]:a.phase==="ramp"?[f.turn]:[];
  const path=[...join,...f.bayPath.slice(0,25)];
  w.expect("listen");
  a.taxi("taxi",path,a.phase==="ramp"?39:32,()=>{
    a.place("runup");
    w.expect("runupReady");
    w.note("Run-up area","You stopped in the bay. Report when you’re ready to continue.");
  },"brake");
}
export function processSurface(w,p){
  switch(p.act){
    case "groundStart":
      w.taxiPlan={radar:p.radar,asked:p.wants!==null,needsBay:p.wants,advised:p.advised,atis:p.atis};
      w.progressive=p.progressive;
      if(!p.atRamp)w.order(w.northRamp?"northSpot":"saySpot","spot");
      else if(!p.atis)w.order("code"+w.info,"atis");
      else w.taxiClearance();
      break;
    case "spot":case "atis":
      if(!w.taxiPlan||w.own.phase!=="ramp")return false;
      w.progressive||=!!p.progressive;
      if(p.advised)w.taxiPlan.advised=p.advised;
      if(p.wants!=null)Object.assign(w.taxiPlan,{asked:true,needsBay:p.wants});
      if(p.radar!=null)w.taxiPlan.radar=p.radar;
      if(p.act==="atis")w.gettingWeather=false;
      w.taxiPlan.atis||=p.act==="atis"||p.atis;
      if(!w.taxiPlan.atis)w.order("code"+w.info,"atis");
      else w.taxiClearance();
      break;
    case "groundPlan":
      w.progressive||=!!p.progressive;
      w.taxiPlan.advised=p.depart;
      if(p.radar!=null)w.taxiPlan.radar=p.radar;
      w.taxiClearance();break;
    case "bayChoice":
      if(p.ambiguous){w.order("confirmBay","bayConfirm");break;}
      w.progressive||=p.progressive;
      Object.assign(w.taxiPlan,{asked:true,needsBay:p.wants});
      w.taxiClearance();break;
    case "toBay":localTaxi(w,()=>taxiToBay(w),true);break;
    case "bayWait":w.order("bayWait","runupReady");break;
    case "bayVerify":
      w.progressive||=p.progressive;
      w.verifyBay=true;
      w.order("verifyReady","runupReady");break;
    case "bayReady":
      w.progressive||=p.progressive;
      w.taxiClearance();break;
    case "waitTaxi":
      w.progressive||=p.progressive;
      if(w.own.phase==="clear"&&w.taxiPlan?.back&&p.progressive)w.taxiPlan.progressive=true;
      w.expect("listen");w.waitOnBravo=true;break;
    case "second":
      if(w.own.phase!=="runup")return false;
      w.expect("listen");
      waitBehind(w,()=>w.own.taxi("taxi",w.frame.bayPath.slice(25),8,()=>{
        w.own.place("mike");
        w.taxiClearance();
      },"brake"));
      break;
    case "leaveBay":taxiFrom(w,true);break;
    case "parkingQuery":
      (w.taxiPlan??={}).progressivePark=p.progressive;
      w.order("backOrPark","parkingChoice");break;
    case "parkRequest":
      if(w.taxiPlan)w.taxiPlan.back=w.taxiPlan.needsBay=false;
      if(w.field.id==="KSQM"&&w.free)w.requestedBack=false;
      w.order(p.progressive&&w.free&&w.field.id==="KSQM"?"parkFirst":"park","park");break;
    case "taxiBack":
      w.taxiPlan={back:true,needsBay:!!p.needsBay,progressive:!!p.progressive};
      w.taxiClearance();break;
    case "backFirst":taxiFrom(w,false,true);break;
    case "returnToHold":taxiFrom(w,false);break;
    default:return false;
  }
  return true;
}
const fromGolf=w=>[...w.planes.values()].some(a=>a.golfToRamp&&a.p.v>w.frame.lane-16);
export function bravoOccupied(w){
  const p=w.own.phase;
  if(p==="clear"&&fromGolf(w))return true;
  return [...w.planes.values()].some(a=>{
    if(p==="runup")return ["hold","ready","joining","entering"].includes(a.phase);
    // A visitor checking in from the second stand has the driveway
    // reserved through the readback, before its taxi track starts.
    if(p==="ramp"&&a.fromStand&&a.phase==="ramp")return true;
    if(p==="clear"&&w.taxiPlan?.needsBay)return bayTraffic(a);
    if(p==="clear")return ["taxi","joining"].includes(a.phase)&&a.p.u<w.frame.hold.u-22;
    return ["taxi","joining","runup"].includes(a.phase);
  });
}

export function taxiOrder(w){
  const phase=w.own.phase,plan=w.taxiPlan||={};
  const event=(key,p)=>draw(w,key,w.legs)<p;
  w.taxiWait=w.waitOnBravo=false;
  if(phase==="ramp"){
    if(!plan.asked&&!w.progressive&&event("askBay",w.free?.71:.38)){
      plan.asked=true;w.order("needBay","bayQuery");return true;
    }
    if(!plan.advised&&!w.progressive&&event("askPlan",w.free?.4:.22)){
      w.order("askPlan","groundPlan");return true;
    }
    if(!plan.held&&bravoOccupied(w)){
      plan.held=true;
      w.order("holdAtRamp","surfaceHold");return true;
    }
    if(reserveExit(w))return true;
    if(!plan.standby&&!w.progressive&&!plan.held&&event("standBy",.15)){
      plan.standby=true;
      w.order("standbyTaxi","listen",{end:()=>w.after(4,()=>w.taxiClearance())});return true;
    }
    if(w.taxiConflict()||w.progressive)return false;
    if(plan.needsBay){w.order("bay","bay");return true;}
    if(event("longTaxi",.38)){w.order("taxiLimit","taxiLimit");return true;}
  }
  if(phase==="foxtrot"&&plan.needsBay&&!w.taxiConflict()){
    w.order("bayFromF","bay");return true;
  }
  if(phase==="runup"){
    if(bravoOccupied(w))w.order("delayBay","bayHold");
    else if(w.progressive)w.order("bayMike","second");
    else w.order("bayExit","bayExit");
    return true;
  }
  if(phase==="clear"&&plan.back){
    if(bravoOccupied(w))w.order(fromGolf(w)?"waitGolf":"exitHold","surfaceHold");
    else if(plan.needsBay)w.order("bay","bay");
    else if(plan.progressive&&w.free&&w.field.id==="KSQM")w.order("backFirst","backFirst");
    else w.order("taxiBack","taxiBack");
    return true;
  }
  return false;
}
