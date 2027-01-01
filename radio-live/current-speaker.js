// Local duplicate check for a common radio error. A complete-looking plan
// may refer to somebody else's airplane or a different point in time. This
// feature can withhold an action. It never approves, edits or invents one.
import {actor} from "./actor-data.js?v=557c2abf23";
import {plan,position} from "./current-speaker-data.js?v=557c2abf23";

export function phraseFeatures(sentence){
  const clean=sentence.toLowerCase().replace(/[^a-z]+/g," ")
    .replace(/\b(?:aircraftid|butler(?: county)?|twin star|summit(?: metro)?|liberty|good (?:morning|afternoon|evening)|uh|um|ah|thanks|thank you|please|just|sir|ma am|howdy|hello|hi|guys|really|actually|basically|kinda)\b/g," ").trim();
  if(!clean)return new Set();
  const tokens=["^",...clean.split(/\s+/),"$"],features=new Set();
  for(let i=1;i<tokens.length;i++){
    const t=tokens[i];
    if(i<tokens.length-1)features.add(t);
    features.add(tokens[i-1]+" "+t);
    if(i>1){
      features.add(tokens[i-2]+" "+tokens[i-1]+" "+t);
      if(i<tokens.length-1){
        features.add(tokens[i-2]+"~"+t);
        if(i>2)features.add(tokens[i-3]+"~"+t);
      }
    }
  }
  return features;
}
// This model receives only the classified speech. It cannot rewrite
// the student's radio call or turn a refusal into permission to move.
const shapes=actor.shape.map(([pattern,word])=>[new RegExp(pattern,"g"),word]);
export function otherScore(sentence){
  let s=sentence.toLowerCase().replace(/[^a-z]+/g," ")
    .replace(/\b(?:aircraftid|butler(?: county)?|twin star|summit(?: metro)?|liberty|good (?:morning|afternoon|evening)|uh|um|ah|thanks|thank you|please|just|sir|ma am|howdy|hello|hi|guys|really|actually|basically|kinda)\b/g," ")
    .replace(/ +/g," ").trim();
  for(const [pattern,word]of shapes)s=s.replace(pattern,word);
  let z=actor.bias;
  for(const term of phraseFeatures(s))
    if(Object.hasOwn(actor.weights,term))z+=actor.weights[term];
  return z;
}
export function otherAircraft(words){
  // An action alone cannot trigger a veto. Require a reference.
  return /\b(?:the|that|this|these|those|someone|somebody|anyone|anybody|another|other|traffic|they|them|she|he|ahead|behind|in front|plane|pilot|aircraft|airplane|guy)\b/.test(words)&&
    otherScore(words)>actor.threshold;
}
function score(sentence,head){
  const features=phraseFeatures(sentence);
  if(!features.size)return false;
  let sum=head.bias;
  for(const key of features)if(Object.hasOwn(head.weights,key))sum+=head.weights[key];
  return sum>head.threshold;
}

// A request to change one's own plan can include its old value.
// The caller checks corrections first. Score the plan alone, without
// the station, airport, aircraft, or a legitimate position report.
// Require actual signs of a reference, changed time, correction or doubt.
// Current point reports like "past the numbers" are ordinary positions.
const context=/\b(?:t|never|no longer|already|was|were|isn|had|has|have been|ve been|been|someone|something|another (?:pilot|aircraft|plane|airplane|flight)|other|the (?:jet|trainer|guy|one|arrival|departure|plane|pilot|airplane|aircraft|traffic)|he|his|she|her|they|their|them|you|your|looking for|watching|said|says|asking|called|waiting|heard|thought|earlier|next|yesterday|tomorrow|later|another day|after (?:this|that)|ago|talk|talking|discuss|consider|decide|about|maybe|might|doubt|quite|whether|clear on|do you|previous|before|understand|read back|fuzzy|understood|missed|audio|copy|hear|wrong|verify|assume|guess|apply|is that|who|where|when|which|why|can barely|how|what|came|earlier)\b/;
// Time is relative to this turn. "Full stop in a few laps" describes
// a later approach. It cannot establish what this landing will be.
const later=/\b(?:another (?:day|lesson|flight)|(?:schedule|try|do|ask about|wait for) (?:it )?another time|(?:next|following) (?:week|flight|lesson)|(?:in|after) (?:a (?:few|couple)(?: of)?|one|two|three|some)(?: more)? (?:laps?|circuits?|trips?|approaches)|after (?:that|this|our|the) (?:orbit|three sixty|hold)|(?:another|one more) (?:pass|lap|approach) (?:and )?then)\b/;
const otherPlan=/\b(?:(?:was|is|will|did|does) (?:the|that|another) (?:plane|aircraft|airplane|jet|guy|pilot|traffic|trainer)|(?:looks like|watching|looking (?:out )?for|wait(?:ing)? (?:on|for)) (?:a |the |that )?(?:one |airplane |plane |traffic )?(?:doing (?:a )?)?(?:full stop|touch and go|taxi back|departure) (?:ahead|in front|behind|over there))\b/;
// A past quotation or a weak reception report cannot be a readback.
// Keep a valid request for only one missing part on its existing path.
const prior=/\b(?:(?:others?|one|flight|aircraft|pilot|trainer|guy|airplane|traffic|plane) (?:just )?(?:before|after|ahead of|in front of|behind) (?:us|me) (?:just )?(?:read back|repeated|copied|acknowledged|requested|called|told|said|asked)|(?:a |one |few |several )?(?:second|moment|minute|hour)s? ago|(?:a |the )?(?:last|previous|other) (?:airplane|plane|aircraft|flight|pilot|guy) (?:was |just )?(?:saying|called|said|asked|repeated|reported|acknowledged|read back)|(?:barely|hardly) (?:hear|understand|read|copy|make out)|(?:fading|unreadable|broke up|breaking up|garbled|stepped on|cut out|cut off|couldn t copy|could not copy|couldn t hear|could not hear))\b/;
export function uncertainPlan(phrase){
  return phrase.length<=244&&(later.test(phrase)||otherPlan.test(phrase)||prior.test(phrase)||
    context.test(phrase)&&score(phrase,plan));
}
export function uncertainReply(words,progressive=false){
  // A request for directions can include a full hold readback. Only
  // apply this extra question check to a readback without that request.
  return words.length<=490&&(prior.test(words)||!progressive&&context.test(words)&&score(words,position));
}
