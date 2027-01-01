// Search, inspect the real diagram and leave. Opening it must never update
// a grade, a lesson bookmark, or a Flight Lab schedule.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {investigations} from "../data/investigations.js";
const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
const list=[
  ["moment","arm","gl5/terms"],
  ["What is the keel effect?","keel"],["Cloud cover","cover"],
  ["weight & balance","arm","gl5/terms"],["NOTAM","closure"],["VOR","radial"]
];
await diagramTest(async({p,press,fit,width})=>{
  const requests=[];
  p.on("request",r=>requests.push(new URL(r.url()).pathname));
  const input=p.locator("#cq"), show=p.locator("#clist .concept-show");
  const dialog=p.locator("dialog.concept-dialog");
  const read=()=>p.evaluate(()=>localStorage.getItem("ppg.v1"));
  await p.goto(base+"/course");
  await input.waitFor();
  assert.ok(!requests.some(s=>s.includes("/examples.js")));
  await input.fill("moment");
  await show.waitFor();
  assert.ok(!requests.some(s=>/\/viz\/(arm|models-air|experiment)\.js/.test(s)));
  await press(p.locator('#clist [data-term="moment"]'));
  await press(p.locator(".study-body .concept-show"));
  await dialog.locator(".bag-arm").waitFor();
  await p.keyboard.press("Escape");
  await dialog.waitFor({state:"detached"});
  const before=await read();
  const cases=width===320||width===1366?[...list,...Object.values(investigations).map(s=>[s.name,s.id])]:list;
  for(const [q,id,page] of cases){
    await input.fill(q);
    await press(show);
    await dialog.locator(".concept-demo svg").first().waitFor();
    await p.evaluate(()=>document.fonts.ready);
    const demo=dialog.locator(".concept-demo");
    assert.equal(await demo.getAttribute("data-viz"),id==="arm"?"arm":"experiment");
    if(id!=="arm")assert.equal(await demo.locator(".expt").getAttribute("data-subject"),id,q);
    assert.equal(await demo.locator(".expt-toggle,.expt-answers").count(),0);
    assert.equal(await dialog.locator('a[href^="/lesson"]').getAttribute("href"),"/lesson/"+(page||investigations[id].lesson));
    await fit(dialog);
    if(q==="What is the keel effect?"){
      // On a tall Safari window the dialog used to leave a large gap
      // between the end of the example and the lesson links.
      assert.ok(await demo.evaluate(el=>{
        const body=el.closest(".study-body");
        return body.getBoundingClientRect().bottom-el.getBoundingClientRect().bottom<=1;
      }),"The example determines the height of the dialog");
    }
    if(q==="moment"){
      await demo.locator("input").first().evaluate(el=>{el.value=100;el.dispatchEvent(new Event("input"));});
      assert.match(await demo.innerText(),/1,500 lb-in/);
      await fit(dialog);
    }
    await press(dialog.getByRole("button",{name:"Close"}));
    await dialog.waitFor({state:"detached"});
    assert.equal(await input.inputValue(),q);
    assert.ok(await show.evaluate(el=>el===document.activeElement));
    assert.equal(await read(),before);
  }
  await input.fill("keel effect");
  await p.locator("#cf-subj").selectOption({index:0});
  assert.equal(await show.count(),1);
  assert.equal(await p.evaluate(async()=>{
    const {illustration}=await import("/js/views/examples.js?v="+document.querySelector("meta[name=build]").content);
    return !!illustration("keel effect",["gl7"]);
  }),false);
  await press(p.locator("#clear-filter"));
  assert.ok(await p.locator(".study-next").isVisible());
  await p.goto(base+"/glossary?term=cloud-cover");
  const lookup=p.locator('main[data-page="glossary"] input[type=search]');
  await lookup.fill("cloud cover");
  await press(p.locator(".grow .concept-show"));
  await dialog.locator('[data-subject="cover"]').waitFor();
  await press(dialog.locator('a[href="/flight/checks/cover"]'));
  await p.locator(".expt-answers").waitFor();
  await press(p.locator(".skills-links a"));
  await p.locator('.page-visual [data-subject="cover"]').waitFor();
  assert.ok(p.url().endsWith("/lesson/gl7/cloud/view/3/"));
  await p.goBack();
  await p.locator(".expt-answers").waitFor();
  await p.goBack();
  await lookup.waitFor();
  assert.equal(await lookup.inputValue(),"cloud cover");
  assert.equal(await dialog.count(),0);
  console.log(width,"checked",cases.length,"interactive lookups and glossary return");
});
