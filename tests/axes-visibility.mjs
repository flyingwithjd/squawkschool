// Check the actual lesson pixels. On a narrow screen the wingtips must
// remain in frame and the gold surfaces must have a visible aircraft around them.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({p,open,press,width})=>{
  const host=await open("gl1/axes",'.sec [data-viz="axes"]');
  const canvas=host.locator(".stage canvas").first();
  const legend = host.locator(".axis-key");
  const names = {roll:"Longitudinal axis · Ailerons", pitch:"Lateral axis · Elevator", yaw:"Vertical axis · Rudder"};
  assert.equal(await host.locator('[data-v="ground"],[data-v="flight"]').count(),0);
  for(const axis of ["roll","pitch","yaw"]){
    // Roll should work on the very first input. Never start the demo or select a mode first.
    if(axis!=="roll")await press(host.locator('button[data-v="'+axis+'"]'));
    assert.equal(await legend.textContent(),names[axis]);
    assert.ok(await legend.evaluate(el=>el.previousElementSibling.matches(".stage")&&el.nextElementSibling.matches(".viewctl")));
    await canvas.evaluate(c=>c.scrollIntoView({block:"center",behavior:"instant"}));
    await p.waitForTimeout(240);
    const pixels=await p.evaluate(async png=>{
      const img=new Image();
      img.src="data:image/png;base64,"+png;
      await img.decode();
      const c=document.createElement("canvas"),ctx=c.getContext("2d");
      const w=c.width=img.width,h=c.height=img.height;
      ctx.drawImage(img,0,0);
      const data=ctx.getImageData(0,0,w,h).data;
      let wire=0,gold=0,margin=w,first=w,last=0;
      for(let i=0;i<data.length;i+=4){
        const r=data[i],g=data[i+1],b=data[i+2],x=i/4%w;
        // Ignore captions in the top band, the navy grid and the blue axis.
        if(i/4<w*h*.15)continue;
        if(r>80 && b>=r && b<r*1.6){
          wire++;
          margin=Math.min(margin,x,w-1-x);
        }
        if(r>150 && g>105 && b<r*.65){
          gold++;
          first=Math.min(first,x);
          last=Math.max(last,x);
        }
      }
      return {wire,gold,margin,goldSpan:(last-first)/w};
    },(await canvas.screenshot()).toString("base64"));
    console.log(width,axis,pixels);
    assert.ok(pixels.margin>=3,axis+" clipped silhouette");
    assert.ok(pixels.wire>width,axis+" airframe too faint");
    assert.ok(pixels.gold>20,axis+" missing control surface");
    assert.equal(pixels.goldSpan>.3,axis==="roll","only roll should light both wingtips");
    for(const value of [-100,100]){
      await host.locator(".axis-input").evaluate((control,value)=>{
        control.value=String(value);
        control.dispatchEvent(new Event("input"));
      },value);
      await p.waitForTimeout(160);
      const boxes=await host.locator(".stage").evaluate(stage=>{
        const box=stage.getBoundingClientRect();
        const tags=[...stage.querySelectorAll(".axtag")].filter(t=>+t.style.opacity>0);
        const labels=[...stage.querySelectorAll(".corner"),...tags];
        for(const tag of tags){
          const b=tag.getBoundingClientRect();
          if(b.left<box.left || b.right>box.right || b.top<box.top || b.bottom>box.bottom)return "clipped "+tag.textContent;
          for(const label of labels){
            if(label===tag)continue;
            const c=label.getBoundingClientRect();
            if(b.left<c.right && b.right>c.left && b.top<c.bottom && b.bottom>c.top)return "overlap "+label.textContent;
          }
        }
        return tags.length;
      });
      assert.equal(boxes,axis==="roll"?2:1,axis+" "+value+" "+boxes);
      if(axis==="roll"){
        // Measure the bank of the actual wings, not the animated UP / DOWN labels.
        const bank=await p.evaluate(async png=>{
          const img=new Image();
          img.src="data:image/png;base64,"+png;
          await img.decode();
          const c=document.createElement("canvas"),ctx=c.getContext("2d");
          const w=c.width=img.width,h=c.height=img.height;
          ctx.drawImage(img,0,0);
          const data=ctx.getImageData(0,0,w,h).data;
          const sums=[0,0], counts=[0,0];
          for(let i=0;i<data.length;i+=4){
            const x=i/4%w,side=x<w/2?0:1;
            if(data[i]>150 && data[i+1]>105 && data[i+2]<data[i]*.65){
              sums[side]+=Math.floor(i/4/w);
              counts[side]++;
            }
          }
          return (sums[1]/counts[1]-sums[0]/counts[0])/w;
        },(await canvas.screenshot()).toString("base64"));
        assert.ok(bank*Math.sign(value)>.1,"yoke should bank the plane on first use "+value+" "+bank);
        assert.match(await host.locator(".explain").textContent(),value<0?/left aileron rises/:/right aileron rises/);
      }
    }
  }
},{prepare:async p=>{
  if(process.env.SOFT)await p.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      return type.includes("webgl")?null:get.call(this,type,...args);
    };
  });
}});
