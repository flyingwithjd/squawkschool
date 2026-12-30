// Squawk School pilot speech. No scenario, transcript hints or expected answers enter this worker.
import * as ort from './ort.wasm.bundle.min.mjs';
import {rankWords} from './ctc.mjs?v=10';
import {recognizeP8,runwayRetry} from './phrases.mjs?v=2';
import {stationEvidence,restoreStation} from './station.mjs?v=2';
import {speechWindow} from './signal.mjs?v=1';
ort.env.wasm.numThreads=1;
const files={
  "phrases-v8.bin": {"size": 351542, "sha256": "376d6f8b9fa8de15cd3635a2eb70f6047acb4fc131fbd36ab4af1a25c8a65733"},
  "head-v7.bin": {"size": 2206506, "sha256": "6541a794d7ae47026c0a8fa943b8a876876f3835e473753fce3c9a371ba1cb95"},
  "pilot.bin": {"size": 51919801, "sha256": "72b99ae941eeff8d1e872a215116eccdc0928227addd3443a9264f4cd7a51401"},
  "runtime.bin": {"size": 3086571, "sha256": "23948dae70173a7697c121249f4ebd05af83025a8775d3c294108136f144553f"}
};
const downloadSize=Object.values(files).reduce((sum,file)=>sum+file.size,0);
let downloaded=0;
async function unpack(file,cachedOnly,target){
  const {size,sha256}=files[file];
  const url=new URL(file,import.meta.url).href+(file==='head-v7.bin'||file==='phrases-v8.bin'?'?rev='+sha256:'');
  let cache,res;
  // Only versioned model assets enter this cache. Recognition never writes audio.
  try{cache=await caches.open("sqs-pilot-p1");res=await cache.match(url)}catch{}
  const fromCache=!!res;
  if(!res && cachedOnly)throw Error("Model no longer cached");
  if(!res)res=await get(file,'no-store');
  const reader=res.body.getReader(), bytes=new Uint8Array(size);
  let offset=0,last=-1;
  for(;;){
    const {done,value}=await reader.read();
    if(done)break;
    if(offset+value.length>size){
      await cache?.delete(url);
      throw Error("Invalid model size");
    }
    bytes.set(value,offset);offset+=value.length;
    downloaded+=value.length;
    const progress=Math.floor(100*downloaded/downloadSize);
    if(progress!==last)postMessage({progress});
    last=progress;
  }
  const digest=await crypto.subtle.digest("SHA-256",bytes);
  const actual=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
  if(offset!==size || actual!==sha256){
    await cache?.delete(url);
    throw Error("Model download incomplete");
  }
  if(!fromCache && cache)try{await cache.put(url,new Response(bytes))}catch{}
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
let engine, words, context, language, window400, filters;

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
  for(let i=0;i<80;i++){
    const start=i*frames,end=start+frames;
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
  const mel=new Float32Array(await (await get('mel.bin')).arrayBuffer());
  window400=mel.slice(0,400);
  filters=Array.from({length:80},(_,j)=>{
    const row=[];
    for(let k=0;k<=256;k++){
      const w=mel[400+257*j+k];if(w)row.push([k,w]);
    }
    return row;
  });
  ort.env.wasm.wasmBinary=await unpack('runtime.bin',cachedOnly);
  const modelSize=69516655;
  const bytes=new Uint8Array(modelSize);
  await unpack('pilot.bin',cachedOnly,bytes.subarray(0,68446507));

  // The vocabulary and the corresponding classifier share one verified
  // digest and cache key. The wider vocabulary changes the ONNX graph
  // length in its header. Everything between the header and head is P1.
  const patch=await unpack('head-v7.bin',false);
  const headerSize=32, headOffset=67207444;
  const headerStart=4+new DataView(patch.buffer).getUint32(0,true);
  if(patch.length-headerStart-headerSize!==modelSize-headOffset)throw Error('Model mismatch');
  ({words,context}=JSON.parse(new TextDecoder().decode(patch.subarray(4,headerStart))));
  if(words.length!==1280 || words[0]!=='' ||
     context.ids.length!==words.length || context.protected.length!==words.length){
    throw Error('Vocabulary mismatch');
  }
  // Existing installations fetch only the new phrase model. Its digest
  // and the vocabulary are pinned to this version of the worker.
  const packed=await unpack('phrases-v8.bin',false);
  language=JSON.parse(new TextDecoder().decode(packed));
  if(language.ids.length!==words.length || language.ids[0]!==0)throw Error('Phrase model mismatch');
  // A multiplier or decimal separator can change the value even if all
  // spoken digits agree. Protect those words in timing disputes too.
  for(const word of ['hundred','thousand','point','decimal','correction','crossing','holding','wait','takeoff','landing']){
    const id=words.indexOf(word);
    if(id>0)context.protected[id]=true;
  }
  bytes.set(patch.subarray(headerStart,headerStart+headerSize));
  bytes.set(patch.subarray(headerStart+headerSize),headOffset);
  engine=await ort.InferenceSession.create(bytes,{executionProviders:['wasm'],graphOptimizationLevel:'all'});
}
function finish(passes){
  const reading=recognizeP8(words,context,language,passes);
  return restoreStation(reading,passes.map(beam=>beam.address));
}
async function decode(pcm){
  const speech=speechWindow(pcm);
  if(!speech)return {text:'',confidence:0};
  const start=performance.now();
  const firstPass=await listen(speech);
  // The encoder steps by 80 ms. A half-step of leading silence lets short
  // syllables land in different frames. Reuse the same model and cap work
  // on slow devices and long calls. No extra microphone access.
  if(firstPass[0].total>=.90 || performance.now()-start>1200 || speech.length>12*16000){
    return finish([firstPass]);
  }
  function shifted(offset){
    const pcm=new Float32Array(speech.length+offset);
    pcm.set(speech,offset);
    return listen(pcm);
  }
  const second=await shifted(640);
  // A final 60 ms offset is useful only on short, disputed calls. Keep
  // the original two-pass budget on slower phones and long recordings.
  const disputed=firstPass[0].key!==second[0].key;
  const third=disputed && speech.length<=8*16000 && performance.now()-start<800
    ? await shifted(960) : undefined;
  const passes=third?[firstPass,second,third]:[firstPass,second];
  if(third && performance.now()-start<800 && runwayRetry(words,passes)){
    passes.push(await shifted(320));
  }
  return finish(passes);
}
async function listen(pcm){
  const audio_signal=features(pcm);
  const length=new ort.Tensor('int64',BigInt64Array.of(BigInt(audio_signal.dims[2])),[1]);
  const out=await engine.run({audio_signal,length});
  const p=out[engine.outputNames[0]];
  if(p.dims[2]!==words.length)throw Error('Vocabulary mismatch');
  const beam=rankWords(p.data,words.length,24,.0003);
  beam.address=stationEvidence(p.data,words);
  return beam;
}
self.onmessage=async({data})=>{
  try{
    if(data.init){await init(data.cachedOnly);postMessage({ready:true});return}
    postMessage({id:data.id,...await decode(data.pcm)});
  }catch{postMessage({id:data.id,error:true})}
};
