import assert from "node:assert/strict";
import {radioIDs,selectCall,explainIdentity,asID,disputedDigits} from "../radio-live/identity.js";
import {callBeams,heardGroups,identifierRuns} from "../radio/asr/p1/call-beams.mjs";
import {makeCast} from "../radio-live/roster.js";
import {Flight} from "../radio-live/flight.js";
import {inspectCall,Receiver} from "../radio-live/receiver.js";
import {pilot} from "./radio-live-driver.mjs";
import {tails} from "../radio-live/cast.js";
import {evaluateTransmission} from "../radio/js/evaluator.js";
import {spellString,buildCallsign} from "../radio/js/callsign.js";

const ids=new Set(["172SP","2SP","5288B","88B","289FX","9FX","860QY","0QY","9484T","84T"]);
const dispute=(a,b,scores=[.55,.45])=>[{text:a,scores:[.43,.5]},{text:b,scores}];
const select=(a,b,scores)=>selectCall(a,dispute(a,b,scores),ids);
const full="skyhawk one seven two sierra papa";
// After a two-part check-in the secondary recognizer can disagree
// about a digit even though the displayed ID is correct both times.
// Ground needs the parking location and ATIS before issuing a route.
for(const field of ["KSQX","KSQM"])for(const controls of ["pilot","auto"]){
  const s=pilot({field,controls,mission:"free",wind:140,seed:1,tail:"N575Y",rotate:false});
  const {w,flight,air}=s,station=w.field.short.toLowerCase()+" ground ";
  const id="skyhawk five seven five yankee",request=id+" is looking for taxi instructions";
  const spot=field==="KSQX"?"north ramp":"fbo ramp";
  const wait=()=>{s.until(()=>air.active?.own);s.until(()=>!air.busy);};
  s.send(station+id,{voice:true});wait();
  assert.match(w.lastReply,/^ground\.goAhead/);
  assert.ok(w.contact);
  const alt=request.replace("seven","seven seven");
  const beams=dispute(request,alt);
  assert.ok(disputedDigits(request,beams,new Set(["575Y"])));
  const rx=Object.assign(Object.create(Receiver.prototype),{
    w,flight,paused:false,state:"",generation:0,prefs:{volume:0},
    ui:{changed(){},alert(){}},audio:{isMuted:()=>true,unlock(){},playKeyDown(){},setMicActive(){},playSquelchTail(){}},
    input:{ready:true,async start(opts){opts.onReady();opts.onRelease();opts.onEnd(request,null,{beams});}},
    secondReading(){return null;}
  });
  assert.ok(air.key());
  const check=(line,voice=true)=>{
    air.atKey.disputedID=line;
    return inspectCall(w,line,voice).local;
  };
  for(const word of ["looking","asking","ready"]){
    for(const sound of ["for","four"]){
      const line=id+" "+word+" "+sound+" taxi instructions";
      assert.equal(check(line).act,"groundStart",line);
    }
  }
  assert.equal(check(request+" from the "+spot).act,"groundStart");
  assert.equal(check(request+" with information "+w.weather.atisWord).act,"groundStart");
  for(const [phrase,progressive] of [["asking for taxi instructions",false],
    ["looking for taxi instructions",false],["asking for progressive taxi instructions",true],
    ["request taxi instructions one turn at a time",true]]){
    const line=id+" "+phrase;
    const {sentence}=inspectCall(w,line,true);
    const q=w.preview(line,true,{sentence,result:{best:"progressive",score:.9,margin:.78}});
    assert.equal(q.act,"groundStart",phrase);
    assert.equal(q.progressive,progressive,phrase);
  }
  const complete=request+" from the "+spot+" with information "+w.weather.atisWord;
  assert.equal(check(complete).reply,"sayFull");
  assert.equal(check(complete,false).act,"groundStart");
  for(const line of [alt,request.replace("seven","six"),request.replace("five seven","seven"),
      id+" sorry i mean november five seven six yankee requesting taxi",
      id+" november one seven two sierra papa request taxi",
      id+" not looking for taxi instructions",id+" not ready four taxi",request+" runway two seven"]){
    assert.ok(check(line).issue,line);
  }
  air.unkey(0);
  rx.start();
  assert.equal(air.received.at(-1).text,request);
  assert.equal(air.received.at(-1).act,"groundStart");
  wait();
  assert.equal(w.need,"spot");
  assert.match(w.lastReply,/^ground\.(?:northSpot|saySpot)/);
  assert.ok(!w.own.track&&!w.pilot?.ground.permit);
  s.send(id+" on the "+spot,{voice:true});wait();
  assert.equal(w.need,"atis");
  assert.ok(!w.own.track&&!w.pilot?.ground.permit);
  s.send(id+" with information "+w.weather.atisWord,{voice:true});wait();
  assert.notEqual(w.need,"atis");
  assert.notEqual(w.need,"ramp");
  assert.equal(w.own.phase,"ramp");
  assert.equal(w.retries,0);
}
// A different phonetic ending can belong to a second caller. These
// are the word and symbol outputs, before any controller decision.
{
  const mine=new Set(["172SP","2SP"]);
  const other="november four one two mike";
  const first={id:"172SP",score:.96},second={id:"412M",score:.83};
  const group=[[first,second],[first]];
  function doubt(line,heard=group){
    const beam=[{text:line,scores:[.86,.74]}];
    return disputedDigits(line,beam,mine,heard);
  }
  const runway="cleared to land runway one four right";
  const call=runway+" "+full;
  for(const type of ["november","skyhawk","piper","twin star","vision jet"]){
    const secondCall=type+" four one two mike";
    for(const bridge of ["so","three","start turning","uh"]){
      assert.ok(doubt(call+" "+bridge+" "+secondCall),bridge);
    }
    assert.ok(doubt(full+" was at taxi clearance for "+secondCall));
    assert.ok(doubt(full+" six "+secondCall+" "+runway));
    assert.ok(!doubt(secondCall+" sorry i mean "+full+" "+runway,[[second,first],[first]]));
  }
  assert.ok(doubt(call+" sorry a skyhawk clipped two mike",[[first],[first]]));
  assert.ok(doubt("liberty ground "+full+" make traffic "+other+" at the ramp ready to taxi with traffic"));
  assert.ok(!doubt(call+" make traffic "+other+" on short final"));
  assert.ok(!doubt(call+" we have "+other+" sight"));
  assert.ok(!doubt(call+" i have "+other+" still in sight"));
  assert.ok(doubt(call+" "+other+" we have the weather"));
  for(const cue of ["following","behind","giving way to","next to","waiting for","waiting four",
      "holding for","holding four","holding short for","ready for","negative contact"]){
    const request="liberty ground "+full+" "+cue+" "+other+" at the ramp ready to taxi";
    assert.ok(!doubt(request),request);
  }
  for(const phrase of ["is crossing","on short final","passing left to right","on the runway","in sight"]){
    const report=call+" "+other+" "+phrase;
    assert.ok(!doubt(report),report);
  }
  for(const phrase of ["with information","hold short of taxiway","taxi via","at taxiway"]){
    assert.ok(!doubt(full+" "+phrase+" november four mike request taxi"),phrase);
  }
  assert.ok(!doubt(call+" november one seven two sierra papa"));
  assert.ok(!doubt(call+" "+other,[[first,{...second,score:.15}],[]]));
  assert.ok(!doubt(call+" "+other,[[second,first],[]]));
  for(const cue of ["correction","emergency","going around","mayday","pan pan"]){
    assert.ok(!doubt(cue+" "+call+" "+other));
  }
}

