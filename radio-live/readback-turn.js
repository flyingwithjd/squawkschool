// Keep a partial readback only for the controller, frequency visit, and
// instruction that heard it. Clearance logic remains in the flight world.
// A diagnostic check can choose a question, never a successful readback.
import {clippedTaxiwayStop,evaluateTransmission} from "../radio/js/evaluator.js?v=b64da88581";
import {speakRunway} from "../radio/js/callsign.js?v=b64da88581";
import {altitudeWords} from "../radio/js/altitude-coach.js?v=b64da88581";
import {headingWords,numberWords,radarFrequency} from "./radar-lines.js?v=b64da88581";
import {heard} from "./restate.js?v=b64da88581";
import {taxiName,limitName} from "./taxi-clearances.js?v=b64da88581";
import {towerPair,finishPair} from "./tower-pair.js?v=b64da88581";
import {studentPrompt} from "./student-coach.js?v=b64da88581";
import {arrivalCheck,inboundExample} from "./arrival-check.js?v=b64da88581";
import {turnSide} from "../radio/js/frequency-pilot.js?v=b64da88581";

const acts={taxiRead:"taxiCopy",via:"via",proceed:"via",bayExit:"leaveBay",taxiLimit:"via",limit:"limit",first:"limit",second:"second",takeoff:"takeoff",lineup:"lineup",
  land:"land",vector:"vector",radarCode:"setCode",exit:"exit",switch:"switch",entryInstruction:"entryInstruction"};
