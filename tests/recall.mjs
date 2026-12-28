// BASE=http://127.0.0.1:8765/ WIDTHS=320,390,768,1366 node tests/recall.mjs
// Exercise the real local progress, mixed deadlines and completed-trip link.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
await diagramTest(async({p,press,fit,width})=>{
  const visit=async(path,first)=>{
    await p.goto(base+"/"+path);
    await p.locator(first).first().waitFor();
    await p.evaluate(()=>document.fonts.ready);
  };
  const storage=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("ppg.v1")));
  const root=p.locator(".recall-page");
  const loaded=new Set();
  p.on("request",r=>loaded.add(new URL(r.url()).pathname));
  await visit("review","[data-kind=new]");
  assert.equal(await root.locator(".btn.pri").count(),1);
  assert.ok(![...loaded].some(s=>/\/data\/(lessons\/|index\.js)|\/trip-chart\.js/.test(s)),"questions or trip illustrations loaded on an empty review");
  await fit(root,22);
  await p.evaluate(async()=>{
    const load=path=>import("/js/core/"+path+".js?v="+document.querySelector('meta[name=build]').content);
    const {S,save}=await load("store"), {loadTrip}=await load("trips/catalog");
    const {newTrip,itinerary,advance,submit,writeTrip}=await load("trips/progress");
    const now=Date.now(),earlier=now-8*86400000;
    const make=await loadTrip("payload"),s=newTrip(null,earlier,2);
    while(!s.finished){
      const plan=itinerary(make,s),q=plan.steps[s.i];
      submit(s,q,q.options?.findIndex(v=>v.ok)??q.answer);
      advance(s,plan,earlier);
    }
    writeTrip("payload",s);
    const slot={attempts:1,variant:0,due:now-1000,stage:0,correct:false};
    // A previous lesson visit left a different illustration selected.
    S().lessons.gl7={read:[],views:{cloud:{tab:1}}};
    S().skillChecks={
      cover:slot,keel:{...slot,due:now+3e7,correct:true,reason:"help"},
      fix:{...slot,stage:2,due:now+2e7,correct:true},taxi:{...slot,stage:1,correct:true,due:earlier},
      angle:{...slot,variant:-1}
    };
    save(true);
  });
  await visit("map",".practical-gaps");
  const gaps=p.locator(".practical-gaps");
  assert.equal(await gaps.locator("h3").count(),2);
  assert.match(await gaps.innerText(),/used help/i);
  assert.equal(await gaps.locator("a.btn").count(),1);
  const cover=gaps.locator('a[href="/lesson/gl7/cloud/view/3"]');
  assert.equal(await cover.count(),1);
  assert.equal(await gaps.locator('a[href="/lesson/gl3/stab/view/2"]').count(),1);
  await fit(gaps);
  const before=await storage();
  const mapVisit=await p.evaluate(()=>history.state.sqsNav.id);
  await press(cover);
  await p.locator('.page-visual[data-pane="3"] [data-subject="cover"]').waitFor();
  await p.goBack();
  await gaps.waitFor();
  assert.equal(await p.evaluate(()=>history.state.sqsNav.id),mapVisit);
  assert.equal(await gaps.locator("h3").count(),2);
  const returned=await storage();
  assert.deepEqual(returned.skillChecks,before.skillChecks);
  assert.deepEqual(returned.lessons.gl7.read,[]);
  assert.deepEqual(returned.items,before.items);
  await visit("review",".recall-foot");
  assert.equal(await root.locator("h1").textContent(),"Find the ceiling");
  assert.equal(await root.locator(".recall-later b").count(),2);
  await fit(root,22);
  await press(root.locator(".recall-lead .pri"));
  await p.waitForSelector(".expt-answers");
  await press(p.locator(".expt-answers button").filter({hasText:"2,600 ft MSL"}));
  await p.waitForSelector(".expt-next");
  const step=await storage();
  assert.equal(step.skillChecks.cover.stage,1);
  assert.equal(step.skillChecks.cover.delayed,0);
  assert.deepEqual(step.items,{});
  await visit("map",".practical-gaps");
  assert.equal(await gaps.locator("h3").count(),1);
  await p.evaluate(async()=>{
    const load=k=>import("/js/core/"+k+".js?v="+document.querySelector('meta[name=build]').content);
    const {S,save}=await load("store"),{review}=await load("srs"),{pageIds}=await load("flow");
    S().lessons.gl1={read:["parts"]};
    for(const id of pageIds("gl1","parts").slice(0,7))review(id,{ok:false,conf:"sure",now:Date.now()-3*86400000});
    save(true);
  });
  await visit("review","[data-kind=lesson]");
  await fit(root,22);
  const queue=await storage();
  assert.deepEqual(queue.fieldTrips,step.fieldTrips);
  assert.equal(await root.locator(".recall-lead .pri").getAttribute("href"),"/review/questions");
  assert.equal(await root.locator(".recall-row [data-kind]").count(),2);
  const trip=root.locator('a[href="/flight/trips/payload/review"]');
  await press(trip);
  await p.waitForSelector(".trip-stage");
  const started=(await storage()).fieldTrips.payload;
  assert.notEqual(started.seed%3,2);
  assert.equal(started.due,queue.fieldTrips.payload.due);
  assert.equal(started.i,0);
  await p.reload();
  await p.waitForSelector(".trip-stage");
  assert.deepEqual((await storage()).fieldTrips.payload,started,"reloading a follow-up rerolled the chart");
  await visit("review",".recall-foot");
  assert.equal(await root.locator(".recall-lead").getAttribute("data-kind"),"trip");
  await press(root.locator('a[href="/review/questions"]'));
  await p.waitForSelector(".qtext");
  assert.deepEqual((await storage()).items,queue.items);
  // A learner with one correct answer has studied and has no open misses.
  // A browser wrapper around window.open must not affect that count.
  await p.evaluate(async()=>{
    const load=k=>import("/js/core/"+k+".js?v="+document.querySelector('meta[name=build]').content);
    const {reset,S}=await load("store"),{review}=await load("srs");
    reset();
    S().lessons.gl1={read:["parts"]};
    review("gl1-01",{ok:true,conf:"sure"});
  });
  await p.addInitScript(()=>{window.open=url=>null;});
  await visit("map","main[data-page=map] h1");
  assert.equal(await p.getByRole("heading",{name:"No open blind spots."}).count(),1);
  assert.equal(await p.locator("#blind-open,.practical-gaps").count(),0);
  console.log(width,"new, missed, assisted, delayed, mixed, in-progress and clear checks");
});
