// Playwright checks shared by interactive lesson diagrams.
// Standard environment switches: BASE, CHROME_PATH, WEBKIT, WIDTHS, MOTION.
import {createRequire} from "node:module";
import assert from "node:assert/strict";

// Preserve the mounted app and its history when a test follows a school route.
// Use page.goto for the first document, direct links, and deliberate reloads.
export function navigateSchool(page, path) {
  return page.evaluate(path => import("/js/core/route.js").then(({navigate}) => navigate(path)), path);
}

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
        await p.goto(new URL(process.env.BASE||"http://127.0.0.1:8765").origin+"/lesson/"+name);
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
          // A rotated compass numeral can have an overlapping screen box
          // even with a wide gap between the two printed numbers. After
          // the cheap screen test, project both text bounds onto the two
          // edge normals of each transformed rectangle. Keep the existing
          // 1.5 CSS px allowance and fail closed for a missing transform.
          const separate=(a,b)=>{
            const shape=t=>{
              const m=t.getScreenCTM();
              if(!m)return null;
              const {x,y,width,height}=t.getBBox();
              return [[x,y],[x+width,y],[x+width,y+height],[x,y+height]].map(([u,v])=>new DOMPoint(u,v).matrixTransform(m));
            };
            const left=shape(a),right=shape(b);
            if(!left||!right)return false;
            for(const q of [left,right])for(let k=0;k<2;k++){
              const dx=q[k+1].x-q[k].x,dy=q[k+1].y-q[k].y;
              const project=point=>dx*point.y-dy*point.x;
              const x=left.map(project),y=right.map(project);
              const common=Math.min(Math.max(...x),Math.max(...y))-Math.max(Math.min(...x),Math.min(...y));
              if(common<=1.5*Math.hypot(dx,dy))return true;
            }
            return false;
          };
          for(const svg of r.querySelectorAll("svg")){
            const plot=rect(svg);
            const texts=[...svg.querySelectorAll("text")].filter(t=>t.textContent.trim()&&rect(t).width&&getComputedStyle(t).opacity!=="0"&&getComputedStyle(t).visibility!=="hidden");
            for(const [i,el] of texts.entries()){
              const b=rect(el);
              if(b.top<plot.top-1||b.bottom>plot.bottom+1||b.left<plot.left-1||b.right>plot.right+1)err.push("clipped "+el.textContent);
              for(const other of texts.slice(i+1)){
                const c=rect(other);
                if(Math.min(b.bottom,c.bottom)-Math.max(b.top,c.top)>1.5&&Math.min(b.right,c.right)-Math.max(b.left,c.left)>1.5&&!separate(el,other))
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
