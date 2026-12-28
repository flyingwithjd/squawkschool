// A failed calculation should lead to practice on that exact skill without
// giving quiz credit, leaking the answer, navigating away or moving the quiz.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {QUESTIONS} from "../data/index.js";
import {reviewSkills,reviewSkill,reviewRunways} from "../data/math-review.js";
import {mathIndex} from "../data/math-index.js";
import {drills} from "../js/core/mental-math.js";

const mapped=new Set();
for(const [skill,ids] of Object.entries(reviewSkills)){
  assert.ok(mathIndex.some(t=>t.id===skill)&&drills[skill],skill);
  for(const id of ids.split(" ")){
    assert.ok(QUESTIONS[id]&&!mapped.has(id),id);
    assert.equal(reviewSkill(id),skill,id);
    mapped.add(id);
  }
}
console.log(mapped.size,"review links to",Object.keys(reviewSkills).length,"skills");
assert.equal(reviewSkill("ap1-09"),undefined);
assert.equal(reviewSkill("unknown"),undefined);

// A review leaves out the entire strip that feedback just named. Check all
// eight configurations per strip, both across rounds and after reopening.
globalThis.window ||= new EventTarget();
const {runwayDeck}=await import("../js/views/mental-math.js");
const runwayIds=["ap1-04","ap1-08","ap1-14","ap1-15","ap1-18"];
const strips=Array.from({length:drills.runway.count},(_,i)=>parseInt(drills.runway.at(i).art[2],10)%18);
for(const id of [null,...runwayIds]){
  const source=id?Number(QUESTIONS[id].q.match(/\d+/)[0]):undefined;
  if(id)assert.equal(reviewSkill(id),"runway");
  assert.equal(reviewRunways[id],source);
  const count=id?17:18;
  for(const last of [-1,...strips.keys()]){
    const deck=runwayDeck(last,source),pairs=deck.map(i=>strips[i]);
    assert.equal(deck.length,count*8);
    assert.equal(new Set(deck).size,deck.length);
    if(id)assert.ok(!pairs.includes(source%18),id);
    assert.notEqual(pairs[0],strips[last]);
    assert.equal(drills.runway.at(deck[0]).fields.length,2);
    assert.equal(drills.runway.at(deck[1]).fields.length,1);
    for(let i=0;i<deck.length;i+=count){
      assert.equal(new Set(pairs.slice(i,i+count)).size,count);
      if(i)assert.notEqual(pairs[i],pairs[i-1]);
    }
  }
}
if(process.env.BROWSER)await diagramTest(async({p,open,press,width})=>{
  const assets=[];
  p.on("request",req=>{
    const path=new URL(req.url()).pathname;
    if(/mental-math\.js|math-review\.js|math-sketch\.js/.test(path))assets.push(path);
  });
  await open("gl1/check1",".reader .sec");
  const url=p.url();
  const queue=["ap1-08","gl1-16","gl5c-26","gl1-22"];
  await p.evaluate(async ids=>{
    const v=document.querySelector("meta[name=build]").content;
    const {session}=await import("/js/views/quiz.js?v="+v);
    const {S}=await import("/js/core/store.js?v="+v);
    window.getState=()=>JSON.stringify([S().items,S().blind,S().lessons]);
    const el=document.createElement("div");
    el.className="quiz-in-lesson";
    document.querySelector(".reader .sec").replaceChildren(el);
    document.querySelector(".secnav")?.remove();
    session(el,{queue:ids,mode:"learn",inLesson:true});
  },queue);
  const state=()=>p.evaluate(()=>window.getState());
  const trigger=p.locator(".verdict .quiz-compare");
  const grade=async(id)=>{
    const correct=QUESTIONS[id].c[QUESTIONS[id].a];
    assert.equal(await p.locator(".qtext").innerText(),QUESTIONS[id].q);
    const choice=p.locator(".choice").filter({hasNot:p.getByText(correct,{exact:true})}).first();
    await press(choice);
    await press(p.locator(".conf button.chip").last());
    await trigger.waitFor();
  };
  const dialog=p.locator("dialog.quiz-work");
  const card=dialog.locator(".math-card");
  const close=async(before)=>{
    if(width>800)await p.keyboard.press("Escape");
    else await press(dialog.getByRole("button",{name:"Close"}));
    await dialog.waitFor({state:"detached"});
    assert.equal(p.url(),url);
    assert.equal(await state(),before);
    assert.equal(await trigger.evaluate(b=>b===document.activeElement),true);
  };
  const fit=async()=>{
    await p.evaluate(()=>document.fonts.ready);
    assert.deepEqual(await dialog.evaluate(d=>[d,...d.querySelectorAll(".math-inline,.math-card,.math-box,.math-labels dd,.math-task,button,input,.calc-part")]
      .filter(el=>el.offsetWidth&&el.scrollWidth>el.clientWidth+1)
      .map(el=>[el.className,el.scrollWidth,el.clientWidth])),[],"fit "+width);
  };
  await grade(queue[0]);
  assert.deepEqual(assets,[]);
  const before=await state();
  await press(trigger);
  await card.waitFor();
  assert.equal(await card.getAttribute("data-skill"),"runway");
  assert.equal(await card.locator("input:checked").count(),0);
  assert.equal(await card.locator(".math-labels dd").last().textContent(),"?");
  assert.equal(await dialog.locator("a[href^='/lesson/']").count(),0);
  const prompt=await card.locator("h3").textContent();
  const problem=Array.from({length:144},(_,i)=>drills.runway.at(i)).find(r=>r.question===prompt);
  assert.ok(problem?.fields.length===2);
  assert.notEqual(problem.fields[0].value%18,reviewRunways[queue[0]]%18);
  await fit();
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+"/quiz-math-"+width+".png"});
  const number=card.getByLabel("Runway number");
  await number.fill(String(problem.fields[0].value));
  await press(card.locator(".calc-check"));
  assert.match(await card.locator(".calc-notice").innerText(),/Choose/);
  assert.equal(await card.locator(".math-steps").textContent(),"");
  await press(card.locator('input[value="'+problem.fields[1].value+'"]'));
  if(width>800)await number.press("Enter");
  else await press(card.locator(".calc-check"));
  await card.locator(".math-equation").waitFor();
  assert.equal(await card.locator(".math-steps strong").textContent(),"Correct · "+problem.answer);
  await fit();
  await press(card.locator(".math-next"));
  const another=await card.locator("h3").textContent();
  assert.notEqual(another,prompt);
  assert.equal(await card.locator("input[type=radio]").count(),0);
  await close(before);
  await press(trigger);
  await card.waitFor();
  assert.notEqual(await card.locator("h3").textContent(),another);
  await close(before);
  await press(p.locator(".verdict [data-primary]"));
  await grade(queue[1]);
  const b=await state();
  await press(trigger);
  await dialog.locator(".compare-task .calc-entry").waitFor();
  const section=dialog.locator(".math-inline");
  await section.waitFor();
  assert.equal(await card.count(),0);
  await press(section.locator("summary"));
  await card.waitFor();
  assert.equal(await card.getAttribute("data-skill"),"usable");
  await fit();
  await close(b);
  await press(p.locator(".verdict [data-primary]"));
  await grade(queue[2]);
  const c=await state();
  await press(trigger);
  await card.waitFor();
  assert.equal(await card.getAttribute("data-skill"),"cross");
  await fit();
  await close(c);
});
