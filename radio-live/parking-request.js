// Interpret a destination only while stopped after landing. Ground or
// Tower still has to give a route. No crossing or taxi readback here.
import {requestWords,requestIds,confidentChoice,pendingChoice} from "./request-parts.js?v=54a36a9c61";
import {uncertainPlan} from "./current-speaker.js?v=54a36a9c61";
import {supportedRequest} from "./suggest.js?v=54a36a9c61";

const departure=/\b(?:taxi(?:ing)? back|back (?:out|up|to (?:the )?runway)|out again|another|one more|more (?:laps?|landings?|circuits?|pattern work)|take ?off|depart(?:ure)?|laps?|circuit|again|get airborne|fly|flight|up in the air|in the air|going up|go up|take (?:it|her) (?:back )?up|head back out|pattern|taxi out|touch and go)\b/;
const home=/\b(?:park(?:ing)?|apron|ramp|hangars?|tie ?downs?|f ?b ?o)\b/;
const finished=/\b(?:for (?:us|the day|today)|that s it|all done|put .{1,26} away|call it a day|finish(?:ed)?|we re through|that s all)\b/;
const aside=/\b(?:other|pilot|airplane (?:in front|ahead|behind|next)|cherokee|skyhawk|archer|bonanza|piper|cessna|jet|passenger|instructor|traffic|somebody|someone|they|their|them|he|him|she|asked|ask if|said|say again|say that again|told|heard|thought|we were|i was|discussing|before|yesterday|used to|usually|earlier|later|uncertain|unsure|may(?! (?:i|we) )|maybe|might|possibly|perhaps|probably|we ll see|on the fence|considering|toying with|wondering whether|if (?!possible\b|(?:we|i) could (?:head|go|park|taxi|get|do)\b|you (?:would|could|can|please)\b)|unless|or|debating|deciding|haven t decided|haven t settled|not sure|still thinking|thinking about|where|when (?!able\b)|who|whether|how(?! about\b)|why|what|which|are (?:you|we|they)|is (?:it|that|the|there)|do you|have you|should (?:we|i))\b/;
const negative=/\b(?:not|negative|never|no|can t|won t|don t|haven t|didn t|unable|cannot|aren t|isn t|hadn t|cancel|skip|scratch)\b/;
const unrelated=/\b(?:mayday|emergency|pan pan|problem|trouble|fire|mechanical|medic\w*|failure|brakes?|stuck|flat|run ?up|checks?|progressive|step by step|one (?:turn|step|instruction) at a time|repeat|say again|radio check|stand ?by|speak|slow|frequency|exit|clear(?:ed|ance)?|turn|cross(?:ing)?|enter(?:ing)?|line up|rolling|hold(?:ing)?|via|at (?:the )?runway|taxiway|in sight|off (?:at|on)|on the runway)\b/;
const reserved=/\b(?:zero|one|two|three|four|five|six|seven|eight|nine|niner|oh|ten|point|hundred|thousand|left|right|heading|alpha|alfa|bravo|charlie|delta|echo|foxtrot|golf|hotel|india|juliett?|kilo|lima|mike|november|oscar|papa|quebec|romeo|sierra|tango|uniform|victor|whiskey|xray|yankee|zulu|ground|tower|summit|liberty|departure frequency)\b|\d/;
const direct=/^(?:taxi |to |request |request taxi |requesting taxi |back to |taxi to |taxi back to )*(?:the )?(?:north ramp|ramp|f ?b ?o(?: ramp)?|parking|hangar|taxi back(?: for (?:another )?departure)?|back for (?:another )?departure)(?: please)?$/;
const multiple=/\b(?:taxi(?:ing)? back (?:for|out)|more (?:laps?|landings?)|circuit|another (?:take ?off|lap|flight|trip|landing)|take ?off|fly again|go back up|back out)\b/;
// "We're parked at..." is a location, not a request to move. A
// problem with the aircraft also takes priority over a destination.
const pastSpot=/\b(?:parked (?:at|by|on|near)|(?:had|have|ve) been (?:at|on|by)|started (?:at|on|from)|were based (?:at|on)|left (?:the )?(?:ramp|apron|hangar)|(?:we re|we are|i m|i am) (?:currently |already |still |actually )?(?:(?:sitting|waiting|stopped|standing|parked) )?(?:at|on|by) (?:the )?(?:north )?(?:ramp|f ?b ?o|hangars?|parking|apron|tie ?downs?))\b/;
const trouble=/\b(?:mayday|pan pan|emergency|smoke|mechanical|problem|trouble|fire|failure|failed|flat tire|stuck|lost power|power loss|brakes?|injury|medical|fuel leak|unable to stop)\b/;
const unsupported=/\b(?:terminal|(?:south|east|west|central) (?:ramp|apron|parking|tie ?downs?|hangars?))\b/;

