// Render the same aircraft as the live three.js lessons. Run from repo root
// with the site served at BASE and playwright-core on the module path.
import {createRequire} from "node:module";
import {execFileSync} from "node:child_process";
import {writeFileSync} from "node:fs";
const {chromium}=createRequire(import.meta.url)("playwright-core");
const b=await chromium.launch({executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),args:["--enable-unsafe-swiftshader"]});
try{
  const p=await b.newPage();
  await p.goto(process.env.BASE||"http://127.0.0.1:8765/");
  const images=await p.evaluate(async()=>{
    const T=await import("three"),{buildPlane}=await import("./js/viz/c172-model.js");
    const {buildDisplayPlane}=await import("./js/viz/display-fleet.js");
    const {GOLD}=await import("./js/viz/wire-palette.js");
    const {frameTurn,homeView}=await import("./js/views/hero172.js");
    const r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
    const scene=new T.Scene();
    const skyhawk=buildPlane(T,{exteriorOnly:true,freeze:true}).root;
    scene.add(skyhawk);
    function draw(cam,w,h,mime="image/png"){
      r.setSize(w,h);r.render(scene,cam);return r.domElement.toDataURL(mime,.97).split(",")[1];
    }
    // Plan coordinates used by the preflight overlay, 360 x 252, nose up.
    const s=7.9, plan=new T.OrthographicCamera(-180/s,180/s,126/s,-126/s,.1,100);
    plan.up.set(1,0,0);plan.position.set(-5.565,55,0);plan.lookAt(-5.565,0,0);
    // Looking along +Z, nose left. Frame spans 30 × 10 ft. The model
    // firewall (+3.62) is 6 ft from the left edge, FS 0 in the arm lesson.
    const side=new T.OrthographicCamera(-15,15,5,-5,.1,100);
    side.position.set(-5.38,4.5,-55);side.lookAt(-5.38,4.5,0);
    const profile=draw(side,1260,420);
    // Retain the wire thickness in small moving illustrations.
    const small=draw(side,300,100);
    // Ramp survey. A fixed quarter view shows all three tires and keeps
    // the callouts in checklist-art aligned with the nose and mains.
    const ramp=new T.PerspectiveCamera(25,1.8,.1,125);
    ramp.position.set(32,8,-34);
    ramp.lookAt(-5.38,4.25,0);
    ramp.zoom=1.19359;
    ramp.updateProjectionMatrix();
    ramp.projectionMatrix.elements[8]+=.00609;
    ramp.projectionMatrix.elements[9]-=.05072;
    const survey=draw(ramp,720,400,"image/webp");
    const airframe=buildPlane(T,{exteriorOnly:true});
    airframe.pose({prop:Math.PI/2});
    scene.clear();scene.add(airframe.root);
    const images={
      "assets/skyhawk-overhead.png":draw(plan,240,168),
      "assets/skyhawk-small.png":small,
      "assets/skyhawk-side.png":profile,
      "assets/skyhawk-ramp.webp":survey,
      "assets/skyhawk-plan.png":draw(plan,1440,1008)
    };

    // Match the live camera and pivot in the unloaded and no-WebGL state.
    const camera=new T.PerspectiveCamera(16,2,.1,800),pivot=new T.Group();
    camera.position.setFromSphericalCoords(110,76*Math.PI/180,145*Math.PI/180);
    camera.lookAt(0,0,0);camera.updateMatrixWorld();
    scene.clear();scene.add(pivot);
    const home=buildPlane(T,{exteriorOnly:true,freeze:true,accent:GOLD}).root;
    for(const id of ["c172","sf50","sr22","pa28","da42","s2c"]){
      const root=id==="c172"?home:buildDisplayPlane(T,id,GOLD);
      pivot.clear();pivot.add(root);
      frameTurn({camera,pivot},root,0,0)(0);
      const path=id==="c172"?"skyhawk.png":id+".webp";
      images["radio/css/"+path]=draw(camera,800,400,id==="c172"?"image/png":"image/webp");
    }
    camera.position.setFromSphericalCoords(homeView.d,(90-homeView.el)*Math.PI/180,(90-homeView.az)*Math.PI/180);
    camera.lookAt(0,0,0);camera.updateMatrixWorld();
    pivot.clear();pivot.add(home);
    frameTurn({camera,pivot},home,0)(0);
    images["assets/skyhawk-home.webp"]=draw(camera,800,400,"image/webp");
    r.dispose();
    return images;
  });
  for(const [name,data] of Object.entries(images)){
    // Keep the source PNGs for earlier releases. Serve a lossless copy so
    // the one-pixel lines and translucent edges survive at every size.
    const packed=name==="radio/css/skyhawk.png"?"assets/skyhawk-quarter.webp":name.replace(/\.png$/, ".webp");
    if(process.argv.length>2 && !process.argv.slice(2).some(f=>f===name || f===packed)) continue;
    writeFileSync(name,Buffer.from(data,"base64"));
    if(name!==packed)execFileSync("cwebp",["-quiet","-lossless","-exact","-m","6","-q","100",name,"-o",packed]);
  }
}finally{await b.close()}
