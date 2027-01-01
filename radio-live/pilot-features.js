// The same features in training and in the browser. No registration, expected
// answer or flight-specific numbers in model input. Validators retain the original.
export function speechTerms(s){
  return s.toLowerCase().replace(/['’]/g," ").replace(/\b(?:aircraftid|twin star|butler(?: county)?|liberty|summit(?: metro)?|(?:good )?(?:morning|afternoon|evening)|howdy|hello|hi|thanks|thank you|please|sir|ma am|uh|um|ah)\b/g," ")
    .replace(/[^a-z ]+/g," ").replace(/\s+/g," ").trim()
    .replace(/^(?:(?:tower|ground|departure|traffic) )/,"")
    .replace(/\b(?:just|actually|basically|really|guys|kinda)\b/g," ").replace(/\s+/g," ").trim();
}
export function features(text){
  const raw=speechTerms(text);
  const x=new Map(),words=raw.split(" ").filter(Boolean);
  const add=(key,w)=>x.set(key,w);
  for(let i=0;i<words.length;i++){
    const a=words[i],b=words[i-1];
    const light=/^(?:the|and|it|is|a|i|we|was|you|me|are|to|an|in|re|be|us|my|for|your|on|ll|so|at|of|that|this|there|our|them|have|am|can|do|d|did|if|up|with|from)$/.test(a);
    add("w"+a,light?.4:1.6);
    if(b)add("b"+b+" "+a,1.25);
    if(i>1)add("t"+words[i-2]+" "+b+" "+a,.83);
    if(!light&&a.length>3){
      const w="^"+a+"$";
      for(let j=0;j+3<w.length;j++)add("c"+w.slice(j,j+4),.56);
    }
  }
  return x;
}
