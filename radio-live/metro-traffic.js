// The north side has three departure points of its own. Intersection
// departures from Victor start north of 32R. A departure off Sierra
// crosses the 5s below Victor. Coordinate the launches and crossings.
import {spellString,canAbbreviate} from "../radio/js/callsign.js?v=bd57d5d5b4";
import {point} from "../radio/js/frequency-motion.js?v=bd57d5d5b4";
import {taxiGrid as g,secondary as r} from "./fields.js?v=bd57d5d5b4";
import {limitName} from "./taxi-clearances.js?v=bd57d5d5b4";

function crew(name,tail,model,role,rw,variation=0,voiceSlot=-1){
  const jet=rw==="32R",west=rw==="5L";
  const u=jet?g.S:g.N+(west?-11:11);
  const line=jet?point(g.S,r.parallel):point(west?r.u:r.east,g.V);
  const actor={id:"tr-"+name.toLowerCase().replace(/ /g,"")+tail.toLowerCase(),short:name,tail,model,role,
    call:name+" "+tail,spoken:name+" "+spellString(tail),voiceSlot};
  return {actor,rw,line,variation,
    stand:{...point(u,jet?-152:g.V-25),hdg:jet?50:230},
    hold:jet?point(u,r.parallel+r.stop):point(line.u+(west?r.stop:-r.stop),g.V),
    pad:jet?"east ramp":"center ramp",via:jet?"Sierra":"Victor",jet};
}
const gates=[
  crew("Skylane","8QV","c172","traffic3","5L"),
  crew("Archer","53G","pa28","traffic1","5R"),
  crew("Vision Jet","7BW","sf50","traffic2","32R"),
  crew("Skyhawk","14E","c172","traffic3","5L"),
  crew("Piper","9FX","pa28","traffic1","5R"),
  crew("Vision Jet","25J","sf50","traffic2","32R")
];
// Continue feeding the intersection queues during a longer session,
// including while the student is just listening or copying a clearance.
// A visitor that has departed cannot appear back on a stand.
const laterFlights=[
  crew("Skyhawk","72HP","c172","traffic1","5R",1,0),
  crew("Vision Jet","6NT","sf50","traffic2","32R",2,0),
  crew("Warrior","93P","pa28","traffic3","5L",2),
  crew("Cirrus","82Q","sr22","traffic1","5R",1),
  crew("Skylane","4KV","c172","traffic3","5L",1),
  crew("Vision Jet","19Z","sf50","traffic2","32R",1),
  crew("Cherokee","96A","pa28","traffic1","5R",2),
  crew("Vision Jet","58F","sf50","traffic2","32R",2,0),
  crew("Skyhawk","3CR","c172","traffic3","5L",2,0),
  crew("Diamond","81B","da42","traffic1","5R",1),
  crew("Bonanza","27K","bonanza","traffic3","5L",2),
  crew("Vision Jet","3WL","sf50","traffic2","32R",1),
  crew("Skylane","5DJ","c172","traffic1","5R",1),
  crew("Vision Jet","6AP","sf50","traffic2","32R",2,0),
  crew("Archer","92H","pa28","traffic3","5L",2)
];

