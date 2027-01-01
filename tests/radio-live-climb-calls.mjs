// A CTAF pilot reporting "off six, left closed traffic" is airborne.
// Exercise actual key-down through flight decisions, including a second lap.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";
import {spellString} from "../radio/js/callsign.js";
import {onGoWindow} from "../radio-live/ctaf.js";
let checks=0;
for(const [field,wind] of [["KSQA",60],["KSQT",120]])for(const touch of [false,true]){
  const s=pilot({field,wind,seed:1,mission:"free",start:"ramp",direction:"north",type:"Skyhawk",tail:"N9484T"});
  const {w,air}=s;
  air.duration=q=>recordedSeconds(w,q);
  const side=w.field.side,opp=side==="right"?"left":"right";
  const airport=w.field.short,rw=spellString(String(w.field.rw)),wrong=field==="KSQA"?"two four":"three zero";
  const line=(body,id=w.cs.fullSpoken)=>airport+" traffic, "+id+" "+body+", "+airport;
  const off="is off "+rw+", "+side+" closed traffic";
  const probe=(tests)=>{
    assert(air.key());
    try{
      for(const [text,action,depart] of tests)for(const voice of [true,false]){
        const p=w.preview(text,voice);
        const info=JSON.stringify({text,voice,p,field,touch,phase:w.own.phase,need:w.need});
        if(action){
          assert.equal(p.act,action,info);
          assert.equal(p.depart,depart,info);
        }else assert.ok(p.issue,info);
        checks++;
      }
    }finally{air.unkey();}
  };
  if(!touch)probe([[line(off)],[line("on the go "+rw+" "+side+" closed traffic")]]);
  if(touch){
    s.drive(()=>onGoWindow(w),(w,h)=>["final","base","report"].includes(w.need)&&!w.touches?h.example?.replace("full stop","touch and go"):undefined);
    if(w.own.phase==="rolling")probe([[line(off)],[line("on the go "+rw+" "+side+" closed traffic"),"onGo","closed"]]);
  }
  s.drive(()=>w.own.phase==="climb"&&w.own.p.ft>100);
  assert.equal(!!w.touches,touch);
  probe([
    [line(off),"climbReport","closed"],
    [line("just off of runway "+rw+" staying in "+side+" traffic"),"climbReport","closed"],
    [line("off runway "+rw+" departing northbound"),"climbReport","north"],
    [line("is off "+wrong+" "+side+" closed traffic")],
    [line("is off "+rw+" "+opp+" closed traffic")],
    [line("off runway "+rw+" at Alpha")],
    [line("off runway "+rw+" departing northbound southbound")],
    [line("off runway "+rw+" not staying in "+side+" closed traffic")],
    [line("off runway "+rw+" departing northbound","Skyhawk seven five eight Alpha Victor")],
    [line("is off "+rw+" and off "+wrong+" "+side+" closed traffic")],
    [line("cleared for takeoff runway "+rw)]
  ]);
  assert.equal(w.depart,"closed");
  const depart=field==="KSQT"?!touch:touch;
  s.send(line(depart?"just off runway "+rw+" departing northbound":off),{voice:true});
  assert.equal(w.depart,depart?"north":"closed");
  s.until(()=>w.own.phase!=="climb",45);
  if(depart){
    assert.notEqual(w.own.phase,"crosswind");
    assert.notEqual(w.need,"leaving");
  }else assert.equal(w.own.phase,"crosswind");
}
console.log("Departure calls passed",checks,"checks, initial climb and touch-and-go at both CTAF airports.");
