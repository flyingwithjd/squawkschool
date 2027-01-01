// The device strips the N-number before asking the model to check who
// is speaking. Leave enough context for the model to know it's *our* leg.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";
import {spellString} from "../radio/js/callsign.js";
import {inspectCall} from "../radio-live/receiver.js";
let checked=0;
for(const [field,wind] of [["KSQA",60],["KSQT",120]]){
  const s=pilot({field,wind,seed:1,mission:"free",start:"ramp",direction:"north",type:"Skyhawk",tail:"N9484T"});
  const {w,air}=s,seen=new Set();
  air.duration=q=>recordedSeconds(w,q);
  const R=spellString(String(w.field.rw)).toLowerCase(),side=w.field.side;
  const turn={crosswind:"turning "+side+" crosswind "+R,report:"midfield on the "+side+" downwind for "+R+" touch and go",base:side+" base "+R};
  const call=(t,id=w.cs.fullSpoken)=>w.field.short+" traffic, "+id+" "+t+", "+w.field.short;
  const doubt={turn:{best:"checking",current:.01}},ours={turn:{best:"current",current:.97}};
  s.drive(w=>seen.size===3||w.done,()=>{
    const need=w.need;
    if(!turn[need]||seen.has(need))return;
    assert.ok(air.key());
    try{
      const leg=turn[need];
      for(const voice of [true,false]){
        const text=call("is "+leg);
        const {sentence,local,use}=inspectCall(w,text,voice);
        assert.ok(use,text);
        assert.equal(sentence,"we are "+leg,text);
        assert.equal(local.act,need,text);
        assert.deepEqual(w.preview(text,voice,{sentence,result:ours}),local);
        // Still honor a genuine concern about a quote or question.
        assert.ok(w.preview(text,voice,{sentence,result:doubt}).issue,text);
        for(const other of ["is anyone "+leg+"?","the other pilot is "+leg,"is the Skyhawk "+leg+"?","they said the other aircraft is "+leg]){
          const line=call(other);
          const result=inspectCall(w,line,voice);
          assert.notEqual(result.sentence,"we are "+leg,line);
          assert.notEqual(result.local.act,need,line);
          checked++;
        }
        checked+=5;
      }
      seen.add(need);
    }finally{air.unkey();}
  });
  assert.equal(seen.size,3);
}
console.log(checked+" anonymized position report and question checks passed");
