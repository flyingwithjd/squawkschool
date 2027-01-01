// The lesson bank holds model outputs only. A matching phrase never grants
// permission to move or substitutes for the simulator's runway and ID checks.
import fs from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readBank} from "../radio-live/phrase-bank.js";
import {bankInfo} from "../radio-live/phrase-version.js";
import {inspectCall} from "../radio-live/receiver.js";
import {pilot} from "./radio-live-driver.mjs";
const buf=fs.readFileSync(new URL("../radio-live/"+bankInfo.file,import.meta.url));
assert.equal(buf.length,bankInfo.size);
assert.equal(createHash("sha256").update(buf).digest("hex"),bankInfo.digest);
const read=readBank(buf,bankInfo.model);
assert.throws(()=>readBank(buf,"other edition"));
assert.throws(()=>readBank(buf.subarray(0,-1),bankInfo.model));
const {phrases}=JSON.parse(buf.subarray(0,buf.indexOf(10)).toString("utf8"));
assert.ok(phrases.length>=400);
const vector=result=>{
  const rank=entry=>{
    assert.match(entry.best,/^[a-zA-Z]{1,24}$/);
    for(const value of Object.values(entry))if(typeof value==="number")assert(value>=0&&value<=1.0001);
  };
  for(const entry of [result,result.turn,result.look,result.focus,result.landing,result.outbound,result.parking,...Object.values(result.replies)])rank(entry);
  assert.match(result.next,/^[a-zA-Z]{1,24}$/);
};
for(const phrase of phrases)vector(read(phrase));
const seen=read("traffic in sight");
assert(seen);
assert.equal(read("traffic in sight but not the one at midfield"),undefined);
assert.equal(read("traffic in sight!"),undefined);
seen.turn.score=-1;
assert.ok(read("traffic in sight").turn.score>=0);
const sim=pilot({field:"KSQX",mission:"free",wind:140,seed:1,controls:"auto",start:"ramp",tail:"N172SP"});
sim.drive(w=>w.need==="taxiRead");
const correct=sim.flight.help().example;
assert.match(correct,/runway one four left/i);
const {sentence,use}=inspectCall(sim.w,correct,true);
const result=read(sentence);
assert.ok(use&&result);
assert.equal(sim.w.preview(correct,true,{sentence,result}).act,"taxiCopy");
// Try to re-use a valid result with the wrong fields. Even a stale response
// for a different phrase cannot give the wrong readback credit.
for(const other of [
  correct.replace(/one four/ig,"three two"),
  correct.replace(/left/ig,"right"),
  correct.replace(/alpha/i,"delta"),
  correct.replace(/hold short of/i,"cross"),
  correct.replace(/sierra papa/i,"sierra zulu")
]){
  assert.notEqual(other,correct);
  assert.equal(sim.w.preview(other,true,{sentence,result}).issue,true,other);
}
console.log("PASS",phrases.length,"example rows, version and integrity, exact match, runway, side, route, hold and ID checks.");
