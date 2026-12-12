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

// Compare whole transcripts from two frame alignments. Never splice words
// from different readings or supply a missing word from the lesson.
export function transcript(words,first,second){
  let {key,total}=first[0];
  if(second){
    const other=second[0];
    if(key===other.key){
      total=(total+other.total)/2;
    }else{
      // Prefer the better corroborated of the two readings. A distant
      // shared alternative (including silence) should never win by default.
      const support=(list,k)=>list.find(h=>h.key===k)?.total || 0;
      if(other.key && (!key || other.total*support(first,other.key)>total*support(second,key))){
        key=other.key;
      }
      // A disagreement must go through the editable review before scoring.
      total=0;
    }
  }
  return {text:Array.from(key,c=>words[c.charCodeAt(0)]).join(" "),confidence:key?total:0};
}
