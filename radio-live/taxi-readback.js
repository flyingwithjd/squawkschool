// Parse a taxi clearance as separate instructions. The same designator
// has a different job in "cross 5 at Delta", "via Delta" and "hold short
// of Delta". The registration has already been checked and removed.
import {PHONETIC} from "../radio/js/callsign.js?v=557c2abf23";
import {taxiName,limitName} from "./taxi-clearances.js?v=557c2abf23";

const labels=new Map(Object.entries(PHONETIC).map(([key,value])=>[value.toLowerCase(),key]));
labels.set("alpha","A");labels.set("juliet","J");
const letter=word=>labels.get(word)||(/^[a-z]$/.test(word)?word.toUpperCase():"");
const runwayLabel=rw=>/[LR]$/.test(rw)?"runway number and side":"runway number";
const help=/\b(?:progressive(?:s|ly)?(?: taxi)?(?: instructions)?|step by step|turn by turn|one (?:step |turn |instruction |taxiway |leg |taxi instruction )?(?:at a |a )?time|one by one|(?:talk|walk|guide) (?:me|us) (?:through(?: (?:the )?(?:taxi|route))?|to (?:the )?(?:north )?ramp)|(?:take|lead) (?:us|me) through (?:(?:the|this|that) )?(?:taxi|route|instructions)|(?:give (?:us|me) (?:taxi )?|taxi )directions|taxi guidance|(?:lost|unsure) (?:on|of|about) (?:the )?(?:taxi|route))\b/;
// Remove only the request itself when it follows an acknowledgment.
// Extra movement, wrong sides and conflicting limits must survive.
const helpRequest=new RegExp("\\b(?:and )?(?:(?:we|i) (?:would |d )?like |request(?:ing)? |(?:can|could|would) (?:(?:i|we) get |you (?:give (?:us|me) )?))?"+help.source);
export const wantsProgressive=words=>help.test(words);
// Negation can refer to the pilot's familiarity or reception rather than
// to the request itself. Never strip those words from a movement readback.
export function declinesProgressive(words){
  const request=words
    .replace(/\b(?:(?:not|aren t|isn t) (?:at all |very |too )?familiar|never been (?:here|to this (?:airport|field))|(?:don t|do not) know (?:the|this) (?:airport|field|route)|not from around here)\b/g," ")
    .replace(/\b(?:(?:no|negative) copy|(?:unable to|did not|didn t|couldn t|cannot|can t) (?:copy|hear|catch|get)|(?:negative|no) (?:need for )?(?:a |the )?run ?up)\b/g," ");
  return /\b(?:negative|no|not|never|don t|won t|can t|cannot|aren t|isn t|without|unable|cancel|skip|decline|didn t|couldn t)\b/.test(request);
}
export const atNorth=words=>/\bnorth(?:ern|west| west)? (?:ga |general aviation )?(?:ramp|apron|parking|hangars?|tie ?down)\b/.test(words);
// On a field with two distinct ramps, an unqualified “the ramp” can
// confirm the known start in free flight. A named FBO or wrong apron
// still needs correction. Do not give taxi clearance from another ramp.
export function originNorth(w,words){
  const location=words.replace(/\bnorth west (?=(?:ramp|apron|parking)\b)/g,"northwest ");
  if(/\b(?:terminal|south|east|west|central) (?:ramp|apron|parking)\b|\bf ?b ?o\b|\b(?:not|negative) (?:on |at |from )?(?:the )?(?:north )?(?:apron|ramp)\b/.test(location))return false;
  if(atNorth(words))return true;
  return w.free&&w.own.phase==="ramp"&&
    /^(?:the )?(?:ramp|apron)$|\b(?:at|on|from) (?:the )?(?:ramp|apron)\b/.test(words);
}
const movement=/\b(?:cross(?:ing)?|hold(?:ing)? short|cleared|line up|enter(?:ing)?|taxi(?:ing)? via|taking|rolling|take ?off)\b/;
const forbidden=/\b(?:take ?off|roll(?:ing)?|line up|enter(?:ing)?|through|past|across|beyond|cleared|hold(?:ing)? position|cancel|parking|unable|without|skip|instead|negative|wrong|except|back ?taxi|confirm|verify|are we|can (?:i|we)|did you|check|was that|should|if)\b/;
const normalize=words=>words
  .replace(/\b(?:uh|um|ah|please)\b/g," ").replace(/ +/g," ").trim()
  .replace(/\brwy\b/g,"runway").replace(/\b(?:twy|taxi way)\b/g,"taxiway")
  .replace(/\b(?:three|3|thirty) (?:two|to|too|2)\b/g,"32")
  .replace(/\b(?:zero |oh |0 )?(?:five|5)\b|\b05(?=\b|[lr]\b)/g,"5")
  .replace(/\b(?:one|1) (?:four|for|4)\b|\bfourteen\b/g,"14")
  .replace(/\b(?:two|to|2|twenty) (?:three|3)\b/g,"23")
  .replace(/\b(32|14|23|5) ?(left|right|l|r)\b/g,(_,n,side)=>n+side[0])
  .replace(/\bx ray\b/g,"x-ray").replace(/\bjuliette\b/g,"juliet")
  .replace(/\b(?:runup|run up) (?:pad|bay|area)\b/g,"runup")
  .replace(/\brun up\b/g,"runup");