export function metroTrafficLines(add){
  for(const {actor:a,rw,pad,via,jet,variation:v} of [...gates,...laterFlights]){
    const id=a.spoken,address="November "+spellString(a.tail);
    const runway=limitName(rw),where=runway+" at "+via;
    const pilot=(station,key,text)=>add(a.id+".to"+station+"."+key,a,station.toLowerCase(),text);
    const atc=(station,key,text)=>add(a.id+".from"+station+"."+key,null,station.toLowerCase(),address+", "+text+".",a.id);
    const direction=jet?"northwest":"northeast";
    pilot("Ground","rampCall",v===1?`Summit Ground, ${id}, ${pad}, request taxi, ${direction}bound.`:
      v===2?`Summit Ground, ${id}, at the ${pad} for a ${direction} departure.`:
      `Summit Ground, ${id} at the ${pad}, ready to taxi, ${direction} departure.`);
    atc("Ground","toStrip",`Summit Ground, ${where}, taxi via ${via}, hold short of ${runway}`);
    pilot("Ground","toStrip",`${where}, via ${via}, hold short of ${runway}, ${id}.`);
    atc("Ground","switchTower","contact Summit Tower one one eight point three");
    pilot("Ground","switchTower",v===2?`One eighteen point three, ${id}.`:`Tower one one eight point three, ${id}.`);
    pilot("Tower","intersection",v===1?`Summit Tower, ${id}, ready at ${via}, holding short of ${runway}.`:
      `Summit Tower, ${id}, holding short of ${where}, ready for departure.`);
    atc("Tower","queueStrip",`Summit Tower, hold short of ${runway}`);
    pilot("Tower","queueStrip",`Holding short of ${runway}, ${id}.`);
    atc("Tower","launchStrip",`Summit Tower, ${where}, cleared for takeoff`);
    pilot("Tower","launchStrip",v===2?`Cleared for takeoff, ${where}, ${id}.`:`${where}, cleared for takeoff, ${id}.`);
    atc("Tower","release","frequency change approved");
    pilot("Tower","out",v===1?`Frequency change, thanks, ${id}.`:`Changing frequency, ${id}, good day.`);
  }
}

export function metroTrafficPosition(a){
  if(!a.gate||a.phase==="leaving")return;
  const {pad,rw,via}=a.gate;
  switch(a.phase){
    case "apron":return pad==="east ramp"?"East ramp":"Center ramp";
    case "toStrip":return "Taxiing on "+via;
    case "atStrip":return "Holding short of "+rw+" at "+via;
    case "ontoStrip":return "Entering RWY "+rw;
    case "onStrip":return "Takeoff roll · RWY "+rw;
    case "departStrip":return "Climbing out · RWY "+rw;
  }
}

// A clearance reserves the runway even if the student switches stations,
// asks for a repeat or waits before reading it back.
function available(w,rw){
  // The 32R roll passes south of the taxi crossings at Charlie and
  // Delta. The Victor departures roll away from both 32s.
  if(w.stripTraffic||w.surfaceRoute?.reserved===rw)return false;
  // A right crosswind from 32L crosses the extended centerline of 32R.
  // Stagger launches so the jet cannot catch a right turn off 32L.
  // Victor intersection departures remain independent of those turns.
  if(rw==="32R"&&[w.own,...w.planes.values()].some(a=>
    ["ready","entering","lined","rolling","around","climb","initialClimb"].includes(a.phase)||
    a.phase==="hold"&&w.slot===a.id||
    a.phase==="outbound"&&a.p.u<0&&!w.frame.outside(a.p)))return false;
  return true;
}
function launch(w,a){
  const {line,jet}=a.gate,t=w.traffic;
  const along=(d,h=0)=>point(line.u-(jet?d:0),line.v-(jet?0:d),h);
  const done=()=>t.leave(a,false);
  const climb=()=>{
    // The jet climbs above circuit altitude by the 32L crosswind.
    // Keep it ahead of the 32L traffic when the latter turns right.
    // The two light aircraft start at Victor and climb northeast.
    const first=jet?along(186+w.frame.nm*1.45,1450):along(269,430);
    a.move("departStrip",[first,along(w.frame.nm*5.5,2000)],jet?36:69,()=>{
      if(!w.frame.outside(a.p)){done();return;}
      a.move("departStrip",[along(w.frame.nm*8,2000)],50,done);
      t.exchange(a,"Tower",null,"release","out",{priority:3,life:23,end:done});
    });
    const clear=()=>{
      if(a.phase==="departStrip"&&a.p.ft<180){w.after(.6,clear);return;}
      if(w.stripTraffic===a)w.stripTraffic=null;
    };
    w.after(.6,clear);
  };
  const roll=()=>a.move("onStrip",[along(jet?186:154)],jet?13:14,climb,"accelerate");
  a.move("ontoStrip",[line,along(22)],6,roll,"align");
}

