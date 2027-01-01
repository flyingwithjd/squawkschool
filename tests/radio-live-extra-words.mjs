// Compare the reconstructed, unpacked P10 classifier to the direct training
// export. Keep the full duplicate model out of the published assets.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {gunzipSync} from "node:zlib";
import {extendHead,extendPhrases,filterNovel,rootEvidence,joinFragments} from "../radio/asr/p1/vocabulary.mjs";
import {files,modelURL} from "../radio/js/pilot-pack.mjs";
import {tuneSpeech} from "../radio/asr/p1/tuning.mjs";
import {extendSpeechGraph,modelSize,priorSize,restartEvidence,linksIDs} from "../radio/asr/p1/restart.mjs";
const hash=b=>createHash("sha256").update(b).digest("hex");
const asset=name=>{
  const spec=files[name];
  const url=new URL(modelURL(name));
  assert.equal(url.searchParams.get("rev"),spec.sha256);
  const bytes=readFileSync(url);
  assert.equal(bytes.length,spec.size);
  assert.equal(hash(bytes),spec.sha256);
  return gunzipSync(bytes);
};
const headDigest="02187958cd3dcf55dd6c10357abb096607937dfe6b42875b0cb8160db2c7681d";
const older=asset("head-v9.bin"),update=asset("words-v10.bin");
const origHash=hash(older);
const head=Buffer.from(extendHead(older,update));
assert.equal(hash(head),headDigest);
assert.equal(hash(older),origHash);
assert.equal(hash(extendHead(older,Buffer.concat([Buffer.alloc(7),update]).subarray(7))),headDigest);
const vocab=b=>JSON.parse(b.subarray(4,4+b.readUInt32LE(0)));
{
  const delta=asset("speech-v13.bin");
  const padded=Buffer.concat([Buffer.alloc(3),delta]).subarray(3);
  const revised=tuneSpeech(Buffer.from(head),padded);
  assert.equal(hash(revised),"cdf07b984aec4273df6a1e6903d15632bfe5c603ee872007c12deed103bf1dda");
  const {words}=vocab(head);
  // The P16 update reuses every P13 tensor and runs in the same session.
  // Check the exact final ONNX file against the independent training export.
  const graph=Buffer.alloc(modelSize),pilot=readFileSync(new URL(modelURL("pilot.bin")));
  assert.equal(hash(pilot),files["pilot.bin"].sha256);
  graph.set(gunzipSync(pilot));
  const start=4+revised.readUInt32LE(0);
  graph.set(revised.subarray(start,start+32));
  graph.set(revised.subarray(start+32),67207444);
  assert.equal(hash(graph.subarray(0,priorSize)),"6de78f3178aaa654d234562c3740b562f364c9da3eb8c82f7082b155a53b0c05");
  const more=asset("restart-v16.bin");
  assert.throws(()=>extendSpeechGraph(graph.subarray(1),more),/mismatch/i);
  assert.throws(()=>extendSpeechGraph(graph,more.subarray(0,-1)),/mismatch/i);
  for(const k of [0,4,8,12,16,20]){
    const bad=Buffer.from(more);
    bad[k]^=1;
    assert.throws(()=>extendSpeechGraph(graph,bad),/mismatch/i);
  }
  extendSpeechGraph(graph,Buffer.concat([Buffer.alloc(2),more]).subarray(2));
  assert.equal(hash(graph),"15d47c6d198a6bdcac20f159b4714316bb9f8e770020b52e9b9cc0bdf7b73546");
  assert.throws(()=>extendSpeechGraph(graph,more),/mismatch/i);
  const adjust=restartEvidence(words),width=words.length;
  const run=(letter,digit,a,b)=>{
    const p=new Float32Array(width*32),change=new Float32Array(64);
    for(let t=0;t<32;t++)p[t*width]=1;
    const hear=(t,w,v)=>{p[t*width+words.indexOf(w)]=v;p[t*width]-=v};
    if(letter)hear(4,letter,.90);
    if(digit)hear(27,digit,.95);
    if(a){hear(a,"i",.10);change[a*2]=4}
    if(b){hear(b,"mean",.08);change[b*2+1]=4}
    const prev=p.slice();
    const plain=adjust(p,change);
    if(!letter||!digit||!a||!b||a>b||b-a>11){
      assert.deepEqual(p,prev);
      assert.equal(plain,undefined);
    }
    else{
      assert.deepEqual(plain,prev);
      assert.ok(p[a*width+words.indexOf("i")]>.8);
      assert.ok(p[b*width+words.indexOf("mean")]>.8);
      assert.deepEqual(p.slice(0,7*width),prev.slice(0,7*width));
      assert.deepEqual(p.slice(24*width),prev.slice(24*width));
    }
  };
  run("tango","nine",11,15);
  run("tango","nine",11,0);
  run("tango","nine",0,15);
  run("tango","nine",15,11);
  run("tango","nine",7,20);
  run(null,"nine",11,15);
  run("tango",null,11,15);
  for(const call of [
    "skyhawk nine four one four tango sorry i mean november nine four eight four tango",
    "cleared to land runway one four left november one two papa i mean skyhawk five six three golf yankee",
    "cessna seven three romeo ah sorry i mean seven two romeo"
  ])assert.ok(linksIDs(call),call);
  for(const call of [
    "skyhawk five three delta did you mean november seven two delta",
    "skyhawk six zero papa i mean north ready to taxi runway three two",
    "i mean skyhawk two sierra papa",
    "skyhawk six zero papa i mean aircraft ahead on runway three two",
    "tango i mean november tango two"
  ])assert.ok(!linksIDs(call),call);
  const rows=[words.indexOf("double"),words.indexOf("triple")];
  // Reverting only those two columns and biases must restore P10 exactly.
  for(const id of rows){
    for(let i=0;i<=256;i++){
      const offset=i===256?2639267+4*id:1231243+4*(i*words.length+id);
      head.copy(revised,offset,offset,offset+4);
    }
  }
  assert.equal(hash(revised),headDigest);
  for(const length of [0,20,delta.length-1])assert.throws(()=>tuneSpeech(head,delta.subarray(0,length)),/mismatch/i);
  for(const offset of [0,4,6,8,12,16,20,22,1052]){
    const malformed=Buffer.from(delta);
    malformed[offset]^=1;
    assert.throws(()=>tuneSpeech(head,malformed),/mismatch/i);
    assert.equal(hash(head),headDigest);
  }
  assert.throws(()=>tuneSpeech(head.subarray(1),delta),/mismatch/i);
}
const previous=vocab(older);
const {words,context}=vocab(head);
const language=JSON.parse(asset("phrases-v8.bin"));
assert.equal(words.length,1375);
assert.equal(new Set(words).size,words.length);
assert.deepEqual(words.slice(0,-80),previous.words);
assert.deepEqual(context.ids.slice(0,-80),previous.context.ids);
assert.deepEqual(context.protected.slice(0,-80),previous.context.protected);
assert.equal(head.length-4-head.readUInt32LE(0)-32,70029887-67207444);
extendPhrases(words,language);
assert.equal(language.ids.length,words.length);
for(const w of "split slower directions unfamiliar guidance advisories laps unicom".split(" ")){
  assert.ok(words.indexOf(w)>=1295,w);
}
for(const w of "never wont couldnt denied permission unfamiliar misunderstood misread assigned".split(" ")){
  assert.ok(context.protected[words.indexOf(w)],w);
}
for(const n of [0,7,8,12,16,update.length-1]){
  assert.throws(()=>extendHead(older,update.subarray(0,n)),/vocabulary/i);
}
for(const [pos,n] of [[0,0],[4,0xffffffff],[8,0xffffffff],[12,0],[12,0xffffffff]]){
  const bad=Buffer.from(update);
  bad.writeUInt32LE(n,pos);
  assert.throws(()=>extendHead(older,bad),/vocabulary/i);
}
assert.throws(()=>extendHead(older,Buffer.concat([update,Buffer.alloc(1)])),/vocabulary/i);
assert.throws(()=>extendHead(older.subarray(1),update),/vocabulary/i);
{
  const width=words.length;
  const p=new Float32Array(width*3);
  const x=words.indexOf("laps"),y=words.indexOf("unfamiliar");
  p[0]=.3;p[x]=.7;
  p[width]=.4;p[width+x]=.15;p[width+y]=.45;
  p[width*2+y]=.5;p[width*2+y+1]=.5;
  filterNovel(p,width);
  assert.equal(p[width+y],0);
  assert.ok(Math.abs(p[width+x]-.15/.55)<1e-6);
  assert.equal(p[width*2+y],.5);
  for(let i=0;i<3;i++)assert.ok(Math.abs(p.slice(i*width,(i+1)*width).reduce((x,y)=>x+y,0)-1)<1e-6);
}
{
  const evidence=rootEvidence(words),width=words.length;
  function read(full,stem,frames,prob=.98,middle=""){
    const p=new Float32Array(width*10);
    for(let j=0;j<p.length;j+=width)p[j]=1;
    function peak(frame,word,level){
      assert.ok(words.indexOf(word)>0);
      p[frame*width+words.indexOf(word)]=level;
      p[frame*width]=1-level;
    }
    peak(3,full,prob);
    peak(3+frames,stem,.82);
    if(middle)peak(4,middle,.86);
    const before=p.slice();
    const roots=evidence(p);
    assert.deepEqual(before,p);
    return [{roots}];
  }
  const phrase="were unfamiliar familiar with these taxiways";
  const proof=read("unfamiliar","familiar",4);
  assert.equal(joinFragments(phrase,proof),"were unfamiliar with these taxiways");
  for(const other of [[],read("unfamiliar","familiar",6),read("unfamiliar","familiar",3,.6),
      read("unfamiliar","familiar",4,.97,"not"),read("misread","miss",-2)]){
    assert.equal(joinFragments(phrase,other),phrase);
  }
  for(const s of ["were familiar with the airport","unfamiliar correction familiar",
      "negative unfamiliar familiar","unfamiliar familiar familiar","familiar unfamiliar","we are not familiar"]){
    assert.equal(joinFragments(s,proof),s);
  }
  assert.equal(joinFragments("i miss misread that",read("misread","miss",-2)),"i misread that");
  assert.equal(joinFragments("i misunderstood understand",read("misunderstood","understand",3)),"i misunderstood");
}
console.log("Verified the P16 speech graph, paired correction evidence, vocabulary and malformed inputs.");
