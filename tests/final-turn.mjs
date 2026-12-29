// Model check independent of the display. Integrate the changing north
// and east velocity through a coordinated turn. Check the track at rollout.
import assert from "node:assert/strict";
import {finalTurn} from "../js/viz/final-turn.js";
import {diagramTest,navigateSchool} from "./viz-driver.mjs";

for(const wind of [-15,0,15]){
  let lined=0;
  for(let start=-500;start<=500;start+=10){
    const t=finalTurn(wind,start);
    const speed=75*1852/3600, rate=9.80665*Math.tan(25*Math.PI/180)/speed;
    const n=512, dt=t.duration/n;
    assert.equal(t.base,75+wind);
    let x=start*.3048-speed/rate, y=0;
    for(let j=0;j<n;j++){
      const a=(j+.5)*dt*rate;
      x+=dt*(speed*Math.cos(a)+wind*1852/3600);
      y+=dt*speed*Math.sin(a);
    }
    const h=t.end.heading*Math.PI/180;
    assert.ok(Math.abs(75*Math.sin(h)+wind)<1e-8);
    assert.ok(75*Math.cos(h)>0);
    assert.ok(Math.abs(x/.3048-t.end.east)<.002);
    assert.ok(Math.abs(y/.3048-t.end.north)<.002);
    if(Math.abs(t.end.east)<5){
      lined++;
      assert.equal(Math.sign(start),wind?Math.sign(-wind):0);
    }
  }
  assert.equal(lined,1);
}
console.log("303 turn paths. Independent velocity integration and rollout alignment passed.");

await diagramTest(async({p,open,press,fit,width})=>{
  const v=await open("wx2/pat",".page-visual");
  const tab=name=>press(v.locator(".switch-lesson-view").getByRole("button",{name,exact:true}));
  const fig=v.locator(".final-turn"), image=fig.getByRole("img");
  const control=fig.getByRole("slider",{name:"Turn point"});
  const select=name=>press(fig.getByRole("button",{name,exact:true}));
  const set=value=>control.evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event("input",{bubbles:true}));},value);
  const result=async text=>assert.ok((await fig.locator(".caption").innerText()).includes(text),text);
  const label=()=>image.getAttribute("aria-label");
  await v.locator(".track-scene").waitFor();
  await tab("Turn to final");
  await image.waitFor();
  await p.evaluate(()=>document.fonts.ready);
  await result("360 ft right");
  assert.match(await label(),/90 kt.*348°/);
  const plane=fig.locator(".turn-plane");
  const button=fig.locator(".turn-play");
  const hdg=()=>fig.locator(".turn-heading").textContent();
  const pose=()=>plane.getAttribute("transform");
  const pathLength=()=>fig.locator(".turn-trace").evaluate(el=>el.getTotalLength());
  const landing=await pose(), distance=await pathLength();
  await p.emulateMedia({reducedMotion:"reduce"});
  await fig.getByRole("button",{name:"Step through turn"}).waitFor();
  for(let i=0;i<=4;i++){
    await press(button);
    const turn=finalTurn(15,0);
    const {east,north,heading}=turn.at(turn.duration*i/4);
    const [cx,cy,dir]=(await pose()).match(/-?[.\d]+/g).map(Number);
    assert.ok(Math.abs(cx-(237+east*.086))<.001 && Math.abs(cy-(207-north*.086))<.001);
    assert.ok(Math.abs(dir-heading)<.001);
    if(i===0)assert.equal(await hdg(),"HDG 090°");
    if(i===2)assert.ok(await pathLength()>distance*.45 && await pathLength()<distance*.6);
  }
  assert.equal(await pose(),landing);
  await p.emulateMedia({reducedMotion:"no-preference"});
  await fig.getByRole("button",{name:/Fly turn/}).waitFor();
  await press(button);
  await p.waitForFunction(()=>document.querySelector(".turn-trace").getTotalLength()>9);
  await press(button);
  assert.equal(await button.innerText(),"Resume");
  const paused=await pose();
  assert.notEqual(paused,landing);
  await p.waitForTimeout(95);
  assert.equal(await pose(),paused);
  await press(button);
  await fig.getByRole("button",{name:/Fly turn/}).waitFor();
  assert.equal(await hdg(),"HDG 348°");
  assert.equal(await pose(),landing);
  await press(button);
  await set(-360);
  assert.equal(await button.innerText(),"Fly 5×");
  assert.equal(await hdg(),"HDG 348°");
  await set(0);
  await p.emulateMedia({reducedMotion:"reduce"});
  await fit(fig,44);
  await set(-360);
  await result("On centerline");
  await select("Calm");
  await result("360 ft left");
  await set(0);
  await result("On centerline");
  assert.match(await label(),/75 kt.*360°/);
  await select("Headwind");
  assert.match(await label(),/60 kt.*012°/);
  await result("310 ft left");
  await set(310);
  await result("On centerline");
  await fit(fig,44);
  for(const wind of ["Headwind","Calm","Tailwind"]){
    await select(wind);
    for(const move of [-500,500]){
      await set(move);
      assert.match(await label(),move<0?/Earlier.*left of/:/Later.*right of/);
      await fit(fig,44);
    }
    // No plane, stroke tip or turn label should run off the plotted area
    // at any slider detent. A clipped publication mark would be misleading.
    const bad=await control.evaluate(el=>{
      const svg=el.closest(".final-turn").querySelector("svg.full"),errors=[];
      const b=svg.viewBox.baseVal;
      for(let i=+el.min;i<=+el.max;i+=+el.step){
        el.value=i;el.dispatchEvent(new Event("input",{bubbles:true}));
        const rect=svg.lastElementChild.getBBox();
        if(rect.x<0||rect.y<0||rect.x+rect.width>b.width||rect.y+rect.height>b.height)errors.push(i);
      }
      return errors;
    });
    assert.deepEqual(bad,[],wind+" · width "+width);
  }
  await set(-350);
  await control.press("ArrowLeft");
  await result("On centerline");
  await tab("Drift on each leg");
  await v.locator(".track-scene").waitFor();
  await tab("Turn to final");
  await result("On centerline");
  assert.equal(await control.inputValue(),"-360");
  await press(p.locator(".study-nav [aria-label='Check yourself']"));
  const ask=p.locator(".study-ask");
  assert.match(await ask.innerText(),/calm-air turn point/);
  await press(ask.locator(".answer-toggle"));
  assert.match(await ask.locator(".why-change").innerText(),/nose.*left/);
  await press(ask.getByRole("button",{name:"Find in text"}));
  assert.match(await p.locator(".study-focus").innerText(),/tailwind on base/);
  await navigateSchool(p,"/teach/wx2/pat/2");
  const taught=p.locator(".teaching .final-turn");
  await taught.waitFor();
  await fit(taught,44);
  assert.doesNotMatch(await taught.innerText(),/Move the turn point left/);
  // Each of these follow-ups goes straight to the relevant wind and panel.
  for(const [path,gs] of [["gl4/legs","90"],["fl7/talk","75"]]){
    const qs=await open(path,".related-questions");
    await press(qs.getByRole("button",{name:/turn (from base )?to final/i}));
    const detail=p.locator(".related-answer .final-turn");
    assert.ok((await detail.getByRole("img").getAttribute("aria-label")).includes("Groundspeed "+gs+" kt"));
    await fit(detail,44);
    await p.keyboard.press("Escape");
    await p.locator(".related-answer").waitFor({state:"detached"});
    assert.ok(p.url().includes("/lesson/"+path));
  }
});
