// The opposite parallel has its own apron and a light-aircraft departure
// in place of an ordinary ramp visit. Reuse that strip's recorded calls,
// keeping the actor, station and original voice on every transmission.
import {channelBook,radioFleet} from "../radio/data/frequency-calls.js?v=312a9326a0";
import {airportById,libertyEnds} from "./fields.js?v=312a9326a0";
import {point} from "../radio/js/frequency-motion.js?v=312a9326a0";
import {draw} from "./random.js?v=312a9326a0";
import {callTower} from "./metro-traffic.js?v=312a9326a0";
import {extraLines} from "./lines.js?v=312a9326a0";
import {operatingField,taxiName} from "./runways.js?v=312a9326a0";

const aliases={
  "toGround.stripBay":"runup","fromGround.stripBay":"runup",
  "toGround.stripEnd":"bayExit","fromGround.stripEnd":"bayExit",
  "toTower.stripReady":"ready",
  "fromTower.queueStrip":"holdLine","toTower.queueStrip":"hold",
  "fromTower.cancelStrip":"cancel","toTower.cancelStrip":"hold",
  "fromTower.launchStrip":"takeoff","toTower.launchStrip":"takeoff"
};
let originals;
export function addLibertyLines(f,book,mainText){
  if(!f.parallel)return;
  const base=airportById(f.id),other=operatingField(base,f.parallel);
  originals??=new Map([...channelBook(base),...extraLines(base)]);
  for(const a of radioFleet)for(const [part,name] of Object.entries(aliases)){
    const source=originals.get(a.id+"."+part.split(".")[0]+"."+name);
    const key=a.id+"."+part,text=mainText(other,source);
    const take=text===source.text?source.take||source.key:other.rw+"/"+source.key;
    book.set(key,{...source,key,text,take,alternateFor:null});
  }
  // Ramp check-in, run-up complete and frequency release use the
  // unchanged primary keys, including whole-address Tower releases.
}

// On this exercise clock let the parallel aircraft clear its first climb
// before releasing another departure. A student turning out or in a low
// approach may need the same space even when the pavement looks clear.
function open(w,a,readBack=false){
  if(w.runway||w.slot||w.stripTraffic&&w.stripTraffic!==a)return false;
  return ![w.own,...w.planes.values(),...w.traffic.offFrequency.values()].some(b=>{
    if(b===a)return false;
    if(["ready","entering","lined","rolling","braking","stopped","climb","low",
      "around","base","final","straightIn","initialClimb","crosswind"].includes(b.phase))return true;
    // Budget the initial clearance and readback before issuing a
    // clearance. At brake release those transmissions have finished.
    if(b.phase==="downwind"&&b.remaining<(readBack?20:35))return true;
    if(!["outbound","leaving","vectors","departStrip"].includes(b.phase)||b.p.ft>2500)return false;
    const f=w.frame;
    return b.p.u<0&&b.p.u>-6*f.nm&&Math.abs(b.p.v-a.gate.line.v)<1.6*f.nm;
  });
}

function launch(w,a){
  // A pilot can go around or turn through the departure path while
  // the clearance is being read back. Cancel before crossing the bar.
  if(!open(w,a,true)){
    w.traffic.exchange(a,"Tower",null,"cancelStrip","cancelStrip",{
      priority:9,life:Infinity,end:()=>{
        // A clearance is still outstanding until the pilot confirms
        // the hold. Do not free the other departure in mid-exchange.
        if(w.stripTraffic===a)w.stripTraffic=null;
        callTower(w,a,null,open,launch);
      }
    });
    return;
  }
  const {line,hold}=a.gate,f=w.frame;
  const along=(u,h=0)=>point(u,line.v,h);
  const release=()=>{
    const valid=()=>a.phase==="departStrip"&&w.planes.get(a.id)===a;
    const coast=()=>{
      if(valid())a.move("departStrip",[along(a.p.u-50*f.outboundSpeed,f.localDepartureFt)],50,coast);
    };
    coast();
    w.traffic.exchange(a,"Tower",null,"out","out",{priority:3,life:Infinity,valid,
      end:()=>w.traffic.leave(a)});
  };
  const beyond=()=>{
    if(w.stripTraffic===a)w.stripTraffic=null;
    const end=along(-(f.delta.radius+.65)*f.nm,f.localDepartureFt);
    a.move("departStrip",[end],f.outboundSeconds(a.p,[end],26),release);
  };
  const climb=()=>a.move("departStrip",[along(f.climbOut.u,f.climbOut.ft)],13,beyond);
  const roll=()=>a.move("onStrip",[along(-45)],14,climb,"accelerate");
  a.move("ontoStrip",[along(hold.u),line],7,roll,"align");
}

export function libertyDeparture(t,actor){
  const w=t.w,other=w.field.parallel;
  if(w.field.id!=="KSQM"||!other||!t.canVisit(actor,true))return false;
  // A returning pilot parked on the student's side. There is no
  // connector across the hangars to the opposite FBO apron.
  if(t.visits.has(actor.id)||draw(w,"parallel-departure-"+actor.id,1)>=.43||
     [...w.planes.values()].some(b=>b.gate))return false;
  const {rw,via,entry}=other,d=libertyEnds[rw],at=w.frame.fromChart;
  const a=t.spawn(actor,{...at(d.ramp),hdg:d.ramp.hdg},"apron");
  a.gate={rw,parallel:true,liberty:true,pad:"FBO ramp",via:taxiName[entry],lane:taxiName[via],
    turn:at(d.turn),hold:at(d.hold),line:at(d.line)};
  const ready=()=>{
    a.place("atStrip");
    callTower(w,a,"stripReady",open,launch);
  };
  const toHold=()=>a.move("toStrip",[...d.bayPath.slice(25),...d.toHold].map(at),10,ready,"brake");
  const checks=()=>{
    a.place("parallelBay");
    t.exchange(a,"Ground","checked","stripEnd","stripEnd",{delay:13,life:Infinity,end:toHold});
  };
  const taxi=()=>a.move("toStrip",[d.turn,...d.bayPath.slice(0,25)].map(at),38,checks,"brake");
  t.exchange(a,"Ground","taxiV","stripBay","stripBay",{life:Infinity,end:taxi});
  return true;
}
