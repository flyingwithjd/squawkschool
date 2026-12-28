import assert from "node:assert/strict";
import { drills } from "../js/core/mental-math.js";
import { mathSketch } from "../js/viz/math-sketch.js";
import { blue,dim,gold,ink } from "../js/viz/plot.js";

// Compare directions and proportions independently of the size of the sketch.
const lines=(svg,color)=>[...svg.matchAll(/<path d="M([-\d.e]+) ([-\d.e]+)L([-\d.e]+) ([-\d.e]+)" stroke="([^"]+)"/g)]
  .filter(m=>m[5]===color).map(m=>({x:+m[1],y:+m[2],dx:m[3]-m[1],dy:m[4]-m[2]}));
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+" vs "+b);
const colors=svg=>new Map([...svg.matchAll(/<text [^>]*fill="([^"]+)"[^>]*>([^<]+)<\/text>/g)].map(m=>[m[2],m[1]]));
let count=0;
for(const id of ["variation","latitude","cross","along","gust","crab","ground","code","delayBudget","reserveGoal","lda"]){
  const drill=drills[id];
  for(let i=0;i<drill.count;i++){
    const {art,answer,fields}=drill.at(i),[,,a,,b,x,y]=art;
    const before=mathSketch(art,false),after=mathSketch(art,true),labels=colors(after);
    const value=fields[0].value;
    assert.notEqual(before,after,id+" "+i);
    if(id==="variation"){
      assert.ok(!before.includes(answer)&&labels.has(answer));
      // A bearing west of north needs a clockwise arc longer than 180°.
      const arc=after.match(/A[\d.]+ [\d.]+ 0 ([01]) ([01]) /);
      assert.deepEqual(arc.slice(1),[value>180?"1":"0","1"]);
    }else if(id==="latitude"){
      const ticks=svg=>[...lines(svg,dim),...lines(svg,ink)].filter(l=>!l.dy&&l.dx>0);
      assert.equal(ticks(before).length,0);
      const heights=ticks(after).map(t=>t.y).sort((a,b)=>a-b);
      assert.equal(heights.length,value+1);
      heights.slice(1).forEach((h,j)=>near(h-heights[j],heights[1]-heights[0]));
      assert.equal(labels.has("35°"),x<60&&y>60);
      assert.equal(labels.get(a),gold);
      assert.equal(labels.get(b),blue);
    }else if(["cross","along","gust"].includes(id)){
      const wind=lines(before,id==="gust"?blue:gold)[0];
      const components=svg=>lines(svg,blue).filter(l=>!l.dx||!l.dy);
      assert.equal(components(before).length,0);
      const [part]=components(after);
      near(part.x,wind.x);
      near(part.y,wind.y);
      near(part.dx,id==="along"?0:wind.dx);
      near(part.dy,id==="along"?wind.dy:0);
      if(id==="gust")near(lines(before,gold)[0].dx/wind.dx,x/y);
    }else if(id==="ground"){
      const air=lines(before,gold)[0],wind=lines(before,blue)[0],result=lines(after,ink)[0];
      near(wind.dx/air.dx,x/y);
      near(wind.x,air.x+air.dx);
      near(result.dx,air.dx+wind.dx);
      assert.ok(!before.includes(answer)&&labels.has(answer));
    }else if(id==="crab"){
      assert.equal(Math.sign(lines(before,blue)[0].dx),-x);
      assert.equal(Math.sign(lines(after,gold)[0].dx),x);
      assert.doesNotMatch(before,/° (left|right)/);
    }else if(id==="code"){
      assert.doesNotMatch(before,/°| kt|×10/);
      assert.ok(answer.split(" / ").every(t=>labels.has(t)));
      if(x)assert.match(after,/−50 → ×10/);
    }else if(id==="lda"){
      assert.doesNotMatch(before,/spare|short/);
      assert.ok(labels.has(answer.replace("to spare","spare")));
      assert.equal(labels.get("LDA"),gold);
    }else{
      assert.doesNotMatch(before,/Needed|Your goal/);
      assert.equal(labels.get(a),gold);
      assert.equal(labels.get(b),blue);
    }
    count++;
  }
}
console.log(count+" compass, wind and planning illustration pairs checked");