const promptOnly=new Set(["follow","exitOnly","extendUp","extend","reportNext","reportPoint","park","bay","last","continue","bayHold","surfaceHold"]);
const reports=new Set(["report","base","final"]);
const trim=s=>s.replace(/\s+/g," ").trim();
const negative=/\b(?:don t|didn t|did not|not|no|never|negative|scratch|disregard|cancel|hold position|unable|can t|cannot|won t|instead|if|unless|once|until|after|before|assuming|expect(?:ing)?|waiting|provided|different|going around|go around|maybe|think|heard|said|understood|missed|unsure|guess|believe|was|confirm|verify|asking|request(?:ing)?|permission|repeat|say again|what|where|when|why|should|shall|could|can we|can i|are we|are you|am i|did we|did i|did you|correct|stand ?by|standby|emergency|mayday|pan pan)\b/;
const moving=/\b(?:cross(?:ing)?|across|enter(?:ing)?|past|through|back ?taxi|beyond|rolling|taking off|taking (?:the )?runway|lining up|departing now|turning now)\b/;
const runwayOnly=/^(?:(?:the |our |my )?(?:assigned |departure |landing )?runway (?:is )?|rwy |for )?0?(\d{1,2})(?: ?(left|right|center|l|r|c))?$/;
const limitOnly=/^hold(?:ing)? short(?: (?:of|at))?(?: the)?(?: (?:runway|taxiway))? (?:[a-z]+|\d{1,2}(?: ?(?:left|right|l|r))?)$/;
const headingOnly=/^(?:(?:turn(?:ing)? )?(?:left|right) |fly(?:ing)? )?(?:heading )?\d{3}$/;
const altitudeOnly=/^(?:(?:climb(?:ing)?|descend(?:ing)?|maintain(?:ing)?|and|to|altitude) )*\d{4}(?: feet)?(?: maintain vfr)?$/;
const codeOnly=/^(?:squawk(?:ing)? |code )?\d{4}$/;
const frequencyOnly=/^(?:departure (?:frequency )?|frequency )?\d{3}(?: ?(?:\.|point) ?\d{1,3})?$/;
const groundFrequency=/^(?:(?:over to |contact(?:ing)? )?ground )?\d{3}(?: ?(?:\.|point) ?\d{1,3})?$/;
const towerFrequency=/^(?:(?:over to |contact(?:ing)? )?tower )?\d{3}(?: ?(?:\.|point) ?\d{1,3})?$/;
const reportPoint=/^(?:(?:we|i) (?:ll |will )?|will )?(?:report(?:ing)?|call|advise) (?:midfield(?: downwind)?|3 miles? final)$/;
const namedExit=/^(?:(?:turn(?:ing)? |exit(?:ing)? )?(?:right |left )?(?:on |at |onto )?)(?:taxiway )?[a-z]+$/;
const runwayPart=/\b(?:runway |rwy )?0?(\d{1,2})(?: ?(left|right|center|l|r|c))?\b/g;
const designator=m=>m[1]+(m[2]?.[0].toUpperCase()||"");
const runwayAsk=/^(?:(?:please |can you |could you |would you )?(?:say(?: again)?|repeat|verify|confirm|what(?: s| is| was)|which|what did you say (?:for|was)|i missed|we missed|i didn t catch|we didn t catch|remind (?:me|us)(?: of)?) )(?:(?:our|the|my|that) )?(?:(?:assigned|departure|landing) )?runway(?: (?:assignment|number|again|did you say|was that|are we (?:on|using|assigned)|please))?$/;
const fmt=rw=>"Runway "+speakRunway(rw);
function assignment(w){
  if(w.need==="taxiRead"){
    const t=w.surfaceRoute?.issued;
    if(!t||!t.assign||t.wait||t.runwayChange||t.cross)return;
    return t.rw;
  }
  if(["via","proceed","bayExit","taxiLimit","limit"].includes(w.need)&&w.station==="ground"&&!w.field.metro||
     ["takeoff","lineup","land","entryInstruction"].includes(w.need)&&w.station==="tower")return w.field.rw;
}
function currentOrder(world,w){
  const order=w.air.lastOwn;
  // A line-up call behind a departure has a send-by deadline. Once it
  // was actually delivered, the runway slot and outstanding instruction
  // control the readback. Neither condition authorizes a takeoff.
  if(w.need==="lineup"&&w.slot!=="own")return false;
  // A runway exit also has a send-by point. The exit can be behind
  // the plane by the time it reads back the Ground frequency.
  // A continue instruction is still pending when the traffic which
  // prompted it leaves the runway. Only a new clearance can supersede it.
  const delivered=w.need==="lineup"||
    w.need==="continue"&&!w.accepted&&["downwind","base","final"].includes(w.own.phase)||
    (w.need==="exitOnly"||w.need==="exit"&&w.exitTurn)&&["rollout","clear"].includes(w.own.phase);
  return world.air.lastOwn===order&&heard(world,w,order,delivered);
}
function active(w){
  const r=w.readbackTurn;
  if(!r||w.done||w.pending||w.incursion||w.need!==r.need||w.air.lastOwn!==r.call||
     w.com?.visit!==r.visit||!w.com.onChannel||w.station!==r.station||r.call&&w.air.missed===r.call||
     w.field.rw!==r.runway||w.surfaceRoute?.issued!==r.issued||w.radar?.order!==r.vector||
     w.now-r.time>(r.contact?35:90)||(r.contact||w.station==="ground")&&
       (w.own.phase!==r.phase||w.station==="ground"&&w.own.track))return;
  return r;
}
// Only a transmitted call can open this window. Candidate ASR text and
// the Help example are read-only, including when the mic is held open.
export function rememberReadback(w,p){
  w.readbackTurn=p.focus?{...p.focus,call:w.air.lastOwn,visit:w.com.visit,station:w.station,
    need:w.need,phase:w.own.phase,issued:w.surfaceRoute?.issued,vector:w.radar?.order,
    runway:w.field.rw,time:w.now}:null;
}
export function readbackHelp(w){
  const r=active(w);
  if(!r||!r.contact&&!currentOrder(w,w))return;
  const id=w.air.short?w.cs.abbrevSpoken:w.cs.fullSpoken;
  const example=inboundExample(w,r)||r.example;
  return {title:r.title,detail:r.detail,example:example+", "+id+".",
    alternative:r.part==="inboundPlan"?"Inbound touch and go, "+id+".":"Say again, "+id+"."};
}
// Captions may be off. Name the item without revealing its value or
// leaving the pilot looking at the original, now misleading, next step.
const prompts={runway:"Confirm the runway and side",heading:"Confirm the heading",altitude:"Confirm the altitude",
  restriction:"Confirm the altitude limit",route:"Read back the taxiways",hold:"Read back the hold point",
  pattern:"Confirm the pattern direction",base:"Confirm the turn to base",turnout:"Confirm the turnout",
  frequency:"Read back the Departure frequency",code:"Read back the squawk",towerFreq:"Confirm the Tower frequency",
  groundFreq:"Confirm the Ground frequency",exit:"Confirm the runway exit",point:"Confirm where you’ll report",
  request:"Give your request",inboundPosition:"Give distance and direction",inboundLevel:"Report your altitude",
  inboundPlan:"Give your landing plan",inboundBoth:"Give position and altitude",inboundLevelPlan:"Give altitude and intentions"};
