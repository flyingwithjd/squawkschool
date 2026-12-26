// Every memory aid outside the dedicated reference lesson opens on its
// own decision. In instructor mode the cue stays visible above a closed
// reference. In independent practice only the new question should appear.
import assert from "node:assert/strict";
import {ORDER,LESSONS} from "../data/index.js";
import {SETS} from "../js/viz/mnemo.js";
import {diagramTest} from "./viz-driver.mjs";
const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
const cases=[];
for(const unit of ORDER){
  if(unit==="mn1")continue;
  const {default:course,reasoning}=await import("../data/text/"+unit+".js");
  const extra=LESSONS[unit].textx?(await import("../data/text/x/"+unit+".js")).default.sections:[];
  for(const {id,viz} of [...course.sections,...extra]){
    for(const [n,panel] of [viz].flat().entries()){
      if(panel?.type!=="mnemo")continue;
      const sets=panel.opts.sets||[panel.opts.set];
      const q=reasoning[id+(n?"/"+(n+1):"")].question;
      cases.push({page:unit+"/"+id,tab:n+1,sets,q});
    }
  }
}
assert.ok(cases.length>=25);
console.log(cases.length,"illustrated memory aid cases");
await diagramTest(async({p,press,fit,open})=>{
  const unique=new Set();
  for(const {page,tab,sets,q} of cases){
    const suffix=tab>1?"/view/"+tab:"";
    const card=await open(page+suffix,".viz.mnemo");
    const scene=card.locator(".mn-case-head svg.mn-case");
    await scene.waitFor();
    const alt=await scene.getAttribute("aria-label");
    assert.ok(alt.length>42,page);
    assert.equal(await scene.getAttribute("role"),"img");
    unique.add(await scene.innerHTML());
    await fit(card,36);
    const mode=card.locator('[aria-label="Study mode"]');
    await press(mode.getByText("Practice",{exact:true}));
    await card.locator(".mn-wrap.practicing").waitFor();
    const practice=await card.locator(".mn-ask").innerText();
    assert.equal(await scene.count(),0,page);
    await press(mode.getByText("Learn",{exact:true}));
    await scene.waitFor();
    assert.equal(await scene.getAttribute("aria-label"),alt);
    // There is a second entry point below the list. It must go back to
    // the same question and hide the illustrated lesson prompt too.
    const current=await card.locator(".mn-ask").innerText();
    await press(card.getByRole("button",{name:"Resume practice"}));
    await card.locator(".mn-wrap.practicing").waitFor();
    assert.equal(await scene.count(),0,page);
    assert.notEqual(practice,current,page);
    assert.equal(await card.locator(".mn-ask").innerText(),practice,page);
    await p.goto(base+"/teach/"+page+(tab>1?"/"+tab:""));
    const view=p.locator(".teaching .viz.mnemo");
    const clue=view.locator(".mn-cue .mn-case");
    await clue.waitFor();
    assert.equal(await clue.getAttribute("aria-label"),alt,page);
    assert.equal(await p.locator(".teaching h1").innerText(),q,page);
    const list=view.locator(".mn-shelf");
    const handle=list.locator(":scope > summary");
    assert.equal(await handle.innerText(),"Review "+sets.map(s=>SETS[s].name).join(" and "),page);
    assert.equal(await list.locator(".mn-item:visible").count(),0);
    await fit(view,36);
    await press(handle);
    for(const key of sets){
      if(sets.length>1)await list.locator("select").selectOption(key);
      assert.equal(await list.locator(".mn-item:visible").count(),SETS[key].items.length,page);
      assert.ok(await clue.isVisible());
      await fit(view,36);
    }
    await press(handle);
    await press(p.locator(".teach-prompts summary").first());
    await p.locator(".teach-second:visible").waitFor();
    assert.ok(await p.locator(".teach-sources a").count(),page+" source");
  }
  assert.equal(unique.size,cases.length);
});
