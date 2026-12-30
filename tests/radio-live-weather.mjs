// Verify the broadcast as heard, the corresponding weather on the strip,
// and both sides of the frequency change, including after a negative reply.
import assert from "node:assert/strict";
import {audioFile} from "../radio/js/voice-pack.js";
import {existsSync,readFileSync} from "node:fs";
import {Flight,frequencyFields} from "../radio-live/flight.js";
import {takeFor} from "../radio-live/channel.js";
import {degrees,dispatch,forecasts} from "../radio-live/runways.js";
import {recordedWeather} from "../radio-live/weather.js";
import {speakRunway} from "../radio/js/callsign.js";
import {recordings} from "../radio/data/recordings.js";
import {prepareBank,recordedLine} from "../radio/js/recordings.js";
const clips=new Map();
const source=name=>new URL("../radio/audio/"+name,import.meta.url);
for(const role of ["atis","awos"]){
  clips.set(role,prepareBank(role,JSON.parse(readFileSync(source(recordings[role]+".json"),"utf8"))));
}
const heard=new Map();
const checkFile=k=>assert.ok(k&&existsSync(source(audioFile(k))),"Missing recording "+k);

function broadcast(w){
  const {observation:o,weather:wx,field:f,air}=w;
  const {wind,speed,word,info,report}=f.report;
  const role=f.tower?"atis":"awos";
  assert.equal(o.station,role);
  assert.equal(o.role,role);
  assert.equal(o.freq,w.airport.freqs[role].freq);
  assert.equal(wx.windDir,wind);
  assert.equal(wx.windSpeed,speed);
  assert.equal(wx.windSpd,speed);
  assert.deepEqual(wx.wind,{dir:wind,speed});
  assert.equal(w.info,info);
  // The script used by the recorder must match the text actually queued
  // in the running world, even for the older segmented observations.
  const script=recordedWeather(f,f.report);
  for(const prop of ["text","tts","take"])assert.equal(o[prop],script[prop]);
  assert.ok(o.text.includes("Wind "+degrees(wind)+" at "+speed+"."));
  assert.ok(o.tts.toLowerCase().includes(report+"."));
  assert.ok(o.text.includes("Altimeter "+wx.altimeter+"."));
  assert.ok(o.text.startsWith(f.name+" "));
  if(f.tower){
    assert.equal(wx.atisWord,word);
    assert.equal(wx.atisCode,word[0]);
    for(const text of [o.text,o.tts]){
      const letters=[...text.matchAll(/information (\w+)/gi)].map(m=>m[1]);
      assert.deepEqual(letters,[word,word]);
    }
    const active=(rw,other)=>f.parallel?"Landing Runway "+rw+". Departures on Runways "+rw+" and "+other+".":
      "landing and departing runway "+rw+".";
    assert.ok(o.text.toLowerCase().includes(active(f.rw,f.parallel?.rw).toLowerCase()),o.text);
    assert.ok(o.tts.toLowerCase().includes(active(speakRunway(f.rw),f.parallel&&speakRunway(f.parallel.rw)).toLowerCase()),o.tts);
    for(const prefix of ["ground.code","tower.check"]){
      const key=prefix+info,q=air.book.get(key);
      assert.equal(q.key,key);
      assert.ok(q.text.includes("information "+word+"."));
      checkFile(takeFor(f,key,q));
    }
    for(const key of ["ground.wind","tower.wind"]){
      const q=air.book.get(key+info);
      assert.ok(q.text.toLowerCase().includes(report),q.text);
      assert.ok(takeFor(f,q.key,q),q.key);
    }
    for(const a of w.fleet){
      const q=air.book.get(a.id+".toTower.inbound"+word);
      assert.ok(q.text.endsWith("with "+word+"."),q.text);
    }
  }else{
    assert.match(o.text,/automated weather observation/i);
    assert.doesNotMatch(o.text+o.tts,/\b(?:runways?|information)\b/i);
  }
}

// Resolve speech from the actual transmission handed to the receiver.
// A wrong full-take key can otherwise be hidden by a correct caption.
function playback(w,q){
  const {field:f,observation:o}=w;
  assert.equal(q?.key,o.key);
  assert.equal(q.take,o.take);
  assert.equal(q.text,o.text);
  assert.equal(w.freq,o.freq);
  const keys=o.take?[takeFor(f,q.key,q)]:recordedLine(clips.get(o.role),o.tts,o.role);
  assert.ok(keys?.length,o.tts);
  keys.forEach(checkFile);
  const ref=keys.join(",");
  if(heard.has(ref))assert.equal(o.text,heard.get(ref));
  heard.set(ref,o.text);
}

