import {features} from "./pilot-features.js?v=557c2abf23";
import {labels,scale,weights} from "./pilot-weights.js?v=557c2abf23";

// Score every class, including out-of-scope speech, before checking context.
// An impossible top result must never promote a convenient runner-up.
const decoded=new Map();
export function classify(text){
  const z=new Float64Array(labels.length);
  let norm=0,all=0,matched=0;
  for(const [k,v] of features(text)){
    all+=v*v;
    if(!Object.hasOwn(weights,k))continue;
    norm+=v*v;
    if(k[0]==="w"&&v>=1)matched++;
    let row=decoded.get(k);
    if(!row){row=atob(weights[k]);decoded.set(k,row);}
    for(let j=0;j<row.length;j+=2){
      const q=row.charCodeAt(j+1);
      z[row.charCodeAt(j)]+=v*(q<128?q:q-256);
    }
  }
  const mag=Math.sqrt(norm)*scale||1;
  let a=0,b=1;
  if(z[b]>z[a])[a,b]=[b,a];
  for(let i=2;i<z.length;i++){
    if(z[i]>z[a]){b=a;a=i;}
    else if(z[i]>z[b])b=i;
  }
  const score=z[a]/mag,margin=(z[a]-z[b])/mag,coverage=norm/(all||1);
  // Development thresholds on quantized logits, not probabilities.
  const valid=matched&&coverage>=.27&&score>=2.4&&margin>=.95;
  return {intent:valid?labels[a]:"other",best:labels[a],next:labels[b],score,margin,coverage};
}

// Use the neural model to resolve close word-based choices. A large margin
// must still pass the independent flight-specific evidence checks.
export function combine(small,neural){
  if(!neural||!labels.includes(neural.best)||!Number.isFinite(neural.score)||
      !Number.isFinite(neural.margin)||neural.score<.30||neural.margin<.12||
      (small.margin>=2&&neural.margin<.30&&small.best!==neural.best))return small;
  const same=neural.best===small.best;
  return {...small,intent:neural.best,best:neural.best,neural:true,
    margin:Math.max(same?small.margin:0,neural.margin*8)};
}
