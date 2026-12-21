import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({open,press,fit})=>{
  const panel=await open("ap1/par","figure.runway-ends");
  const btn=k=>panel.locator(`.ctrl > .chips [data-v="${k}"]`);
  const name=()=>panel.locator("svg").getAttribute("aria-label");
  const flip=()=>press(panel.getByText("Other end",{exact:true}));
  const heading=panel.locator("input[type=range]");
  assert.match(await name(),/^Runway 36L.*18R.*2 runways/);
  await flip();
  assert.match(await name(),/^Runway 18R.*36L/);
  await press(btn("3"));
  for(const [v,a,b] of [[270,"27R","9L"],[4,"36R","18L"],[185,"19R","1L"],[355,"36R","18L"],[360,"36R","18L"]]){
    await heading.fill(String(v));
    await fit(panel);
    assert.match(await name(),new RegExp("^Runway "+a+".*"+b));
    if(v%10===5)assert.match(await panel.locator(".explain").innerText(),/halfway/);
    await flip();
    assert.match(await name(),new RegExp("^Runway "+b+".*"+a));
    await flip();
    assert.equal(await heading.inputValue(),String(v));
  }
  for(const k of ["C","L","R","1"]){
    await press(btn(k));
    await press(panel.getByText("Quiz me",{exact:true}));
    const n=Number((await name()).match(/Runway (\d+)/)[1]);
    const answer=k==="1"?String(10*n):String(n>18?n-18:n+18)+({L:"R",R:"L",C:"C"})[k];
    const opts=panel.locator(".quizrow button");
    assert.equal(new Set(await opts.allTextContents()).size,4);
    await fit(panel);
    await press(panel.locator(`.quizrow [data-v="${answer}"]`));
    assert.match(await panel.locator(".explain").innerText(),/^Correct/);
    await fit(panel);
  }
});
