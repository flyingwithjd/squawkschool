// Alternative whole utterances already found by the acoustic search.
// No aircraft list or expected answer enters the worker. Send these only
// for a live transmission. Drill and mic checks get the unaided result.
export function callBeams(words,passes){
  const candidates=new Map();
  for(let i=0;i<passes.length;i++){
    const beam=passes[i];
    for(const {key,total} of beam){
      if(total<beam[0].total*.008)break;
      if(!key)continue;
      let item=candidates.get(key);
      if(!item){
        item={text:Array.from(key,c=>words[c.charCodeAt(0)]).join(" "),scores:Array(passes.length).fill(0)};
        candidates.set(key,item);
      }
      item.scores[i]=total;
    }
  }
  return [...candidates.values()];
}

// The second output hears numbers and the phonetic alphabet independently
// of the word decoder. Index 0 is the CTC blank, 1..10 correspond to 0..9
// and 11..36 to A..Z. Every other token separates groups. Never remove
// repeated digits across a blank or pick a substring from a longer ID.
const symbols="?0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export function heardGroups(data,width){
  const codes=[],strength=[];
  let last=0;
  for(let start=0;start<data.length;start+=width){
    let top=0;
    for(let i=1;i<width;i++)if(data[start+i]>data[start+top])top=i;
    if(top){
      if(top!==last){
        codes.push(symbols[top]||".");
        strength.push(data[start+top]);
      }else if(data[start+top]>strength.at(-1))strength[strength.length-1]=data[start+top];
    }
    last=top;
  }
  return identifierRuns(codes.join(""),strength);
}
export function identifierRuns(code,confidence){
  const groups=[];
  for(const match of code.matchAll(/\d+[A-Z]+/g)){
    const id=match[0],start=match.index;
    if(id.length<3||id.length>6||/[A-Z]{3}$/.test(id))continue;
    const score=Math.min(...confidence.slice(start,start+id.length));
    groups.push({id,score});
  }
  return groups;
}

// A quiet second registration can disappear from every complete beam.
// Look for separate bursts of digit/letter evidence more than a second
// after a confident ending. Never emit any of the unrecognized words.
// Each frame is 80 ms. Work and storage are bounded by the last 3.6 s.
const alphabet=new Set(("zero one two three four five six seven eight nine niner "+
  "alpha bravo charlie delta echo foxtrot golf hotel india juliet kilo lima mike "+
  "november oscar papa quebec romeo sierra tango uniform victor whiskey xray yankee zulu").split(" "));
export function endEvidence(words){
  const ids=words.map((w,i)=>alphabet.has(w)?i:0).filter(Boolean);
  return data=>{
    const frames=[];
    for(let j=data.length-words.length,t=0;j>=0&&t<45;j-=words.length,t++){
      let label=0,peak=0,total=0;
      for(const id of ids){
        const p=data[j+id];
        total+=p;
        if(p>peak){label=id;peak=p;}
      }
      if(total>=.25)frames.push([t,words[label],peak,total]);
    }
    return unreadEnd(frames);
  };
}
export function unreadEnd(frames){
  let prior=0,bursts=0;
  for(const [offset,word,peak,total]of frames){
    if(peak>=.45)return offset>=16&&offset-prior>=3&&bursts>=2?word:"";
    if(total>=.25&&offset-prior>=3){prior=offset;bursts++;}
  }
  return "";
}
