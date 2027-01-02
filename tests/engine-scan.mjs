import assert from "node:assert/strict";
import {scenes,sample} from "../js/viz/oil-trend.js";
import {diagramTest} from "./viz-driver.mjs";

let samples=0;
for(const scene of Object.values(scenes)){
  for(const after of scene.after?[false,true]:[false]){
    const a=after?scene.end:scene.start||scenes.cruise.end,b=after?scene.after:scene.end;
    let prev=a;
    for(let i=0;i<=100;i++){
      const v=sample(scene,after,i/100);
      for(const k of Object.keys(scenes.cruise.end)){
        assert(Number.isFinite(v[k])&&v[k]>=0);
        assert((v[k]-prev[k])*(b[k]-a[k])>=0);
        if(i===0)assert.equal(v[k],a[k]);
        if(i===100)assert(Math.abs(v[k]-b[k])<1e-8);
      }
      prev=v;
      samples++;
    }
  }
}
assert.equal(sample(scenes.sender,false,1).ot,190);
assert.equal(sample(scenes.lowoil,false,1).op,0);
assert(sample(scenes.lowoil,false,1).ot>245);
assert(sample(scenes.climb,false,.28).cht>360);
assert.equal(sample(scenes.climb,false,.28).ot,190);
console.log(samples,"paired engine readings");

if(process.env.BROWSER)await diagramTest(async({p,open,press,fit})=>{
  const root=await open("gl2/oilcool",".sec .enggauges");
  const sel=root.locator(".oil-situation select");
  const state=root.locator(".oil-status");
  const values=()=>root.locator(".oil-value").allTextContents();
  const panel=v=>press(root.locator('[data-v="'+v+'"]'));
  await fit(root);
  // The lesson opens on the oil warning its question describes.
  assert.equal(await sel.inputValue(),"sender");
  await press(root.getByRole("button",{name:"Next case"}));
  assert.equal(await sel.inputValue(),"lowoil");
  if(process.env.MOTION){
    await sel.selectOption("lowoil");
    await p.waitForFunction(()=>document.querySelector(".oil-value").textContent==="0 PSI");
    await p.waitForFunction(()=>document.querySelectorAll(".oil-value")[1].textContent==="247 °F");
    await press(root.getByRole("button",{name:/Replay/}));
    await p.waitForFunction(()=>parseInt(document.querySelector(".oil-value").textContent)>25);
    await panel("g1000");
    await p.waitForFunction(()=>document.querySelectorAll(".oil-value")[1].textContent==="247 °F");
    await sel.selectOption("cruise");
    await p.waitForTimeout(200);
    assert.deepEqual(await values(),["70 PSI","190 °F"]);
    return;
  }
  for(const [key,scene] of Object.entries(scenes)){
    await sel.selectOption(key);
    const expected=[scene.end.op+" PSI",scene.end.ot+" °F"];
    for(const kind of ["round","g1000"]){
      await panel(kind);
      assert.deepEqual(await values(),expected);
      const message=await state.innerText();
      if(key==="sender")assert.match(message,/nearest airport/i);
      if(key==="lowoil")assert.match(message,/immediately.*forced landing/i);
      assert.doesNotMatch(await root.innerText(),/no response needed|probably the pressure/i);
      const heat=root.locator('[data-instrument="cht"]');
      assert.equal(await heat.count(),kind==="round"?0:1);
      if(kind==="g1000"){
        const limit=await root.locator("svg text").filter({hasText:/^CHT °F$/}).evaluate(label=>{
          const cell=label.parentElement;
          const line=cell.querySelector("line");
          const band=cell.querySelector("rect");
          const scale=band.nextElementSibling;
          return line && {
            end:Math.abs(line.x1.baseVal.value-scale.x.baseVal.value-scale.width.baseVal.value)<1,
            normal:Math.abs(band.width.baseVal.value/scale.width.baseVal.value-.75)<.01
          };
        });
        assert.deepEqual(limit,{end:true,normal:true},"100–500 °F scale, 200–500 °F green, 500 °F red line");
        assert.match(await heat.getAttribute("aria-label"),/500 °F/);
      }
      const pressure=root.locator('[data-instrument="op"]');
      await press(pressure);
      assert.match(await root.locator(".oil-marking").innerText(),/50–90/);
      await pressure.focus();
      await p.keyboard.press("Enter");
      assert(await pressure.evaluate(b=>document.activeElement===b&&b.getAttribute("aria-pressed")==="false"));
      await fit(root);
    }
    if(key==="climb"){
      await press(root.getByRole("button",{name:"Show improved cooling"}));
      assert.deepEqual(await values(),["70 PSI","205 °F"]);
      await press(root.getByRole("button",{name:"Replay climb"}));
      assert.deepEqual(await values(),expected);
    }
  }
  for(const v of ["5k","10k","sl"])await root.locator(".oil-setup select").selectOption(v);
  assert.deepEqual(await values(),["72 PSI","190 °F"]);
});
