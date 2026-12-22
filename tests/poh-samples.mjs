import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {shortField} from "../js/viz/perf.js";
import {ARM} from "../js/viz/weight.js";

const {roll,total}=shortField({mode:"to",pa:0,t:20,wind:0,grass:false,rwy:2000});
const cues=[
  "36 ft 1 in","163 KIAS","≈ 6 NM","Condition",total.toLocaleString("en-US")+" ft total",
  (20*ARM.bagA).toLocaleString("en-US")+" lb·in","Reservoir","45 psi","KAP 140"
];
await diagramTest(async({open,press,fit})=>{
  const book=await open("gl1/poh","figure.handbook");
  const picture=book.locator(".book-picture");
  for(const [i,cue] of cues.entries()){
    await press(book.locator(".book-tabs button").nth(i));
    const text=await picture.textContent();
    assert.ok(text.includes(cue),cue);
    assert.ok((await picture.getAttribute("aria-label")).length>24);
    if(i===4)assert.ok(text.includes(roll+" ft"));
    await fit(book);
  }
  await press(book.locator(".chip[data-v=quiz]"));
  assert.equal(await picture.isVisible(),false);
  await press(book.locator(".chip[data-v=browse]"));
  assert.ok((await picture.textContent()).includes(cues.at(-1)));
});