function callTower(w,a){
  const t=w.traffic,{rw}=a.gate;
  const present=()=>a.phase==="atStrip"&&w.planes.get(a.id)===a;
  // Decide when the opening call ends, then reserve the departure until
  // it climbs clear. A delayed pilot reply cannot unlock the crossing.
  const issue=(held=false)=>{
    if(!present())return;
    if(!available(w,rw)){
      const retry=()=>w.after(1.5,()=>issue(true));
      if(held)retry();
      else t.exchange(a,"Tower",null,"queueStrip","queueStrip",{priority:6,life:Infinity,end:retry});
      return;
    }
    w.stripTraffic=a;
    t.exchange(a,"Tower",null,"launchStrip","launchStrip",{
      priority:held?4:7,life:Infinity,end:()=>launch(w,a)
    });
  };
  t.offer(a,"toTower","intersection",{delay:1.4,life:Infinity,priority:2,valid:present,end:()=>issue()});
}

function handoff(w,a){
  a.place("atStrip");
  w.traffic.exchange(a,"Ground",null,"switchTower","switchTower",{
    priority:4,life:Infinity,end:()=>callTower(w,a)
  });
}
function toRunway(w,d){
  // A previous pilot can be waiting for a delayed crossing readback.
  if([...w.planes.values()].some(a=>a.gate?.rw===d.rw&&a.p.ft<180)){
    w.after(7,()=>toRunway(w,d));return;
  }
  const a=w.traffic.spawn(d.actor,d.stand,"apron");
  a.gate=d;
  const {jet,hold,stand}=d;
  const roll=()=>a.move("toStrip",jet?[hold]:[point(stand.u,g.V),hold],jet?11:9,()=>handoff(w,a),"brake");
  w.traffic.exchange(a,"Ground","rampCall","toStrip","toStrip",{life:Infinity,delay:1,priority:3,end:roll});
}

export function startMetroTraffic(w,draw,joined=false){
  // Separate crews for the next wave. A departing tail never respawns
  // at the ramp, even on a long listen followed by "Join flight".
  if(joined&&w.now<112)return;
  const usable=a=>a.tail!==w.cs.body&&w.cs.shortChars!==a.tail&&canAbbreviate({...w.cs,body:"0"+w.cs.body},[a]);
  if(!joined){
    // Vary the order and gaps without consuming the random draws that
    // govern the student's route. Preserve the opening rush for the
    // shorter exercises and meter later departures one at a time.
    const later=laterFlights.filter(g=>usable(g.actor))
      .map(g=>[draw(w,"later-"+g.actor.id),g]).sort((a,b)=>a[0]-b[0]);
    let due=236;
    for(const [,gate] of later){
      due+=82+draw(w,"push-"+gate.actor.id)*54;
      w.after(due,()=>toRunway(w,gate));
    }
  }
  const swap=draw(w,"dispatch")<.5;
  const wave=Number(joined!==swap);
  const sets=joined?[wave]:[wave,1-wave];
  for(const [pass,index] of sets.entries()){
    const offset=index*3;
    for(const [i,gate] of gates.slice(offset,offset+3).entries()){
      const a=gate.actor;
      if(!usable(a))continue;
      // Sometimes the first pilot has already taxied to Victor when the
      // lesson starts. Begin at the hold, never in the middle of a roll.
      if(!joined&&!pass&&!i&&draw(w,"victor")<.67){
        const ahead=w.traffic.spawn(a,{...gate.hold,hdg:320},"atStrip");
        ahead.gate=gate;
        w.after(15+draw(w,"victor-handoff")*26,()=>handoff(w,ahead));
        continue;
      }
      const delay=[1,29,75][i]+draw(w,a.id)*(i?51:17);
      w.after(delay+pass*187,()=>{
        // Reserve the second set for somebody joining from listen mode.
        if(pass&&(!w.northRamp||w.own.phase==="observer"))return;
        if(w.traffic.visits.has(a.id))return;
        toRunway(w,gate);
      });
    }
  }
}
