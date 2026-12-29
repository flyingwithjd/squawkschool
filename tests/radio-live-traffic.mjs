// Use the recording lengths, not a word-count estimate. The original
// Bonanza readback timed out while the *controller* recording was playing.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {pilot} from "./radio-live-driver.mjs";
import {takeFor} from "../radio-live/channel.js";

const cache=new Map();
function length(w,q){
  const file=takeFor(w.field,q.key);
  if(!cache.has(file)){
    const bytes=readFileSync(new URL("../radio/audio/"+file+".mp3",import.meta.url));
    let i=bytes.indexOf("Info");
    if(i<0)i=bytes.indexOf("Xing");
    assert.ok(i>=0,file);
    // All traffic takes are 24 kHz MPEG-2 layer III, 576 samples per
    // frame. Include the receiver's tail before the next mic opens.
    cache.set(file,bytes.readUInt32BE(i+8)*.024+.09);
  }
  return cache.get(file);
}
const answer={askRunup:"needRunup",north:"northRead",south:"southRead",
  wind0:"trafficThanks",wind1:"trafficThanks",wind2:"trafficThanks"};
let sessions=0,checked=0,crossings=0,furthest=0,nearestRelease=Infinity,signoffs=0;
function listen(seed,mission,rate,seconds){
  const s=pilot({field:"KSQM",mission,seed},1);
  const {w,air,heard}=s;
  air.duration=q=>length(w,q)/rate;
  const take=air.take.bind(air);
  air.take=()=>{
    const q=take();
    if(q?.key.endsWith(".toTower.overhead")){
      const a=w.planes.get(q.who.id);
      assert.equal(a.phase,"overhead");
      assert.equal(a.p.ft,2500);
      furthest=Math.max(furthest,Math.hypot(a.p.u,a.p.v-w.frame.center)/90);
    }
    if(q&&/\.(?:from|to)Tower\.out$/.test(q.key)){
      const a=w.planes.get(q.target||q.who.id),d=Math.hypot(a.p.u,a.p.v-w.frame.center)/90;
      assert.ok(d>4.5&&w.frame.relative(a.p).z<0,q.key+" at "+d+" NM");
      nearestRelease=Math.min(nearestRelease,d);
      if(q.target)signoffs++;
    }
    return q;
  };
  s.advance(seconds);
  const ids=heard.map(q=>q.instruction??q.key);
  for(const [i,key] of ids.entries()){
    const m=/^(tr-\w+)\.from(\w+)\.(\w+)$/.exec(key);
    const at=heard[i].time;
    if(!m||m[3]==="roger"||at>seconds-34)continue;
    const [,id,station,call]=m;
    const hint=[seed,mission,rate,Math.round(at),key].join(" ");
    assert.equal(ids[i+1],id+".to"+station+"."+(answer[call]??call),hint);
    assert.ok(heard[i+1].time-at<=air.duration(heard[i])+2,hint);
    checked++;
    if(call!=="enter"||at>seconds-160)continue;
    const later=ids.slice(i+1).filter(q=>q.startsWith(id+".")).slice(0,5);
    assert.deepEqual(later,["toTower.enter","toTower.overhead","fromTower.roger","fromTower.out","toTower.out"].map(q=>id+"."+q),hint);
    crossings++;
  }
  if(seed===32&&mission==="vectors"){
    const i=ids.indexOf("tr-bonanza.fromTower.enter");
    assert.ok(i>=0&&heard[i].time<60);
    assert.match(heard[i+1].text,/at or above two thousand five hundred, report midfield, Bonanza Eight Eight Bravo/i);
  }
  sessions++;
}
const seeds=new Set([32,...Array.from({length:Number(process.env.SEEDS||7)},(_,i)=>i)]);
for(const rate of [.8,.9,1,1.1])for(const mission of ["pattern","vectors"])for(const seed of seeds)
  listen(seed,mission,rate,Number(process.env.DUR||1200));
assert.ok(checked>0&&crossings>0&&signoffs>0);
assert.ok(furthest<.6,"Delayed midpoint report at "+furthest+" NM");
console.log({sessions,checked,crossings,furthestReportNM:furthest,signoffs,nearestReleaseNM:nearestRelease});