export function readbackCue(w){
  const r=active(w);
  return r&&(r.contact||currentOrder(w,w))&&(r.cue||prompts[r.part]);
}
const question=(focus,reply=focus.reply,hint=focus.detail)=>({issue:true,reply,hint,focus});
function runwayQuestion(rw,keep,said){
  const side=said===String(parseInt(rw,10))&&/[LR]$/.test(rw);
  const wrong=said&&!side;
  return question({part:"runway",rw,keep,example:fmt(rw),title:"Read back Runway "+rw,
    reply:wrong?"correctRunway"+rw:side?"readSide":"readAssignment",
    detail:(wrong?"You said "+said+". ":side?"Include the runway side. ":"")+
      "The rest was received. Say “"+fmt(rw)+"” and your call sign."});
}
function identifier(w,raw,voice){
  const id=evaluateTransmission(raw,{callsign:true,requestRepeat:true,separateLimits:w.need==="taxiRead"&&!!w.surfaceRoute?.issued?.assign},
    {airport:w.airport,callsign:w.cs,weather:w.weather,voice,abbrevAllowed:w.air.short,includeBody:true,
      liveID:true,taxiReadback:w.need==="taxiRead"});
  if(!id.passed||!id.digits||id.earlyAbbrev||!w.air.short&&!id.labeledID)return;
  const body=trim(id.digits.replace(/\b(?:uh|um|ah|please)\b/g," "));
  if(!/^(?:aircraftid(?: |$))|(?:^| )aircraftid$/.test(body)&&
      !/^(?:(?:summit(?: metro)?|liberty|squawk) )?(?:tower|ground|departure) aircraftid\b/.test(body))return;
  let words=trim(body.replace(/\baircraftid\b/," "));
  if(/\baircraftid\b/.test(words))return;
  const facility=words.match(/^(?:(liberty|summit(?: metro)?|squawk) )?(ground|tower|departure)\b/);
  const destination={radarCode:"departure",switch:"tower",exit:"ground"}[w.need];
  if(facility&&!(facility[2]===destination&&!facility[1])){
    if(facility[2]!==w.station||facility[1]&&facility[1].split(" ")[0]!==w.field.short.toLowerCase()&&
       !(facility[1]==="squawk"&&w.station==="departure"))return;
    words=trim(words.slice(facility[0].length));
  }
  return words.replace(/^(?:(?:roger|copy|correction) )+/,"").replace(/ (?:thanks|thank you|over)$/,"");
}

