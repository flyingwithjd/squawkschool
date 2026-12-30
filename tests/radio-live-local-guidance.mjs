// Help, speech grading, and the airplane track should agree when wind
// reverses at Liberty and at both self-announce fields.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";
import {directions} from "../radio-live/flight.js";
import {radial,sector} from "../radio-live/routes.js";
import {speakRunway,spellString} from "../radio/js/callsign.js";
import {positions} from "../radio/js/pilot-meaning.js";

const locations=[["KSQA",240,"northwest","south"],["KSQA",60,"southeast","north"],
  ["KSQT",300,"southwest","north"],["KSQT",120,"northeast","south"]];
const opposite=hand=>hand==="right"?"left":"right";
const delta=(a,b)=>(b-a+540)%360-180;
const bearing=(a,b)=>Math.abs(delta(a,b))<3;
const heading=(a,b)=>assert.ok(bearing(a,b),a+"° vs "+b+"°");
const turn=(a,b)=>delta(a,b)>0?"right":"left";
const angle=(a,turn)=>(a+(turn==="right"?90:270))%360;
let flights=0,positives=0,negatives=0;
function setup(field,wind,mission,seed=17,direction="north",idle=0){
  const s=pilot({field,wind,mission,seed,direction},idle),{w,air}=s;
  flights++;
  if(process.env.CLOCK)air.duration=q=>recordedSeconds(w,q);
  assert.equal(w.frame.hdg,wind);
  s.check=(words,ok=true)=>{
    const result=w.preview(words,true);
    if(ok){
      assert.ok(!result.issue&&result.act,words+" / "+result.hint);
      positives++;
    }else{
      assert.ok(result.issue,words+" / "+JSON.stringify(result));
      negatives++;
    }
  };
  return s;
}

// An incorrect intersection cannot be rescued by an alternate spelling.
for(const [field,wind] of locations){
  const s=setup(field,wind,"pattern"),{w,flight}=s,f=w.field;
  const rw="Runway "+speakRunway(f.rw);
  s.drive(w=>w.need==="departure");
  const at=place=>f.short+" traffic, "+w.cs.fullSpoken+", holding short of "+rw+" at "+place+" for traffic, "+f.short+".";
  for(const place of [f.hold,f.hold.replace("Alpha","Alfa"),f.ops.entry,"taxiway "+f.ops.entry])s.check(at(place));
  for(const place of [f.exit,f.exit.replace("Alpha","Alfa"),f.ops.off,"Delta","M"])s.check(at(place),false);
  s.drive(w=>w.need==="clear");
  heading(w.own.hdg,angle(wind,f.ops.hand));
  const text=flight.help().example;
  assert.ok(text.includes(f.exit));
  for(const place of [f.exit,f.exit.replace("Alpha","Alfa"),f.ops.off])s.check(text.replace(f.exit,place));
  for(const place of [f.hold,f.hold.replace("Alpha","Alfa"),f.ops.entry,"Delta","M"])s.check(text.replace(f.exit,place),false);
  s.complete();
}

// A direct entry starts on the far side. The 45 starts on the pattern
// side, including after a teardrop. Display the current range, not the
// side the airplane occupied during the initial ten-mile report.
for(const text of ["1.8 miles north","north of the field 1.8 miles"])
  assert.equal(positions(text)[0][1],"1.8");
for(const [field,wind,far,diagonal] of locations)for(const mission of ["midfield","overfly","inbound"]){
  const s=setup(field,wind,mission,3),{w,flight}=s;
  const direct=mission==="midfield";
  if(!direct){
    assert.equal(w.entry.sector,sector(w));
    assert.ok(flight.help().example.includes("ten miles "+sector(w)));
    assert.equal(w.entry.sector===far,mission==="overfly");
    heading(w.own.hdg,(radial(w)+180)%360);
    if(mission==="overfly"){
      s.drive(w=>w.need==="overhead");
      assert.equal(w.own.p.ft,1500);
      assert.ok(w.frame.range(w.own.p)<.35);
    }
    s.drive(w=>w.need==="on45");
    heading(w.own.hdg,(wind+180+(w.field.side==="right"?45:-45))%360);
  }
  assert.equal(w.own.p.ft,1000);
  const {example,detail}=flight.help();
  const miles=w.frame.range(w.own.p).toFixed(1),place=sector(w);
  const marker=direct?"making":"on the";
  const say=position=>example.replace(marker,position+", "+marker);
  assert.equal(place,direct?far:diagonal);
  assert.ok(detail.includes(miles+" NM "+place+" · 1,000 ft MSL"),detail);
  s.check(say(miles+" NM "+place));
  s.check(say(miles+" NM "+place+" at one thousand feet"));
  s.check(say("one point "+spellString(miles.at(-1))+" miles "+place));
  s.check(say("two miles "+place));
  s.check(say("eight miles "+place),false);
  s.check(say("two miles "+(direct?diagonal:far)),false);
  s.check(say("at one thousand five hundred"),false);
  s.complete();
}

