// Separate an intact ID for clause classification only. The flight's
// identity checks always receive the actual ID, including short forms.
export const requestWords=s=>s.toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
export function requestIds(cs){
  const variants=new Set();
  for(const name of [cs.fullSpoken,cs.abbrevSpoken,cs.slangSpoken,cs.displayFull,cs.displayShort,
      cs.tail,cs.body,cs.shortChars,"november "+cs.fullSpoken.slice(cs.type.length+1),"november "+cs.slangSpoken]){
    const id=requestWords(name);
    const mic=id.replace(/\balfa\b/g,"alpha").replace(/\bjuliett\b/g,"juliet").replace(/\bx ray\b/g,"xray");
    for(const candidate of [id,mic]){
      variants.add(candidate);
      variants.add(candidate.replace(/\bniner\b/g,"nine"));
    }
  }
  return [...variants].filter(Boolean).sort((a,b)=>b.length-a.length);
}
export function confidentChoice(value,threshold=.80,margin=.55){
  return !!value&&Number.isFinite(value.score)&&value.score>=threshold&&value.score<=1&&
    Number.isFinite(value.margin)&&value.margin>=margin&&value.margin<=1;
}

// A radio call may contain short pauses or courtesy words outside its
// meaning. Normalize only the reading used by the parser. Keep the student’s
// original words in the radio log. "No thanks", "please" as a reply, and
// "uh-huh" / "uh-uh" can carry an answer of their own.
export function focusRequest(text,cs){
  if(text.length>430||!/\b(?:uh|um|please|thanks|thank you)\b/i.test(text))return text;
  let call=text;
  if(!/\b(?:uh|um)[\s,.-]+(?:uh|um|huh|hum|hmm|actually|at (?:ground|tower))\b/i.test(call))
    call=call.replace(/(^|[\s,])(?:uh|um)(?:[\s,]+|$)/gi,"$1").trim();
  const close=call.match(/[ ,]+(?:please|thanks|thank you)[.! ]*$/i);
  if(close){
    const body=call.slice(0,close.index).trim();
    if(cs&&requestIds(cs).includes(requestWords(body)))return call;
    if((body.split(/\s+/).length>=4||/^(?:go|going) around$/i.test(body))&&!/\b(?:no|yes|negative|affirmative|okay|roger|unable|stand by|if you|would you|could you)\s*$/i.test(body))
      return body;
  }
  return call;
}

// The current aircraft hasn't committed to a plan. Keep these checks
// shared across all three request types, including cases where the
// short phrase parser would otherwise already have picked an action.
export function pendingChoice(words){
  return /\b(?:let (?:me|us) (?:check|ask|see|decide|think)|(?:ll|will) (?:get back to you|let you know|tell you|decide)|(?:still )?(?:deciding|debating|discussing|deliberating|making up (?:my|our) minds?)|chang(?:e|ed|ing) (?:my|our) minds? about|not (?:yet )?(?:decided|certain|positive)|waiting (?:on|for) (?:a |the )?(?:decision|answer)|(?:guy|traffic|pilot|fellow|plane|aircraft|airplane|one|student|someone|somebody|flyer|friend) (?:just |right |directly )?(?:in front of us|ahead of us|behind us|behind me|ahead of me|in front of me))\b/.test(words);
}
