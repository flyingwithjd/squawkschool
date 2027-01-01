// P8 ranks whole acoustic readings. No lesson, aircraft registration or
// current airport enters this module. IDs within each class (digits, phonetic
// letters and sides) share identical phrase probabilities.
const stations=new Set("allegheny butler twin star liberty summit squawk".split(" "));
const address=new Set("traffic ground tower approach departure municipal regional international field county".split(" "));
const types=new Set("cessna skyhawk piper warrior bonanza cirrus skylane archer cherokee mooney cardinal arrow baron seminole diamond citation helicopter".split(" "));
const fillers=new Set(["uh","um","ah","the","a","and","is","of"]);
const digits=new Set("zero one two three four five six seven eight nine niner".split(" "));
const letters=new Set("alpha bravo charlie delta echo foxtrot golf hotel india juliet kilo lima mike november oscar papa quebec romeo sierra tango uniform victor whiskey xray yankee zulu".split(" "));

// Log frequencies in sixteenths, backing off at sparse histories. Up to
// four class IDs packed into an exact 44-bit integer, including boundaries.
function phraseScore(key,lm){
  let a=0,b=0,c=0,score=0;
  for(let i=0;i<=key.length;i++){
    const d=i===key.length?0:lm.ids[key.charCodeAt(i)];
    const u=lm.un[d]/16;
    const pair=c*2048+d,triple=b*4194304+pair;
    let p=lm.quad[a*8589934592+triple];
    if(p===undefined){
      p=lm.tri[triple];
      if(p===undefined)p=(lm.bi[pair]??Math.max(-144,lm.un[d]-48))-11;
      p-=5;
    }
    score+=p/16-.7*u+1;
    a=b;b=c;c=d;
  }
  return .23*score;
}

function structure(seq){
  let score=0;
  for(let i=0;i<seq.length;i++){
    const w=seq[i];
    if(stations.has(w)){
      const call=address.has(seq[i+1]) || (w==="twin" && seq[i+1]==="star");
      const signoff=i===seq.length-1 && seq.includes("traffic");
      if(call || signoff)score+=.95;
      if(i>1 && seq.indexOf(w)<i-1)score+=.65;
    }
    // A continuous aircraft identifier is more likely than a conjunction
    // splitting a long digit/letter group. Do not join or edit either read.
    if(w==="or" && digits.has(seq[i-1]) && digits.has(seq[i+1])
        && (digits.has(seq[i+2]) || letters.has(seq[i+2]) || digits.has(seq[i-2])))score-=1.6;
    if(types.has(w) && digits.has(seq[i+1])){
      let j=i+1;
      while(digits.has(seq[j]) || letters.has(seq[j]))j++;
      if(j-i>=4 && j-i<=6)score+=1.15;
    }
  }
  return score;
}

// Fast parallel-runway calls can lose one syllable on a frame boundary.
// A short designation can itself be valid (e.g. 2R). Only reconsider it
// if the *same complete reading* also occurs in both original beams.
export function runwayRetry(words,passes){
  if(passes.length<3)return false;
  const full=passes[2][0].key;
  if(passes.length===4 && passes[3][0].key!==full)return false;
  const seq=Array.from(full,c=>words[c.charCodeAt(0)]);
  const shortened=new Set();
  for(let i=0;i<seq.length-2;i++){
    const a=seq[i], b=seq[i+1], side=seq[i+2];
    if(!["one","two","three"].includes(a) || !digits.has(b) || !["right","left","center"].includes(side))continue;
    if(a==="three" && ["seven","eight","nine","niner"].includes(b))continue;
    if(i && !["runway","cross","short","land","takeoff","downwind","base","final"].includes(seq[i-1]))continue;
    if(["turn","traffic","closed","base","downwind","crosswind"].includes(seq[i+3]))continue;
    for(const j of [i,i+1])shortened.add(full.slice(0,j)+full.slice(j+1));
  }
  return shortened.size>0 && passes.slice(0,2).every(beam=>shortened.has(beam[0].key) &&
    beam.some(h=>h.total>=.12*beam[0].total && h.key===full));
}

export function recognizeP8(words,context,lm,passes){
  const readings=new Map();
  for(const beam of passes){
    for(const {key,total} of beam){
      if(total<beam[0].total*.008)break;
      let item=readings.get(key);
      if(!item){
        const seq=Array.from(key,c=>words[c.charCodeAt(0)]);
        const critical=Array.from(key).filter(c=>context.protected[c.charCodeAt(0)]).join("");
        const core=seq.filter(w=>!fillers.has(w)).join(" ");
        item={key,seq,critical,core,text:seq.join(" "),sum:0};
        readings.set(key,item);
      }
      item.sum+=total;
    }
  }
  const ranked=[...readings.values()];
  const bestMass=Math.max(...ranked.map(h=>h.sum));
  const top=passes.map(beam=>readings.get(beam[0].key));
  // A third timing only breaks ties. It cannot introduce a new number,
  // letter, side or clearance. Keep even exact-sounding changes editable.
  const allowed=new Set(top.slice(0,2).map(h=>h.critical));
  for(const h of ranked){
    h.score=Math.log(h.sum)+phraseScore(h.key,lm)+structure(h.seq);
    if(h.sum<.03*bestMass || !allowed.has(h.critical))h.score=-Infinity;
  }
  ranked.sort((a,b)=>b.score-a.score);
  // A third timing alone cannot introduce a digit. Two extra timings
  // must independently choose the same utterance, without splicing.
  const verified=passes.length===4 && runwayRetry(words,passes);
  const winner=verified?top[2]:passes.length===1?top[0]:ranked[0];
  const consistent=top.every(h=>h.core===winner.core);
  let confidence=0;
  if(winner.key && consistent){
    const exact=top.every(h=>h.key===winner.key);
    const support=ranked.reduce((n,h)=>h.core===winner.core?n+h.sum:n,0)/passes.length;
    const contested=ranked.some(h=>h.core!==winner.core && h.sum>winner.sum*.25);
    const clearance=/\b(cross|crossing|hold|holding|wait|unable|negative|correction)\b/.test(winner.text);
    const acoustic=winner.sum/passes.length;
    // Never promote a single observation on a slow device. Only pool
    // insignificant filler variation, keeping for/four and to/two distinct.
    confidence=passes.length<2 || contested || clearance || winner.seq.length<6
      ? (exact?acoustic:0) : exact ? Math.sqrt(support) : support;
    confidence=Math.min(1,confidence);
  }
  const alternatives=ranked.filter(h=>h!==winner && h.sum>=bestMass*.1)
    .slice(0,2).map(h=>h.text).filter(Boolean);
  return {text:winner.text,confidence,alternatives};
}
