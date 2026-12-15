// Interrupt an actual choice or attempt. Returning should not reshuffle
// the options, advance the drill, mark the lesson read or count a grade.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async ({p,open,press})=>{
  const one = s=>p.locator(s).first();
  const tap = s=>press(one(s));
  const detour = async (marker, away="[data-nav=tools]")=>{
    const start=p.url(), before=await one(marker).innerText();
    await tap(away);
    await p.waitForURL(url=>url.href!==start);
    await p.waitForSelector("main h1");
    await tap("#page-back");
    await p.waitForURL(start);
    assert.equal(await one(marker).innerText(),before,"Restore "+marker);
  };
  await open("gl1/scn",".sc-opts");
  await tap(".sc-opt");
  await tap(".sc-next");
  await detour(".sc-opts");
  await tap(".sc-opt");
  await detour(".sc-pick",".sc-read");
  await tap(".sc-again");
  await one(".sc-opts").waitFor();

  await open("gl1/handprop",".mn-list");
  await tap(".mnemo [data-v=practice]");
  await detour(".mn-pool");
  await tap(".mn-pick");
  await detour(".mn-feedback");
  assert.equal(await one(".mn-pick").isDisabled(),true);
  await tap(".mn-wrap .btn.pri");
  assert.match(await one(".mn-wrap").textContent(),/Situation 2/);

  await open("gl8/metar",".mt-line");
  await tap(".mt-tok:nth-child(3)");
  await tap(".mt-tok:nth-child(4)");
  await tap(".metar [data-v=find]");
  await tap(".mt-tok:nth-child(2)");
  await detour(".mt-det");
  assert.equal(await one(".metar [data-v=find]").getAttribute("aria-pressed"),"true");
  await tap(".metar [data-v=read]");
  assert.match(await one(".mt-prog").textContent(),/^2 /);
  assert.equal(await one(".mt-tok:nth-child(4)").getAttribute("aria-pressed"),"true");
  await open("gl1/engine",".eng4 .e4-say");
  await tap(".eng4 [data-v='2']");
  await detour(".eng4 .e4-say");
  assert.equal(await one(".eng4 [data-v='2']").getAttribute("aria-pressed"),"true");
  await tap(".switch-lesson-view button:last-child");
  await tap(".cyl3d [data-v=det]");
  await detour(".cyl3d .caption");
  assert.equal(await one(".cyl3d [data-v=det]").getAttribute("aria-pressed"),"true");
  await open("gl16/att",".attitude .mn-row");
  await tap(".attitude .mn-l");
  await detour(".attitude .mn-wrap");
  assert.equal(await one(".attitude .mn-l").getAttribute("aria-pressed"),"true");
  await tap(".attitude [role=status] button");
  assert.match(await one(".attitude .mn-wrap").textContent(),/Thought 2/);
  await detour(".attitude .mn-wrap");

  await open("em1/to",".cf-body");
  const first=(await one(".cf-copy h3").textContent()).trim();
  await tap(".chairfly [data-v=practice]");
  const choices=one(".cf-pool").locator("button");
  const wrong=(await choices.allTextContents()).findIndex(text=>!text.includes(first));
  assert.ok(wrong>=0);
  await press(choices.nth(wrong));
  await detour(".cf-pool");
  assert.equal(await choices.nth(wrong).isDisabled(),true);
  await tap(".cf-nav button:last-child");
  await detour(".cf-body");
  assert.equal((await one(".cf-copy h3").textContent()).trim(),first);

  const data=await p.evaluate(()=>JSON.parse(localStorage.getItem("ppg.v1")));
  assert.equal(Object.values(data.items).length,0);
  assert.equal(Object.values(data.lessons).flatMap(l=>l.read).length,0);
});
