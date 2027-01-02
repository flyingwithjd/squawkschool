// A missed idea gets an optional new situation after the scheduled answer.
// Guesses remain separate from misses. No hint, grade or schedule changes
// just from opening a diagram, even in the middle of a practice session.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {QUESTIONS} from "../data/index.js";

await diagramTest(async ({p,open,press,width})=>{
  await open("gl3/check1",".reader .sec");
  const page=s=>p.locator(s);
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("ppg.v1")));
  const play=async (queue,mode="learn")=>p.evaluate(async ({queue,mode})=>{
    const v=document.querySelector('meta[name=build]').content;
    const {session}=await import("/js/views/quiz.js?v="+v);
    const {lessonState}=await import("/js/core/store.js?v="+v);
    lessonState("gl3").read=["lift"];
    lessonState("gl5").read=["terms"];
    const root=document.querySelector("main");
    const area=document.createElement("div");
    area.className="page";
    root.replaceChildren(area);
    session(area,{queue,mode});
  },{queue,mode});
  const grade=async (id,index,c)=>{
    const target=QUESTIONS[id].c[index];
    await press(page(".choice").filter({hasText:target}).first());
    await press(page(".conf .chip").nth(c));
  };
  const fit=async()=>{
    const over=await p.evaluate(()=>[...document.querySelectorAll("html,.qhead,dialog,.review-diagram,.quiz-compare")]
      .filter(el=>el.offsetWidth && el.scrollWidth>el.clientWidth+2).map(el=>el.className));
    assert.deepEqual(over,[]);
  };
  const close=async()=>{
    await fit();
    if (process.env.SHOTS) await p.screenshot({path:process.env.SHOTS+"/review-"+(await page(".review-diagram").count() ? await page(".review-diagram").getAttribute("data-panel"):"none")+"-"+width+".png"});
    await press(page("dialog button[aria-label=Close]"));
    await page("dialog.quiz-work").waitFor({state:"detached"});
  };
  const next=()=>press(page(".verdict [data-primary]"));
  const id="gl3-04", guess="gl5-02";
  await play([id,guess]);
  await grade(id,1,1);
  assert.match(await page(".qhead").innerText(),/Answered 1 \/ 2/i);
  assert.equal(await page(".progress-line i").evaluate(x=>x.style.width),"50%");
  assert.equal(await page(".earlier-pick").count(),0);
  const miss=await state();
  assert.equal(miss.blind[id].mistake,QUESTIONS[id].c[1]);
  await press(page(".quiz-compare"));
  await page(".compare-task .calc-entry").waitFor();
  await press(page(".compare-diagram summary"));
  await page(".review-diagram .expt").waitFor();
  const result=()=>page(".review-diagram .expt-result").textContent();
  const initial=await result();
  await page(".review-diagram input").first().press("End");
  assert.notEqual(await result(),initial);
  await close();
  assert.deepEqual((await state()).items,miss.items);
  await next();
  await grade(guess,QUESTIONS[guess].a,0);
  assert.match(await page(".review-note").innerText(), /quiz point.*revisit this topic soon/i);
  assert.equal((await state()).items[guess].h[0].c,"guess");
  assert.match(await page(".qhead").innerText(),/Answered 2 \/ 2/i);
  await next();
  await press(page(".quiz-unsure > summary"));
  await press(page(".quiz-unsure .exam-question > summary"));
  assert.equal(await page(".quiz-unsure .rating").innerText().then(s=>s.toLowerCase()),"guessed");
  assert.equal(await page(".quiz-unsure .ans.no").count(),0);
  assert.match(await page(".quiz-unsure .ans.yes").innerText(),/900 lb-in/);
  const recap=await state();
  assert.equal(recap.blind[guess],undefined);
  await press(page(".quiz-unsure .quiz-compare"));
  await press(page(".compare-diagram summary"));
  await page(".review-diagram .bag-arm").waitFor();
  await close();
  assert.deepEqual((await state()).items,recap.items);
  const goDue=async at=>p.evaluate(async at=>{
    Date.now=()=>at;
    const {navigate}=await import("/js/core/route.js");
    navigate("/blindspots");
  },at);
  await goDue(recap.items[id].due);
  await press(page("#bl-skip.pri"));
  assert.equal(await page(".earlier-pick").count(),0);
  assert.equal(await page(".qtext").innerText(),QUESTIONS[id].q);
  await grade(id,QUESTIONS[id].a,2);
  assert.match(await page(".earlier-pick").innerText(),/Chord line and the horizon/);
  const review=await state();
  assert.equal(review.blind[id].k,1);
  await press(page(".quiz-compare"));
  await page(".compare-model").waitFor();
  assert.match(await page(".compare-task h3").innerText(),/wing chord points 11°/);
  assert.equal(await page(".compare-model p").first().isVisible(),false);
  await press(page(".compare-model summary"));
  assert.match(await page(".compare-model p").first().innerText(),/climb angle is 7°/);
  await close();
  assert.deepEqual((await state()).items,review.items);
  await next();
  await p.evaluate(t=>{Date.now=()=>t;},review.items[id].due+3*864e5);
  await play([id],"review");
  await grade(id,QUESTIONS[id].a,2);
  assert.equal((await state()).blind[id].mistake,undefined);
  assert.match(await page(".earlier-pick").innerText(),/Chord line and the horizon/);
  await next();
  await play(["gl5-01"],"exam");
  await press(page(".choice").filter({hasText:QUESTIONS["gl5-01"].c[QUESTIONS["gl5-01"].a]}).first());
  await press(page(".exam-flag"));
  await press(page(".exam-next"));
  await press(page(".exam-submit"));
  assert.match(await page(".quiz-unsure > summary").innerText(),/Correct but flagged/);
  assert.equal(await page(".quiz-results .missed").count(),0);
});
