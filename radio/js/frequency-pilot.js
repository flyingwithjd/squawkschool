// Interpret the pilot's words against *this* aircraft, channel, clearance
// and position. No branching on a typed substring of the registration.
import {ownReport,positionMismatch} from "./frequency-position.js?v=bd57d5d5b4";
import {evaluateTransmission} from "./evaluator.js?v=bd57d5d5b4";
import {trafficStatus,namedTraffic,landingIntent,conflictingReadback} from "./pilot-meaning.js?v=bd57d5d5b4";
import {inboundRange} from "./frequency-arrivals.js?v=bd57d5d5b4";
import {PHONETIC} from "./callsign.js?v=bd57d5d5b4";
import {departureBearing} from "./departure.js?v=bd57d5d5b4";

const concern=(hint,reply)=>({issue:true,hint,reply});
const result=(act,more={})=>({act,...more});
const FLYING=["downwind","base","final"];
const has=(words,re)=>re.test(words);
const planWords={full:"full stop",tng:"touch and go",stopgo:"stop and go",low:"low approach",option:"the option"};
export const intention=plan=>planWords[plan]||planWords.full;
export const directions={north:0,northeast:45,east:90,southeast:135,south:180,southwest:225,west:270,northwest:315};
export function turnSide(w,direction){
  const deg=directions[direction];
  if(deg==null)return null;
  const angle=(deg-w.frame.hdg+540)%360-180;
  return Math.abs(angle)<19?null:angle>0?"right":"left";
}
export function clearedWords(plan){
  return plan==="option"?"cleared for the option":plan==="full"?"cleared to land":"cleared "+intention(plan);
}

const alphabet=new Map(Object.entries(PHONETIC).map(([letter,word])=>[word.toLowerCase().replace("-",""),letter]));
// Only the pilot called by type, suffix or position may answer. A pilot
// addressed on final may have rolled onto the runway during the call.
export function positionQuery(words,digits,field){
  const withoutField=words.replaceAll(field.short.toLowerCase()+" traffic","")
    .replace(new RegExp("\\b"+field.short.toLowerCase()+"$"),"").trim();
  const type=namedTraffic(withoutField,"",false)===false;
  const match=digits.replace(/\bx ray\b/g,"xray").match(/\b(?:november |n)?(\d{2,5}) ?([a-z]{1,9})\b/);
  const letter=match&&(match[2].length===1?match[2].toUpperCase():alphabet.get(match[2]));
  const tail=letter?match[1]+letter:null;
  const phase=withoutField.match(/\b(final|base|downwind|crosswind|holding short|on (?:the )?runway)\b/)?.[1];
  const leg=phase==="holding short"?"hold":phase?.startsWith("on ")?"runway":phase;
  return {type,tail,leg,called:withoutField};
}
export function addressedTraffic(query,planes,runway){
  if(query.recipient!==undefined)return planes.get(query.recipient)||null;
  const {type,tail,leg,called}=query;
  const matches=[...planes.values()].filter(p=>
    (!type || namedTraffic(called,p.actor.short,false)===true) &&
    (!tail || p.actor.tail===tail || tail.length===3&&p.actor.tail.endsWith(tail)) &&
    (type||tail||(leg==="runway"?p.id===runway:p.phase===leg)));
  return matches.length===1?matches[0]:null;
}