function requestPart(w,text){
  let phrase=requestWords(text),after="",before="";
  const ids=requestIds(w.cs);
  const id=ids.find(s=>phrase.endsWith(" "+s));
  if(id){after=" "+id;phrase=phrase.slice(0,-after.length).trim();}
  if(["parkingChoice","parkWithTower"].includes(w.need)){
    const station=phrase.match(/^(?:(?:liberty|summit(?: metro)?) )?(?:tower|ground) /)?.[0]||"";
    phrase=phrase.slice(station.length);
    const front=ids.find(s=>phrase.startsWith(s+" "));
    if(!!id===!!front)return;
    before=station+(front?front+" ":"");
    if(front)phrase=phrase.slice(front.length).trim();
  }else{
    // Preserve the *spoken* exit and runway. Validate them again in
    // the existing field-specific parser before passing on the request.
    const exit=phrase.match(new RegExp("\\b(?:at|on) (?:taxiway )?"+w.field.exit.toLowerCase()+"\\b"));
    if(!exit)return;
    before=phrase.slice(0,exit.index+exit[0].length)+" ";
    if(!/\b(?:clear|off|vacated)\b/.test(before)||/\b(?:not|will|once|after|when|before|if|until|still|cross|negative|taxi|parking|hold|request|said|heard|they|him|he|she)\b/.test(before))return;
    phrase=phrase.slice(before.length).trim();
  }
  return {before,phrase,after};
}
function positiveRevision(words){
  if(/^(?:not another (?:trip|lap|circuit)|no more (?:laps|flying)(?: today)?|skip another (?:lap|trip))\b/.test(words)&&
     /\b(?:we (?:will|ll|want|d like)|i ll|go|take us) .*\b(?:park|parking|ramp|apron)\b/.test(words))return "park";
  if(/^(?:(?:we re|we are) not (?:done|finished)|no parking(?: today)?)\b/.test(words)&&
     /\b(?:one more|another|couple more) (?:take ?off|lap|trip|circuit|flight|landing)s?\b/.test(words))return "again";
}
function choice(p){
  if(p.issue||p.incursion)return;
  if(p.act==="parkWithTower"||p.act==="metroTaxi")return p.back?"again":"park";
  if(p.act==="taxiBack")return "again";
  if(["clear","exitGround","parkRequest"].includes(p.act))return "park";
}
function ask(w,parse,part,p){
  const hint="Say which you want, “"+(w.field.metro?"north ramp":"FBO ramp")+"” or “taxi back for departure.” Wait here for instructions.";
  if(!p.issue&&w.need==="clear"){
    // Keep a correctly reported exit. The next transmission can
    // answer the parking question without restating the runway.
    const kept=parse((part.before.trim()+part.after).trim());
    if(kept.act==="parkingQuery"&&!kept.issue)return {...kept,tip:hint};
    if(kept.issue)return kept;
  }
  return {issue:true,hint,reply:w.need==="parkWithTower"?"parkQuery":w.need==="parkingChoice"?"backOrPark":p.reply};
}
export function parkingRequest(world,text,p,parse,model,fallback){
  const w=world.air.atKey||world;
  if(!text||text.length>430||!w.free||!w.field.tower||!w.com?.onChannel||w.pending||w.question||
      w.done||w.incursion||p.incursion||p.explainID||p.reply==="sayFull"||w.own.track||
      !(w.station==="ground"&&w.own.phase==="clear"&&["clear","parkingChoice"].includes(w.need)||
        w.station==="ground"&&w.own.phase==="junction"&&w.need==="exitGround"&&w.exitCrossing?.crossed||
        w.station==="tower"&&w.own.phase==="clear"&&w.need==="parkWithTower"))return;
  const anotherPass=p.act==="repeat"&&/\b(?:one more time around|(?:go up|get airborne|take it up|do it|fly) one more time)\b/i.test(text);
  if(!p.issue&&!choice(p)&&p.act!=="parkingQuery"&&!anotherPass)return;
  if(["parkWithTower","parkingChoice"].includes(w.need)){
    const last=w.air.lastOwn;
    if(!last||last.cut||last.offset||last===w.air.missed||last===world.air.active||last.station!==w.station||
       last.visit!=null&&last.visit!==w.com.visit||!/\.(?:parkQuery|backOrPark)(?:_v?\d+)?$/.test(last.key))return;
  }
  const part=requestPart(w,text);
  if(!part)return;
  const {phrase,before,after}=part;
  if(!phrase||phrase.length>212)return;
  const query=()=>ask(w,parse,part,p);
  const revised=positiveRevision(phrase);
  const park=home.test(phrase),away=departure.test(phrase);
  const taxiIn=w.need==="parkWithTower"&&/^(?:(?:we|i) (?:d |would )?like to )?(?:taxi|head|come) in and (?:put it away|park|shut down)(?: for (?:the day|today))?$/.test(phrase);
  const done=!w.field.metro&&(taxiIn||w.need==="parkingChoice"&&(finished.test(phrase)||
    /\b(?:we re done|taxi in for fuel|head in for fuel|that s all for now)\b/.test(phrase)));
  if(pendingChoice(phrase)&&(park||away||done||choice(p)))return query();
  if(!park&&!away&&!done)return;
  if(!revised&&uncertainPlan(phrase))return query();
  if(trouble.test(phrase)&&choice(p))
    return {issue:true,hint:"Stay stopped. A report of a problem cannot start a taxi route."};
  if(pastSpot.test(phrase)||aside.test(phrase)||!revised&&(negative.test(phrase)||park&&multiple.test(phrase)))return query();
  // The FBO and north ramp are on different sides of Summit. The
  // model can recognize an intention to park, never choose between
  // those two named endpoints. Only one exit has an FBO route.
  const fbo=/\bf ?b ?o\b/.test(phrase);
  if(w.field.metro&&(unsupported.test(phrase)||fbo&&(w.field.rw!=="32L"||
      /\bnorth(?:ern|west| west)? (?:ga |general aviation )?(?:ramp|apron|hangars?|tie ?downs?|parking)\b/.test(phrase))))return query();
  // No taxi movement is requested in "back to the hold short line
  // for departure". Other mentions of hold short keep their full checks.
  const simple=phrase.replace(/\bback to (?:the )?hold short line for departure\b/,"back for departure");
  if(direct.test(phrase)||trouble.test(phrase)||unrelated.test(simple))return;
  const body=simple.replace(/\bheading (?=to (?:our |my |the )?(?:tie ?downs?|hangars?|parking|ramp|fbo|apron)\b)/,"").replace(/\b(?:one|two|three|four|five) (?=(?:more|last|additional|laps?|flights?|circuits?|landings?)\b)/g,"")
    .replace(/\b(?:the )?(?:first|second) one\b/g,"").replace(/\banother one\b/g,"").replace(/\bone (?:more|last) time\b/g,"");
  if(reserved.test(body)||/\brunway\b/.test(body.replace(/\bback to (?:the )?runway\b/,"")))return;
  if(choice(p)&&!revised)return;
  const current=revised||((park||done&&!away)?"park":away?"again":null);
  if(!current)return;
  if(model?.inspect)model.inspect(phrase,anotherPass?"clarify":true);
  const vote=model?.sentence===phrase?model.result?.parking:null;
  const reinforced=!revised&&!w.field.metro&&!model?.result&&["parkingChoice","parkWithTower","clear"].includes(w.need)&&
    supportedRequest("parking",phrase,current,vote);
  if(!taxiIn&&!reinforced&&(!confidentChoice(vote)||vote.best!==current)){
    // "To" in a parking answer can be heard as "two". This clause
    // contains no runway, taxiway, numbers or assigned instructions.
    // Keep the original issue if it could concern the reported exit.
    if(revised||p.issue&&["parkWithTower","parkingChoice"].includes(w.need)&&
       (p.reply==="wrongRunway"||!p.reply&&/\brunway\b/i.test(p.hint)))return query();
    return fallback();
  }
  const words=current==="park"?(w.field.metro&&!fbo?"to the north ramp":"to the FBO ramp"):"request taxi back for departure";
  const candidate=parse(before+words+after);
  if(choice(candidate)!==current||w.field.metro&&fbo&&w.station==="ground"&&candidate.act!=="parkRequest")return query();
  return {...candidate,tip:current==="park"?"You asked to park. Wait here for taxi instructions.":
    "You asked to go back out. Wait here for the taxi route and any hold instructions."};
}
