// The last syllables of a noisy correction can drop out. Require one
// unambiguous speaker while keeping an actual correction local to the ID.
import assert from "node:assert/strict";
import {inspectCall} from "../radio-live/receiver.js";
import {pilot} from "./radio-live-driver.mjs";
import {tails} from "../radio-live/cast.js";
import {ctafSpacing} from "../radio-live/ctaf.js";
import {makeCast} from "../radio-live/roster.js";
import {spellString} from "../radio/js/callsign.js";
import {normalizeAviationText} from "../radio/js/evaluator.js";
import {repeatedIdentifier} from "../radio-live/replies.js";
import {addressedTraffic,identificationConflict,positionQuery} from "../radio/js/frequency-pilot.js";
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
    // An everyday self-correction must work *both* ways. The later
    // registration controls, regardless of which one the app expects.
    for(const restart of ["I mean","sorry I meant","uh sorry correction","make that","no make that"]){
      const from="Skyhawk "+other+" "+restart+" November "+us;
      const to="Skyhawk "+us+" "+restart+" November "+other;
      const accepted=inspect(from),denied=inspect(to);
      assert.equal(accepted.local.act,expected.local.act,phase+" "+from+" "+accepted.local.hint);
      assert.equal(accepted.sentence,expected.sentence,phase+" "+from);
      assert.equal(denied.local.reply,"sayFull",phase+" "+to);
      assert(!denied.use);
      if(phase!=="ramp"){
        const wrong=msg.replace(/one four left/i,"one four right").replace(pattern,from);
        assert.notEqual(inspectCall(w,wrong,true).local.act,expected.local.act,wrong);
      }
      asked++;repaired++;
    }
    if(phase==="takeoff"||phase==="ramp"){
      for(const gap of ["right right","uh that's","sorry","make the"]){
        for(const name of ["Skyhawk "+us+" "+gap+" Skyhawk two eight seven three",
          "Skyhawk "+other+" "+gap+" Skyhawk "+us]){
          const answer=inspect(name);
          assert.equal(answer.local.reply,"sayFull",phase+" "+name+" "+answer.local.hint);
          assert(!answer.use);asked++;
        }
      }
      for(const gap of ["holding for","holding four","waiting for","just behind","after","we are with"]){
        const first="Skyhawk "+us+" "+gap+" Skyhawk "+other;
        const second="Skyhawk "+other+" "+gap+" Skyhawk "+us;
        // Waiting for traffic can trigger a readiness check on Tower.
        // It must not change who spoke or let the other aircraft answer.
        if(phase==="ramp")assert.equal(inspect(first).local.act,expected.local.act,phase+" "+first);
        else assert.notEqual(inspect(first).local.reply,"sayFull",phase+" "+first);
        assert.notEqual(inspect(second).local.act,expected.local.act,phase+" "+second);
      }
    }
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
    if(phase==="takeoff"||phase==="ramp"){
      // A noisy word does not decide which of two introductions to use.
      for(const gap of ["turn","on","uh","um","ah"]){
        const line="Skyhawk "+us+" "+gap+" November "+other;
        const trial=inspect(line);
        assert.equal(trial.local.reply,"sayFull",line+" "+phase+" "+trial.local.hint);
        assert(!trial.use);
        asked++;
      }
      for(const linking of ["following","behind","after","see","with","passing","waiting for"]){
        const line="aircraftid "+linking+" n "+t.toLowerCase()+" at the ramp";
        assert.equal(identificationConflict(w,line),undefined,line);
      }
      for(const phrase of ["holding for 642 b d","following 642 b d","after 642 b d on final",
          "waiting for n 642 b d","at k 7","on a 11","n "+x.toLowerCase()]){
        const line=(phase==="takeoff"?"runway 14 left cleared for takeoff ":"")+"aircraftid "+phrase;
        assert.equal(identificationConflict(w,line),undefined,line);
      }
      for(const end of ["on n 3","via n 14","via n 14 left","at n 7","on n 71"]){
        assert.equal(identificationConflict(w,"aircraftid "+end),undefined,end);
      }
    }
    if(phase==="takeoff"){
      // The pilot can finish reading the clearance after fixing the ID.
      // Neither side of the correction can smuggle in a wrong instruction.
      const mid="Runway one four left cleared for takeoff Skyhawk "+other+
        " correction November "+us+" right turnout";
      for(const spoken of [true,false]){
        const act=text=>inspectCall(w,text,spoken).local.act;
        assert.equal(act(mid),"takeoff",mid);
        for(const bad of [mid.replace("four left","four right"),mid.replace("right turnout","left turnout"),
           mid.replace("November "+us,"November "+near),mid+" runway one four right",
           mid.replace("Skyhawk","following Skyhawk"),mid.replace("right turnout","in sight, right turnout")]){
          assert.notEqual(act(bad),"takeoff",bad);
        }
      }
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
      for(const tail of ["two seven one","three seven four zero","two seven one kilo thanks",
          other+" good afternoon",near+" please","November "+other+" over"]){
        assert.equal(inspect("Skyhawk "+us+" "+tail).local.reply,"sayFull",tail);
      }
      if(/[A-Z]{2}$/.test(x)){
        const garbled=near.split(" ");
        garbled[garbled.length-2]="uhh";
        assert.equal(inspect("Skyhawk "+us+" "+garbled.join(" ")).local.reply,"sayFull",garbled.join(" "));
      }
      // A number tied to an ordinary instruction retains its meaning.
      const start="runway 14 left cleared for takeoff aircraftid ";
      for(const phrase of ["runway 14 left","14","heading 140","turn left heading 230",
          "contact departure 125.3","squawk 4271","maintain 2000","climbing through 800",
          "number 2","at 500","departing to the south","with the traffic in sight",
          "heading "+x.slice(0,3),"squawk "+x.slice(0,2)+"12",x.slice(0,2)+"00 feet",
          x.toLowerCase().replace(/([a-z]+)/," $1")]){
        assert.equal(identificationConflict(w,start+phrase),undefined,phrase);
      }
      // The numeric roster includes N94421. Pick a conflicting suffix
      // even after Tower has legitimately shortened that registration.
      for(const phrase of [x.endsWith("421")?"n 422 on the":"n 421 on the","corrected f skyhawk 367","n report 72 d k",
          x.slice(0,2)+"97 stop","garbled "+x.slice(0,2)+"97","34389 k thank you",
          "3 n 530 w p","p 590 w p a","6 k 42 e","n 014 e"]){
        assert.equal(identificationConflict(w,start+phrase)?.reply,"sayFull",phrase);
      }
      for(const phrase of ["skyhawk 509 at k 7 aircraftid good day","skyhawk 472 d at k 87 aircraftid"]){
        const line="cleared for takeoff runway 14 left "+phrase;
        assert.equal(identificationConflict(w,line)?.reply,"sayFull",line);
      }
      for(const end of ["on final three two right","final zero two","on left base for one four right"]){
        const wrong=inspectCall(w,msg+" "+end,true);
        assert.equal(wrong.local.reply,"wrongRunway",msg+" "+end+" "+JSON.stringify(wrong.local));
        assert(!wrong.use);
      }
      for(const end of ["following traffic on final thirty two","traffic in sight on final two miles"]){
        assert.equal(inspectCall(w,msg+" "+end,true).local.act,expected.local.act,msg+" "+end);
      }
      assert.equal(inspect("Skyhawk "+us+" corrected Skyhawk "+other).local.reply,"sayFull");
      assert.equal(inspect("Skyhawk "+us+" correct Skyhawk six three").local.reply,"sayFull");
    }
    if(phase==="ramp"){
      const first=t=>inspectCall(w,t,true).local;
      if(x!=="644BD")assert.equal(identificationConflict(w,"aircraftid right 644 b d at the ramp")?.reply,"sayFull");
      for(const tail of ["Skyhawk six five","Skyhawk two one niner line on Hotel"]){
        const line="Skyhawk "+us+" "+tail;
        assert.equal(inspect(line).local.reply,"sayFull",line);
      }
      for(const clause of ["holding for","holding four","waiting for","giving way to","giving way two","yielding to"]){
        const line="Skyhawk "+us+" "+clause+" November "+other;
        const a=inspect(line);
        assert.equal(a.local.act,expected.local.act,line+" "+a.local.hint);
        const wrong=msg.replace(pattern,line).replace(/request taxi/i,"request taxi runway one four right");
        assert.notEqual(first(wrong).act,expected.local.act,wrong);
        assert.notEqual(inspect("Skyhawk "+other+" "+clause+" November "+us).local.act,expected.local.act,clause);
      }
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
// "Was that for ...?" often loses "was" in noise. Hearing our own
// registration, or all the words of a clearance, is not a readback.
for(const [mission,phase,station,answer] of [
  ["depart-ramp","ramp","Ground",undefined],
  ["depart-ramp","takeoff","Tower","checkDeparture"],
  ["arrival","land","Tower","repeat"]
]){
  const s=pilot({field:"KSQM",mission,seed:1,tail:"N9484T",wind:140,direction:"south",rotate:false});
  s.drive(w=>w.need===phase);
  const {w,flight}=s;
  const us=w.cs.fullSpoken,other="November one seven two sierra papa";
  const check=msg=>inspectCall(w,"Liberty "+station+" "+msg,true).local;
  const words=phase==="ramp"?"taxi":phase==="land"?"cleared to land":"cleared for takeoff";
  const clearance=words+" runway one four left";
  for(const [a,b] of [[us,other],[other,us]]){
    for(const msg of [
      a+" with that "+b+" you "+clearance,
      a+" with that "+b+" "+clearance,
      a+" "+clearance+" that for "+b,
      a+" with that taxi clearance for "+b,
    ]){
      const p=check(msg);
      assert.equal(p.act,answer,msg+" "+JSON.stringify(p));
      if(!answer)assert(p.issue);
      assert.equal(w.need,phase);
    }
  }
  if(phase==="land"){
    const pos=us+" with that "+other+" in sight "+clearance;
    assert.equal(check(pos).act,"land");
    assert.equal(check(us+" with that wind "+clearance).act,"land");
  }
  assert(!inspectCall(w,flight.help().example,true).local.issue);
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
// A CTAF question can name a particular aircraft, even if the same
// type is on frequency twice. Exercise the actual speech normalizer.
const planes=new Map(tails.map(tail=>[tail,{actor:{tail,short:"Skyhawk"},phase:"final"}]));
function question(text){
  const n=normalizeAviationText(text);
  return positionQuery(n.words.join(" "),n.digitText,{short:"Twin Star"});
}
for(const id of tails)for(const name of [id,id.slice(-3)]){
  for(const address of [spellString(name),name,"N"+name,"November "+spellString(name)]){
    const call="Skyhawk "+address+", say your position";
    const q=question(call);
    assert.equal(q.tail,name,call);
    assert.equal(addressedTraffic(q,planes,null),planes.get(id),call);
  }
}
for(const call of ["Skyhawk on a two mile final","Skyhawk holding short of runway one two",
  "traffic entering on the forty five","Cherokee departing runway two four at Bravo",
  "Bonanza flying heading two three zero","traffic at 1200 feet"]){
  assert.equal(question(call).tail,null,call);
}
assert.equal(normalizeAviationText("Skyhawk 09K at 10K").digitText,"skyhawk 09k at 10000");
assert.equal(normalizeAviationText("maintain 2K").digitText,"maintain 2000");
assert.equal(addressedTraffic(question("Skyhawk two one niner Lima Bravo, say position"),planes,null),null);
// Check questions and spacing reports against a moving CTAF aircraft,
// including the text input path where a registration is one token.
let state=1361;
const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
for(const id of tails){
  const cfg=makeCast({type:"Skyhawk"},{student:id,deck:2,bag:tails.filter(t=>t!==id)},random);
  const ids=cfg.cast.ids,other=Object.keys(ids).find(key=>ids[key]===id);
  if(other)ids[other]=ids["tr-mooney"];
  ids["tr-mooney"]=id;
  const {w}=pilot({field:"KSQA",mission:"free",start:"arrival",seed:4,wind:240,...cfg});
  const call=ctafSpacing(w);
  assert.match(call,/behind the Mooney on final/);
  for(const name of [id,id.slice(-3)])for(const voice of [true,false]){
    const address=voice?spellString(name):name;
    const q=w.preview("Mooney "+address+", say your position, "+w.cs.fullSpoken,voice);
    assert.equal(q.act,"query",address);
    assert.equal(q.tail,name,address);
    const report=call.replace("the Mooney","the Mooney "+address);
    assert.equal(w.preview(report,voice).act,"report",report);
  }
  assert.ok(w.preview(call.replace("the Mooney","the Mooney Eight Eight Golf Quebec")).issue,id);
}
console.log("Verified",asked,"conflicting IDs and",repaired,"valid calls or corrections across the roster.");
