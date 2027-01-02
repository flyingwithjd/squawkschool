// Private, synchronous second reading of a pilot transmission. The scorer only
// knows words. The original evaluator owns identity, positions, numeric data,
// readbacks and all authority to move. Never substitute the expected answer.
import {evaluateTransmission} from "../radio/js/evaluator.js?v=b64da88581";
import {classify,combine} from "./pilot-intent.js?v=b64da88581";
import {currentOffer,answerOffer,reviewReply} from "./dialogue.js?v=b64da88581";
import {namedTraffic} from "../radio/js/pilot-meaning.js?v=b64da88581";
import {trafficReview} from "./traffic-report.js?v=b64da88581";
import {speechTerms} from "./pilot-features.js?v=b64da88581";
import {radioPrefixes} from "../radio/js/callsign.js?v=b64da88581";

// The first registration has already been identified. Match the full
// pilot and traffic vocabulary, including multi-word aircraft names, to
// keep a different aircraft's ID out of the intent classifier.
const trafficTypes=[...radioPrefixes,"Bonanza","Mooney","Skylane"].join("|").toLowerCase();
const anotherAircraft=new RegExp("\\b(?:(?:"+trafficTypes+") (?:zero|one|two|three|four|five|six|seven|eight|nine|niner|\\d+)|n\\d{1,5}[a-z]{0,2})\\b");

