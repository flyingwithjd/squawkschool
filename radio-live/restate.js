// A request for one item is still a request. Never fill in a readback.
// Only use information that was transmitted to this aircraft, on this visit.
import {evaluateTransmission} from "../radio/js/evaluator.js?v=d0f191212a";
import {speechTerms} from "./pilot-features.js?v=d0f191212a";
import {restatements} from "./restate-lines.js?v=d0f191212a";

const parts={
  radarCode:["frequency","code"],vector:["heading","altitude"],
  toDeparture:["frequency"],fromRadar:["frequency"]
};
const subject={
  frequency:/\b(?:frequency|freq|channel|comm?|radio|tune|tuning|dial setting|standby frequency|point|departure|approach|handoff|next controller|new controller|checking in with|contact next|who (?:we|to) call|where (?:are you|do we|should i) (?:sending|switch|call))\b/,
  code:/\b(?:squawk|squawking|code|transponder|beacon|box|four (?:digits|numbers)|mode c)\b/,
  heading:/\b(?:vector|heading|turn|turning|horizontal|bug|degrees|direction|course|which way)\b/,
  altitude:/\b(?:altitude|level|vertical|climb|climbing|descend|descending|maintain|height|thousand|high|feet)\b/
};
const asks=/\b(?:repeat|reread|again|another time|once more|one more|what|who|which|how|where|was (?:that|it)|could you|would you|can you|read back to|confirm|verify|check that|double check|did (?:i|we|you)|didn t (?:get|catch|hear|copy|come through)|couldn t (?:copy|get|hear|follow)|missed|missing|lost|blocked|never (?:got|heard)|remind|need|only (?:got|heard|caught)|caught|heard the first|which one|is that|are we|am i|are you giving|when you (?:said|gave)|correct|number after|give (?:me|us)|last (?:part|digit)|cut (?:out|off)|not (?:clear|sure)|unclear|broke up|stepped on|unreadable|garbled|broken|clarify|say|keep saying|was the|is (?:my|our|the|your))\b/;
const risky=/\b(?:mayday|pan pan|emergency|malfunction|failure|engine|problem|power|unable|disregard|cancel|stop now|stop immediately|take off|takeoff|go around|going around|instead|negative|no need|don t need|do not need|already have both|request (?:a )?(?:different|new|change|higher|lower)|we need (?:more time|a minute))\b/;
const others=/\b(?:other (?:aircraft|pilot|guy|plane)|they (?:need|want|said)|he (?:needs|wants|said)|she (?:needs|wants|said)|(?:skyhawk|cessna|cherokee|piper|archer|cirrus|bonanza|mooney|warrior|november) (?:zero|one|two|three|four|five|six|seven|eight|nine|niner|\d+))\b/;
const explicit=/\b(?:say (?:it |that )?again|one more time|say (?:the )?(?:code|altitude|heading|squawk|frequency)|repeat|confirm|verify|missed|lost you|didn t (?:copy|hear|catch|get)|what (?:is|s|was) (?:our |my |the |that )?|which way (?:do|did)|what (?:do you want|should i) (?:me |us )?(?:to )?(?:squawk|tune))\b/;
const aboutTraffic=/\b(?:who(?: s| is) (?:on|to|at)|pilot ahead|aircraft behind|airplane ahead|traffic (?:on|at|behind)|weather|build ?ups?|clouds?|request(?:ing)? (?:an? |the )?(?:heading|higher|lower|climb|descent|turn|vector|altitude))\b/;
const pause=/\b(?:stand by|give (?:me|us) (?:a |one |another )?(?:minutes?|seconds?|moment|little time)|need (?:more time|a (?:second|minute|moment))|(?:one|a) moment|still (?:writing|copying)|let (?:me|us) write)\b/;
const negateRepeat=/\b(?:no need (?:for|to)|no (?:thank you|thanks) (?:for|on)(?: the)?|(?:disregard|cancel)(?: (?:our|my|the|that) request for)?|(?:don t|do not) (?:need|want)(?: you)?(?: to)?|no|don t|do not) (?:a )?(?:repeat|say (?:that |it )?again|reread)\b/;
const all=/\b(?:both|either|whole|entire|from the top|start over|all of it|all of that|everything again|all after|all before|who was|meant for|tail number|call sign|either of|not sure (?:if|whether) that was for)\b/;
// Losing the entire transmission is distinct from losing a number.
// Keep cues about reception separate from the words inside an assignment.
const unheard=/\b(?:(?:on (?:another|the other|the wrong)|off (?:the |this )?) ?(?:freq|frequency|radio|channel)|(?:transmission|message|last|call|nothing) (?:didn t come through|was (?:lost|blocked|unreadable|garbled)|came through (?:broken|unreadable))|(?:was|is) (?:that|anything|your last)(?: in (?:the|that) (?:call|transmission))? for (?:me|us))\b/;
const spokenAt={liberty:"KSQM",summit:"KSQX"};
export function heard(world,w,q,delivered=false){
  if(!q||w.air.missed===q||q.cut||q.offset||q===world.air.active||q.station!==w.station||w.pending||
      !w.com?.onChannel||w.done||!w.field.tower||world.receivingWeather||!delivered&&q.valid&&!q.valid())return false;
  const visit=w.com.visit;
  const logged=world.air.received.findLast(item=>item.own&&item.station===w.station&&item.visit===visit&&
    !item.cut&&!item.offset&&(item.serial===q.serial||item.repeatOf===q.serial));
  return logged&&logged.serial!==world.air.active?.serial&&w.now-logged.time<90;
}
export function clarifyPart(world,raw,voice,p,model){
  const w=world.air.atKey||world;
  const choices=parts[w.need],q=w.air.lastOwn;
  if(!choices||!raw||raw.length>490||p.incursion||!(p.act==="repeat"||p.act==="radioCheck"||p.issue)||
      p.explainID||p.reply==="sayFull"||p.reply==="wrongRunway"||!heard(world,w,q))return p;
  const id=evaluateTransmission(raw,{callsign:true,requestRepeat:true},{airport:w.airport,callsign:w.cs,weather:w.weather,
    voice,abbrevAllowed:w.air.short,includeBody:true,liveID:true});
  if(!id.passed||!id.spoken||id.earlyAbbrev||!w.air.short&&!id.labeledID)return p;
  // Restore acoustic words only for a question. Never edit a number,
  // a heading, or a phonetic letter for the movement/readback parser.
  const rawWords=raw.toLowerCase().replace(/[^a-z ]/g," ");
  let clause=id.spoken;
  for(const [original,heard] of [["height","eight"],["vector","victor"]]){
    if(rawWords.split(" ").includes(original)&&!rawWords.split(" ").includes(heard)&&!/[0-9]/.test(raw))
      clause=clause.replace(new RegExp("\\b"+heard+"\\b","g"),original);
  }
  const spoken=clause.replace(/\baircraftid\b/g," ").replace(/\s+/g," ").trim();
  if(p.act==="repeat"&&(negateRepeat.test(spoken)||negateRepeat.test(rawWords.replace(/ +/g," "))))return {issue:true,hint:"Read back the assignment when ready. Ask for the part you missed if needed."};
  if(others.test(spoken)||risky.test(spoken)||pause.test(spoken)||pause.test(rawWords.replace(/ +/g," "))||aboutTraffic.test(spoken)||
      [...spoken.matchAll(/\b(liberty|summit|twin star|butler)\b/g)].some(m=>spokenAt[m[1]]!==w.field.id))return p;
  // "Departure frequency" names an item. It need not be an address.
  const addressed=spoken.match(/^(?:(?:liberty|squawk|summit(?: metro)?) )?(tower|ground|departure)\b/);
  if(addressed&&addressed[1]!==w.station&&!/^departure (?:frequency|freq|again|one|channel|radio)\b/.test(spoken))return p;
  if(unheard.test(spoken)&&(p.act==="repeat"||p.issue))
    return {act:"repeat",slow:!!p.slow};
  const words=speechTerms(clause);
  if(!words||p.act!=="repeat"&&!asks.test(spoken)&&!raw.includes("?"))return p;
  if(model?.inspect)model.inspect(words,"clarify");
  const score=model?.sentence===words?model.result?.focus:null;
  const confident=score&&Number.isFinite(score.score)&&score.score>=.65&&score.score<=1&&score.margin>.32;
  const hits=Object.keys(subject).filter(k=>subject[k].test(words)||k==="frequency"&&/^departure (?:again|say again|frequency|freq)\b/.test(spoken));
  const contrast=/\b(?:what (?:was|s|is) (?:that|the|my|our)|missed|missing|heard|have|got|understand|copied|need|caught|wrote|but|lost|understood|except|okay|good|only|which|how high|to what|what altitude|set|checks|fine|went through|came through)\b/.test(words);
  const whole=all.test(spoken)||hits.length>1&&(!contrast||/\b(?:didn t|never|couldn t|not) (?:get|hear|copy|catch) (?:the )?\w+(?: \w+)? (?:or|and)\b/.test(words));
  const clear=explicit.test(spoken)||/\b(?:departure (?:again|say again)|say again|remind (?:us|me)|never (?:got|copied))\b/.test(spoken)||
    /\b(?:give|tell|read) (?:me|us) (?:that |the |our |my )?(?:transponder |squawk |departure )?(?:code|squawk|frequency|altitude|heading) (?:again|once more)\b/.test(spoken);
  const stated=!whole&&hits.length===1&&choices.includes(hits[0])&&clear;
  // In a contrast like "got the frequency, missed the squawk", matching
  // either word alone is misleading. Fall back to the complete instruction.
  const pick=confident&&!whole&&choices.includes(score.best)&&
    (hits.length===0||hits.includes(score.best))?score.best:stated?hits[0]:null;
  if(!pick){
    if(p.issue&&((clear||whole)&&hits.some(s=>choices.includes(s))||confident&&score.best==="all"&&asks.test(spoken)||
       whole&&/\b(?:who|what|was that|say|missed|repeat)\b/.test(spoken)))
      return {act:"repeat",slow:false};
    return p;
  }
  const result={act:"repeat",slow:!!p.slow||/\b(?:slow|slowly|slower)\b/.test(words)};
  // A single frequency assignment or simple vector is already brief.
  if(w.need==="radarCode"||w.need==="vector"&&/^departure\.initial/.test(q.instruction))
    return {...result,part:pick,orderSerial:q.serial};
  return result;
}

