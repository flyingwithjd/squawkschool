// Serve with BASE set. Run once with Chromium and once with WEBKIT=1.
import { diagramTest, navigateSchool } from "./viz-driver.mjs";
import assert from "node:assert/strict";
const href=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
const day=86400000;
await diagramTest(async({p,press,fit})=>{
  const root=p.locator(".skill-lab");
  const get=key=>p.evaluate(k=>JSON.parse(localStorage.getItem("ppg.v1"))[k],key);
  const go=async(path,waitFor)=>{
    await p.goto(href+"/"+path);
    await p.locator(waitFor).first().waitFor();
    await p.evaluate(()=>document.fonts.ready);
  };
  await go("flight/checks",".skills-group");
  assert.equal(await p.locator('link[rel="modulepreload"][href*="/js/core/flight-plan.js"]').count(),0,
    "Skill checks should not preload the separate flight simulator");
  await fit(root);
  assert.equal(await root.locator(".skills-group a").count(),28);
  await root.locator("select").selectOption("nav");
  assert.equal(await root.locator(".skills-group:visible a").count(),7);
  await root.locator("select").selectOption("ops");
  await press(root.locator('a[href="/flight/checks/taxi"]'));
  await root.locator(".expt-answers").waitFor();
  await fit(root);
  const a=root.locator(".expt-answers button"), orig=await root.locator("svg").innerHTML();
  await press(a.first());
  await root.locator(".expt-next").waitFor();
  const record=(await get("skillChecks")).taxi;
  assert.equal(record.attempts,1);
  await fit(root);
  await press(root.locator(".expt-next"));
  await root.locator('[data-subject]:not([data-subject="taxi"])').waitFor();
  await press(root.locator(".skills-back a"));
  await root.locator(".skills-week").waitFor();
  assert.equal(await root.locator(".skills-week dt").count(),4);
  await fit(root);
  await go("flight/checks/taxi",".expt-answers");
  assert.notEqual(orig,await root.locator("svg").innerHTML());
  await press(root.locator(".skills-links a"));
  await p.locator(".sec h2").waitFor();
  assert.ok(p.url().includes("lesson/gl15/"));
  const earlier=Date.now()-day;
  await p.evaluate(t=>{
    const state=JSON.parse(localStorage.getItem("ppg.v1"));
    // A user can visit Flight Lab before reading a chapter.
    state.lessons={}; state.items={};
    state.skillChecks={taxi:{attempts:1,variant:0,due:t-1,stage:1,correct:true},
      fix:{attempts:1,variant:1,due:t,stage:1,correct:true}};
    localStorage.setItem("ppg.v1",JSON.stringify(state));
  },earlier);
  await p.reload();
  await p.waitForSelector(".sec h2");
  await go("",".home-checks");
  assert.match(await p.locator(".home-checks").innerText(),/2 new cases/);
  await press(p.locator(".home-checks .btn"));
  await root.locator('[data-subject="taxi"]').waitFor();
  assert.equal(await root.locator(".lab-due:not(.lab-trips-due)").textContent(),"2");
  await press(a.filter({hasText:"check traffic and cross"}));
  await root.locator(".expt-next").waitFor();
  assert.equal((await get("skillChecks")).taxi.delayed,1);
  assert.equal(await root.locator(".lab-due:not(.lab-trips-due)").textContent(),"1");
  await press(root.locator(".expt-next"));
  await root.locator('[data-subject="fix"]').waitFor();
  await press(root.locator(".expt-toggle"));
  await press(root.locator(".expt-toggle"));
  await press(a.filter({hasText:"One GPS position agrees"}));
  const guided=(await get("skillChecks")).fix;
  assert.equal(guided.correct,true);
  assert.equal(guided.stage,0);
  assert.equal(guided.delayed,0);
  assert.equal(await root.locator(".lab-due:visible").count(),0);
  await press(root.locator(".expt-next"));
  await root.locator(".skills-week").waitFor();
  assert.equal(await root.locator(".passed").count(),1);
  await fit(root);
  // Unknown IDs have no directory on a static host. Test the client’s
  // fallback with the school already loaded, as for an in-app link.
  await navigateSchool(p,"/flight/checks/constructor");
  await root.locator(".skills-shelf").waitFor();
  await press(root.locator('.lab-tabs a[href="/flight"]'));
  await p.locator(".lab-phases").waitFor();
  assert.equal((await get("skillChecks")).taxi.attempts,2);
  assert.deepEqual(await get("items"),{});
  await go("",".home-flight");
  assert.equal(await p.locator(".home-checks").count(),0);
});
