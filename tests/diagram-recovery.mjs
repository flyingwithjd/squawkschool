// A mid-lesson disconnect on devices using the software renderer must
// preserve the student's choice and draw the latest view on reconnection.
import assert from "node:assert/strict";
import { diagramTest, navigateSchool } from "./viz-driver.mjs";

const base=process.env.BASE||"http://127.0.0.1:8765";
await diagramTest(async({p,press})=>{
  await p.addInitScript(()=>{
    const native=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      return type.includes("webgl") ? null : native.call(this,type,...args);
    };
  });
  const requests=[];
  let online=false;
  await p.route("**/line-plot.js*",r=>{
    requests.push(r.request().url());
    return online?r.continue():r.abort();
  });
  async function picture(){
    const canvas=p.locator(".study-flow .stage canvas[data-renderer=diagram]").first();
    await canvas.scrollIntoViewIfNeeded();
    await p.waitForFunction(el=>{
      const data=el.getContext("2d").getImageData(0,0,el.width,el.height).data;
      const pixels=new Uint32Array(data.buffer);
      let strokes=0;
      for(let i=1;i<pixels.length;i++)if(pixels[i]!==pixels[0]&&++strokes>500)return true;
      return false;
    },await canvas.elementHandle());
  }
  const url=new URL("/lesson/gl1/wind",base).href;
  await p.goto(url);
  const recovery=p.getByRole("button",{name:"Retry diagram",exact:true});
  await recovery.waitFor();
  assert.equal(requests.length,2,"one automatic recovery attempt");
  assert.ok(await p.locator(".study-reading").isVisible());
  await press(p.locator(".tw button[data-v=tr]"));
  online=true;
  await press(recovery);
  await recovery.waitFor({state:"detached"});
  await picture();
  assert.equal(await p.locator(".tw").getAttribute("data-reading"),"tailwind");
  assert.equal(requests.length,3);
  const build=await p.locator("meta[name=build]").getAttribute("content");
  assert.ok(requests.every(url=>new URL(url).searchParams.get("v")===build));
  // The rest of the current document reuses the recovered drawing code.
  await navigateSchool(p,"/lesson/gl1/parts");
  await p.locator(".ramp-figure canvas").first().waitFor();
  await picture();
  assert.equal(requests.length,3);
  await p.goto(url);
  await picture();
  assert.equal(requests.length,4);
  assert.equal(await recovery.count(),0);
},{widths:"320,390,1366"});
