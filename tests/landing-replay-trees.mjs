// Step a single pine through the replay camera's near and far boundaries.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";

await diagramTest(async ({p}) => {
  await p.goto(new URL("landing/extreme/", process.env.BASE || "http://127.0.0.1:8765/").href);
  await p.locator("#fly").waitFor();
  const {samples, coverage, rear, resets} = await p.evaluate(async () => {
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
    // Track both halves of the transition from live paths to a cached pine.
    const stroke = ctx.stroke.bind(ctx);
    const image = ctx.drawImage.bind(ctx);
    let opacity, tile;
    ctx.drawImage = (...args) => {
      if(args[0].width<canvas.width)tile=ctx.globalAlpha;
      image(...args);
    };
    ctx.stroke = (...args) => {
      if (["#77afae", "#c99a68", "#ffca79"].includes(ctx.strokeStyle)) opacity = ctx.globalAlpha;
      stroke(...args);
    };
    function sample(distance, az=90) {
      opacity = tile = 0;
      // Stay on the camera axis while orbiting. Offscreen trees are culled.
      const angle=az*Math.PI/180;
      const s=tree.s+4-(distance+4)*Math.sin(angle), x=(distance+4)*Math.cos(angle);
      draw({...frames[0], s, x, h:0}, {az, el:0});
      return opacity+tile;
    }
    const samples = ["short","tall","struck"].map(kind => {
      tree.h = kind === "short" ? 32 : 58;
      if (kind === "struck") f.treeHit = {tree};
      const start = sample(65);
      const pairs = [-60,-4,65,120,145,230,320,410,1650].map(d => [sample(d-.1),sample(d+.1)]);
      const range = [1650,1400,950,500,320,145,65].map(d => sample(d));
      const angles = [90,75,60,45,30,15];
      const orbitSample = az => sample(-68+(90-az)*.62, az);
      const orbit = angles.map(orbitSample);
      const reverse = angles.slice().reverse().map(orbitSample).reverse();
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
    ctx.drawImage=(canvas,x,y,w,h)=>{
      if(ctx.globalAlpha>0)tip??=x+w/2;
      image(canvas,x,y,w,h);
    };
    const poses=[[155,750,8],[42,70,-9],[0,32,0]].map(([h,distance,yaw],time)=>
      ({...frames[0],s:tree.s-distance,x:0,h,yaw,time}));
    const rear=poses.map(pose=>{
      tip=null;
      draw(pose);
      const {az,el}=draw;
      draw({...pose,yaw:-pose.yaw});
      return {h:pose.h,tip,az,el,reversed:[draw.az,draw.el]};
    });
    ctx.lineTo=lineTo;
    ctx.stroke=paint;
    ctx.drawImage=image;

    // Orbit and reset a paused Rear replay at each of the same heights.
    const panelUI=document.body.appendChild(document.createElement("div"));
    const dispose=LandingReplay.open({...f,time:poses.at(-1).time},poses,panelUI,null,null,{rear:true});
    const film=panelUI.querySelector("canvas"), seek=panelUI.querySelector(".seek input");
    const resets=[];
    for(const {time} of poses){
      seek.value=time;
      seek.dispatchEvent(new Event("input"));
      const original=film.toDataURL();
      film.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowUp"}));
      await new Promise(requestAnimationFrame);
      const moved=film.toDataURL()!==original;
      panelUI.querySelector(".resetView").click();
      await new Promise(requestAnimationFrame);
      resets.push(moved && film.toDataURL()===original);
    }
    dispose();
    panelUI.remove();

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
    return {samples, rear, resets, coverage:[redPixels(0),redPixels(300),redPixels(345),redPixels(300)]};
  });
  for(const {h,tip,az,el,reversed} of rear){
    assert.ok(Number.isFinite(tip) && Math.abs(tip)<.001,'Rear view lost the runway axis at '+h+' ft');
    assert.equal(az,90);
    assert.ok(el>0 && el<=(h===0?11:15),'Rear elevation '+el+'° at '+h+' ft');
    assert.deepEqual(reversed,[az,el],'Yaw should not steer the rear camera');
  }
  assert.ok(resets.every(Boolean),'Reset must restore the same Rear framing at each height');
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
