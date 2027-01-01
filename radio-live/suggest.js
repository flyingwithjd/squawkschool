// Optional second reading for an answer to an active intentions question.
// The simulator supplies an independently grounded choice. This module
// can't propose a different one or construct a command or clearance.
import {phraseFeatures} from "./current-speaker.js?v=9c1dee524a";
import {decisions} from "./suggest-data.js?v=9c1dee524a";
export function likelyRequest(kind,phrase){
  const head=decisions[kind];
  const keys=phraseFeatures(phrase);
  if(!keys.size||!head||phrase.length>180)return;
  const z=head.weights["!"].slice();
  for(const key of keys){
    if(!Object.hasOwn(head.weights,key))continue;
    const f=head.weights[key];
    for(let i=0;i<f.length;i++)z[i]+=f[i];
  }
  const max=Math.max(...z);
  return {best:head.labels[z.indexOf(max)],score:1/z.reduce((n,x)=>n+Math.exp((x-max)/4096),0)};
}
const indirect=/\b(?:someone|he|it s|she|their|they|his|hers|its|other|ahead|aircraft ahead|initially|originally|later|before|ever|forgot|when|who|were|was|no|not|can t|won t|had|haven t|did|neither|away from|instead|rather|unsure|maybe|any|whether|thinking|could be|might|hope|hoping|usually|if|depending|except|next time|believe|think|refuse|guess|plan on deciding|where|decided yet|or|sounded|heard|told|said|always|mean|going to ask|negative|unable|correction|misunderstood|stand by|wait)\b/;
export function supportedRequest(kind,phrase,meaning,primary){
  if(primary!=null||indirect.test(phrase))return false;
  const local=likelyRequest(kind,phrase);
  // Used only on the fallback path. The connected model gets the
  // same input and makes its own decision, even on a weak score.
  return local?.best===meaning&&local.score>=Math.max(.96,decisions[kind].threshold);
}
