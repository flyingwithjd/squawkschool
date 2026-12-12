// Each character in a prefix is a word index. A CTC blank (index 0)
// separates repeated words, so "seven seven" differs from a sustained "seven".
export function rankWords(data,width){
  let beam=[{key:"",blank:1,word:0,total:1}];
  for(let i=0;i<data.length;i+=width){
    const active=[];
    for(let id=1;id<width;id++)if(data[i+id]>=.001)active.push(id);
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
    beam.length=Math.min(8,beam.length);
    // Normalize every frame to avoid underflow on a long transmission.
    const sum=beam.reduce((acc,h)=>acc+h.total,0);
    for(const h of beam){h.blank/=sum;h.word/=sum;h.total/=sum}
  }
  return beam;
}

// Only break a disagreement between timings. A candidate must be an
// entire acoustic hypothesis, with enough support to compete. A word
// pair can never supply a missing token or combine parts of two calls.
function choose(first,second,context){
  const mass=new Map();
  for(const {key,total} of [...first,...second]){
    mass.set(key,(mass.get(key)||0)+total);
  }
  const floor=.15*Math.max(first[0].total,second[0].total);
  // Each digit has the same context class, as do the phonetic letters.
  // Keep critical words in exactly the order heard by one leading read.
  function signature(key){
    let out='';
    for(const c of key)if(context.protected[c.charCodeAt(0)])out+=c;
    return out;
  }
  const allowed=context && new Set([signature(first[0].key),signature(second[0].key)]);
  let best=first[0].key,high=-Infinity;
  for(const [key,p] of mass){
    if(!key || p<floor)continue;
    let score=Math.log(p);
    if(context){
      if(!allowed.has(signature(key)))continue;
      // Pair scores are quantized at 20 units per natural log point.
      // Center the bonus per word to keep longer readings competitive.
      let previous=context.ids[0];
      for(const c of key){
        const next=context.ids[c.charCodeAt(0)];
        score+=.5*((context.pairs[previous*512+next]||0)/20-3);
        previous=next;
      }
      score+=.5*(context.pairs[previous*512+context.ids[0]]||0)/20;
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
  return {text:Array.from(key,c=>words[c.charCodeAt(0)]).join(" "),confidence:key?total:0};
}