// In a clear two-part order the second call can provide just the
// missing part. A runway used as a hold, crossing, heading or traffic
// reference must not silently become a departure assignment.
function askRunway(w,body,fits){
  const rw=assignment(w);
  if(!rw)return;
  const stop=body.search(/\bhold(?:ing)? short\b/);
  const lead=stop<0?body:body.slice(0,stop);
  const matches=[...lead.matchAll(runwayPart)].filter(m=>w.need!=="entryInstruction"||
    !/^ miles? final\b/.test(lead.slice(m.index+m[0].length)));
  if(matches.length>1)return;
  const m=matches[0],said=m&&designator(m);
  if(said===rw)return;
  const keep=m?trim(body.slice(0,m.index)+" "+body.slice(m.index+m[0].length)):body;
  if(!keep||/\b(?:runway(?! heading)|rwy)\b/.test(stop<0?keep:keep.split(/\bhold(?:ing)? short\b/)[0]))return;
  if(w.need==="takeoff"&&!/\bcleared (?:for )?take ?off\b/.test(keep)||
     w.need==="lineup"&&!/\bline up and wait\b/.test(keep)||
     w.need==="land"&&!/\bcleared\b/.test(keep))return;
  if(fits(fmt(rw)+" "+keep))return runwayQuestion(rw,keep,said);
}
function segment(part,keep,reply,example,title,detail,append=false){
  return question({part,keep,reply,example,title,detail,append});
}
// Carry only the pilot's verified route, never the clipped stop or
// the words used to test it. This path cannot authorize a crossing.
function taxiwayPart(body,stop,fits,local){
  const clipped=clippedTaxiwayStop(body);
  if(!local&&!clipped)return;
  const split=body.match(/\bhold(?:ing)? short\b.*/);
  if(split&&!limitOnly.test(split[0]))return;
  const via=body.slice(0,(clipped||split)?.index??body.length).trim();
  if(!via)return;
  if(local){
    const lane=trim(via.replace(runwayPart," "));
    if(!/^(?:(?:taxi|taxiing|via|continue|continuing|turn|turning|right|left|on|onto|taxiway) )*(?:alpha|alfa|a|bravo|b)$/.test(lane))return;
  }
  const example="Hold short of "+limitName(stop);
  if(!fits(via+" "+example))return;
  const detail="Ground copied your route. Read back “"+example+"” with your call sign. Stay stopped.";
  return segment("hold",via,split?"readStop"+stop:"repeatHold",example,"Read back the hold point",detail,true);
}
function taxiPart(w,body,fits){
  if(w.station!=="ground")return;
  if(w.field.id==="KSQM"&&["limit","first","second"].includes(w.need))
    return taxiwayPart(body,w.need==="second"?w.field.ops.entry:w.field.ops.off,fits,true);
  if(w.need!=="taxiRead")return;
  const order=w.surfaceRoute?.issued;
  if(!order||order.wait||order.runwayChange||order.cross||order.bay||!order.route||order.split)return;
  const pieces=body.split(/\bhold(?:ing)? short\b/);
  if(pieces.length===1&&taxiName[order.hold])return taxiwayPart(body,order.hold,fits,false);
  if(pieces.length!==1+Number(!!order.hold))return;
  let via=pieces[0];
  // Keep a good route only if the sole error is one non-crossing
  // hold point. A pilot must still transmit "hold short" and the limit.
  if(order.hold&&via.trim()&&limitOnly.test("hold short"+pieces[1])){
    const example="Hold short of "+limitName(order.hold);
    if(fits(via+example))return segment("hold",via.trim(),"readStop"+order.hold,example,
      "Correct the hold point","Ground has your route. Say “"+example+"” and your call sign. Stay stopped.",true);
  }
  const runway=[...via.matchAll(runwayPart)];
  if(runway.length>1)return;
  if(runway.length){
    if(designator(runway[0])!==order.rw||!order.assign)return;
    via=trim(via.replace(runway[0][0]," "));
  }
  // Carry only an actual assignment and a complete stop, never a
  // guessed route or an extra instruction tacked onto its end.
  const keep=trim((runway[0]?.[0]||"")+(order.hold?" hold short "+pieces[1]:""));
  if(!keep||/\b(?:cleared|take ?off|turn(?:ing)?|position|land(?:ing)?|runway|hold|back|run ?up)\b|\d/.test(via))return;
  const example="Taxi via "+[...order.route].map(k=>taxiName[k]).join(", ");
  if(fits(example+" "+keep))return segment("route",keep,"repeatRoute",example,
    "Read back the taxiways","Give the taxiways in order, then your call sign. Ground has the rest.");
}
function towerPart(w,body,fits){
  if(w.need==="entryInstruction"&&w.entry&&!/\b(?:report|call|advise|final|midfield)\b/.test(body)){
    const example=w.entry.straight?"Will report three mile final":"Will report midfield";
    if(fits(body+" "+example))return segment("point",body,"readPoint",example,"Confirm the reporting point",
      "Your entry and runway were correct. Say where you’ll report. Make the actual position report when you get there.",true);
  }
  if(w.need==="exit"&&w.exitTurn){
    const leave=w.field.ops.hand+" at "+w.field.exit;
    const channel="Ground "+String(w.airport.freqs.ground.freq).split(".").map(numberWords).join(" point ");
    if(groundFrequency.test(body)&&fits(leave+" "+body))
      return segment("exit",body,"readExit",leave,"Confirm your exit","Tower has the frequency. Read back the exit and your call sign.");
    if(namedExit.test(body)&&fits(body+" "+channel))
      return segment("groundFreq",body,"readGroundFrequency",channel,"Confirm Ground frequency",
        "Tower has your exit. Give the frequency and your call sign before switching.",true);
  }
  if(w.need==="land"&&w.callBase&&/\bcleared\b/.test(body)&&!/\b(?:base|final|turn(?:ing)?|crosswind|downwind|follow(?:ing)?)\b/.test(body)){
    const example="Turning "+w.field.side+" base";
    if(fits(example+" "+body))return segment("base",body,"readBase",example,
      "Confirm your turn","Tower has the landing readback. Confirm the direction of the turn to base.");
  }
  if(w.need!=="takeoff"||!/\bcleared (?:for )?take ?off\b/.test(body))return;
  // A VFR altitude restriction is one item. If the pilot repeated
  // the runway, heading and clearance, ask for just that restriction.
  // Do not turn phonetic taxiways V-F-R into flight rules globally.
  if(w.radarClearance==="heading"&&/\brunway heading\b/.test(body)){
    const clause=/\b(?:maintain(?:ing)? )?(?:(?:v ?f ?r|victor fox ?trot romeo|visual flight rules) )?(?:at or below|at or under|at or above|at|below|above|no higher than) \d{4}(?: feet)?\b/g;
    const parts=body.match(clause);
    if(parts?.length===1){
      const keep=trim(body.replace(clause," "));
      const example="Maintain VFR at or below two thousand";
      const spokenPhonetically=/victor fox ?trot romeo/.test(parts[0]);
      const wrong=!/\b(?:at or below|at or under|no higher than) 2000\b/.test(parts[0]);
      if(!/\b(?:v ?f ?r|i ?f ?r|maintain|victor|romeo|above|below|\d{3,})\b/.test(keep)&&
         fits(example+" "+keep))
        return segment("restriction",keep,wrong?"readVfrLimit":"readVfrRestriction",example,
          "Confirm the VFR restriction",spokenPhonetically?
          "Say the letters V, F, R together. Repeat “maintain VFR at or below two thousand” and your call sign.":
          "Tower heard the heading and runway. Include VFR, “at or below,” the assigned altitude and your call sign.");
    }
  }
  if((w.delayTurn||w.radarClearance)&&!/\b(?:heading|turnout|turning|right turn|left turn|closed traffic)\b/.test(body)&&fits("fly runway heading "+body))
    return segment("heading",body,"readHeading","Fly runway heading","Read back the heading",
      w.delayTurn?"Fly runway heading. Wait for Tower to call your turn.":"Confirm the assigned heading. Keep the altitude restriction.");
  if(w.radarClearance&&w.radarClearance!=="pattern"&&/\brunway heading\b/.test(body)&&
     !/\b(?:above|below|over|under|higher|lower|feet|at|thousand|hundred|climb|descend|\d{3,})\b/.test(body)){
    const example="Maintain VFR at or below two thousand";
    if(fits(example+" "+body))return segment("restriction",body,"readAltitude",example,
      "Confirm the altitude restriction","Repeat the limit with “at or below.” It’s the highest altitude Tower assigned.");
  }
  if(w.depart==="closed"&&!w.delayTurn&&!w.askDeparture&&!/\b(?:traffic|pattern|turn|heading|north|south|east|west)\b/.test(body)){
    const example=w.field.side+" closed traffic";
    if(fits(example+" "+body))return segment("pattern",body,"readCircuit",example,
      "Confirm the pattern direction","Tower has the runway and takeoff readback. Confirm "+example+" with your call sign.");
  }
  if(w.depart!=="closed"&&!w.askDeparture&&!w.delayTurn&&!w.radarClearance&&
     !/\b(?:traffic|turn|turnout|turning|heading|straight|north\w*|south\w*|east\w*|west\w*)\b/.test(body)){
    const side=turnSide(w,w.depart);
    const example=side+" turnout";
    if(side&&fits(example+" "+body))return segment("turnout",body,"readTurnout",example,
      "Confirm the turnout","Tower heard the runway and takeoff clearance. Include the direction of the turn.");
  }
}
function radarPart(w,body,fits){
  if(w.need==="switch"&&w.squawkAssigned){
    const code="Squawk four two six three";
    const frequency="Tower "+String(w.field.freq).split(".").map(numberWords).join(" point ");
    if(towerFrequency.test(body)&&fits(code+" "+body))
      return segment("code",body,"readSquawk",code,"Confirm the code","Ground heard the Tower frequency. Read back the squawk and your call sign.");
    if(codeOnly.test(body)&&fits(body+" "+frequency))
      return segment("towerFreq",body,"readTowerFrequency",frequency,"Confirm Tower frequency",
        "Ground heard your code. Read back the Tower frequency with your call sign before switching.",true);
  }
  if(w.need==="radarCode"&&w.radar?.assigned){
    const code="Squawk "+numberWords(w.radar.assigned);
    const freq="Departure "+radarFrequency.split(".").map(numberWords).join(" point ");
    const first=body.match(/^((?:squawk(?:ing)?|code) \d{4}) (.+)$/);
    const last=body.match(/^(.+?) ((?:squawk(?:ing)?|code) \d{4})$/);
    const channel=first?.[2]||last?.[1]||body,beacon=first?.[1]||last?.[2]||body;
    if(frequencyOnly.test(channel)&&fits(channel+" "+code))
      return segment("code",channel,"readSquawk",code,"Read back the squawk","The frequency was received. Give all four digits and your call sign.",true);
    if(codeOnly.test(beacon)&&(!(first||last)||frequencyOnly.test(channel))&&fits(freq+" "+beacon))
      return segment("frequency",beacon,"readFrequency",freq,"Confirm the frequency","Your code was correct. Give the frequency and your call sign. Stay on this channel.");
  }
  if(w.need!=="vector")return;
  const o=w.radar?.order;
  if(!o?.heading||!o.altitude||o.degrees)return;
  const heading=(o.side?"turn "+o.side:"fly")+" heading "+headingWords(o.heading);
  const altitude=(o.change==="up"?"climb and maintain ":o.change==="down"?"descend and maintain ":"maintain ")+altitudeWords(o.altitude);
  const pair=body.match(/^(.+?\b\d{3}|\d{3}) (.+)$/);
  const turn=pair?pair[1]:body,level=pair?pair[2]:body;
  if(pair&&(!headingOnly.test(turn)||!altitudeOnly.test(level)))return;
  if(headingOnly.test(turn)&&fits(turn+" "+altitude))
    return segment("altitude",turn,pair?"repeatAltitude":"readAltitude",altitude,"Confirm your altitude","Departure has the heading. Read back the altitude and your call sign.",true);
  if(altitudeOnly.test(level)&&fits(heading+" "+level))
    return segment("heading",level,pair?"repeatHeading":"readHeading",heading,"Confirm your heading","Departure has the altitude. Read back the turn and heading with your call sign.");
}

