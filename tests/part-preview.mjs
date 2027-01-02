// All component previews must use the same targets as activation. A pointer
// can preview a control without activating it or changing a saved choice.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

const software=!!process.env.SOFT;
await diagramTest(async({p,width,touch,open,press})=>{
  const st=p.locator('.sec [data-viz="plane3d"] .stage').first();
  const cv=st.locator('canvas').first();
  const tag=st.locator(".part-preview");
  const wait=async()=>p.waitForTimeout(process.env.MOTION?1850:450);
  const centre=async el=>{
    await el.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
    await p.waitForTimeout(100);
  };
  const hovered=()=>cv.getAttribute("data-hover-part");
  const point=async(part,positions)=>{
    const r=await cv.boundingBox();
    const found=new Set();
    for(const [x,y] of positions){
      const pt={x:r.x+r.width*x,y:r.y+r.height*y};
      await p.mouse.move(pt.x,pt.y);
      await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
      const key=await hovered();
      if(key===part)return pt;
      found.add(key);
    }
    assert.fail("Expected "+part+" at width "+width+", found "+[...found].join(", "));
  };
  const tour=await open("gl1/parts",".ramp-figure");
  const word=p.locator('.prose [data-term="trim tab"]').first();
  const switcher=tour.locator(".ramp-switch");
  const heading=tour.locator(".tour-text h3");
  await cv.waitFor();
  await wait();
  if(!touch){
    await centre(cv);
    const r=await cv.boundingBox();
    const [wx,wy]=(await st.getAttribute("data-wheel")).split(",").map(Number);
    await point("gear",[[wx/r.width,wy/r.height],[wx/r.width,(wy+3)/r.height]]);
    const gear=await cv.screenshot();
    await p.mouse.move(5,10);
    await p.waitForTimeout(140);
    const idle=await cv.screenshot();
    const choices=tour.locator(".ramp-inputs button");
    const pictures=[];
    for (const button of await choices.all()){
      await button.hover();
      await p.waitForTimeout(160);
      pictures.push(await cv.screenshot());
      assert.ok(await tag.isVisible(),"A control preview names the moving part");
      assert.equal(await button.getAttribute("aria-pressed"),"false");
    }
    assert.ok(pictures.every(png=>!png.equals(idle)),"Each choice previews a part");
    assert.ok(!pictures[0].equals(pictures[1]),"Inner and outer panels must differ");
    assert.ok(pictures[3].equals(gear),"Pedal and landing gear must show the same preview");
    await p.mouse.move(5,10);
    await p.waitForTimeout(140);
    assert.ok((await cv.screenshot()).equals(idle),"The preview must clear on leave");
    assert.equal(await tag.isVisible(),false,"Dismiss the part label on leave");
    assert.equal(await tour.locator(".ramp-inputs [aria-pressed=true]").count(),0);
    await p.mouse.move(5,10);
    assert.equal(await hovered(),null);
  }
  await press(switcher);
  await wait();
  await centre(cv);
  const wingSpots=[[.55,.49],[.47,.47],[.6,.49],[.54,.48],[.56,.5]];
  if(!touch){
    assert.equal(await hovered(),null,"Switching views under a stationary pointer cannot preview a new button");
    const before=await cv.screenshot();
    const wing=await point("wing",wingSpots);
    assert.equal(await tag.innerText(),"Wings");
    assert.equal(await cv.evaluate(el=>getComputedStyle(el).cursor),"pointer");
    assert.equal(await heading.innerText(),"Fuselage");
    await p.waitForTimeout(125);
    const wingPreview=await cv.screenshot();
    assert.ok(!wingPreview.equals(before),"Hover must change the model itself");
    await tour.locator('.tour-nav [data-v="wing"]').hover();
    await p.waitForTimeout(140);
    assert.ok((await cv.screenshot()).equals(wingPreview),"Wings button and wing mesh must match");
    assert.equal(await heading.innerText(),"Fuselage");
    await p.mouse.move(5,10);
    await p.waitForTimeout(160);
    assert.equal(await tag.isVisible(),false);
    assert.equal(await hovered(),null);
    assert.equal(await heading.innerText(),"Fuselage");
    assert.ok((await cv.screenshot()).equals(before),"Restore selected materials exactly on leave");
    await p.mouse.move(wing.x,wing.y);
    await p.mouse.down();
    await p.mouse.move(wing.x+35,wing.y+44);
    await p.mouse.move(wing.x,wing.y);
    await p.mouse.up();
    assert.equal(await heading.innerText(),"Fuselage","Dragging out and back cannot pick");
    await p.mouse.click(wing.x,wing.y);
    assert.equal(await heading.innerText(),"Wings");
  }else{
    const r=await cv.boundingBox();
    await p.touchscreen.tap(r.x+r.width*.55,r.y+r.height*.49);
    assert.equal(await heading.innerText(),"Wings","Touch should still select the wing");
  }
  assert.equal(await hovered(),null);
  const struts=tour.locator('.tour-detail [data-v=struts]');
  await wait();
  if(!touch){
    await p.mouse.move(2,2);
    await centre(cv);
    assert.equal(await hovered(),null,"Compare with the selected wings alone");
    const wings=await cv.screenshot();
    await struts.hover();
    await p.waitForTimeout(160);
    assert.equal(await hovered(),"struts");
    assert.equal(await heading.innerText(),"Wings");
    const brace=await cv.screenshot();
    assert.ok(!wings.equals(brace),"Lift struts are a separate target");
    await p.mouse.move(2,2);
    await p.waitForTimeout(140);
    assert.equal(await hovered(),null,"Leaving the struts clears the preview");
    assert.ok((await cv.screenshot()).equals(wings),"Restore the original wings");
    // Center of the forward brace. The fitted view varies by a few
    // pixels between the animated, instant and software camera paths.
    const spot=await point("struts",[[.584,.612],[.584,.62],[.602,.601],[.602,.61]]);
    await p.waitForTimeout(160);
    assert.equal(await tag.innerText(),"Lift struts");
    assert.ok((await cv.screenshot()).equals(brace),"Button and strut should preview the same brace");
    await p.mouse.click(spot.x,spot.y);
  }else await press(struts);
  await wait();
  assert.equal(await heading.innerText(),"Lift struts");
  assert.equal(await struts.getAttribute("aria-pressed"),"true");
  const fill=el=>el.evaluate(b=>getComputedStyle(b).backgroundColor);
  assert.notEqual(await fill(struts),await fill(tour.locator('.tour-nav [data-v=wing]')));
  await press(tour.locator('.tour-nav [data-v=wing]'));
  await wait();
  assert.equal(await heading.innerText(),"Wings");
  assert.equal(await struts.getAttribute("aria-pressed"),"false");
  const summary=word.locator("xpath=ancestor::details[1]/summary");
  if(!await word.isVisible()){
    await centre(summary);
    await press(summary);
    await word.waitFor();
  }
  await centre(word);
  assert.equal(await word.innerText(),"elevator trim tab");
  await press(word);
  const locate=p.getByRole('button',{name:'Show on airplane',exact:true});
  await locate.waitFor();
  await press(locate);
  await wait();
  assert.equal(await heading.innerText(),"Trim tab");
  assert.equal(await switcher.innerText(),"Back to reading");
  assert.equal(await tour.locator('.tour-detail [aria-pressed=true]').innerText(),"Trim tab");
  const box=await cv.boundingBox();
  assert.ok(box.height>130&&box.y>=0&&box.y+box.height<=p.viewportSize().height,"Render a visible model after jumping back from prose");
  if(software){
    const gold=await cv.evaluate(el=>{
      const data=el.getContext("2d").getImageData(0,0,el.width,el.height).data;
      let n=0;
      for(let i=0;i<data.length;i+=4)if(data[i]>130&&data[i]>data[i+2]*1.5)n++;
      return n;
    });
    assert.ok(gold>20,"Draw the model even with no WebGL");
  }
  await press(switcher);
  assert.ok(await word.evaluate(el=>el===document.activeElement&&Math.abs(el.getBoundingClientRect().top-innerHeight/2)<60));
  assert.ok(await p.locator("#pop").isHidden());
  if(!touch){
    await word.press('Enter');
    await p.keyboard.press("Tab");
    assert.ok(await locate.evaluate(el=>el===document.activeElement));
    await p.keyboard.press("Escape");
    assert.ok(await p.locator("#pop").isHidden());
    const pre=await open("fl1/pre",".sec [data-viz=plane3d]");
    await pre.locator(".p3subs").waitFor();
    await centre(cv);await wait();
    assert.equal(await hovered(),null);
    await point("wing",wingSpots);
    assert.equal(await tag.innerText(),"Wings");
    assert.ok((await tag.boundingBox()).y>=(await cv.boundingBox()).y,"Do not cover the aircraft name");
    const wings=pre.locator(".chip[data-v=wing]");
    const braces=pre.locator(".chip[data-v=struts]");
    await press(wings);
    await press(braces);
    assert.equal(await pre.locator(".caption .big").innerText(),"Lift struts");
    assert.notEqual(await fill(wings),await fill(braces));
    await press(wings);
    assert.equal(await pre.locator(".caption .big").innerText(),"Wings");
    assert.equal(await braces.getAttribute("aria-pressed"),"false");
    await press(pre.locator(".chip[data-v=powerplant]"));
    await centre(cv);await wait();
    await point("cowling",[[.54,.39],[.55,.38],[.55,.4],[.6,.42]]);
    assert.equal(await tag.innerText(),"Cowling");
    await point("propeller",[[.42,.35],[.42,.32],[.42,.49],[.42,.52]]);
    assert.equal(await tag.innerText(),"Propeller");
    const target=await point("engine",[[.5,.49],[.47,.47],[.49,.52],[.55,.56]]);
    assert.equal(await tag.innerText(),"Engine");
    await p.mouse.click(target.x,target.y);
    assert.ok(await pre.locator('.chip.on[data-v=engine]').isVisible(),"Hidden cowling cannot intercept activation");
  }
},{
  widths:"1366,320,390,768",
  prepare:async p=>{
    if(!software)return;
    await p.addInitScript(()=>{
      const get=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(type,...args){
        return type.includes("webgl")?null:get.call(this,type,...args);
      };
    });
  }
});
