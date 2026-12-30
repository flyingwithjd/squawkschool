// Real decoded audio vs unmonitored time, including both forms of the
// same callsign. Test slow repeats, custom registrations and both crews.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const executablePath=process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome");
const b=process.env.WEBKIT?await webkit.launch():await chromium.launch({executablePath,args:["--mute-audio"]});
const home=new URL("../radio-live/",process.env.RADIO_URL||"http://127.0.0.1:8765/radio/").href;
const errors=[];
try{
  const p=await b.newPage();
  p.on("pageerror",e=>errors.push(e.message));
  p.on("response",r=>{if(r.status()>=400)errors.push(r.url()+" "+r.status());});
  await p.addInitScript(()=>localStorage.setItem("sqs.access","1"));
  await p.goto(home);
  const results=await p.evaluate(async()=>{
    const {Flight}=await import("./flight.js");
    const {radioParts}=await import("./channel.js");
    const {decodeTake}=await import("./clip-time.js");
    const {transmissionSeconds,voiceSpeed}=await import("./airtime.js");
    const {prepareTransmission}=await import("../radio/js/recordings.js");
    const {spellString,buildCallsign}=await import("../radio/js/callsign.js");
    const c=new OfflineAudioContext(1,1,48000),signal=new AbortController().signal;
    const results=[];
    for(const seed of [7,3,1]){
      const w=new Flight({field:"KSQX",mission:"departure",wind:140,seed}).world;
      const custom=buildCallsign("N824XQ","Twin Star");
      for(const key of ["tower.holdHeading","ground.routeAC","departure.contact",
          "tr-cherokee.fromTower.enter","tr-cherokee.fromGround.bayExit","tr-cherokee.toTower.base",
          "tr-skylane8qv.fromTower.release","tr-mooney.fromTower.out","tr-cherokee.fromTower.roger","tower.released"]){
        const line=w.air.book.get(key),{role,voice,addressee}=line;
        const addresses=line.own?[custom.fullSpoken,w.cs.abbrevSpoken]:line.who?[null]:
          [addressee.tail,addressee.tail.slice(-3)].map(id=>"November "+spellString(id));
        for(const [i,address] of addresses.entries()){
          const speed=seed===1?1.1:seed===3?.8:1,slow=seed===7&&!!i;
          const q={...line,address,slow};
          const parts=radioParts(w.field,q);
          const predicted=transmissionSeconds(w,q,speed);
          if(!parts.id||!predicted||!!addressee&&parts.address&&!parts.prefix)throw Error([seed,key,voice,address,"no recording"].join(" "));
          const buf=await prepareTransmission(c,{
            role,controllerVoice:voice,speed:voiceSpeed(q,speed),recordingOnly:true,
            frequencyTake:{...parts,decode:decodeTake},text:q.text},signal);
          results.push({seed,voice,key,address,
            predicted,duration:buf.duration,diff:Math.abs(buf.duration-predicted)});
        }
      }
    }
    return results;
  });
  assert.deepEqual(errors,[]);
  results.sort((a,b)=>b.diff-a.diff);
  console.log(process.env.WEBKIT?"WebKit":"Chromium",results.length,"decoded calls. Largest difference",results[0]);
  // Encoder padding on even one callsign fragment exceeds this bound.
  for(const r of results){
    assert.ok(r.diff<.005,JSON.stringify(r));
    assert.ok(r.duration>1);
  }
}finally{await b.close();}