// Only combine independently identified pilot speech. The assignment
// supplied to the diagnostic above is never passed into this function.
function finish(r,body,check){
  if(r.part==="runway"){
    const said=body.match(runwayOnly);
    if(!said)return;
    const rw=designator(said);
    if(rw!==r.rw)return runwayQuestion(r.rw,r.keep,rw);
  }else if(r.part==="pattern"){
    if(!/^(?:left|right)(?: (?:closed )?(?:traffic|pattern))?$/.test(body))return;
  }else if(r.part==="turnout"){
    if(!/^(?:left|right) turn(?: ?out)?$/.test(body))return;
  }else if(r.part==="point"){
    if(!reportPoint.test(body))return;
  }else if(r.part==="base"){
    if(!/^(?:turn(?:ing)? )?(?:left|right) base(?: now)?$/.test(body))return;
  }else if(r.part==="restriction"){
    if(!/^(?:maintain(?:ing)? )?v ?f ?r (?:at or below|at or under|no higher than) \d{4}(?: feet)?$/.test(body))return;
  }else if(r.part==="heading"){
    if(!/^(?:(?:fly|flying) )?runway heading$/.test(body)&&!headingOnly.test(body))return;
  }else if(r.part==="altitude"){
    if(!altitudeOnly.test(body))return;
  }else if(r.part==="code"){
    if(!codeOnly.test(body))return;
  }else if(r.part==="frequency"){
    if(!frequencyOnly.test(body))return;
  }else if(r.part==="hold"){
    if(!limitOnly.test(body))return;
  }else if(r.part==="exit"){
    if(!namedExit.test(body))return;
  }else if(r.part==="groundFreq"){
    if(!groundFrequency.test(body))return;
  }else if(r.part==="towerFreq"){
    if(!towerFrequency.test(body))return;
  }else if(r.part==="route"){
    if(/\d|\b(?:hold|holding|runway|cleared|take ?off|landing|line up|position|instead)\b/.test(body))return;
  }else return;
  const q=check(r.append?r.keep+" "+body:body+" "+r.keep);
  if(q)return q;
  return question(r,r.reply,"Check that item. "+r.detail);
}

