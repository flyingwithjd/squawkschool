import assert from "node:assert/strict";
import { QUESTIONS } from "../data/index.js";
import index from "../data/pageindex.js";
import { mathIndex,mathByPage } from "../data/math-index.js";
import { drills } from "../js/core/mental-math.js";
import { dryAir,standardC } from "../js/viz/isa.js";
import { mathSketch } from "../js/viz/math-sketch.js";
import { readAnswer,answerMatches } from "../js/core/answer-entry.js";
import { runwayPair } from "../js/core/runway-math.js";

const n=value=>Number(String(value).replaceAll(",","").match(/^-?\d+(?:\.\d+)?/)[0]);
const angle=d=>(360+d)%360||360;
const mins=t=>Math.trunc(n(t)/100)*60+n(t)%100;
const clock=m=>(Math.trunc(m/60)%24)*100+m%60;
const mag=x=>x==="C"?"C":x==="L"?"R":x==="R"?"L":"";
const suffix=s=>s.replace(/^\d+/,"");
const read=(s,pattern)=>Number(s.match(pattern)[1].replaceAll(",",""));

const clockField={time:true};
const local=drills.window.at(0).fields[0];
assert.equal(readAnswer(local,"1924Z"),null);
assert.equal(readAnswer(local,"19:24"),1924);
for(const s of ["0","000","360"]){
  assert.equal(readAnswer(drills.inbound.at(4).fields[0],s),360);
  assert.ok(answerMatches(drills.code.at(5).fields[0],readAnswer(drills.code.at(5).fields[0],s)));
}
for(const s of ["0","00","000","0000"])assert.equal(readAnswer(drills.runway.at(0).fields[0],s),null);
for(const [id,wrong,phrase] of [
  ["runway",21,/two too many/],["moment",9600,/thousands/],["layer",2000,/elevation/],
  ["bank",96,/square root/],["endurance",150,/protect/i],["gust",5,/steady/],
  ["code",27,/multiply/i]
])assert.match(drills[id].at(0).common[wrong],phrase,id);
for(const [raw,want] of [["0815",815],["8:15",815],["0000Z",0],["2359",2359],["21:21Z",2121],["8:61",null],["2400",null],["1080",null],["11111",null],["",null]])assert.equal(readAnswer(clockField,raw),want,raw);
assert.equal(readAnswer({},"1,850"),1850);
assert.equal(readAnswer({},"1,85"),null);
assert.equal(readAnswer({decimal:true},"0,5"),.5);
assert.equal(readAnswer({decimal:true},"4,200"),4.2);
const liftField=drills.liftNeed.at(0).fields[0];
const descent=drills.slope.at(0).fields[0];
assert.ok(answerMatches(descent,readAnswer(descent,"477.5")));
assert.equal(readAnswer(drills.turn.at(0).fields[0],"30.0"),30);
assert.equal(readAnswer(drills.turn.at(0).fields[0],"30.1"),null);
assert.match(drills.steer.at(0).fields[0].error,/heading/);
assert.match(drills.metarWind.at(0).fields[0].error,/wind/);
assert.match(drills.isaOffset.at(4).common[1],/-1°C/);
assert.equal(readAnswer(liftField,"4,200.5"),4200.5);
assert.equal(readAnswer(liftField,"4200,5"),4200.5);
for(const raw of ["-5","−5"])assert.equal(readAnswer({signed:true},raw),-5);
for(const raw of ["-","--42","+-2","1e3","-2.4.0"])assert.equal(readAnswer({signed:true,decimal:true},raw),null);
for(const [id,i,allowed,miss] of [
  ["slope",0,[450,477,480],[300,900]],
  ["descent",0,[9,9.4],[6,15]],
  ["descent",1,[12,12.56,13],[11,14]],
  ["density",4,[4768.57,4770,4774,4900],[4700,5100]],
  ["cross",1,[17,17.32,18],[10,20]],
  ["bank",0,[67,67.2,68],[48,96]],
  ["eta",1,[25],[15,35]],
  ["reserve",0,[6],[4,5.9,8]],
  ["pressure",0,[3180,3200],[2800,3000]],
  ["isa",2,[-1,-.85],[1,0]],
]){
  const f=drills[id].at(i).fields[0];
  for(const n of allowed)assert.ok(answerMatches(f,n),id+" "+n);
  for(const n of miss)assert.ok(!answerMatches(f,n),id+" "+n);
}

