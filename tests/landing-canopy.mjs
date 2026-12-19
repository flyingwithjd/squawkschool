// On a steep descent the horizon can be a full screen above the windshield.
// Compare the actual cockpit pixels with and without one pine straight ahead.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";

await diagramTest(async ({p, width}) => {
  await p.goto(new URL("landing/extreme/", process.env.BASE || "http://127.0.0.1:8765/").href);
  await p.locator("#fly").waitFor();
  const {dives, occlusion} = await p.evaluate(w => {
    const canvas = document.createElement("canvas");
    canvas.style = `width:${w}px;height:${Math.max(220, Math.round(w/3))}px;display:block`;
    document.body.replaceChildren(canvas);
    const draw = window.airport(canvas);
    const ctx = canvas.getContext("2d");
    const f = Landing.initial("flare", Landing.practice("impossible"));
    Object.assign(f, {s:-1700, x:0, h:112, yaw:0, pitchRate:0, rollRate:0});
    const pine = {x:0, s:f.s+150, r:8, tint:0};
    function sample(trees) {
      f.env.trees = trees;
      draw(f, false);
      const {width, height} = canvas;
      return ctx.getImageData(.42*width, .25*height, .16*width, .5*height).data;
    }
    // Include a short pine whose crown passes the old cutoff even on a phone.
    const dives = [[-20,0,60],[-23,18,48],[-26,-25,26]].map(([pitch, bank, h]) => {
      Object.assign(f, {pitch, bank});
      pine.h = h;
      const clear = sample([]), forest = sample([pine]);
      let changed = 0;
      for(let i=0; i<clear.length; i+=4) {
        if(Math.abs(forest[i+1]-clear[i+1])>3) changed++;
      }
      return {pitch, bank, changed};
    });

    // The same tree silhouette should hide both the metal and the smoke
    // when in front. Compare paired frames to cancel the tree's own color.
    const wreck=f.env.wreck.sites.find(site=>site.smoke);
    Object.assign(f, {s:wreck.station-212, h:10, pitch:2.5, bank:0, time:17.5});
    const front={x:-3,s:wreck.station-107,h:36,r:24,tint:0};
    const behind={x:0,s:wreck.station+38,h:58,r:14,tint:0};
    function contrast(site, trees) {
      f.env.wreck={sites:[],trail:[]};
      const clear=sample(trees);
      f.env.wreck.sites.push(site);
      const shown=sample(trees);
      let total=0;
      for(let i=0;i<clear.length;i++)total+=Math.abs(clear[i]-shown[i]);
      return total;
    }
    const occlusion=[{...wreck,smoke:null},{...wreck,faces:[]}].map(site=>({
      part:site.smoke?"smoke":"wreckage",
      clear:contrast(site,[]), near:contrast(site,[front]), far:contrast(site,[behind])
    }));
    return {dives,occlusion};
  }, width);
  for(const {pitch, bank, changed} of dives)
    assert.ok(changed > 100, `pine missing at pitch ${pitch}, bank ${bank} (${changed} pixels)`);
  for(const {part,clear,near,far} of occlusion) {
    assert.ok(clear>1000 && far>clear*.7, `background tree covered ${part}`);
    assert.ok(near>clear*.02 && near<clear*.4, `expected ${part} only in gaps between branches`);
  }
}, {widths:"390,1366"});