// On first contact the pilot can omit the request or the runway in
// their position report. Only use short-lived context for the same
// leg, never for a new position, a clearance, or a different facility.
function contactTurn(world,w,raw,voice,p,review){
  if(w.air.lastOwn||w.pending||!w.com.onChannel||w.done||w.question||w.incursion||w.air.missed||
     w.own.phase!==world.own.phase||world.air.lastOwn||world.pending)return p;
  const ground=w.need==="ramp"&&w.station==="ground"&&w.own.phase==="ramp"&&!world.own.track;
  const reporting=reports.has(w.need)&&w.station==="tower"&&w.own.phase===(w.need==="report"?"downwind":w.need);
  const incoming=w.need==="inbound"&&w.station==="tower"&&w.own.phase==="inbound";
  if(!ground&&!reporting&&!incoming)return p;
  const r=active(w);
  if(!r&&!incoming&&!["readRequest","readRunway","wrongRunway"].includes(p.reply))return p;
  const body=identifier(w,raw,voice);
  if(!body||raw.includes("?")||moving.test(body))return p;
  const arrivalRequest=incoming&&/\brequest(?:ing)? (?:a )?(?:full stop|touch and go)\b/.test(body);
  if(negative.test(arrivalRequest?body.replace(/\brequest(?:ing)?\b/,""):body)||
     /\b(?:going|cleared|taxi via|landing clearance|other|heard|traffic ahead|another|correction|go around)\b/.test(body)){
    // A new, explicit taxi request can follow a location-only check-in.
    if(!ground||r?.part!=="request"||!/^(?:ready (?:for|to)|request(?:ing)?) (?:progressive )?taxi(?: for departure)?$/.test(body))return p;
  }
  const addressed=r?.addressed||new RegExp("^(?:(?:"+w.field.short.toLowerCase()+"(?: metro)?|squawk) )?"+w.station+"\\b").test(raw.toLowerCase().trim());
  const check=(text,fix)=>{
    // Repeat the station address for validation only if the pilot used
    // it when checking in. A call on the wrong channel cannot be fixed.
    const q=review((addressed?w.field.short+" "+w.station+", ":"")+w.cs.fullSpoken+", "+text,fix);
    if(!q.issue&&(ground?q.act==="groundStart"&&q.atRamp:q.act===w.need))return q;
  };
  if(incoming)return arrivalCheck(w,body,p,r,addressed,check)||p;
  if(r?.contact&&reporting&&p.issue)return finish(r,body,text=>check(text,r.fix))||p;
  if(ground){
    if(r?.part==="request"&&/^(?:(?:ready (?:for|to)|request(?:ing)?) )?(?:progressive )?taxi(?: for departure)?$/.test(body))
      return check(r.keep+" "+body)||p;
    if(p.reply!=="readRequest"||!/^(?:at|on|from) (?:the )?(?:north |fbo |f b o )?(?:ramp|apron|fbo|f b o)(?: (?:with )?(?:information )?[a-z]+)?$/.test(body)||
       !check(body+" request taxi for departure"))return p;
    return question({contact:true,addressed,part:"request",keep:body,reply:"readRequest",
      title:"Tell Ground what you need",detail:"Ground heard your location. Give your request and call sign.",
      example:"Request taxi for departure"});
  }
  if(!p.issue||!["readRunway","wrongRunway"].includes(p.reply))return p;
  const matches=[...body.matchAll(runwayPart)];
  if(matches.length>1)return p;
  const keep=trim(body.replace(runwayPart," "));
  if(/\b(?:runway|rwy|number|miles?|straight in|to follow)\b/.test(keep)||!check(fmt(w.field.rw)+" "+keep))return p;
  const q=runwayQuestion(w.field.rw,keep,matches.length?designator(matches[0]):null);
  q.focus.contact=true;
  q.focus.addressed=addressed;
  q.focus.fix={...w.own.p};
  if(!matches.length)q.reply=q.focus.reply="readRunway";
  return q;
}