const negate=/\b(?:negative|never|no|not|cannot|can t|cant|don t|dont|unable|won t|wont|didn t|haven t|aren t|isn t|without|except|cancel|instead|disregard)\b/;
const clearance=/\b(?:cleared|clearance|line up|lining up|take ?off|roll(?:ing)?|tak(?:e|ing) (?:the )?(?:active|runway)|across|active runway|enter(?:ing)?|taxi(?:ing)? onto|cross(?:ing)?|hold(?:ing)? position|go around|going around|squawk|maintain|climb|descend|turn(?:ing)? (?:left|right))\b/;
const target=/\b(?:traffic|him|her|them|airplane|aircraft|plane|that guy|the guy|that one)\b/;
const device=/\b(?:gps|g p s|panel|garmin|g ?\d+|g (?:one )?thousand|efb|mfd|ads ?b|a d s b|tcas|fish ?finder|ipad|tablet|box|display|screen|scope|fore ?flight|radar|map)\b/;
const object=/\b(?:runway|airport|field|tower|beacon|lights|ground|ramp|taxiway|approach|truck|car|vehicle|windsock|hangar)\b/;
const unsafeTime=/\b(?:if|until|unless|once|after|when we|going to be|gonna be|will be|ll be|almost|about to|in a|still|soon|minute|minutes|seconds|need time|working|finishing|should be)\b/;
const badContext=/\b(?:had|might|may|nearly|almost|report|will|ll|seems?|assume|assumed|believe|believes|think|thought|anymore|lost it|trying|as soon as|just about|other aircraft|do you|not sure|not certain|not positive|still trying|would|expect|expecting|have yet|maybe|probably|unsure if|can t tell|i think|we think|possibly|might|could be|do you see|are you|does he|is he|when you see|will report|we ll report|we will report|report when)\b/;
const noAction=/\b(?:emergency|mayday|pan pan|smoke|fire|failure|failed|fuel leak|lost power|power loss|engine out|engine (?:trouble|problem|rough|running rough)|runway incursion|(?:airplane|aircraft|traffic|vehicle) (?:is )?on (?:the )?runway|flat tire|declaring|unable to stop|brake failure)\b/;
const numbers=/\b(?:zero|one|two|three|four|five|six|seven|eight|nine|niner|hundred|thousand|point|decimal|\d+[a-z]?)\b/;
const suspect=/\b(?:alpha|bravo|charlie|delta|echo|foxtrot|golf|hotel|india|juliet|kilo|lima|mike|november|oscar|papa|quebec|romeo|sierra|tango|uniform|victor|whiskey|xray|yankee|zulu)\b/;
const normalize=s=>s.replace(/\s+/g," ").trim();
// These are requests for directions. In isolation “take us through” and
// “to the runway” look like movement to the surface readback parser.
// Match the complete question so a route, refusal or hold cannot disappear.
function directionsOnly(body,phase){
  const request=body.replace(/^(?:could|can|would|will) you /,"");
  return /^(?:take|lead|guide|walk|talk) (?:me|us) through(?: there| that| this| the (?:turns|route))? in (?:small(?:er)? )?(?:steps|pieces|chunks|stages|sections)(?: as we go)?$/.test(request)||
    /^(?:can|could) (?:i|we) (?:have|get) (?:that|this|the (?:route|instructions)) in small(?:er)? (?:steps|pieces|chunks|sections)$/.test(body)||
    /^(?:mind (?:leading|guiding|walking|talking)|lead|guide|walk|talk) (?:me|us) through the turns$/.test(request)||
    /^(?:(?:i|we) could use someone to )?(?:show (?:me|us) the way|guide (?:me|us)) to the runway$/.test(request)||
    phase==="ramp"&&/^(?:i|we) (?:cannot|can t|cant) find (?:my|our) way out of here$/.test(body);
}
const radioState=new Set(["ramp","spot","atis","clear","taxiRead","first","last","via","park","taxiBack","taxiLimit","limit","bay","exitGround"]);
const requests=new Set(["groundStart","taxiRequest","departureCheck","depart","groundPlan","bayChoice","service"]);
const withKey=(decision,intent)=>({...decision,understood:intent});
const reported=/\b(?:you said|i heard|we heard|i m hearing|seems like|supposed to be|did (?:that|the)|other (?:aircraft|pilot)|who (?:said|was|is)|how (?:come|do)|why|misheard|hadn t received|whether|waiting to hear|isn t it|is this|can you (?:tell|verify|confirm))\b/;
const conditional=/\b(?:unless|once ready|let you know when|intend to|looking to get|we ll be delaying|avoiding traffic|have a problem|uh actually|not issued|not yet|not cleared|not authorized|unable to|never got)\b/;
const doubtful=/\b(?:confirm|verify|double check|is it|was it|did the other|(?:radio|you) cut out|didn t clear|did not clear|decline|like to be|want to be|isn t approved|not approved|not (?:for|to) us|wasn t for us|heard another|another (?:plane|airplane|aircraft)|haven t (?:heard|got|received)|didn t (?:hear|catch|get|copy|understand)|have not (?:heard|got|received)|not sure|assum(?:e|ing)|think|believe|thought|expect(?:ing|ed)?|may have|might|possibly|probably|somebody|someone else|other plane|if (?:we|i|that|this|you|the|it)|would be|would we|will let you know|was told to wait|were told to wait|has (?:tower|ground) said|did you|have you|is that|was that|do you mean|were you|am i|are we|can we|can i|request confirmation)\b/;
const exposed=new Set(["released","takeoff","land","lineup","taxiCopy","cross","exitCross","vector","setCode","resumeRadar","directHome","via","second","last","limit","park","tuneRadar","tuneBack","switch","follow","taxiLimit","proceed","backFirst","returnToHold","leaveBay","toBay"]);
// A student may quote every word, e.g. “we weren't cleared to land”
// or “that was for the airplane ahead.” Preserve the original order and
// let the controller repeat it. Do not read the quoted words as assent.
const quoted=/\b(?:weren t|wasn t|aren t|isn t|werent|wasnt|arent|isnt|didn t receive|have yet to (?:get|receive)|waiting (?:on|for|to (?:get|hear|receive))|asking for|if (?:able|possible|so)|check that|(?:has|did) (?:tower|ground|departure)|for (?:that (?:traffic|plane)|the (?:aircraft|airplane|plane|one|traffic) (?:ahead|in front|behind))|(?:the )?(?:aircraft|airplane|plane|one|traffic) (?:ahead|in front|behind) (?:of us )?(?:is|was)|they (?:are|re|were) cleared)\b/;
const trouble=/\b(?:abort(?:ing|ed)?|reject(?:ing|ed)?|lost (?:our |my |the )?brakes|mechanical (?:issue|trouble|problem)|brakes? (?:aren t working|not working|failed|failure)|unable to comply)\b/;
// After "continue", the words "cleared to land" can be quoted in a
// denial. The generic evaluator rightly flags that as a conflict for a
// clearance readback. Resolve it here only for a complete, identified
// acknowledgment of the *outstanding continuation*. No future report,
// additional maneuver, question, or runway correction can be inferred.
function continuing(w,identity){
  if(!identity.passed&&(identity.missingCritical?.length!==1||
     identity.missingCritical[0]!=="Clarify conflicting instructions"))return false;
  const call=normalize((identity.digits||identity.spoken).replace(/\baircraftid\b/," "))
    .replace(new RegExp("^(?:"+w.field.short.toLowerCase()+" )?tower "),"");
  // "Continuing one four left" also acknowledges the deferred landing.
  // The full number and side still have to match the active runway.
  const runway=/\b(?:for |on )?(?:runway )?(\d{1,2}) ?(right|left|[lr])\b/;
  const rw=call.match(runway);
  if(rw&&(Number(rw[1])+rw[2][0].toUpperCase())!==w.field.rw)return false;
  const body=normalize(call.replace(runway," "))
    .replace(/\b(?:(?:we |i )?(?:copy|understand|understood)|roger|wilco)(?: that)?\b/g," ")
    .replace(/\b(?:(?:we|i) (?:will|ll|are|re|am|m) )?continu(?:e|ing)(?: (?:the )?approach)?\b/g," ");
  const answer=normalize(body).replace(/^(?:we|i) /,"").replace(/ (?:yet|as of now|at this time|thanks|thank you)$/,"");
  return /^(?:are |re |am |m |were |was )?(?:still )?(?:(?:not|haven t been|have not been|weren t|aren t|wasn t)(?: yet)? (?:clear|cleared) to land|(?:negative|no) (?:landing clearance|clearance to land)(?: received|issued|copied)?|(?:still )?(?:awaiting|waiting (?:for|on)) (?:the |our |a )?(?:landing clearance|clearance to land)|landing clearance (?:is |has |was )?(?:still )?(?:pending|not (?:yet )?(?:been )?(?:issued|received)))$/.test(answer);
}
function traffic(w,body,p,ai,recheck,numbered,question,estimate){
  const live=w.station==="tower"&&w.own.phase==="downwind"&&(w.need==="traffic"||w.lead&&["listen","follow"].includes(w.need));
  const radar=w.station==="departure"&&(w.need==="radarTraffic"||w.need==="listen"&&w.radar?.watching&&w.now<w.radar.past);
  if(!live&&!radar)return;
  // A display target alone is never a visual report. A clear "lost"
  // after contact must relinquish visual sequencing, even after "had him".

  const screen=device.test(body);
  const gone=/\b(?:lost (?:him|her|them|it|sight|visual|the traffic)|no longer (?:see|have)|(?:see|have) (?:him|her|them|it) (?:any ?more|no longer)|went out of sight)\b/.test(body);
  const noEyes=/\b(?:no joy|no eyes|nothing yet|no visual|not visual|negative contact|haven t (?:picked|spotted|seen)|can t (?:see|spot|pick|find)|don t see|still looking|not seeing|not in sight|can t make (?:it|him|them) out)\b/.test(body);
  const sees=/\b(?:eyes on|visually|out (?:of )?the window|visual contact|have a visual|see (?:him|her|them) now|spotted (?:him|her|them)|in sight)\b/.test(body);
  const mixed=screen&&sees&&/\b(?:also|and now|as well|both|out (?:of )?the window)\b/.test(body)&&!negate.test(body);
  const reject={issue:true,hint:"Say whether you can see the traffic outside. Use “negative contact” if it’s only on a display.",reply:radar?"see":"confirm"};
  const named=live&&w.lead?.actor?.short?namedTraffic(body,w.lead.actor.short,false):undefined;
  if(named===false)return p.issue?p:reject;
  const checked=trafficReview({body,p,estimate,question,recheck,reject,device:screen,radar,
    named,protectedTerms:numbered||numbers.test(body)||suspect.test(body)});
  if(checked)return checked;
  if(p.act==="radarSight"&&p.sight==="searching")return;
  if(screen&&sees&&!mixed&&!gone&&!noEyes)return reject;
  const ambiguous=question||badContext.test(body)||/\b(?:if|should|maybe|might|when|once|he says|they have|they see|can you see)\b/.test(body);
  const positive=p.act==="visual"||p.act==="follow"||p.act==="radarSight"&&p.sight==="sighted";
  if(positive&&(ambiguous&&!gone||numbered&&/\b(?:eyes on|on (?:runway )?(?:one|two|three|four|five|six|seven|eight|nine|niner))\b/.test(body)&&!/\b(?:following|number|cleared)\b/.test(body)))return reject;
  if((screen&&!mixed||gone||noEyes||ambiguous)&&positive){
    if(ambiguous||/\b(?:follow|following|behind|number|cleared)\b/.test(body))return reject;
  }
  if(!p.issue&&!["visual","follow","search","radarSight"].includes(p.act))return;
  if(numbered||object.test(body)||numbers.test(body)||suspect.test(body)||ambiguous||
     /\b(?:behind|follow|following|number|base|final|downwind|other than|instead|cleared|reporting|waiting to)\b/.test(body)){
    if((screen||noEyes||gone||ambiguous)&&["visual","follow","radarSight"].includes(p.act))return reject;
    return;
  }
  if(gone||noEyes||screen&&!mixed||ai.intent==="searching"&&/\b(?:looking|searching|haven t|can t|nothing|unable|trying|no|not|negative)\b/.test(body)){
    if(p.act==="search"&&(!gone||p.lost))return;
    const q=recheck(gone?"lost sight of traffic":"negative contact");
    if(q.act==="search"||q.act==="radarSight"&&q.sight==="searching")return {...q,tip:screen?"An instrument target alone is negative contact. Report traffic in sight only when you see it outside.":q.tip};
    if(["visual","follow","radarSight"].includes(p.act))return reject;
    return;
  }
  // Never infer visual contact from a score, "got it", "tally", or an
  // unidentified aircraft type. Explicit visual evidence is required.
  const affirmative=/^(?:(?:yes|affirmative|affirm|roger) )?(?:(?:i|we) (?:do |ve |have )?)?(?:(?:now |got |have |a |our )*(?:eyes on|visual on|visual contact with|spotted) (?:the |that )?(?:traffic|aircraft|him|them|her|plane|airplane)|(?:see|have|got|have got) (?:that |the )?(?:traffic|aircraft|him|her|them) (?:visually|out the (?:window|windshield)))(?: now)?$/;
  if(p.issue&&ai.intent==="sighted"&&ai.margin>=1.5&&affirmative.test(body)&&
     !screen&&!negate.test(body)&&target.test(body)){
    const q=recheck("traffic in sight");
    if(q.act==="visual"||q.act==="radarSight"&&q.sight==="sighted")return q;
  }
}

