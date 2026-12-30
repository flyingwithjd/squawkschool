// Verify the broadcast as heard, the corresponding weather on the strip,
// and both sides of the frequency change, including after a negative reply.
import assert from "node:assert/strict";
import {existsSync,readFileSync} from "node:fs";
import {Flight,frequencyFields} from "../radio-live/flight.js";
import {takeFor} from "../radio-live/channel.js";
import {recordings} from "../radio/data/recordings.js";
import {prepareBank,recordedLine} from "../radio/js/recordings.js";
const clips=new Map();
const source=name=>new URL("../radio/audio/"+name,import.meta.url);
for(const role of ["atis","awos"]){
  clips.set(role,prepareBank(role,JSON.parse(readFileSync(source(recordings[role]+".json"),"utf8"))));
}
const heard=new Set();
for(const field of frequencyFields)for(let seed=0;seed<32;seed++){
  const flight=new Flight({field:field.id,mission:"touch",seed},true),w=flight.world;
  const {observation:o,weather:wx,air}=w;
  assert.equal(o.station,field.tower?"atis":"awos");
  assert.ok(o.text.includes(wx.windDir+" at "+wx.windSpeed));
  if(field.tower){
    assert.ok(o.text.includes("information "+wx.atisWord));
    for(const prefix of ["ground.code","tower.check"])
      assert.ok(air.book.get(prefix+w.info).text.includes("information "+wx.atisWord));
  }
  assert.ok(o.text.includes(field.name));
  const keys=o.take?[takeFor(field,o.take)]:recordedLine(clips.get(o.role),o.tts,o.role);
  assert.ok(keys?.length,o.tts);
  for(const k of keys)assert.ok(existsSync(source(k+".mp3")),k);
  heard.add(o.text);
  const before=w.station;
  assert.ok(flight.weather());
  for(let i=0;i<2;i++){
    flight.tick(i?2:1);
    const q=air.take();
    assert.equal(q?.key,o.key);
    assert.equal(w.freq,o.freq);
    assert.ok(flight.send("ready for departure").busy);
    if(!i)air.finish(q.serial);
  }
  assert.ok(flight.weather());
  assert.equal(w.station,before);
  assert.ok(!air.active&&!air.queue.some(q=>q.tag==="weather"));
  assert.ok(!w.calls&&!w.retries);
}
console.log(heard.size,"recorded weather variations and 128 round trips on the receiver passed");
for(const mission of ["pattern","inbound"]){
  const flight=new Flight({field:"KSQM",mission,seed:100}),w=flight.world,{air}=w;
  const station=w.station,word=w.weather.atisWord;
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
  const first=flight.help().example.replace(" with information "+word,"").replace(" with "+word,"");
  send(first);
  const question=waitReply();
  assert.match(question.instruction,/^(ground\.code|tower\.check)[01]$/);
  assert.ok(question.text.includes(word));
  send("Negative, we don't have the ATIS, "+w.cs.fullSpoken);
  waitReply();
  assert.ok(w.gettingWeather&&flight.weather());
  flight.tick(.8);
  assert.equal(air.take().key,"weather.atis");
  flight.tick(21);
  assert.ok(flight.weather());
  assert.equal(station,w.station);
  assert.ok(flight.help().example.includes(word));
  send(flight.help().example);
  assert.equal(w.gettingWeather,false);
  assert.ok(waitReply().own);
  assert.equal(w.retries,0);
}
console.log("Ground and Tower negative ATIS responses, broadcast and check-in passed");
