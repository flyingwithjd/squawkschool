import {speakRunway} from "../radio/js/callsign.js?v=90d7710226";
import {turnSide} from "../radio/js/frequency-pilot.js?v=90d7710226";

// When the pilot has read back the operation but two details are
// outstanding, keep only the words actually spoken. A new clearance,
// guess, movement report or change of plan must stand on its own.
const departures=/\bcleared (?:for )?take ?off\b/;
const arrivals=/\bcleared (?:(?:to )?land|(?:for )?(?:the |a )?(?:option|touch and go|low approach|stop and go))\b/;
const runway=/\b(?:runway |rwy )?0?(\d{1,2})(?: ?(left|right|center|l|r|c))?\b/;
const tidy=s=>s.replace(/\s+/g," ").trim();
const heading=/^(?:(?:fly|flying) )?runway heading$/;
const vector=/^(?:fly |flying )?heading \d{3}$/;
const circuit=/^(?:make |making )?(left|right) (?:closed )?(?:traffic|pattern)$/;
const turnout=/^(left|right) turn(?: ?out)?$/;
const base=/^(?:turn(?:ing)? )?(left|right) base(?: now)?$/;
const cap=s=>s[0].toUpperCase()+s.slice(1);
function instruction(w){
  const side=w.field.side;
  if(w.need==="land"){
    if(!w.callBase||w.short)return;
    return {part:"base",subject:"turn to base",test:base,side,
      words:"Turning "+side+" base",both:"readRunwayBase",wrong:"readBase"+cap(side)};
  }
  if(w.need!=="takeoff"||w.askDeparture||w.radarClearance)return;
  if(w.delayTurn)return {part:"heading",subject:"heading",test:heading,
    words:"Fly runway heading",both:"readRunwayHeading",wrong:"readFlyHeading"};
  if(w.depart==="closed")return {part:"pattern",subject:"pattern direction",test:circuit,side,
    words:side+" closed traffic",both:"readRunwayCircuit",wrong:"readCircuit"+cap(side)};
  const dir=turnSide(w,w.depart);
  if(dir)return {part:"turnout",subject:"turnout",test:turnout,side:dir,
    words:dir+" turnout",both:"readRunwayTurn",wrong:"readTurn"+cap(dir)};
}
function details(item,text){
  const id=runway.exec(text);
  const rest=tidy(text.replace(runway," "));
  const said=id&&id[1]+(id[2]?.[0].toUpperCase()||"");
  if(!rest)return {said};
  const match=rest.match(item.test);
  if(match)return {said,runwayWords:id?.[0],good:!item.side||match[1]===item.side};
  if(item.part==="heading"&&(turnout.test(rest)||vector.test(rest)))return {said,runwayWords:id?.[0],good:false};
}
export function towerPair(w,body,fits){
  const item=instruction(w);
  if(!item)return;
  const rw=w.field.rw,operation=w.need==="land"?arrivals:departures;
  const keep=body.match(operation)?.[0];
  if(!keep)return;
  const d=details(item,tidy(body.replace(operation," ")));
  if(!d||d.good||d.said===rw&&d.good==null)return;
  const rwy="Runway "+speakRunway(rw),example=rwy+", "+item.words;
  // Never carry a different operation, or substitute a direction on
  // the pilot's behalf. The hypothetical check only selects a question.
  if(!fits(example+", "+keep))return;
  let focus;
  if(d.said===rw){
    const retained=d.runwayWords+" "+keep;
    if(!fits(item.words+" "+retained))return;
    focus={part:item.part,reply:item.wrong,example:item.words,keep:retained,
      title:"Confirm the "+item.subject,detail:"Your runway was correct. Read back “"+item.words+"” with your call sign."};
  }else{
    const cue="Confirm runway and "+item.subject;
    focus={part:"pair",reply:item.both,example,keep,cue,title:cue,
      detail:"Tower heard the clearance. Give the complete runway and "+item.subject+" with your call sign."};
  }
  return {issue:true,reply:focus.reply,hint:focus.detail,focus};
}
export function finishPair(w,r,body,check,ask){
  const item=instruction(w);
  if(!item||r.reply!==item.both||!details(item,body))return;
  const all=body+" "+r.keep;
  return check(all)||ask(all)||{issue:true,reply:r.reply,hint:r.detail,focus:r};
}
