// Change only the sky behind the last large washout. It should be
// visible below the overhang, never through the concrete itself.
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
    let a=frame("#00ff00"),b=frame("#ff00ff");
    function contrast(left,top,w,h){
      let diff=0;
      for(let y=top;y<top+h;y++)for(let x=left;x<left+w;x++){
        const i=4*(y*canvas.width+x);
        diff+=Math.abs(a[i]-b[i]);
      }
      return diff/(w*h);
    }
    const samples=[{s:f.s,road:contrast(622,230,5,5),face:contrast(646,220,3,3),drop:contrast(666,237,6,6)}];
    // Track the middle of the return at 1180–1184 ft as it passes.
    // A level camera gives a simple world-to-pixel scale at that depth.
    f.pitch=Landing.REST_PITCH;
    for(const s of [1085,1095,1105,1115,1125]){
      f.s=s;
      a=frame("#00ff00");b=frame("#ff00ff");
      const k=2.87*canvas.height/(1182-s);
      const x=canvas.width/2+(Landing.rim(1180)+Landing.rim(1184))*.5*k;
      const y=canvas.height*.456+5.25*k;
      const sample=(dx,dy)=>contrast(Math.round(x+dx*k)-1,Math.round(y+dy*k)-1,3,3);
      samples.push({s,road:sample(-2,0),face:sample(0,.45),drop:sample(1.5,1.5)});
    }
    return samples;
  });
  for(const sample of delta){
    assert.ok(sample.drop>60,"Slope across the gap: "+JSON.stringify(sample));
    assert.ok(sample.face<1 && sample.road<1,"Sky through concrete: "+JSON.stringify(sample));
  }
},{widths:"1366"});
