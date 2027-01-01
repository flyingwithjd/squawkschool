import {departureCheck} from "../radio/js/frequency-pilot.js?v=0a1d61a406";

// An offer belongs to the last complete instruction for this particular
// airplane. Other aircraft can speak before we answer. None of these
// responses can serve as a clearance, route, frequency or vector readback.
const questions={
  bayQuery:["bay","needBay","bayChoice","wants"],
  bayConfirm:["bay","confirmBay","bayChoice","wants"],
  radarOffer:["radar","radarOffer","radarReply","yes"],
  immediate:["immediate","immediate","immediate","can"],
  shortQuestion:["short","askShort","shortQuestion","can"],
  fullQuestion:["full","askOption","fullQuestion","can"],
  orbitQuestion:["orbit","circleCheck","orbitQuestion","can"],
  vectorReady:["vectors","able","vectorReady","yes"],
  departure:["ready","checkReady","depart"]
};
export function currentOffer(w){
  const spec=questions[w.need];
  if(!spec||w.need==="departure"&&departureCheck(w)?.ask!=="checkReady")return;
  const key=w.air.lastOwn?.instruction;
  if(key===w.station+"."+spec[1]||spec[0]==="immediate"&&key==="tower.trafficReady")return spec;
}

const uncertainty=/\b(?:usually|normally|most of the time|in the past|last time|(?:done|made|used|flown|tried|taken|accepted|did|flew|took) (?:[a-z]+ ){0,6}(?:before$|previously|last week|yesterday)|broke up|cut out|garbled|unreadable|thought|heard another|another pilot|instructor says|instructor said|we used to|they said|maybe|not sure|unsure|might|may need|(?:i|we) may|first let|need to (?:check with|ask|see if)|wait and see|perhaps|possibly|probably|believe|think|i guess|we guess|depends|we ll see|i ll see|we can try|we ll try|let me check|not certain|not confident|can t say|other pilot|someone else|stand by|standby|if we|if i|if necessary|if you need|unless|we could try|got stepped on|didn t hear|missed|didn t catch|wasn t for us|can t hear|can t copy|heard you|i heard|they|the other|he can|he said|she can|she said)\b/;
const inquiry=/\b(?:who|what|where|which|how|why|whose|when do|when would|(?:would|could|should) (?:you|we|i|that)|are you|do you|do we|did you|have you|can you|can i|can we|are we|am i|is (?:there|this|it|that|the)|was (?:it|that|the)|were you|verify|confirm|say again|repeat)\b/;
const deny=/\b(?:unable|negative|no|nope|rather not|prefer not|can t|cannot|couldn t|could not|shouldn t|aren t|don t|do not|not|won t|decline|we ll pass|instead|skip|without|wait|need time)\b/;
const baggage=/\b(?:hold|holding|position|cross|taxi|cleared|clearance|land|take off|takeoff|rolling|enter|entering|onto|via|across|runway|active|line up|squawk|climb|maintain|stop short|go around|turn left|turn right|negative contact|lost sight|no joy|traffic in sight|base|final|instead of|correction|disregard|scratch that|cancel|engine trouble|emergency|brakes|on fire|go ahead|can t stop)\b/;
const explicit=/\b(?:yes|affirmative|affirm|sure|yup|yep|yeah|can|able|fine|appreciate|accept|happy|good|okay with|no problem|no trouble|no issue|works?|doable|all set|set to (?:go|depart)|ready|love|we ll take|i ll take|we ll do|i ll do|we ll make|we ll keep|we ll go|we ll need|we need|i need|need to|(?:would|d) be a (?:big )?help|(?:would|d) be glad|all squared away|would like|d like|you bet|you got it|absolutely|certainly)\b/;
const noTrouble=/^(?:(?:yeah|yes|sure|affirmative) )?(?:that s |it s |that would be |that ll be )?(?:no (?:problem|trouble|issue)|not a problem)(?: at all| for (?:me|us)| with that)?$/;
// Keep idiomatic agreement tied to the pending offer. "No problem
// with the engine" doesn't answer a question about immediate departure.
const noDifficulty={
  vectors:/^no (?:trouble|problem|issues?) (?:with|taking|accepting) (?:a |the )?(?:radar )?vectors?$/,
  ready:/^(?:(?:yes|affirmative|affirm) )?no (?:more|further) delay (?:we re |i m )?ready(?: to go| for departure)?$/,
  immediate:/^(?:no (?:trouble|problem|issues?) (?:at all )?(?:with|taking|accepting) (?:an |the )?immediate(?: departure)?|(?:we re |i m )?ready (?:to (?:go|roll|depart) )?without (?:any )?delay|(?:yes|yep|affirmative) no delay(?: here)?|no problem (?:we|i) can get right out)$/,
  full:/^no (?:trouble|problem|issues?) (?:with|making|doing) (?:it )?(?:a |the )?full stop(?: today)?$/,
  short:/^(?:no (?:trouble|problem|issues?) (?:with|making|doing) (?:a |the )?short approach|(?:we|i) can (?:bring it in close|cut the base in|make it short|make a short approach) no (?:problem|trouble))$/,
  orbit:/^no (?:trouble|problem|issues?) (?:with|making|doing|flying) (?:a |the )?(?:circle|orbit|three sixty)$/
};
// Even with punctuation lost to speech recognition, a pilot can be
// quoting an earlier transmission or talking about someone else's plan.
// Check the speech act before a fast word match such as "full stop".
const reportedAnswer=/\b(?:yesterday|earlier|last (?:flight|trip|lap|call|aircraft|plane|pilot)|previous(?:ly)?|used to|on (?:our|my|the) last|(?:we|i|you|someone|somebody) (?:had )?(?:said|told|heard)|(?:i|we) (?:can )?hear|(?:he|she|they) (?:can|could|will|ll|wants?|needs?|is|are|would|says?|requested)|(?:airplane|aircraft|plane|guy|pilot|student|traffic) (?:in front|behind|ahead)|(?:cherokee|cirrus|cessna|skyhawk|piper|bonanza|archer|warrior|mooney|helicopter|jet|traffic|aircraft|pilot) (?:wants?|can|needs?|is|was|will|said|requested|confirmed))\b/;
const unresolved=/\b(?:if|provided|assuming|as long as|thinking|hopefully|hope|guessing|have to (?:ask|check|verify)|uncertain|not positive|might|let (?:us|me) (?:ask|find out|verify)|double check|once (?:i|we)|waiting (?:to hear|for)|still deciding|cut off|stepped on|doubled|blocked|clipped|only (?:heard|copied|got|caught)|all (?:we|i) (?:copied|got|caught))\b/;
const fixedAnswers=/^(?:affirmative|affirm|yes|negative|no|unable|nope|ready|ready to go|ready for departure|we can|i can|run ?up complete)$/;
// Require evidence for what was asked as well as the response model's
// reading. In particular, "we need a normal approach" is a refusal when
// asked for a short approach. "We need" alone doesn't tell us the answer.
const support={
  bay:[/\b(?:mags?|magnetos?|engine check|power check|check (?:out )?the engine|run ?up|pad|bay)\b/,
       /\b(?:done|finished|already|complete|completed|skip|without|pass)\b/],
  vectors:[/\b(?:vectors?|headings?|steer)\b/,/\b(?:own (?:navigation|nav)|on (?:my|our) own|stay on course)\b/],
  radar:[/\b(?:calls?|following|advisories|radar service)\b/,/\b(?:on (?:my|our) own|skip|pass|without|by (?:myself|ourselves))\b/],
  immediate:[/\b(?:right away|immediate(?:ly)?|right now|without delay|no delay|right out)\b/,
             /\b(?:give (?:us|me)|items?|time|minute|let (?:him|her|them|this one|that one|the other [a-z]+) (?:go|pass)|sit (?:it|this one) out|have to wait|need to finish)\b/],
  ready:[/\b(?:ready|all set|good to (?:go|depart|launch)|set to go|go now|set to depart|can (?:depart|go) (?:now|at this time)|buttoned up for departure|(?:squared away|all done).{0,24}let s go)\b/,
         /\b(?:minute|longer|still|wait|time|not ready)\b/],
  short:[/\b(?:short(?:er|en)?|tight|close in)\b/,
         /\b(?:too (?:high|fast|far out)|(?:regular|normal|longer|long|standard|usual|wide) (?:pattern|approach|base|one|circuit))\b/],
  full:[/\b(?:full stop|parking|for the day|make it a stop|park it|put it away|wrap it up)\b/,
        /\b(?:another|more|touch and go|keep (?:going|flying)|stay in the pattern|keep it going)\b/],
  orbit:[/\b(?:turn|room|space|circle|three sixty|orbit)\b/,
         /\b(?:keep going|extend|straight ahead|stay on downwind)\b/]
};
const willing=/\b(?:would be (?:great|nice|helpful|perfect|welcome)|sounds? (?:great|good)|please|let s|can do|good to|that s fine|give (?:us|me)|we ll|i ll|we will|i will|we d|i d|like to|we re going|we re gonna)\b/;
const noDelay=/^(?:(?:yes|affirm|affirmative) )?(?:i|we) can (?:go|depart|get going|go now|head out|take (?:an )?immediate) (?:with no |without (?:any )?)delay(?: here)?$/;
const personalAbility=/^(?:(?:we|i) )?(?:can|have (?:the )?room to|ve got (?:the )?room to|can easily) /;
const noDifficultyEnding=/ (?:no |without (?:any )?)(?:problems?|trouble|issues?)$/;
function canDo(topic,text){
  // Check the complete affirmative clause, excluding the final "no
  // problem" only. A refusal or condition elsewhere still overrides it.
  const clause=text.replace(noDifficultyEnding,"");
  if(clause===text||!personalAbility.test(clause)||deny.test(clause)||baggage.test(clause))return false;
  return support[topic][0].test(clause)&&!support[topic][1].test(clause);
}
function uncertainReply(topic,text){
  // A polite service request can depend on availability. A promise to
  // perform a maneuver can never depend on a condition.
  if(["bay","radar"].includes(topic)){
    text=text.replace(/\bif (?:there (?:s|is) room|you (?:have (?:room|time)|can)|available|possible)\b/g," ");
  }
  return unresolved.test(text);
}
// Strong word matches can still be quotations or contain a reversal.
// Keep short explicit replies on the fast path. Only reconsider an
// answer for the station that actually asked the question.
export function reviewReply(offer,text,p){
  if(!offer||!text||text.length>145||fixedAnswers.test(text)||p.issue||p.progressive||p.incursion)return false;
  return p.act===offer[2]&&text.split(" ").length>2;
}
// An "able" response is evaluated only against an outstanding question.
// It cannot replace the resulting ATC clearance or the subsequent readback.
export function answerOffer(spec,w,reply,raw,text,p,reparse,protectedTerms=false){
  const [topic,,act,property]=spec;
  const ready=topic==="ready";
  // Politeness isn't a conditional maneuver. Restrict this to a
  // specific request for a service, never a runway instruction.
  if(topic==="bay"&&p.act==="bayChoice"&&p.wants===true)
    text=text.replace(/ if you (?:don t|do not|wouldn t) mind(?: please)?$/,"");
  const ordinary=p.act===act||ready&&p.act==="more";
  if(!p.issue&&!ordinary||p.progressive||p.incursion)return;
  // Capability answers are not movement reports. Require a directed,
  // current readiness question and the whole, identified reply. No
  // numbers, positions, conditions, other traffic or readback repairs.
  if((ready||topic==="immediate")&&!protectedTerms&&!p.ambiguous&&!raw.includes("?")){
    const capacity=text.match(/^(?:(?:we|i) (can|cannot|can t|can not)|(?:we re|we are|i m|i am) (able|not able|unable) to) (?:go(?: from here)?|depart|roll|take the runway|head out|get going|get rolling|start our roll)(?: now| right now| immediately| at this point| without delay| as soon as you need)?$/);
    if(capacity){
      const able=capacity[1]==="can"||capacity[2]==="able";
      // Never promote the existing unambiguous negative to a yes.
      if(able&&ordinary&&(ready?p.act==="more":p.can===false))return;
      const q=reparse(able?"affirmative":"negative");
      if(!q.issue&&!q.ambiguous&&q.act===(ready&&!able?"more":act)&&(!property||q[property]===able))
        return {...q,understood:topic};
    }
  }
  // A firm standalone decline isn't conditional just because a time
  // or another aircraft was mentioned in the preceding question.
  const refusal=/^(?:(?:sorry|no sir|negative|unfortunately|no thanks) )?(?:(?:we|i) (?:ll |will |have to |will have to |ll have to |re going to have to |d like to ))?(?:decline|pass on) (?:it|that|this|this one|that one)(?: for now| today| this time)?$/.test(text)||
    /^(?:(?:sorry|no sir|negative) )?(?:that|it|this) (?:won t|will not|wouldn t|doesn t) work(?: for (?:us|me))?(?: today| right now| this time)?$/.test(text);
  const idiom=noTrouble.test(text)||!!noDifficulty[topic]?.test(text)||
    (topic==="immediate"&&noDelay.test(text))||
    canDo(topic,text);
  const unclear={act:"repeat",slow:false,tip:"Answer the controller’s question or ask them to say it again."};
  // A pilot who says they're unsure about an immediate departure
  // isn't ready for one. Keep the existing hold and give the slot up.
  if(topic==="immediate"&&ordinary&&p.can===false&&!raw.includes("?")&&
      /^(?:(?:i m|i am|we re|we are) )?(?:not (?:sure|positive|certain)|unsure)(?: (?:i|we) can)?$/.test(text))return p;
  // “Roger” acknowledges receipt. It does not answer the question.
  if(raw.includes("?")||inquiry.test(text.replace(/^sure would /,""))||uncertainty.test(text)||
      reportedAnswer.test(text)||uncertainReply(topic,text)||/\b(?:can|could|would|able to) if\b/.test(text)||
      /^(?:roger|copy|copied|copy that|roger that|got it|okay|ok)$/.test(text))return unclear;
  if(fixedAnswers.test(text)||text.length>145)return;
  // Preserve a concrete refusal. An immediate departure calls for an
  // unambiguous yes, followed by a separate clearance.
  if(topic==="immediate"&&ordinary&&!p.can&&!idiom)return;
  const nonCommand=topic==="short"?text.replace(/\b(?:standard|normal|regular|longer|long|wide) base\b/," "):
    topic==="full"?text.replace(/\b(?:get off|exit|vacate|clear) the runway$/," "):text;
  if(baggage.test(nonCommand)&&!idiom)return;
  // Uncertainty can veto a positive answer even when a number is
  // present. Never use the model to replace an explicit number or ID.
  if(refusal&&!/\d/.test(text)&&!p.ambiguous&&!(topic==="bay"&&w.air.lastOwn?.key==="ground.needBay_2")){
    const q=reparse("negative");
    if(!q.issue&&q.act===(ready?"more":act)&&(!property||q[property]===false))return {...q,understood:topic};
  }
  if(protectedTerms)return;
  if(topic==="short"&&/^(?:(?:we re|i m|we are|i am) )?too (?:fast|high|far out)(?: (?:at this (?:point|time)|right now|for that))?(?: to make (?:it|a short (?:one|approach)))?$/.test(text))return reparse("unable");
  const residual=text.replace(/\bappreciate the wait\b/g," ");
  const negative=deny.test(residual)&&!idiom;
  const affirmative=explicit.test(text)||idiom;
  const both=/\b(?:yes|affirmative|affirm|yeah|yep)\b/.test(text)&&negative;
  const current=ordinary&&(ready?p.act==="depart":p[property]);
  if(both)return unclear;
  // Don't let "we are" or "we can" inside a refusal count as agreement.
  if(current&&negative&&topic!=="bay"&&topic!=="full")return unclear;
  const trusted=reply&&Number.isFinite(reply.score)&&Number.isFinite(reply.margin)&&
    reply.score>=.43&&reply.margin>=.18&&["accept","decline","clarify"].includes(reply.best);
  if(!idiom&&!trusted)return;
  // A disagreement can ask for clarification. The second reading
  // must never turn a refusal into an agreement or change a readback.
  if(ordinary&&current&&!idiom&&trusted&&reply.best==="decline"&&reply.score>=.79&&reply.margin>=.42)return unclear;
  const accept=idiom||reply.best==="accept";
  if(!idiom&&reply.best==="clarify")return ordinary&&current&&(!affirmative||reply.score>=.78&&reply.margin>=.42)?unclear:undefined;
  const [positive,contrary]=support[topic];
  const definite=trusted&&reply.score>=.74&&reply.margin>=.37;
  const supported=definite&&positive.test(text)&&(willing.test(text)||ready||
      (topic==="bay"&&/\bto (?:check|run|do)\b/.test(text)));
  if(accept&&(!(affirmative||supported)||negative)||!accept&&affirmative&&!negative&&topic!=="bay"&&!(definite&&contrary.test(text)))return;
  if(ready&&accept&&!positive.test(text))return;
  if(ready&&!accept&&!/\b(?:not|can t|cannot|won t|wait|time|minute|longer|still|negative|decline|unable)\b/.test(text))return;
  if((ready||topic==="immediate")&&/\b(?:copy|checklist|run ?up|checks?|ready for taxi)\b/.test(text))return;
  if((ready||topic==="immediate")&&accept&&/\b(?:after|if|once|until|soon|almost|later|in a|be ready|minutes?|seconds?|yet)\b/.test(text.replace(/\bright this second$/,"")))return;
  if(ordinary&&(!idiom||current===accept))return;
  if(topic==="bay"&&w.air.lastOwn.key==="ground.needBay_2"&&!/\b(?:mags?|pad|checks?|run ?up|bay|checklist)\b/.test(text))return;
  const q=reparse(accept?"affirmative":"negative");
  if(q.issue||q.act!==(ready&&!accept?"more":act)||property&&q[property]!==accept||q.ambiguous)return;
  return {...q,understood:topic};
}