export function understand(world,text,voice,p,parse,model){
  const w=world.air.atKey||world;
  const {station,need,field,own}=w,tower=station==="tower",ground=station==="ground",ctaf=!field.tower;
  const raw=String(text||"").trim();
  if(!raw||raw.length>490||w.done||w.pending||!w.com?.onChannel||need==="tune"||own.phase==="observer"||
     p.ask==="askLocal"||p.reply==="askLocal"||p.act==="go"||p.reply==="sayFull"||p.explainID||p.reply==="wrongRunway"||p.reply==="position")return p;
  // Doubt or a question is never acceptance, even if every expected word
  // appeared. Use the current order, never an instruction from another COM.
  const normalized=raw.toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
  const recheck={issue:true,hint:"Confirm the current instruction with the controller before proceeding."};
  if(!ctaf&&!p.issue&&(exposed.has(p.act)||["depart","queueReady","immediate","groundStart","bayChoice"].includes(p.act))){
    if(noAction.test(normalized)||trouble.test(normalized)||/\b(?:disregard|scratch that|do not proceed)\b/.test(normalized))return recheck;
    if(["land","lineup","vector"].includes(p.act)&&
       /\b(?:on course|own nav(?:igation)?|resum(?:e|ing) (?:our |my )?navigation)\b/.test(normalized))
      return {issue:true,hint:p.act==="vector"?"Stay on the assigned vector. Ask Departure before resuming your own navigation.":
        "That clearance didn’t include an on-course turn. Check the instruction with Tower."};
    if(["depart","queueReady","immediate"].includes(p.act)&&
      /\b(?:if(?! you are\b)|until|unless|once|as soon as|almost|not quite|not (?:all set|good|set)|when (?:i|we)|after (?:we|my|the|our))\b/.test(normalized))return {issue:true,hint:"Tell Tower if you need more time. Call ready when you can depart."};
    // “Expect Runway …” asks only for a runway acknowledgment at
    // this stop. “Expecting” echoes Ground, but it never accepts an
    // actual taxi clearance, crossing or takeoff instruction.
    const copy=p.act==="taxiCopy"&&w.surfaceRoute?.issued?.runwayChange?
      normalized.replace(/\bexpect(?:ing)?\b/,""):normalized;
    if(exposed.has(p.act)&&(doubtful.test(copy)||reported.test(normalized)||conditional.test(normalized)||quoted.test(normalized)||raw.includes("?")))
      return w.air.lastOwn?.station===station&&w.air.lastOwn!==w.air.missed&&!w.air.lastOwn.cut&&!w.air.lastOwn.offset&&
        (w.air.lastOwn.visit==null||w.air.lastOwn.visit===w.com.visit)?{act:"repeat",slow:false}:recheck;
  }
  const follow=tower&&own.phase==="downwind"||station==="departure"&&
    (need==="radarTraffic"||need==="listen"&&w.radar?.watching&&w.now<w.radar.past);
  const evaluateSight=follow&&(need==="traffic"||need==="radarTraffic"||need==="follow"||
    need==="listen"&&(station==="departure"||!!w.lead));
  // Avoid running the model on ordinary successful readbacks.
  const offer=ctaf?null:currentOffer(w);
  if(tower&&need==="continue"&&p.act==="continue"&&raw.includes("?"))return {act:"repeat",slow:false};
  const awaitingLanding=tower&&need==="continue"&&(p.issue||p.act==="continue")&&!w.accepted;
  const checkable=offer||awaitingLanding||!!p.issue||requests.has(p.act)||follow||["released","repeat","taxiHelp","immediate","more","plan","report","answer","landing","land","lineup","takeoff","returnHome","base","final","queueReady"].includes(p.act);
  if(!checkable)return p;
  const identity=evaluateTransmission(raw,{callsign:true,requestRepeat:true,separateLimits:need==="taxiRead"&&!!w.surfaceRoute?.issued?.cross},{
    airport:w.airport,callsign:w.cs,weather:w.weather,abbrevAllowed:w.air.short,voice,includeBody:true,
    liveID:!ctaf,surfaceTurn:false,taxiReadback:ground&&need==="taxiRead",airborneCTAF:ctaf&&own.p.ft>10
  });
  if(!identity.spoken||!ctaf&&!w.air.short&&(!identity.labeledID||identity.earlyAbbrev))return p;
  const ack=!!w.air.lastOwn&&w.air.lastOwn.station===station&&w.air.lastOwn!==w.air.missed&&
    w.air.lastOwn!==world.air.active&&!w.air.lastOwn.cut&&!w.air.lastOwn.offset&&
    (w.air.lastOwn.visit==null||w.air.lastOwn.visit===w.com.visit);
  // Acknowledging a withheld landing clearance is the correct negative
  // readback here, even if the base parser already recognized "roger".
  if(awaitingLanding&&ack&&!raw.includes("?")&&
      ["downwind","base","final"].includes(own.phase)&&continuing(w,identity))
    return {act:"continue",understood:"withheld"};
  if(!identity.passed)return p;
  // Check addressees before stripping names or numeric characters. The
  // model may never erase a second aircraft or answer another facility.
  const spoken=identity.spoken;
  const stations={liberty:"KSQM",summit:"KSQX","twin star":"KSQT",butler:"KSQA"};
  const wrongField=Array.from(spoken.matchAll(/\b(liberty|summit|twin star|butler)\b/g)).some(m=>stations[m[1]]!==field.id);
  const address=spoken.match(/^(?:(?:hello|hi|good morning|good afternoon|good evening) )?(?:(?:liberty|summit)(?: metro)? )?(tower|ground|departure)\b/);
  const second=anotherAircraft.test(spoken);
  if(wrongField||second||address&&address[1]!==station){
    return p.issue||!["visual","radarSight","bayChoice","taxiHelp"].includes(p.act)?p:recheck;
  }
  // Here “traffic” is the subject of the advisory, not a CTAF addressee.
  // A type can remain beside the already validated ID at the end of a short reply.
  const sightWords=evaluateSight?spoken.replace(/\bnot just\b/g,"not only")
    .replace(/^(aircraftid )?traffic\b/,"$1calledtraffic")
    .replace(/\b(skyhawk|cherokee|cessna|piper|diamond) aircraftid$/,(s,k)=>
      k===w.cs.typeLower&&!/\b(?:the|that|your|a) \w+ aircraftid$/.test(spoken)?"aircraftid":s):spoken;
  let body=speechTerms(sightWords.replace(/\bg\s?\d{3,4}\b/g,"garmin")).replace(/^calledtraffic\b/,"traffic");
  // During a question the aviation normalizer may have turned an ordinary
  // word into a phonetic letter or a pattern instruction. Only restore a
  // word the pilot actually said, after the full ID and station checks.
  if(offer&&ack){
    for(const [topic,word,alias] of [["vectors","vector","victor"],["orbit","doing","going"],["short","close","closed"]]){
      if(offer[0]===topic&&normalized.split(" ").includes(word)&&!normalized.split(" ").includes(alias))
        body=body.replace(new RegExp("\\b"+alias+"\\b","g"),word);
    }
  }
  const numbered=/\d/.test(identity.spoken)||numbers.test(body);
  // A retracted sighting is not authority to follow. Accept only an
  // explicit negative replacement with no other instruction or target.
  if(evaluateSight&&ack&&!numbered&&!raw.includes("?")&&
      /^(?:(?:we|i) (?:have |see |ve got )?)?(?:the traffic|traffic|him|her|them) in sight (?:correction|disregard|scratch that|i mean) (?:negative contact|no joy|lost sight|lost (?:him|her|them|visual))$/.test(body)){
    const q=parse("lost sight of traffic, "+w.cs.fullSpoken);
    if(q.act==="search"||q.act==="radarSight"&&q.sight==="searching")return q;
  }
  if(!body||noAction.test(body)||/\b(?:correction|disregard|scratch that|i mean)\b/.test(body))
    return evaluateSight&&(p.act==="visual"||p.sight==="sighted")?recheck:p;
  // Remove the position from model input only. The original call with every
  // digit and runway side is passed straight back to the rules for validation.
  const stripped=normalize(body.replace(/\bhold(?:ing)? short(?: of)?(?: the)?(?: runway)?(?: (?:zero|one|two|three|four|five|six|seven|eight|nine|niner|fourteen|thirty|twenty)){0,3}(?: left| right)?\b/g," ")
    .replace(/\b(?:on |turning |entering )?(?:left |right )?(?:downwind|base|final)(?: for)?(?: runway)?(?: (?:zero|one|two|three|four|five|six|seven|eight|nine|niner)){0,2}\b/g," ")
    .replace(/\b(?:with (?:information )?|information )(?:alfa|alpha|bravo|charlie|delta|echo|foxtrot|hotel|india|oscar)\b/g," ")
    .replace(/\b(?:to (?:the )?)?(?:north|south|east|west|northeast|northwest|southeast|southwest)(?:bound)?\b/g," "));
  const clause=normalize(stripped.replace(/\b(?:ready (?:for (?:the )?departure|to go)|(?:we|i) (?:are |re |am )?ready)\b/g," "));
  const input=(offer||evaluateSight)&&ack?body:clause||stripped||body;
  const small=classify(input);
  // Canonical calls stay on the synchronous path. The receiver may ask
  // for a second opinion before committing an unresolved transmission.
  if(model?.inspect&&(offer||p.issue||requests.has(p.act)||follow||p.act==="released"))model.inspect(input,ack&&(evaluateSight?"look":reviewReply(offer,body,p)));
  const ai=combine(small,model?.sentence===input?model.result:null);
  const {intent,margin}=ai;
  const mandatory=clearance.test(body),negative=negate.test(body);
  const question=/\?/.test(raw)||/\b(?:are we|am i|did (?:you|we|i)|have we|are you|can (?:we|i)|could (?:we|i)|should (?:we|i)|is (?:that|this)|has|would|confirm|verify|what|who|where|when|which|how|why|was (?:that|it))\b/.test(body);
  const next=t=>{
    if(!ctaf)return parse(raw+" "+t);
    const ending=raw.match(/\b(?:twin star|butler(?: county)?)\b[\s.!?,]*$/i);
    return ending?parse(raw.slice(0,ending.index)+" "+t+" "+ending[0]):p;
  };
  const checked=(q,...acts)=>!q.issue&&acts.includes(q.act)?withKey(q,intent):p;
  // Re-parse short, fully identified *answers* only for the current turn.
  // Never reconstitute a runway, altitude, controller name or readback.
  const answer=t=>parse(t+", "+w.cs.fullSpoken);
  if(offer&&ack){
    const replies=model?.sentence===input?model.result?.replies:null;
    // A pronoun or an orbit is not a runway number. Keep every other
    // number, direction and phonetic identifier out of answer substitution.
    let replyWords=body.replace(/\bat this point\b/," ");
    // "One" as a pronoun can qualify a maneuver. Leave all actual
    // numbers, including short runway identifiers, untouched.
    if(offer[0]==="short")replyWords=replyWords.replace(/\b(?:this|a short) one\b/," ");
    if(offer[0]==="bay")replyWords=replyWords.replace(/\ba (?:short|quick) one (?=to (?:do|check|run)\b)/," ");
    if(offer[0]==="immediate")replyWords=replyWords.replace(/\blet (?:this|that) one (?:go by|pass)\b/," ");
    if(offer[0]==="full")replyWords=replyWords.replace(/\b(?:this one (?:in|back) to (?:parking|the ramp)|one more (?:lap|in the pattern|circuit))\b/," ");
    if(offer[0]==="orbit")replyWords=replyWords.replace(/\bthree sixty\b/," ");
    const protectedTerms=/\d/.test(spoken)||numbers.test(replyWords)||suspect.test(replyWords);
    const result=answerOffer(offer,w,replies?.[offer[0]],raw,body,p,answer,protectedTerms);
    if(result)return result;
  }
  if(follow&&ack){
    const a=traffic(w,body,p,ai,answer,numbered,question,model?.sentence===input?model.result?.look:null);
    if(a)return withKey(a,intent);
  }
  if(ctaf&&/\b(?:tower|ground control|cleared|traffic in the area|crossing|line up)\b/.test(body))return p;
  if(!ctaf&&ack&&intent==="hand"&&question&&!mandatory&&!numbers.test(body)&&!negative&&
      ["released","toDeparture","fromRadar","switch","radarEnd","contact"].includes(need)){
    const tip=need==="released"?"No station was assigned. You can leave this frequency. Request flight following before departure for a handoff.":
      "Listen for the station and frequency. Read them back, then change COM.";
    return {act:"repeat",slow:false,tip,understood:intent};
  }
  // Never turn a question into a clearance readback, even if it includes
  // all the right words. The simulator repeats or withholds the actual order.
  if(tower&&intent==="status"&&question&&!negative&&/\b(?:clear|cleared|clearance|permission|go ahead|good to land|ok to go)\b/.test(body)&&
      !/\b(?:line up|rolling|cross|holding position|go around|frequency|departing now)\b/.test(body)){
    if(["hold","lined"].includes(own.phase)&&!/\b(?:landing|land)\b/.test(body)&&
        ["departure","takeoff","lineup","hold","listen"].includes(need))return {act:"checkDeparture",understood:intent};
    if(["downwind","base","final","straightIn"].includes(own.phase)&&/\b(?:land|landing|clearance)\b/.test(body)&&
        !/\b(?:takeoff|depart)\b/.test(body))return {act:need==="land"?"repeat":"checkLanding",understood:intent};
  }
  if(tower&&ack&&p.issue&&intent==="withheld"&&need==="continue"&&!w.accepted&&!question&&!numbered&&
      /\b(?:no|not|waiting|awaiting|withheld|pending|without)\b/.test(body)&&/\b(?:clearance|cleared|approval)\b/.test(body)&&
      !doubtful.test(body)&&!/\b(?:are|re|were|been|am|m|was) cleared\b/.test(body)&&
      !/\b(?:go|touch|hold|runway|turn|left|right|around|base|final|landing now|will land|taking|going|stop)\b/.test(body))
    return checked(answer("landing clearance not issued"),"continue");
  if(!ctaf&&ack&&(!negative||/\b(?:no copy|negative copy|didn t (?:copy|hear|catch)|can t (?:read|copy|hear)|unable to copy)\b/.test(body))&&
      !/\b(?:taxi via|hold(?:ing)? short|maintain|line up|cross runway|cleared|takeoff|read back)\b/.test(body)&&
      (intent==="repeat"||intent==="slow")&&(!mandatory||/\b(?:copy|repeat|cut|missed|stepped|blocked|lost you)\b/.test(body))&&
      (p.issue||p.act==="repeat"&&!p.slow&&intent==="slow")&&!/\b(?:no need|do not repeat|don t repeat|don t need|already|don t want|do not want|will repeat|no repeat)\b/.test(body)&&
      !/\b(?:go around|entering|rolling|crossing now|taking off)\b/.test(body)&&
      /\b(?:slow|slowly|slower|slowing|quick|quickly|speed|fast|repeat|stepped|clipped|static|blocked|garbled|again|missed|copy|hear|heard|lost|broke|breaking|cut|walked|doubled|catch|squeal|repeat|transmission|make out|last part)\b/.test(body)){
    if(need==="listen"&&!p.issue)return p;
    return {act:"repeat",slow:intent==="slow",understood:intent};
  }
  if(mandatory||/\b(?:taxi via|taxiing onto|take the active|entered|affirmative cleared|airborne|touching down|clearing|vacating|squawking|heading assigned|squawk code)\b/.test(body))return p;
  // Only ask for a shorter instruction while stopped after hearing Ground.
  // The result may never copy a clearance or initiate movement.
  if(ground&&ack&&intent==="progressive"&&need==="taxiRead"&&p.issue&&!numbered&&!suspect.test(body)){
    const route=w.surfaceRoute,order=route?.issued;
    if(order&&!w.pending&&!route.moving&&!w.pilot?.ground?.motion&&!route.holdDue&&
       !order.wait&&!order.cross&&!order.runwayChange&&directionsOnly(body,own.phase))
      return checked(answer("request progressive taxi"),"taxiHelp");
  }
  // “Asking for taxi instructions” is an ordinary request. Require
  // another cue before switching an initial call to progressive taxi.
  if(ground&&intent==="progressive"&&radioState.has(need)&&
      /\b(?:help|turns?|leg|directions?|piece|chunks?|sections?|steps?|progressive|lead|split|break|guide|guidance|talk|route|way|familiar|new here|turned around|instructions|walk|walking|lost|taxiway|first|as we go|one at a time|unfamiliar)\b/.test(need==="ramp"?body.replace(/\btaxi instructions\b/g,""):body)&&
      !/\b(?:ident|departure frequency|heading|traffic in sight|downwind|final|near miss|engine|weather|run up|brake|flat tire)\b/.test(body)&&(!negative||/\bnot (?:familiar|sure where)\b/.test(body))&&
      !/\b(?:hold short|holding short|hold here|left|right|via|past|beyond|without|across|wrong|waiting|already|skip|stay|heading)\b/.test(body)&&
      !w.surfaceRoute?.issued?.cross&&!w.surfaceRoute?.issued?.wait&&!w.surfaceRoute?.holdDue&&
      (p.issue||p.act==="groundStart"&&!p.progressive)){
    const q=next("request progressive taxi");
    if((q.act==="groundStart"&&!q.progressive)||q.issue)return p;
    return checked(q,"taxiHelp","progressive","groundStart","taxiRequest");
  }
  if(!negative&&!/\b(?:taxi(?:ing)?|inbound|outbound|hold|holding|ready|downwind|base|final|departing|changing|cross|heading|landing now|not sure|lost traffic|lost sight)\b/.test(body)&&!numbers.test(body)&&
      (p.issue||p.act==="service"&&p.line==="goAhead")){
    if(intent==="radio"&&/\b(?:sound|sounds|signal|receive|receiving|transmission|mic|audio|working|test|read|coming|copy|hear|pick|picking|radio)\b/.test(body))
      return checked(next("radio check"),"radioCheck");
    if((tower||ground)&&intent==="wind"&&/\b(?:wind|winds|blowing|gusts)\b/.test(body))
      return checked(next("wind check"),"wind");
    if((tower||ground)&&intent==="pressure"&&/\b(?:altimeter|baro|setting|barometer|pressure|qnh)\b/.test(body))
      return checked(next("altimeter"),"service");
    if((tower||ground)&&intent==="active"&&question&&/\b(?:landing|departing|using|flow|active|configuration|runway|running|in use)\b/.test(body))
      return checked(parse(raw.replace(/\b(?:what|which|how) (?:are|is|do|direction|way|runway|s) [a-z '’]*(?:landing|using|departing|flow|configuration|running|active)(?: on| today| now| right now)?[?.!]*$/i,"what runway is in use")),"service");
  }
  if(tower&&own.phase==="hold"&&need==="departure"&&(p.issue||requests.has(p.act))&&!negative){
    if(intent==="sequence"&&question&&/\b(?:queue|line|lineup|ahead|long|wait|number|spot|sequence|delay|estimate)\b/.test(body))return checked(next("what is our departure number"),"queue","queueNotReady");
    if(intent==="delay"&&!/\bready for (?:our |the )?(?:checks|checklist|run up)\b/.test(body)&&/\b(?:finishing|still|minute|moments?|checks|checklist|few|seconds|time|wrapping|wait|almost|working|bit)\b/.test(body))
      return checked(next("need more time"),"more","queueNotReady");
  }
  if(negative)return p;
  if(ground&&need==="ramp"&&p.issue&&intent==="taxi"&&/\b(?:ramp|parking|hangar|fbo|apron|tie down)\b/.test(body)&&
      /\b(?:ready|move|moving|go|going|out|taxi|head|start)\b/.test(body)&&!unsafeTime.test(body)&&
      !/\b(?:via|holding|already|coming in|back to|returning|landing|parking at|run up|done for|arriv)\b/.test(body))
    return checked(parse(raw.replace(/\b(?:ready|looking|like|want|need|set) to (?:(?:get|start) (?:going|moving|out)|(?:head|go|come|roll) out|move)\b/gi,"ready")+" request taxi"),"groundStart","taxiRequest");
  if(ground&&ack&&["bayConfirm","bayQuery"].includes(need)&&p.issue&&margin>1.3&&!numbered&&!suspect.test(body)&&!/\b(?:via|active|taxi|runway|hold|cross|taking|enter|movement|left|right|stop|wait)\b/.test(body)){
    if(intent==="runup"&&/\b(?:check|checks|pad|run up|mag|run it up|bay)\b/.test(body))return checked(answer("request the run up area"),"bayChoice");
    if(intent==="skip"&&/\b(?:done|finished|completed|already|did|took care)\b/.test(body))return checked(answer("run up complete"),"bayChoice");
  }
  if((tower&&["direction","departure"].includes(need)||ground&&["ramp","groundPlan"].includes(need))&&(p.issue||requests.has(p.act))&&!unsafeTime.test(body)){
    if(intent==="pattern"&&/\b(?:pattern|circuit|circuits|laps?|patch)\b/.test(body)&&!/\b(?:left|right) (?:traffic|pattern|hand|downwind)\b/.test(body))
      return checked(next("request closed traffic"),"depart","groundPlan","departureCheck","groundStart");
    if(intent==="advisories"&&/\b(?:advisories|radar service|flight follow|traffic alerts)\b/.test(body))
      return checked(next("request flight following"),"requestRadar","groundStart","radarReply");
    if(tower&&intent==="ready"&&(p.issue||p.act==="departureCheck"&&p.ask==="checkReady")&&!question&&
        /\b(?:all set|set to (?:go|depart)|good to go|ready now|can go now|set for departure)\b/.test(body))
      return checked(parse(raw.replace(/\b(?:good|(?:all )?set) to (?:go|depart)\b/gi,"ready for departure")+" ready for departure"),"depart","departureCheck");
  }
  if(ctaf&&w.free&&!w.question&&intent==="return"&&p.issue&&!question&&!numbered&&!badContext.test(body)&&!unsafeTime.test(body)&&["inbound","listen"].includes(need)&&
      /\b(?:back|home|coming|way in|toward|towards|returning)\b/.test(body)&&
      !/\b(?:later|intend|planning|another|elsewhere|away|practice|leaving|outbound|go around|touch|depart|downwind|option|approach|pattern|straight in|entry|final|base|taxi|heading|back out|turn around|if|after)\b/.test(body)){
    const land=/\b(?:to land|for landing|for a landing|full stop|to park)\b/.test(body);
    return checked(next(land?"returning to the airport full stop":"returning to the airport"),"returnHome");
  }
  const airborne=["downwind","base","final"].includes(own.phase);
  if(airborne&&w.free&&["intend","report","base","final","listen","land"].includes(need)&&
      !/\b(?:low approach|full stop|stop and go|option|touch and go|go around|going around|until|except|if|after the touch)\b/.test(body)&&
      (p.issue||p.act==="report"&&!p.plan||p.act==="answer"&&!p.plan)){
    const full=intent==="full"&&/\b(?:last (?:one|lap)|done|parking|park it|call it a day|this one to the ramp|putting it away|to a stop|stay on the ground)\b/.test(body);
    const touch=intent==="touch"&&/\b(?:touch|touche?s)\b/.test(body);
    if(full||touch){
      const q=next((tower?"request ":"")+(full?"full stop":"touch and go"));
      if(q.plan===(full?"full":"tng"))return checked(q,"plan","report","answer","base","final");
    }
  }
  if((tower||ground)&&w.free&&own.phase==="clear"&&["parkingChoice","clear","clearTower","exitGround","parkWithTower"].includes(need)&&
      intent==="back"&&p.issue&&/\b(?:again|another|more|go back|back out)\b/.test(body)&&!/\b(?:park|parking|fbo|ramp|via|left|right|hold)\b/.test(body))
    return checked(next("request taxi back"),"parkingChoice","clearTower","metroTaxi","parkWithTower","clear");
  return p;
}
