// RADIO_URL is the local /radio/ URL. Exercise the real map with two
// reproducible ground encounters, without waiting for a traffic draw.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const executablePath=process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome");
const b=process.env.WEBKIT?await webkit.launch():await chromium.launch({executablePath,args:["--mute-audio"]});
const home=new URL("../radio-live/",process.env.RADIO_URL||"http://127.0.0.1:8765/radio/").href;

try{
  const page=await b.newPage({viewport:{width:1080,height:640},deviceScaleFactor:2,reducedMotion:"reduce"});
  // Inspect only the isolated map. Leave the live application's
  // simulation, labels and hit-testing code intact.
  await page.route(home+"?contacts",route=>route.fulfill({contentType:"text/html",body:
    '<!doctype html><style>@font-face{font-family:"IBM Plex Mono";font-weight:500;src:url(../fonts/IBMPlexMono-500.woff2)}body{margin:0}</style><canvas id="map"></canvas>'}));
  await page.route("**/radio-live/chart.js*",async route=>{
    const response=await route.fetch();
    const body=(await response.text()).replace("compass(c,w,W,compact);","$&window.scene={hits,markers,cam,W,H,pickContact};");
    await route.fulfill({response,body});
  });
  await page.goto(home+"?contacts");
  const results=await page.evaluate(async()=>{
    const {Flight}=await import("./flight.js"),{createChart}=await import("./chart.js");
    const {taxiGrid}=await import("./fields.js"),{dispatchPads}=await import("./metro-traffic.js");
    const {toScreen}=await import("./map-camera.js");
    await document.fonts.load('500 12px "IBM Plex Mono"');
    const canvas=document.getElementById("map"),results=[];
    for(const field of ["KSQM","KSQX"]){
      const summit=field==="KSQX";
      const flight=new Flight({field,wind:summit?230:320,seed:1,mission:"free",start:"ramp"});
      const w=flight.world,f=w.frame;
      w.planes.clear();
      // At Summit a northbound taxi on November passes the west
      // Victor stand. At Liberty the student and visitor share the FBO.
      let first,second;
      if(summit){
        if(w.field.rw!=="23L")throw Error("Expected a taxi on November to 23L");
        const [,[u,v],,,hdg]=dispatchPads["23R"];
        const q=[...w.air.book.values()].find(q=>q.key.endsWith(".toGround.rampCall"));
        first=w.traffic.spawn(q.who,{...f.fromChart({u,v}),hdg},"apron");
        second=w.traffic.spawn(w.fleet[0],{...f.fromChart({u:taxiGrid.N,v}),hdg:50},"taxi");
        w.air.active=q;
      }else{
        first=w.own;
        second=w.traffic.spawn(w.fleet[0],f.visitorPark.at(-1),"ramp");
        w.air.active=w.air.book.get(second.id+".toGround.taxi");
      }
      for(const [width,height] of [[300,162],[390,290],[850,510],[1000,600]]){
        canvas.style.cssText="width:"+width+"px;height:"+height+"px";
        const chart=createChart(canvas,flight);
        for(const mode of ["field","track"]){
          if(mode==="track")chart.track(second);
          else chart.setView(mode);
          const {markers,hits,pickContact,cam,W,H}=window.scene;
          if(summit&&mode==="field"){
            const own=markers.find(m=>m.own);
            if(!own||own.pin||own.span<18||!hits.some(h=>h.a===w.own&&h.str==="YOU"))
              throw Error("Nearby visitors affected the student on the north ramp");
          }
          const pair=[first,second].map(a=>{
            const m=markers.find(m=>m.a===a),{x,y,r,pin,own,live,span}=m;
            const [u,v]=toScreen(cam,W,H,f.toChart(a.p));
            const hit=hits.find(h=>h.a===a&&h.r),tag=hits.find(h=>h.a===a&&h.str);
            return {pin,span,live,x,y,hit:hit.r,own,atPosition:x===u&&y===v,
              radius:pin?r:own||live||m.focus?r+1:span*.525,
              label:tag?.str.includes(own?"YOU":a.actor.tail),
              picked:pickContact(hits,m,true)===a&&pickContact(hits,m,false)===a,
              byTag:tag&&pickContact(hits,{x:tag.x+tag.w/2,y:tag.y+tag.h/2},true)===a};
          });
          results.push({field,width,height,mode,pair});
        }
        chart.destroy();
      }
    }
    return results;
  });
  for(const {field,width,mode,pair} of results){
    const [a,b]=pair,event=[field,width,mode].join(" ");
    assert.ok(a.live!==b.live,event+" lost active speaker");
    assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>a.radius+b.radius,event+" overlapping symbols");
    for(const m of pair){
      assert.ok(m.atPosition,event+" moved contact");
      assert.ok(m.label&&m.byTag,event+" lost selectable callsign");
      assert.ok(m.picked&&m.hit>=(m.own?10.9:9),event+" lost tap target");
      if(mode==="track")assert.ok(!m.pin&&m.span>=18,event+" lost aircraft on zoom");
      else assert.equal(m.pin,width<400,event);
    }
  }
  console.log(results.length+" Liberty and Summit ground traffic views passed.");
}finally{await b.close();}
