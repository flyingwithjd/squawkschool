// Squawk School pilot speech. No scenario, transcript hints or expected answers enter this worker.
import * as ort from './ort.wasm.bundle.min.mjs';
import {rankWords} from './ctc.mjs?v=10';
import {callBeams,heardGroups,endEvidence} from './call-beams.mjs?v=3';
import {recognizeP8,runwayRetry} from './phrases.mjs?v=3';
import {extendHead,extendPhrases,filterNovel,rootEvidence,joinFragments} from './vocabulary.mjs?v=2';
import {speechWindow,limitFloor} from './signal.mjs?v=2';
import {tuneSpeech} from './tuning.mjs?v=1';
import {extendSpeechGraph,priorSize,modelSize,restartEvidence,linksIDs} from './restart.mjs?v=1';
import {modelStore,files,modelURL,downloadSize} from "../../js/pilot-pack.mjs?pack=16";
ort.env.wasm.numThreads=1;
const store=modelStore();
let saved=true;
let downloaded=0;
// Two tabs can start setup together. Acquire a file-specific lock before
// checking storage so the second one can use the first verified download.
function unpack(file,cachedOnly,target){
  const read=()=>readFile(file,cachedOnly,target);
  if(!navigator.locks)return read();
  return navigator.locks.request("sqs-pilot:"+file,read);
}
async function readFile(file,cachedOnly,target){
  const {size,sha256}=files[file];
  const url=modelURL(file);
  const cache=await store;
  const cached=await cache.read(url);
  if(!cached&&cachedOnly)throw Error("Model no longer cached");
  let bytes,offset=0,last=-1;
  function progress(count){
    downloaded+=count;
    const percent=Math.floor(100*downloaded/downloadSize);
    if(percent!==last)postMessage({progress:percent});
    last=percent;
  }
  if(cached instanceof Uint8Array){
    bytes=cached;
    offset=cached.length;
    if(offset===size)progress(size);
  }else{
    const response=cached||await get(file,'no-store');
    const reader=response.body.getReader();
    bytes=new Uint8Array(size);
    for(;;){
      const {done,value}=await reader.read();
      if(done)break;
      if(offset+value.length>size){
        await reader.cancel();
        await cache.forget(url);
        throw Error("Invalid model size");
      }
      bytes.set(value,offset);
      offset+=value.length;
      progress(value.length);
    }
  }
  const digest=await crypto.subtle.digest("SHA-256",bytes);
  const actual=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
  if(offset!==size || actual!==sha256){
    await cache.forget(url);
    throw Error("Model download incomplete");
  }
  if(!cached&&!await cache.save(url,bytes))saved=false;
  if(file==="mel.bin")return bytes;
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
  if(!target)return new Uint8Array(await new Response(stream).arrayBuffer());

  // Stream the larger encoder into the final allocation. Avoid a second
  // full-size model buffer on phones while extending the word projection.
  const decoded=stream.getReader();
  let pos=0;
  for(;;){
    const {done,value}=await decoded.read();
    if(done)break;
    target.set(value,pos);
    pos+=value.length;
  }
  if(pos!==target.length)throw Error('Encoder length mismatch');
  return target;
}
let engine, words, context, language, window400, filters, fragments, checkEnd, checkRestart;

