// Fictional operators on the two towered fields. An airline trip uses its
// company name and flight number, never an N-number or a shortened suffix.
import {speakRunway} from "../radio/js/callsign.js?v=90d7710226";
import {ends,taxiName} from "./runways.js?v=90d7710226";

const trip=(name,number,words,model,voice)=>({
  id:"airline-"+number,call:name+" "+number,short:name,tail:number,
  spoken:name+" "+words,airline:true,model,voice,role:"traffic1",
  type:model==="regional"?"regional jet":"Boeing seven thirty seven"
});
export const airlines=[
  trip("Cascade","452","four fifty two","regional","am_eric"),
  trip("Cascade","827","eight twenty seven","regional","af_aoede"),
  trip("Coastline","216","two sixteen","b738","am_onyx"),
  trip("Coastline","635","six thirty five","b738","af_jessica")
];
export const reciprocal=(field,rw)=>ends[field].find(o=>o.heading===(parseInt(rw)*10+180)%360&&o.rw.endsWith(rw.endsWith("L")?"R":"L"));
export function airlineLines(field,rw,a){
  const big=field==="KSQX",name=big?"Summit":"Liberty";
  const {entry,via}=ends[field].find(o=>o.rw===rw);
  const off=reciprocal(field,rw);
  const runway="Runway "+speakRunway(rw),exit=taxiName[off.entry];
  const path=taxiName[via]+", "+taxiName[entry],toGate=taxiName[off.via];
  const tower="one one eight point "+(big?"three":"one");
  const id=a.spoken,base=a.id+"."+field+"."+rw+".";
  const lines=new Map();
  const add=(part,station,text,pilot=false)=>lines.set(part,{key:base+part,station,text,airline:true,
    role:pilot?a.role:station,voice:pilot?a.voice:null,who:pilot?a:null,addressee:pilot?null:a,target:a.id,own:false});
  const crew=(part,text,station="tower")=>add(part,station,text,true);
  const atc=(part,text,station="tower")=>add(part,station,id+", "+text+".");
  const even=Number(a.tail)%2===0;
  crew("inbound",name+" Tower, "+id+(even?", with you on final for ":", on the visual for ")+runway+".");
  atc("land",name+" Tower, "+runway+", cleared to land");
  crew("landRead",even?"Cleared to land, "+runway+", "+id+".":runway+", cleared to land, "+id+".");
  atc("go","go around, fly runway heading");
  crew("goRead","Going around, runway heading, "+id+".");
  atc("exit","turn off at "+exit+", contact Ground point "+(big?"niner":"seven")+" when clear");
  crew("exitRead",exit+", then Ground point "+(big?"niner":"seven")+", "+id+".");
  crew("inCall",name+" Ground, "+id+", clear of "+runway+" at "+exit+", for the terminal.","ground");
  atc("park","taxi to the terminal via "+toGate,"ground");
  crew("parkRead","To the terminal via "+toGate+", "+id+".","ground");
  crew("taxi",name+" Ground, "+id+", at the terminal, ready to taxi.","ground");
  atc("route",runway+", taxi via "+path+", hold short of "+runway,"ground");
  crew("taxiRead","Via "+path+", hold short of "+runway+", "+id+".","ground");
  atc("tower","contact "+name+" Tower "+tower,"ground");
  crew("towerRead",tower+", "+id+".","ground");
  crew("ready",name+" Tower, "+id+", holding short of "+runway+", ready for departure.");
  atc("wait","hold short of "+runway+", traffic on final");
  crew("waitRead","Holding short "+runway+", "+id+".");
  atc("hold","hold position");
  crew("holdRead","Holding position, "+id+".");
  atc("out","fly runway heading, "+runway+", cleared for takeoff");
  crew("outRead","Runway heading, cleared for takeoff "+runway+", "+id+".");
  atc("handoff","contact Departure one two five point two");
  crew("handoffRead","One two five point two, "+id+".");
  crew("dep","Squawk Departure, "+id+", climbing out, runway heading.","departure");
  atc("climb","Squawk Departure, radar contact, climb and maintain one zero thousand","departure");
  crew("climbRead","Climb and maintain one zero thousand, "+id+".","departure");
  return lines;
}
// The advisory stays inside the clearance. The prefix/suffix is recorded
// in each Tower voice and references only a previous same-runway movement.
export const wakeLines=new Map();
for(const [kind,who] of [["regional","regional jet"],["b738","Boeing seven thirty seven"]]){
  wakeLines.set("tower.wake"+kind+"roll","Caution wake turbulence, "+who+" just departed straight out.");
  wakeLines.set("tower.wake"+kind+"off","Caution wake turbulence, "+who+" just landed.");
}
// On first contact the facility belongs directly after the callsign.
for(const [key,text] of [...wakeLines])wakeLines.set(key+".summit","Summit Tower, "+text[0].toLowerCase()+text.slice(1));
