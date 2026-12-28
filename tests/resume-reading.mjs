// Leave the course without finishing, then pick it up from a new tab.
// Only a deliberate Continue (or Last opened) should resume inside the page.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
const base=new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
await diagramTest(async ({p,width,press})=>{
  const section = ".study-reading .prose";
  const heading = tab=>tab.locator(section+" h3").filter({hasText:"What moves on the tail"}).first();
  const settle = async tab=>{
    await tab.locator(section).first().waitFor();
    await tab.evaluate(()=>document.fonts.ready);
    await tab.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r)))));
  };
  const place = node=>node.evaluate(n=>{
    const bar = document.querySelector(".prog").getBoundingClientRect().bottom;
    window.scrollBy({top:n.getBoundingClientRect().top - bar - 14,behavior:"instant"});
  });
  const verify = async (tab,n,label)=>{
    await tab.waitForFunction(()=>scrollY>0);
    const {offset,y,text} = await n.evaluate(n=>{
      const y = n.getBoundingClientRect().y;
      return {offset:y-document.querySelector(".prog").getBoundingClientRect().bottom,y,text:n.textContent.slice(0,35)};
    });
    assert(offset>=-3 && offset<70,`${width} ${label} "${text}" at ${y}, offset ${offset}`);
    assert.deepEqual(await tab.evaluate(()=>JSON.parse(localStorage.getItem("ppg.v1")).lessons.gl1.read),[]);
  };
  const fresh = async (route,w=width)=>{
    const t=await p.context().newPage();
    t.setDefaultTimeout(4500);
    await t.setViewportSize({width:w,height:w===320?640:844});
    await t.goto(base+route);
    return t;
  };
  const leave = async t=>{
    await t.goto(base+"/robots.txt");
    if (t!==p) await t.close();
  };
  // Scroll first, then let the initial diagram measure and mount. Chrome
  // used to jump upward by over 100px as soon as the canvas was inserted.
  let release;
  const pending=new Promise(resolve=>{release=resolve});
  await p.route("**/plane3d.js*",async route=>{await pending; await route.continue()});
  await p.goto(base+"/lesson/gl1/parts");
  await settle(p);
  await place(heading(p));
  const initial=(await heading(p).boundingBox()).y;
  release();
  await p.locator(".ramp-figure").first().waitFor();
  await settle(p);
  const shift=(await heading(p).boundingBox()).y-initial;
  assert(Math.abs(shift)<30,`${width} mounting the model shifted the reading ${shift}px`);
  await leave(p);
  for (const [target,button,w] of [["/","#begin",width],["/course",".study-next a",width<700?1024:375]]) {
    const t=await fresh(target,w);
    const cta=t.locator(button).first();
    await cta.waitFor();
    assert.match(await cta.textContent(),/Continue/);
    await press(cta);
    await settle(t);
    await verify(t,heading(t),target);
    await t.reload();
    await settle(t);
    await verify(t,heading(t),target+" reload");
    await leave(t);
  }
  const reference=await fresh("/lesson/gl1/papers");
  await settle(reference);
  assert.equal(await reference.evaluate(()=>scrollY),0);
  const middle = tab=>tab.locator(section+" h4").nth(2);
  await place(middle(reference));
  await leave(reference);
  const returned=await fresh("/course");
  await press(returned.locator("a.last-opened"));
  await settle(returned);
  await verify(returned,middle(returned),"last opened");
  await leave(returned);
  const link=await fresh("/lesson/gl1/papers");
  await settle(link);
  assert.equal(await link.evaluate(()=>scrollY),0,"a named page link must open at its heading");
  await link.close();
});
