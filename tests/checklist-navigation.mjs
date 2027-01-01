// Exercise the same routes, touch targets and keyboard actions as a student.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {emergencies} from "../data/checklists/catalog.js";
const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
await diagramTest(async({p,press,width})=>{
  const q=s=>p.locator(s);
  const go=async sel=>{
    const el=q(sel);
    await el.evaluate(node=>node.scrollIntoView({block:"center",behavior:"instant"}));
    await press(el);
  };
  const act=name=>go("[data-act="+name+"]");
  const open=async path=>{
    await p.goto(base+"/procedures/"+path);
    await q(".cl-book[data-checklist="+path.split("/")[0]+"] .cl-brief").waitFor();
  };
  const active=async id=>assert.equal(await q(".cl-line[aria-current]").getAttribute("data-line"),id);
  const count=async n=>assert.equal(await q(".cl-count b").textContent(),String(n));
  const link=id=>'.cl-link[href="/procedures/'+id+'"]';
  await p.goto(base+"/procedures");
  await q(".cl-banner").waitFor();
  assert.ok(await q(".cl-banner a").isVisible());
  await q(".cl-find input").fill("gumPs");
  assert.equal(await q(".cl-link").count(),1);
  await go(link("preland"));
  const names=["Gas","Undercarriage","Mixture","Propeller","Seat belts & switches"];
  for(const [i,key] of ["both",null,"mixture",null,"belts"].entries()){
    const el="[data-letter='"+i+"']";
    await go(el);
    assert.equal(await q(".cl-gumps b").innerText(),names[i]);
    if(key){
      await act("match");
      await active(key);
    }else{
      assert.equal(await q("[data-act=match]").count(),0);
      assert.match(await q(".cl-gumps p").innerText(),/fixed/);
    }
    await count(0);
  }
  await p.goBack();
  await q(".cl-find input").waitFor();
  assert.equal(await q(".cl-find input").inputValue(),"gumPs");
  await go(".cl-tabs [data-group=emergency]");
  assert.equal(await q(".cl-link").count(),emergencies.length);
  await go(link("wingfire"));
  await q('[data-checklist=wingfire] .cl-brief').waitFor();
  await go(".cl-head .proc-back");
  await q(".cl-tabs [data-group=emergency][aria-pressed=true]").waitFor();
  assert.equal(await q(".cl-banner").isVisible(),false);
  await go(".cl-tabs [data-group=normal]");
  await go(link("start"));
  await active("throttle");
  assert.equal(await q(".cl-temp").inputValue(),"cold");
  await go("[data-act=set][data-index='1']");
  await count(1);
  await act("next");
  await active("cut");
  await q(".cl-temp").selectOption("warm");
  await active("throttle");
  await count(0);
  assert.equal(await q("[data-line=prime]").count(),0);
  await q(".cl-temp").selectOption("cold");
  await count(1);
  await active("cut");
  await q(".cl-panel").selectOption("g");
  await count(0);
  await q(".cl-panel").selectOption("r");
  await active("cut");
  await count(1);
  await open("walk");
  const list=async()=>{
    if(await q(".cl-list-btn").isVisible())await act("list");
  };
  await list();
  const expanded=()=>q(".cl-group-toggle[aria-expanded=true]").count();
  await act("fold");
  assert.equal(await expanded(),0);
  await act("fold");
  assert.equal(await expanded(),8);
  await go("[data-line=papers]");
  await active("papers");
  await act("why");
  assert.match(await q(".cl-why").innerText(),/Airworthiness.+Registration.+Operating limitations.+Weight/);
  await act("do");
  await go("[data-answer='0']");
  await act("next");
  await active("load");
  await list();
  assert.equal(await expanded(),8);
  await go("[data-line=rsump]");
  await active("rsump");
  await count(1);
  await q(".cl-restart").press("Enter");
  assert.ok(await q("[data-act=cancel]").evaluate(n=>n===document.activeElement));
  await p.keyboard.press("Escape");
  assert.ok(await q(".cl-reset").isHidden());
  await p.reload();
  await q(".cl-brief").waitFor();
  await active("rsump");
  await count(1);
  // Reset from the directory without opening a row or losing another sheet.
  await go(".cl-head .proc-back");
  await q(".cl-home").waitFor();
  const walkReset="[data-reset=walk]";
  const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("ppg.v1")).checklists.phases);
  const prior=await saved();
  assert.match(await q("#cl-progress-walk").innerText(),/^1 \/ \d+$/);
  assert.ok((await q(walkReset).boundingBox()).height>=44);
  await q(walkReset).press("Enter");
  assert.ok(await q("[data-no]").evaluate(n=>n===document.activeElement));
  await p.keyboard.press("Escape");
  await q(".cl-clear").waitFor({state:"hidden"});
  assert.deepEqual(await saved(),prior);
  await go(walkReset);
  await press(q("[data-no]"));
  assert.ok(await q(walkReset).evaluate(n=>n===document.activeElement),"Cancel returns to the checklist's Reset button");
  assert.deepEqual(await saved(),prior);
  await q(".cl-find input").fill("walk-around");
  await go(walkReset);
  assert.match(await q("#cl-reset-heading").innerText(),/Preflight/);
  await press(q("[data-yes]"));
  assert.equal(await q(walkReset).count(),0);
  assert.equal(await q(".cl-find input").inputValue(),"walk-around");
  assert.ok(await q(link("walk")).evaluate(n=>n===document.activeElement));
  delete prior["r-walk"];
  assert.deepEqual(await saved(),prior);
  await p.reload();
  await q(".cl-home").waitFor();
  assert.equal(await q(walkReset).count(),0);
  await go(link("walk"));
  await q(".cl-brief").waitFor();
  await active("survey");
  await count(0);
  await open("runup/mags");
  await active("mags");
  await act("do");
  await act("do");
  await p.reload();
  await q(".cl-brief").waitFor();
  assert.equal(await q("[data-act=do]").innerText(),"Switch to L");
  await count(0);
  await act("do");
  await act("do");
  await go("[data-answer='0']");
  await count(1);

  // A lesson can open its written list and come back to the same page.
  await p.goto(base+"/lesson/fl8/stab");
  const trip='.lesson-extras .cockpit-trip a[href="/procedures/preland"]';
  await go(".lesson-extras > summary");
  await q(trip).waitFor();
  const before=p.url();
  await go(trip);
  await p.locator('[data-checklist=preland] .cl-brief').waitFor();
  await active("belts");
  await go("#page-back");
  await q(trip).waitFor();
  assert.equal(p.url(),before);

  if(width===390){
    for(const [w,h] of [[667,375],[844,390],[932,430]]){
      await p.setViewportSize({width:w,height:h});
      await open("walk/rsump");
      await q(".cl-map-button").click();
      assert.equal(await q(".cl-stop").count(),8);
      assert.ok(await q(".cl-plan").evaluate(el=>{
        const plan=el.getBoundingClientRect(),nav=document.querySelector("nav.nav");
        const bottom=getComputedStyle(nav).position==="fixed"?nav.getBoundingClientRect().top:innerHeight;
        return plan.bottom<=bottom+1 && plan.top>=document.querySelector(".top").getBoundingClientRect().bottom-1;
      }),"walk route behind the header or navigation at "+w);
      await q(".cl-map-button").click();
      await act("do");
      assert.ok(await q(".cl-detail").evaluate(el=>{
        const box=s=>el.querySelector(s).getBoundingClientRect();
        const sample=box(".cl-tray"),action=box(".cl-work-buttons");
        return sample.right<action.left && sample.bottom>action.top;
      }),"sample and decision should be side by side at "+w);
      await p.goto(base+"/procedures");
      await q(".cl-home").waitFor();
      // Each width begins at the simulated drain rather than at a saved sample.
      await open("walk");
      await act("reset");
      await act("clear");
    }
  }
});
