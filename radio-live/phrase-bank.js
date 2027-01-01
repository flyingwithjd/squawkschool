// Scores for the exact input to the text model only. No transcript, pilot
// decision, simulator state or ATC reply is looked up here. Re-run the full
// flight evaluator with the actual call, including all numbers, every time.
const topics=["bay","radar","immediate","short","full","orbit","vectors","ready"];
const roles=["focus","look","landing","outbound","parking"];
export function readBank(bytes,model){
  const end=bytes.indexOf(10);
  if(end<0||end>200000)throw Error("Invalid phrase index");
  const {format,model:revision,dict,phrases}=JSON.parse(new TextDecoder().decode(bytes.subarray(0,end)));
  if(format!==1||revision!==model||!Array.isArray(dict)||dict.length>256||
     !dict.every(w=>typeof w==="string"&&/^[a-zA-Z]{1,24}$/.test(w))||
     !Array.isArray(phrases)||phrases.length*140!==bytes.length-end-1)throw Error("Unknown phrase bank");
  const index=new Map();
  for(let i=0;i<phrases.length;i++){
    const p=phrases[i];
    if(typeof p!=="string"||!p.trim()||p.length>490||/[^a-z ]/.test(p)||index.has(p))throw Error("Invalid phrase key");
    index.set(p,i*140);
  }
  const data=new DataView(bytes.buffer,bytes.byteOffset+end+1,bytes.length-end-1);
  return sentence=>{
    let pos=index.get(sentence);
    if(pos===undefined)return;
    const key=()=>dict[data.getUint8(pos++)];
    const score=()=>{const v=data.getFloat32(pos,true);pos+=4;return v;};
    const row=()=>({best:key(),score:score(),margin:score()});
    const result=row();
    result.next=key();
    result.replies={};
    for(const k of topics)result.replies[k]=row();
    for(const k of roles)result[k]=row();
    result.look.current=score();
    result.turn={best:key(),score:score(),current:score()};
    return result;
  };
}
// A missing, corrupt or stale file just uses the existing service. A candidate
// must be byte-identical to the pack paired with this version of the app.
export async function loadBank(info){
  if(!globalThis.crypto?.subtle)return;
  const timer=new AbortController();
  const stop=setTimeout(()=>timer.abort(),6500);
  try{
    const url=new URL("./"+info.file,import.meta.url);
    const res=await fetch(url,{signal:timer.signal,mode:"same-origin",credentials:"omit",cache:"force-cache",redirect:"error"});
    if(!res.ok)return;
    const bytes=new Uint8Array(await res.arrayBuffer());
    if(bytes.length!==info.size)return;
    const hash=new Uint8Array(await crypto.subtle.digest("SHA-256",bytes));
    if(Array.from(hash,v=>v.toString(16).padStart(2,"0")).join("")!==info.digest)return;
    return readBank(bytes,info.model);
  }catch{return;}finally{clearTimeout(stop);}
}
