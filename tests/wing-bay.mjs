import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

// Enter from an ordinary lesson, restore two independent camera poses,
// then open the close-up directly without changing the student's place.
await diagramTest(async({open,p,press,width})=>{
  const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
  const f=await open("gl1/build/view/2",".viz.fus3d");
  const stage=f.locator(".stage");
  const label=key=>stage.locator('.fus-lab[data-k="'+key+'"]');
  const chip=key=>f.locator('.chip[data-v="'+key+'"]');
  const turn=f.getByRole("slider",{name:"Turn the view"});
  const check=async(key)=>{
    await stage.locator('.fus-lab[data-k="'+key+'"].on').waitFor();
    assert.equal(await stage.getAttribute("data-detail"),"wing");
    assert.equal(await stage.getAttribute("data-sel"),key);
    assert.equal(await chip(key).getAttribute("aria-pressed"),"true");
    assert.equal(await stage.locator(".fus-lab").count(),4);
  };
  // The question asks about spars before the learner touches a control.
  await check("spar");
  await press(chip("all"));
  assert.equal(await stage.getAttribute("data-detail"),"airplane");
  await press(chip("truss"));
  await press(chip("semi"));
  await turn.fill("39");
  await press(chip("spar"));
  await check("spar");
  assert.equal(await turn.inputValue(),"0");
  await turn.fill("78");
  await press(label("rib"));
  await check("rib");
  await press(label("wstr"));
  await check("wstr");
  assert.equal(await turn.inputValue(),"78");
  await press(chip("all"));
  assert.equal(await turn.inputValue(),"39");
  assert.equal(await stage.getAttribute("data-detail"),"airplane");
  await press(chip("rib"));
  await check("rib");
  assert.equal(await turn.inputValue(),"78");
  await press(chip("mono"));
  assert.equal(await turn.inputValue(),"39");
  assert.equal(await stage.locator('[data-k="rib"]').count(),0);
  await p.goto(base+"/teach/gl1/build/2");
  await p.locator(".teaching .fus3d").waitFor();
  await check("spar");
  await p.evaluate(()=>document.fonts.ready);
  await turn.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
  const errors=await stage.evaluate(async st=>{
    const errors=new Set(),b=st.getBoundingClientRect();
    for(let a=-180;a<=180;a+=5){
      st.__turn(a);
      const [l,t,r,u]=st.__mbox();
      if(l<0||t<0||r>b.width||u>b.height)errors.add("cut off at "+a);
      if(a%45)continue;
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      const labels=[...st.querySelectorAll(".fus-lab")].map(el=>el.getBoundingClientRect());
      for(const box of labels){
        if(box.left<b.left-1||box.right>b.right+1)errors.add("label outside");
        if(box.top-b.top<u-1&&box.bottom-b.top>t+1)errors.add("label in model at "+a);
        if(labels.some(q=>q!==box&&q.left<box.right&&q.right>box.left&&q.top<box.bottom&&q.bottom>box.top))errors.add("labels overlap");
      }
    }
    return [...errors];
  });
  assert.deepEqual(errors,[],"layout at "+width+" px · "+errors.join(", "));
  await label("spar").focus();
  await p.keyboard.press("Enter");
  assert.ok(await chip("all").evaluate(e=>document.activeElement===e));
});