// One decoder split “niner” into “niner nine”. A six-character
// competitor loses only when every symbol reading and the total
// word scores both agree. A plausible longer ID still needs a retry.
{
  const heard="skyhawk nine one four charlie alpha ready to taxi";
  const longer=heard.replace("nine ","niner nine ");
  const groups=id=>[[{id,score:.999}],[{id,score:.997}]];
  const own=new Set(["914CA"]);
  const transcript=dispute(heard,longer,[.03,.56]);
  assert.ok(!disputedDigits(heard,transcript,own,groups("914CA")));
  assert.ok(disputedDigits(heard,transcript,own));
  assert.ok(disputedDigits(heard,transcript,own,[groups("914CA")[0],[]]));
  assert.ok(disputedDigits(heard,transcript,own,groups("9914CA")));
  assert.ok(disputedDigits(heard,dispute(heard,longer,[.59,.67]),own,groups("914CA")));
  assert.ok(disputedDigits(heard,dispute(heard,heard.replace("nine ","seven nine "),[.47,.58]),own,groups("914CA")));
  const shorter=heard.replace("alpha ","");
  assert.ok(disputedDigits(shorter,dispute(shorter,longer.replace("alpha ",""),[.03,.56]),new Set(["914C"]),groups("914C")));
}
// If the independent digit reader hears a second similar ID, ask for
// identification. A single weak timing or a traffic report isn't enough.
{
  const msg="cleared to land runway one four right "+full;
  const voices=[{text:msg,scores:[.83,.64,.8]}];
  const names=(a,b,p=.9)=>[{id:a,score:.87},{id:b,score:p}];
  const solid=names("172SP","173SP"),short=names("172SP","3SP");
  assert.ok(disputedDigits(msg,voices,ids,[solid,[],short]));
  const heard=msg+" right delta seven zero";
  const competing=msg+" correction two seven zero";
  const unclear=(line,other=competing,votes=[.17,.23])=>
    disputedDigits(line,dispute(line,other,votes),ids);
  assert.ok(unclear(heard));
  assert.ok(!unclear(heard,competing,[.38,.001]));
  assert.ok(!unclear(heard,competing.replace("seven zero","eight zero")));
  assert.ok(!unclear(heard,competing.replace("one seven two","one three two")));
  for(const t of ["turn right heading","via delta","exit delta","traffic at","maintain",
      "contact ground","runway","squawk","going around"]){
    assert.ok(!unclear(msg+" "+t+" two seven zero"),t);
  }
  for(const evidence of [[solid,[],[]],[solid,names("172SP","173SP",.2),[]],
      Array(3).fill(names("172SP","2SP")),Array(3).fill(names("172SP","173SR")),
      Array(3).fill(names("173SP","172SP"))]){
    assert.ok(!disputedDigits(msg,voices,ids,evidence));
  }
  for(const clause of ["following November one seven three sierra papa","traffic in sight",
      "giving way to the other skyhawk","going around","correction"]){
    assert.ok(!disputedDigits(msg+" "+clause,voices,ids,[solid,solid,short]));
  }
}
// A count belongs to what was spoken. Neither the roster nor the
// expected answer can insert it or change the rest of the readback.
{
  const shorter="holding position skyhawk five two eight bravo";
  const longer=shorter.replace("eight","double eight");
  const other=shorter.replace("eight","triple eight");
  const shortOnly=new Set(["528B"]),longOnly=new Set(["5288B"]);
  const votes=(a,b,alt=longer)=>[{text:shorter,scores:a},{text:alt,scores:b}];
  const strong=votes([.11,.16],[.7,.65]);
  for(const set of [ids,shortOnly,longOnly,new Set(["528B","5288B"]),new Set(["172SP"])]){
    assert.equal(selectCall(shorter,strong,set),longer);
    assert.equal(selectCall(shorter,votes([.8,.9],[.12,.04]),set),shorter);
    assert.equal(selectCall(shorter,votes([.4,.1],[.55,0]),set),shorter);
    assert.equal(selectCall(shorter,votes([.04,.1],[.6,.7],longer.replace("holding position","taxi via bravo")),set),shorter);
    assert.equal(selectCall(shorter,[...strong,{text:other,scores:[.1,.1]}],set),shorter);
  }
  assert.equal(selectCall(shorter,strong,null),shorter);
  assert.equal(selectCall(shorter,[strong[1]],ids),shorter);
  assert.equal(selectCall(longer,strong,shortOnly),longer);
  const split=votes([.53,.6],[.38,.25]);
  assert.equal(selectCall(shorter,split,ids),shorter);
  assert.ok(disputedDigits(shorter,split,shortOnly));
  assert.ok(!disputedDigits(shorter,split,longOnly));
  assert.ok(!disputedDigits(shorter,votes([.74,.9],[.15,.06]),shortOnly));
  for(const prefix of ["negative ","unable ","emergency ","mayday ","pan pan ","going around ","correction "]){
    const beams=strong.map(r=>({...r,text:prefix+r.text}));
    assert.equal(selectCall(prefix+shorter,beams,shortOnly),prefix+shorter);
    assert.ok(!disputedDigits(prefix+shorter,beams,shortOnly));
  }
  for(const line of ["runway double three left","at taxiway double bravo","squawk double two one zero",
                     "following the skyhawk five two double eight bravo"]){
    const raw=line.replace("double ","");
    const terms=[{text:raw,scores:[.1,.1]},{text:line,scores:[.8,.7]}];
    assert.equal(selectCall(raw,terms,ids),raw);
  }
}
const broken="skyhawk one seven two get papa";
assert.equal(select(broken,full),full);
assert.equal(select("skyhawk two get papa","skyhawk two sierra papa"),"skyhawk two sierra papa");
assert.equal(select("november zero that yankee","november zero quebec yankee"),"november zero quebec yankee");
assert.equal(select(broken,full,[.02,.01]),broken);
assert.equal(select(broken,full,[.79,0]),broken);
assert.equal(selectCall(broken,[{text:full,scores:[.9]}],ids),broken);
assert.equal(selectCall(broken,dispute(broken,full),new Set(["2SP"])),broken);
assert.equal(selectCall(broken,dispute(broken,full),null),broken);
assert.equal(selectCall(broken,null,ids),broken);
assert.equal(selectCall(null,null,ids),null);
assert.equal(selectCall(broken,[...dispute(broken,full),
  {text:"skyhawk one seven two kilo papa",scores:[.15,.25]}],new Set([...ids,"172KP"])),broken);
