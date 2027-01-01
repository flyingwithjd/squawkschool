// The last syllables of a noisy correction can drop out. Require one
// unambiguous speaker while keeping an actual correction local to the ID.
import assert from "node:assert/strict";
import {inspectCall} from "../radio-live/receiver.js";
import {pilot} from "./radio-live-driver.mjs";
import {tails} from "../radio-live/cast.js";
import {spellString} from "../radio/js/callsign.js";
import {normalizeAviationText} from "../radio/js/evaluator.js";
import {repeatedIdentifier} from "../radio-live/replies.js";
import {endEvidence} from "../radio/asr/p1/call-beams.mjs";
import {disputedDigits} from "../radio-live/identity.js";

let asked=0,repaired=0;
for(const [i,x] of tails.entries()){
  const t=tails[(i+7)%tails.length],other=spellString(t),us=spellString(x);
  const near=spellString(x.replace(/\d/,d=>+d===9?"8":String(+d+1)));
  const s=pilot({field:"KSQX",mission:"depart-ramp",seed:1,tail:"N"+x,rotate:false,wind:140,direction:"south"});
  const {w,flight}=s;
  for(const phase of ["ramp","taxiRead","takeoff"]){
    s.drive(w=>w.need===phase);
    const msg=flight.help().example;
    const expected=inspectCall(w,msg,true);
    const typed=inspectCall(w,msg,false);
    assert(!expected.local.issue);
    const pattern=new RegExp([w.cs.fullSpoken,w.cs.abbrevSpoken].join("|"),"i");
    assert.match(msg,pattern);
    const inspect=(name,voice=true)=>inspectCall(w,msg.replace(pattern,name),voice);
    for(const [name,voice] of [
      ["Skyhawk "+us+" "+other,true],
      [other+" Skyhawk "+us,true],
      ["Skyhawk "+us+" direction "+other,true],
      ["Skyhawk "+us+" and Skyhawk "+other,true],
      ["Skyhawk "+us+" Skyhawk "+other,true],
      ["Skyhawk "+us+" "+near,true],
      ["N"+x+" "+t,false],
      ["N"+x+" N"+t,false],
      ["Skyhawk "+other+" Skyhawk "+us,true],
      ["Skyhawk "+us+" correction Skyhawk "+other,true],
      ["Skyhawk "+us+" correction "+other,true],
      ["N"+x+" correction N"+t,false],
    ]){
      const result=inspect(name,voice);
      assert.equal(result.local.reply,"sayFull",phase+" "+name+" "+result.local.hint);
      assert(!result.use,phase+" "+name);
      asked++;
    }
    for(const [name,voice] of [
      ["Skyhawk "+other+" correction Skyhawk "+us,true],
      ["Skyhawk "+other+" correction "+us,true],
      ["N"+t+" correction "+x,false],
      ["N"+t+" correction N"+x,false],
      ["Skyhawk "+us,true]
    ]){
      const result=inspect(name,voice);
      assert.equal(result.local.act,expected.local.act,phase+" "+name+" "+result.local.hint);
      assert.equal(result.sentence,(voice?expected:typed).sentence,name);
      repaired++;
    }
    if(phase==="takeoff"){
      // The reported aircraft can't receive credit for the readback.
      for(const [self,traffic] of [[us,other],[x,t]]){
        for(const report of [(a,b)=>"Skyhawk "+a+" November "+b+" in sight",
          (a,b)=>"Skyhawk "+a+" following Skyhawk "+b]){
          const right=report(self,traffic),wrong=report(traffic,self);
          assert.equal(inspect(right).local.act,expected.local.act,right);
          assert.equal(inspect(wrong).local.reply,"sayFull",wrong);
        }
      }
      const bad=msg.replace(/one four left/i,"one four right")
        .replace(pattern,"Skyhawk "+other+" correction "+us);
      assert.notEqual(inspectCall(w,bad,true).local.act,"takeoff",bad);
      assert.equal(inspect("Skyhawk "+us+" seven zero").local.reply,"sayFull");
      assert.equal(inspect("Skyhawk "+us+" corrected Skyhawk "+other).local.reply,"sayFull");
      assert.equal(inspect("Skyhawk "+us+" correct Skyhawk six three").local.reply,"sayFull");
    }
    if(phase==="ramp"){
      const first=t=>inspectCall(w,t,true).local;
      for(const lead of ["Ah","Is","The","Hello","Well","Um","And"]){
        assert.equal(first(lead+" "+msg).act,expected.local.act,lead+" "+msg);
        assert.notEqual(first(lead+" "+msg.replace("Summit","Liberty")).act,expected.local.act);
        assert.notEqual(first(lead+" "+msg.replace("Ground","Tower")).act,expected.local.act);
      }
      for(const note of ["in sight","is on final","passing left to right","exiting the runway"]){
        const report=inspect("Skyhawk "+us+" November "+other+" "+note);
        assert.notEqual(report.local.reply,"sayFull",note+" "+us);
      }
    }
  }
}
// Exercise the manual control path as well as ordinary taxi and
// takeoff readbacks. An unclear ID must not release a taxi step.
for(const field of ["KSQM","KSQX"]){
  const s=pilot({field,mission:"free",seed:field==="KSQM"?0:1,tail:"N9484T",wind:140,controls:"pilot",rotate:false});
  const {w,flight,air}=s,g=w.pilot.ground;
  s.drive(w=>w.need===(field==="KSQM"?"limit":"taxiRead"));
  const clearance=flight.help().example;
  assert(air.key());
  air.atKey.disputedID=clearance;
  assert.equal(w.preview(clearance,true).reply,"sayFull");
  air.unkey(0);
  s.send(clearance);
  s.until(()=>g.permit&&!air.busy&&!w.pending);
  s.send("Skyhawk nine four eight four tango request progressive taxi");
  s.until(()=>g.instruction?.heard&&!air.busy&&!w.pending);
  const step=flight.help().example;
  const other="Skyhawk one seven two sierra papa";
  const read=name=>w.preview(step.replace(w.cs.abbrevSpoken,name),true);
  assert.equal(read(w.cs.fullSpoken+" "+other).reply,"sayFull");
  assert.equal(read(other+" correction "+w.cs.fullSpoken).act,"movementRead");
  assert(air.key());
  air.atKey.disputedID=step;
  assert.equal(w.preview(step,true).reply,"sayFull");
  assert.equal(w.preview(step,false).act,"movementRead");
  air.unkey(0);
  assert(g.instruction.waiting&&!w.own.track);
  s.send(step);
  assert(!g.instruction?.waiting);
}
// No extra symbol can be inferred from an ambiguous ending. Two
// timing passes must independently flag the same final phonetic.
{
  const text="runway one four left cleared for takeoff November five zero niner kilo";
  const words=["","kilo","three","eight","turn","two"];
  const data=new Float32Array(32*words.length),inspect=endEvidence(words);
  const frame=(fromEnd,id,value)=>{data[(31-fromEnd)*words.length+id]=value;};
  frame(25,1,.92);
  frame(13,2,.30);
  frame(12,2,.28);
  assert.equal(inspect(data),"");
  frame(8,4,.9); // a command word is not a digit
  assert.equal(inspect(data),"");
  frame(8,4,0);
  frame(8,3,.15);frame(8,5,.16);
  assert.equal(inspect(data),"kilo");
  frame(5,1,.9);
  assert.equal(inspect(data),"");
  const ids=new Set(["509K","09K"]);
  const guard=(t,endings)=>disputedDigits(t,[{text:t,scores:endings.map(()=>.6)}],ids,[],endings);
  for(const ends of [["kilo"],["kilo",""],["kilo","papa",""]])assert(!guard(text,ends));
  for(const ends of [["kilo","kilo"],["kilo","","kilo"]]){
    assert(guard(text,ends));
    for(const s of [text+" request taxi",text.replace("five","six"),"correction "+text,"going around "+text])
      assert(!guard(s,ends),s);
  }
}
assert.equal(normalizeAviationText("Skyhawk 509K").digitText,"skyhawk 509k");
assert.equal(normalizeAviationText("climb and maintain 2K").digitText,"climb and maintain 2000");
assert.equal(normalizeAviationText("at 10K").digitText,"at 10000");
for(const tail of ["N5288B","N337BW","N3177X","N999ZG","N197TT","N391LL"]){
  const s=pilot({field:"KSQX",mission:"depart-ramp",seed:1,tail,rotate:false,wind:140,direction:"south"});
  s.drive(w=>w.need==="ramp");
  const initial=s.flight.help().example;
  const msg=initial.replace(/\b(\w+) \1 \1\b/g,"triple $1").replace(/\b(\w+) \1\b/g,"double $1");
  const other=msg.replace(/double|triple/,m=>m==="triple"?"double":"triple");
  for(const voice of [true,false]){
    const valid=inspectCall(s.w,msg,voice);
    assert.equal(valid.local.act,"groundStart",msg);
    assert.match(valid.local.tip,/each (?:digit|letter) separately/);
    assert.equal(valid.sentence,inspectCall(s.w,initial,voice).sentence,msg);
    assert.equal(inspectCall(s.w,other,voice).local.reply,"sayFull",other);
  }
}
for(const text of ["runway double two left","hold short of double three","fly heading double three zero",
  "squawk double two zero one","double check that, Skyhawk One Seven Two Sierra Papa",
  "following the Skyhawk five two double eight bravo","traffic is Skyhawk double three seven bravo whiskey",
  "taxi via Alpha double five","November double check the runway",
  "runway one four double tango","taxi via double bravo","heading one niner seven double tango",
  "Skyhawk one niner seven triple tango","the Skyhawk one niner seven double tango"]){
  assert.equal(repeatedIdentifier(text),undefined,text);
}
console.log("Verified",asked,"conflicting IDs and",repaired,"valid calls or corrections across the roster.");