function listen(flight){
  const w=flight.world,{air,station}=w;
  broadcast(w);
  assert.ok(flight.weather());
  for(let i=0;i<2;i++){
    flight.tick(i?2:1);
    const q=air.take();
    playback(w,q);
    assert.ok(flight.send("ready for departure").busy);
    if(!i)air.finish(q.serial);
  }
  assert.ok(flight.weather());
  assert.equal(w.station,station);
  assert.ok(!air.active&&!air.queue.some(q=>q.tag==="weather"));
  assert.ok(!w.calls&&!w.retries);
}
for(const field of frequencyFields)for(let seed=0;seed<32;seed++)
  listen(new Flight({field:field.id,mission:"touch",seed},true));

function firstContact(flight){
  const w=flight.world,{air,station,field:f}=w;
  const {word,info}=f.report;
  const send=words=>{
    assert.ok(air.key());
    const tx=flight.send(words);
    assert.ok(!tx.busy&&!tx.issue,words+" / "+tx.hint);
  };
  const waitReply=()=>{
    for(let i=0;i<130;i++){
      flight.tick(.25);
      const line=air.take();
      if(!line)continue;
      assert.equal(w.station,station);
      if(line.own)assert.ok(flight.weatherAvailable);
      air.finish(line.serial);
      if(line.own)return line;
    }
    assert.fail("No reply");
  };
  const example=flight.help().example;
  if(!f.tower){
    assert.doesNotMatch(example,/\b(?:information|atis)\b/i);
    assert.ok(example.includes("Runway "+speakRunway(f.rw)),example);
    send(example);
    return;
  }
  const first=example.replace(" with information "+word,"").replace(" with "+word,"");
  const wrong=word==="Bravo"?"Foxtrot":"Bravo";
  const stale=example.replace("with information "+word,"with information "+wrong).replace("with "+word,"with "+wrong);
  assert.equal(w.preview(example).atis,true,example);
  assert.equal(w.preview(first).atis,false,first);
  assert.equal(w.preview(stale).atis,false,stale);
  send(first);
  const question=waitReply();
  assert.equal(question.instruction,(station==="ground"?"ground.code":"tower.check")+info);
  assert.match(question.text,new RegExp("have (?:information )?"+word+"[.?]$"));
  checkFile(takeFor(f,question.key,question));
  assert.ok(w.preview("We have information "+wrong+", "+w.cs.fullSpoken).issue);
  send("Negative, we don't have the ATIS, "+w.cs.fullSpoken);
  waitReply();
  assert.ok(w.gettingWeather&&flight.weather());
  flight.tick(.8);
  const report=air.take();
  playback(w,report);
  // Leave time to hear the closing ATIS letter at the slower speech
  // setting. The original taxi/arrival request must still be open.
  flight.tick(45);
  air.finish(report.serial);
  assert.ok(flight.weather());
  assert.equal(station,w.station);
  assert.ok(flight.help().example.includes(word));
  send(flight.help().example);
  assert.equal(w.gettingWeather,false);
  assert.notEqual(waitReply().instruction,question.instruction);
  assert.equal(w.retries,0);
}

// Random sessions need not exercise every pair of runway and wind.
// Force every published observation, on both parallel assignments.
// End the registration in the same letter so it cannot count as ATIS.
let combinations=0,contacts=0;
for(const field of frequencyFields)for(const wx of forecasts(field.id)){
  const count=field.tower?2:1,covered=new Set();
  for(let seed=0;seed<64&&covered.size<count;seed++){
    const cfg={field:field.id,mission:"free",seed,wind:wx.wind,tail:"N162"+wx.word[0]};
    const {rw}=dispatch(field,cfg);
    if(covered.has(rw))continue;
    covered.add(rw);
    listen(new Flight(cfg,true));
    combinations++;
    for(const start of ["ramp","inbound"]){
      const flight=new Flight({...cfg,start});
      assert.equal(flight.world.field.rw,rw);
      assert.deepEqual(flight.world.field.report,wx);
      firstContact(flight);
      contacts++;
    }
  }
  assert.equal(covered.size,count);
}
assert.equal(heard.size,combinations);
console.log({broadcasts:heard.size,receiverTrips:combinations+frequencyFields.length*32,initialCalls:contacts});
