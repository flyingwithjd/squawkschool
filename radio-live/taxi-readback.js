// Parse a taxi clearance as separate instructions. The same designator
// has a different job in "cross 5 at Delta", "via Delta" and "hold short
// of Delta". The registration has already been checked and removed.
import {PHONETIC} from "../radio/js/callsign.js?v=bd57d5d5b4";
import {taxiName,limitName} from "./taxi-clearances.js?v=bd57d5d5b4";

const labels=new Map(Object.entries(PHONETIC).map(([key,value])=>[value.toLowerCase(),key]));
labels.set("alpha","A");labels.set("juliet","J");
const letter=word=>labels.get(word)||(/^[a-z]$/.test(word)?word.toUpperCase():"");
const help=/\b(?:progressive(?:s|ly)?|step by step|turn by turn|one (?:step |turn |instruction |taxiway |leg )?(?:at a |a )?time|one by one|(?:talk|walk|guide) (?:me|us) through|taxi guidance|(?:lost|unsure) (?:on|of|about) (?:the )?(?:taxi|route))\b/;
export const wantsProgressive=words=>help.test(words);
export const atNorth=words=>/\bnorth(?:ern|west| west)? (?:ga |general aviation )?(?:ramp|apron|parking|hangars?|tie ?down)\b/.test(words);
const movement=/\b(?:cross(?:ing)?|hold(?:ing)? short|cleared|line up|enter(?:ing)?|taxi(?:ing)? via|taking|rolling|take ?off)\b/;
const forbidden=/\b(?:take ?off|roll(?:ing)?|line up|enter(?:ing)?|through|past|across|beyond|cleared|hold(?:ing)? position|cancel|parking|unable|without|skip|instead|negative|wrong|except|back ?taxi|confirm|verify|are we|can (?:i|we)|did you|check|was that|should|if)\b/;
const normalize=words=>words
  .replace(/\b(?:uh|um|ah|please)\b/g," ").replace(/ +/g," ").trim()
  .replace(/\brwy\b/g,"runway").replace(/\b(?:twy|taxi way)\b/g,"taxiway")
  .replace(/\b(?:three|3|thirty) (?:two|to|too|2)\b/g,"32")
  .replace(/\b(?:zero |oh |0 )?(?:five|5)\b|\b05\b/g,"5")
  .replace(/\b(32|5) ?(left|right|l|r)\b/g,(_,n,side)=>n+side[0])
  .replace(/\bx ray\b/g,"x-ray").replace(/\bjuliette\b/g,"juliet")
  .replace(/\b(?:runup|run up) (?:pad|bay|area)\b/g,"runup")
  .replace(/\brun up\b/g,"runup");
