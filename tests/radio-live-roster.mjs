import assert from "node:assert/strict";
import {validTail,VALID_LETTERS,spellString,buildCallsign,radioPrefixes,canAbbreviate} from "../radio/js/callsign.js";
import {slots,tails,jetVoices} from "../radio-live/cast.js";
import {makeCast,assignFlight} from "../radio-live/roster.js";
import {practiceDeck,readWords,checkReading} from "../radio-live/phonetics.js";
import {Flight} from "../radio-live/flight.js";
import {frequencyFields} from "../radio-live/fields.js";
import {ends,operatingField,forecasts,inUse} from "../radio-live/runways.js";
import {flightBook} from "../radio-live/runway-lines.js";
import {castBook,voiceAddress,pilotTrack,reportTake} from "../radio-live/crew.js";
import {crewMs,exampleTakes,wholeCalls} from "../radio-live/crew-takes.js";
import {continuous} from "../radio-live/crew.js";
import {exampleParts} from "../radio-live/example.js";
import {createHash} from "node:crypto";
import {pilotIDs} from "../radio-live/contacts.js";
import {airlines,airlineLines} from "../radio-live/airline-lines.js";
import {airlineTakes} from "../radio-live/airline-takes.js";
import {radioParts} from "../radio-live/channel.js";
import {transmissionSeconds,voiceSpeed} from "../radio-live/airtime.js";
import {audioFile} from "../radio/js/voice-pack.js";
import {recordedWeather} from "../radio-live/weather.js";
import {readFileSync,existsSync,statSync} from "node:fs";

const count=Object.values(slots).map(s=>s.split(" ").length).reduce((a,b)=>a+b);
let seed=601442;
const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
assert.equal(tails.length,40);
const formats={};
for(const id of tails){
  const mask=id.replace(/[0-9]/g,"#").replace(/[A-Z]/g,"A");
  formats[mask]=(formats[mask]||0)+1;
}
assert.deepEqual(formats,{"###AA":12,"####A":16,"#####":6,"##AA":3,"###A":2,"####":1});
for(const old of ["575Y","172SP","816CM","506JL","12345"]){
  assert(!tails.includes(old));
  const prefs={rotate:false,tail:"N"+old};
  const next=makeCast(prefs,{bag:[old,"172SP","575Y","unrecorded"],student:"9484T"},rng);
  assert(tails.includes(next.tail.slice(1)));
  assert.notEqual(next.tail,"N9484T");
  assert.equal(next.history.bag.length,tails.length-1);
}
for(const t of tails.filter(x=>/^\d{3}[A-Z]{2}$/.test(x))){
  for(const prefix of ["","N"])assert.equal(checkReading(t,{text:readWords(prefix+t)},"","mic").result,"right");
  assert.equal(checkReading(t,{text:readWords("N172SP")},"","mic").result,"retry");
}
assert.equal(new Set(tails).size,tails.length);
for(const char of VALID_LETTERS+"0123456789")assert(tails.some(s=>s.includes(char)),char);
for(const body of tails){
  assert(validTail(body));
  assert(canAbbreviate({body,shortChars:body.slice(-3)},tails.filter(t=>t!==body).map(call=>({call}))));
}
for(let round=0;round<100;round++){
  const draw=practiceDeck("letters",rng),used=new Set();
  for(let i=0;i<9;i++){
    const word=draw();
    assert.equal(checkReading(word,{text:readWords(word)},"","letters").result,"right");
    assert.equal(checkReading(word,{text:"give me a hint"},"","letters").result,"hint");
    for(const ch of word)used.add(ch);
  }
  assert.equal(used.size,26);
}
let last={},seen=new Set(),pairs=new Set(),jetPairs=new Set();
for(let i=1;i<=3200;i++){
  const {tail,cast,history}=makeCast({},last,rng);
  const used=Object.values(cast.ids);
  assert.equal(new Set(used).size,count);
  assert.equal(used.length,count);
  assert(!used.includes(tail.slice(1)));
  assert(!used.includes(last.student));
  assert.notEqual(last.student,history.student);
  assert(!seen.has(tail));seen.add(tail);
  if(!(i%tails.length)){
    assert.equal(seen.size,tails.length);seen=new Set();
  }
  for(const [body,voice] of Object.entries(history.paired)){
    assert.notEqual(last.paired?.[body],voice);
    for(const round of last.recent||[])assert.notEqual(round.paired[body],voice);
    pairs.add(voice+"/"+body);
  }
  assert.equal(new Set(Object.values(cast.jets)).size,jetVoices.length);
  for(const [k,v] of Object.entries(cast.jets)){
    assert.notEqual(last.jets?.[k],v);
    assert.notEqual(last.recent?.[0]?.jets?.[k],v);
    jetPairs.add(k+"/"+v);
  }
  last=history;
}
assert.equal(pairs.size,Object.keys(slots).length*tails.length);
assert.equal(jetPairs.size,airlines.length*jetVoices.length);
const exercise={field:"KSQX",mission:"taxi",seed:804};
const shared=assignFlight(exercise,{type:"Skyhawk"},true);
const nextVisit=assignFlight(exercise,{type:"Skyhawk",rotate:false,tail:shared.tail},true);
assert.notEqual(nextVisit.tail,shared.tail);
assert.equal(nextVisit.seed,shared.seed);
assert.equal(nextVisit.cast.info,shared.cast.info);
assert.equal(assignFlight(shared,{}),shared);
console.log("PASS 3,200 casts, all voice pairings, alphabet, rotation after upgrade and shared exercise");
if(process.argv.includes("--logic"))process.exit(0);

