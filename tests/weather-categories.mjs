import assert from "node:assert/strict";
import {classify,conditions,practiceReport} from "../js/viz/wxgame.js";

const category = (vis,sky)=> classify(["00000KT",vis,sky]).category;
for (const [v,c] of [["P6SM",0],["6SM",0],["5SM",1],["3SM",1],["2SM",2],["1 1/2SM",2],["1SM",2],["3/4SM",3],["1/4SM",3]]) {
  for (const [sky,k] of [["SKC",0],["FEW005 SCT020",0],["SCT010 BKN035",0],["BKN030",1],
    ["SCT005 BKN010 OVC020",1],["OVC009",2],["BKN005",2],["BKN004",3],["VV002",3]])
    assert.equal(category(v,sky),Math.max(c,k),v+" "+sky);
}
for (let n=0;n<1080;n++) {
  const i=n%conditions.length;
  for (const mode of ["metar","taf"]) {
    const r=practiceReport(mode,i), {lines,active}=r;
    assert.equal(classify(lines[active].groups).category,classify(conditions[i]).category);
    if (mode==="taf") {
      // Independently recover the prevailing group from the requested day
      // and hour in UTC, even for a forecast starting the following day.
      const [,day,hour]=r.question.match(/day (\d+) at (\d\d)00Z/);
      const when=+day*100+Number(hour);
      let index=0;
      for(const [j,{start}] of lines.entries()){
        if (!j) continue;
        assert.match(start,/^FM\d{6}$/);
        if (+start.slice(2,6)<=when) index=j;
      }
      assert.equal(index,active);
    }
    for(const {groups} of lines){
      const [wind,visibility,sky]=groups;
      assert.match(wind,/^\d{5}KT$/);
      if(mode==="taf"){assert.doesNotMatch(visibility,/10SM/);assert.doesNotMatch(sky,/CLR/);}
      if(!["P6SM","10SM"].includes(visibility)) assert.match(sky,/^(-SN|-RA|BR|FG|HZ|FU) /, "weather expected at or below 6 SM");
      if(visibility==="P6SM")assert.equal(classify(groups).visText,"Over 6 SM");
      if(sky.includes("VV"))assert.doesNotMatch(sky,/SCT|FEW|BKN|OVC/);
      if(sky.split(" ").includes("FG"))assert.match(visibility,/^(1\/2|1\/4)SM$/);
      if(visibility==="3/4SM")assert(!sky.includes("FG"));
    }
  }
}
console.log("Category boundaries, obscuration groups and 2,160 practice reports passed.");

if(process.env.BROWSER){
  const {diagramTest}=await import("./viz-driver.mjs");
  await diagramTest(async ({p,open,press,fit})=>{
    const fig=await open("gl8/catgame",".viz.wxg");
    // The lesson asks students to change only coverage before mixed practice.
    assert.match(await fig.locator(".wg-rep").innerText(),/10SM SCT008/);
    await press(fig.getByRole("button",{name:"VFR",exact:true}));
    assert.match(await fig.locator(".wg-out strong").innerText(),/Correct · VFR/);
    await press(fig.locator(".wg-more button"));
    assert.match(await fig.locator(".wg-rep").innerText(),/10SM BKN008/);
    await press(fig.getByRole("button",{name:"IFR",exact:true}));
    assert.match(await fig.locator(".wg-out strong").innerText(),/Correct · IFR/);
    await press(fig.locator("[data-v=taf]"));
    await press(fig.locator(".wg-key summary"));
    await fit(fig);
    await press(fig.locator(".wg-choices button").nth(1));
    assert.equal(await fig.locator(".wg-out .wg-band").count(),1);
    assert.equal(await fig.locator(".wg-key .wg-band").count(),0);
    await fit(fig);
    await press(fig.locator(".wg-more button"));
    const issues=await fig.evaluate(async current=>{
      const {practiceReport,conditions,classify,mount}=await import("/js/viz/wxgame.js");
      const host=current.parentNode, errors=[];
      const names=["VFR","MVFR","IFR","LIFR"];
      current.remove();
      await document.fonts.ready;
      for(const mode of ["metar","taf"])for(const i of conditions.keys()){
        const r=practiceReport(mode,i);
        const c=classify(r.lines[r.active].groups);
        const v=mount(host,{draft:{current:r,mode}});
        const root=v.root;
        const button=root.querySelectorAll(".wg-choices button")[c.category];
        button.click();
        const bands=Array.from(root.querySelectorAll(".wg-out td.sets"),cell=>cell.parentElement.dataset.cat).sort();
        const expected=(c.layer?[names[c.cc],names[c.vc]]:[names[c.vc]]).sort();
        const matched=root.querySelectorAll(".wg-rep .acc");
        if(!button.classList.contains("correct")||bands.join(" ")!==expected.join(" ")||
          matched.length!==1+Number(!!c.layer)+Number(r.active!==0)) errors.push([mode,i,bands,expected,matched.length]);
        root.querySelector("details").open=true;
        if(/undefined|NaN/.test(root.innerText)||root.scrollWidth>root.clientWidth+1)errors.push([mode,i,"bounds or decoding"]);
        v.destroy();
      }
      return errors;
    });
    assert.deepEqual(issues,[]);
  });
}
