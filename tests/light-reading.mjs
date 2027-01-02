// A student should be able to read the lights before seeing the answer.
// Check the lamps in the drawing, including their state after a screen rotation.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({p,width,open,press,fit})=>{
  const resize=async w=>{
    await p.setViewportSize({width:w,height:p.viewportSize().height});
    await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
  };
  async function checkViews(fig,signals,outcomes,profile,show){
    const mode=fig.locator(".light-mode"),reveal=fig.locator(".light-reveal");
    const title=fig.locator(".caption .big"),view=fig.locator(".stage svg.full");
    const start=await signals(),seen=new Set();
    assert.equal(await mode.textContent(),"Test yourself");
    assert.equal(await reveal.isVisible(),false);
    await press(mode);
    let previous=start;
    for(let i=0;i<=Object.keys(outcomes).length;i++){
      if(i)await press(reveal);
      const key=await signals();
      assert.ok(outcomes[key],"Unrecognized lamp pattern "+key);
      assert.notEqual(key,previous,"Use a new sight picture on every attempt");
      previous=key;
      if(i<Object.keys(outcomes).length){
        assert.ok(!seen.has(key),"Show every pattern before repeating one");
        seen.add(key);
      }
      assert.equal(await mode.textContent(),"Explore");
      assert.equal(await reveal.textContent(),show);
      assert.equal(await fig.locator("input:visible,.chip:visible").count(),0,"No slider, heading or selected answer");
      assert.equal(await profile.isVisible(),false);
      assert.match(await title.textContent(),/\?$/);
      const alt=await view.getAttribute("aria-label");
      assert.match(alt,/white|red|green/i);
      assert.doesNotMatch(alt,/glidepath|high|low|toward|crossing|tail in view/i);
      await fit(fig,44);
      if(i===0&&width===390){
        await resize(768);
        assert.equal(await signals(),key);
        assert.equal(await profile.isVisible(),false);
      }
      if(i===0&&width===1366)await reveal.press("Enter");
      else await press(reveal);
      assert.equal(await signals(),key,"Keep the same lights for the debrief");
      assert.equal(await title.textContent(),outcomes[key]);
      assert.equal(await profile.isVisible(),true);
      assert.match(await reveal.textContent(),/^Next view/);
      if(i===0&&width===390){
        await resize(390);
        assert.equal(await signals(),key);
        assert.equal(await title.textContent(),outcomes[key]);
      }
      await fit(fig,44);
    }
    await press(mode);
    assert.equal(await signals(),start,"Restore the student's original setup");
    assert.equal(await reveal.isVisible(),false);
    assert.ok(await fig.locator(".chip:visible").count());
    await fit(fig,44);
  }
  const airport=async (lesson,states,two=false)=>{
    const fig=await open("ap5/"+lesson,".viz.airport-lighting");
    const signals=()=>fig.locator(".lt-guide").evaluateAll(ls=>ls.map(l=>l.dataset.color[0]).join(""));
    const slider=fig.locator("input[type=range]");
    if(two)await press(fig.locator('[data-v="2"]'));
    if(lesson==="papi")await slider.fill("3.1");
    else await press(fig.locator('[data-v="above"]'));
    await checkViews(fig,signals,states,fig.locator(".lt-section"),"Show path");
    if(lesson==="papi")assert.equal(await slider.inputValue(),"3.1");
    else assert.equal(await fig.locator('[data-v="above"]').getAttribute("aria-pressed"),"true");
  };
  await airport("papi",{rrrr:"Low",wrrr:"Slightly low",wwrr:"On glidepath",wwwr:"Slightly high",wwww:"High"});
  await airport("papi",{rr:"Low",wr:"On glidepath",ww:"High"},true);
  await airport("vasi",{rrrr:"Below glidepath",rrww:"On glidepath",wwww:"Above glidepath"});
  const fig=await open("gl15/poslights",".aspect-lights");
  await press(fig.locator(".light-mode")); // Leave the opening puzzle.
  await fig.locator("input").fill("105");
  await press(fig.locator('[data-v="lamps"]'));
  const colors=()=>fig.locator("svg text").evaluateAll(t=>t.map(l=>l.textContent).filter(t=>/^(GREEN|RED|WHITE)$/.test(t)).join(" "));
  await checkViews(fig,colors,{RED:"Left side in view",GREEN:"Right side in view",WHITE:"Tail in view","GREEN RED":"Toward you"},
    fig.locator('svg image[href*="skyhawk-overhead"]'),"Show traffic");
  assert.equal(await fig.locator("input").inputValue(),"105");
  assert.equal(await fig.locator('[data-v="lamps"]').getAttribute("aria-pressed"),"true");
});
