// A pilot parked after landing can be on the opposite side of several
// runways from the departure ramp. Use the same routes for the voice
// inventory and for the pavement the pilot will actually traverse.
import {radioFleet,callName} from "../radio/data/frequency-calls.js?v=b64da88581";
import {spellString} from "../radio/js/callsign.js?v=b64da88581";
import {visitorInstructions,visitorRoute} from "./visitor-routes.js?v=b64da88581";

export function addStandLines(f,book){
  const legs=visitorInstructions(f.ops);
  if(!legs)return;
  for(const actor of radioFleet){
    const id=callName(actor);
    const pilot=(name,text)=>{
      const key=actor.id+".toGround."+name;
      book.set(key,{...book.get(actor.id+".toGround.runup"),key,text,
        take:"stand/"+f.rw+"/"+key,alternateFor:null});
    };
    const ground=(name,body,take)=>{
      const key=actor.id+".fromGround."+name;
      const text="November "+spellString(actor.tail)+", "+body;
      book.set(key,{...book.get(actor.id+".fromGround.runup"),key,text,take,alternateFor:null});
    };
    // This pilot is ready for departure. A request for a run-up area
    // belongs to the separate stream from the departure apron.
    pilot("standCall",`Summit Ground, ${id}, on the ramp off ${legs[0].via[0]}, ready to taxi for departure.`);
    legs.forEach(({text,key},i)=>{
      ground("stand"+i,text,"stand/"+key);
      pilot("stand"+i,text.slice(0,-1)+", "+id+".");
    });
    ground("standTower",book.get("ground.tower").text,"stand/tower");
    pilot("standTower","Tower one one eight point three, "+id+".");
  }
}

// Keep the next physical stops available to the aircraft already on
// its way. A north-ramp route must not take it head-on or authorize
// another crossing of the same runway during a queued readback.
export function standRoad(a){
  const r=a.fromMetro;
  if(!r||r.at>=r.legs.length)return null;
  const path=[a.p];
  if(a.track){
    const {distance,path:track}=a.track;
    path.push(...track.points.filter(p=>p.d>distance));
  }else path.push(...r.legs[r.at].points);
  for(const leg of r.legs.slice(r.at+1))path.push(...leg.points);
  return path;
}

export function standPosition(a){
  const {legs,at}=a.fromMetro;
  if(a.phase==="ramp")return "Ramp off "+legs[0].via[0];
  if(at===legs.length&&a.phase==="joining")
    return "Holding short of "+legs.at(-1).limit+" at "+legs.at(-1).via.at(-1);
  if(a.phase!=="taxi"||at>=legs.length)return;
  if(!a.track&&at)return "Holding short of "+legs[at-1].limit+" at "+legs[at-1].via.at(-1);
  return "Taxiing via "+legs[at].via.join(", ");
}

export function leaveMetroStand(t,actor,stand){
  const w=t.w,legs=visitorRoute(w,stand);
  if(!legs)return false;
  const a=t.spawn(actor,stand,"ramp");
  a.fromStand=true;
  a.closed=t.choice(a,"pattern")<.38;
  const r=a.fromMetro={legs,at:0,reserved:null};
  const issue=()=>{
    if(w.planes.get(a.id)!==a)return;
    const leg=legs[r.at];
    if(!leg){
      // At the threshold hold. Tower hears the first contact only
      // after this pilot has read back the Ground handoff.
      a.place("joining");
      t.exchange(a,"Ground",null,"standTower","standTower",{
        priority:4,life:Infinity,end:()=>t.waitForDeparture(actor,a.closed,1,a)
      });
      return;
    }
    const {cross,points}=leg;
    if(cross&&(w.stripTraffic?.gate.rw===cross||w.northRamp&&w.surfaceRoute?.reserved===cross)){
      w.after(1.25,issue);return;
    }
    r.reserved=cross;
    const key="stand"+r.at;
    t.exchange(a,"Ground",r.at?null:"standCall",key,key,{life:Infinity,priority:r.at?4:2,end:()=>{
      let d=0,last=a.p;
      for(const p of points){d+=Math.hypot(p.u-last.u,p.v-last.v);last=p;}
      a.move("taxi",points,Math.max(4,d/8.1),()=>{
        // Even if the frequency is idle, stop at the marking and
        // require a separate clearance and readback for each crossing.
        a.place("taxi");
        r.reserved=null;
        r.at++;
        issue();
      },"brake");
    }});
  };
  issue();
  return true;
}
