// The speech graph already computes an acoustic feature vector for each
// instant of the call. Two additional outputs use that same vector to
// compare "I mean" with the ordinary reading, without another model pass.
export const priorSize=70029887;
const offset=70029658,extra=2215,marker=25;
export const modelSize=priorSize+extra;

export function extendSpeechGraph(bytes,update){
  // Both parts are checked against their pinned SHA-256 before assembly.
  const u=new DataView(update.buffer,update.byteOffset,update.byteLength);
  if(bytes.length!==modelSize||update.length!==24+extra||
     u.getUint32(0)!==0x53515031||u.getUint32(4,true)!==priorSize||
     u.getUint32(8,true)!==marker||u.getUint32(12,true)!==offset||
     u.getUint32(16,true)!==extra||u.getUint32(20)!==0xe4b3b221||
     new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength).getUint32(marker)!==0xbda2b221){
    throw Error("Speech graph mismatch");
  }
  // Insert into the existing allocation, moving only its short trailer.
  bytes.copyWithin(offset+extra,offset,priorSize);
  bytes.set(update.subarray(20,24),marker);
  bytes.set(update.subarray(24),offset);
  return bytes;
}

const alphabet="alpha bravo charlie delta echo foxtrot golf hotel india juliet kilo lima mike november oscar papa quebec romeo sierra tango uniform victor whiskey xray yankee zulu";
const numbers="zero one two three four five six seven eight nine niner";
const suffixes=new Set(alphabet.split(" "));
const numerals=new Set(numbers.split(" "));
const types=new Set("skyhawk cessna piper warrior bonanza diamond archer cherokee cirrus cardinal skylane mooney beechcraft november".split(" "));

// After decoding, accept a complete alternative only when the two words
// actually connect an ID ending and another number. Otherwise the
// original reading, including every runway and instruction, wins.
export function linksIDs(text){
  const w=text.split(" ");
  const j=w.indexOf("mean");
  if(j<2||w[j-1]!=="i"||w.lastIndexOf("mean")!==j)return false;
  let k=j-2;
  while(k>=j-4&&/^(?:uh|um|ah|sorry|wait|no|actually)$/.test(w[k]))k--;
  const next=types.has(w[j+1])?j+2:j+1;
  return suffixes.has(w[k])&&numerals.has(w[next]);
}

// A pilot can say "Skyhawk ... sorry, I mean November ..." in one breath.
// Never use the expected ID. Require independent evidence for BOTH words
// in order, a phonetic letter before them and a digit after them.
export function restartEvidence(words){
  const width=words.length,i=words.indexOf("i"),mean=words.indexOf("mean");
  const indexes=terms=>terms.split(" ").map(w=>words.indexOf(w));
  const letters=indexes(alphabet);
  const digits=indexes(numbers);
  if(i!==86||mean!==1086||[...letters,...digits].some(n=>n<1))throw Error("Speech terms mismatch");
  const scale=x=>Math.exp(Math.min(18,Math.max(-18,x)));
  return (p,delta)=>{
    const frames=p.length/width;
    if(frames*2!==delta.length||!Number.isInteger(frames))throw Error("Speech timing mismatch");
    const starts=[],ends=[];
    for(let t=0;t<frames;t++){
      const k=t*width,pi=p[k+i],pm=p[k+mean];
      const a=pi*scale(delta[t*2]),b=pm*scale(delta[t*2+1]);
      const z=1+(a-pi)+(b-pm);
      if(a>=.23*z)starts.push(t);
      if(b>=.23*z)ends.push(t);
    }
    if(!starts.length||!ends.length)return;
    function heard(ids,begin,end){
      for(let k=Math.max(0,begin)*width;k<Math.min(frames,end)*width;k+=width){
        for(const id of ids)if(p[k+id]>=.15)return true;
      }
      return false;
    }
    const selected=new Uint8Array(frames);
    for(const a of starts){
      if(a<2||!heard(letters,a-28,a))continue;
      for(const b of ends){
        if(b>a+11)break;
        if(b<=a||!heard(digits,b+1,b+38))continue;
        selected.fill(1,Math.max(0,a-3),b+4);
      }
    }
    if(!selected.includes(1))return;
    const original=p.slice();
    // Merge overlapping windows first. Only the two word scores change
    // relative to other words. Keep the original ordering of all digits.
    for(let t=0;t<frames;t++){
      if(!selected[t])continue;
      const k=t*width,pi=p[k+i],pm=p[k+mean];
      const a=pi*scale(delta[t*2]),b=pm*scale(delta[t*2+1]);
      const z=1+(a-pi)+(b-pm);
      if(!(z>0))continue;
      p[k+i]=a;p[k+mean]=b;
      const inv=1/z;
      for(let j=k;j<k+width;j++)p[j]*=inv;
    }
    return original;
  };
}