export function repeatPart(w,p){
  if(p.act!=="repeat"||!p.part)return false;
  const q=w.air.lastOwn;
  if(!q||q.serial!==p.orderSerial||!heard(w,w,q)||!parts[w.need]?.includes(p.part))return false;
  const station=w.station,need=w.need,visit=w.com.visit;
  let key,tip;
  if(need==="radarCode"){
    const code=w.radar?.assigned;
    if(!code||q.instruction!==station+".radar"+code||!["tower","ground"].includes(station))return false;
    key=station+"."+(p.part==="code"?"repeatSquawk"+code:"repeatFrequency");
    const text=restatements().get(key),base=w.air.book.get(station+".again");
    if(!text||!base||base.voice!==q.voice)return false;
    w.air.book.set(key,{...base,key,text,take:undefined,alternateFor:null});
    tip="Read back both the frequency and squawk. Keep listening here until you’re told to switch.";
  }else if(need==="vector"&&station==="departure"&&/^departure\.initial/.test(q.instruction)){
    const o=w.radar?.order;
    if(!o?.heading||!o.altitude||o.change!=="up"||!["left","right"].includes(o.side))return false;
    key="departure."+(p.part==="heading"?o.side+o.heading:"up"+o.altitude);
    const entry=w.air.book.get(key);
    // A rotated airport can change the vector. Compare the actual words
    // in the transmission, even when its internal key names another heading.
    const clause=entry?.text.replace(/\.$/,"");
    if(!entry||entry.voice!==q.voice||!q.text.toLowerCase().includes(clause.toLowerCase()))return false;
    tip="Read back the turn, heading and altitude together.";
  }else return false;
  w.resetResponseTime();
  const next=w.air.put(key,{delay:.65,priority:7,tag:"correction",repeat:true,
    valid:()=>w.air.lastOwn===q&&w.air.missed!==q&&w.station===station&&w.com.visit===visit&&
      w.need===need&&(!q.valid||q.valid()),life:Infinity});
  next.partial=true;
  next.slow=!!p.slow;
  w.note("Clarification",tip);
  return true;
}
