import assert from "node:assert/strict";
import { drills } from "../js/core/mental-math.js";
import { mathSketch } from "../js/viz/math-sketch.js";
import { blue, gold, ink } from "../js/viz/plot.js";
import { ice } from "../js/viz/drafting.js";

// Read straight shafts in the diagram's own coordinates. Compare proportions
// and directions so the illustration can move or change size.
function vector(svg,color){
  const shaft=[...svg.matchAll(/<path d="M([-\d.e]+) ([-\d.e]+)L([-\d.e]+) ([-\d.e]+)" stroke="([^"]+)"/g)]
    .find(m=>m[5]===color);
  assert.ok(shaft,"missing line in "+color);
  return [shaft[3]-shaft[1],shaft[4]-shaft[2]];
}
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+" vs "+b);
const heading=([dx,dy])=>(Math.round(Math.atan2(dx,-dy)*180/Math.PI)+360)%360||360;
let count=0;
for(const id of ["energy","closure","steer","shelf","bothWays","momentMove","addLoad","fuelCg"]){
  const drill=drills[id];
  for(let i=0;i<drill.count;i++){
    const {art,fields}=drill.at(i),[,,,,b,x,y,z]=art;
    const before=mathSketch(art,false),after=mathSketch(art,true);
    if(id==="energy"){
      near(vector(before,gold)[0]/vector(before,blue)[0],x/y);
      const bars=[...after.matchAll(/<rect [^>]*width="([^"]+)"[^>]*fill="([^"]+)"/g)];
      assert.deepEqual(bars.map(m=>m[2]),[gold,blue]);
      near(bars[0][1]/bars[1][1],(x/y)**2);
    }else if(id==="closure"){
      for(const svg of [before,after]){
        const you=vector(svg,gold)[0],traffic=vector(svg,blue)[0];
        assert.ok(you>0&&traffic<0);
        near(-you/traffic,x/y);
      }
      assert.doesNotMatch(before,/Closing speed\?/);
      assert.ok(after.includes((x+y)+" kt closing"));
    }else if(id==="steer"){
      near(heading(vector(before,gold)),x);
      near(heading(vector(after,blue)),fields[0].value);
    }else if(id==="shelf"){
      const floor=(x*100).toLocaleString("en-US")+" ft";
      assert.ok(!before.includes(floor)&&after.includes(floor)&&after.includes(b));
    }else if(id==="bothWays"){
      assert.doesNotMatch(before,/Add both times|\d+ min/);
      assert.ok(vector(before,ice)[0]<0);
      assert.ok(after.includes("Out "+x*60/y+" min")&&after.includes("Back "+x*60/z+" min"));
    }else if(id==="momentMove"){
      for(const svg of [before,after])assert.equal(Math.sign(vector(svg,ice)[0]),Math.sign(z-y));
    }else{
      const cg=id==="fuelCg"?x:y,station=id==="fuelCg"?y:z[1],result=fields[0].value;
      assert.ok(before.includes(station+" in")&&!before.includes(" = "));
      const change=Number(Math.abs(result-cg).toFixed(2));
      assert.ok(after.includes(cg+(result>cg?" + ":" − ")+change+" = "+result+" in"));
      assert.equal(Math.sign(vector(after,ink)[0]),Math.sign(result-cg));
    }
    count++;
  }
}
console.log(count+" mental math illustration pairs checked");
