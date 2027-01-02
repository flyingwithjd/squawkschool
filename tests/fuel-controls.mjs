// The fuel path shares the simulated panel's completed settings. Check the
// visible mixture symbol and its accessible description on both panels.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({p,open,press,fit})=>{
  const deck=p.locator(".sf-deck");
  const phase=name=>press(deck.getByRole("button",{name:new RegExp("^Go to "+name+",")}));
  const button=selector=>press(deck.locator(selector));
  const fuel=async(root,expected,cutoff)=>{
    const diagram=root.locator('svg[aria-label^="Fuel path from tanks"]');
    const title=await diagram.getAttribute("aria-label");
    assert.match(title,expected);
    assert.equal(/Mixture (remains at idle cutoff|stops fuel here)/.test(title),cutoff);
    const mixture=diagram.locator("text").filter({hasText:/^Mixture$/});
    // A crossed-out control uses a path in place of the two knob circles.
    assert.equal(await mixture.evaluate(t=>!!t.parentElement.querySelector("path")),cutoff);
    await fit(root);
  };
  const note=deck.locator(".sf-note");
  for(const [route,panel] of [["gl1/ground","r"],["fw1/start","g"]]){
    await open(route,".sf-deck");
    await button('.chip[data-v="'+panel+'"]');
    await phase("Prime");
    await fuel(note,/Aux pump highlighted/,true);
    await button(".sf-goal-option");
    await button(".sf-check");
    await fuel(note,/Mixture highlighted/,false);
    const slider=deck.getByRole("slider",{name:"Mixture"});
    assert.equal(await slider.inputValue(),"0");
    for(const v of ["100","0"]){
      await slider.fill(v);
      await button(".sf-check");
    }
    assert.match(await deck.locator(".sf-cue").innerText(),/back at cutoff/);
    await fuel(note,/Aux pump highlighted/,true);
    await p.reload();
    await fuel(note,/Aux pump highlighted/,true);
    await button(".sf-btns .ghost");
    await fuel(note,/Mixture highlighted/,false);
    await button(".sf-btns .ghost");
    await fuel(note,/Aux pump highlighted/,true);
  }
  await open("fw1/sec",".sf-deck");
  for(const panel of ["r","g"]){
    await button('.chip[data-v="'+panel+'"]');
    await phase("Secure");
    await button(".sf-btns .pri");
    await fuel(note,/Selector highlighted/,true);
  }

  // Emergency drills have no simulated panel. Each shutdown remains visible
  // at the next control, and switching exercises clears both restrictions.
  const copy=p.locator(".chairfly .cf-copy");
  const next=()=>press(p.locator(".chairfly .cf-nav .pri"));
  const drill=id=>p.goto(new URL("/procedures/"+id+"/drill",p.url()).href);
  await drill("efire");
  await fuel(copy,/Mixture stops fuel here/,true);
  await next();
  await fuel(copy,/Shutoff stops fuel here/,true);
  await next();
  await fuel(copy,/Aux pump highlighted.*Shutoff remains closed/,true);
  await drill("efrestart");
  await next();
  await fuel(copy,/Shutoff highlighted/,false);
},{widths:"320,1366"});