// Vary the student and every other aircraft across the same scripts. Verify
// complete ID recordings separately so the check stays linear in deck size.
const used=new Set();
const recorded=(id,key)=>{
  assert(id,JSON.stringify(key));
  if(used.has(id))return;
  used.add(id);
  const f=new URL("../radio/audio/"+audioFile(id),import.meta.url);
  assert(existsSync(f)&&statSync(f).size>160,id+" "+key);
  if(id.startsWith("takes/op")){
    const bytes=readFileSync(f);
    assert.equal(bytes.toString("ascii",0,4),"OggS");
    assert.equal(createHash("sha256").update(bytes).digest("hex").slice(0,16),id.slice(8),id);
  }
};
for(const [key,ms] of Object.entries(crewMs)){
  recorded(key,"speech catalog");
  assert(ms>100&&Number.isFinite(ms),key);
}
for(const [key,id] of Object.entries(exampleTakes)){
  assert.deepEqual(exampleParts(key),[id],key);
  recorded(id,key);
}
for(const [key,id] of Object.entries(wholeCalls)){
  const [voice,line]=key.split("|");
  assert.equal(continuous(voice,line),id);
  recorded(id,key);
}
// Every current and future draw needs the same first-contact coverage.
// A per-digit fallback, the wrong voice or a second prefix must fail here.
const fullGround=["Summit Ground, go ahead.","Summit Ground.","Liberty Ground, go ahead.","Liberty Ground."];
const parking=["Summit Ground, verify your parking location.","Liberty Ground, say your position on the airport.",
  "Summit Ground, say your position on the airport.","where are you parked?"];
