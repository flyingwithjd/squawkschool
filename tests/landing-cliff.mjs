// Change only the sky behind the last large washout. The exposed rock
// and concrete should stay solid, even between the headlight passes.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";

await diagramTest(async ({p})=>{
  await p.goto(new URL("landing/?field=impossible",process.env.BASE||"http://127.0.0.1:8765/").href);
  await p.locator("#fly").waitFor();
  const delta=await p.evaluate(()=>{
    const canvas=document.createElement("canvas");
    canvas.style="width:1094px;height:385px";
    document.body.replaceChildren(canvas);
    const draw=window.airport(canvas),ctx=canvas.getContext("2d");
    const f=Landing.initial("final",Landing.practice("impossible"));
    Object.assign(f,{s:1095,x:0,h:0,pitch:1.25,yaw:0,bank:0,rollRate:0,pitchRate:0,time:24,axle:0});
    function frame(sky){
      // The night sky is the first full-canvas fill of each frame.
      const fill=ctx.fillRect;
      ctx.fillRect=function(...args){
        ctx.fillRect=fill;
        this.fillStyle=sky;
        fill.apply(this,args);
      };
      draw(f,false);
      return ctx.getImageData(0,0,canvas.width,canvas.height).data;
    }
    const a=frame("#00ff00"),b=frame("#ff00ff");
    function contrast(left,top,w,h){
      let diff=0;
      for(let y=top;y<top+h;y++)for(let x=left;x<left+w;x++){
        const i=4*(y*canvas.width+x);
        diff+=Math.abs(a[i]-b[i]);
      }
      return diff/(w*h);
    }
    return {sky:contrast(706,220,24,24),rock:contrast(637,224,20,22),shoulder:contrast(659,247,17,10)};
  });
  assert.ok(delta.sky>60,"The background must change");
  assert.ok(delta.rock<1 && delta.shoulder<1,"Sky visible through cliff: "+JSON.stringify(delta));
},{widths:"1366"});
