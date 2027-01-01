// Real readback states, including both directions of taxi at the busiest field.
// Quoting an instruction while asking for help must never complete it.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {repairPilotSpeech} from "../radio/js/radio-lexicon.js";

function scenario(field,mission,need,seed=0){
  const s=pilot({field,mission,seed,direction:"south",tail:"N172SP",rotate:false});
  s.drive(w=>w.need===need);
  return s;
}
let calls=0;
for(const field of ["KSQX","KSQM"]){
  const flights=[["depart-ramp","takeoff"],["around","land"]];
  if(field==="KSQX")flights.push(["taxi","taxiRead"],["taxi-in","taxiRead",3]);
  for(const [mission,need,seed] of flights){
    const s=scenario(field,mission,need,seed);
    const {w,flight}=s,id=w.cs.fullSpoken;
    const initial=flight.help().example,phase=w.own.phase;
    const inspect=line=>{
      calls++;
      return w.preview(repairPilotSpeech(line,false),true);
    };
    const readback=inspect(initial).act;
    assert.equal(readback,need==="taxiRead"?"taxiCopy":need);
    for(const text of ["youre cutting out","you were cutting in and out","we never got that","I couldnt copy that",
      "we did not hear you","I did not get your last","your transmission was blocked","static on the radio",
      "I misread that","we misunderstood you","someone stepped on you","can you say that again",
      "I think you got stepped on","we just missed the end","your last transmission broke up",
      "all I hear is static","we missed a transmission","we couldn't hear anything",
      "you cut out on me","I'm not hearing you","we didn't get any of that","we haven't copied that",
      "we are not getting you","I think I read that wrong","say that once more"]){
      for(const call of [id+", "+text,text+", "+id]){
        const p=inspect(call);
        assert.equal(p.act,"repeat",field+" "+mission+" "+call+" "+p.hint);
        assert.ok(!p.incursion);
      }
    }
    for(const prefix of ["we wont","we never","I misread","I misunderstood","I couldn't copy","we did not copy"]){
      const q=inspect(prefix+" "+initial);
      assert.notEqual(q.act,readback,prefix+" "+initial);
      assert.ok(!q.incursion);
    }
    assert.ok(inspect("say that again slower, "+id).slow);
    assert.ok(inspect(id+", give me the first part slower").slow);
    for(const line of ["do not repeat","I don't want a repeat","no need to read it again","don't repeat the route"]){
      const p=inspect(line+", "+id);
      assert.notEqual(p.act,"repeat",line);
      assert.notEqual(p.act,readback,line);
    }
    assert.ok(inspect("youre cutting out, Skyhawk Five Two Eight Eight Bravo").issue);
    assert.equal(w.need,need);
    if(need==="taxiRead"){
      for(const text of ["we wont need progressive","I dont need progressive","we never asked for progressive taxi",
        "we're familiar with the airport","we are not asking for progressive","we are not lost",
        "the other aircraft requested progressive","someone else wants progressive taxi",
        "the plane behind us needs progressive","the Cherokee requested progressive taxi",
        "do you need help","disregard that request for progressive","we're not unfamiliar with this field"]){
        const q=inspect(text+", "+id);
        assert.notEqual(q.act,"taxiHelp",text);
        assert.notEqual(q.act,"taxiCopy",text);
      }
      for(const text of ["I'm confused","were unfamiliar with these taxiways","we are unfamiliar with the taxiways here","unfamiliar with this field",
        "I'm a little unfamiliar with your airport","we're not familiar with the taxiways",
        "we're a little unfamiliar with the taxiways here","we got turned around","this is our first time here",
        "give us the first part","give us the first turn","we need a little help with the taxiways",
        "not too familiar with the field","we're lost","we're still lost","new to this airport",
        "could you help us with the taxiways","not sure which way to go","could you break those instructions down"]){
        for(const call of [id+", "+text,text+", "+id]){
          const q=inspect(call);
          assert.equal(q.act,mission==="taxi"?"taxiHelp":"repeat",call);
          if(mission==="taxi-in")assert.ok(q.slow);
        }
      }
      for(const line of ["I missed the taxiways","I didn't get the taxiways","say again all taxiways"]){
        for(const call of [id+", "+line,line+", "+id])assert.equal(inspect(call).act,"repeat",call);
      }
      for(const line of ["help us cross the runway","not familiar taxi via "+id+" Alpha",
        "directions hold short of taxiway "+id+" Hotel","repeat hold short of "+id+" Kilo"]){
        const p=inspect(line.includes(id)?line:line+", "+id);
        assert.notEqual(p.act,"taxiCopy",line);
      }
    }
    if(w.air.short&&need!=="taxiRead"){
      const base=initial.replace(/skyhawk two sierra papa\.$/i,"");
      assert.notEqual(base,initial);
      assert.equal(inspect(base+"two sierra papa").act,readback);
      assert.equal(inspect(base+"one seven two sierra papa").act,readback);
      for(const other of ["two two","nine two","one eight two","one seven two two"]){
        const q=inspect(base+other+" sierra papa");
        assert.ok(q.issue,base+other);
      }
    }
    // Exercise a complete PTT press, including traffic and the repeat.
    const leg=w.surfaceRoute?.issued?.hold;
    s.send((mission==="taxi"?"we're confused":"youre cutting out")+", "+id,{voice:true});
    s.until(()=>!s.air.busy&&!w.pending,75);
    assert.equal(w.need,need);
    assert.equal(w.own.phase,phase);
    if(mission==="taxi"){
      assert.equal(w.surfaceRoute.issued.route.length,1);
      assert.ok(w.surfaceRoute.issued.hold);
    }else if(leg)assert.equal(w.surfaceRoute.issued.hold,leg);
    assert.equal(inspect(flight.help().example).act,readback);
  }
}
console.log("Verified",calls,"pilot calls and six live reception or progressive taxi exchanges.");
