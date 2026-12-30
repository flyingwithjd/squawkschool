import assert from "node:assert/strict";
import {Flight,frequencyFields} from "../radio-live/flight.js";
import {takeFor} from "../radio-live/channel.js";
import {parseMHz,mhz,stepFrequency} from "../radio-live/com.js";

let checked=0;
for(let k=118000;k<=136975;k+=25){
  assert.equal(parseMHz(mhz(k)),k);
  assert.equal(parseMHz(k),k);
  for(const coarse of [false,true]){
    const next=stepFrequency(k,coarse,1);
    assert.equal(stepFrequency(next,coarse,-1),k);
  }
  checked++;
}
for(const input of ["abc","118.005","127.4x","136.990","117.975","138","124.1000","11.1",".700","",null])assert.equal(parseMHz(input),null);
for(const input of ["121700","121,7","121.70","1217",121.7])assert.equal(parseMHz(input),121700);
assert.equal(stepFrequency(118000,true,-1),136000);
assert.equal(stepFrequency(136975,false,1),136000);

function waitFor(f,ok,limit=60){
  const w=f.world,air=w.air;
  const start=w.now;
  for(;w.now<start+limit&&!w.done;){
    f.tick(.1);
    if(air.active&&air.remaining(air.active)<=0)air.finish(air.active.serial);
    const q=air.take();
    if(q){
      assert.equal(q.station,w.tuned);
      if(ok(q))return q;
    }
  }
  assert.fail("No call on "+w.tuned+" by "+w.now+" for "+ok);
}
function sent(f,words=f.help().example){
  assert.ok(words);
  assert.ok(f.world.air.key(),"Unexpected busy frequency");
  const response=f.send(words);
  assert.ok(!response.busy&&!response.issue,JSON.stringify(response)+" "+words);
  return response;
}
const field="KSQM",config={field,mission:"departure",seed:1451};
for(const leaveAt of ["pending","active","after"]){
  const f=new Flight(config),w=f.world,air=w.air;
  const was=w.own.phase;
  assert.equal(sent(f).act,"depart");
  if(leaveAt!=="pending"){
    const order=waitFor(f,q=>q.own);
    assert.equal(w.need,"takeoff");
    if(leaveAt==="after")air.finish(order.serial);
    else f.tick(.76);
  }
  const count=w.calls;
  assert.ok(f.changeStation("121700"));
  assert.equal(w.station,"tower");
  assert.equal(w.tuned,"ground");
  assert.equal(w.com.standby.id,"tower");
  assert.ok(!air.active);
  if(leaveAt==="active")assert.ok(air.received.at(-1).cut);
  const wrong=sent(f,"Right turnout, Runway three two, cleared for takeoff, Skyhawk One Seven Two Sierra Papa.");
  assert.ok(wrong.wrongFrequency);
  assert.equal(air.received.at(-1).station,"ground");
  f.tick(9);
  assert.equal(w.calls,count);
  assert.equal(w.retries,0);
  assert.equal(w.own.phase,was);
  assert.equal(w.need,"takeoff");
  assert.equal(w.station,"tower");
  assert.ok(f.changeStation("tower"));
  if(leaveAt!=="after"){
    assert.match(f.help().example,/say again/i);
    assert.equal(sent(f).act,"repeat");
    const again=waitFor(f,q=>q.repeat);
    assert.match(again.text,/cleared for takeoff/i);
    air.finish(again.serial);
  }
  assert.match(f.help().example,/cleared for takeoff/i);
  sent(f);
  assert.ok(["rolling","entering"].includes(w.own.phase),w.own.phase);
}
// The first shortened address can start just as the student retunes.
// Even a 230 ms offset clips the log. Wait for a complete repeat before
// allowing the suffix, and continue to accept the full registration.
{
  const f=new Flight({...config,wind:140,tail:"N816CM"}),w=f.world,a=w.air,cs=w.cs;
  sent(f,"Liberty Tower, "+cs.fullSpoken+", radio check.");
  const first=waitFor(f,q=>q.own);
  assert.equal(first.address,cs.fullSpoken);
  a.finish(first.serial);
  sent(f);
  const order=waitFor(f,q=>q.own);
  assert.equal(order.address,cs.abbrevSpoken);
  const full=f.help().example,short=full.replace(cs.fullSpoken,cs.abbrevSpoken);
  assert.notEqual(short,full);
  f.tick(.1);assert.ok(f.changeStation("ground"));
  f.tick(.13);assert.ok(f.changeStation("tower"));
  const resumed=a.take();
  assert.ok(Math.abs(resumed.offset-.23)<.001);
  assert.match(a.received.at(-1).text,/^…/);
  a.finish(resumed.serial);
  assert.ok(!a.short);
  assert.equal(w.preview(short).reply,"sayFull");
  assert.equal(w.preview(full).act,"takeoff");
  assert.match(f.help().example,/say again/i);
  assert.equal(sent(f).act,"repeat");
  const repeated=waitFor(f,q=>q.repeat);
  a.finish(repeated.serial);
  assert.ok(a.short&&!a.missed);
  for(const text of [full,short])assert.equal(w.preview(text).act,"takeoff");
}
// A standby edit, a frequency transfer and an ATC handoff are distinct.
{
  const f=new Flight(config),w=f.world,a=w.air,c=w.com;
  const start=c.active;
  let begins=0,ends=0;
  a.put("tower.goAhead",{begin:()=>++begins,end:()=>++ends,priority:9});
  const q=waitFor(f,q=>q.instruction==="tower.goAhead");
  const id=q.serial;
  c.preset("125.200");
  assert.equal(a.active,q);
  assert.equal(c.active,start);
  f.tick(.58);assert.ok(f.changeStation(c.standby.id));
  assert.equal(w.station,"tower");
  f.tick(.44);assert.ok(f.changeStation(c.standby.id));
  const tail=a.take();
  assert.ok(tail.offset>=1&&tail.offset<1.05);
  assert.equal(tail.key,q.key);
  assert.notEqual(tail.serial,id);
  a.finish(id);
  assert.equal(a.active,tail);
  f.changeStation("atis");f.tick(15);
  assert.equal(begins,1);
  assert.equal(ends,1);
  assert.notEqual(a.inProgress.get("tower"),tail);
  assert.equal(f.send("Skyhawk radio check").busy,true);
  assert.ok(f.weather());assert.equal(w.tuned,"tower");
  assert.equal(w.need,"departure");
}
{
  const f=new Flight(config),w=f.world;
  const contact=w.contact;
  assert.ok(f.changeStation("ground"));
  sent(f,"Liberty Ground, Skyhawk One Seven Two Sierra Papa, radio check");
  const check=waitFor(f,q=>q.own);
  assert.equal(check.station,"ground");
  assert.match(check.text,/loud and clear/i);
  assert.equal(w.contact,contact);
  assert.equal(w.need,"departure");
  assert.ok(f.changeStation("123.025"));
  assert.equal(w.com.active.station,null);
  for(let i=0;i<300;i++){f.tick(.1);assert.equal(w.air.take(),null);}
  assert.equal(w.station,"tower");
  assert.ok(!f.changeStation("123.027"));
  assert.equal(w.freq,"123.025");
  assert.ok(w.air.key());
  assert.ok(f.changeStation("118.1"));
  assert.ok(!w.air.keyed&&!w.air.atKey);
}
console.log(checked,"frequencies, missed and interrupted clearances, repeat, standby and other-station calls passed.");

