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
  await press(panel.getByText("Quiz me",{exact:true}));
  assert.equal(await heading.isVisible(),false);
  await press(panel.getByText("Back to compass",{exact:true}));
  assert.ok(await heading.isVisible());
  assert.equal(await heading.inputValue(),"360");
  for(const k of ["C","L","R","1"]){
    await press(btn(k));
    await press(panel.getByText("Quiz me",{exact:true}));
    assert.equal(await heading.isVisible(),false);
    const n=Number((await name()).match(/Runway (\d+)/)[1]);
    const answer=k==="1"?String(10*n):String(n>18?n-18:n+18)+({L:"R",R:"L",C:"C"})[k];
    const row=panel.locator(".quizrow");
    await fit(panel);
    if(k==="1"){
      assert.equal(await row.locator("input[type=radio]").count(),0);
      const f=row.getByLabel("Heading (°)");
      assert.equal(await f.inputValue(),"");
      await f.fill(answer.padStart(3,"0"));
      await press(row.locator(".calc-check"));
      assert.ok(await f.isDisabled());
    }else{
      assert.equal(await row.locator("button").count(),1);
      assert.equal(await row.locator(":checked").count(),0);
      assert.equal(await row.locator("input[type=radio]").count(),3);
      const field=row.getByLabel("Runway number");
      assert.equal(await field.inputValue(),"");
      await field.fill(answer.slice(0,-1).padStart(2,"0"));
      await press(row.locator(`input[value=${answer.at(-1)}]`));
      await press(row.locator(".calc-check"));
      assert.ok(await field.isDisabled());
      assert.equal(await row.locator(".right").count(),2);
    }
    assert.match(await panel.locator(".explain").innerText(),/^Correct/);
    await fit(panel);
    if(k==="1")continue;
    await press(panel.getByText("New question",{exact:true}));
    const [,next,side]=(await name()).match(/Runway (\d+)([LCR])/);
    assert.notEqual(Number(next)%18,n%18);
    assert.equal(await row.getByLabel("Runway number").inputValue(),"");
    assert.equal(await row.locator(":checked").count(),0);
    const other=Number(next)>18?Number(next)-18:Number(next)+18;
    await row.getByLabel("Runway number").fill(String(other)+({L:"R",R:"L",C:"C"})[side]);
    await press(row.locator(".calc-check"));
    assert.match(await name(),new RegExp("^Runway "+next+side));
    assert.match(await panel.locator(".explain").innerText(),/^Correct/);
  }
});
