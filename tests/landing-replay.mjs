// Compare the same runway with and without the cliff, from both sides.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";

await diagramTest(async ({p}) => {
  await p.goto(new URL("landing/extreme/", process.env.BASE || "http://127.0.0.1:8765/").href);
  await p.locator("#fly").waitFor();
  const result = await p.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.style = "width:680px;height:355px;display:block";
    document.body.replaceChildren(canvas);
    const ctx = canvas.getContext("2d");
    const f = Landing.initial("flare", Landing.practice("impossible"));
    const frames = [];
    LandingReplay.record(frames, f);
    const pose = {...frames[0], s:490, x:0, h:0, pitch:2, bank:0, yaw:0};
    const draw = LandingReplay.renderer(canvas, f, frames, null);
    function changedPixels(az, el, top, bottom) {
      // The central strip under the wheels is on the runway. Facing
      // the other way, the bottom of the frame is below the rim.
      function sample(cliff) {
        f.env.cliff = cliff;
        draw(pose, {az, el});
        const {width:w, height:h} = canvas;
        return ctx.getImageData(w*.38, h*top, w*.24, h*(bottom-top)).data;
      }
      const flat = sample(false), cliff = sample(true);
      let count = 0;
      for (let i = 3; i < flat.length; i += 4) {
        if (Math.abs(flat[i] - cliff[i]) > 3) count++;
      }
      return count;
    }
    // Follow the aircraft below the rim, once over each rock ledge.
    // Allow a few antialiased pixels, but no bands of green terrain.
    function greenPixels(x) {
      const h = Landing.downslope(pose.s,x)+2;
      draw({...pose,x,h}, {az:54,el:21});
      const pixels = ctx.getImageData(0,0,canvas.width,canvas.height).data;
      let count = 0;
      for (let i=0;i<pixels.length;i+=4) {
        if (pixels[i+3]>=20 && pixels[i+1]>Math.max(pixels[i],pixels[i+2])+6) count++;
      }
      return count;
    }
    return {runway:changedPixels(200, 20, .69, .82), outside:changedPixels(0, 15, .94, 1),
      ledges:[41,74].map(greenPixels)};
  });
  assert.equal(result.runway, 0, "rock should be hidden beneath the runway");
  assert.ok(result.outside > 100, "cliff should remain visible from the downhill side");
  for (const green of result.ledges) assert.ok(green<100, "cliff ledges should be bare rock");
}, {widths:"390,1366"});
