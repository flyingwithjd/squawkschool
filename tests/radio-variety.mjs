// Compare the actual encounters, without weather, runway, or aircraft cosmetics.
import assert from "node:assert/strict";
import {drawSituation} from "../radio/data/situations.js";
import {buildCallsign} from "../radio/js/callsign.js";
import {createAirport,randomWeather} from "../radio/data/airports.js";

const callsign=buildCallsign("N172SP");
const levels=["easy","medium","hard"],scopes=["any","towered","nontowered"];
const original=Math.random;
let seed=10492;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const sample=items=>items[Math.floor(Math.random()*items.length)];
function exercise(level,scope,count){
  let store={},previous,goCount=0,streak=0;
  const variants=new Set();
  for(let i=0;i<count;i++){
    store.level=level||sample(levels);
    const filter=scope||sample(scopes);
    const meta=drawSituation(store,filter);
    const field=meta.airportId==="KSQF";
    if(filter!=="any")assert.equal(field,filter==="nontowered");
    const airport=createAirport(meta.airportId,{field:30,tower:28});
    const run=meta.build(callsign,randomWeather(meta.airportId,airport));
    const steps=run.steps.map(s=>s.id);
    const sequence=steps.join("/");
    const go=steps.some(s=>/^(around|go-pattern|unstable|occupied)-/.test(s));
    variants.add(sequence);
    if(go)goCount++;
    streak=previous?.field===field?streak+1:1;
    const why=JSON.stringify({level,scope,i,history:store.recentFlights});
    assert.notEqual(meta.id,previous?.id,why);
    assert.notEqual(meta.title,previous?.title,why);
    assert.notEqual(meta.runway,previous?.runway,why);
    assert.notEqual(sequence,previous?.sequence,why);
    assert.ok(!go||!previous?.go,why);
    if(scope==="any")assert.ok(streak<=2,why);
    previous={field,id:meta.id,title:meta.title,runway:meta.runway,sequence,go};
    // Simulate a fresh page with the same persisted preferences.
    store=JSON.parse(JSON.stringify(store));
  }
  assert.ok(variants.size>=5);
  if(level==="easy")assert.equal(goCount,0);
  if(level==="medium"||level==="hard")assert.ok(goCount>0 && goCount<count/4);
  console.log(level||"changing",scope||"changing",count,"draws",variants.size,"sequences",goCount,"go-arounds");
}
try {
  for(const level of levels)for(const scope of scopes)exercise(level,scope,2000);
  exercise(null,null,3000);
}finally{Math.random=original}