export function runwayMovement(words){
  const motion=words.replace(/\b(?:talk|walk|guide) (?:us|me) through\b/," ")
    .replace(/\b(?:take|lead) (?:us|me) through (?=(?:(?:the|this|that) )?(?:taxi|route|instructions)\b)/," ");
  return /\b(?:cross(?:ing)?|across|cleared|enter(?:ing)?|line up|through|past|beyond|back ?taxi|onto (?:the )?(?:active|runway))\b/.test(motion);
}
export function unassignedMove(c){
  return c.conflict||c.unsafe||c.rolling||runwayMovement(c.words)||
    /\b(?:hold(?:ing)? short|taxiing|taxi (?:via|on|onto)|turn(?:ing)? (?:left|right|onto)|still on)\b/.test(c.words);
}
// Check the position before treating a parking request as a report
// that the entire aircraft is clear. "Almost clear" and "when we're
// clear" still leave the runway occupied. The evaluator separately
// verifies the full runway number and side.
export function clearAtExit(w,digits){
  const {rw,exit,ops}=w.field;
  const words=normalize(digits.replace(/\baircraftid\b/g," "));
  const location=new RegExp("\\b(?:at|on|onto|via|"+rw.toLowerCase()+") (?:taxiway )?("+exit.toLowerCase()+"|"+ops.off.toLowerCase()+")\\b");
  if(!location.test(words))return false;
  const rest=words.replace(location,s=>s.startsWith(rw.toLowerCase())?rw.toLowerCase():" ")
    .replace(/\b(?:atis|information) \w+\b/g," ")
    .replace(/\b(?:1|one) (?:(?:taxi )?instruction |turn |taxiway |leg |step )?(?:at )?a time\b/g," ")
    .replace(/ +/g," ").trim();
  // Another location or an unissued taxi route conflicts with the exit.
  if(/\b(?:via|onto|taxiway|(?:at|on) [a-z])\b/.test(rest)||rest.split(" ").some(word=>labels.has(word)))return false;
  const report=rest.replace(/\b(?:(?:summit(?: metro)?|liberty) ground|ground|hello|hi|good (?:morning|afternoon|evening))\b/g," ")
    .replace(/ +/g," ").trim();
  const statement=report.replace(/^(?:we(?: re| are| have| ve)?|i(?: am| m| have| ve)?) /,"")
    .replace(/^(?:(?:now|just|currently|completely|fully) )+/,"");
  return /^(?:(?:clear|off|vacated)\b|(?:came off|turned off(?: of)?|exited) (?:the )?(?:runway )?\d+[lr]?\b|(?:the )?(?:runway )?\d+[lr]? (?:is )?(?:clear|vacated)\b)/.test(statement);
}
function routeOf(words,hands=[]){
  const result=[];
  for(const word of words.trim().split(/\s+/)){
    if(word==="left"||word==="right"||word==="straight"){
      if(hands[result.length])return null;
      hands[result.length]=word;
      continue;
    }
    if(!word||/^(?:taxi(?:ing)?|taxiways?|via|to|on|at|for|the|turn(?:ing)?|then|and|continue|continuing|proceed|roger|wilco|summit|metro|ground|thanks|thank|you|we|ll|will|runup|good|day|ahead|out|of|over|next|follow|make|onto)$/.test(word))continue;
    if(letter(word))result.push(letter(word));
    else if(/^[abcdefghjklmnprstvwz]{2,8}$/.test(word))result.push(...word.toUpperCase());
    else return null;
  }
  return result.join("");
}
function readLimit(phrase,order){
  const match=phrase.match(/^(?:(?:of|at) )?(?:the )?(?:(runway|taxiway) )?(\w+)\b(.*)$/);
  if(!match)return false;
  const [,kind,name,rest]=match;
  const runway=!taxiName[order.hold];
  if(kind===(runway?"taxiway":"runway")||(runway?name.toUpperCase():letter(name))!==order.hold)return false;
  // "Hold short of 5L at Delta" may repeat the last taxiway.
  const suffix=rest.trim().replace(/^(?:at|on) (?:taxiway )?(\w+)\b/, (s,word)=>
    letter(word)===(order.route.at(-1)||order.via)?"":s);
  // A route can start with “continue straight ahead”. A hold cannot
  // end with those same words, even when the named runway was correct.
  return /^(?:(?:and )?wait ?)?(?:(?:roger|wilco|thanks|thank you(?: very much)?|good day|summit|ground|over) ?)*$/.test(suffix.trim());
}
// A correct runway hold can be paired with a later route correction,
// but only for this one stopped, non-crossing clearance at Liberty.
// Identity and extra movement are always checked on the new transmission.
export function remainingTaxiPart(w){
  const retry=w.taxiRetry;
  return retry&&retry.call===w.air.lastOwn&&retry.visit===w.com?.visit&&
    retry.need===w.need&&retry.runway===w.field.rw&&w.station==="ground"&&
    !w.pending&&w.air.missed!==retry.call?retry.part:null;
}
export function recordTaxiCorrection(w,parsed){
  w.taxiRetry=null;
  if(w.station!=="ground")return;
  const route=parsed.reply?.match(/^verifyVia(BW|BM|AK|AS)$/)?.[1];
  if(route||parsed.reply==="repeatRoute"){
    const key="ground."+parsed.reply;
    const text=route?"verify taxi route, "+[...route].map(s=>taxiName[s]).join(", ")+".":"read back your taxi route.";
    w.air.book.set(key,{...w.air.book.get("ground.again"),key,text,take:undefined,alternateFor:null});
  }
  if(w.field.id!=="KSQM"||!["bayExit","taxiLimit"].includes(w.need)||
     !w.air.lastOwn||w.air.missed===w.air.lastOwn||w.own.track)return;
  const part=route?"route":parsed.missingHold===w.need?"hold":null;
  if(part)w.taxiRetry={call:w.air.lastOwn,visit:w.com?.visit,need:w.need,runway:w.field.rw,part};
}