for(const [a,b]of [
  ["skyhawk one seven six sierra papa",full],["skyhawk one seven sierra papa",full],
  ["skyhawk one seven two sierra",full],["skyhawk one seven two sierra alpha",full],
  ["skyhawk two sierra papa",full],
  ["skyhawk one seven zero two sierra papa",full],
  ["skyhawk one seven day sierra papa",full],["skyhawk one seven day two sierra papa",full],
  ["skyhawk one seven two ten papa",full],["skyhawk one seven two alpha papa",full],
  ["skyhawk one seven two for papa",full],["skyhawk one seven two four papa",full],
  ["skyhawk one seven two hold papa",full],["skyhawk one seven two negative papa",full],
  ["skyhawk one seven two short papa",full],["skyhawk one seven two to papa",full],
  ["skyhawk one seven two twelve papa",full],
  ["runway one four right "+broken,"runway one four left "+full],
  ["two thousand "+broken,"three thousand "+full],
  ["taxi via bravo "+broken,"taxi via alpha "+full],
  ["not cleared "+broken,"cleared "+full],
  ["correction "+broken,"correction "+full],
  ["negative "+broken,"affirm "+full],
  ["squawk one seven two get papa","squawk one seven two sierra papa"],
  ["heading one seven two get papa","heading one seven two sierra papa"]
]){
  assert.equal(select(a,b),a,a);
}
const words=["","skyhawk","two","sierra","papa"];
const common=String.fromCharCode(1,2,3,4);
const plain=callBeams(words,[[{key:common,total:.81},{key:"",total:.18},{key:"1",total:.001}],[{key:common,total:.54}]]);
assert.deepEqual(plain,[{text:"skyhawk two sierra papa",scores:[.81,.54]}]);
assert.equal(asID("two eight niner foxTrot x ray"),"289FX");

