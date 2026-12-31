// Sweep the rendered lamps, including the tint of both lights in each
// VASI bar. Check the real range input and SVG, independently of captions.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({p,open,press,fit,width})=>{
  const fig=await open("ap5/vasi",".viz.airport-lighting");
  const slider=fig.getByRole("slider",{name:"Viewing angle"});
  const signal=()=>fig.locator(".lt-guide").evaluateAll(els=>els.map(el=>el.getAttribute("fill")));
  const tap=v=>press(fig.locator('button[data-v="'+v+'"]'));
  const angle=async a=>slider.fill(String(a));
  async function sweep(vasi,n){
    assert.equal(await slider.getAttribute("step"),"0.01");
    const run=await fig.evaluate(el=>{
      const input=el.querySelector('input[type="range"]');
      const units=[...el.querySelectorAll(".lt-guide")];
      const plane=el.querySelector(".lt-section-plane");
      const rays=[...el.querySelectorAll(".lt-ray")];
      const field=units[0].parentNode;
      const rows=[];
      for(let i=200;i<=420;i++){
        input.value=String(i/100);
        input.dispatchEvent(new Event("input",{bubbles:true}));
        rows.push({
          eye:plane.transform.baseVal.getItem(0).matrix.f,
          rays:rays.map(ray=>[ray.y1.baseVal.value,ray.getAttribute("stroke"),ray.x2.baseVal.value]),
          scale:field.transform.baseVal.getItem(1).matrix.d,
          lamps:units.map(u=>u.getAttribute("fill")),
          pink:units.some(u=>u.dataset.color==="pink"),
          readout:el.querySelector(".lt-key b").textContent
        });
      }
      return rows;
    });
    const red="#ff5d5b",white="#fff8df";
    assert.deepEqual(run[0].lamps,Array(n).fill(red));
    assert.deepEqual(run.at(-1).lamps,Array(n).fill(white));
    const starts=[];
    for(let i=0;i<n;i++){
      const shades=run.map(frame=>frame.lamps[i]);
      const changing=shades.filter(s=>s!==red&&s!==white);
      assert.ok(vasi?changing.length>=21&&changing.length<=30:changing.length===5,
        "Transition width for lamp "+i+": "+changing.length);
      assert.equal(new Set(changing).size,changing.length,"One tint at each step through the beam");
      starts.push(shades.indexOf(changing[0]));
      for(let j=1;j<shades.length;j++){
        assert.ok(parseInt(shades[j].slice(1),16)>=parseInt(shades[j-1].slice(1),16),
          "A climb must never reverse the color change");
      }
    }
    if(vasi)assert.ok(starts[0]>starts[2],"The far bar turns white last in a climb");
    else assert.deepEqual(starts,n===2?[73,123]:[48,81,115,148]);
    for(const [i,frame] of run.entries()){
      if(i){
        assert.ok(frame.eye<run[i-1].eye);
        assert.ok(frame.scale>run[i-1].scale);
      }
      assert.equal(frame.pink,frame.readout.includes("pink"));
      // PAPI signals coincide in profile. A VASI sightline belongs to
      // its own bar. All of them must meet the pilot at eye height.
      assert.equal(frame.rays.length,vasi?2:n);
      // SVG transforms and line attributes round to single precision separately.
      assert.ok(frame.rays.every(([y])=>Math.abs(y-frame.eye)<.00002));
      assert.deepEqual(frame.rays.map(([,color])=>color),vasi?[frame.lamps[0],frame.lamps[2]]:frame.lamps);
      assert.equal(new Set(frame.rays.map(([,,x])=>x)).size,vasi?2:1);
      if(vasi){
        assert.equal(frame.lamps[0],frame.lamps[1]);
        assert.equal(frame.lamps[2],frame.lamps[3]);
      }
    }
    const testAngle=vasi?"2.31":n===4?"2.83":"2.75";
    await angle(testAngle);
    const paused=await signal();
    assert.deepEqual(paused,run[Math.round(testAngle*100)-200].lamps);
    assert.match(await fig.locator(".lt-key b").innerText(),/pink/);
    await fit(fig,44);
    await press(fig.locator(".light-mode"));
    assert.equal(await slider.count(),0);
    assert.equal(await fig.locator('[data-color=pink]').count(),0);
    await press(fig.locator(".light-mode"));
    assert.equal(await slider.inputValue(),testAngle);
    assert.deepEqual(await signal(),paused,"Return to the same point inside the transition");
    if(width>=768){
      await slider.press("ArrowRight");
      assert.notDeepEqual(await signal(),paused);
      await slider.press("ArrowLeft");
      assert.deepEqual(await signal(),paused);
    }
  }
  await sweep(true,4);
  if(process.env.MOTION){
    await angle(3);
    await tap("above");
    await p.waitForFunction(()=>Number(document.querySelector(".lt-ctrl input").value)>3.05);
    await angle(2.28);
    await p.waitForTimeout(570);
    assert.equal(await slider.inputValue(),"2.28","Student input takes precedence over a preset");
  }
  await tap("on");
  await p.waitForFunction(()=>document.querySelector(".lt-ctrl input").value==="3");
  assert.equal(await fig.locator(".lt-key b").textContent(),"Far red · Near white");
  await tap("papi");
  await sweep(false,4);
  await tap("2");
  await sweep(false,2);
});
