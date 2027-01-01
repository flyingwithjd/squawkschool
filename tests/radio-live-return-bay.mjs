// A Summit run-up request must reach an actual turnout. No runway
// crossing or departure from the bay follows from the request alone.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";
import {limitName} from "../radio-live/ground-routes.js";

function arrival(wind,seed){
  const s=pilot({field:"KSQX",mission:"free",start:"arrival",wind,seed});
  s.air.duration=q=>recordedSeconds(s.w,q);
  return s;
}
const request="request taxi back to the run-up area";
const atGround=w=>w.need==="clear"||w.need==="exitGround";
const position=w=>"Summit Ground, "+w.cs.fullSpoken+", clear of "+
  limitName(w.exitCrossing?.runway||w.field.rw)+" at "+w.field.exit+", ";

// With the shorter voices, seed 9 still has traffic at the 5R crossing
// when our aircraft vacates 5L. Seed 7 now goes directly to Ground.
for(const [seed,mode] of [[1,"direct"],[3,"direct"],[1,"progressive"],[3,"progressive"],[2,"tower"],[9,"tower"],[3,"choice"]]){
  const {w,drive,flight,seen,heard}=arrival(50,seed);
  const left=seed===3||seed===9,rw=left?"5L":"5R",wrong=left?"5R":"5L",via=left?"Kilo":"November";
  assert.equal(w.field.rw,rw);
  const tick=flight.tick.bind(flight);
  let crossed=false;
  flight.tick=dt=>{
    tick(dt);
    if(!w.legs)return;
    const {u,v}=w.frame.toChart(w.own.p);
    if(Math.abs(v+42)<25){
      assert.equal(u,left?-274:-150);
      assert.equal(w.surfaceRoute.reserved,"32L");
      assert.equal(w.surfaceRoute.copied.at(-1).cross,"32L");
      assert.notEqual(w.stripTraffic?.gate.rw,"32L");
      crossed=true;
    }
    for(const a of w.planes.values())if(a.p.ft<30)
      assert.ok(Math.hypot(a.p.u-w.own.p.u,a.p.v-w.own.p.v)>=15,a.id+" "+a.phase);
  };
  drive(w=>w.legs===1&&w.own.phase==="hold",(w,h)=>{
    if(mode==="tower"&&w.need==="clearTower"&&!left)return h.example.slice(0,-1)+", "+request;
    if(mode==="tower"&&w.need==="parkWithTower")return w.cs.fullSpoken+", "+request;
    if(w.need==="clear"){
      const prefix=position(w);
      for(const voice of [true,false]){
        for(const good of [request,"taxi to the run up pad","request taxi back to "+limitName(rw)+" for a run-up"]){
          const result=w.preview(prefix+good,voice);
          assert.ok(result.back&&result.needsBay,good+" "+result.hint);
        }
        for(const bad of [prefix+request+" via Kilo",prefix+request+" and cross runway 32 left",
          prefix+request+" for "+limitName(wrong),prefix+request+" and the north ramp",
          prefix.replace(limitName(rw),limitName(wrong))+request,
          prefix.replace("of "+limitName(rw)+" ","")+request+" for "+limitName(rw)])
          assert.ok(w.preview(bad,voice).issue,bad);
        assert.ok(!w.preview(prefix+"request taxi directly back",voice).needsBay);
      }
      assert.ok(!w.own.track&&!w.legs);
      if(mode==="choice")return prefix.slice(0,-2);
      if(mode==="tower"){
        assert.ok(w.returnViaBay&&w.requestedBack);
        return h.example;
      }
      return prefix+(mode==="progressive"?"request progressive taxi to the run-up area":request);
    }
    if(w.need==="parkingChoice")return w.cs.fullSpoken+", "+request;
    if(w.need==="taxiRead"){
      const item=w.surfaceRoute.issued;
      assert.ok(!w.own.track);
      if(item.cross){
        assert.equal(w.frame.toChart(w.own.p).v,-79);
        assert.ok(item.bay);
        assert.ok(w.preview(h.example.replace("three two left","three two right")).issue);
        assert.ok(w.preview(h.example.replace(" to the run-up area","")).issue);
      }else if(!item.wait)assert.equal(item.hold,"32L");
    }
    if(w.need==="runupReady"){
      assert.ok(crossed&&!w.own.track);
      assert.equal(w.own.phase,"runup");
      const p=w.frame.toChart(w.own.p);
      assert.ok(Math.hypot(p.u-(left?-290:-166),p.v-50)<.01);
      assert.notEqual(w.preview(w.cs.fullSpoken+", request progressive taxi").act,"bayReady");
    }
    return h.example;
  });
  assert.ok(seen.has("runupReady"));
  assert.ok(mode==="progressive"?seen.has("second")&&seen.has("last"):seen.has("bayExit"));
  assert.equal(w.surfaceRoute.id,left?"KR":"NR");
  assert.deepEqual(w.surfaceRoute.crossed,["32L"]);
  const calls=heard.filter(q=>q.own&&q.station==="ground").map(q=>q.text);
  assert.ok(calls.some(t=>t.includes("turn left on "+via+", hold short of Runway three two left")));
  assert.ok(calls.some(t=>t.includes("cross Runway three two left at "+via+" to the run-up area")));
  assert.ok(calls.some(t=>t.includes("Romeo")&&t.includes(limitName(rw))));
  assert.equal(w.retries,0);
}

for(const [wind,seed] of [[230,1],[50,0],[230,3],[140,1],[140,3],[320,1],[320,3]]){
  const {w,drive,send,flight}=arrival(wind,seed);
  drive(atGround);
  const start={...w.own.p},prefix=position(w);
  for(const voice of [false,true]){
    for(const target of ["runway left","runway right","the other runway"])
      assert.ok(w.preview(prefix+"taxi back to "+target,voice).issue);
    assert.ok(w.preview(prefix+"request taxi back for departure",voice).back);
    assert.ok(w.preview(prefix+"request taxi directly back",voice).back);
    assert.ok(!w.preview(prefix+"taxi to the north ramp",voice).issue);
  }
  const denial=send(prefix+request,{issue:true});
  assert.match(denial.hint,/trainer.*run-up.*north ramp.*taxi back/i);
  assert.ok(atGround(w)&&!w.own.track&&!w.legs);
  assert.deepEqual(w.own.p,start);
  assert.ok(flight.help().example);
}
console.log("Summit taxi-back · 7 run-up stops · 7 unreachable bay requests held in place");