// Disagreement about an additional digit should not silently complete a
// movement readback. An unambiguous call, a mismatched digit, a valid
// short form or a difference outside the ID is not evidence of a drop.
const doubt=(a,b,s)=>disputedDigits(a,dispute(a,b,s),ids);
assert(doubt(full,full.replace("seven","seven seven")));
assert(doubt("extend downwind skyhawk eight eight bravo","extend downwind skyhawk eight eight eight bravo",[.62,.10]));
assert(!doubt(full,full.replace("seven","seven seven"),[.33,.10]));
assert(!doubt(full,full.replace("seven","eight")));
assert(!doubt(full,full.replace("sierra","charlie")));
assert(!doubt("heading two "+full,"heading two two "+full));
assert(!doubt("cleared for two sierra papa","cleared four two sierra papa"));
assert(!doubt("going around "+full,"going around "+full.replace("seven","seven seven")));
assert(!doubt("correction "+full,"correction "+full.replace("seven","seven seven")));
assert(!disputedDigits(full,[{text:full,scores:[.4]}],ids));
{
  const frames=[0,2,2,0,8,8,0,8,3,29,29,26,0];
  const a=new Float32Array(64*frames.length);
  frames.forEach((symbol,i)=>a[i*64+symbol]=i===2?.64:.85);
  const [reading]=heardGroups(a,64);
  assert.equal(reading.id,"1772SP");
  assert.ok(reading.score>.84);
  assert.deepEqual(identifierRuns("1.772SP..4T89XYZ",Array(16).fill(.9)),[{id:"772SP",score:.9}]);
  const two=[[reading],[reading]];
  const options=dispute(full,full.replace("seven","seven seven"),[.03,.01]);
  assert(!disputedDigits(full,options,ids));
  assert(disputedDigits(full,options,ids,two));
  assert.equal(selectCall(full,options,ids),full);
  assert(!disputedDigits(full,options,ids,[two[0],[]]));
  assert(!disputedDigits(full,options,ids,[two[0],[{...reading,score:.07}]]));
  assert(!disputedDigits(full,options,ids,[two[0],[reading,reading]]));
  assert(!disputedDigits(full,[options[0]],ids,two));
  assert(!disputedDigits(full,options,new Set([...ids,reading.id]),two));
  for(const prefix of ["going around","emergency","correction","mayday","pan pan"]){
    assert(!disputedDigits(prefix+" "+full,options,ids,two));
  }
}
assert(!disputedDigits("skyhawk eight four tango",dispute("skyhawk eight four tango","skyhawk five eight four tango"),new Set(["84T","584T"])));
for(const [field,stop] of [["KSQM","ramp"],["KSQX","taxiRead"],["KSQT","ramp"]]){
  const sim=pilot({field,mission:"free",wind:140,seed:1,tail:"N172SP",start:"ramp",controls:"auto"});
  const {w,air,flight}=sim;
  sim.drive(s=>s.need===stop);
  const line=flight.help().example.toLowerCase(),before=w.preview(line,true);
  assert(!before.issue&&before.act,line);
  const longer=line.replace("two sierra papa","two two sierra papa");
  assert.notEqual(line,longer);
  const rx=Object.assign(Object.create(Receiver.prototype),{
    w,flight,paused:false,state:"",generation:0,prefs:{volume:0},
    ui:{changed(){},alert(){}},audio:{isMuted:()=>true,unlock(){},playKeyDown(){},setMicActive(){},playSquelchTail(){}},
    input:{ready:true,async start(opts){opts.onReady();opts.onRelease();opts.onEnd(line,null,{beams:dispute(line,longer)});}},
    secondReading(){return null;}
  });
  rx.start();
  assert.equal(rx.state,"");assert.equal(air.atKey,null);
  const entry=air.received.at(-1);
  assert.equal(entry.text,line);
  if(!w.field.tower){assert.equal(entry.act,before.act);continue;}
  assert.match(entry.hint,/call sign was unclear/);
  assert.equal(w.need,stop);
  assert.equal(w.own.phase,"ramp");
  sim.until(()=>sim.heard.some(q=>q.own&&q.key.endsWith(".sayFull"))&&!air.busy&&!w.pending);
  const clear=line.replace("skyhawk two sierra papa",full);
  assert.equal(sim.send(clear,{voice:true}).act,before.act);
}