export function readbackTurn(world,raw,voice,p,review){
  const w=world.air.atKey||world,act=acts[w.need];
  if(w.field.tower&&(reports.has(w.need)||w.need==="ramp"||w.need==="inbound")&&raw&&raw.length<350&&
     !p.incursion&&!p.explainID&&p.reply!=="sayFull"&&(p.issue||p.act==="groundStart"))
    return contactTurn(world,w,raw,voice,p,review);
  if(!act&&!promptOnly.has(w.need)||!w.field.tower||!p.issue&&p.act!=="repeat"||p.incursion||p.explainID||
    p.reply==="sayFull"||p.reply==="position"||p.reply==="negativeTakeoff"||
    !raw||raw.length>440||!currentOrder(world,w)||w.incursion||
    w.station==="ground"&&world.own.track)return p;
  const body=identifier(w,raw,voice);
  // “Enter left downwind” is an arrival readback. Keep runway entries,
  // crossings and movement reports out of partial readback recovery.
  if(!body||/\b(?:correction|aircraftid)\b/.test(body))return p;
  const motion=w.need==="entryInstruction"?body.replace(/\benter(?:ing)? (?:the )?(?:(?:left|right) (?:hand )?)?downwind\b/,"downwind"):body;
  if(moving.test(motion))return w.station==="ground"&&w.need==="taxiRead"&&
    !negative.test(body)&&!raw.includes("?")?studentPrompt(w,body,p):p;
  if(!act)return !raw.includes("?")&&!negative.test(body)?studentPrompt(w,body,p):p;
  const rw=assignment(w);
  if(rw&&runwayAsk.test(body))return {act:"repeat",part:"runway",rw,orderSerial:w.air.lastOwn.serial};
  if(!p.issue||raw.includes("?")||negative.test(body))return p;
  const check=phrase=>{
    const result=review(phrase+", "+w.cs.fullSpoken);
    if(!result.issue&&result.act===act&&(act!=="taxiCopy"||result.key===w.surfaceRoute.issued.key))return result;
  };
  const fits=phrase=>!!check(phrase);
  const towerQuestion=words=>askRunway(w,words,fits)||towerPart(w,words,fits)||towerPair(w,words,fits);
  const pending=active(w);
  if(pending){
    const fixed=pending.part==="pair"?finishPair(w,pending,body,check,towerQuestion):finish(pending,body,check);
    if(fixed)return fixed;
    if(/^(?:roger|wilco|copied|ok|okay|affirmative|copy|understood)$/.test(body))return question(pending);
  }
  // A route-only answer normally lacks a hold. Only a completed, same-
  // clearance turn above can pair it with the hold already spoken.
  if(p.missingHold)return p;
  const next=(w.station==="tower"?towerQuestion(body):askRunway(w,body,fits))||
    taxiPart(w,body,fits)||
    radarPart(w,body,fits);
  if(next?.focus?.part==="runway"&&pending?.part==="runway"&&
     next.focus.rw===pending.rw&&next.focus.reply==="readAssignment")
    return question(next.focus,"restateRunway"+next.focus.rw);
  return next||studentPrompt(w,body,p);
}
