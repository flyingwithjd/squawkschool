// Each character in a prefix is a word index. A CTC blank (index 0)
// separates repeated words, so "seven seven" differs from a sustained "seven".
export function rankWords(data,width,limit=8,floor=.001){
  let beam=[{key:"",blank:1,word:0,total:1}];
  for(let i=0;i<data.length;i+=width){
    const active=[];
    for(let id=1;id<width;id++)if(data[i+id]>=floor)active.push(id);
    if(!active.length){
      for(const h of beam){h.blank=h.total;h.word=0}
      continue;
    }

    // Sum the probabilities of different timings of the same words.
    const next=new Map();
    function add(key,blank,word){
      const h=next.get(key);
      if(h){h.blank+=blank;h.word+=word}
      else next.set(key,{key,blank,word});
    }
    for(const h of beam){
      add(h.key,h.total*data[i],0);
      const last=h.key.charCodeAt(h.key.length-1);
      for(const id of active){
        const p=data[i+id];
        if(id===last)add(h.key,0,h.word*p);
        const mass=id===last?h.blank:h.total;
        if(mass)add(h.key+String.fromCharCode(id),0,mass*p);
      }
    }
    beam=Array.from(next.values());
    for(const h of beam)h.total=h.blank+h.word;
    beam.sort((a,b)=>b.total-a.total);
    beam.length=Math.min(limit,beam.length);
    // Normalize every frame to avoid underflow on a long transmission.
    const sum=beam.reduce((acc,h)=>acc+h.total,0);
    for(const h of beam){h.blank/=sum;h.word/=sum;h.total/=sum}
  }
  return beam;
}

function acousticMass(...passes){
  const mass=new Map();
  for(const pass of passes){
    if(!pass)continue;
    for(const {key,total} of pass)mass.set(key,(mass.get(key)||0)+total);
  }
  return mass;
}

function decodeWords(words,key){
  return Array.from(key,c=>words[c.charCodeAt(0)]).join(" ");
}

// Digits and phonetic letters share context scores, but this comparison
// checks the actual sounds and their order, including repeated digits.
function signature(key,context){
  let out='';
  for(const c of key)if(context.protected[c.charCodeAt(0)])out+=c;
  return out;
}

// Only break a disagreement between timings. A candidate must be an
// entire acoustic hypothesis, with enough support to compete. A word
// pair can never supply a missing token or combine parts of two calls.
function choose(first,second,context){
  const mass=acousticMass(first,second);
  const floor=.15*Math.max(first[0].total,second[0].total);
  const allowed=context && new Set([signature(first[0].key,context),signature(second[0].key,context)]);
  let best=first[0].key,high=-Infinity;
  for(const [key,p] of mass){
    if(!key || p<floor)continue;
    let score=Math.log(p);
    if(context){
      if(!allowed.has(signature(key,context)))continue;
      // Pair scores are quantized at 20 units per natural log point.
      // Center the bonus per word to keep longer readings competitive.
      // Cached pre-P7 workers used a fixed 512-column word-pair table.
      const stride=context.stride ?? 512;
      let previous=context.ids[0];
      for(const c of key){
        const next=context.ids[c.charCodeAt(0)];
        score+=.5*((context.pairs[previous*stride+next]||0)/20-3);
        previous=next;
      }
      score+=.5*(context.pairs[previous*stride+context.ids[0]]||0)/20;
    }
    if(score>high){best=key;high=score}
  }
  return best;
}

export function transcript(words,first,second,context){
  let {key,total}=first[0];
  if(second){
    if(key===second[0].key){
      total=(total+second[0].total)/2;
    }else{
      key=choose(first,second,context);
      // A disagreement must go through editable review before scoring.
      total=0;
    }
  }
  return {text:decodeWords(words,key),confidence:key?total:0};
}

// P7's word-pair prior can drop Liberty from the strongest pooled reading.
// Require a clear acoustic winner identical in every other word. It must rank
// first on one timing and receive at least a quarter of the top reading's
// mass on another. Never synthesize or splice a transcript.
function preferLiberty(words,text,ranked,passes){
  // The full name also occurs as a destination ("inbound Liberty Municipal").
  // A bare "tower" or "ground" is eligible only at the start of the call.
  const address=/^(?:ground|tower)(?: |$)/.test(text);
  if(!address && !/\bmunicipal\b/.test(text))return false;
  const [winner,runnerUp]=ranked;
  if(!winner || (runnerUp && winner[1]<=runnerUp[1]))return false;
  const key=winner[0];
  const named=decodeWords(words,key);
  const bare=address ? named.replace(/^liberty /,"") : named.replace(/\bliberty (?=municipal\b)/,"");
  if(bare===named || bare!==text)return false;
  if(!passes.some(p=>p[0].key===key))return false;
  return passes.filter(p=>p.some(h=>h.key===key && h.total>=.25*p[0].total)).length>=2;
}

// Resolve a timing dispute without consulting the lesson. The general
// tie-break requires both pairs involving the third timing to converge.
// The narrow station check below never changes the rest of the call.
// A disputed call still requires review.
export function recognition(words,first,second,context,third){
  const result=transcript(words,first,second,context);
  // The tie-break cannot introduce a third number or change a protected
  // instruction. Discard it entirely if neither original read supports it.
  if(third && second && context){
    const critical=signature(third[0].key,context);
    if(![first,second].some(pass=>signature(pass[0].key,context)===critical))third=undefined;
  }
  if(third && second && first[0].key!==second[0].key){
    const a=transcript(words,first,third,context);
    const b=transcript(words,second,third,context);
    if(a.text===b.text)result.text=a.text;
  }

  // Return whole acoustic alternatives for manual review only. Discard
  // tiny tails of the beam and never splice together possible digits.
  const mass=acousticMass(first,second,third);
  const floor=.1*Math.max(...mass.values());
  const ranked=[...mass].filter(([key,p])=>key && p>=floor).sort((a,b)=>b[1]-a[1]);
  result.alternatives=ranked.map(([key])=>decodeWords(words,key))
    .filter(text=>text!==result.text)
    .slice(0,2);
  if(second && first[0].key!==second[0].key &&
      preferLiberty(words,result.text,ranked,third?[first,second,third]:[first,second])){
    // The top alternative is the complete winning hypothesis. Keep the
    // bare version immediately available for the pilot in editable review.
    const bare=result.text;
    result.text=result.alternatives[0];
    result.alternatives[0]=bare;
    result.confidence=0;
  }
  return result;
}