function routeOf(words,hands=[]){
  const result=[];
  for(const word of words.trim().split(/\s+/)){
    if(word==="left"||word==="right"){
      if(hands[result.length])return null;
      hands[result.length]=word;
      continue;
    }
    if(!word||/^(?:taxi(?:ing)?|taxiways?|via|to|on|at|for|the|turn(?:ing)?|then|and|continue|continuing|proceed|roger|wilco|summit|metro|ground|thanks|thank|you|we|ll|will|runup|good|day|straight|ahead|out|of|over|next|follow|make|onto)$/.test(word))continue;
    if(letter(word))result.push(letter(word));
    else if(/^[abcdejklmn]{2,4}$/.test(word))result.push(...word.toUpperCase());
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
  // A corrected hold cannot include another movement after the limit.
  return /^(?:(?:and )?wait ?)?(?:(?:roger|wilco|thanks|thank you(?: very much)?|good day|summit|ground|over) ?)*$/.test(suffix.trim());
}
export function checkTaxiReadback(order,c,allowHoldOnly=false){
  const {words,deny}=c;
  // “For departing traffic” explains the hold, not an intention to
  // depart. Accept it only as a complete trailing reason. A stand-alone
  // “departing” and any extra movement are still rejected.
  let body=normalize(words)
    .replace(/\b(?:we (?:ll|will)|i (?:ll|will)) go (?=hold short\b)/g,"")
    .replace(/\bgoing to hold short\b/g,"hold short")
    .replace(/\b(?:we (?:ll|will|re|are)|i (?:ll|will|m|am)) (?=hold(?:ing)? short\b)/g,"");
  if(order.hold)body=body.replace(/ for (?:the )?(?:(?:departing|landing|crossing|arriving) )?traffic$/,"");
  // Pilots sometimes put the departure assignment at the end:
  // “...hold short five left for three two left”. Preserve both roles.
  if(order.assign)body=body.replace(/^(.+\bhold(?:ing)? short .+) for (?:runway )?32l$/,"32l $1");
  if(order.cross)body=body.replace(/^(?:we (?:are |re )?)?cleared to cross /,"cross ");
  if(c.ask||c.rolling&&/\b(?:departing|taking|rolling|roll|lining)\b/.test(body)||c.conflict||forbidden.test(body))
    return deny("Stay stopped. Read back only the movement Ground authorized, or ask for the route again.");
  const [lead,stop,...extra]=body.split(/\bhold(?:ing)? short\b/);
  const missing=!!order.hold&&stop==null&&!order.wait;
  if(extra.length||order.hold&&!missing&&!readLimit((stop||"").trim(),order)||!order.hold&&stop!=null){
    return deny(order.hold?"Read back “hold short” with the exact "+(taxiName[order.hold]?"taxiway":"runway number and side")+" where you’ll stop.":"Your clearance ends in the run-up area. Check the route again.");
  }
  let via=lead.trim();
  // Once Ground has the entire route, accept the remaining hold with
  // the same phrasing as an ordinary hold. Validate the limit above,
  // and send any additional route back through all the checks below.
  const holdOnly=/^(?:(?:summit|metro|ground|roger|wilco|will) ?)*$/.test(via);
  if(order.wait&&!holdOnly)return deny("You’re still holding short. Ground has not issued a crossing clearance.");
  if(order.wait||allowHoldOnly&&order.hold&&!missing&&holdOnly)
    return {act:"taxiCopy",key:order.key};
  if(order.cross){
    const crossing=via.match(/^(?:(?:summit |metro |ground |roger |wilco )*)cross(?:ing)? (?:the )?(?:runway )?(5[lr]|32[lr]) (?:(?:at|on|via) )?(?:taxiway )?(\w+)\b(.*)$/);
    if(!crossing||crossing[1].toUpperCase()!==order.cross||letter(crossing[2])!==order.via)
      return deny("Read back “cross” with the runway, left or right, and the named intersection before the onward route.");
    via=crossing[3];
  }else if(/\bcross(?:ing)?\b/.test(body)){
    return deny("You have no runway crossing clearance. Remain on this side of the hold line.");
  }
  if(order.assign){
    if(!/\b32l\b/.test(via))return deny("Include the assigned runway number and side before the taxi route.");
    via=via.replace(/\b(?:runway )?32l\b/," ");
  }
  if(/\b(?:runway|\d+[lr]?|one|two|three|four|six|seven|eight|nine|niner|zero)\b/.test(via))
    return deny("Check the runway numbers. Keep the departure runway separate from the crossing and hold.");
  if(/\brunup\b/.test(body)!==order.bay)return deny(order.bay?"Include the stop in the run-up area.":"Ground didn’t assign the run-up area. Ask for it before moving.");
  const turns=[];
  const route=routeOf(via,turns);
  // “Cross 5L at Delta, November, Charlie” already supplies Delta.
  const offset=order.cross&&route===order.route.slice(1)?1:0;
  if(route!==order.route.slice(offset))
    return deny("Check the order of the taxiways. For this exercise, give the whole route or ask for progressive taxi.");
  if(turns.some((t,i)=>t!==order.turns[i+offset]))
    return deny("Check which way to turn at the next sign.");
  // Only an otherwise complete readback can earn this shorter reply.
  // A wrong side or missing crossing still requires the full instruction.
  if(missing)return {...deny("The route is correct. Read back the hold point before moving.","repeatHold"),missingHold:order.key};
  return {act:"taxiCopy",key:order.key};
}
export function readMetro(w,c){
  if(!w.northRamp||!c.ground)return;
  const {words,deny,need,verified,optional}=c;
  const progressive=wantsProgressive(words);
  if(need==="spot"){
    if(!atNorth(words)||movement.test(words))return deny("Give your position on the north ramp.","northSpot");
    return verified(optional,{act:"spot",atis:c.grade({atis:true}).passed,progressive});
  }
  if(need==="atis"&&progressive){
    if(movement.test(words)||c.conflict)return deny("Confirm your ATIS information and request progressive taxi.");
    return verified({atis:true,verifyAtis:!w.gettingWeather,answering:["summit ground","ground"]},{act:"atis",progressive:true},"code"+w.info);
  }
  if(need==="ramp"&&progressive&&c.conflict&&!/\b(?:no|negative) (?:run ?up|need for (?:a )?run ?up)\b/.test(words))
    return deny("Make a positive request for taxi or progressive taxi.");
  if(need==="ramp"&&(/\b(?:cross|crossing|entering|through|past|beyond|cleared|hold short)\b/.test(words)||c.rolling))
    return deny("Stay on the north ramp. Ask for taxi instructions before accepting any movement.");
  const taxi=w.surfaceRoute;
  if(!taxi)return;
  if(need==="taxiRead"&&!movement.test(words)&&!progressive){
    // Neither a pause to copy nor a negative reply is a readback.
    if(/\b(?:stand ?by|give (?:me|us) (?:a |one )?(?:moment|second|minute)|(?:need|take) (?:a little |some )?(?:more )?time to (?:copy|write))\b/.test(words)&&!c.conflict)
      return {act:"copyTime"};
    if(/\b(?:missed (?:that|the (?:route|crossing))|did(?:n t| not) (?:get|copy|catch) (?:that|the route))\b/.test(words)||
        taxi.queried===taxi.issued&&/\b(?:negative|no|nope)\b/.test(words))
      return {act:"repeat",slow:false};
    // A request for clarification never accepts the clearance.
    if(/\b(?:slow (?:it |that |things )?down|(?:say|read|give) (?:it|that|the route|the (?:taxi )?instructions) (?:again|slower|more slowly)|(?:verify|confirm) (?:the |that |our |my )?(?:taxi )?(?:route|instructions))\b/.test(words))
      return {act:"repeat",slow:/\bslow(?:ly|er)?\b/.test(words)};
  }
  if(progressive){
    // Acknowledge an explicit traffic hold and request help in the
    // same breath. The hold must still be correct, including its side.
    const junction=taxi.legs[taxi.at];
    if(taxi.issued?.wait||c.phase==="junction"&&junction?.cross&&/\bhold(?:ing)? short\b/.test(words)){
      const hold=words
        .replace(/\b(?:(?:we (?:are |re )?|i (?:am |m )?))?unfamiliar(?: with (?:the |this )?(?:airport|field))?\b/g," ")
        .replace(/\b(?:and )?(?:we (?:would )?like |request(?:ing)? |can (?:i|we) get )?(?:progressive(?: taxi)?(?: instructions)?|one (?:turn |taxiway |instruction )?at a time)\b/g," ")
        .replace(/ +/g," ").trim();
      if(!/\bhold(?:ing)? short\b/.test(hold))
        return deny("Read back the hold instruction with your request for progressive taxi.");
      const order=taxi.issued?.wait?taxi.issued:
        {wait:true,hold:junction.cross,via:junction.letter,route:""};
      const p=checkTaxiReadback(order,{...c,words:hold,ask:false});
      if(p.issue)return p;
      return taxi.issued?.wait?{...p,progressive:true}:{act:"taxiHelp"};
    }
    if(movement.test(words)||/\b(?:cancel|no|not|negative|don t)\b/.test(words))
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
