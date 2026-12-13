// Render the same aircraft as the live three.js lessons. Run from repo root
// with the site served at BASE and playwright-core on the module path.
import {createRequire} from "node:module";
import {writeFileSync} from "node:fs";
const {chromium}=createRequire(import.meta.url)("playwright-core");
const b=await chromium.launch({executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),args:["--enable-unsafe-swiftshader"]});
try{
  const p=await b.newPage();
  await p.goto(process.env.BASE||"http://127.0.0.1:8765/");
  const images=await p.evaluate(async()=>{
    const T=await import("three"),{buildPlane}=await import("./js/viz/c172-model.js");
    const r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
    const scene=new T.Scene();
    scene.add(buildPlane(T,{exteriorOnly:true,freeze:true}).root);
    function draw(cam,w,h){
      r.setSize(w,h);r.render(scene,cam);return r.domElement.toDataURL().split(",")[1];
    }
    const iso=new T.PerspectiveCamera(30,2,.1,100),a=54*Math.PI/180,e=.21,d=35;
    iso.position.set(-6+d*Math.cos(a)*Math.cos(e),4+d*Math.sin(e),d*Math.sin(a)*Math.cos(e));
    iso.lookAt(-6,4,0);
    // Plan coordinates used by the preflight overlay, 360 x 252, nose up.
    const s=7.9, plan=new T.OrthographicCamera(-180/s,180/s,126/s,-126/s,.1,100);
    plan.up.set(1,0,0);plan.position.set(-5.565,55,0);plan.lookAt(-5.565,0,0);
    const fallback=draw(iso,1400,700);
    const airframe=buildPlane(T,{exteriorOnly:true});
    airframe.pose({prop:Math.PI/2});
    scene.clear();scene.add(airframe.root);
    return {"radio/css/skyhawk.png":fallback,"assets/skyhawk-plan.png":draw(plan,1440,1008)};
  });
  for(const [name,data] of Object.entries(images))writeFileSync(name,Buffer.from(data,"base64"));
}finally{await b.close()}
