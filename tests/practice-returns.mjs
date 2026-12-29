// Anonymous practice. Never turn a detour, restored choice or illustration
// into a grade. BASE and WEBKIT use the common test driver.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async ({p,open,press,fit})=>{
  const one=s=>p.locator(s).first();
  const tap=s=>press(one(s));
  async function leave(selector){
    const start=p.url(), old=await one(selector).innerText();
    await tap("[data-nav=tools]");
    await p.waitForSelector("main[data-page=tools]");
    await tap("#page-back");
    await p.waitForURL(start);
    await one(selector).waitFor();
    assert.equal(await one(selector).innerText(),old,"Keep the exercise stable at "+start);
  }

  const signs=await open("ap4/drill",".viz.signs");
  await leave(".sg-show");
  await tap(".sg-show");
  await leave(".sg-choices");
  await tap(".sg-choices button");
  await fit(signs);
  await leave(".sg-feedback");
  assert.equal(await one(".sg-choices button").getAttribute("aria-pressed"),"true");
  await tap(".sg-feedback .btn");
  await tap(".signs [data-v=learn]");
  await one(".signs select").selectOption("loc");
  await tap(".sg-btn[data-sign=rbound]");
  await leave(".sg-details");
  assert.equal(await one(".signs select").inputValue(),"loc");
  await fit(signs);

  const game=await open("gl8/catgame",".viz.wxg");
  await tap(".wxg [data-v=taf]");
  await leave(".wg-rep");
  await tap(".wg-choices button:nth-child(2)");
  await leave(".wg-out");
  assert.equal(await one(".wg-choices button:nth-child(2)").getAttribute("aria-pressed"),"true");
  await tap(".wg-key summary");
  await fit(game);
  await tap(".wg-more>.btn");
  assert.equal(await game.locator(".wg-choices [aria-pressed=true]").count(),0);
  assert.equal(await one(".mt-prog").textContent().then(t=>t.includes(" / 1 correct")),true);

  const emerg=await open("gl9/fire",".em-flow");
  await tap(".em-flow [data-v='1']");
  await leave(".em-choices");
  await tap(".em-choices button");
  await tap(".em-steps .pri");
  await leave(".em-flow .hv-body");
  await fit(emerg);
  assert.equal(await emerg.locator(".hv-step").count(),2);
  await tap(".em-steps .hv-row .btn:not(.pri)");
  assert.equal(await emerg.locator(".hv-step:visible").count(),0);

  await open("ap7/ctaf",".call-choices");
  await tap(".call-location");
  await leave(".call-response");
  assert.equal(await p.locator(".call-location.located").count(),1);
  await tap(".call-next");
  await leave(".call-choices");
  assert.match(await one(".call-number").textContent(),/Call 2 /);

  await open("rc1/phon",".radio-words");
  await one(".rd-in").fill("N35TY");
  await tap(".rd-letters .chip");
  await leave(".rd-big");
  assert.equal(await one(".rd-in").inputValue(),"N35TY");

  await open("gl15/illus",".viz.night-final");
  await one(".night-final select").selectOption("narrow");
  await tap(".guess [data-v=low]");
  await leave(".night-final .response");
  assert.equal(await one(".night-final select").inputValue(),"narrow");
  await open("gl2/airframe","[data-viz=gear3d] .ctrl");
  await tap("[data-viz=gear3d] [data-v=tail]");
  await leave("[data-viz=gear3d] .explain");
  assert.equal(await one("[data-viz=gear3d] [data-v=tail]").getAttribute("aria-pressed"),"true");

  await open("gl3/atmo",".switch-lesson-view");
  await leave(".switch-lesson-view");
  // Reload the current lesson, then exercise a second pane.
  await p.reload();
  await tap(".switch-lesson-view button:last-child");
  const hot=one("[data-viz=densalt] .slider input");
  await hot.fill("7500");
  await leave("[data-viz=densalt] .caption");
  assert.equal(await hot.inputValue(),"7500");
  await open("gl8/sources",".viz.radar-age");
  await tap(".radar-age [data-v=compare]");
  await one(".radar-age input").fill("13");
  await leave(".radar-age .explain");
  assert.equal(await one(".radar-age input").inputValue(),"13");
  assert.equal(await one(".radar-age [data-v=compare]").getAttribute("aria-pressed"),"true");

  const data=await p.evaluate(()=>JSON.parse(localStorage.getItem("ppg.v1")));
  assert.equal(Object.keys(data.items).length,0);
  assert.equal(Object.values(data.lessons).flatMap(l=>l.read).length,0);
  assert(!JSON.stringify(data).includes("N35TY"));
});
