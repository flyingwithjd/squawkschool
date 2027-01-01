// Check the values drawn in Explore independently of the explanation
// below the chart. Practice should leave these calculations to the pilot.
import assert from "node:assert/strict";
import {available,closure,directive,escape,logbook} from "../js/viz/models-ops.js";
import {barb,beam,cover,freezing,margin,rayHeight,timing} from "../js/viz/models-weather.js";

const num=v=>v.toLocaleString("en-US");
const labels=({art})=>[...art.matchAll(/<text x="([^"]+)" y="([^"]+)"[^>]*>([^<]+)<\/text>/g)]
  .map(([,x,y,text])=>({x:+x,y:+y,text}));
const words=state=>labels(state).map(l=>l.text);

for(const [start,off] of [0,900,1500].entries())for(const cut of [0,500,1000,1500]){
  const picture=labels(available.scene({start,cut}));
  const feet=5000-off-cut;
  const midpoint=value=>picture.find(t=>t.text===value).x;
  const delta=midpoint(num(feet)+" ft left")-midpoint("3,200 ft needed");
  assert.equal(Math.sign(delta),Math.sign(feet-3200));
}
for(let arr=-105;arr<=105;arr+=5){
  const state=closure.scene({arr});
  const conflict=Array.from({length:15},(_,i)=>arr+i).filter(t=>t>=-40&&t<45).length;
  assert.ok(words(state).includes(conflict?conflict+" min overlap":"No overlap"));
}
for(let duration=.5;duration<=5;duration+=.5){
  const state=words(directive.scene({duration}));
  const end=1452.5+duration;
  assert.ok(state.includes("Return "+end.toLocaleString("en-US",{minimumFractionDigits:1})+" h"));
  const delta=1455-end;
  assert.ok(state.includes(!delta?"Due on return":Math.abs(delta).toFixed(1)+(delta<0?" h over":" h left")));
}
for(let rate=600;rate<=1500;rate+=60)for(let time=0;time<=10;time++){
  const output=words(escape.scene({rate,time}));
  const loss=rate/60*time;
  assert.deepEqual(output.slice(output.indexOf("lost")-1,output.indexOf("left")+1),
    [loss+" ft","lost",400-loss+" ft","left"]);
}
for(const rec of [0,1,2])assert.equal(words(logbook.scene({rec})).includes("Missing"),rec!==2);

for(const kt of [0,5,25,45,50,55,85]){
  const output=words(barb.scene({dir:90,kt}));
  assert.equal(output.includes("Drift 270°"),kt!==0);
  const speed=output.reduce((sum,text)=>{
    const m=text.match(/^(\d+) × (\d+) kt$/);
    return m?sum+m[1]*m[2]:sum;
  },0);
  assert.equal(speed,kt);
}
for(let amount=1;amount<=8;amount++){
  const output=words(cover.scene({amount,low:2000}));
  assert.equal(output[output.indexOf("Ceiling")+1],amount<5?"6,000 ft AGL":"2,000 ft AGL");
}
assert.equal(words(freezing.scene({warm:1,base:1})).at(-1),"Freezing rain");
assert.equal(words(freezing.scene({warm:1,base:2})).at(-1),"Ice pellets");
for(let t=900;t<=1200;t+=15){
  assert.ok(words(timing.scene({t})).includes(t<1080?"Wind 24008KT":"Wind 27010KT"));
}
for(let d=20;d<=120;d+=5)for(let top=3000;top<=12000;top+=500){
  const a=rayHeight(d,0), b=rayHeight(d,1);
  const text=words(beam.scene({d,top}));
  if(Math.min(Math.abs(top-a),Math.abs(top-b))<100)assert.ok(text.includes("Near an edge"));
  else if(top<a)assert.ok(text.includes("Gap "+num(100*Math.round((a-top)/100))+" ft"));
  else assert.ok(text.includes(top>b?"Full overlap":"Partly in rain"));
}
for(let elev=500;elev<=2000;elev+=250)for(let base=1000;base<=4000;base+=100){
  const output=labels(margin.scene({elev,base})),maximum=elev+base-500;
  const row=name=>output[output.findIndex(t=>t.text===name)+1];
  assert.equal(row("Max MSL").text,num(maximum)+" ft");
  assert.equal(Math.sign(row("Floor MSL").y-row("Max MSL").y),Math.sign(maximum-2700));
}
for(let n=0;n<120;n++){
  assert.doesNotMatch(available.check(n).art,/ft needed/);
  assert.doesNotMatch(closure.check(n).art,/overlap/i);
  assert.doesNotMatch(directive.check(n).art,/Return/);
  assert.doesNotMatch(escape.check(n).art,/lost|left/);
  assert.doesNotMatch(timing.check(n).art,/Wind /);
  assert.doesNotMatch(beam.check(n).art,/overlap|Partly in rain|Gap /);
  assert.doesNotMatch(freezing.check(n).art,/Melts|Melting|Refreezes/);
  assert.doesNotMatch(margin.check(n).art,/Max MSL|No margin/);
}
console.log("PASS · weather and operations diagram readings and hidden practice cues");