const fullTower=fullGround.map(s=>s.replace("Ground","Tower"));
let single=0;
for(const tail of tails){
  const {fullSpoken:full,abbrevSpoken:short}=buildCallsign("N"+tail);
  const check=(role,voices,address,messages)=>{
    for(const voice of voices)for(const message of messages){
      const text=address+", "+message;
      const q={voice,role,address,text},id=wholeCalls[voice+"|"+text];
      recorded(id,[voice,text]);
      assert.deepEqual(radioParts({},q),{id},text);
      for(const rate of [.8,1,1.1]){
        const s=transmissionSeconds({field:{}},q,rate);
        assert(Math.abs(s*1000*voiceSpeed(q,rate)-crewMs[id])<1,text);
      }
      single++;
    }
  };
  check("ground",["am_onyx","af_kore"],full,[...fullGround,...parking]);
  check("ground",["am_onyx","af_kore"],short,parking);
  check("tower",["Nick","James"],full,fullTower);
  check("tower",["Nick","James"],short,["say direction of departure.","are you ready to go?"]);
  check("departure",["Greggy"],full,["Squawk Departure, go ahead."]);
}
assert.equal(single,37*tails.length);
assert.equal(Object.keys(wholeCalls).length,single+28*tails.length);
assert.equal(Object.keys(exampleTakes).length,16+2*radioPrefixes.length*tails.length);
let ctrl=0,pilot=0,jet=0,reports=0;
for(const voice of ["Nick","James","Greggy","am_onyx","af_kore"]){
  for(const name of radioPrefixes)for(const tail of tails){
    const cs=buildCallsign("N"+tail,name);
    for(const address of [cs.fullSpoken,cs.abbrevSpoken]){
      const id=voiceAddress(voice,address);
      recorded(id,[voice,address]);assert(crewMs[id]>200);ctrl++;
      const parts=radioParts({},{voice,address,voiceClip:"test-instruction"});
      assert.equal(parts.prefix,id);
      if(voice==="Nick")assert.deepEqual(exampleParts(address+"."),[exampleTakes[address.toLowerCase()]],address);
    }
  }
}
const combinations=new Set();
for(const b of frequencyFields)for(const op of ends[b.id]){
  const pre=operatingField(b,op);
  const baseline=flightBook(pre);
  for(const info of b.tower?[null,"India","Oscar"]:[null]){
    const c=makeCast({},last,rng);last=c.history;c.cast.info=info;
    const f={...pre,cast:c.cast};
    const copy=castBook(flightBook(f),f);
    for(const [key,line] of copy){
      if(!line.who){
        if(info&&/^(ground\.code|tower\.check)[012]/.test(key)){
          assert(line.text.includes(info));recorded(line.voiceClip,key);
        }
        if(line.addressee)assert.equal(line.addressee.tail,c.cast.ids[line.addressee.id]);
        continue;
      }
      assert.equal(line.speaker,line.who.call);
      assert.equal(line.who.tail,c.cast.ids[line.who.id]);
      assert.equal(line.speaker,line.who.short+" "+line.who.tail);
      const names=b.tower?pilotIDs(line.who):{ctaf:line.who.short+" "+spellString(line.who.tail)};
      for(const [mode,name]of Object.entries(names)){
        const q={...line,...line.readings?.[mode]};
        assert(q.text.includes(name),q.text+" / "+name);
        const parts=radioParts(f,q);
        assert(parts.segments?.length>=2,JSON.stringify([q.voice,key,q.phrasing]));
        for(const id of parts.segments)recorded(id,key);
        assert.equal(parts.segments.length-1,parts.pauses.length);
        assert(parts.pauses.every(n=>n>=0&&n<=.115));
        assert.equal(parts.ms,parts.segments.reduce((ms,k,i)=>ms+crewMs[k]+(parts.pauses[i]||0)*1000,0));
        if(!info)pilot++;
        const tag=[q.voice,q.who.short,mode,q.phrasing.after?"lead":"end"].join("/");
        if(!combinations.has(tag)){
          combinations.add(tag);
          for(const tail of tails){
            const alt=mode==="full"?"November "+spellString(tail):
              q.who.short+" "+spellString(mode==="short"?tail.slice(-3):tail);
            const phrase=pilotTrack(q.voice,{...q.phrasing,name:alt+(q.phrasing.after?",":".")});
            assert(phrase,tag+"/"+tail);for(const id of phrase.segments)recorded(id,tag);
          }
        }
      }
    }
    for(const line of baseline.values())assert(!line.phrasing&&!line.voiceClip);
  }
  if(!b.tower)continue;
  for(const a of airlines){
    if(!b.metro&&a.model!=="regional")continue;
    for(const voice of jetVoices)for(const q of airlineLines(b.id,op.rw,{...a,voice}).values()){
      if(!q.who)continue;
      assert.equal(q.voice,voice);recorded(airlineTakes[voice+"/"+q.key],q.key);jet++;
    }
  }
  for(const wx of forecasts(b.id).filter(z=>inUse(b.id,z.wind,z.speed).heading===op.heading)){
    for(const word of ["India","Oscar"]){
      const report={...wx,word},weather=recordedWeather(pre,report);
      const field={...pre,report};
      assert(weather.text.includes("information "+word));
      recorded(reportTake(field),[b.id,op.rw,report.info,word]);reports++;
    }
  }
}
for(const b of frequencyFields)for(const info of [null,"India","Oscar"]){
  const c=makeCast({},last,rng);last=c.history;c.cast.info=info;
  const flight=new Flight({field:b.id,mission:"free",seed:442,...c});
  const w=flight.world;
  assert.equal(w.cs.tail,c.tail);
  for(const a of w.fleet){
    assert.equal(a.tail,c.cast.ids[a.id]);
    assert.equal(a.displaySpoken,a.spoken);
  }
  for(const q of w.air.book.values()){
    const who=q.who||q.addressee;
    const traffic=who&&w.fleet.find(a=>a.id===who.id);
    if(traffic)assert.equal(who,traffic,"Radio and traffic must track the same aircraft");
  }
  if(b.tower&&info){
    assert.equal(w.weather.atisWord,info);
    assert(w.observation.text.includes("information "+info));
    assert.equal(w.observation.voiceClip,reportTake(w.field));
  }
}
assert.equal(pilot,13968);
console.log("PASS",single,"one-take replies,",ctrl,"controller addresses,",pilot,"traffic readings,",jet,"jet readings,",reports,"weather reports,",used.size,"recordings");