for(const wind of [140,320]){
  const reverse=wind===140;
  for(const [seed,lane,near,far] of [[17,"Alpha",["Echo","Sierra"],["Hotel","Kilo"]],
    [3,"Bravo",["Foxtrot","Mike"],["Delta","Whiskey"]]])for(const runup of [false,true]){
    const s=setup("KSQM",wind,"pattern",seed),{w,air,flight}=s;
    const [exit,entry]=reverse?far:near,[wrongExit,wrongEntry]=reverse?near:far;
    const apron=reverse===(lane==="Bravo")?"right":"left",onto=opposite(apron);
    assert.equal(w.field.taxiway,lane);
    const firstHeading=w.own.hdg;
    let inboundTurn=false;
    s.drive(w=>!!w.done,(w,h)=>{
      const text=h.example,line=air.lastOwn?.text;
      if(w.need==="ramp")return runup?h.alternative.replace("progressive taxi","progressive taxi to the run-up area"):h.alternative;
      if(w.need==="first"){
        for(const part of [apron+" on "+lane,"hold short of "+exit])assert.ok(text.includes(part)&&line.includes(part));
        s.check(text.replace(apron+" on",onto+" on"),false);
      }
      if(w.need==="second"){
        assert.equal(turn(firstHeading,w.own.hdg),apron);
        heading(w.own.hdg,(wind+180)%360);
        assert.ok(text.includes("hold short of "+entry)&&line.includes("hold short of "+entry));
        s.check(text.replace(entry,wrongEntry),false);
      }
      if(w.need==="last"){
        assert.ok(text.includes(onto+" on "+entry)&&line.includes(onto+" on "+entry));
        s.check(text.replace(onto+" on",apron+" on"),false);
      }
      if(w.need==="departure"){
        heading(w.own.hdg,angle((wind+180)%360,onto));
        assert.ok(text.includes("at "+entry));
        for(const wrong of [wrongEntry,wrongEntry[0],"A4"])s.check(text.replace(entry,wrong),false);
        for(const position of ["at "+entry[0],"at taxiway "+entry,"on taxiway "+entry+" holding short of"]){
          const words="Liberty Tower, "+w.cs.fullSpoken+", "+position+" Runway "+w.field.rw+", ready for departure, northbound";
          s.check(words);
          const radar=w.preview(words+", request flight following");
          assert.ok(radar.act==="requestRadar"&&!radar.waiting,words);
        }
      }
      if(w.need==="exitOnly"||w.need==="exit"&&w.exitTurn){
        assert.ok(text.includes(exit));
        if(w.own.phase==="rollout"){
          assert.ok(text.includes(onto+" at "+exit));
          s.check(text.replace(onto+" at",apron+" at"),false);
          s.check(text.replace(onto+" at","clear "+w.field.rw+" at"),false);
        }
      }
      if(w.need==="clear"){
        heading(w.own.hdg,angle(wind,onto));
        assert.ok(text.includes("at "+exit));
        s.check(text.replace(exit,wrongExit),false);
        s.check(w.cs.fullSpoken+", request progressive taxi.",false);
        return runup?text.replace("taxi to the FBO ramp","request progressive taxi"):text.replace("taxi","request progressive taxi");
      }
      if(w.need==="park"){
        assert.ok(line.includes(apron+" on "+lane)&&text.includes(apron+" on "+lane));
        s.check(text.replace(apron+" on",onto+" on"),false);
        inboundTurn=true;
      }
      return text;
    });
    assert.ok(inboundTurn&&!w.done.incomplete);
    assert.equal(s.phases.has("runup"),runup);
  }

  // Join while another aircraft is taxiing. A hold at the ramp
  // should never be graded or described as a hold at the runway exit.
  {
    const s=setup("KSQM",wind,"depart-ramp",0,"north",1),{w,flight,air}=s;
    s.until(()=>flight.canJoin&&!air.active&&[...w.planes.values()].some(a=>a.phase==="taxi"&&a.remaining>15),900);
    assert.ok(flight.join());
    s.send(flight.help().alternative);
    s.drive(w=>w.need==="surfaceHold");
    assert.equal(w.own.phase,"ramp");
    assert.match(flight.help().example,/holding position on the ramp/);
    s.check("Holding on the ramp for traffic on "+w.field.taxiway+", "+w.cs.fullSpoken);
    s.check("Holding position on "+w.field.exit+", "+w.cs.fullSpoken,false);
    s.check("Holding position in the run-up area, "+w.cs.fullSpoken,false);
    s.complete();
  }

  // Departure's instruction, the readback, and the resulting track
  // must rotate together, in either turn direction.
  for(const seed of [3,6]){
    const s=setup("KSQM",wind,"vectors",seed),{w,air,flight}=s;
    s.drive(w=>w.need==="vector");
    const base=Number(air.lastOwn.key.match(/initial(\d+)-/)[1]);
    const target=(base-320+wind+360)%360||360;
    const words=spellString(String(target).padStart(3,"0")).toLowerCase();
    const side=turn(wind,target);
    const phrase=side+" heading "+words;
    assert.ok(air.lastOwn.text.includes(phrase));
    const text=flight.help().example;
    assert.ok(text.includes(phrase));
    s.check(text.replace(phrase,opposite(side)+" heading "+words),false);
    s.check(text.replace(words,"two four zero"),false);
    s.send();
    assert.equal(w.radar.heading,target);
    s.until(()=>bearing(w.own.hdg,target),30);
    s.complete();
  }
}

// Every supported compass/straight-out choice ends up on the announced
// heading, including turns back toward the reciprocal runway direction.
for(const [field,wind] of [...locations,["KSQM",140],["KSQM",320]]){
  for(const [index,direction] of directions.entries()){
    const s=setup(field,wind,"departure",index+7,direction),{w}=s;
    s.complete();
    assert.equal(w.depart,direction);
    heading(w.own.hdg,direction==="straight"?wind:index*45);
  }
}
console.log({flights,positives,negatives});