// Match the 16 kHz, 25 ms Hann window and 10 ms hop used in training.
const cos=[],sin=[],rev=[];
for(let i=0;i<512;i++){
  cos.push(Math.cos(i*Math.PI/256));
  sin.push(-Math.sin(i*Math.PI/256));
  let r=0;
  for(let j=0;j<9;j++)r=(r<<1)|((i>>j)&1);
  rev.push(r);
}
function features(samples){
  const frames=Math.floor(samples.length/160);
  const data=new Float32Array(80*frames);
  const re=new Float64Array(512), im=new Float64Array(512);
  for(let t=0;t<frames;t++){
    re.fill(0);im.fill(0);
    for(let j=0;j<400;j++){
      const i=t*160-200+j;
      if(i>=0 && i<samples.length)re[rev[j]]=(samples[i]-.97*(samples[i-1]||0))*window400[j];
    }
    for(let half=1;half<512;half*=2){
      const step=256/half;
      for(let base=0;base<512;base+=2*half){
        for(let k=0;k<half;k++){
          const p=base+k,q=p+half,m=k*step;
          const r=cos[m]*re[q]-sin[m]*im[q],s=sin[m]*re[q]+cos[m]*im[q];
          re[q]=re[p]-r;im[q]=im[p]-s;re[p]+=r;im[p]+=s;
        }
      }
    }
    for(let i=0;i<=256;i++)re[i]=re[i]**2+im[i]**2;
    for(let i=0;i<80;i++){
      let e=2**-24;
      for(const [k,w] of filters[i])e+=w*re[k];
      data[i*frames+t]=Math.log(e);
    }
  }
  const work=new Float32Array(frames);
  for(let i=0;i<80;i++){
    const start=i*frames,end=start+frames;
    limitFloor(data,start,work);
    let mean=0,ss=0;
    for(let k=start;k<end;k++)mean+=data[k];
    mean/=frames;
    for(let k=start;k<end;k++)ss+=(data[k]-mean)**2;
    const sd=Math.sqrt(ss/(frames-1))+1e-5;
    for(let k=start;k<end;k++)data[k]=(data[k]-mean)/sd;
  }
  return new ort.Tensor('float32',data,[1,80,frames]);
}
async function get(file,cache='force-cache'){
  const res=await fetch(new URL(file,import.meta.url),{cache});
  if(!res.ok)throw Error('Download failed');
  return res;
}
async function init(cachedOnly){
  const mel=new Float32Array((await unpack('mel.bin',false)).buffer);
  window400=mel.slice(0,400);
  filters=Array.from({length:80},(_,j)=>{
    const row=[];
    for(let k=0;k<=256;k++){
      const w=mel[400+257*j+k];if(w)row.push([k,w]);
    }
    return row;
  });
  ort.env.wasm.wasmBinary=await unpack('runtime.bin',cachedOnly);
  const bytes=new Uint8Array(modelSize);
  await unpack('pilot.bin',cachedOnly,bytes.subarray(0,68446507));

  // Keep the verified P9 weights. Install the new word and identifier
  // projections as a patch. The graph length also changes in its header.
  const patch=extendHead(await unpack('head-v9.bin',false),await unpack('words-v10.bin',false));
  tuneSpeech(patch,await unpack('speech-v13.bin',false));
  const headerSize=32, headOffset=67207444;
  const headerStart=4+new DataView(patch.buffer).getUint32(0,true);
  if(patch.length-headerStart-headerSize!==priorSize-headOffset)throw Error('Model mismatch');
  ({words,context}=JSON.parse(new TextDecoder().decode(patch.subarray(4,headerStart))));
  if(words.length!==1375 || words[0]!=='' ||
     context.ids.length!==words.length || context.protected.length!==words.length){
    throw Error('Vocabulary mismatch');
  }
  // Reuse the P8 phrase download. Its digest and the vocabulary are
  // both pinned to this version of the worker.
  const packed=await unpack('phrases-v8.bin',false);
  language=JSON.parse(new TextDecoder().decode(packed));
  extendPhrases(words,language);
  fragments=rootEvidence(words);
  checkEnd=endEvidence(words);
  checkRestart=restartEvidence(words);
  // A multiplier or decimal separator can change the value even if all
  // spoken digits agree. Protect those words in timing disputes too.
  for(const word of ['hundred','thousand','point','decimal','correction','crossing','holding','wait','takeoff','landing']){
    const id=words.indexOf(word);
    if(id>0)context.protected[id]=true;
  }
  bytes.set(patch.subarray(headerStart,headerStart+headerSize));
  bytes.set(patch.subarray(headerStart+headerSize),headOffset);
  extendSpeechGraph(bytes,await unpack('restart-v16.bin',false));
  engine=await ort.InferenceSession.create(bytes,{executionProviders:['wasm'],graphOptimizationLevel:'all'});
}
function finish(passes,contextual){
  const result=recognizeP8(words,context,language,passes);
  result.text=joinFragments(result.text,passes);
  result.alternatives=[...new Set(result.alternatives.map(s=>joinFragments(s,passes)))].filter(s=>s!==result.text);
  // Drills and the microphone check get the unaided transcript. Keep
  // both sources of identity evidence on the device during live PTT.
  if(contextual){
    result.beams=callBeams(words,passes);
    result.groups=passes.map(pass=>pass.groups);
    result.endings=passes.map(pass=>pass.ending);
  }
  return result;
}
async function decode(pcm,contextual){
  const speech=speechWindow(pcm);
  if(!speech)return {text:'',confidence:0};
  const start=performance.now();
  const cache=new Map();
  // Preserve both readings of the same audio when the two acoustic
  // scores fire. No timing is sent through the encoder more than once.
  async function read(offset,original){
    if(!cache.has(offset)){
      const pcm=offset?new Float32Array(speech.length+offset):speech;
      if(offset)pcm.set(speech,offset);
      cache.set(offset,await listen(pcm,contextual));
    }
    const pass=cache.get(offset);
    return original&&pass.original||pass;
  }
  async function collect(original){
    // The encoder steps by 80 ms. A half-step of leading silence lets
    // short syllables land in different frames. Limit work on phones.
    const first=await read(0,original);
    if(first[0].total>=.90 || performance.now()-start>1200 || speech.length>12*16000)return [first];
    const second=await read(640,original);
    const passes=[first,second];
    if(first[0].key!==second[0].key&&speech.length<=8*16000&&performance.now()-start<800){
      passes.push(await read(960,original));
      if(performance.now()-start<800&&runwayRetry(words,passes))passes.push(await read(320,original));
    }
    return passes;
  }
  const passes=await collect(false);
  const proposed=finish(passes,contextual);
  if(!passes.some(p=>p.original)||linksIDs(proposed.text))return proposed;
  return finish(await collect(true),contextual);
}
async function listen(pcm,contextual){
  const audio_signal=features(pcm);
  const length=new ort.Tensor('int64',BigInt64Array.of(BigInt(audio_signal.dims[2])),[1]);
  const out=await engine.run({audio_signal,length});
  const p=out[engine.outputNames[0]];
  if(p.dims[2]!==words.length)throw Error('Vocabulary mismatch');
  const plain=checkRestart(p.data,out.restart.data);
  const symbols=out[engine.outputNames[1]];
  const groups=heardGroups(symbols.data,symbols.dims[2]);
  function rank(data){
    filterNovel(data,words.length);
    const reading=rankWords(data,words.length,24,.0003);
    reading.roots=fragments(data);
    if(contextual)reading.ending=checkEnd(data);
    reading.groups=groups;
    return reading;
  }
  const ranked=rank(p.data);
  if(plain)ranked.original=rank(plain);
  return ranked;
}
self.onmessage=async({data})=>{
  try{
    if(data.init){await init(data.cachedOnly);postMessage({ready:true,saved});return}
    postMessage({id:data.id,...await decode(data.pcm,!!data.contextual)});
  }catch{postMessage({id:data.id,error:true})}
};
