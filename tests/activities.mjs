// Exercise both headers and the separate landing route in the release build.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

const root=process.env.BASE||"http://127.0.0.1:8765/";
await diagramTest(async({p,press})=>{
  const menu=p.locator("#activity-list");
  async function activities(){
    await press(p.locator("#activities"));
    await menu.waitFor();
    assert.deepEqual(await menu.locator("strong").allTextContents(),
      ["Flight Lab","Landing Challenge","Radio Trainer","Checklists"]);
    assert.ok(await menu.evaluate(el=>el.scrollWidth<=el.clientWidth));
  }
  async function follow(name,path){
    await activities();
    await press(menu.getByRole("link",{name:new RegExp(name)}));
    await p.waitForURL(new URL(path,root).href);
    await menu.waitFor({state:"hidden"});
  }
  await p.goto(root);
  await p.locator("#main > *").first().waitFor();
  await activities();
  await p.keyboard.press("Escape");
  await menu.waitFor({state:"hidden"});
  await follow("Flight Lab","#/flight");
  await follow("Checklists","#/procedures");
  await follow("Radio Trainer","radio/");
  await p.locator("#radio-main > *").first().waitFor();
  await follow("Landing Challenge","landing/");
  await p.locator("#courses").waitFor();
  assert.deepEqual(await p.locator(".course-info strong").allTextContents(),
    ["Valley","High Mesa","Pine Hollow","The Notch"]);
  assert.deepEqual(await p.locator(".difficulty").allTextContents(),
    ["Intro","Intermediate","Advanced","Extreme"]);
  await p.evaluate(async()=>{
    await Promise.all([...document.querySelectorAll(".course-image")].map(el=>{
      const img=new Image();
      img.src=getComputedStyle(el).backgroundImage.slice(5,-2);
      return img.decode();
    }));
  });
  await press(p.getByRole("radio",{name:/Pine Hollow/}));
  assert.equal(await p.locator("#phase").textContent(),"Pine Hollow");
  await press(p.locator("#watch"));
  await p.locator(".sim[data-mode=demo] #view").waitFor();
  await press(p.locator("#restart"));
  await press(p.getByRole("radio",{name:/The Notch/}));
  await press(p.locator("#control"));
  await p.locator(".sim[data-mode=fly] #view").waitFor();
  await press(p.locator("#restart"));
  assert.equal(await p.locator("#phase").textContent(),"The Notch");
  await press(p.locator(".brand"));
  await p.waitForURL(new URL("#/",root).href);
  await p.locator("#activities").waitFor();
},{widths:"320,768,1366"});
