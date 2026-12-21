// Playwright checks shared by interactive lesson diagrams.
// Standard environment switches: BASE, CHROME_PATH, WEBKIT, WIDTHS, MOTION.
import {createRequire} from "node:module";
import assert from "node:assert/strict";

export async function diagramTest(fn,{widths="320,390,768,1366",prepare}={}){
  const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
  const errors=[];
  const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({
    executablePath:process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
    args:["--enable-unsafe-swiftshader"]
  });
  try{
    for(const width of (process.env.WIDTHS||widths).split(",").map(Number)){
      const touch=width<=1024;
      const context=await browser.newContext({
        viewport:{width,height:width<390?640:850},
        isMobile:touch,hasTouch:touch,reducedMotion:process.env.MOTION?"no-preference":"reduce"
      });
      const p=await context.newPage();
      p.setDefaultTimeout(6500);
      p.on("pageerror",e=>errors.push(e.stack||e.message));
      await p.addInitScript(()=>localStorage.setItem("sqs.access","1"));
      if(prepare)await prepare(p);
      const open=async(name,selector)=>{
        await p.goto((process.env.BASE||"http://127.0.0.1:8765/")+"#/lesson/"+name);
        const root=p.locator(selector);
        await root.waitFor();
        await root.evaluate(el=>el.scrollIntoView({block:"center"}));
        return root;
      };
      const press=el=>touch?el.tap():el.click();
      const fit=async(root,minimum=40)=>{
        const issues=await root.evaluate((r,min)=>{
          const err=[],rect=el=>el.getBoundingClientRect();
          if(r.scrollWidth>r.clientWidth+1||document.documentElement.scrollWidth>innerWidth+1)err.push("page overflow");
          const frame=rect(r);
          for(const el of r.querySelectorAll('button,select,a,summary')){
            if(!el.offsetWidth)continue;
            const b=rect(el);
            if(b.right>frame.right+1||b.left<frame.left-1||el.scrollWidth>el.clientWidth+1)err.push("clipped "+el.textContent);
            if(el.matches("button,select")&&b.height<(el.matches('.gl')?Math.min(min,24):min))err.push("small target "+el.textContent+" "+b.height);
          }
          for(const svg of r.querySelectorAll("svg")){
            const plot=rect(svg);
            const texts=[...svg.querySelectorAll("text")].filter(t=>t.textContent.trim()&&rect(t).width&&getComputedStyle(t).opacity!=="0");
            for(const [i,el] of texts.entries()){
              const b=rect(el);
              if(b.top<plot.top-1||b.bottom>plot.bottom+1||b.left<plot.left-1||b.right>plot.right+1)err.push("clipped "+el.textContent);
              for(const other of texts.slice(i+1)){
                const c=rect(other);
                if(Math.min(b.bottom,c.bottom)-Math.max(b.top,c.top)>1.5&&Math.min(b.right,c.right)-Math.max(b.left,c.left)>1.5)
                  err.push(el.textContent+" vs "+other.textContent);
              }
            }
          }
          return err;
        },minimum);
        assert.deepEqual(issues,[],"width "+width+" "+issues.join(", "));
      };
      await fn({p,width,touch,open,press,fit});
      await context.close();
      assert.deepEqual(errors,[]);
      console.log(width,"passed");
    }
  }finally{await browser.close();}
}