export function checkTaxiReadback(order,c,allowHoldOnly=false){
  const {words,deny}=c;
  // “For departing traffic” explains the hold, not an intention to
  // depart. Accept it only as a complete trailing reason. A stand-alone
  // “departing” and any extra movement are still rejected.
  let body=normalize(words)
    .replace(/\b(?:we (?:ll|will)|i (?:ll|will)) go /g,"")
    .replace(/\bgoing to hold short\b/g,"hold short")
    .replace(/\b(?:we (?:ll|will)|i (?:ll|will)) stop and (?=hold short\b)/g,"")
    .replace(/\b(?:stay|remain)(?:ing)? short of (?:runway )?(\d{1,2}[lr]) (?=hold(?:ing)? short (?:of )?(?:runway )?\1\b)/g,"")
    .replace(/\b(?:we (?:ll|will|re|are)|i (?:ll|will|m|am)) (?=(?:cleared to cross|cross(?:ing)?|taxi(?:ing)?|hold(?:ing)? short|turn(?:ing)?)\b)/g,"");
  if(order.kind==="home"||order.kind==="back")body=body.replace(/\btaxi back via\b/,"taxi via");
  if(order.hold)body=body.replace(/ for (?:the )?(?:(?:departing|landing|crossing|arriving) )?traffic$/,"");
  // Pilots sometimes put the departure assignment at the end:
  // “...hold short five left for three two left”. Preserve both roles.
  const assigned=(order.rw||"").toLowerCase();
  if(order.assign)body=body.replace(new RegExp("^(.+\\bhold(?:ing)? short .+) for (?:runway )?"+assigned+"$"),assigned+" $1");
  // "To the north ramp via ..." is a destination, not a second route.
  if(order.parking)body=body.replace(/\b(?:(?:parking on |back )?(?:to |for )?(?:the )?north (?:ramp|apron|parking)|(?:back )?(?:to |for )(?:the )?(?:ramp|parking|apron))\b/," ").replace(/ +/g," ").trim();
  if(order.cross){
    body=body.replace(/^(?:we )?cleared to cross /,"cross ");
    // "At Echo, cross 32 right" still needs a named crossing and
    // intersection. Never treat a second "at" as the onward route.
    body=body.replace(/^(?:(?:at|on) )?(?:taxiway )?(\w+) cross(?:ing)? ((?:the )?(?:runway )?\d+[lr])\b/,
      (phrase,name,runway)=>letter(name)?"cross "+runway+" at "+name:phrase);
  }
  if(c.ask||c.rolling&&/\b(?:departing|taking|rolling|roll|lining)\b/.test(body)||c.conflict||forbidden.test(body))
    return deny("Stay stopped. Read back only the movement Ground authorized, or ask for the route again.");
  const [lead,stop,...extra]=body.split(/\bhold(?:ing)? short\b/);
  const missing=!!order.hold&&stop==null&&!order.wait;
  // A wrong limit on a multi-runway clearance calls for a replay of
  // the complete order, including the crossing and its intersection.
  const holdReply=order.local&&order.hold?"repeatHold":undefined;
  const routeReply=order.local?"repeatRoute":undefined;
  let wrongLimit=null;
  if(extra.length||order.hold&&!missing&&!readLimit((stop||"").trim(),order)||!order.hold&&stop!=null){
    if(order.hold&&!extra.length&&!taxiName[order.hold]){
      const got=stop?.trim().match(/^(?:(?:of|at) )?(?:the )?(?:runway )?(\d{1,2}[lr]?)\b/)?.[1].toUpperCase();
      if(got&&got!==order.hold){
        wrongLimit=deny("The hold point is Runway "+order.hold+". Your readback used "+got+". Say “hold short of "+limitName(order.hold)+".”",holdReply);
        // Only a clean, single incorrect limit can be fixed separately.
        // Still validate every word of the route before remembering it.
        if(!order.split||!readLimit(stop.trim(),{...order,hold:got}))return wrongLimit;
      }
    }
    if(!wrongLimit)return deny(order.hold?"Read back “hold short” with the exact "+(taxiName[order.hold]?"taxiway":runwayLabel(order.hold))+" where you’ll stop." :order.parking?"Ground cleared you to the north ramp. Check the route again.":"Your clearance ends in the run-up area. Check the route again.",holdReply);
  }
  let via=lead.trim();
  // Once Ground has the entire route, accept the remaining hold with
  // the same phrasing as an ordinary hold. Validate the limit above,
  // and send any additional route back through all the checks below.
  const holdOnly=/^(?:(?:summit|metro|ground|roger|wilco|will) ?)*$/.test(via);
  if(order.wait&&!holdOnly)return deny("You’re still holding short. Ground has not issued a crossing clearance.");
  if(order.wait||allowHoldOnly&&order.hold&&!missing&&holdOnly)
    return wrongLimit?{...wrongLimit,missingHold:order.key}:{act:"taxiCopy",key:order.key};
  if(order.cross){
    const request=order.hold&&missing?"readCrossHold":"readCrossing";
    const crossing=via.match(/^(?:(?:summit |metro |ground |roger |wilco )*)cross(?:ing)? (?:the )?(?:runway )?((?:5|14|23|32)[lr]) (?:(?:at|on|via) )?(?:taxiway )?(\w+)\b(.*)$/);
    // Give one specific correction in Help and the recap. Never
    // substitute the expected side or taxiway into the readback.
    if(crossing&&crossing[1].toUpperCase()!==order.cross)
      return deny("The crossing is Runway "+order.cross+" at "+taxiName[order.via]+". Your readback used "+crossing[1].toUpperCase()+". Read back the full crossing and any next limit.",request);
    if(crossing&&letter(crossing[2])!==order.via)
      return deny("Use "+taxiName[order.via]+" for Runway "+order.cross+". Read back the full crossing and the rest of the instruction.",missing?"readCrossHold":"readIntersection");
    if(!crossing||/^ (?:at|on)\b/.test(crossing[3]))
      return deny("Read back “cross” with the runway, left or right, and the named intersection before the onward route.",request);
    via=crossing[3];
    // Remaining on the crossing taxiway is a common progressive
    // instruction. Keep the named taxiway and validate it below.
    via=via.replace(/^ ((?:and |then )?)(?:(?:we ll|we will) )?(?:stay|staying|remain|remaining) on (?=(?:taxiway )?\w+\b)/,
      (all,link)=>" "+link+"continue on ");
    // "Echo to Bravo, hold short Bravo" ends before Bravo. Require
    // both the explicit limit validated above and the same destination.
    // Never erase a turn, a runway, or an onward taxiway.
    if(!missing&&order.hold&&taxiName[order.hold]&&order.route===order.via){
      via=via.replace(/^ ((?:(?:continue |continuing )?(?:on |via )?(?:taxiway )?)?)(\w+) (?:up )?to (?:taxiway )?(\w+)(?: and)?$/,
        (all,lead,road,limit)=>letter(road)===order.via&&letter(limit)===order.hold?" "+lead+road:all);
    }
  }else if(/\bcross(?:ing)?\b/.test(body)){
    return deny("You have no runway crossing clearance. Remain on this side of the hold line.");
  }
  if(order.assign){
    const runway=new RegExp("\\b(?:runway )?"+assigned+"\\b");
    // “Via Bravo, Mike, hold short of 32L” states the assignment once.
    // A different hold point still needs both identifiers. Leave a
    // wrong initial assignment in the body for the conflict check below.
    const sameStop=order.hold===order.rw&&(!missing||order.split);
    if(!assigned||!sameStop&&!runway.test(via))return deny("Include the assigned "+runwayLabel(order.rw)+" in the readback.");
    via=via.replace(runway," ");
  }
  if(/\b(?:runway|\d+[lr]?|one|two|three|four|six|seven|eight|nine|niner|zero)\b/.test(via))
    return deny("Check the runway numbers. Keep the departure runway separate from the crossing and hold.");
  if(/\brunup\b/.test(body)!==order.bay)return deny(order.bay?"Include the stop in the run-up area.":"Ground didn’t assign the run-up area. Ask for it before moving.");
  const turns=[];
  const route=routeOf(via,turns);
  // “Cross 5L at Delta, November, Charlie” already supplies Delta.
  const offset=order.cross&&route===order.route.slice(1)?1:0;
  if(route!==order.route.slice(offset)){
    if(wrongLimit)return deny("Check both the taxi route and the hold point. Listen to the full clearance again.");
    const suffix=order.route.slice(order.cross?1:0);
    if(suffix.length>1){
      const names=[...suffix].map(s=>taxiName[s]).join(" → ");
      const reply=order.split&&(!missing||order.priorHold)?"verifyVia"+order.route:routeReply;
      return deny((order.cross?"After the crossing, follow ":"Read back the taxiways in order. ")+names+". For one turn at a time, request progressive taxi.",reply);
    }
    return deny("Check the order of the taxiways. For this exercise, give the whole route or ask for progressive taxi.",routeReply);
  }
  if(turns.some((t,i)=>(t==="straight"?"":t)!==order.turns[i+offset]))
    return deny("Check which way to turn at the next sign.",routeReply);
  // Only an otherwise complete readback can earn this shorter reply.
  // A wrong side or missing crossing still requires the full instruction.
  if(wrongLimit)return {...wrongLimit,missingHold:order.key};
  if(missing&&!order.priorHold)return {...deny("The route is correct. Read back the hold point before moving.","repeatHold"),missingHold:order.key};
  return {act:"taxiCopy",key:order.key};
}
export function readMetro(w,c){
  if(!w.field.metro||!c.ground)return;
  const {words,deny,need,verified,optional}=c;
  const progressive=wantsProgressive(words);
  if(need==="clear"||need==="parkingChoice"){
    if(unassignedMove(c))
      return deny("Remain clear of the runway. Ask Ground for a route before moving.","position");
    if(need==="clear"&&!clearAtExit(w,c.digits))
      return deny("Report clear of Runway "+w.field.rw+" at "+w.field.exit+".","position");
    const home=/\b(?:north ?(?:ramp|apron)|ramp|home|apron|parking|park|hangars?|tie ?down)\b/.test(words);
    const fbo=/\bf ?b ?o\b/.test(words);
    const back=/\b(?:for (?:departure|takeoff)|another (?:departure|lap|circuit)|back to (?:the )?runway)\b/.test(words)||
      !home&&!fbo&&/\btaxi(?:ing)? back\b/.test(words);
    if((home||fbo)&&back||fbo&&atNorth(words)||/\b(?:(?:east|south|west|cent(?:er|re)) (?:ramp|apron)|terminal)\b/.test(words))
      return deny("Choose the north ramp or request taxi back for another departure.","backOrPark");
    const spec=need==="clear"?{...c.initial,...c.runway}:optional;
    if(!back&&!home&&!fbo&&!progressive){
      if(need==="parkingChoice")return deny("Give Ground your parking destination or ask for taxi back.","backOrPark");
      return verified(spec,{act:"parkingQuery"});
    }
    if(fbo&&!atNorth(words)){
      if(w.field.rw==="32L")return verified(spec,{act:"parkRequest"});
      return deny("Your parking spot is at the north ramp. Ask Ground to take you there or request taxi back.","backOrPark");
    }
    return verified(spec,{act:"metroTaxi",back,progressive});
  }
  if(!w.northRamp)return;
  // The common ramp parser handles both fields, including requests made
  // while Ground is still collecting the parking spot and ATIS letter.
  if(need==="ramp"&&(runwayMovement(words)||/\bhold(?:ing)? short\b/.test(words)||c.rolling))
    return deny("Stay on the north ramp. Ask for taxi instructions before accepting any movement.");
  const taxi=w.surfaceRoute;
  // A hold at the runway exit must be acknowledged before Ground
  // issues a route. readSurface also retains a request for help.
  if(!taxi||need==="surfaceHold"||need==="bayHold")return;
  if(need==="taxiRead"&&!movement.test(words)&&!progressive){
    // Neither a pause to copy nor a negative reply is a readback.
    if((c.copyPause||/\b(?:stand ?by|(?:need|take) (?:a little |some )?(?:more )?time to (?:copy|write))\b/.test(words))&&!c.conflict)
      return {act:"copyTime"};
    if(taxi.queried===taxi.issued&&/^(?:(?:summit |metro |ground |uh |um |ah )*)(?:negative|no|nope)$/.test(words))
      return {act:"repeat",slow:false};
    // A request for clarification never accepts the clearance.
    if(/\b(?:slow (?:it |that |things )?down|(?:say|read|give) (?:it|that|the route|the (?:taxi )?instructions) (?:again|slower|more slowly)|(?:verify|confirm) (?:the |that |our |my )?(?:taxi )?(?:route|instructions))\b/.test(words))
      return {act:"repeat",slow:/\bslow(?:ly|er)?\b/.test(words)};
  }
  if(need==="taxiRead"&&taxi.issued?.runwayChange){
    const {rw,hold,key}=taxi.issued;
    // A change in the departure assignment is never a clearance
    // to cross the runway in front of the pilot.
    const body=normalize(words.replace(helpRequest,"")).replace(/^(?:(?:summit|ground|metro|roger|copy|expect|expecting|we|ll|will|the|new|departure) )+/,"")
      .replace(/ for departure(?= (?:hold|holding) short|$)/,"");
    const [target,stop,...extra]=body.split(/\bhold(?:ing)? short\b/);
    if(progressive&&!body)return {act:"taxiHelp"};
    if(extra.length||stop!=null&&!readLimit(stop.trim(),{hold})||c.conflict||c.rolling||c.unsafe||
        target.trim().replace(/^runway /,"").toUpperCase()!==rw)
      return deny("Read back the new departure runway, "+rw+". Keep holding short of Runway "+hold+".");
    return {act:"taxiCopy",key,progressive};
  }
  if(progressive){
    // Acknowledge an explicit traffic hold and request help in the
    // same breath. The hold must still be correct, including its side.
    const junction=taxi.legs[taxi.at];
    if(taxi.issued?.wait||c.phase==="junction"&&junction?.cross&&/\bhold(?:ing)? short\b/.test(words)){
      const hold=words
        .replace(/\b(?:(?:we (?:are |re )?|i (?:am |m )?))?unfamiliar(?: with (?:the |this )?(?:airport|field))?\b/g," ")
        .replace(/\bplease\b/g," ").replace(/ +/g," ").replace(helpRequest," ")
        .replace(/ +/g," ").trim();
      if(!/\bhold(?:ing)? short\b/.test(hold))
        return deny("Read back the hold instruction with your request for progressive taxi.");
      const order=taxi.issued?.wait?taxi.issued:
        {wait:true,hold:junction.cross,via:junction.letter,route:""};
      const p=checkTaxiReadback(order,{...c,words:hold,ask:false});
      if(p.issue)return p;
      return taxi.issued?.wait?{...p,progressive:true}:{act:"taxiHelp"};
    }
    // A student can abandon a partial readback and *ask* to hear it
    // one turn at a time. Discard the route entirely, including apparently
    // correct holds. Never replace an explicit wait or a crossing readback.
    const restart=/\b(?:can|could|would) you (?:please )?(?:give|read|say|do|break|repeat|make)\b.*\b(?:progressive|one (?:turn|step|taxiway) at a time|step by step|turn by turn)\b/;
    if(need==="taxiRead"&&taxi.issued&&!taxi.moving&&!taxi.issued.cross&&taxi.holdDue!==taxi.issued&&
       restart.test(words)&&!c.conflict&&!c.rolling&&!c.unsafe&&!runwayMovement(words)&&
       !/\b(?:taking|take ?off|hold(?:ing)? position|disregard|skip|without|turn(?:ing)? (?:left|right))\b/.test(words))
      return {act:"taxiHelp"};
    if(movement.test(words)||runwayMovement(words)||declinesProgressive(words))
      return deny("Ask for progressive taxi without guessing the route or accepting a crossing.");
    return {act:"taxiHelp"};
  }
  if(taxi.waiting&&c.phase==="junction"&&!c.conflict){
    // A position reminder after an acknowledged hold is a check-in.
    // Keep it distinct from accepting a crossing that has been issued.
    const runway=!taxiName[taxi.waiting];
    const ready=/\b(?:ready (?:to continue(?: taxi(?:ing)?)?|for (?:further )?taxi)|request(?:ing)? (?:further taxi|to continue)|ready to cross|request(?:ing)? (?:to cross|crossing)|can we cross)$/;
    if(!runway&&/\bcross(?:ing)?\b/.test(words))
      return deny("Wait for Ground to continue your taxi. You’re holding short of "+limitName(taxi.waiting)+".");
    const position=words.replace(ready,"").replace(/\bstill (?=hold)/,"").trim();
    if(ready.test(words)&&/^(?:summit )?(?:ground)?$/.test(position))return {act:"taxiCheck"};
    if(/\bhold(?:ing)? short\b/.test(position)){
      const order={wait:true,hold:taxi.waiting,via:taxi.legs[taxi.at-1]?.letter,route:""};
      const p=checkTaxiReadback(order,{...c,words:position,ask:false});
      return p.issue?p:{act:"taxiCheck"};
    }
  }
  if(need==="taxiRead"&&taxi.issued){
    const order=taxi.issued;
    return checkTaxiReadback(order,c,taxi.holdDue===order);
  }
  if(taxi.moving||taxi.waiting)return deny(taxi.waiting?
    "Keep holding short of "+limitName(taxi.waiting)+". Ground will call when the taxiway is available.":
    "You’re already taxiing. Wait for the next clearance or request progressive taxi.");
}
