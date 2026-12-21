import assert from "node:assert/strict";
globalThis.window={addEventListener(){},matchMedia(){return {matches:false}}};
const {sample}=await import("../js/viz/airspace-data.js");

// Independent transcription of the four sea-level examples. Confirm the
// *next* boundary too, including the exact floor and top of each step.
const classAt=(area,m,ft)=>{
  if(area==="B"&&ft<=10000&&(m<=10||m<=20&&ft>=3000||m<=30&&ft>=6000))return "B";
  if(area==="C"&&ft<=4000&&(m<=5||m<=10&&ft>=1200))return "C";
  if(area==="D"&&ft<=2500&&m<=4)return "D";
  if(area==="E"&&(m<=4||m<=7&&ft>=700))return "E";
  return ft<1200?"G":"E";
};
let count=0;
for(const [key,hi,limit] of [["B",11000,37],["C",5000,14],["D",3600,8],["E",2600,11]]){
  for(let nm=0;nm<=limit;nm+=.5){
    for(let ft=500;ft<=hi;ft+=50){
      const v=sample(key,nm,ft);
      assert.equal(v.current,classAt(key,nm,ft));
      let remaining=null;
      for(let check=nm-.5;check>=0;check-=.5){
        if(classAt(key,check,ft)!==v.current){
          remaining=nm-check;
          break;
        }
      }
      assert.equal(v.next?.nm??null,remaining);
      count++;
    }
  }
}
console.log(count+" positions, classes and next boundaries verified");
if(process.env.BROWSER){
  const {diagramTest}=await import("./viz-driver.mjs");
  await diagramTest(async ({p,width,open,press,fit})=>{
    await open("gl10/overview",".as3d");
    await press(p.locator(".switch-lesson-view button").last());
    const root=p.locator(".shelf-flight");
    await root.waitFor();
    await p.evaluate(()=>document.fonts.ready);
    const tell=()=>root.locator(".caption .big").textContent();
    const ranges=root.locator("input[type=range]");
    assert.equal(await tell(),"Class E");
    assert.match(await root.innerText(),/500 ft below the shelf.*5 NM/);
    await fit(root);
    for(const [area,ft,nm,expected] of [
      ["B",3000,15,"B"],["B",2500,10,"B"],["B",2500,20,"E"],["B",6500,30,"B"],["B",11000,37,"E"],
      ["C",1100,9,"G"],["C",1200,9,"C"],["C",4100,1,"E"],["C",500,5,"C"],
      ["D",2600,2,"E"],["D",2500,4,"D"],["D",800,5,"G"],
      ["E",700,7,"E"],["E",600,4,"E"],["E",800,11,"G"]
    ]){
      const btn=root.locator('[data-v="'+area+'"]');
      if(await btn.getAttribute("aria-pressed")!=="true")await press(btn);
      await ranges.first().fill(String(nm));
      await ranges.last().fill(String(ft));
      assert.equal(await tell(),"Class "+expected);
      await fit(root);
    }
    await press(p.locator(".switch-lesson-view button").first());
    await press(p.locator(".switch-lesson-view button").last());
    await root.waitFor();
    assert.equal(await tell(),"Class G");
    assert.equal(await ranges.first().inputValue(),"11");
    assert.equal(await ranges.last().inputValue(),"800");
  });
}