export function readPilot(w,text,voice=false,interpret){
  const f=w.field,airport=w.airport,need=w.need,cs=w.cs,phase=w.own.phase;
  const tower=!!f.tower,ground=w.station==="ground",traffic=!tower;
  const ctx={airport,callsign:cs,weather:w.weather,abbrevAllowed:w.air.short,voice,includeBody:true,airborneCTAF:traffic&&w.own.p.ft>10};
  const grade=spec=>evaluateTransmission(text,{callsign:true,requestRepeat:true,...spec},ctx);
  // An identity pass cannot decide whether two different runway limits
  // conflict. The live Ground parser checks the next crossing by location.
  const identity=grade({separateLimits:need==="taxiRead"&&!!w.surfaceRoute?.issued?.cross});
  if(!identity.passed)return concern(identity.retryHint||"Include your aircraft identification.",tower?"sayFull":null);
  const spoken=identity.spoken;
  if(!spoken)return concern("Try that call again with your aircraft identification.");
  // “Number two following, Skyhawk Eight Tango X-ray” puts the type
  // directly before the registration. “Following the Skyhawk” names
  // traffic. Keep the latter independent even for two similar airplanes.
  const addressed=spoken.replace(/\b(following|follow|behind) (\w+(?: (?:star|jet))?) aircraftid\b/g,
    (all,verb,type)=>type===cs.typeLower?verb+" aircraftid":all);
  const body=addressed.split(/\bcorrection\b/).at(-1).replace(/\baircraftid\b/g," ").replace(/ +/g," ").trim();
  // In "32 left, right turnout", left is part of the runway name.
  // Grading still sees the original words, including both designators.
  const words=f.metro&&need!=="taxiRead"?body.replace(/\b(three two|32) (?:left|right)\b/g,"$1"):body;
  const digits=identity.digits.split(/\bcorrection\b/).at(-1).trim();
  const verified=(spec,data,reply)=>{
    const checked=grade(spec);
    if(!checked.passed){
      const wrong=checked.missingCritical?.some(label=>label.startsWith("Runway")) && /\b(?:runway )?\d{1,2}\b/.test(digits);
      return concern(checked.retryHint||checked.summary||"Check the instruction and try again.",wrong&&tower&&!ground?"wrongRunway":reply);
    }
    if(checked.needsAtis)return result("getWeather");
    return data;
  };
  const runway={runway:f.rw,runwayCritical:true},optional={...runway,runwayOptional:true};
  const facility=w.station==="departure"?{facility:[airport.freqs.departure.label,"departure"]}:tower?{facility:[f.short+(ground?" Ground":" Tower"),w.station]}:
    {facility:[f.short+" traffic"],facilityCritical:true,ctafClosing:true};
  const initial=w.contact && tower ? {} : facility;
  const deny=(message,reply)=>concern(message,tower?reply:null);
  // “Make this a full stop instead of a touch and go” states *one*
  // new intent. Two unqualified choices still need clarification.
  const plan=landingIntent(words.split(/\binstead of\b/)[0]);
  const sight=trafficStatus(words);
  const go=has(words,/\bgo around\b/) && !has(words,/\b(?:no|not|negative|don t|never|won t|unable|should|can we|shall we|if)\b/);
  const repeat=has(words,/\b(?:say again|repeat|speak (?:more )?slowly|say (?:it )?slower)\b/);
  const wind=has(words,/\b(?:wind(?:s)? check|check (?:the )?wind|(?:request|say|what(?: s| are)?) (?:the |current )*winds?)\b/);
  const more=has(words,/\b(?:not (?:quite )?ready|need (?:a |another |some |a little )?(?:minutes?|moments?|more time|time)|give (?:me|us) (?:a |another )?(?:minutes?|moments?)|unable(?: (?:to )?(?:depart|go|take off|accept))?$|stand ?by)\b/);
  const direction=departureBearing(words);
  const pattern=has(words,/\b(?:closed (?:traffic|pattern)|stay(?:ing)? (?:in )?(?:the )?(?:pattern|(?:left |right )?traffic)|remain(?:ing)? in (?:the )?(?:pattern|(?:left |right )?traffic)|pattern work|(?:left|right) traffic|local pattern|touch and go(?:es)?)\b/);
  const straight=has(words,/\b(?:straight (?:out|ahead)|on (?:runway )?heading|runway heading|straightout)\b/);
  const leaving=direction[0]||(straight?"straight":null);
  const depart=pattern?"closed":leaving;
  const follow=w.lead;
  const wrongSide=new RegExp("\\b"+(f.side==="right"?"left":"right")+" (?:closed |hand )?(?:traffic|downwind|base|pattern|crosswind)\\b").test(words);
  const conflict=has(words,/\b(?:not|negative|never|no|unable|cannot|don t|wont|won t|do not|cancel|can t)\b/);
  const unsafe=has(words,/\b(?:cleared|line up|entering (?:the )?runway|cross(?:ing)? (?:the )?runway)\b/);
  const ask=has(words,/\b(?:request(?:ing)?|like|can (?:we|i)|could (?:we|i)|need|change|instead|make (?:that|this)|this time|switch|amend)\b/);
  const onFinal=has(words,/\bfinal\b/);
  const rolling=has(words,/\b(?:departing|taking (?:the )?runway|rolling|on the roll|taking off|lining up)\b/);
  const stated=plan&&Object.hasOwn(planWords,plan);
  const ready=has(words,/\b(?:ready|set for departure|run ?up complete)\b/);
  const headingRead=has(words,/\b(?:right|left) (?:turn ?out|turn)\b/);
  if(tower&&!["switch","exit","toDeparture","fromRadar","radarCode"].includes(need)){
    const named=spoken.match(/^(?:(?:liberty|summit(?: metro)?|squawk) )?(ground|tower|approach|departure)\b/);
    if(named&&named[1]!==w.station&&(named[1]!=="departure"||/^(?:liberty|summit(?: metro)?|squawk) departure\b/.test(spoken)))
      return concern("Check the active frequency. You’re on "+(ground?"Ground.":w.station==="departure"?"Departure.":"Tower."));
  }
  if(go && (FLYING.includes(phase)||phase==="around")){
    if(has(words,/\b(?:cleared to land|touch and go|hold short|line up|cleared for takeoff)\b/))return deny("Make the go-around unmistakable. Say “going around” with your ID.","goConfirm");
    return verified(optional,result("go"));
  }
  if(tower && repeat)return result("repeat",{slow:has(words,/\bslow(?:ly|er)?\b/)});
  if(tower && wind)return result("wind");
  if(traffic&&has(words,/\b(?:how far|where (?:are you|is|are)|say (?:your )?(?:position|distance)|what(?: s| is) your (?:position|distance)|report (?:your )?position|are you clear|confirm (?:you re |you are )?clear)\b/)){
    const query=positionQuery(words,digits,f);
    if(!query.type&&!query.tail&&!query.leg||unsafe||rolling||/\bany (?:aircraft|traffic)\b/.test(words))
      return concern("Address one aircraft by type, call sign or position. Keep the runway clear while you listen.");
    const station=words.includes(f.short.toLowerCase()+" traffic");
    const direct=!station && (query.type||query.tail) && !/\b(?:tower|butler county|twin star|liberty|summit|\w+ traffic)\b/.test(words);
    // "Mooney seven seven X-ray" is a tail, never a runway.
    // "Aircraft on the runway" addresses a pilot by location. It
    // doesn't assert a runway number. Still verify any number supplied.
    const generic=/\b(?:on|of) (?:the )?runway\b/.test(words)&&!/\brunway \d/.test(digits);
    const checkRunway=!generic&&(!query.tail||/\brunway\b/.test(words));
    return verified({...direct?{}:facility,...checkRunway?optional:{}},result("query",{...query,direct}));
  }
  if(need==="tune")return concern("Switch to the assigned frequency before calling the next station.");
  if(traffic && has(words,/\b(?:cleared|clearance|tower|ground control|any traffic (?:in the area )?(?:please )?advise)\b/))
    return concern("Self-announce your position and intentions on CTAF. Nobody here issues clearances.");
  const mismatch=positionMismatch(w,words,digits);
  if(mismatch)return deny(mismatch,"position");
  // Resolve verification before the flight-specific takeoff
  // readbacks. Asking for confirmation never starts a takeoff roll.
  if(w.station==="tower"&&["hold","lined"].includes(phase)){
    const checking=has(words,/\b(?:confirm|check(?:ing)?|verify|are we|am i|did you|still waiting|waiting for)\b/)&&
      has(words,/\b(?:position|takeoff|clearance|line up|depart|runway|cleared)\b/);
    if(checking && !rolling)return result("checkDeparture");
  }
  // A live flight can add context-specific exchanges after the normal
  // address, station, go-around and repeat checks. Preview stays pure.
  if(interpret){
    const answer=interpret(w,{words,digits,grade,verified,facility,initial,optional,runway,
      phase,need,plan,stated,pattern,depart,direction,straight,leaving,wrongSide,
      conflict,unsafe,ask,rolling,ready,more,ground,traffic,tower,deny});
    if(answer)return answer;
  }
  if(tower && ground && has(words,/\bprogressive(?:s|ly)?\b|\bstep by step\b/)&&
    ["ramp","foxtrot","mike","clear"].includes(phase)&&need!=="switch"){
    if(unsafe||conflict||has(words,/\b(?:taxi via|crossing|taking the runway|hold short)\b/))return concern("Stay stopped and ask Ground for progressive taxi without guessing the route.");
    if(need!=="ramp")return result("progressive");
  }
  if(tower && !ground&&["hold","lined"].includes(phase)){
    if(more&&!unsafe&&!rolling&&need!=="inPosition")return result("more");
  }
  if(wrongSide)return deny("Check the circuit direction. This runway uses "+f.side+" traffic.",phase==="hold"&&tower?"askRight":null);
  if(conflictingReadback(words)||plan==="conflict"&& !repeat)return deny("Give one unambiguous intention. Say “correction” before replacing a mistake.");
  if(phase==="hold" && (pattern&&leaving || new Set(direction).size>1 || straight&&direction.length || headingRead&&need!=="takeoff"&& !direction.length))
    return deny("State one plan, either closed traffic or your direction of departure.","direction");
  if(tower&&phase==="hold"&&!["takeoff","lineup"].includes(need)&&(unsafe||rolling))
    return deny("Remain behind the hold line. Only Tower can clear you for takeoff.","negativeTakeoff");
  if(tower&&!w.takingOff&&["hold","entering","lined"].includes(phase)&&need!=="takeoff"&&need!=="lineup"&&
      (unsafe||rolling))return concern("Only a separate takeoff clearance authorizes the takeoff roll.",
        phase==="lined"?"waitInPosition":null);
  if(FLYING.includes(phase)){
    if(need==="follow" && (/\bnumber (?!2\b)\d+\b/.test(digits)||/\b(?:first|third|fourth) (?:in |for |behind)\b/.test(words)))
      return concern("Tower put you number two. Follow the named aircraft or report that you lost sight.","followCheck");
    const lost=has(words,/\b(?:lost|no longer|unable to follow)\b/);
    const extending=has(words,/\bextend(?:ing)?\b/);
    if(phase==="downwind" && tower && (need==="traffic" || need!=="report"&&!!follow&&(sight||lost)) && !unsafe){
      if(follow&&namedTraffic(words,follow.actor.short,false)===false)return concern("That’s a different airplane. Identify the traffic Tower called, or report negative contact.","confirm");
      if(lost||sight==="searching")return result("search",{lost});
      const ack=has(words,/\b(?:follow(?:ing)?|number (?:two|2)|behind)\b/);
      if(sight==="sighted"&&(need==="traffic"||need==="follow"&&!ack||!w.following&&need==="listen"&&w.extending))return result("visual");
      if(need==="follow"&&ack)return verified(optional,result("follow"));
      if(!extending && !ask)return concern("Report “traffic in sight” only if you actually see it. “Negative contact” is fine.","confirm");
    }
    if(tower&&need==="report"&&sight==="sighted"&&w.ahead&&namedTraffic(words,w.ahead.actor.short,false)===false)
      return concern("That’s a different airplane. Report your own position first.");
    if(phase==="final"&&plan==="low"&&w.finishPlan!=="low"&&!unsafe&&!w.canChoose)
      return concern("Request a low approach before starting final. If you can’t continue safely, go around.");
    if(tower&&w.plan==="option"&&w.accepted&&stated&&plan!=="option"&&!unsafe&&!conflict)
      return verified(optional,result("chooseOption",{plan}));
    if(tower&&(need==="land"||w.accepted)&&has(words,/\b(?:verify|confirm|check(?:ing)?|are we|am i|did you)\b/)&&has(words,/\b(?:land|landing|clearance|cleared|option|touch and go)\b/))
      return result(w.accepted?"checkLanding":"repeat");
    if(phase==="downwind" && tower && has(words,/\bshort approach\b/)&&!unsafe&&!conflict && !w.short)
      return verified(need==="report"?{...initial,...runway}:optional,result("short",{plan:stated?plan:null}));
    if(phase==="downwind" && extending && !conflict && need!=="extend" && (ask||!tower&&need!=="report")&&!unsafe)
      return verified(traffic?{...facility,...optional}:optional,result("extendRequest"));
    if(tower&&stated&&!unsafe && (ask||need==="intend") && !["report","traffic","follow","extend","oneFinal","threeFinal","continueOne"].includes(need)){
      return verified(optional,result("plan",{plan}));
    }
    if(tower&&need!=="land"&&has(words,/\b(?:cleared|landing clearance|confirm (?:we re )?cleared)\b/))
      return deny("Wait for an explicit clearance. “Continue” alone doesn’t authorize a landing.","negativeLand");
    if(!tower && phase==="downwind"&&need!=="report"&&stated&&!unsafe && !extending)
      return verified({...facility,...runway},result("plan",{plan}));
  }
  if(ground && ["limit","first","second","last","yieldGround"].includes(need) &&
     (unsafe||conflict||rolling||ask||has(words,/\b(?:cross(?:ing)?|takeoff|past|beyond|through|enter(?:ing)?|line up)\b/)))
    return concern("Read back the assigned hold limit. If you need help, ask Ground for progressive taxi.","repeatHold");
  const route=keys=>({taxiways:keys,taxiCritical:true});
  const closedWords=has(words,/\bright (?:closed )?(?:traffic|pattern)\b/);
  switch(need){
    case "inbound":{
      const {sector,overhead}=w.entry;
      if(unsafe||conflict||rolling||has(words,/\b(?:direct midfield|on final|crossing now|established|on (?:the )?(?:45|forty five))\b/))
        return deny("Report where you are now and what you plan to do when you reach the field.","position");
      if(!stated || traffic&&plan==="option")
        return deny("Say how you intend to land. For example, “inbound full stop.”","intent");
      if(traffic&&overhead&&!has(words,/\b(?:overfly(?:ing)?|cross (?:over|above|midfield|the field)|over (?:the field|midfield)|overhead|teardrop)\b/))
        return concern("You’re on the far side. Include the plan to cross above midfield.");
      if(traffic && !overhead && has(words,/\b(?:straight in|teardrop|overhead|overfly(?:ing)?|cross midfield)\b/))
        return concern("You’re approaching from the pattern side. Plan a 45° entry to "+f.side+" downwind.");
      const position={label:"Position",any:[inboundRange(w)+" miles "+sector],critical:true};
      return verified({...initial,...optional,altitude:2500,keywords:[position],crossingFt:overhead?1500:undefined},
        result("inbound",{plan,atis:tower&&grade({atis:true}).passed}),"position");
    }
    case "entryWeather":
      return verified({atis:true,verifyAtis:!w.gettingWeather,answering:[f.short.toLowerCase()+" "+w.station,w.station]},result("entryWeather"),"check"+w.info);
    case "entryInstruction":{
      const straightIn=has(words,/\bstraight in\b/);
      const down=has(words,/\bright (?:hand )?downwind\b/);
      const intends=has(words,/\b(?:report|reporting|call|will advise|advise)\b/);
      const target=w.entry.straight?straightIn&&!down:
        down&&!straightIn&&/\bmidfield\b/.test(words)&&!onFinal;
      if(unsafe||conflict||!intends||!target||/\b(?:cleared|base|cancel)\b/.test(words))
        return concern("Read back the assigned entry and reporting point. You still need a landing clearance.");
      return verified({...runway,reportFinal:w.entry.straight?3:undefined},result("entryInstruction"));
    }
    case "threeFinal":case "oneFinal":{
      const distance=need==="threeFinal"?3:1;
      if(unsafe||conflict||/\b(?:will|going to|report|call|advise|inbound for|downwind|base)\b/.test(words))
        return concern("Make a position report now. Include "+distance+" mile final, the runway and your ID.");
      return verified({...optional,reportFinal:distance},result("threeFinal",{plan:stated?plan:null}));
    }
    case "continueOne":
      if(unsafe||conflict||!/\b(?:report|call|advise)\b/.test(words))
        return concern("Acknowledge the one-mile reporting point. Tower hasn’t cleared you to land.");
      return verified({...optional,reportFinal:1},result("continueOne"));
    case "giveSpace":
      if(unsafe||conflict||!/\b(?:stay(?:ing)? (?:clear|outside)|remain(?:ing)? (?:clear|outside)|giv(?:e|ing) way|waiting (?:for|outside)|yield(?:ing)?|delay(?:ing)? (?:the )?entry)\b/.test(words))
        return concern("Tell traffic you’re staying outside to give the other aircraft room.");
      return verified({...facility,...optional},result("giveSpace"));
    case "overhead":case "on45":{
      if(unsafe||conflict||plan==="option")return concern("Self-announce the entry you’re flying.");
      const over=need==="overhead";
      const leg=f.side+" downwind";
      return verified({...facility,...runway,altitude:over?1500:undefined,
        patternEntry:over?"overhead":"diagonal",keywords:[{label:leg,any:[leg],critical:true}]},
        result(need,{plan:stated?plan:null}));
    }
    case "ramp":{
      if(!has(words,/\b(?:taxi(?:ing)?|taxiing|progressive|ready to roll)\b/) || unsafe || rolling)
        return deny("Give your location on the ramp and ask to taxi for departure.","again");
      const ramp=has(words,/\b(?:fbo|f b o|ramp|parking|tie ?down|apron|hangar)\b/);
      if(!ramp)return deny("Say where you are on the field. You’re on the FBO ramp.","position");
      const progressive=has(words,/\bprogressive|step by step\b/);
      if(traffic)return verified({...facility,...runway,taxiways:["A"],announceTaxi:true},result("via"));
      const start=verified({...initial,...optional},result("taxiRequest",{progressive,atis:grade({atis:true}).passed}));
      return start;
    }
    case "atis":
      return verified({atis:true,verifyAtis:!w.gettingWeather,answering:[f.short.toLowerCase()+" "+w.station,w.station]},result("atis"),"code"+w.info);
    case "via":case "proceed":
      if(unsafe||conflict||has(words,/\b(?:cross|hold short)\b/))return deny("Read the assigned route and runway only. Remain short of the runway.","again");
      return verified({...runway,...route(["B","M"])},result("via"));
    case "limit":case "first":
      if(need==="first"&&has(words,/\bright\b/))return concern("Turn left onto Bravo and repeat the limit.");
      return verified({...need==="limit"?runway:optional,...route(["B"]),holdTaxiway:"F"},result("limit"),"repeatHold");
    case "yieldGround":return verified({holdTaxiway:"F"},result("yieldGround"),"repeatHold");
    case "released":
      return has(words,/\b(?:frequency change|good day|thanks|roger|switching|over to|so long)\b/)?result("released"):concern("Acknowledge the frequency change.");
    case "second":
      return verified({...route(["B"]),holdTaxiway:"M"},result("second"),"repeatHold");
    case "last":
      if(has(words,/\bleft\b/))return concern("Check the turn onto Mike.");
      return verified({...route(["M"]),holdShort:f.rw},result("last"),"repeatHold");
    case "switch":{
      if(unsafe||conflict||rolling)return concern("Acknowledge the handoff while holding short.");
      const keywords=w.squawkAssigned?[{label:"Squawk 4263",any:["squawk 4263","4263"],critical:true}]:[];
      return verified({freq:f.freq,keywords},result("switch"));
    }
    case "vfr":{
      if(conflict||unsafe||/\b(?:ident|off|standby|stand by|emergency)\b/.test(words)||
        /\b(?!1200\b)\d{4}\b/.test(digits))return concern("Read back squawk VFR or one two zero zero.");
      return verified({keywords:[{label:"VFR code",any:["squawk vfr","squawk v f r","squawk 1200","1200"],critical:true}]},result("vfr"));
    }
    case "departure":case "direction":{
      if(conflict||unsafe)return deny("Remain short. Report ready when you can depart.","checkReady");
      if(traffic){
        const hold=has(words,/\b(?:hold(?:ing)? short|waiting|giving way|holding for|waiting for)\b/);
        if(hold&&rolling)return concern("Holding short and departing are different calls. Say what you’re doing now.");
        if(!hold&&!rolling)return concern("Announce whether you’re holding short or departing, with your runway and plan.");
        if(!hold&&!depart)return concern("Tell other pilots if you’ll stay in the pattern or leave, and which way.");
        return verified({...facility,...runway},result(hold?"yield":"depart",{depart}));
      }
      if(need==="direction"){
        if(!depart)return concern("Give a direction or request right closed traffic.","direction");
        return verified(optional,result("depart",{depart}));
      }
      if(!ready)return concern("Tell Tower you’re ready for departure, or ask for more time.","checkReady");
      if(!has(words,/\b(?:hold(?:ing)? short|at (?:taxiway )?mike|ready (?:on|at)|short of)\b/))
        return concern("Give your position at Mike, holding short of Runway 32.","position");
      if(has(words,/\bat (?:taxiway )?(?!mike\b|runway\b)(?:alpha|bravo|charlie|delta|foxtrot|whiskey)\b/))
        return concern("You’re at Mike. Report the intersection where you’re holding.","position");
      return verified({...initial,...runway},result("depart",{depart}));
    }
    case "hold":
      if(conflict||ask||has(words,/\b(?:cross(?:ing)?|takeoff|past|beyond|through|enter(?:ing)?)\b/))
        return concern("Read back “hold short” and the runway. Stay behind the two solid lines.","repeatShort");
      return verified({holdShort:f.rw},result("hold"),"repeatShort");
    case "lineup":{
      if(!has(words,/\bline up and wait\b/)||conflict||ask||rolling||has(words,/\b(?:cleared|takeoff|taxi|hold short|cross|position and hold)\b/))
        return concern("Read back the runway and “line up and wait.” Enter only to line up and stop.","readbackLineup");
      return verified(runway,result("lineup"));
    }
    case "inPosition":
      if(conflict||!has(words,/\bhold(?:ing)? (?:in )?position\b/))return concern("Hold position on the centerline and acknowledge the instruction.");
      return verified(optional,result("inPosition"));
    case "readyAgain":
      if(!ready||conflict||unsafe)return concern("Tell Tower when you’re ready for departure.");
      return verified(optional,result("readyAgain"));
    case "takeoff":{
      const side=turnSide(w,w.depart);
      if(!has(words,/\bcleared (?:for )?takeoff\b/) || conflict || has(words,/\b(?:land|hold(?:ing)? short|line up|option|position|verify|confirm|did you say|cross(?:ing)?)\b/))
        return concern("Read back the runway and “cleared for takeoff” before moving.");
      if(w.askDeparture){
        if(!depart)return concern("Include the departure direction Tower asked for, or request closed traffic.","direction");
        return verified(runway,result("takeoff",{depart}));
      }
      if(w.depart==="closed"&&!closedWords)return concern("Include right closed traffic with the takeoff clearance.");
      if(w.depart!=="closed"&&pattern||leaving&&leaving!==w.depart)return concern("This clearance was for "+w.depart+". Ask Tower before changing the departure.");
      if(side&&!new RegExp("\\b"+side+" (?:turn ?out|turn)\\b").test(words)&&leaving!==w.depart)
        return concern("Include the "+side+" turnout or your approved departure direction.");
      if(side&&words.includes(side==="right"?"left":"right"))return concern("Double check the approved turnout.");
      return verified(runway,result("takeoff"));
    }
    case "pattern":case "cross":case "extendUp":case "reportNext":{
      if(conflict||unsafe)return concern("Read back the pattern instruction or ask Tower to say it again.");
      if(need==="pattern"&&!closedWords)return concern("Acknowledge right traffic.");
      if(need==="cross"&&!has(words,/\bright crosswind\b/))return concern("Read back the right crosswind turn.");
      if(need==="extendUp"&&(!has(words,/\bextend(?:ing)? upwind\b/)||has(words,/\b(?:we|i) (?:will |ll )?call\b/)))return concern("Read back the upwind extension. Tower will call your turn.");
      if(need!=="extendUp"&&!has(words,/\b(?:report|call|midfield|downwind)\b/))return concern("Acknowledge the request to report midfield.");
      return verified(optional,result("pattern"));
    }
    case "report":case "base":case "final":case "crosswind":case "leaving":{
      const leg=need==="report"?"downwind":need;
      const patternCall=need==="leaving"?has(words,/\b(?:departing|leaving|exiting|clear of)\b/):
        new RegExp("\\b"+leg+"\\b").test(ownReport(w,words));
      const notEstablished=has(words,/\b(?:not (?:yet |on |on (?:the )?)?(?:midfield |left |right )*(?:downwind|crosswind|base|final)|negative (?:left |right )?(?:downwind|crosswind|base|final)|(?:will |please |request(?:ing)? (?:to )?|inbound to |like to |plan to )(?:enter|join|turn|make)|inbound for (?:the )?(?:left |right )?(?:downwind|base))\b/);
      if(!patternCall || notEstablished ||
         has(words,/\b(?:cleared|will report|call you|planning (?:to|on) (?:turning|joining)|not yet)\b/))
        return deny("Report your present position. You’re "+(need==="leaving"?"leaving the pattern.":"on "+leg+"."),"position");
      if(need==="report"&&has(words,/\b(?:entering|joining|for|approaching) (?:the )?(?:midfield |left |right )*downwind\b/))
        return deny("You’re already on downwind. Give your current leg and runway.","position");
      if(!tower&&plan==="option")return concern("Choose a full stop or touch and go so traffic knows what to expect.");
      if(need==="leaving" && (!leaving || leaving!==w.depart))return concern("Include your actual direction of departure.");
      if(need==="report"&&!tower&&!stated)return concern("Tell traffic whether you’re making a full stop or touch and go.");
      const after=interpret&&need==="report"&&plan==="tng"&&leaving;
      if(after&&(new Set(direction).size>1||conflict))return concern("Give one direction after your touch and go.");
      return verified({...initial,...(need==="leaving"?optional:runway)},result(need,{plan:stated?plan:null,sight,...after?{after}:{}}));
    }
    case "intend":
      return concern("Tell Tower whether you’d like a full stop, touch and go, or the option.","downwindPlan");
    case "follow":
      if(conflict||!has(words,/\b(?:follow(?:ing)?|number (?:two|2)|number 2|behind)\b/)||follow&&namedTraffic(words,follow.actor.short,false)===false)
        return concern("Acknowledge the sequence and the correct aircraft. If you lose sight, tell Tower.","confirm");
      return verified(optional,result("follow"));
    case "extend":
      if(!has(words,/\bextend(?:ing)? (?:right )?downwind\b|\bcontinue (?:on )?(?:right )?downwind\b/) ||
        has(words,/\b(?:(?:we|i) (?:will |ll )?call|turn(?:ing)? (?:right )?base|own base|cannot|unable|not|never)\b/))
        return concern("Acknowledge the extended downwind. Tower will call your base.");
      return verified(optional,result("extend"));
    case "continue":
      if(conflict||unsafe||!has(words,/\b(?:continu(?:e|ing)|roger|wilco)\b/))return concern("Read back “continue.” Keep listening for the actual landing clearance.");
      return verified(optional,result("continue"));
    case "land":{
      const ok=w.plan==="tng"?/\bcleared (?:for (?:the )?)?touch and go\b/:
        w.plan==="option"?/\bcleared (?:for )?(?:the )?option\b/:
        w.plan==="low"?/\bcleared (?:for )?(?:a )?low approach\b/:
        w.plan==="stopgo"?/\bcleared (?:for )?(?:a )?stop and go\b/:/\bcleared (?:to )?land\b/;
      if(!ok.test(words)||conflict||ask||has(words,/\b(?:confirm|verify|takeoff|number two|line up|am i|are we)\b/))
        return concern("Check the landing instruction. Read back “"+clearedWords(w.plan)+"” and your runway.");
      if(w.short&&!has(words,/\bshort approach\b/))return concern("Include the short approach with your landing clearance.");
      if(w.callBase&&!has(words,/\bright base\b/))return concern("Include the right base turn Tower just assigned.");
      return verified(runway,result("land"));
    }
    case "go":
      return concern("Acknowledge the go-around and stay in right traffic.","goConfirm");
    case "exit":
      if(w.exitTurn && (!has(words,/\b(?:foxtrot|f)\b/)||has(words,/\bleft\b/)))return concern("Include the assigned right exit at Foxtrot.");
      // The Ground frequency contains digits that aren't a runway number.
      return verified({...has(words,/\brunway\b/)?runway:{},freq:airport.freqs.ground.freq},result("exit"));
    case "clear":{
      if(!has(words,/\b(?:clear(?:ed)? (?:of|runway)|vacated|off (?:of )?(?:the )?runway|off (?:three two|two four|three zero)|clear at|clear on)\b/) ||conflict||unsafe)
        return deny("Say you’re clear of the runway and include your location.","position");
      if(tower&&!has(words,/\b(?:fbo|f b o|ramp|parking|park)\b/))return concern("Tell Ground where you want to park.","parking");
      if(tower&&!has(words,/\b(?:foxtrot|f)\b/))return concern("Tell Ground which taxiway you’re on.","position");
      return verified({...initial,...runway},result("clear"));
    }
    case "park":
      if(unsafe||conflict||has(words,/\b(?:cross|hold short)\b/))return concern("Repeat the taxi route to the ramp.");
      return verified(route(["B"]),result("park"));
  }
  if(traffic&&w.question&&has(words,new RegExp("\\b"+phase+"\\b")))return verified({...facility,...runway},result("answer"));
  if(traffic && phase==="hold"&&has(words,/\bhold(?:ing)? short\b/))return verified({...facility,...runway},result("yield"));
  return concern(w.pending?"Listen for the controller’s reply.":"That call doesn’t match the current position or instruction. Check the situation and try again.");
}
