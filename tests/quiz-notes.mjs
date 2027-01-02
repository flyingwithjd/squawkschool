// The real controls shuffle every time. Use the visible option text in the
// browser, verify the stored original index and read the explanation back.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";
import { QUESTIONS, ORDER } from "../data/index.js";
import gl1 from "../data/feedback/gl1.js";
import fw1 from "../data/feedback/fw1.js";

const site = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
await diagramTest(async ({p,width,press})=>{
  const hits=[];
  p.on("request",req=>{
    const url=new URL(req.url());
    if(url.pathname.startsWith("/data/feedback/"))hits.push(url.pathname);
  });
  // Loading a reading should not also load quiz explanations.
  await p.goto(site+"/lesson/gl1/parts");
  await p.locator(".reader .sec").waitFor();
  assert.deepEqual(hits,[]);
  const start = async (queue,mode="learn",previous=[])=>{
    await p.evaluate(async ({queue,mode,previous})=>{
      const version=document.querySelector("meta[name=build]").content;
      const load=ref=>import("/"+ref+".js?v="+version);
      const {session}=await load("js/views/quiz");
      const {S}=await load("js/core/store");
      window.state=S;
      window.quiz?.destroy();
      const root=document.createElement("div");
      root.className="quiz-in-lesson";
      document.querySelector(".reader .sec").replaceChildren(root);
      document.querySelector(".secnav")?.remove();
      window.results=[];
      window.quiz=session(root,{queue,mode,previous,inLesson:mode==="learn",
        onRecord:rows=>{window.results=rows}});
      await document.fonts.ready;
    },{queue,mode,previous});
  };
  const wait=async (lesson="gl1")=>p.evaluate(async lesson=>{
    const v=document.querySelector("meta[name=build]").content;
    const {prepareExplanation}=await import("/js/core/choice-explanation.js?v="+v);
    await prepareExplanation({lesson});
  },lesson);
  const root=s=>p.locator(".quiz "+s);
  const choose=async (id,index,exam=false)=>{
    const answer=QUESTIONS[id].c[index];
    const choice=root(".choice").filter({has:p.getByText(answer,{exact:true})});
    await press(choice);
    assert.equal(await root(".verdict").count(),0);
    if (exam) {
      await press(root(".exam-next"));
      if (exam==="last") await press(root(".exam-submit"));
    } else await press(root(".conf .chip").last());
    if (exam!==true) assert.equal(await p.evaluate(()=>window.results.at(-1).pick),index);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
  };
  const shown=()=>root(".verdict div.prose > p").first().textContent();
  const next=()=>press(root(".verdict [data-primary]"));
  const wrong = (id,k)=>gl1[id][QUESTIONS[id].c[k]];
  const fuel="gl1-16", flow="fw1-01", roll="gl1-21";

  // No notes or hints on the exam screen, including between two answers.
  await start(["gl1-02","gl1-22"],"exam");
  await choose("gl1-02",1,true);
  assert.equal(await root(".verdict").count(),0);
  assert.deepEqual(hits,[]);
  await choose("gl1-22",0,"last");
  assert.equal(await p.evaluate(()=>window.results[0].pick),1);
  assert.match(await root(".quiz-results h2").textContent(),/1 of 2/);
  assert.deepEqual(hits,[]);
  await press(root(".missed > summary"));
  await root(".exam-question > summary").waitFor();
  await wait();
  assert.deepEqual(hits,["/data/feedback/gl1.js"]);
  await press(root(".exam-question > summary"));
  assert.ok((await root(".exam-explanation").innerText()).includes(wrong("gl1-02",1)));

  await start([fuel,flow]);
  await choose(fuel,3);
  assert.equal(await shown(),wrong(fuel,3));
  if(process.env.SHOTS)await root(".verdict").screenshot({path:`${process.env.SHOTS}/quiz-fuel-${width}.png`});
  const previous=await p.evaluate(()=>window.results);
  assert.equal(await p.evaluate(id=>window.state().blind[id].mistake,fuel),QUESTIONS[fuel].c[3]);
  // Reopen the interrupted quiz. One prior answer must only count once.
  await start([flow],"learn",previous);
  await wait("fw1");
  for(const index of [0,1,3,2]){
    await press(root(".order-pick").filter({hasText:QUESTIONS[flow].items[index]}));
  }
  await press(root(".conf .chip").last());
  assert.equal(await shown(),fw1[flow][QUESTIONS[flow].items[2]]);
  await next();
  assert.match(await root(".quiz-results h2").textContent(),/0 of 2/);
  await press(root(".missed > summary"));
  const misses=await root(".missed .miss").allTextContents();
  assert.equal(misses.length,2);
  assert.ok(misses[0].includes(wrong(fuel,3)));
  assert.ok(misses[1].includes(fw1[flow][QUESTIONS[flow].items[2]]));

  // If a saved choice was edited, retain the score and the current solution
  // without asserting the student chose today's replacement.
  await p.evaluate(id=>{window.state().blind[id].mistake="old wording"},fuel);
  await start([roll],"learn",previous);
  await choose(roll,0);
  assert.equal(await shown(),QUESTIONS[roll].why);
  await next();
  assert.match(await root(".quiz-results h2").textContent(),/1 of 2/);
  await press(root(".missed > summary"));
  assert.equal(await root(".miss .ans.no").count(),0);
  assert.ok((await root(".miss").innerText()).includes(QUESTIONS[fuel].why));
  assert.deepEqual(hits,["/data/feedback/gl1.js","/data/feedback/fw1.js"]);

  // A question with an FAA reference and an airplane-specific one needs
  // both. The book for the particular aircraft stays the student's source.
  await start(["gl1-07"]);
  await choose("gl1-07",1);
  assert.equal(await root(".answer-refs > summary .gl").count(),0,"One tap should always open sources");
  await press(root(".answer-refs > summary"));
  await root(".answer-refs[open] .lesson-refs").waitFor();
  assert.match(await root(".answer-refs").innerText(),/Check your POH · § 6/i);
  assert.ok(await root(".answer-refs a").count());

  if (width===390 || width===1366) {
    // Deliberately miss one from each other lesson. A closed list or a
    // brief look at its start should never fetch the entire set of notes.
    const bank=Object.values(QUESTIONS);
    const sample=ORDER.filter(k=>!["gl1","fw1"].includes(k)).map(k=>
      bank.find(q=>q.lesson===k&&q.c&&!q.img&&!q.fig&&q.c.every(t=>!/[<&\[]/.test(t))));
    await start(sample.map(q=>q.id),"exam");
    await p.evaluate(answers=>{
      for (const answer of answers) {
        const buttons=[...document.querySelectorAll(".quiz .choice")];
        buttons.find(el=>el.lastChild.textContent===answer).click();
        document.querySelector(".quiz .exam-next").click();
      }
      document.querySelector(".quiz .exam-submit").click();
    },sample.map(q=>q.c[q.a===0?1:0]));
    assert.equal(await p.evaluate(()=>window.results.filter(r=>!r.ok).length),sample.length);
    assert.deepEqual(hits,["/data/feedback/gl1.js","/data/feedback/fw1.js"]);
    const requested=q=>p.waitForRequest(req=>new URL(req.url()).pathname==="/data/feedback/"+q.lesson+".js");
    await Promise.all([requested(sample[0]),press(root(".missed > summary"))]);
    assert.ok(hits.length<sample.length);
    const last=sample.at(-1);
    assert.ok(!hits.includes("/data/feedback/"+last.lesson+".js"));
    await Promise.all([requested(last),root(".exam-question > summary").last().scrollIntoViewIfNeeded()]);
    assert.equal(new Set(hits).size,hits.length);
  }

  // The chart has to be visible before a student answers, including in
  // unscored practice. Reading the answer isn't a prerequisite for using it.
  for(const id of ["gl11c-18","gl16-06","gl16-07"]){
    await start([id]);
    const matrix=id.startsWith("gl16");
    const headers=matrix?["Likelihood","Catastrophic","Critical"]:["Altitude (MSL)","Below 10,000 ft","10,000 ft and above"];
    const check=async table=>{
      await table.waitFor();
      assert.deepEqual(await table.locator("thead th").allTextContents(),headers);
      assert.equal(await table.locator("tbody th[scope=row]").count(),4);
      assert.ok(await table.evaluate(el=>el.scrollWidth<=el.clientWidth+2&&el.getBoundingClientRect().right<=innerWidth));
    };
    if(matrix)await check(root("table.worked-lookup"));
    await choose(id,1);
    await press(root(".verdict .quiz-compare"));
    const sheet=p.locator("dialog.quiz-work");
    await check(sheet.locator(".compare-task table.worked-lookup"));
    assert.equal(await sheet.locator(".compare-model[open]").count(),0);
    await press(sheet.locator("button[aria-label=Close]"));
    await sheet.waitFor({state:"detached"});
  }

  // Failure of the optional load must never block learning or scoring.
  await p.route("**/data/feedback/*.js*",route=>route.abort());
  await p.goto(site+"/lesson/gl1/parts");
  await p.locator(".reader .sec").waitFor();
  await start(["gl1t-01"]);
  await wait();
  await choose("gl1t-01",2);
  assert.equal(await shown(),QUESTIONS["gl1t-01"].why);
});