let n=0,probes=0;
for(const field of ["KSQM","KSQX","KSQT","KSQA"]){
  let seed=100;
  const cfg=makeCast({type:"Skyhawk"},{},()=>((seed=Math.imul(16807,seed)>>>0)/4294967296));
  const w=new Flight({field,mission:"free",seed:105,...cfg}).world;
  assert(w.air.key());
  const atKey=radioIDs(w);
  const pilotID=w.cs.fullSpoken.toLowerCase();
  assert(atKey.has(w.cs.body));
  assert.equal(atKey.has(w.cs.shortChars),!w.field.tower);
  const a=[...w.planes.values()].find(z=>z.actor.tail&&atKey.has(z.actor.tail));
  assert(a);
  const text=a.actor.spoken.toLowerCase();
  if(w.field.tower){
    const before=w.field.short+" ground ";
    const wrong=before+text+" at the ramp ready to taxi with "+w.weather.atisWord;
    const {sentence,use,local}=inspectCall(w,wrong,true);
    assert.equal(local.reply,"sayFull");assert.equal(use,false);assert(!sentence);
    assert(local.hint.includes(a.actor.call)&&local.hint.includes(w.cs.fullSpoken),local.hint);
    const result={issue:true,reply:"sayFull"};
    for(const q of ["following "+text,text+" correction "+pilotID,pilotID+" traffic "+text,"was that for "+text+"?"]){
      assert.equal(explainIdentity(w,q,result),result);
    }
    w.air.short=true;
    assert(!radioIDs(w).has(w.cs.shortChars));
    w.air.unkey();
    assert(radioIDs(w).has(w.cs.shortChars));
  }else w.air.unkey();
  for(const tail of tails){
    const callsign=buildCallsign("N"+tail);
    const ctx={callsign,airport:w.airport,weather:w.weather,abbrevAllowed:true,includeBody:true,liveID:w.field.tower,voice:true};
    for(const sign of tails){
      for(const prefix of ["skyhawk ","november ",""])for(const short of [false,true]){
        const name=prefix+spellString(short?sign.slice(-3):sign);
        for(const q of ["negative "+name,"taxi via alpha hold short of hotel "+name]){
          const grade=evaluateTransmission(q,{callsign:true,requestRepeat:true},ctx);
          assert.equal(!!(grade.callsignOK||grade.passed),sign===tail,tail+" / "+q);n++;
        }
      }
    }
    if(w.field.tower){
      const test=new Flight({field,mission:"free",seed:105,tail:"N"+tail}).world;
      const who=test.field.short+" ground ";
      const request=" at the "+(test.field.metro?"north":"f b o")+" ramp with information "+test.weather.atisWord+" ready to taxi";
      const a=inspectCall(test,who+callsign.fullSpoken+request,true);
      const b=inspectCall(test,who+"November "+spellString(tail)+request,true);
      assert(a.use&&b.use);
      assert.equal(a.sentence,b.sentence);
      assert(!a.sentence.includes(callsign.body.toLowerCase()));
      assert.equal(a.local.act,"groundStart");probes++;
    }
  }
}
console.log("PASS",n,"whole-ID comparisons,",probes,"paired intent checks, wrong speaker feedback, acoustic and numeric protections");