let visits=0,received=0,partial=0,remote=0;
for(const {id:field} of frequencyFields){
  for(const s of new Flight({...config,field}).com.presets){
    const f=new Flight({...config,field,seed:32},true),w=f.world;
    if(w.tuned!==s.id)assert.ok(f.changeStation(s.id));
    const q=waitFor(f,()=>true,65);
    assert.equal(q.station,s.id);
    assert.equal(w.freq,s.freq);
    if(!s.weather)assert.ok(takeFor({id:s.field},q.key,q));
    if(!s.local){
      assert.equal(q.remote,s.field);
      assert.ok(!q.who&&!q.target);
      assert.ok(q.origin);
    }
    visits++;
  }
  for(let seed=0;seed<Number(process.env.COM_SEEDS||8);seed++){
    const f=new Flight({field,mission:"touch",seed},true),w=f.world,a=w.air,c=w.com;
    let state=seed+3;
    const rand=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/2**32;};
    for(let turn=0;turn<85;turn++){
      const next=c.presets[Math.floor(rand()*c.presets.length)],last=a.active?.serial;
      if(next.id!==w.tuned){
        assert.ok(f.changeStation(next.id));
        assert.ok(!a.active);
        assert.equal(c.active.id,next.id);
      }
      for(let j=0,n=rand()*52+1;j<n;j++){
        f.tick(.25);
        if(a.active&&a.remaining(a.active)<=0)a.finish(a.active.serial);
        const q=a.take();
        if(!q)continue;
        assert.equal(q.station,w.tuned);
        if(q.offset)partial++;
        if(q.remote)remote++;
        assert.ok(q.tag==="weather"||takeFor({id:q.remote||field},q.key,q));
        assert.ok(!q.own);
        if(last!==undefined&&q.serial!==last){
          a.finish(last);assert.equal(a.active,q);
        }
        const line=a.received.at(-1);
        assert.equal(line.frequency,w.freq);
        assert.equal(line.visit,c.visit);
        received++;
      }
      assert.ok(!w.calls&&!w.retries&&!w.done);
    }
  }
}
assert.ok(remote>0&&partial>0);
console.log({visits,received,partial,remote});
