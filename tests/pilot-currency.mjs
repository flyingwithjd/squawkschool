import assert from "node:assert/strict";
import {diagramTest,navigateSchool} from "./viz-driver.mjs";
import {splitTrip} from "../js/viz/costshare.js";
import {checkLog} from "../js/viz/currency.js";

for(let n=2;n<=4;n++)for(let fee=100;fee<=600;fee+=10){
  const {minimum,combined,total}=splitTrip(n,fee,"trip");
  assert.equal(minimum+combined,100*(fee+30));
  assert.equal(total,fee+30);
  assert.ok(minimum*n>=100*total);
  assert.ok((minimum-1)*n<100*total);
  for(const key of ["ad","ride"])assert.equal(splitTrip(n,fee,key).minimum,null);
}
assert.equal(splitTrip(3,240,"trip").minimum,9000);
assert.equal(splitTrip(3,250,"trip").minimum,9334);

for(const today of [new Date(2026,2,8),new Date(2026,10,1),new Date(2028,1,29),new Date(2027,0,1)]){
  for(let age=0;age<=30;age++){
    const r=checkLog(today,"fr",age);
    assert.ok(r.start<=r.trip);
    assert.equal(r.meets,age<=24);
    assert.equal(new Date(r.end+86400000).getUTCDate(),1);
  }
  for(let age=0;age<=40;age++)assert.equal(checkLog(today,"addr",age).meets,age<=30);
  for(let age=0;age<=120;age++)for(const entry of ["day","night","stop"])for(const night of [true,false]){
    assert.equal(checkLog(today,"pax",age,entry,night).meets,age<=90&&(!night||entry==="stop"));
  }
}
assert.equal(checkLog(new Date(2028,1,29),"fr",24).end,Date.UTC(2028,1,29));
assert.equal(checkLog(new Date(2028,1,28),"fr",24).timing,"1 day left");
assert.equal(checkLog(new Date(2028,1,29),"fr",24).timing,"Last day");
assert.equal(checkLog(new Date(2028,2,1),"fr",25).timing,"1 day past");
assert.equal(checkLog(new Date(2028,2,1),"pax",89,"day",true).timing,"Need night stops");
console.log("Expense eligibility, rounding, logbook, night, leap year and address checks passed");

if(process.env.BROWSER)await diagramTest(async({open,fit,press,p})=>{
  const a=await open("gl11/priv",".costshare");
  const vary=(target,value)=>target.evaluate((input,v)=>{
    input.value=v;
    input.dispatchEvent(new Event("input",{bubbles:true}));
  },value);
  const headline=f=>f.locator(".explain h3").innerText();
  await fit(a);
  assert.match(await headline(a),/\$90$/);
  await vary(a.locator("input").first(),2);
  assert.match(await headline(a),/\$135$/);
  assert.match(await a.innerText(),/Your passenger may contribute up to \$135/);
  await press(a.locator("[data-v=ride]"));
  assert.match(await a.innerText(),/A friend asks/);
  await press(a.locator("[data-v=trip]"));
  await vary(a.locator("input").first(),3);
  await vary(a.locator("input").last(),250);
  assert.match(await headline(a),/\$93\.34$/);
  await vary(a.locator("input").first(),4);
  assert.match(await headline(a),/\$70$/);
  for(const [key,phrase] of [["ride",/No common/],["ad",/public/]]){
    await press(a.locator("[data-v="+key+"]"));
    assert.match(await headline(a),phrase);
    await fit(a);
  }
  // Use one study visit. A fresh document deliberately starts a new example.
  await navigateSchool(p,"/lesson/gl11/current");
  const b=p.locator(".currency");
  await b.waitFor();
  const change=async(k,outer=0)=>press(b.locator(".chips").nth(outer).locator("[data-v="+k+"]"));
  const range=b.locator("input:visible");
  await fit(b);
  assert.equal(await range.count(),1);
  // The lesson opens on the night passenger case.
  assert.match(await headline(b),/need night/);
  await change("fr");
  await vary(range,25);
  assert.match(await headline(b),/Arrange/);
  await change("pax");
  assert.equal(await range.count(),1);
  await change("night",1);
  assert.match(await headline(b),/need night/);
  await change("night",2);
  assert.match(await headline(b),/need night/);
  await fit(b);
  await change("stop",2);
  assert.match(await headline(b),/Night requirement met/);
  await vary(range,91);
  assert.match(await headline(b),/Outside/);
  await fit(b);
  await change("addr");
  await vary(range,31);
  assert.match(await headline(b),/before flying/);
  await fit(b);
  await p.goBack();
  await a.waitFor();
  assert.match(await headline(a),/public/);
  assert.equal(await a.locator("input").last().inputValue(),"250");
});
