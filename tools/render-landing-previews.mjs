// Run with the local site at BASE and playwright-core on the module path.
// Take stills with the simulator's own camera, without the HUD or guidance.
import {createRequire} from "node:module";
import {writeFileSync} from "node:fs";
const {chromium}=createRequire(import.meta.url)("playwright-core");
const browser=await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome")
});
try {
  const page=await browser.newPage({deviceScaleFactor:1,reducedMotion:"no-preference"});
  await page.addInitScript(()=>localStorage.setItem("sqs.access","1"));
  await page.goto(new URL("landing/valley/",process.env.BASE||"http://127.0.0.1:8765/").href);
  await page.locator("#fly").waitFor();
  const images=await page.evaluate(()=>{
    function capture(id,s,h,pitch,yaw=0,time=17){
      const canvas=document.createElement("canvas");
      canvas.style="display:block;width:1120px;height:560px";
      document.body.append(canvas);
      const env=Landing.practice(id);
      env.scenerySeed=3245;
      const flight=Landing.initial("final",env,true);
      if(env.engineOut || env.riverBend){
        const tape=Landing.inputTape();
        const seconds=env.riverBend?16:0;
        while (!flight.ended && flight.time<seconds) tape.step(flight,null);
      } else Object.assign(flight,{s,h,pitch,yaw,time});
      // Pick a repeatable lightning flash for Pine Hollow.
      if(env.storm)env.storm=[{time:flight.time-.066,bearing:.085,seed:18,delay:1}];
      window.airport(canvas)(flight,false);
      if(canvas.width!==1120 || canvas.height!==560)throw Error("Unable to render "+id);
      canvas.remove();
      return canvas.toDataURL("image/webp",.86).split(",")[1];
    }
    return {
      "valley":capture("easy",-2070,137,-1.65,-.55,.25),
      "high-mesa":capture("medium",-2140,143,-1.95,.35,.5),
      "pine-hollow":capture("hard",196,17,-.65),
      "river-bend":capture("river"),
      "harvest-field":capture("engine"),
      "the-notch":capture("impossible",706,3,-1.35,-.9)
    };
  });
  for(const [name,bytes] of Object.entries(images)){
    writeFileSync(new URL("../landing/courses/"+name+".webp",import.meta.url),Buffer.from(bytes,"base64"));
  }
} finally { await browser.close(); }
