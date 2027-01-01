// The worker verifies both compressed files before applying this update.
// The first two little-endian integers give the source and target lengths.
// Each following pair encodes a one-based source offset and a byte count.
// Offset zero introduces literal bytes from the update itself.
export function extendHead(previous,update){
  const view=new DataView(update.buffer,update.byteOffset,update.byteLength);
  const size=3060737;
  if(view.byteLength<8||view.getUint32(0,true)!==previous.byteLength||
    view.getUint32(4,true)!==size)throw Error("Vocabulary update mismatch");
  const out=new Uint8Array(size);
  let pos=8,written=0;
  while(pos+8<=view.byteLength){
    const start=view.getUint32(pos,true),count=view.getUint32(pos+4,true);
    pos+=8;
    const source=start?previous:update,offset=start?start-1:pos;
    if(!count||offset+count>source.byteLength||written+count>size)
      throw Error("Invalid vocabulary update");
    out.set(source.subarray(offset,offset+count),written);
    written+=count;
    if(!start)pos+=count;
  }
  if(pos!==view.byteLength||written!==size)throw Error("Incomplete vocabulary update");
  return out;
}

// The acoustic projection has its own independent output for each new
// word. Only the statistical phrase scorer shares classes with older
// words. A class ID is never substituted into a transcript.
const groups={
  summit:"liberty",hint:"help",complete:"done",completed:"done",finished:"done",
  finish:"do",checks:"check",assistance:"help",wrong:"other",brakes:"engine",
  stopped:"holding",blocked:"missed",solo:"student",emergency:"problem",mayday:"help",
  slower:"slow",slowly:"slow",fast:"quick",walk:"talk",guide:"help",
  guidance:"help",split:"break",confused:"lost",taxiways:"taxiway",directions:"instructions",
  unfamiliar:"new",copied:"copy",advisories:"advisory",pad:"area",bay:"area",
  checklist:"check",transient:"ramp",hangars:"hangar",terminal:"ramp",laps:"pattern",
  landings:"landing",understood:"understand",misunderstood:"missed",received:"got",unicom:"traffic",
  denied:"missed",plane:"airplane",find:"see",eyes:"looking",parallel:"other",
  immediate:"now",leg:"base",circuit:"pattern",transmission:"call",headset:"radio",
  static:"problem",block:"stop",favoring:"use",stopping:"holding",cutting:"going",
  words:"part",readback:"copy",separate:"other",clearly:"good",assist:"help",
  vector:"heading",listening:"holding",receiving:"getting",training:"practice",instructor:"pilot",
  middle:"center",noise:"problem",who:"what",wont:"cannot",couldnt:"cannot",
  assigned:"cleared",altitudes:"altitude",letter:"code",instruction:"instructions",visually:"visual",
  reading:"calling",seeing:"looking",permission:"clearance",speak:"say",ask:"request",
  word:"part",finishing:"doing",returning:"coming",changing:"going",transmit:"call",
  write:"copy",comm:"radio",misread:"missed",different:"other",someone:"anybody",
  everything:"all",anyone:"anybody",hearing:"getting",never:"not",asking:"calling"
};
export function extendPhrases(words,language){
  const start=language.ids.length;
  if(start!==1280||language.ids[0]!==0||words.length<=start)throw Error("Phrase model mismatch");
  for(const word of words.slice(start)){
    const source=words.indexOf(groups[word]);
    if(source<=0||source>=start)throw Error("Unknown phrase class");
    language.ids.push(language.ids[source]);
  }
}

// Require acoustic evidence for each new word before allowing phrase
// probabilities to promote it. A peak anywhere in this pass keeps the
// whole word trace, including adjacent frames and repeated occurrences.
export function filterNovel(p,width){
  const start=1295;
  if(width<=start)return;
  const active=new Uint8Array(width-start);
  for(let frame=0;frame<p.length;frame+=width){
    for(let i=start;i<width;i++)if(p[frame+i]>=.67)active[i-start]=1;
  }
  for(let frame=0;frame<p.length;frame+=width){
    let dropped=0;
    for(let i=start;i<width;i++)if(!active[i-start])dropped+=p[frame+i];
    // Keep the original distribution if all its mass is ambiguous.
    if(!(dropped>0&&dropped<1-1e-6))continue;
    for(let i=start;i<width;i++)if(!active[i-start])p[frame+i]=0;
    const scale=1/(1-dropped);
    for(let i=0;i<width;i++)p[frame+i]*=scale;
  }
}

// The older classifier can hear a root word inside a longer one. Look
// for peaks within the same syllables, at most five 80 ms frames apart.
// This evidence is used only after decoding, never to rescore a call.
const roots=[
  ["unfamiliar","familiar",5],
  ["misunderstood","understand",5],
  ["misunderstood","understood",5],
  ["misread","miss",-3]
];
export function rootEvidence(words){
  const width=words.length;
  const pairs=roots.map(([word,root,n],i)=>[words.indexOf(word),words.indexOf(root),n,1<<i])
    .filter(([word,root])=>word>=1295&&root>0);
  return p=>{
    let flags=0;
    for(const [word,root,n,flag] of pairs){
      const step=n>0?width:-width;
      for(let j=0;j<p.length;j+=width){
        if(p[j+word]<.90)continue;
        for(let k=1;k<=Math.abs(n);k++){
          const f=j+k*step;
          if(f<0||f>=p.length)break;
          if(p[f+word]>.5)continue;
          if(p[f]+p[f+root]<.75)break;
          if(p[f+root]>.15&&p[f+root]<p[j+word]){
            flags|=flag;
            break;
          }
        }
      }
    }
    return flags;
  };
}
export function joinFragments(text,passes){
  if(!text||/\b(?:correction|disregard|negative)\b/.test(text))return text;
  let flags=0;
  for(const p of passes)flags|=p.roots||0;
  if(!flags)return text;
  const words=text.split(" ");
  for(let i=0;i<roots.length;i++){
    if(!(flags&(1<<i)))continue;
    const [full,root,n]=roots[i];
    const j=words.indexOf(full),k=words.indexOf(root);
    if(j<0||k<0||k-j!==Math.sign(n))continue;
    if(words.lastIndexOf(full)===j&&words.lastIndexOf(root)===k)words.splice(k,1);
  }
  return words.join(" ");
}
