// Choosing an aid should change the case and its answer together without
// advancing practice or discarding the page the student arrived on.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {reasoning} from "../data/text/mn1.js";
import {PROMPTS} from "../data/lesson-prompts.js";
import {ANSWERS} from "../data/lesson-answers.js";
import {ACTIVITIES} from "../data/activities.js";

await diagramTest(async({p,open,press,fit})=>{
  for(const [id,base] of Object.entries(reasoning)){
    const key="mn1/"+id, root=await open(key,".mnemo");
    const select=root.locator("select"), clue=root.locator(".mn-case-head .mn-scene");
    const toggle=p.locator(".study-ask .answer-toggle"), first=base.cue[0];
    const url=p.url(), seen=new Set();
    assert.equal(await select.inputValue(),first);
    for(const k of [...Object.keys(base.topics).filter(k=>k!==first),first]){
      await select.selectOption(k);
      const item=k===first?base:base.topics[k];
      const picture=await clue.getAttribute("aria-label");
      assert.ok(picture && !seen.has(picture),key+" "+k+" needs its own clue");
      seen.add(picture);
      assert.equal(await p.locator(".opening-case").innerText(),item.question);
      assert.equal(await p.locator(".task-tip").innerText(),item.task || ACTIVITIES[key][0]);
      await press(p.locator(".why-toggle"));
      assert.equal(await p.locator(".why-reading > p").innerText(),item.why);
      assert.equal(await p.locator(".teach-link").getAttribute("href"),"/teach/"+key+(k===first?"":"/1/"+k));
      assert.equal(await toggle.getAttribute("aria-expanded"),"false");
      await press(toggle);
      assert.equal(await p.locator(".study-ask .study-answer").innerText(),k===first?ANSWERS[key]:item.why);
      assert.equal(await p.locator(".study-ask > div > p").first().innerText(),k===first?PROMPTS[key][0]:item.question);
      assert.equal(await p.locator(".why-change > p").innerText(),item.change);
      assert.equal(p.url(),url);
      await fit(root,36);
    }
    await press(root.locator('[data-v="practice"]'));
    assert.equal(await clue.count(),0);
    await press(root.locator('[data-v="learn"]'));
    await clue.waitFor();
  }
});
