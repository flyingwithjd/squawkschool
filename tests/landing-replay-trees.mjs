// Step a single pine through the replay camera's near and far boundaries.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";

await diagramTest(async ({p}) => {
  await p.goto(new URL("landing/extreme/", process.env.BASE || "http://127.0.0.1:8765/").href);
  await p.locator("#fly").waitFor();
  const {samples, coverage, rear} = await p.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.style = "width:min(100%,680px);height:320px;display:block";
    document.body.replaceChildren(canvas);
    const ctx = canvas.getContext("2d");
    const f = Landing.initial("flare", Landing.practice("impossible"));
    const frames = [];
    LandingReplay.record(frames, f);
    const tree = {s:300, x:0, h:32, r:7};
    f.env.trees = [tree];
    const draw = LandingReplay.renderer(canvas, f, frames, null);
    // Sample trunk paint directly, independent of antialiasing and any
    // aircraft or pavement lines that overlap the trunk on the canvas.
    const stroke = ctx.stroke.bind(ctx);
    let opacity;
    ctx.stroke = (...args) => {
      if (["#77afae", "#c99a68", "#ffca79"].includes(ctx.strokeStyle)) opacity = ctx.globalAlpha;
      stroke(...args);
    };
    function sample(distance, az=90) {
      opacity = 0;
      draw({...frames[0], s:tree.s-distance, x:0, h:0}, {az, el:0});
      return opacity;
    }
    const samples = ["short","tall","struck"].map(kind => {
      tree.h = kind === "short" ? 32 : 58;
      if (kind === "struck") f.treeHit = {tree};
      const start = sample(65);
      const pairs = [-60,-4,65,120,145].map(d => [sample(d-.1),sample(d+.1)]);
      const range = [145,125,105,85,65].map(d => sample(d));
      const angles = [90,55,45,35,25,15];
      const orbit = angles.map(az => sample(-68, az));
      const reverse = angles.slice().reverse().map(az => sample(-68, az)).reverse();
      return {kind, pairs, start, end:sample(65), range, orbit, reverse};
    });
    f.treeHit = null;
    // A pine straight down the runway stays on the camera axis even
    // when the nose points off to one side in the crosswind. The first
    // pine stroke ends at the treetop, before the wider boughs are drawn.
    const lineTo=ctx.lineTo.bind(ctx), paint=ctx.stroke;
    let u,tip;
    ctx.lineTo=(x,y)=>{u=x;lineTo(x,y)};
    ctx.stroke=(...args)=>{
      if(ctx.strokeStyle==='#77afae' && ctx.globalAlpha>0)tip??=u;
      paint(...args);
    };
    const rear=[[155,185,8],[42,70,-9],[0,32,0]].map(([h,distance,yaw])=>{
      tip=null;
      draw({...frames[0],s:tree.s-distance,x:0,h,yaw});
      return tip;
    });
    ctx.lineTo=lineTo;
    ctx.stroke=paint;

    // A bright panel behind a pine. Move the pine through the wreck,
    // keeping the two silhouettes aligned in the camera.
    const panel = {points:[[12,320,5],[18,320,5],[18,320,8],[12,320,8]], replay:"#ff0000"};
    f.env.wreck = {trail:[], sites:[{station:320, faces:[panel]}]};
    function redPixels(s) {
      f.env.trees = s ? [{s, x:15*(1+(s-296)/100)/1.24, h:24, r:8}] : [];
      draw({...frames[0],s:300,x:0,h:0}, {az:90,el:0});
      const rgba=ctx.getImageData(0,0,canvas.width,canvas.height).data;
      let red=0;
      for(let i=0;i<rgba.length;i+=4)if(rgba[i]>225 && rgba[i+1]<40 && rgba[i+3]>200)red++;
      return red;
    }
    return {samples, rear, coverage:[redPixels(0),redPixels(300),redPixels(345),redPixels(300)]};
  });
  assert.ok(rear.every(x=>Number.isFinite(x) && Math.abs(x)<.001),'Rear view changed with yaw or altitude '+rear);
  const [clear, front, behind, again]=coverage;
  assert.ok(clear>50 && front<clear*.15 && behind>=clear*.95, "Wreck occlusion "+coverage);
  assert.equal(front,again);
  for (const {kind,pairs,start,end,range,orbit,reverse} of samples) {
    for(const fade of [range, orbit]){
      assert.equal(fade[0], 0);
      assert.ok(fade.slice(1).every((v,i) => v>fade[i]), kind+" pine should fade gradually");
    }
    assert.deepEqual(orbit, reverse, kind+" pine should fade the same in both directions");
    assert.equal(start, end, kind+" pine should look identical after seeking");
    for (const [a,b] of pairs) assert.ok(Math.abs(a-b)<.02, kind+" pine popped from "+a+" to "+b);
  }
}, {widths:"390,1366"});
