import {sharesRoad} from "./ground-routes.js?v=90d7710226";
import {registration} from "./contacts.js?v=90d7710226";
import {assigned} from "./roster.js?v=90d7710226";
import {victorOpen} from "./weather.js?v=90d7710226";
import {taxiName} from "./runways.js?v=90d7710226";
// Secondary traffic uses the other parallel. In the 32L flow, Victor
// can also serve intersection departures north of 32R. Coordinate
// these launches with each crossing and the primary traffic pattern.
import {spellString,canAbbreviate} from "../radio/js/callsign.js?v=90d7710226";
import {point} from "../radio/js/frequency-motion.js?v=90d7710226";
import {taxiGrid as g,secondary as r} from "./fields.js?v=90d7710226";
import {limitName} from "./taxi-clearances.js?v=90d7710226";

function crew(name,tail,model,role,rw,variation=0,voiceSlot=-1){
  const jet=rw==="32R",west=rw==="5L";
  const u=jet?g.S:g.N+(west?-19:19);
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

// Separate staging aprons on the far side. The swept path to these
// holds never uses the student's taxiway on the near side of the strip.
// [threshold intersection, starting stand, taxiway, apron, taxi heading]
export const dispatchPads={
  "32R":[[g.S,r.parallel],[g.S,-152],"S","east",50],
  "32L":[[g.M,-42],[g.M,34],"M","south",50],
  "14L":[[g.W,r.parallel],[g.W,-175],"W","west",50],
  "14R":[[g.K,-42],[g.K,25],"K","west",50],
  "5R":[[r.east,g.R],[-8,g.R],"R","south",320],
  "23L":[[r.east,g.Z],[-8,g.Z],"Z","north",320],
  "5L":[[r.u,g.P],[-304,g.P],"P","west",140],
  "23R":[[r.u,g.V],[g.N-19,g.V-25],"V","center",230]
};
const dispatchGate=(attr,f)=>{
  if(!f||f.rw==="32L")return attr;
  const {rw}=f.parallel;
  const [[x,y],[sx,sy],letter,pad,hdg]=dispatchPads[rw];
  const horizontal=["V","P","R","Z"].includes(letter);
  return {...attr,rw,pad:pad+" ramp",via:taxiName[letter],line:point(x,y),
    stand:{...point(sx,sy),hdg},
    hold:point(x+(horizontal?Math.sign(sx-x)*r.stop:0),y+(horizontal?0:Math.sign(sy-y)*r.stop))};
};
const activeGate=(w,d)=>{
  const gate=dispatchGate(d,w.field),{fromChart}=w.frame;
  const {stand,line,hold}=gate;
  const route=gate.via==="Victor"?[point(stand.u,g.V),hold]:[hold];
  const approach=gate.via==="Victor"?(line.u<stand.u?320:140):stand.hdg;
  const parallel=gate.rw===w.field.parallel.rw;
  return {...gate,actor:assigned(registration(gate.actor),w.field),stand:{...fromChart(stand),hdg:stand.hdg},
    line:fromChart(line),hold:{...fromChart(hold),hdg:approach},route:route.map(fromChart),parallel};
};

export function metroTrafficLines(add,f){
  for(const d of [...gates,...laterFlights]){
    const {actor:a,rw,pad,via,variation:v}=dispatchGate(d,f);
    const id=a.spoken,address="November "+spellString(a.tail);
    const runway=limitName(rw),where=runway+" at "+via;
    const pilot=(station,key,text)=>add(a.id+".to"+station+"."+key,a,station.toLowerCase(),text);
    const atc=(station,key,text)=>add(a.id+".from"+station+"."+key,null,station.toLowerCase(),address+", "+text+".",a.id);
    const direction=({32:"northwest",14:"southeast",5:"northeast",23:"southwest"})[parseInt(rw)];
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
  const {pad,rw,via,lane,turn,hold}=a.gate;
  switch(a.phase){
    case "apron":return pad[0].toUpperCase()+pad.slice(1);
    case "parallelBay":return "Run-up area on "+lane;
    case "toStrip":
      if(!lane||Math.abs(a.p.u-hold.u)<6)return "Taxiing on "+via;
      if(Math.abs(a.p.u-turn.u)<6&&Math.abs(a.p.v-turn.v)>6)return "Leaving "+pad;
      return "Taxiing on "+lane;
    case "atStrip":return "Holding short of "+rw+" at "+via;
    case "ontoStrip":return "Entering RWY "+rw;
    case "onStrip":return "Takeoff roll · RWY "+rw;
    case "departStrip":return "Climbing out · RWY "+rw;
  }
}

// A clearance reserves the runway even if the student switches stations,
// asks for a repeat or waits before reading it back.
function available(w,departure){
  const {rw}=departure.gate;
  if(!w.stripTraffic&&(w.planes.get(w.slot)?.trip||w.passengers?.queued))return false;
  if((w.stripTraffic&&w.stripTraffic!==departure)||w.surfaceRoute?.reserved===rw||
      [...w.planes.values()].some(a=>a.fromMetro?.reserved===rw))return false;
  // An arrival on the left runway can be turning right crosswind by
  // the time a parallel departure finishes its readback and climbs.
  // Protect that turn from base through a possible go-around, low
  // approach or touch-and-go. An aircraft rolling out turns off instead.
  const patternSide=rw.endsWith("R");
  if(rw===w.field.parallel.rw&&[w.own,...w.planes.values()].some(a=>
    patternSide&&["base","final","straightIn","braking","stopped","low"].includes(a.phase)||
    ["ready","entering","lined","rolling","around","climb","initialClimb"].includes(a.phase)||
    a.phase==="hold"&&w.slot===a.id||
    a.phase==="outbound"&&a.p.u<0&&!w.frame.outside(a.p)))return false;
  return true;
}
function launch(w,a){
  const {line,jet,parallel}=a.gate,t=w.traffic;
  const along=(d,h=0)=>point(line.u-(parallel?d:0),line.v-(parallel?0:d),h);
  const done=()=>t.leave(a,false);
  const climb=()=>{
    // Jets climb through circuit altitude sooner than light aircraft.
    // Additional Victor departures in a 32L flow climb northeast
    // along the perpendicular strips, starting beyond both 32s.
    const first=parallel?along(186+w.frame.nm*1.45,jet?1450:1050):along(269,430);
    // Use the same outbound clock as traffic on the primary runway.
    // Slowing down to wait for a frequency change lets a light aircraft
    // cleared behind the leader overtake it on a converging turnout.
    const f=w.frame;
    const gate=Math.max(5.5,f.delta.radius+f.range(line)+.12)*f.nm;
    const level=d=>along(d,f.localDepartureFt);
    a.move("departStrip",[first,level(gate)],jet?36:49,()=>{
      const seconds=50;
      const end=level(gate+seconds*f.outboundSpeed);
      a.move("departStrip",[end],seconds,done);
      t.exchange(a,"Tower",null,"release","out",{priority:3,life:23,end:done});
    });
    const clear=()=>{
      // Climbing clear of the numbers need not put the aircraft
      // past Charlie, Delta, Kilo or November. Keep the crossing
      // reserved until it is beyond the far end of this strip.
      const beyond=parallel?a.p.u<-w.frame.end-10:w.frame.toChart(a.p).v<r.top-10;
      if(a.phase==="departStrip"&&(a.p.ft<180||!beyond)){w.after(.6,clear);return;}
      if(w.stripTraffic===a)w.stripTraffic=null;
    };
    w.after(.6,clear);
  };
  const roll=()=>a.move("onStrip",[along(jet?186:154)],jet?13:14,climb,"accelerate");
  a.move("ontoStrip",[line,along(22)],6,roll,"align");
}

export function callTower(w,a,ready="intersection",canGo=available,depart=launch){
  const t=w.traffic;
  const present=()=>a.phase==="atStrip"&&w.planes.get(a.id)===a;
  // Decide when the opening call ends, then reserve the departure until
  // it climbs clear. A delayed pilot reply cannot unlock the crossing.
  const issue=(held=false)=>{
    if(!present())return;
    a.requestedSlot=true;
    if(!canGo(w,a)){
      const retry=()=>w.after(1.5,()=>issue(true));
      if(held)retry();
      else t.exchange(a,"Tower",null,"queueStrip","queueStrip",{priority:6,life:Infinity,end:retry});
      return;
    }
    w.stripTraffic=a;
    // The frequency can stay busy from downwind until short final.
    // Recheck the slot while the clearance is still queued. Once Tower
    // starts speaking, keep the reservation through the pilot readback.
    let issued=false,stale=false;
    const valid=()=>{
      if(issued)return true;
      if(stale)return false;
      if(present()&&canGo(w,a))return true;
      stale=true;
      if(w.stripTraffic===a)w.stripTraffic=null;
      if(present())w.after(.25,()=>issue(held));
      return false;
    };
    t.exchange(a,"Tower",null,"launchStrip","launchStrip",{
      priority:held?4:7,life:Infinity,valid,begin:()=>{issued=true;},end:()=>depart(w,a)
    });
  };
  if(!ready){w.after(1.5,()=>issue(true));return;}
  t.offer(a,"toTower",ready,{delay:1.4,life:Infinity,priority:2,valid:present,end:()=>issue()});
}

function handoff(w,a){
  a.place("atStrip");
  w.traffic.exchange(a,"Ground",null,"switchTower","switchTower",{
    priority:4,life:Infinity,end:()=>callTower(w,a)
  });
}
function toRunway(w,d){
  if(w.traffic.visits.has(d.actor.id))return;
  // A previous pilot can be waiting for a delayed crossing readback.
  if(sharesRoad(w,[d.stand,...d.route])||
      [...w.planes.values()].some(a=>a.gate?.rw===d.rw&&a.p.ft<180)){
    w.after(7,()=>toRunway(w,d));return;
  }
  const a=w.traffic.spawn(d.actor,d.stand,"apron");
  a.gate=d;
  const roll=()=>a.move("toStrip",d.route,d.jet?11:9,()=>handoff(w,a),"brake");
  w.traffic.exchange(a,"Ground","rampCall","toStrip","toStrip",{life:Infinity,delay:1,priority:3,end:roll});
}

export function startMetroTraffic(w,draw,joined=false){
  // Separate crews for the next wave. A departing tail never respawns
  // at the ramp, even on a long listen followed by "Join flight".
  if(joined&&w.now<112)return;
  const open=d=>d.jet||w.field.rw!=="32L"||victorOpen(w.field);
  const usable=a=>a.tail!==w.cs.body&&w.cs.shortChars!==a.tail.slice(-3)&&canAbbreviate({...w.cs,body:"0"+w.cs.body},[a]);
  if(!joined){
    // Vary the order and gaps without consuming the random draws that
    // govern the student's route. Preserve the opening rush for the
    // shorter exercises and meter later departures one at a time.
    const later=laterFlights.filter(open).map(d=>activeGate(w,d)).filter(g=>usable(g.actor))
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
    for(const [i,raw] of gates.slice(offset,offset+3).entries()){
      if(!open(raw))continue;
      const gate=activeGate(w,raw),a=gate.actor;
      if(!usable(a))continue;
      // Sometimes the first pilot has already taxied to Victor when the
      // lesson starts. Begin at the hold, never in the middle of a roll.
      if(!joined&&!pass&&!i&&draw(w,"victor")<.67){
        const ahead=w.traffic.spawn(a,{...gate.hold},"atStrip");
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