for(const [key,topics] of mathByPage){
  const [id,sec]=key.split("/");
  assert.ok(index.lessons[id].some(([k])=>k===sec),key);
  assert.equal(new Set(topics).size,topics.length,key);
}
assert.deepEqual(new Set(Object.keys(drills)),new Set(mathIndex.map(t=>t.id)));
assert.equal(Object.keys(drills).length,mathIndex.length);
// The graded bank keeps its multiple-choice format. Neither the most
// frequent number nor the most frequent letter should identify the answer.
for(const id of ["ap1-08","ap1-18"]){
  const options=QUESTIONS[id].c;
  for(const part of [n,suffix]){
    for(const end of options)assert.equal(options.filter(o=>part(o)===part(end)).length,2,id);
  }
}
const runways=new Set();
let total=0;
for(const {id,pages} of mathIndex){
  assert.ok(pages.length);
  const d=drills[id];
  assert.ok(d.count>=4,id);
  const seen=new Set(),amounts=new Map();
  for(let i=0;i<d.count;i++){
    const p=d.at(i), {question:q,answer,work,rule,note,art}=p;
    const idTag=id+" "+i+" · "+q;
    assert.ok(q&&work&&rule&&note,idTag);
    assert.ok(Object.keys(p.common).length,idTag+" lacks a targeted correction");
    for(const [attempt,message] of Object.entries(p.common)){
      const number=readAnswer(p.fields[0],p.fields[0].time?attempt.padStart(4,"0"):attempt);
      assert.notEqual(number,null,idTag+" unreachable correction "+attempt);
      assert.ok(!answerMatches(p.fields[0],number),idTag+" correct shown as mistake");
      assert.ok(message.length>20,idTag+" missing correction");
    }
    assert.deepEqual(d.at(i+d.count),p,idTag);
    assert.ok(p.fields?.length&&!p.answers&&!p.fields[0].options,idTag);
    assert.ok(answer.trim(),idTag);
    assert.equal(p.fields[0].value,n(answer),idTag);
    const amount=p.fields[0].value;
    amounts.set(amount,(amounts.get(amount)||0)+1);
    assert.ok(amounts.get(amount)*3<=d.count,id+" overuses "+amount);
    for(const f of p.fields){
      const raw=f.time?String(f.value).padStart(4,"0"):String(f.value);
      const parsed=readAnswer(f,raw);
      assert.equal(parsed,f.value,idTag);
      if(typeof f.value==="number"&&Math.abs(f.value)>=1000&&!f.time&&!f.digits)
        assert.equal(readAnswer(f,f.value.toLocaleString("en-US")),f.value,idTag+" printed grouping");
      assert.ok(answerMatches(f,parsed),idTag);
      assert.equal(readAnswer(f,""),null,idTag);
      assert.equal(answerMatches(f,null),false,idTag);
    }
    assert.doesNotMatch(JSON.stringify(p)+mathSketch(art,false)+mathSketch(art,true),/undefined|NaN|Infinity|\[object Object\]/,idTag);
    assert.ok(!seen.has(q),idTag);seen.add(q);
    const [,,a,,b,x,y]=art;
    let expected;
    switch(id){
      case "runway":{
        const r=n(a),other=(r+17)%36+1;
        assert.equal(answer,other+mag(suffix(a)));
        assert.equal(runwayPair(other).other,r);
        assert.equal(runwayPair(r).other,other);
        assert.ok(work.includes(" = "+other));
        assert.equal(p.fields.length,suffix(a)?2:1);
        if(suffix(a)){
          assert.equal(p.fields[1].value,mag(suffix(a)));
          assert.deepEqual(p.fields[1].options,["L","C","R"]);
        }
        runways.add(a);
        break;
      }
      case "inbound": expected=angle(n(a)+180);break;
      case "north":{
        const diff=(n(b)-n(a)+540)%360-180;
        assert.equal(answer,Math.abs(diff)+"° "+(diff>0?"right":"left"));break;
      }
      case "variation":expected=angle(n(a)+(b.endsWith("W")?1:-1)*n(b));break;
      case "turn":expected=n(a)/3;break;
      case "cross":expected=Math.round(n(a)*Math.sin(n(b)*Math.PI/180));break;
      case "along":{
        const c=Math.round(n(a)*Math.cos(n(b)*Math.PI/180));
        assert.equal(answer,Math.abs(c)+" kt "+(c>0?"headwind":"tailwind"));break;
      }
      case "crab":expected=Math.round(Math.asin(n(b)/n(a))*180/Math.PI);break;
      case "ground":expected=n(a)+n(b)*(q.includes("tailwind")?1:-1);break;
      case "code":{
        const speed=p.fields[1].value;
        const direction=n(answer);
        assert.equal(direction%10,0);
        const encoded=String(direction/10+(speed>=100?50:0)).padStart(2,"0")+String(speed%100).padStart(2,"0");
        assert.equal(a,encoded,idTag);
        assert.ok(answer.endsWith(" / "+speed+" kt"));
        assert.equal(x,speed>=100);
        break;
      }
      case "six":expected=n(a)*60/n(b);break;
      case "minute":expected=n(a)*n(b)/60;break;
      case "eta":expected=clock(mins(a)+n(b));break;
      case "latitude":expected=y-x;break;
      case "track":expected=Math.round(Math.asin(n(b)/n(a))*180/Math.PI);break;
      case "clock":expected=clock(mins(a)+60*Number(b.slice(4)));break;
      case "decimal":expected=n(a)/60;break;
      case "quarters":expected=n(a)*n(b)/60;break;
      case "reserve":expected=n(a)*(b==="Night"?45:30)/60;break;
      case "margin":expected=n(a)-n(b);break;
      case "delayBudget":{
        const need=read(q,/want (\d+) minutes/)+n(b);
        assert.equal(p.fields[1].value,n(a)>need?"Spare":"Short");
        expected=Math.abs(n(a)-need);break;
      }
      case "reserveGoal":{
        assert.equal(p.fields[1].value,n(a)>n(b)?"Above":"Below");
        assert.equal(art[7],q.includes("day VFR")?30:45);
        assert.ok(n(b)>art[7]);
        expected=Math.abs(n(a)-n(b));break;
      }
      case "usable":expected=2*(n(a)-n(b));break;
      case "avgas":expected=n(a)*6;break;
      case "moment":expected=n(a)*n(b)/1000;break;
      case "shift":expected=n(a)*n(b)/read(q,/A ([\d,]+) lb/);assert.ok(answer.endsWith(x>0?"aft":"forward"));break;
      case "pattern":expected=n(a)+n(b);break;
      case "descent":{
        const exact=(n(a)-n(b))/(6076.12*Math.tan(Math.PI/60));
        for(const value of [exact,Math.round(exact)]) assert.ok(answerMatches(p.fields[0],value),idTag);
        expected=(n(a)-n(b))*.003;break;
      }
      case "slope":expected=n(a)*5;break;
      case "climb":expected=n(b)*60/n(a);break;
      case "timeDown":expected=n(a)/n(b);break;
      case "between":expected=n(a)*(1-x)+n(b)*x;break;
      case "percent":expected=n(a)*(100+x)/100;break;
      case "bank":expected=Math.round(n(a)*Math.sqrt(n(b)===60?2:Math.SQRT2));break;
      case "isa":expected=15-n(b)/500;break;
      case "pressure":expected=n(a)+Math.round(1000*(29.92-n(b)));break;
      case "density":{
        const h=n(a),temp=standardC(h)+x;
        for(const v of [temp,Math.round(temp)])assert.ok(answerMatches(p.fields[0],dryAir(h,v).da),idTag);
        expected=h+120*x;break;
      }
      case "setting":expected=Math.abs(Math.round(1000*(n(a)-n(b))));assert.ok(answer.endsWith(n(a)<n(b)?"up":"down"));break;
      case "base":expected=(n(a)-n(b))*400;break;
      case "layer":expected=Number(b.slice(3))*100+read(q,/field is ([\d,]+)/);break;
      case "temp":expected=n(a)*1.8+32;break;
      case "leg":{
        const clockwise=q.includes("right traffic")===q.includes("crosswind");
        expected=angle(n(a)*10+(clockwise?90:-90));
        break;
      }
      case "traffic":expected=angle(n(a)+n(b)*360/12);break;
      case "level":{
        const course=n(a)%360;
        const heights=Array.from({length:9},(_,i)=>i*2000+(course<180?1500:500));
        expected=heights.find(h=>h>n(b));break;
      }
      case "gust":expected=Math.round(n(b)*Math.sin(Math.PI/6));break;
      case "tas":{
        expected=Math.round(n(a)*(1+.02*n(b)/1000));
        // At these low speeds the standard atmosphere gives a useful
        // independent density-ratio check on the accepted estimate.
        const exact=n(a)/Math.pow(1-6.87535e-6*n(b),2.128);
        assert.ok(answerMatches(p.fields[0],exact),idTag);break;
      }
      case "mph":expected=n(a)*115/100;break;
      case "fixTime":expected=n(a)/n(b)*60;break;
      case "closing":{
        const off=read(q,/you’re (\d+) NM/);
        const actual=(Math.asin(off/n(a))+Math.atan(off/n(b)))*180/Math.PI;
        assert.ok(answerMatches(p.fields[0],actual),idTag);
        expected=Math.round(actual);
        assert.ok(answer.endsWith(q.includes("NM right")?" left":" right"),idTag);
        break;
      }
      case "dme":expected=(n(a)-n(b))/6000;assert.ok(answerMatches(p.fields[0],(n(a)-n(b))/6076.1),idTag);break;
      case "endurance":expected=n(a)*60/n(b)-read(q,/last (\d+) minutes/);break;
      case "weightLeft":expected=n(a)-n(b);break;
      case "landingWeight":expected=n(a)-n(b)*6*read(q,/next (\d+) minutes/)/60;break;
      case "glide":expected=(n(a)-n(b))*9/6000;assert.ok(answerMatches(p.fields[0],expected*6000/6076.1),idTag);break;
      case "float":expected=n(a)*n(b)*100/60;assert.ok(answerMatches(p.fields[0],n(a)*n(b)*6076.1/3600),idTag);break;
      case "three":expected=n(a)*300+50;assert.ok(answerMatches(p.fields[0],n(a)*6076.1*Math.tan(Math.PI/60)+50),idTag);break;
      case "threshold":expected=n(a)-n(b);break;
      case "lda":{
        const corrected=n(b)*(100+read(q,/Add (\d+)%/))/100;
        assert.equal(p.fields[1].value,corrected>n(a)?"Short":"Spare",idTag);
        expected=Math.abs(corrected-n(a));
        assert.ok(expected>0,idTag);
        break;
      }
      case "fahr":expected=(n(a)-32)*5/9;break;
      case "window":expected=clock(mins(a)+(q.startsWith("Sunset")?60:-60));break;
      case "oxygen":expected=n(a)<=12500?0:n(a)<=14000?Math.max(0,n(b)-30):n(b);break;
      case "inspection":expected=n(a)-n(b);break;
      case "energy":{
        const signed=100*((n(b)/n(a))**2-1);
        assert.ok(answer.endsWith(signed<0?"less":"more"));
        expected=Math.round(Math.abs(signed));break;
      }
      case "age":{
        const day=read(q,/on day (\d+) /);
        expected=1440*(day-Number(a.slice(0,2)))+mins(b)-mins(a.slice(2));
        assert.ok(expected>0&&expected<60,idTag);break;
      }
      case "mef":{
        const h=1000*read(q,/large (\d+)/)+100*read(q,/small (\d+)/);
        assert.equal(h,100*x);expected=h-n(b);break;
      }
      case "shelf":{
        const signed=n(b)-100*Number(a.split("/")[1]);
        assert.equal(p.fields[1].value,signed>0?"Above":"Below");
        assert.ok(n(b)<10000&&signed!==0);expected=Math.abs(signed);break;
      }
      case "closure":expected=3600*read(q,/airplanes (\d+) NM/)/(n(a)+n(b));break;
      case "cgIndex":expected=n(b)*1000/n(a);break;
      case "fuelRate":expected=60*n(b)/n(a);break;
      case "metarWind":expected=angle(Number(a.slice(0,3))+(b.endsWith("W")?1:-1)*n(b));break;
      case "share":expected=(n(a.slice(1))+n(b.slice(1)))/(1+read(q,/and (\d+) passenger/));break;
      case "bothWays":expected=Math.round(60*read(q,/fly (\d+) NM/)*(1/n(a)+1/n(b)));break;
      case "nameEnd":{
        expected=Math.floor((n(a)+5)/10)||36;
        assert.ok(n(a)%10!==5 && p.fields[0].min===1 && p.fields[0].max===36 && p.fields.length===1);
        break;
      }
      case "rollout":expected=angle(n(b)+(a.startsWith("R")?-1:1)*Number(a.match(/\d+/)[0])/2);break;
      case "steer":expected=angle(n(a)+(b.endsWith("R")?1:-1)*n(b));break;
      case "levelOff":expected=n(b)+(q.includes("climbing")?-1:1)*n(a)*.1;break;
      case "paper":{
        const denominator=q.includes("sectional")?500000:250000;
        expected=Math.round(n(b)*.0254*denominator/1852*10)/10;
        break;
      }
      case "speedCheck":expected=n(a)*60/n(b);break;
      case "travelDown":expected=n(a)*n(b)/(60*read(q,/at (\d+) ft\/min/));break;
      case "glideWind":{
        const speed=72+(q.includes("headwind")?-1:1)*n(b);
        expected=n(a)*speed/(60*read(q,/Sink is (\d+) ft\/min/));break;
      }
      case "mileage":expected=(n(a)+(q.includes("headwind")?-1:1)*read(q,/direct (\d+) kt/))/n(b);break;
      case "momentMove":{
        const lb=read(q,/same (\d+) lb/);
        expected=lb*n(b)-lb*n(a);
        assert.equal(readAnswer(p.fields[0],expected.toLocaleString("en-US")),expected);
        break;
      }
      case "shiftLoad":expected=n(a)*n(b)/read(q,/stations are (\d+) in/);break;
      case "addLoad":{
        const weight=read(q,/weighs ([\d,]+) lb/),arm=read(q,/station (\d+)/);
        expected=(n(a)*weight+n(b)*arm)/(weight+n(b));break;
      }
      case "grass":expected=n(a)*115/100+(n(b)-n(a));break;
      case "windRoll":{
        const tail=q.includes("tailwind");
        assert.ok(!tail||n(b)<=10);
        expected=n(a)*(100+(tail?5*n(b):-10*n(b)/9))/100;break;
      }
      case "caution":expected=n(a)>4000?2000:n(a)/2;break;
      case "distanceSign":expected=n(a)*1000-n(b);break;
      case "hydro":expected=Math.round(Math.sqrt(81*n(a)));break;
      case "service":expected=n(b)-n(a);break;
      case "beneath":{
        const limit=n(a)-500;
        assert.equal(p.fields[1].value,n(b)>limit?"Short":"Extra");
        expected=Math.abs(n(b)-limit);break;
      }
      case "obstacle":expected=n(a)-n(b);break;
      case "liftNeed":{
        const accurate=n(a)/Math.cos(n(b)*Math.PI/180);
        for(const v of [Math.round(accurate),n(a)*(n(b)===60?2:n(b)===45?1.4:1.15)])
          assert.ok(answerMatches(p.fields[0],v),idTag);
        assert.ok(!answerMatches(p.fields[0],n(a)));
        expected=Math.round(n(a)*(n(b)===60?2:n(b)===45?1.4:1.15));
        break;
      }
      case "attack":expected=n(a)-n(b);break;
      case "aspect":{
        expected=n(a)**2/n(b);
        // Every complete chord except the outside edge needs a divider.
        const cuts=s=>(s.match(/stroke-dasharray="2 2"/g)||[]).length;
        assert.equal(cuts(mathSketch(art,true))-cuts(mathSketch(art,false)),Math.ceil(expected)-1,idTag);
        break;
      }
      case "balance":{
        expected=n(a)/n(b);
        assert.equal(p.fields[1].value,q.includes("nose-down")?"Down":"Up");
        break;
      }
      case "signedLoad":{
        const arms=[...q.matchAll(/([−+])(\d+) in/g)].map(m=>Number(m[2])*(m[1]==="−"?-1:1));
        expected=n(a)*arms[0]+n(b)*arms[1];
        break;
      }
      case "fuelCg":{
        const w=read(q,/weight is ([\d,]+) lb/),used=read(q,/burn (\d+) lb/);
        expected=(w*n(a)-used*n(b))/(w-used);
        break;
      }
      case "taxi":{
        const takeoff=n(a)-n(b);
        assert.ok(n(a)<=2558);
        assert.equal(p.fields[1].value,takeoff>2550?"Over":"Under");
        expected=Math.abs(takeoff-2550);break;
      }
      case "grassLanding":expected=(n(b)-n(a))+n(a)*145/100;break;
      case "isaOffset":{
        const isa=15-n(a)*.002;
        assert.equal(p.fields[1].value,n(b)>isa?"Warmer":"Cooler");
        expected=Math.abs(n(b)-isa);
        assert.ok(answerMatches(p.fields[0],Math.abs(n(b)-(15-n(a)*.00198))));
        break;
      }
      case "localTime":{
        const minutes=mins(a)-Number(b.match(/\d+/)[0])*60;
        assert.equal(p.fields[1].value,minutes<0?"Friday":"Saturday");
        expected=clock(minutes+1440);break;
      }
      default:assert.fail(id);
    }
    if(expected!==undefined)assert.equal(n(answer),expected,idTag);
    total++;
  }
}
assert.equal(runways.size,36*4);
console.log(mathIndex.length,"techniques on",mathByPage.size,"pages,",total,"variants checked,",runways.size,"runway configurations");
